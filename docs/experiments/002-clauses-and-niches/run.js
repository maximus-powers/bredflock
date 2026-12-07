// Experiment 002: Composable crisp if-clauses, length-neutral crossover, and per-place resource niches with
// evolvable phenotype marks (Laws v3).
//
// Reproducible, zero-dependency benchmark directly testing the structural upgrades in @maximuspowers/bredflock v1.0.0:
//   Part 1 — Conjunction expressiveness & stepping-stone dynamics (Task A: x > 0.6 && y < 0.3, exact Exp 001 metric,
//            plus non-deceptive 1D step x > 0.6):
//              (a) Task A seeded invasion (8 of 48 cells start with the 2-condition if-clause): verifies crisp if-clauses
//                  invade and hold to near-zero regret under Laws v3 (impossible under v0's soft linear gate).
//              (b) Task A blind (always-only sowing): honest check of deceptive stepping-stone valleys.
//              (c) 1D step blind (always-only sowing): verifies blind discovery when stepping stones exist.
//   Part 2 — Multi-niche shifting ecological coverage & assortative speciation (4 niches, 2 shift mid-run):
//              (a) Global flow + `unlike` (v0 baseline — competitive exclusion)
//              (b) Per-place flow + `unlike` (independent carrying capacities per niche)
//              (c) Per-place flow + `markAlike` (per-niche carrying capacity + evolvable phenotype-tag assortative mating)
//
// Usage: node docs/experiments/002-clauses-and-niches/run.js [--seeds 10] [--trials 100000] [--steps 40000]

import { flock } from "@maximuspowers/bredflock"

const argv = process.argv.slice(2)
const arg = (k, d) => {
  const i = argv.indexOf(k)
  return i >= 0 ? Number(argv[i + 1]) : d
}
const SEEDS = arg("--seeds", 10)
const TRIALS = arg("--trials", 100_000)
const STEPS = arg("--steps", 40_000)

