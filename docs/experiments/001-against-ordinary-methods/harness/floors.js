// The reference floors of PROTOCOL.md section 5: the least expected regret each representation can reach on a fixed regime.
// Reported, never judged. `node floors.js TASK [results-dir]` (the strand floor reads the strands alive at the end of every
// F and B6 run of that task in the folder).
//
// The bandit grid's floor is exact: in each of the 25 bins the share of the bin where t* = h is a product of two overlaps,
// and the best of the eleven arms is taken there. The parametric policy's and a strand's are the mean regret over the
// centers of a 200 x 200 grid, the first found by cma.js with ten runs from z = 0, sigma 1 (the floor's own seeds 901 to
// 910, 3,000 evaluations each or until a termination criterion holds), and B7 enters no threshold.

import { readFileSync, readdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { REGIME } from "./streams.js"
import { cma } from "./arms/cma.js"
import { DIM, policy, genome } from "./shared.js"

const regret = (a, t) => Math.min(1, 4 * Math.abs(a - t))
const overlap = (lo, hi, cut, sign) => (sign > 0 ? Math.max(0, hi - Math.max(lo, cut)) : Math.max(0, Math.min(hi, cut) - lo)) / (hi - lo)

export function bandit([al, be, sx, sy, h, l]) {
  let total = 0
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const f = overlap(i / 5, (i + 1) / 5, al, sx) * overlap(j / 5, (j + 1) / 5, be, sy)
      total += Math.min(...Array.from({ length: 11 }, (_, k) => f * regret(k / 10, h) + (1 - f) * regret(k / 10, l)))
    }
  return total / 25
}

// the mean regret of act(x, y) over the centers of the 200 x 200 grid
export function grid(act, [al, be, sx, sy, h, l]) {
  let total = 0
  for (let i = 0; i < 200; i++)
    for (let j = 0; j < 200; j++) {
      const x = (i + 0.5) / 200, y = (j + 0.5) / 200
      total += regret(act(x, y), sx * (x - al) > 0 && sy * (y - be) > 0 ? h : l)
    }
  return total / 40_000
}

export function parametric(regime, { runs = 10, evaluations = 3_000 } = {}) {
  let best = { value: Infinity }
  for (let k = 0; k < runs; k++) {
    const es = cma(new Array(DIM).fill(0), 1, 901 + k)
    for (let used = 0; used < evaluations && !es.stop; used += es.lambda) {
      const zs = es.ask(), fs = zs.map(z => grid(policy(z), regime))
      fs.forEach((value, i) => value < best.value && (best = { value, z: zs[i], run: k }))
      es.tell(zs, fs)
    }
  }
  return best
}

// A strand of B6 is scored as B6 reads it, age and rich at 0; a strand of F, { genes, age, rich }, with the senses its cell
// would have acted with next.
export function strands(regime, list) {
  const G = genome(0)
  let best = { value: Infinity }
  for (const s of list) {
    const { genes, age = 0, rich = 0 } = Array.isArray(s) ? { genes: s } : s
    const value = grid((x, y) => G.threshold(genes, x, y, age, rich), regime)
    if (value < best.value) best = { value, strand: s }
  }
  return best
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [task, dir] = process.argv.slice(2), regime = REGIME[task]
  if (!regime) throw new Error("floors are for a fixed regime: A or smoke")
  console.log(`bandit grid: ${bandit(regime)}`)
  console.log(`parametric policy: ${JSON.stringify(parametric(regime))}`)
  if (dir) {
    const list = readdirSync(dir).filter(f => f.endsWith(".json")).map(f => JSON.parse(readFileSync(`${dir}/${f}`, "utf8")))
      .filter(r => r.task === task && (r.arm === "F" || r.arm === "B6") && r.report).flatMap(r => r.report.strands)
    console.log(`strand genome, best of ${list.length} strands: ${JSON.stringify(strands(regime, list))}`)
  }
}
