// The one calibration of PROTOCOL.md 4.6: the flow such that F, on the smoke task, holds a median of 50 +- 10 living cells
// over trials 50,000 to 100,000 across stream seeds 900 to 904. The median is over every (seed, trial) pair pooled, the
// living counted at each ask. The measures are off here: they change nothing in a run (test/measures.test.js).
//
// The rule, fixed before the first try: whole flows only. Start at 55 (a single probe at seed 900 gave 28 living there).
// Double until the median is at least 50, then bisect the bracket until a median lies within 50 +- 2 or the bracket is one
// apart. The flow kept is the one tried whose median is nearest 50, the lower flow on a tie; it must lie within 50 +- 10, or
// there is no calibration. Every try is written to calibration.json. `node calibrate.js`

import { writeFileSync } from "node:fs"
import { run } from "./run.js"
import { population } from "./arms/population.js"

const SEEDS = [900, 901, 902, 903, 904], TRIALS = 100_000, FROM = 50_000

export async function living(flow) {
  const all = []
  for (const seed of SEEDS) {
    let arm
    const r = await run("F", "smoke", seed, { trials: TRIALS, make: o => (arm = population({ ...o, flow, measured: false })) })
    if (r.crash) throw new Error(`flow ${flow}, seed ${seed}: ${r.crash.error}`)
    all.push(...arm.living.subarray(FROM - 1))
  }
  all.sort((p, q) => p - q)
  return (all[(all.length - 1) >> 1] + all[all.length >> 1]) / 2
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const tried = []
  const at = async flow => {
    const median = await living(flow)
    tried.push({ flow, median })
    console.log(`flow ${flow}: median living ${median}`)
    return median
  }
  let lo = null, hi = 55
  while ((await at(hi)) < 50) (lo = hi), (hi *= 2)
  if (lo === null) throw new Error("the first flow already holds 50 or more: lower the start and record why")
  while (hi - lo > 1 && !tried.some(t => Math.abs(t.median - 50) <= 2)) {
    const mid = Math.round((lo + hi) / 2)
    ;(await at(mid)) < 50 ? (lo = mid) : (hi = mid)
  }
  const best = [...tried].sort((p, q) => Math.abs(p.median - 50) - Math.abs(q.median - 50) || p.flow - q.flow)[0]
  const ok = Math.abs(best.median - 50) <= 10
  writeFileSync(new URL("./calibration.json", import.meta.url), JSON.stringify({ seeds: SEEDS, trials: [FROM, TRIALS], tried, flow: ok ? best.flow : null }, null, 1) + "\n")
  console.log(ok ? `flow ${best.flow}, median ${best.median}` : "no flow tried holds 50 +- 10")
}
