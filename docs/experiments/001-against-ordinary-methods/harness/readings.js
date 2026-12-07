// WRITTEN AFTER THE RUNS of experiment 001. It is not part of the harness the runs used and nothing it prints is a
// registered measure or enters a threshold. It reads the full result files and prints the readings RESULT.md gives beyond
// what stats.js prints: F against B6 and the bandits at every budget, the regret after a change split by the time since the
// change, what each threshold admits, the secondary measures of the population arms with the Price terms against their
// shadows' bands, the end of every B5 and B7 run, arm C's two kinds of run on Task A, and two checks of the reference floors.
// It uses stats.js's own tests and quantiles. `node readings.js [results-dir]` (about a minute). Extended in a revision of
// the write-up, also after the runs: uniform random and the no-heredity shadow S by span after a change, and what Y2 admits.

import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { quantile, median, mannWhitney, wilcoxon } from "./stats.js"
import { REGIME } from "./streams.js"
import { grid, strands } from "./floors.js"
import { policy } from "./shared.js"

const dir = process.argv[2] ?? fileURLToPath(new URL("../results", import.meta.url))
const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1), BLOCK = 100
const cache = new Map()
function get(task, arm, seed) {
  const key = `${task}-${arm}-${String(seed).padStart(2, "0")}`
  if (!cache.has(key)) {
    const r = JSON.parse(readFileSync(`${dir}/${key}.json`, "utf8")), raw = Buffer.from(r.blocks, "base64")
    r.block = new Float64Array(raw.buffer, raw.byteOffset, raw.length / 8)
    cache.set(key, r)
  }
  return cache.get(key)
}
const fig = (task, arm, k, n = 1e6) => SEEDS.map(s => get(task, arm, s).figures[n][k])
// mean regret over trials lo .. hi - 1, both multiples of 100, from the stored sums over each 100 trials
const span = (b, lo, hi) => { let s = 0; for (let i = lo / BLOCK; i < hi / BLOCK; i++) s += b[i]; return s / (hi - lo) }
const f4 = v => (v === null || v === undefined ? "-" : Number(v).toPrecision(4))
const hl = (x, y) => median(x.flatMap(a => y.map(b => a - b))) // Hodges-Lehmann shift, x minus y
function compare(label, x, y) {
  const mw = mannWhitney(x, y), wx = wilcoxon(x, y), mx = median(x), my = median(y)
  console.log(`  ${label.padEnd(46)} ${f4(mx)} vs ${f4(my)}, ratio ${(mx / my).toFixed(3)}, HL ${hl(x, y) >= 0 ? "+" : ""}${hl(x, y).toFixed(4)}; ` +
    `MW U ${mw.U} p ${mw.p.toExponential(2)}; Wilcoxon p ${wx.p.toExponential(2)}; first lower at ${x.filter((v, i) => v < y[i]).length}/20 seeds; ` +
    `clearly beats: ${mx <= 0.9 * my && mw.p < 0.01}`)
}
const q3 = xs => { const v = xs.filter(x => x !== null && x !== undefined); return `${f4(median(v))} [${f4(quantile(v, 0.25))}, ${f4(quantile(v, 0.75))}]` }

console.log("== F against B6 at every budget (one-sided, first lower) ==")
for (const [task, k] of [["A", "R"], ["B", "DR"], ["B", "AR"], ["B", "Rec"]])
  for (const n of [1e4, 1e5, 1e6]) {
    const x = fig(task, "F", k, n), y = fig(task, "B6", k, n)
    if (!x.includes(null)) compare(`${task} ${k} at ${n}: F vs B6`, x, y)
  }

console.log("\n== The bandits, B7 and F (one-sided, first lower), at 10^6 ==")
for (const a of ["B2", "B3", "B4", "B7"]) compare(`A R: ${a} vs F`, fig("A", a, "R"), fig("A", "F", "R"))
compare("A R: F vs B4", fig("A", "F", "R"), fig("A", "B4", "R"))
for (const k of ["DR", "AR"]) for (const a of ["B3", "B4"]) compare(`B ${k}: ${a} vs F`, fig("B", a, k), fig("B", "F", k))
compare("B DR: F vs B2", fig("B", "F", "DR"), fig("B", "B2", "DR"))
compare("B AR: F vs B3", fig("B", "F", "AR"), fig("B", "B3", "AR"))

console.log("\n== Secondary arms against F at 10^6 (one-sided, first lower) ==")
for (const other of ["Fplus", "I", "P", "C"])
  for (const [task, k] of [["A", "R"], ["B", "DR"], ["B", "AR"], ["B", "Rec"]]) {
    compare(`${task} ${k}: ${other} vs F`, fig(task, other, k), fig(task, "F", k))
    compare(`${task} ${k}: F vs ${other}`, fig(task, "F", k), fig(task, other, k))
  }
