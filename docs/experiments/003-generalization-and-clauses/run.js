// Experiment 003: Complexity-Theoretic Generalization Across Five Domains (Laws v4).
//
// Reproducible, zero-dependency multi-domain evaluation of evolutionary-flock under Laws v4 (`LAWS.laws = 4`),
// comparing endogenous local-economy evolution against its neutral no-heredity shadow (`test: { fresh: true }`),
// a steady-state tournament GA on the exact same strand genome, (1+1)-ES, and sliding-window contextual Thompson sampling:
//   1. De-novo 2D conjunction discovery from `always`-only default sowing (Task A: x > 0.6 && y < 0.3 ? 0.8 : 0.3)
//   2. Non-stationary abrupt regime switches + continuous Gaussian drift (Task B)
//   3. 3D continuous + multi-clause piecewise nonlinear control
//   4. Sympatric 4-patch consumer-resource ecology in ONE shared place under ONE scalar flow (mid-run niche shift)
//   5. Asynchronous 4D x 4D agentic harness routing across 24 concurrent variable-latency workers (mid-run workload shift)
//
// Usage:
//   node docs/experiments/003-generalization-and-clauses/run.js [--seeds 12] [--fast]

import { Worker, isMainThread, parentPort } from "node:worker_threads"
import { cpus } from "node:os"

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const mean = xs => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length)
const sd = xs => {
  if (xs.length < 2) return 0
  const m = mean(xs)
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1))
}
const median = xs => {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  return s.length % 2 ? s[(s.length - 1) >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
}
const fmt = (xs, d = 4) => `${mean(xs).toFixed(d)} ± ${sd(xs).toFixed(d)} (med ${median(xs).toFixed(d)})`

if (!isMainThread) {
  const { flock } = await import("../../../src/index.js")
  const { source } = await import("../../../src/rng.js")
  const strandMod = await import("../../../src/strand.js")
  const shadowMod = await import("../../../src/shadow.js")

  function mulberry32(seed) {
    let a = seed >>> 0
    return {
      next() {
        a = (a + 0x6d2b79f5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
      },
      gauss() {
        return Math.sqrt(-2 * Math.log(1 - this.next())) * Math.cos(2 * Math.PI * this.next())
      },
    }
  }

  function makeSameGenomeGA({ senses, acts, seed, size = 50, immigrants = 0 }) {
    const bank = flock({ senses, acts, flow: 0, seed })
    const rec = bank.toJSON().record
    const { V } = shadowMod.vocabulary(rec)
    const hostActNames = Object.keys(acts)
    const hostActIdx = hostActNames.map(n => V.act.get(n))
    const senseNames = Array.isArray(senses) ? senses : Object.keys(senses)
    const senseMeta = senseNames.map(n => V.ranges.get(n))
    const ints = view => view.genes.map(([s, a, w]) => [V.sense.get(s), V.act.get(a), Math.round(w * 127)])
    const sowOne = () => ints(bank.view(bank.sow(1)[0]))

    const r = source(seed + 2 ** 32)
    const slots = Array.from({ length: size }, () => ({ genes: sowOne(), outs: [], score: 0, gone: false }))
    let turn = 0, arrivals = 0

    const evalGenes = (genes, obs) => {
      const on = V.senses.map(() => 0)
      on[0] = 1
      for (let k = 0; k < senseNames.length; k++) {
        const [idx, lo, hi] = senseMeta[k]
        on[idx] = clamp((obs[senseNames[k]] - lo) / (hi - lo), 0, 1)
      }
      const vals = strandMod.read(genes, on, V, {})
      const out = {}
      for (let k = 0; k < hostActNames.length; k++) out[hostActNames[k]] = vals[hostActIdx[k]]
      return out
    }
    const pick2 = pool => {
      const i = Math.floor(r.next() * pool.length)
      let j = Math.floor(r.next() * (pool.length - 1))
      if (j >= i) j++
      return pool[i].score > pool[j].score || (pool[i].score === pool[j].score && r.next() < 0.5) ? [pool[i], pool[j]] : [pool[j], pool[i]]
    }
    const breed = () => {
      const pool = slots.filter(s => s.outs.length >= 5)
      if (pool.length < 2) return
      const [a] = pick2(pool), [b] = pick2(pool), [, loser] = pick2(pool)
      const mutA = strandMod.read(a.genes, null, V, {})[strandMod.MUT]
      const mutB = strandMod.read(b.genes, null, V, {})[strandMod.MUT]
      let genes = strandMod.cross(a.genes, b.genes, 2 ** ((mutA + mutB) / 2), V, r).genes
      if (immigrants > 0 && r.next() < immigrants) genes = sowOne()
      loser.gone = true
      slots[slots.indexOf(loser)] = { genes, outs: [], score: 0, gone: false }
    }

    return {
      askAct(obs) { const s = slots[turn++ % size]; return { token: s, out: evalGenes(s.genes, obs) } },
      answer(token, rewardOrNull) {
        if (!token.gone) {
          token.outs.push(rewardOrNull ?? 0)
          if (token.outs.length > 10) token.outs.shift()
          token.score = mean(token.outs)
        }
        if (++arrivals % 10 === 0) breed()
      },
      consult(obs) {
        const top = [...slots].sort((a, b) => b.score - a.score).slice(0, 8)
        const reads = top.map(s => evalGenes(s.genes, obs))
        const out = {}
        for (const name of hostActNames) out[name] = median(reads.map(x => x[name]))
        return out
      },
    }
  }

  function makeOnePlusOneES({ senses, acts, seed, evalTrials = 20 }) {
    const r = source(seed + 12345)
    const senseNames = Array.isArray(senses) ? senses : Object.keys(senses)
    const actEntries = Object.entries(acts)
    const S = senseNames.length, A = actEntries.length
    const perAct = 1 + S + 1 + (S + 1) + (S + 1)
    let parent = new Float64Array(A * perAct), child = null, sigma = 0.5
    let pScores = [], cScores = [], toggle = 0
    const sig = z => 1 / (1 + Math.exp(-clamp(z, -20, 20)))
    const evalVec = (vec, obs) => {
      const xs = senseNames.map(n => Array.isArray(senses) ? obs[n] : clamp((obs[n] - senses[n][0]) / (senses[n][1] - senses[n][0]), 0, 1))
      const out = {}
      for (let a = 0; a < A; a++) {
        const [name, cfg] = actEntries[a], off = a * perAct
        let lin = vec[off] * 0.4
        for (let i = 0; i < S; i++) lin += vec[off + 1 + i] * 0.4 * (xs[i] - 0.5)
        const amp = vec[off + 1 + S] * 0.5
        let g1 = vec[off + 2 + S] * 2.5, g2 = vec[off + 3 + 2 * S] * 2.5
        for (let i = 0; i < S; i++) {
          g1 += vec[off + 3 + S + i] * 5 * (xs[i] - 0.5)
          g2 += vec[off + 4 + 2 * S + i] * 5 * (xs[i] - 0.5)
        }
        out[name] = clamp(cfg.base + cfg.span * (lin + amp * sig(g1) * sig(g2)), cfg.min ?? -Infinity, cfg.max ?? Infinity)
      }
      return out
    }
    const spawnChild = () => { child = Float64Array.from(parent, v => v + sigma * r.gauss()); pScores = []; cScores = []; toggle = 0 }
    spawnChild()
    return {
      askAct(obs) {
        if (pScores.length >= evalTrials && cScores.length >= evalTrials) return { token: null, out: evalVec(parent, obs) }
        const useChild = (toggle++ % 2 === 1 && cScores.length < evalTrials) || pScores.length >= evalTrials
        return { token: useChild ? "c" : "p", out: evalVec(useChild ? child : parent, obs) }
      },
      answer(token, rewardOrNull) {
        if (!token) return
        const v = rewardOrNull ?? 0
        if (token === "c") cScores.push(v); else pScores.push(v)
        if (pScores.length >= evalTrials && cScores.length >= evalTrials) {
          const win = mean(cScores) >= mean(pScores)
          if (win) parent = child
          sigma = clamp(sigma * Math.exp(win ? 1 / 3 : -1 / 12), 1e-3, 5)
          spawnChild()
        }
      },
      consult(obs) { return evalVec(parent, obs) },
    }
  }

  function makeSWThompson({ senses, acts, seed, binsPerDim = 5, armsPerAct = 11, window = 5000 }) {
    const r = source(seed + 54321)
    const senseNames = Array.isArray(senses) ? senses : Object.keys(senses)
    const actEntries = Object.entries(acts)
    const nBins = binsPerDim ** senseNames.length, nArms = armsPerAct ** actEntries.length
    const sum = new Float64Array(nBins * nArms), cnt = new Int32Array(nBins * nArms)
    const ring = []; let head = 0, step = 0
    const binOf = obs => {
      let idx = 0
      for (let i = 0; i < senseNames.length; i++) {
        const n = senseNames[i], x = Array.isArray(senses) ? obs[n] : clamp((obs[n] - senses[n][0]) / (senses[n][1] - senses[n][0]), 0, 1)
        idx = idx * binsPerDim + Math.min(binsPerDim - 1, Math.max(0, Math.floor(x * binsPerDim)))
      }
      return idx
    }
    const decodeArm = arm => {
      const out = {}; let rem = arm
      for (let a = actEntries.length - 1; a >= 0; a--) {
        const [name, cfg] = actEntries[a], k = rem % armsPerAct
        rem = Math.floor(rem / armsPerAct)
        const lo = Number.isFinite(cfg.min) ? cfg.min : cfg.base - cfg.span
        const hi = Number.isFinite(cfg.max) ? cfg.max : cfg.base + cfg.span
        out[name] = lo + (hi - lo) * (k / Math.max(1, armsPerAct - 1))
      }
      return out
    }
    const pickArm = (b, greedy = false) => {
      const base = b * nArms; let best = 0, bestVal = -Infinity
      for (let a = 0; a < nArms; a++) {
        const prec = 4 + 16 * cnt[base + a], mu = (2 + 16 * sum[base + a]) / prec
        const val = greedy ? mu : mu + r.gauss() / Math.sqrt(prec)
        if (val > bestVal) { bestVal = val; best = a }
      }
      return best
    }
    return {
      askAct(obs) {
        step++
        while (head < ring.length && ring[head].step <= step - window) {
          const old = ring[head++]; if (old.done) { cnt[old.idx]--; sum[old.idx] -= old.v } old.expired = true
        }
        if (head > 8192) { ring.splice(0, head); head = 0 }
        const b = binOf(obs), a = pickArm(b, false)
        const entry = { step, idx: b * nArms + a, done: false, expired: false, v: 0 }
        ring.push(entry)
        return { token: entry, out: decodeArm(a) }
      },
      answer(entry, rewardOrNull) {
        if (!entry || entry.expired) return
        entry.done = true; entry.v = rewardOrNull ?? 0; cnt[entry.idx]++; sum[entry.idx] += entry.v
      },
      consult(obs) { return decodeArm(pickArm(binOf(obs), true)) },
    }
  }

  function makeFlockRunner({ senses, acts, seed, flow = 80, sowN = 48, extra = {} }) {
    const pop = flock({ senses, acts, flow, seed, ...extra })
    pop.sow(sowN)
    return {
      pop, sowings: 1,
      askAct(obs) {
        if (pop.size < 2) { pop.sow(sowN); this.sowings++ }
        const cell = pop.ask()
        if (cell) return { token: cell, out: cell.act(obs) }
        return { token: null, out: pop.consult(obs) }
      },
      answer(cell, rewardOrNull) {
        if (!cell || !pop.view(cell.id)) return
        if (rewardOrNull === null) cell.lost()
        else cell.home({ reward: rewardOrNull })
      },
      consult(obs) { return pop.consult(obs) },
    }
  }

  const makeArm = (arm, o, flow, sowN) => {
    if (arm === "flock") return makeFlockRunner({ ...o, flow, sowN })
    if (arm === "fresh") return makeFlockRunner({ ...o, flow, sowN, extra: { test: { fresh: true } } })
    if (arm === "ga0") return makeSameGenomeGA({ ...o, size: sowN, immigrants: 0 })
    if (arm === "ga") return makeSameGenomeGA({ ...o, size: sowN, immigrants: 0.08 })
    if (arm === "es") return makeOnePlusOneES(o)
    if (arm === "ts") return makeSWThompson(o)
    if (arm === "ts4") return makeSWThompson({ ...o, binsPerDim: 4, armsPerAct: 3 })
    throw new Error("Unknown arm " + arm)
  }

  function runJob({ domain, arm, seed, trials }) {
    if (domain === "taskA" || domain === "taskB") {
      const task = domain === "taskA" ? "A" : "B"
      const r = source(seed), rB = source(seed + 2 ** 32)
      const senses = ["x", "y"], acts = { threshold: { base: 0.5, span: 0.5, min: 0, max: 1 } }
      const runner = makeArm(arm, { senses, acts, seed: 10_000 + seed }, 101, 50)
      let alpha = 0.6, beta = 0.3, sx = 1, sy = -1, h = 0.8, l = 0.3
      const reflect = v => (v < 0.05 ? 0.1 - v : v > 0.95 ? 1.9 - v : v)
      const targetAt = (x, y) => ((sx * (x - alpha) > 0 && sy * (y - beta) > 0) ? h : l)
      const due = Array.from({ length: 23 }, () => [])
      let sumReg = 0, tailReg = 0, tailN = 0, afterSwitchReg = 0, afterSwitchN = 0, sinceSwitch = Infinity
      const tailStart = Math.floor(trials * 0.85)
      for (let t = 0; t < trials; t++) {
        if (task === "B" && t > 0) {
          if (t % 20_000 === 0) {
            alpha = 0.2 + 0.6 * rB.next(); beta = 0.2 + 0.6 * rB.next()
            sx = rB.next() < 0.5 ? 1 : -1; sy = rB.next() < 0.5 ? 1 : -1
            do { h = 0.1 + 0.8 * rB.next(); l = 0.1 + 0.8 * rB.next() } while (Math.abs(h - l) < 0.3)
            sinceSwitch = 0
          } else { h = reflect(h + 0.002 * rB.gauss()); l = reflect(l + 0.002 * rB.gauss()) }
        }
        const bucket = due[t % 23]
        if (bucket.length) { bucket.sort((a, b) => a.key - b.key); for (const item of bucket) runner.answer(item.token, item.val); bucket.length = 0 }
        const x = r.next(), y = r.next(), eps = 0.05 * r.gauss(), u = r.next(), d = Math.floor(r.next() * 21), key = r.next()
        const { token, out } = runner.askAct({ x, y })
        const act = clamp(out?.threshold ?? 0.5, 0, 1), err = Math.abs(act - targetAt(x, y)), reg = Math.min(1, 4 * err)
        sumReg += reg
        if (t >= tailStart) { tailReg += reg; tailN++ }
        if (sinceSwitch < 2_000) { afterSwitchReg += reg; afterSwitchN++; sinceSwitch++ }
        const lost = err > 0.4 && u < 0.5, val = lost ? null : Math.max(0, 1 - 4 * err + eps)
        if (t + d + 1 < trials) due[(t + d + 1) % 23].push({ token, val, key })
      }
      let consultReg = 0, cornerHits = 0, cornerN = 0, bgHits = 0, bgN = 0
      if (task === "A") {
        for (let ix = 0; ix < 40; ix++) for (let iy = 0; iy < 40; iy++) {
          const x = (ix + 0.5) / 40, y = (iy + 0.5) / 40, tg = targetAt(x, y)
          const e = Math.abs(clamp(runner.consult({ x, y })?.threshold ?? 0.5, 0, 1) - tg)
          consultReg += Math.min(1, 4 * e)
          if (tg > 0.5) { cornerN++; if (e < 0.15) cornerHits++ } else { bgN++; if (e < 0.15) bgHits++ }
        }
      }
      return { DR: sumReg / trials, RA: tailReg / Math.max(1, tailN), AR: afterSwitchN ? afterSwitchReg / afterSwitchN : 0, consultRA: consultReg / 1600, cornerAcc: cornerHits / Math.max(1, cornerN), bgAcc: bgHits / Math.max(1, bgN) }
    }

    if (domain === "nonlinear3d") {
      const r = mulberry32(300_000 + seed)
      const senses = ["x", "y", "z"], acts = { u: { base: 0.5, span: 0.5, min: 0, max: 1 } }
      const runner = makeArm(arm, { senses, acts, seed: 30_000 + seed }, 90, 50)
      const target = (x, y, z) => clamp(0.18 + 0.34 * x + (y > 0.55 && z < 0.45 ? 0.38 : 0) - (x > 0.65 && y > 0.65 ? 0.30 : 0), 0, 1)
      const due = Array.from({ length: 18 }, () => [])
      let tailReg = 0, tailN = 0; const tailStart = Math.floor(trials * 0.85)
      for (let t = 0; t < trials; t++) {
        const slot = due[t % 18]; for (const item of slot) runner.answer(item.token, item.val); slot.length = 0
        const x = r.next(), y = r.next(), z = r.next()
        const { token, out } = runner.askAct({ x, y, z }), err = Math.abs(clamp(out?.u ?? 0.5, 0, 1) - target(x, y, z))
        if (t >= tailStart) { tailReg += Math.min(1, 4 * err); tailN++ }
        const lost = err > 0.42 && r.next() < 0.4, val = lost ? null : Math.max(0, 1 - 3.5 * err + 0.04 * r.gauss())
        const d = Math.floor(r.next() * 16); if (t + d + 1 < trials) due[(t + d + 1) % 18].push({ token, val })
      }
      let gridReg = 0, n = 0
      for (let ix = 0; ix < 15; ix++) for (let iy = 0; iy < 15; iy++) for (let iz = 0; iz < 15; iz++) {
        const x = (ix + 0.5) / 15, y = (iy + 0.5) / 15, z = (iz + 0.5) / 15
        gridReg += Math.min(1, 4 * Math.abs(clamp(runner.consult({ x, y, z })?.u ?? 0.5, 0, 1) - target(x, y, z))); n++
      }
      return { tailReg: tailReg / Math.max(1, tailN), consultReg: gridReg / n }
    }

    if (domain === "sympatric") {
      const r = mulberry32(400_000 + seed)
      const senses = ["scarcity0", "scarcity1", "scarcity2", "scarcity3"]
      const acts = { patch: { base: 0.5, span: 0.5, min: 0, max: 1 }, skill: { base: 0.5, span: 0.5, min: 0, max: 1 } }
      const runner = makeArm(arm, { senses, acts, seed: 40_000 + seed }, 72, 64)
      const targets = [0.12, 0.37, 0.63, 0.88], pools = [1.0, 1.0, 1.0, 1.0], regen = 0.28, shiftAt = Math.floor(trials / 2)
      let tailHarvest = 0, tailN = 0; const recentCounts = [0, 0, 0, 0], recentErr = [[], [], [], []], tailStart = Math.floor(trials * 0.8)
      for (let t = 0; t < trials; t++) {
        if (t === shiftAt) { targets[1] = 0.82; targets[3] = 0.22 }
        for (let k = 0; k < 4; k++) pools[k] = Math.min(4.0, pools[k] + regen)
        const obs = { scarcity0: clamp(pools[0] / 4, 0, 1), scarcity1: clamp(pools[1] / 4, 0, 1), scarcity2: clamp(pools[2] / 4, 0, 1), scarcity3: clamp(pools[3] / 4, 0, 1) }
        const { token, out } = runner.askAct(obs)
        const p = Math.min(3, Math.max(0, Math.floor(clamp(out?.patch ?? 0.5, 0, 0.9999) * 4))), sk = clamp(out?.skill ?? 0.5, 0, 1)
        const err = Math.abs(sk - targets[p]), harvest = Math.min(1.2, pools[p]) * Math.max(0, 1 - 4 * err)
        pools[p] -= harvest * 0.85
        if (t >= tailStart) { tailHarvest += harvest; tailN++; recentCounts[p]++; recentErr[p].push(err) }
        if (err > 0.45 && r.next() < 0.25) runner.answer(token, null); else runner.answer(token, harvest)
      }
      const coveredPatches = [0, 1, 2, 3].filter(k => recentCounts[k] >= tailN * 0.08 && mean(recentErr[k]) < 0.15).length
      return { harvestRate: tailHarvest / Math.max(1, tailN), coveredPatches, minPatchShare: Math.min(...recentCounts) / Math.max(1, tailN) }
    }

    if (domain === "agent") {
      const r = mulberry32(500_000 + seed)
      const senses = ["complexity", "ambiguity", "retryDepth", "budgetPressure"]
      const acts = {
        planDepth: { base: 0.5, span: 0.5, min: 0, max: 1 },
        temperature: { base: 0.5, span: 0.5, min: 0, max: 1 },
        verifyDepth: { base: 0.5, span: 0.5, min: 0, max: 1 },
        toolBreadth: { base: 0.5, span: 0.5, min: 0, max: 1 },
      }
      const runner = makeArm(arm, { senses, acts, seed: 50_000 + seed }, 85, 56)
      const shiftAt = Math.floor(trials / 2), due = Array.from({ length: 65 }, () => [])
      const drawTask = t => {
        const sh = t >= shiftAt, u = r.next()
        if (u < (sh ? 0.15 : 0.40)) return { complexity: 0.05 + 0.25 * r.next(), ambiguity: 0.05 + 0.25 * r.next(), retryDepth: 0, budgetPressure: 0.5 + 0.5 * r.next(), opt: { planDepth: 0.10, temperature: 0.20, verifyDepth: 0.15, toolBreadth: 0.15 } }
        if (u < (sh ? 0.45 : 0.75)) return { complexity: 0.70 + 0.30 * r.next(), ambiguity: 0.55 + 0.40 * r.next(), retryDepth: 0.25 * r.next(), budgetPressure: 0.10 + 0.35 * r.next(), opt: { planDepth: 0.88, temperature: 0.35, verifyDepth: 0.90, toolBreadth: 0.75 } }
        if (u < (sh ? 0.80 : 0.90)) return { complexity: 0.55 + 0.40 * r.next(), ambiguity: 0.40 + 0.40 * r.next(), retryDepth: 0.65 + 0.35 * r.next(), budgetPressure: 0.20 + 0.40 * r.next(), opt: { planDepth: 0.60, temperature: 0.88, verifyDepth: 0.85, toolBreadth: 0.90 } }
        return { complexity: 0.45 + 0.30 * r.next(), ambiguity: 0.15 + 0.25 * r.next(), retryDepth: 0.20 * r.next(), budgetPressure: 0.78 + 0.22 * r.next(), opt: { planDepth: 0.35, temperature: 0.15, verifyDepth: 0.55, toolBreadth: 0.25 } }
      }
      let tailNet = 0, tailPass = 0, tailTimeouts = 0, tailN = 0; const tailStart = Math.floor(trials * 0.75)
      for (let t = 0; t < trials; t++) {
        const slot = due[t % 65]; for (const item of slot) runner.answer(item.token, item.val); slot.length = 0
        const job = drawTask(t)
        const obs = { complexity: job.complexity, ambiguity: job.ambiguity, retryDepth: job.retryDepth, budgetPressure: job.budgetPressure }
        const { token, out } = runner.askAct(obs)
        const p = clamp(out?.planDepth ?? 0.5, 0, 1), temp = clamp(out?.temperature ?? 0.5, 0, 1), ver = clamp(out?.verifyDepth ?? 0.5, 0, 1), tb = clamp(out?.toolBreadth ?? 0.5, 0, 1)
        const spend = 0.35 * p + 0.35 * ver + 0.30 * tb
        const timedOut = r.next() < (spend * job.budgetPressure > 0.58 ? clamp((spend * job.budgetPressure - 0.58) * 2.5, 0, 0.9) : 0)
        const wErr = 0.30 * Math.abs(p - job.opt.planDepth) + 0.25 * Math.abs(temp - job.opt.temperature) + 0.25 * Math.abs(ver - job.opt.verifyDepth) + 0.20 * Math.abs(tb - job.opt.toolBreadth)
        const passed = !timedOut && r.next() < clamp(1.08 - 2.2 * wErr + 0.05 * r.gauss(), 0, 1)
        const quality = timedOut ? 0 : clamp(1 - 1.8 * wErr, 0, 1)
        const netU = timedOut ? -0.25 : (passed ? 0.65 + 0.35 * quality : 0.15 * quality) - 0.22 * spend * (0.4 + 0.6 * job.budgetPressure)
        const reward = timedOut ? null : Math.max(0, netU + 0.03 * r.gauss())
        if (t >= tailStart) { tailNet += netU; tailPass += passed ? 1 : 0; tailTimeouts += timedOut ? 1 : 0; tailN++ }
        const lat = Math.min(62, Math.max(1, Math.round(2 + 45 * spend + 12 * job.complexity * r.next())))
        if (t + lat < trials) due[(t + lat) % 65].push({ token, val: reward })
      }
      return { tailUtility: tailNet / Math.max(1, tailN), passRate: tailPass / Math.max(1, tailN), timeoutRate: tailTimeouts / Math.max(1, tailN) }
    }
    throw new Error("Unknown domain " + domain)
  }

  parentPort.on("message", job => parentPort.postMessage({ id: job.id, res: runJob(job) }))
} else {
  const argv = process.argv.slice(2)
  const FAST = argv.includes("--fast")
  const argVal = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? Number(argv[i + 1]) : d }
  const SEEDS = argVal("--seeds", FAST ? 8 : 12)
  const NWORKERS = Math.min(cpus().length, 10)
  const workers = Array.from({ length: NWORKERS }, () => { const w = new Worker(new URL(import.meta.url)); w.setMaxListeners(0); return w })

  function runPool(jobs) {
    return new Promise((resolve, reject) => {
      const out = new Array(jobs.length); let cursor = 0, done = 0
      const dispatch = w => {
        if (cursor >= jobs.length) return
        const idx = cursor++, job = { ...jobs[idx], id: idx }
        w.once("message", msg => { out[msg.id] = msg.res; if (++done === jobs.length) resolve(out); else dispatch(w) })
        w.postMessage(job)
      }
      for (const w of workers) { w.once("error", reject); dispatch(w) }
    })
  }

  const seeds = Array.from({ length: SEEDS }, (_, i) => i + 1)
  console.log(`Experiment 003 — Five-Domain Generalization Suite (Laws v4, seeds=${SEEDS}, mode=${FAST ? "FAST" : "FULL"})\n`)

  for (const [domain, title, tr, arms, render] of [
    ["taskA", `1. DE-NOVO 2D CONJUNCTION DISCOVERY (${FAST ? 150_000 : 300_000} trials, lower regret = better)`, FAST ? 150_000 : 300_000,
      [["flock", "evolutionary-flock (Laws v4)"], ["fresh", "fresh shadow"], ["ga0", "Same-Genome GA"], ["es", "(1+1)-ES"], ["ts", "SW-Thompson (5x5x11)"]],
      rs => `RA=${fmt(rs.map(x => x.RA))} | consultRA=${fmt(rs.map(x => x.consultRA))} | cornerAcc=${mean(rs.map(x => x.cornerAcc)).toFixed(3)} | bgAcc=${mean(rs.map(x => x.bgAcc)).toFixed(3)}`],
    ["taskB", `2. NON-STATIONARY ABRUPT SWITCHES + DRIFT (${FAST ? 140_000 : 300_000} trials, lower regret = better)`, FAST ? 140_000 : 300_000,
      [["flock", "evolutionary-flock (Laws v4)"], ["fresh", "fresh shadow"], ["ga", "Same-Genome GA"], ["es", "(1+1)-ES"], ["ts", "SW-Thompson (5x5x11)"]],
      rs => `DR=${fmt(rs.map(x => x.DR))} | postSwitchAR=${fmt(rs.map(x => x.AR))}`],
    ["nonlinear3d", `3. 3D CONTINUOUS + MULTI-CLAUSE NONLINEAR CONTROL (${FAST ? 120_000 : 250_000} trials, lower regret = better)`, FAST ? 120_000 : 250_000,
      [["flock", "evolutionary-flock (Laws v4)"], ["fresh", "fresh shadow"], ["ga0", "Same-Genome GA"], ["es", "(1+1)-ES"], ["ts", "SW-Thompson (5^3x11)"]],
      rs => `tailReg=${fmt(rs.map(x => x.tailReg))} | consultGridReg=${fmt(rs.map(x => x.consultReg))}`],
    ["sympatric", `4. SYMPATRIC 4-PATCH ECOLOGY IN ONE SHARED PLACE (${FAST ? 60_000 : 120_000} steps, higher harvest = better)`, FAST ? 60_000 : 120_000,
      [["flock", "evolutionary-flock (Laws v4)"], ["ga0", "Same-Genome GA (0 imm)"], ["ga", "Same-Genome GA (8% imm)"], ["es", "(1+1)-ES"]],
      rs => `harvest=${fmt(rs.map(x => x.harvestRate))} | patchesCovered=${mean(rs.map(x => x.coveredPatches)).toFixed(2)}/4 | minPatchShare=${mean(rs.map(x => x.minPatchShare)).toFixed(3)}`],
    ["agent", `5. ASYNC 4D x 4D AGENTIC HARNESS ROUTING (${FAST ? 80_000 : 160_000} runs, higher utility = better)`, FAST ? 80_000 : 160_000,
      [["flock", "evolutionary-flock (Laws v4)"], ["fresh", "fresh shadow"], ["ga", "Same-Genome GA"], ["es", "(1+1)-ES"], ["ts4", "SW-Thompson (4^4x3^4)"]],
      rs => `tailUtil=${fmt(rs.map(x => x.tailUtility))} | passRate=${mean(rs.map(x => x.passRate)).toFixed(3)} | timeoutRate=${mean(rs.map(x => x.timeoutRate)).toFixed(3)}`],
  ]) {
    console.log(`--- ${title} ---`)
    for (const [arm, label] of arms) {
      const rs = await runPool(seeds.map(seed => ({ domain, arm, seed, trials: tr })))
      console.log(`  ${label.padEnd(24)} | ${render(rs)}`)
    }
    console.log()
  }

  for (const w of workers) await w.terminate()
}
