// The tasks of PROTOCOL.md section 3 as streams: every draw of the world for one task and one stream seed, made before any
// arm acts, so that every arm meets the same contexts, noise, losses, delays, order of deliveries and changes of the world
// (section 2, rule 4). A stream of 10^6 trials is about 49 MB; the 40 streams of Task A and Task B would be about 2 GB. So a
// stream is made again from its seed for each run (well under a second) and checked against the checksum stored for it in
// streams.json, which `node streams.js --pin` writes once and every run then reads.
//
// Per trial: the context (x, y), the noise eps, the uniform u that decides a loss when the error is above 0.4, the delay d,
// the key that orders deliveries due together, and the target t* in force at that trial.

import { createHash } from "node:crypto"
import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { source } from "../../../../src/rng.js"

export const N = 1_000_000
export const TASKS = ["A", "B", "smoke"]
const PINS = new URL("./streams.json", import.meta.url)

// A regime (alpha, beta, s_x, s_y, h, l): t* = h where s_x (x - alpha) > 0 and s_y (y - beta) > 0, else l. Task A's, which
// Task B starts in, and the smoke task's written as one (x > -1 always holds).
export const REGIME = { A: [0.6, 0.3, 1, -1, 0.8, 0.3], smoke: [-1, 0.5, 1, 1, 0.7, 0.2] }
const A = REGIME.A
const inside = ([al, be, sx, sy], x, y) => sx * (x - al) > 0 && sy * (y - be) > 0
const reflect = v => (v > 0.95 ? 1.9 - v : v < 0.05 ? 0.1 - v : v)

export function stream(task, seed, n = N) {
  if (!TASKS.includes(task)) throw new Error(`unknown task ${task}`)
  const r = source(seed)
  const x = new Float64Array(n), y = new Float64Array(n), eps = new Float64Array(n), u = new Float64Array(n)
  const key = new Float64Array(n), target = new Float64Array(n), d = new Uint8Array(n)
  for (let t = 0; t < n; t++) {
    x[t] = r.next()
    y[t] = r.next()
    eps[t] = 0.05 * r.gauss()
    u[t] = r.next()
    d[t] = Math.floor(r.next() * 21)
    key[t] = r.next()
  }
  const changes = []
  if (task !== "B") for (let t = 0; t < n; t++) target[t] = inside(REGIME[task], x[t], y[t]) ? REGIME[task][4] : REGIME[task][5]
  if (task === "B") {
    // the world's changes come from a source of their own, so Task B meets Task A's contexts at the same seed
    const w = source(seed + 2 ** 32), g = [...A]
    for (let t = 0; t < n; t++) {
      if (t > 0 && t % 20_000 === 0) {
        g[0] = 0.2 + 0.6 * w.next()
        g[1] = 0.2 + 0.6 * w.next()
        g[2] = w.next() < 0.5 ? 1 : -1
        g[3] = w.next() < 0.5 ? 1 : -1
        do {
          g[4] = 0.1 + 0.8 * w.next()
          g[5] = 0.1 + 0.8 * w.next()
        } while (Math.abs(g[4] - g[5]) < 0.3)
        changes.push(t)
      } else if (t > 0) {
        g[4] = reflect(g[4] + 0.002 * w.gauss())
        g[5] = reflect(g[5] + 0.002 * w.gauss())
      }
      target[t] = inside(g, x[t], y[t]) ? g[4] : g[5]
    }
  }
  const h = createHash("sha256")
  for (const a of [x, y, eps, u, d, key, target]) h.update(new Uint8Array(a.buffer))
  return { task, seed, n, x, y, eps, u, d, key, target, changes, checksum: h.digest("hex") }
}

const pins = () => (existsSync(PINS) ? JSON.parse(readFileSync(PINS, "utf8")) : {})

// The stream every arm reads: made whole from its seed and refused unless it matches its pinned checksum. A shorter run
// reads its first trials, which are the same draws, since every draw is made trial by trial.
export function load(task, seed) {
  const s = stream(task, seed), pin = pins()[`${task}:${seed}`]
  if (!pin) throw new Error(`no pinned checksum for ${task}:${seed}; run node streams.js --pin`)
  if (pin !== s.checksum) throw new Error(`stream ${task}:${seed} does not match its pinned checksum`)
  return s
}

// the streams the experiment and its smoke runs use; pinning writes their checksums and never looks at an arm
export const SEEDS = { A: range(1, 20), B: range(1, 20), smoke: range(900, 909) }
function range(a, b) {
  return Array.from({ length: b - a + 1 }, (_, i) => a + i)
}

if (process.argv[1] === new URL(import.meta.url).pathname && process.argv[2] === "--pin") {
  const out = pins()
  for (const task of TASKS)
    for (const seed of SEEDS[task]) {
      const k = `${task}:${seed}`, sum = stream(task, seed).checksum
      if (out[k] && out[k] !== sum) throw new Error(`${k}: the stream no longer matches its pin`)
      out[k] = sum
    }
  writeFileSync(PINS, JSON.stringify(out, null, 1) + "\n")
  console.log(`${Object.keys(out).length} streams pinned in streams.json`)
}