compare("B Rec: S vs F", fig("B", "S", "Rec"), fig("B", "F", "Rec"))

console.log("\n== Task B: regret after a change by trials since the change (median over a run's changes, then over seeds) ==")
const SPANS = [[0, 500], [500, 1000], [1000, 2000], [2000, 5000], [5000, 10000], [10000, 20000], [2000, 20000]]
const BARMS = ["B1", "B2", "B3", "B4", "B5", "B6", "F", "Fplus", "S", "I", "P", "C"], bySpan = {}
for (const a of BARMS) {
  const cells = SPANS.map(([lo, hi]) => {
    const per = SEEDS.map(s => { const r = get("B", a, s); return median(r.changes.filter(c => c + hi <= 1e6).map(c => span(r.block, c + lo, c + hi))) })
    bySpan[`${a} ${lo}`] = bySpan[`${a} ${lo} ${hi}`] = per
    return `[${lo},${hi}) ${median(per).toFixed(4)}`
  })
  console.log(`  ${a.padEnd(6)} ${cells.join("  ")}`)
}
for (const [lo, hi] of SPANS) compare(`B after-regret [${lo},${hi}): F vs B6`, bySpan[`F ${lo} ${hi}`], bySpan[`B6 ${lo} ${hi}`])
for (const a of ["B3", "B4"]) compare(`B after-regret [2000,20000): ${a} vs F`, bySpan[`${a} 2000 20000`], bySpan["F 2000 20000"])
// added in a revision of the write-up: the no-heredity shadow S beside F and B6, and B6 beside uniform random, by span
for (const [lo, hi] of SPANS.slice(0, 3)) {
  compare(`B after-regret [${lo},${hi}): F vs S`, bySpan[`F ${lo} ${hi}`], bySpan[`S ${lo} ${hi}`])
  compare(`B after-regret [${lo},${hi}): S vs F`, bySpan[`S ${lo} ${hi}`], bySpan[`F ${lo} ${hi}`])
  compare(`B after-regret [${lo},${hi}): S vs B6`, bySpan[`S ${lo} ${hi}`], bySpan[`B6 ${lo} ${hi}`])
  compare(`B after-regret [${lo},${hi}): B1 vs B6`, bySpan[`B1 ${lo} ${hi}`], bySpan[`B6 ${lo} ${hi}`])
}
let lower = 0, all = 0
for (const s of SEEDS) get("B", "F", s).afters.forEach((v, i) => ((all += 1), (lower += v < get("B", "B6", s).afters[i])))
console.log(`  changes where F's regret after the change is below B6's, same seed and change: ${lower} of ${all}`)

console.log("\n== Task B by stretch of the run (median over seeds) ==")
for (const a of ["B2", "B3", "B5", "B6", "F"])
  console.log(`  ${a.padEnd(6)} ` + [[0, 2e4], [2e4, 1e5], [1e5, 3e5], [3e5, 6e5], [6e5, 1e6]].map(([lo, hi]) => `[${lo / 1e3}k,${hi / 1e3}k) ${median(SEEDS.map(s => span(get("B", a, s).block, lo, hi))).toFixed(4)}`).join("  "))

console.log("\n== What each threshold admits (not registered tests) ==")
const md = (t, a, k) => median(fig(t, a, k)), b3 = md("B", "B3", "DR")
for (const a of ["B1", "B2", "B3", "B4", "B5", "B6", "F", "Fplus", "S", "I", "P", "C"])
  console.log(`  Y1: ${a.padEnd(6)} DR ${md("B", a, "DR").toFixed(4)} = ${(md("B", a, "DR") / b3).toFixed(3)} x B3's; within 1.5: ${md("B", a, "DR") <= 1.5 * b3}`)
compare("Y3 with B6 in F's place: B DR B6 vs S", fig("B", "B6", "DR"), fig("B", "S", "DR"))
compare("N2 with B6 in F's place: A R B6 vs S", fig("A", "B6", "R"), fig("A", "S", "R"))
// added in a revision of the write-up: what Y2 admits, as amended (AR) and as first registered (Rec)
const ar6 = md("B", "B6", "AR"), rec6 = md("B", "B6", "Rec")
for (const a of ["B1", "B2", "B3", "B4", "B5", "B6", "F", "Fplus", "S", "I", "P", "C"])
  console.log(`  Y2: ${a.padEnd(6)} AR ${md("B", a, "AR").toFixed(4)} = ${(md("B", a, "AR") / ar6).toFixed(3)} x B6's; within 1.1: ${md("B", a, "AR") <= 1.1 * ar6}; ` +
    `Rec ${md("B", a, "Rec")} against 1.1 x B6's ${rec6} = ${(1.1 * rec6).toFixed(2)}; within: ${md("B", a, "Rec") <= 1.1 * rec6}`)