const mulberry32 = seed => {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length
const sd = xs => {
  const m = mean(xs)
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, xs.length - 1))
}
const median = xs => {
  const s = [...xs].sort((a, b) => a - b)
  return s.length % 2 ? s[(s.length - 1) >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
}
const fmt = (xs, d = 4) => `${mean(xs).toFixed(d)} ± ${sd(xs).toFixed(d)} (med ${median(xs).toFixed(d)})`

// =====================================================================================================================
// PART 1: COMPOSABLE CRISP IF-CLAUSES (TASK A INVASION & BLIND, PLUS 1D STEP BLIND)
// =====================================================================================================================
function runContext(targetFn, { seed, trials, seededGenes = null, test = undefined, tariffAct = undefined }) {
  const rand = mulberry32(100_000 + seed)
  const pop = flock({
    senses: ["x", "y"],
    acts: { out: { base: 0.5, span: 0.5, min: 0, max: 1 } },
    flow: 40,
    purse: 12,
    tariff: tariffAct ? { act: tariffAct } : undefined,
    test,
    seed: 10_000 + seed,
  })
  if (seededGenes) {
    pop.sow(40, { energy: 4 })
    pop.sow(8, { energy: 4, genes: seededGenes })
  } else {
    pop.sow(48, { energy: 4 })
  }

  const due = Array.from({ length: 22 }, () => [])
  let tailReg = 0, tailN = 0
  const tailStart = Math.floor(trials * 0.8)

  for (let t = 0; t < trials; t++) {
    const slot = due[t % 22]
    due[t % 22] = []
    for (const item of slot) {
      if (item.lost) item.cell.lost()
      else item.cell.home({ reward: item.reward })
    }
    if (pop.size === 0) pop.sow(48, { energy: 4 })
    const x = rand(), y = rand()
    const cell = pop.ask()
    const act = cell ? cell.act({ x, y }).out : (pop.consult({ x, y })?.out ?? 0.5)
    const err = Math.abs(act - targetFn(x, y))
    const reg = Math.min(1, 4 * err)
    if (t >= tailStart) {
      tailReg += reg
      tailN++
    }
    if (cell) {
      const lost = err > 0.4 && rand() < 0.5
      const reward = Math.exp(-6 * err)
      const d = Math.floor(rand() * 21)
      if (t + d + 1 < trials) due[(t + d + 1) % 22].push({ cell, lost, reward })
      else if (lost) cell.lost()
      else cell.home({ reward })
    }
  }

  let reg = 0, hi = 0, hn = 0, bi = 0, bn = 0
  for (let ix = 0; ix < 40; ix++) {
    for (let iy = 0; iy < 40; iy++) {
      const x = (ix + 0.5) / 40, y = (iy + 0.5) / 40, tg = targetFn(x, y)
      const e = Math.abs((pop.consult({ x, y }, { eldest: 8 })?.out ?? 0.5) - tg)
      reg += Math.min(1, 4 * e)
      if (tg > 0.5) {
        hn++
        if (e < 0.15) hi++
      } else {
        bn++
        if (e < 0.15) bi++
      }
    }
  }
  const cen = pop.census()
  const ifGenes = Object.entries(cen.kinds).filter(([k]) => k.endsWith(">if")).reduce((a, [, v]) => a + v, 0)
  return {
    consultRegret: reg / 1600,
    tailRegret: tailReg / Math.max(1, tailN),
    highAcc: hi / Math.max(1, hn),
    bgAcc: bi / Math.max(1, bn),
    meanGenes: cen.meanGenes,
    ifPerCell: cen.living ? ifGenes / cen.living : 0,
  }
}

// =====================================================================================================================
// PART 2: MULTI-NICHE SHIFTING ECOLOGICAL COVERAGE & ASSORTATIVE SPECIATION
// =====================================================================================================================
function runNicheWorld(mode, seed, steps) {
  const rand = mulberry32(200_000 + seed)
  const niches = ["north", "east", "south", "west"]
  const targets = { north: 0.15, east: 0.40, south: 0.65, west: 0.90 }
  const shiftAt = Math.floor(steps / 2)

  const flow =
    mode === "global"
      ? 72
      : { north: 18, east: 18, south: 18, west: 18, default: 4 }
  const appeal = mode === "niche+mark" ? "markAlike" : "unlike"

  const pop = flock({
    senses: ["x"],
    acts: {
      niche: { base: 0.5, span: 0.5, min: 0, max: 1 },
      action: { base: 0.5, span: 0.5, min: 0, max: 1 },
    },
    appeal,
    flow,
    purse: 18,
    seed: 20_000 + seed,
  })

  // Sow uniformly across all 4 niches (so every niche starts colonized; default sowing spans [0.25, 0.75] only)
  pop.sow(64, {
    energy: 4,
    genes: i => [
      ["always", "niche", -0.8 + 1.6 * ((i % 4) / 3) + 0.1 * (rand() - 0.5)],
      ["always", "action", 2 * rand() - 1],
      ["always", "choosy", rand() - 0.5],
      ["always", "mark", 2 * rand() - 1],
    ],
  })

  const placeOf = v => niches[Math.min(3, Math.floor(v * 4))]
  const lastPlace = new Map()
  let postShiftQuality = 0

  const measureEcology = () => {
    const counts = Object.fromEntries(niches.map(n => [n, 0]))
    const marksByNiche = Object.fromEntries(niches.map(n => [n, []]))
    for (const v of pop.cells()) {
      const p = lastPlace.get(v.id)
      if (!p) continue
      counts[p]++
      const gMark = v.genes.filter(g => g[0] === "always" && g[1] === "mark").reduce((s, g) => s + g[2], 0)
      marksByNiche[p].push(Math.max(0, Math.min(1, 0.5 + 0.5 * gMark)))
    }
    let qSum = 0, covered = 0
    const quals = {}
    for (const n of niches) {
      const advice = pop.consult({ x: 0.5 }, { place: n, eldest: 6 })
      if (!advice || counts[n] === 0) {
        quals[n] = 0
      } else {
        const err = Math.abs(advice.action - targets[n])
        quals[n] = Math.exp(-6 * err)
        if (err < 0.15) covered++
      }
      qSum += quals[n]
    }
    const minCells = Math.min(...Object.values(counts))
    const nicheMeans = niches.filter(n => marksByNiche[n].length >= 2).map(n => mean(marksByNiche[n]))
    const betweenMarkSd = nicheMeans.length >= 2 ? sd(nicheMeans) : 0
    const withinMarkSd = mean(niches.map(n => (marksByNiche[n].length >= 2 ? sd(marksByNiche[n]) : 0)))
    return { ecoQuality: qSum / 4, covered, minCells, quals, betweenMarkSd, withinMarkSd, counts }
  }

  for (let t = 0; t < steps; t++) {
    if (t === shiftAt) {
      targets.east = 0.85
      targets.west = 0.20
    }
    if (pop.size === 0) pop.sow(64, { energy: 4 })
    const cell = pop.ask()
    if (!cell) continue
    const x = rand()
    const out = cell.act({ x })
    const place = placeOf(out.niche)
    const err = Math.abs(out.action - targets[place])
    if (err > 0.35 && rand() < 0.25) {
      lastPlace.delete(cell.id)
      cell.lost()
    } else {
      lastPlace.set(cell.id, place)
      cell.home({ place, reward: Math.exp(-6 * err) })
    }
    if (t === shiftAt + 5_000) {
      const m = measureEcology()
      postShiftQuality = (m.quals.east + m.quals.west) / 2
    }
  }
  const end = measureEcology()
  return { ...end, postShiftQuality, living: pop.size }
}

// =====================================================================================================================
// RUN AND REPORT
// =====================================================================================================================
const taskA = (x, y) => (x > 0.6 && y < 0.3 ? 0.8 : 0.3)
const task1D = (x, _y) => (x > 0.6 ? 0.8 : 0.3)
const clauseA = [["always", "out", -0.4], ["x", "if", 51 / 127], ["y", "if", -38 / 127], ["always", "out", 1]]

console.log(`Experiment 002 (seeds=${SEEDS}, Part 1 trials=${TRIALS}, Part 2 steps=${STEPS})\n`)

console.log("=== PART 1: COMPOSABLE CRISP IF-CLAUSES & STEPPING-STONE DYNAMICS ===")
console.log("Task A constant oracle regret = 0.1200 (Exp 001 v0 F = 0.158, v0 B6 = 0.147)")
console.log("1D step constant oracle regret = 0.4000\n")

const part1Cases = [
  ["Task A (seeded 8/48, v1)", taskA, { seededGenes: clauseA }],
  ["Task A (seeded 8/48, no-if)", taskA, { seededGenes: clauseA, test: { inert: [["always", "out"], ["x", "out"], ["y", "out"]] } }],
  ["Task A (blind, v1)", taskA, {}],
  ["Task A (blind, fresh)", taskA, { test: { fresh: true } }],
  ["1D step (blind, v1)", task1D, {}],
  ["1D step (blind, fresh)", task1D, { test: { fresh: true } }],
]
for (const [label, fn, opts] of part1Cases) {
  const rs = []
  for (let s = 1; s <= SEEDS; s++) rs.push(runContext(fn, { seed: s, trials: TRIALS, ...opts }))
  console.log(
    `  ${label.padEnd(28)} | consultReg=${fmt(rs.map(r => r.consultRegret))} | tailReg=${fmt(rs.map(r => r.tailRegret))} | highAcc=${fmt(rs.map(r => r.highAcc), 3)} | bgAcc=${fmt(rs.map(r => r.bgAcc), 3)} | genes=${mean(rs.map(r => r.meanGenes)).toFixed(2)} (if=${mean(rs.map(r => r.ifPerCell)).toFixed(2)})`
  )
}

console.log("\n=== PART 2: MULTI-NICHE SHIFTING ECOLOGICAL COVERAGE & SPECIATION ===")
for (const mode of ["global", "niche", "niche+mark"]) {
  const rs = []
  for (let s = 1; s <= SEEDS; s++) rs.push(runNicheWorld(mode, s, STEPS))
  console.log(
    `  ${mode.padEnd(10)} | ecoQuality=${fmt(rs.map(r => r.ecoQuality), 3)} | covered=${fmt(rs.map(r => r.covered), 2)}/4 | minNicheCells=${fmt(rs.map(r => r.minCells), 2)} | postShift=${fmt(rs.map(r => r.postShiftQuality), 3)} | markBetweenSD=${mean(rs.map(r => r.betweenMarkSd)).toFixed(3)} withinSD=${mean(rs.map(r => r.withinMarkSd)).toFixed(3)}`
  )
}
