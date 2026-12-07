// One arm, one task, one stream seed: `node run.js ARM TASK SEED [TRIALS] [OUT]`, the method seed 10,000 + the stream seed.
// Each trial delivers the outcomes due, in the stream's order, then asks the arm for its act, clipped to [0, 1]. An outcome
// made at trial t with delay d is delivered before the act of trial t + d + 1, so d acts are made in between (amendment of
// 2026-12-06). Writes the regret summed over each 100 trials (from which every budget's figures are read exactly), the
// figures at 10^4, 10^5 and 10^6, each change's recovery and regret after it, the arm's own report and the wall-clock time.

import { writeFileSync, renameSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { load, N } from "./streams.js"
import { recovery, after, AFTER } from "./stats.js"

// what a crash records is written relative to the package, so that no result carries a path of the machine it ran on
const ROOT = fileURLToPath(new URL("../../../../", import.meta.url))
export const relative = text => text.replaceAll("file://" + ROOT, "").replaceAll(ROOT, "")

export const ARMS = ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "F", "Fplus", "S", "I", "P", "C"]
export const BLOCK = 100, BUDGETS = [1e4, 1e5, 1e6]
export const methodSeed = seed => 10_000 + seed

// A file is written whole or not at all: a run killed while writing must not leave a file that a resume takes for done.
export function put(path, text) {
  writeFileSync(path + ".part", text)
  renameSync(path + ".part", path)
}

// Rule 3 of section 2: until the harness is committed and the experiment begins, Task A and Task B run only at stream
// seeds of 900 and up and at most 1,000 trials. `--experiment` is given by all.js alone.
function walled(task, seed, trials, experiment) {
  if (task === "smoke" || experiment) return
  if (seed < 900 || trials > 1_000) throw new Error(`Task ${task} at seed ${seed} for ${trials} trials is behind the wall of PROTOCOL.md section 2, rule 3`)
}

// `rehearsal` (the task a smoke run stands in for) and `throwAt` (a crash forced at that trial) serve all.js's rehearsal
// alone, so both are refused anywhere but on the smoke task.
export async function run(arm, task, seed, { trials = N, experiment = false, make, rehearsal, throwAt } = {}) {
  walled(task, seed, trials, experiment)
  if ((rehearsal || throwAt) && task !== "smoke") throw new Error("a rehearsal runs on the smoke task only")
  if (!ARMS.includes(arm)) throw new Error(`unknown arm ${arm}`)
  if (arm === "B7" && task === "B") throw new Error("B7 runs on Task A only")
  const s = load(task, seed), started = performance.now()
  // every delay is at most 20, so 22 buckets of due outcomes, used in turn, never meet
  const regret = new Float64Array(trials), due = Array.from({ length: 22 }, () => [])
  const tags = new Array(trials), outcome = new Float64Array(trials)
  let a, report = null, crash = null, t = 0
  try {
    a = (make ?? (await import(`./arms/${arm}.js`)).default)({ task, seed: methodSeed(seed), trials })
    if (throwAt) {
      const inner = a
      a = { act: (t, x, y) => (t + 1 === throwAt ? fail(`rehearsal: a crash forced at trial ${throwAt}`) : inner.act(t, x, y)), answer: (g, v) => inner.answer(g, v), report: () => inner.report() }
    }
    for (; t < trials; t++) {
      const now = due[t % 22]
      due[t % 22] = []
      if (now.length > 1) now.sort((i, j) => s.key[i] - s.key[j])
      for (const i of now) {
        a.answer(tags[i], Number.isNaN(outcome[i]) ? null : outcome[i])
        tags[i] = undefined // a delivered tag is let go: a handle or a strand held for 10^6 trials is memory
      }
      const [act, tag] = a.act(t, s.x[t], s.y[t])
      if (!Number.isFinite(act)) throw new Error(`act ${act} at trial ${t + 1}`)
      const e = Math.abs(Math.min(1, Math.max(0, act)) - s.target[t])
      regret[t] = Math.min(1, 4 * e)
      tags[t] = tag
      outcome[t] = e > 0.4 && s.u[t] < 0.5 ? NaN : Math.max(0, 1 - 4 * e + s.eps[t])
      if (t + s.d[t] + 1 < trials) due[(t + s.d[t] + 1) % 22].push(t)
    }
    report = a.report()
  } catch (err) {
    // section 2, rule 6: what was not run is scored at the worst value, and the crash is kept
    crash = { trial: t + 1, error: relative(String(err?.stack ?? err)) }
    regret.fill(1, t)
  }
  const blocks = new Float64Array(Math.ceil(trials / BLOCK))
  for (let i = 0; i < trials; i++) blocks[Math.floor(i / BLOCK)] += regret[i]
  const changes = s.changes.filter(c => c < trials)
  const recoveries = changes.map(c => recovery(regret, c)), afters = changes.map(c => after(regret, c))
  const figures = {}
  for (const n of BUDGETS.filter(n => n <= trials)) {
    const mean = (from, to) => regret.subarray(from, to).reduce((p, q) => p + q, 0) / (to - from)
    const mid = xs => (xs.sort((p, q) => p - q), xs.length ? (xs[(xs.length - 1) >> 1] + xs[xs.length >> 1]) / 2 : null)
    figures[n] = {
      R: mean(0.9 * n, n),
      DR: mean(0, n),
      Rec: mid(recoveries.filter((_, i) => changes[i] < n)),
      AR: mid(afters.filter((_, i) => changes[i] + AFTER <= n)),
    }
  }
  return {
    arm, task, ...(rehearsal && { rehearsal }), seed, methodSeed: methodSeed(seed), trials, checksum: s.checksum, crash,
    seconds: (performance.now() - started) / 1000,
    figures, changes, recoveries, afters,
    blocks: Buffer.from(blocks.buffer).toString("base64"),
    report,
    regret, // in memory only, for the tests; not written
  }
}

const fail = text => {
  throw new Error(text)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), flag = k => args.find(x => x.startsWith(`--${k}`))?.split("=")[1]
  const experiment = args.includes("--experiment"), rehearsal = flag("rehearsal"), throwAt = flag("throw-at")
  const [arm, task, seed, trials, out] = args.filter(x => !x.startsWith("--"))
  const r = await run(arm, task, +seed, { trials: trials ? +trials : N, experiment, rehearsal, throwAt: throwAt && +throwAt })
  const { regret, ...kept } = r
  const text = JSON.stringify(kept)
  if (out) put(out, text + "\n")
  else console.log(text.length > 2000 ? JSON.stringify({ ...kept, blocks: "...", report: "..." }) : text)
  if (r.crash) process.exitCode = 2
}