compare("B AR: S vs B6", fig("B", "S", "AR"), fig("B", "B6", "AR"))
compare("B AR: B6 vs S", fig("B", "B6", "AR"), fig("B", "S", "AR"))

console.log("\n== The end of every B5 and B7 run ==")
for (const t of ["A", "B"]) {
  const reps = SEEDS.map(s => get(t, "B5", s).report)
  console.log(`  B5 Task ${t}: sigma at the end ${reps.map(r => +r.sigma.toPrecision(3)).join(" ")}; at the bound 10 in ${reps.filter(r => r.sigma >= 10).length}; success rate ${reps.map(r => (r.successes / r.comparisons).toFixed(2)).join(" ")}`)
}
const b5 = fig("B", "B5", "DR"), b1 = median(fig("B", "B1", "DR"))
console.log(`  B5 Task B: seeds with DR above B1's median (${b1.toFixed(4)}): ${b5.filter(v => v > b1).length}`)
for (const s of SEEDS) { const r = get("A", "B7", s).report; console.log(`  B7 seed ${s}: ${r.stop} at trial ${r.stoppedAtTrial}, generation ${r.generations}; the last mean acted for ${((1e6 - r.stoppedAtTrial) / 1e6 * 100).toFixed(1)}% of the run`) }

console.log("\n== Arm C on Task A: the two kinds of run ==")
const cA = fig("A", "C", "R"), collapsed = SEEDS.filter((s, i) => cA[i] > 0.3), bred = SEEDS.filter((s, i) => cA[i] <= 0.3)
for (const [name, group] of [["collapsed (R_A > 0.3)", collapsed], ["breeding", bred]]) {
  const r = group.map(s => get("A", "C", s)), R = r.map(x => x.figures[1e6].R), W = r.map(x => x.report.windows)
  console.log(`  ${name}: seeds ${group.join(" ")}; R_A ${Math.min(...R).toFixed(4)} to ${Math.max(...R).toFixed(4)}, median ${median(R).toFixed(4)}; ` +
    `births ${Math.min(...r.map(x => x.report.census.births))} to ${Math.max(...r.map(x => x.report.census.births))}; ` +
    `living at the window closes ${Math.min(...W.flat().map(w => w.living))} to ${Math.max(...W.flat().map(w => w.living))}; ` +
    `refused per meeting ${Math.min(...r.map(x => x.report.census.refused / x.report.census.meetings)).toFixed(3)} to ${Math.max(...r.map(x => x.report.census.refused / x.report.census.meetings)).toFixed(3)}`)
}
compare("A R: C's breeding seeds vs F (13 against 20)", bred.map(s => get("A", "C", s).figures[1e6].R), fig("A", "F", "R"))

console.log("\n== Secondary measures of the population arms: per run, then median [Q1, Q3] over seeds; totals over seeds ==")
for (const t of ["A", "B"])
  for (const a of ["F", "Fplus", "S", "I", "P", "C"]) {
    const runs = SEEDS.map(s => get(t, a, s)), c = runs.map(r => r.report.census), W = runs.map(r => r.report.windows)
    const sum = k => c.reduce((p, x) => p + x[k], 0)
    console.log(`  Task ${t} ${a}: living mean at the closes ${q3(W.map(w => w.reduce((p, x) => p + x.living, 0) / w.length))}, least ${q3(W.map(w => Math.min(...w.map(x => x.living))))}; ` +
      `births ${sum("births")}, deaths by loss ${sum("lost")}, by starvation ${sum("starved")}, sowings ${sum("sowings")} (per run ${q3(c.map(x => x.sowings))}), ` +
      `read-out acted ${runs.reduce((p, r) => p + r.report.consulted, 0)}; per meeting: births ${q3(c.map(x => x.births / x.meetings))}, refused ${q3(c.map(x => x.refused / x.meetings))}, poor ${q3(c.map(x => x.poor / x.meetings))}; ` +
      `strand length at 10^4 ${q3(W.map(w => w[0].genes))}, 10^5 ${q3(W.map(w => w[9].genes))}, end ${q3(W.map(w => w.at(-1).genes))}; choosiness at the end ${q3(W.map(w => w.at(-1).choosy))}; seconds ${q3(runs.map(r => r.seconds))}`)
    if (!W[0][0].measures) continue
    for (const trait of ["genes", "choosy"])
      for (const term of ["selection", "transmission"]) {
        let out = 0, n = 0, above = 0, below = 0
        const total = W.map(w => w.reduce((p, x) => p + (x.measures?.traits[trait][term].value ?? 0), 0))
        for (const x of W.flat()) {
          const b = x.measures?.traits[trait][term]
          if (!b || b.value === null || b.lo === null) continue
          n++, (above += b.value > b.hi), (below += b.value < b.lo)
        }
        out = above + below
        console.log(`    Price ${trait} ${term}: outside the shadows' band in ${out} of ${n} windows (${(out / n).toFixed(3)}; above ${above}, below ${below}); summed over a run ${q3(total)}, negative in ${total.filter(v => v < 0).length}/20 runs`)
      }
  }
