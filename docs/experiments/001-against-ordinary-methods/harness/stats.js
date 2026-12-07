// The statistics of PROTOCOL.md sections 5 to 7: recovery and regret after a change, medians and quartiles, the one-sided
// Mann-Whitney U test and the Wilcoxon signed-rank test, both exact with ties, "clearly beats", and the thresholds, which
// print the answer in one line. `node stats.js [results-dir]` reads every run and prints the tables and the answer.

import { readFileSync, readdirSync, existsSync } from "node:fs"
import { fileURLToPath } from "node:url"

// ---- recovery (section 5) ------------------------------------------------------------------------------------------------
// After a change at trial c (the first trial of the new regime, counted from 0), the least k such that the mean of 1 - r
// over the trailing 500 trials c + k - 500 .. c + k - 1 is at least 90% of its mean over the 2,000 trials before c; 20,000
// if none. The trailing trials lie wholly after the change, so k is at least 500 (amendment of 2026-12-06).
export const TRAIL = 500, BEFORE = 2_000, CAP = 20_000
export function recovery(regret, c) {
  let before = 0
  for (let t = c - BEFORE; t < c; t++) before += 1 - regret[t]
  const want = 0.9 * (before / BEFORE) * TRAIL
  let sum = 0
  for (let k = 1; k <= CAP; k++) {
    sum += 1 - regret[c + k - 1]
    if (k > TRAIL) sum -= 1 - regret[c + k - 1 - TRAIL]
    // a tolerance for the order of a float sum, far below one trial's part
    if (k >= TRAIL && sum >= want - 1e-9) return k
  }
  return CAP
}

// The mean regret over the 2,000 trials from a change on, the change's first trial included (amendment of 2026-12-06, the
// measure of Y2): unlike recovery it is not measured against the arm's own level, so an arm that learns nothing scores badly.
export const AFTER = 2_000
export function after(regret, c) {
  const end = Math.min(regret.length, c + AFTER)
  let sum = 0
  for (let t = c; t < end; t++) sum += regret[t]
  return sum / (end - c)
}

// ---- summaries -----------------------------------------------------------------------------------------------------------
// quartiles by linear interpolation between order statistics (Hyndman and Fan type 7)
export function quantile(xs, p) {
  const a = [...xs].sort((u, v) => u - v), h = (a.length - 1) * p, i = Math.floor(h)
  return i + 1 < a.length ? a[i] + (h - i) * (a[i + 1] - a[i]) : a[i]
}
export const median = xs => quantile(xs, 0.5)
export const iqr = xs => [quantile(xs, 0.25), quantile(xs, 0.75)]

// twice the average ranks, 1-based: an average rank is whole or a half, so doubled it is a whole number and counts exactly
function ranks2(v) {
  const o = v.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]), r = new Array(v.length)
  for (let i = 0; i < o.length; ) {
    let j = i
    while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++
    for (let k = i; k <= j; k++) r[o[k][1]] = i + j + 2
    i = j + 1
  }
  return r
}

// ---- the one-sided Mann-Whitney U test of "x lower than y" (section 6) --------------------------------------------------
// U is the number of pairs with x below y, a tie counting one half. p is exact, ties included: the share of the C(m+n, m)
// equally likely ways to choose which values are x's whose rank sum is at most the one seen.
export function mannWhitney(x, y) {
  const m = x.length, n = y.length, two = ranks2([...x, ...y])
  const seen = two.slice(0, m).reduce((s, v) => s + v, 0), top = two.reduce((s, v) => s + v, 0)
  // f[i][s]: the ways to choose i of the values so far whose doubled ranks sum to s
  const f = Array.from({ length: m + 1 }, () => new Float64Array(top + 1))
  f[0][0] = 1
  for (const v of two) for (let i = m; i >= 1; i--) for (let s = top; s >= v; s--) f[i][s] += f[i - 1][s - v]
  let tail = 0, total = 0
  f[m].forEach((c, s) => ((total += c), (tail += s <= seen ? c : 0)))
  return { U: m * n + (m * (m + 1)) / 2 - seen / 2, p: tail / total, method: "exact" }
}

// ---- the Wilcoxon signed-rank test on pairs, one-sided "x lower than y" (reported, not judged) --------------------------
// Zero differences are dropped (Wilcoxon's own rule). W is the rank sum of the negative differences, p exact, ties included:
// the share of the 2^n equally likely signings whose W is at least the one seen.
export function wilcoxon(x, y) {
  const d = x.map((v, i) => v - y[i]).filter(v => v !== 0), n = d.length
  if (!n) return { W: 0, n, p: 1, method: "no nonzero pairs" }
  const two = ranks2(d.map(Math.abs)), W2 = d.reduce((s, v, i) => s + (v < 0 ? two[i] : 0), 0)
  const top = two.reduce((s, v) => s + v, 0), c = new Float64Array(top + 1)
  c[0] = 1
  for (const v of two) for (let s = top; s >= v; s--) c[s] += c[s - v]
  return { W: W2 / 2, n, p: c.reduce((s, k, w) => s + (w >= W2 ? k : 0), 0) / 2 ** n, method: "exact" }
}

// "X clearly beats Y": the median of X at most 0.9 times the median of Y, and the one-sided Mann-Whitney p below 0.01
export const clearlyBeats = (x, y) => median(x) <= 0.9 * median(y) && mannWhitney(x, y).p < 0.01

