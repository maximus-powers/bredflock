// Smoke runs: never evidence. Every arm on the smoke task at stream seeds 900 to 904, checking that it runs, that it repeats
// exactly from its seeds (seed 900 is run twice), and that every arm read the same stream at each seed. Writes
// ../smoke/summary-TRIALS.json. `node smoke.js [TRIALS]`; `node smoke.js time` runs each arm once to 10^6 at seed 900.

import { writeFileSync, mkdirSync } from "node:fs"
import { run, ARMS } from "./run.js"

const OUT = new URL("../smoke/", import.meta.url), SEEDS = [900, 901, 902, 903, 904]
mkdirSync(OUT, { recursive: true })
const strip = ({ regret, ...r }) => r

if (process.argv[2] === "time") {
  const rows = []
  for (const arm of ARMS) {
    const r = await run(arm, "smoke", 900)
    rows.push({ arm, seconds: r.seconds, figures: r.figures, crash: r.crash && r.crash.error.split("\n")[0] })
    console.log(arm, r.seconds.toFixed(1), r.crash ? "CRASH " + r.crash.error.split("\n")[0] : JSON.stringify(r.figures[1e6]))
    writeFileSync(new URL(`full-${arm}-900.json`, OUT), JSON.stringify(strip(r)) + "\n")
  }
  writeFileSync(new URL("timing.json", OUT), JSON.stringify(rows, null, 1) + "\n")
} else {
  const trials = +(process.argv[2] ?? 100_000), rows = [], sums = {}
  for (const arm of ARMS)
    for (const seed of SEEDS) {
      const r = await run(arm, "smoke", seed, { trials })
      ;(sums[seed] ??= new Set()).add(r.checksum)
      let repeats = null
      if (seed === 900 && !r.crash) {
        const again = await run(arm, "smoke", seed, { trials })
        repeats = again.blocks === r.blocks && JSON.stringify(again.report) === JSON.stringify(r.report)
      }
      const last = r.report?.windows?.at(-1)
      rows.push({
        arm, seed, seconds: r.seconds, checksum: r.checksum, repeats, crash: r.crash && r.crash.error.split("\n")[0],
        figures: r.figures,
        population: last && { living: last.living, genes: last.genes, choosy: last.choosy, consulted: r.report.consulted, ...r.report.census },
      })
      console.log(arm, seed, r.seconds.toFixed(1), r.crash ? "CRASH " + r.crash.error.split("\n")[0] : JSON.stringify(r.figures[trials]), repeats ?? "")
    }
  for (const [seed, s] of Object.entries(sums)) if (s.size !== 1) throw new Error(`seed ${seed}: the arms read ${s.size} different streams`)
  writeFileSync(new URL(`summary-${trials}.json`, OUT), JSON.stringify(rows, null, 1) + "\n")
  console.log("every arm read the same stream at each seed")
}