// Every other band-based figure of the measures, as the share of windows inside its band, to be set beside the share measured
// with no selection (measures.md section 7; the protocol's amendment after review, item 5). Never read as beyond chance alone.
console.log("\n== The other band-based measures: share of windows inside the band (no-selection reference in measures.md section 7) ==")
const FIGS = [["choosy mean", m => m.traits.choosy.mean], ["genes mean", m => m.traits.genes.mean], ["choosy sd", m => m.traits.choosy.sd], ["genes sd", m => m.traits.genes.sd],
  ["choosy aligned", m => m.traits.choosy.aligned], ["genes aligned", m => m.traits.genes.aligned], ["takeover", m => m.takeover], ["change", m => m.change],
  ["novelty", m => m.novelty], ["complexity", m => m.complexity], ["ecology", m => m.ecology], ["teams", m => m.teams]]
for (const t of ["A", "B"])
  for (const a of ["F", "Fplus", "I", "P", "C"]) {
    const W = SEEDS.flatMap(s => get(t, a, s).report.windows).map(w => w.measures).filter(Boolean)
    console.log(`  Task ${t} ${a}: ` + FIGS.map(([name, pick]) => {
      const bands = W.map(pick).filter(b => b && b.value !== null && b.lo !== null)
      return `${name} ${(bands.filter(b => b.value >= b.lo && b.value <= b.hi).length / bands.length).toFixed(3)} of ${bands.length}`
    }).join("; "))
  }

console.log("\n== Regret over time: mean regret by stretch of the run, median over seeds ==")
const STRETCH = [[0, 1e4], [1e4, 1e5], [1e5, 5e5], [5e5, 1e6]]
for (const t of ["A", "B"])
  for (const a of ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "F", "Fplus", "S", "I", "P", "C"].filter(a => !(t === "B" && a === "B7")))
    console.log(`  Task ${t} ${a.padEnd(6)} ` + STRETCH.map(([lo, hi]) => `[${lo / 1e3}k,${hi / 1e3}k) ${median(SEEDS.map(s => span(get(t, a, s).block, lo, hi))).toFixed(4)}`).join("  "))

for (const t of ["A", "B"]) console.log(`  Wall-clock, Task ${t}, median seconds: ` + ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "F", "Fplus", "S", "I", "P", "C"].filter(a => !(t === "B" && a === "B7")).map(a => `${a} ${median(SEEDS.map(s => get(t, a, s).seconds)).toFixed(1)}`).join(", "))

console.log("\n== The reference floors, checked (Task A) ==")
for (const a of ["F", "B6"]) {
  const best = [], mid = []
  for (const s of SEEDS) { const v = get("A", a, s).report.strands.map(x => strands(REGIME.A, [x]).value).sort((p, q) => p - q); best.push(v[0]), mid.push(v[v.length >> 1]) }
  console.log(`  ${a}: best living strand per seed ${best.map(v => v.toFixed(4)).join(" ")}; median living strand per seed ${mid.map(v => v.toFixed(4)).join(" ")}`)
}
console.log(`  the constant act 0.3: ${grid(() => 0.3, REGIME.A).toFixed(5)}`)
// points of the parametric policy built by hand, in its normalized coordinates z (theta = theta0 + s z, shared.js)
for (const [what, z] of [["gates of slope 100 cut at x 0.6 and y 0.3", [-1, 1.5, 20, -24, -20, 12]], ["gates of slope 400 cut at x 0.6 and y 0.3", [-1, 1.5, 80, -96, -80, 48]]])
  console.log(`  the parametric policy at l 0.3, h 0.8, ${what}: ${grid(policy(z), REGIME.A).toFixed(5)}`)