// ---- the thresholds of section 7, at 10^6 ---------------------------------------------------------------------------------
// v(task, arm, measure) gives the 20 per-seed values. Returns each condition and the answer.
export function answer(v) {
  const md = (task, arm, k) => median(v(task, arm, k))
  const base = ["B1", "B2", "B3", "B4", "B5", "B6"], best = base.reduce((p, q) => (md("B", q, "DR") < md("B", p, "DR") ? q : p))
  const c = {
    best,
    Y1: md("B", "F", "DR") <= 1.5 * md("B", best, "DR"),
    Y2: md("B", "F", "AR") <= 1.1 * md("B", "B6", "AR"),
    Y3: clearlyBeats(v("B", "F", "DR"), v("B", "S", "DR")),
    N1: md("A", "F", "R") > 2 * md("A", "B6", "R") && md("B", "F", "DR") > 2 * md("B", "B6", "DR"),
    N2: !clearlyBeats(v("A", "F", "R"), v("A", "S", "R")),
  }
  // "no" wins: a population that does not beat its own no-heredity shadow on the fixed signal has not shown learning
  c.answer = c.N1 || c.N2 ? "no" : c.Y1 && c.Y2 && c.Y3 ? "yes" : "in between"
  const words = { yes: "Yes: an engine for living systems", no: "No: a toolkit for studying emergence, or nothing", "in between": "In between" }
  const flag = k => `${k} ${c[k] ? "holds" : "fails"}`
  c.line = `${words[c.answer]} (${["Y1", "Y2", "Y3", "N1", "N2"].map(flag).join(", ")}; B* = ${best}).`
  return c
}

// ---- reading the runs ----------------------------------------------------------------------------------------------------
export const BUDGETS = [1e4, 1e5, 1e6]
// all.js's rehearsal: the whole plan on the smoke task at these seeds and this budget, each run labeled with the task it
// stands in for. Its figures are read as that task's, so that every table and the answer can be printed, and mean nothing.
export const REHEARSAL = { seeds: [900, 901, 902, 903], trials: 10_000 }
export function load(dir) {
  const runs = readdirSync(dir).filter(f => f.endsWith(".json") && !f.endsWith(".crash1.json")).map(f => JSON.parse(readFileSync(`${dir}/${f}`, "utf8")))
  const v = (task, arm, k, budget = 1e6) =>
    runs.filter(r => (r.rehearsal ?? r.task) === task && r.arm === arm && r.figures?.[budget]).sort((p, q) => p.seed - q.seed).map(r => r.figures[budget][k])
  v.rehearsal = runs.some(r => r.rehearsal)
  if (v.rehearsal && runs.some(r => !r.rehearsal)) throw new Error(`${dir} mixes a rehearsal with real runs`)
  return v
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ?? fileURLToPath(new URL("../results", import.meta.url))
  if (!existsSync(dir)) throw new Error(`no results in ${dir}`)
  const v = load(dir), f = x => (x === null || x === undefined ? "-" : x.toPrecision(4))
  // a rehearsal is judged at its own budget and seeds, so that every line prints; it is never evidence
  const want = v.rehearsal ? REHEARSAL.seeds.length : 20, at = v.rehearsal ? REHEARSAL.trials : 1e6
  const warn = v.rehearsal ? "REHEARSAL on the smoke task, not experiment 001: every figure and the answer below mean nothing. " : ""
  if (warn) console.log(warn)
  for (const [task, arms, measuresOf] of [
    ["A", ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "F", "Fplus", "S", "I", "P", "C"], ["R"]],
    ["B", ["B1", "B2", "B3", "B4", "B5", "B6", "F", "Fplus", "S", "I", "P", "C"], ["DR", "AR", "Rec"]],
  ])
    for (const budget of BUDGETS.filter(n => n <= at)) {
      console.log(`\n${warn ? "[rehearsal] " : ""}Task ${task}, ${budget} trials: median [IQR] over seeds`)
      for (const arm of arms) {
        const cols = measuresOf.map(k => {
          const xs = v(task, arm, k, budget).filter(x => x !== null)
          return xs.length ? `${k} ${f(median(xs))} [${iqr(xs).map(f).join(", ")}] (${xs.length})` : `${k} -`
        })
        console.log(`  ${arm.padEnd(6)} ${cols.join("   ")}`)
      }
    }
  const tests = [["A", "R"], ["B", "DR"], ["B", "AR"], ["B", "Rec"]]
  // C is a host's choice, not an ablation: it is tested against F as I and P are, and enters no threshold
  console.log(`\n${warn ? "[rehearsal] " : ""}F against S, I, P and C, one-sided (F lower)`)
  for (const other of ["S", "I", "P", "C"])
    for (const [task, k] of tests) {
      const x = v(task, "F", k, at), y = v(task, other, k, at)
      if (x.length !== want || y.length !== want || x.includes(null) || y.includes(null)) continue
      const mw = mannWhitney(x, y), wx = wilcoxon(x, y)
      console.log(`  ${task} ${k.padEnd(3)} F vs ${other}: MW U ${mw.U} p ${mw.p.toExponential(3)} (${mw.method}); Wilcoxon W ${wx.W} p ${wx.p.toExponential(3)} (${wx.method}); clearly beats: ${clearlyBeats(x, y)}`)
    }
  const ready = ["B1", "B2", "B3", "B4", "B5", "B6", "F", "S"].every(arm => v("B", arm, "DR", at).length === want) && ["B6", "F", "S"].every(arm => v("A", arm, "R", at).length === want)
  console.log("\n" + warn + (ready ? answer((task, arm, k) => v(task, arm, k, at)).line : "Not every run the thresholds need is here, so there is no answer."))
}
