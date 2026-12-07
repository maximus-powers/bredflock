// The harness of experiment 001, on the pieces that have a known answer. Only the smoke task is run; Task B's stream is
// made and inspected, never acted on, and Task A's not at all.

import { test } from "node:test"
import assert from "node:assert/strict"
import { source } from "../src/rng.js"

const H = "../docs/experiments/001-against-ordinary-methods/harness/"
const { stream, load } = await import(H + "streams.js")
const { run } = await import(H + "run.js")
const S = await import(H + "stats.js")
const floors = await import(H + "floors.js")
const { cma } = await import(H + "arms/cma.js")
const { evaluations } = await import(H + "cma-check.js")
const { population } = await import(H + "arms/population.js")
const { default: C } = await import(H + "arms/C.js")
const all = await import(H + "all.js")

test("a stream repeats from its seed and matches its pin", () => {
  assert.equal(stream("smoke", 900).checksum, load("smoke", 900).checksum)
  assert.notEqual(stream("smoke", 901).checksum, stream("smoke", 900).checksum)
})

test("the smoke stream: delays 0 to 20, the smoke target", () => {
  const s = stream("smoke", 900, 50_000)
  assert.equal(Math.min(...s.d), 0)
  assert.equal(Math.max(...s.d), 20)
  for (let t = 0; t < 1000; t++) assert.equal(s.target[t], s.y[t] > 0.5 ? 0.7 : 0.2)
})

test("Task B's world: Task A's regime first, a change every 20,000 trials, drift held in [0.05, 0.95]", () => {
  const s = stream("B", 900)
  assert.equal(s.changes.length, 49)
  assert.deepEqual(s.changes.slice(0, 2), [20_000, 40_000])
  for (let t = 0; t < 100; t++) if (!(s.x[t] > 0.6 && s.y[t] < 0.3)) assert.ok(Math.abs(s.target[t] - 0.3) < 0.03)
  assert.ok(s.target.every(v => v >= 0.05 && v <= 0.95))
})

test("an outcome with delay d arrives before the act of trial t + d + 1, those due together in the stream's order", async () => {
  const s = stream("smoke", 900, 3_000), seen = []
  let now = 0
  await run("B1", "smoke", 900, {
    trials: 3_000,
    make: () => ({ act: t => ((now = t), [0.5, t]), answer: i => seen.push([i, now]), report: () => ({}) }),
  })
  for (const [i, at] of seen) assert.equal(at, i + s.d[i])     // delivered during trial i + d + 1, before its act
  for (let k = 1; k < seen.length; k++)
    if (seen[k][1] === seen[k - 1][1] && seen[k][0] + s.d[seen[k][0]] === seen[k - 1][0] + s.d[seen[k - 1][0]])
      assert.ok(s.key[seen[k - 1][0]] < s.key[seen[k][0]])
  assert.equal(seen.length, [...s.d.subarray(0, 3_000)].filter((d, i) => i + d + 1 < 3_000).length)
})

test("uniform random meets its analytic regret on the smoke task, 0.7525", async () => {
  // half the contexts have t* = 0.7 (0.75 expected), half t* = 0.2 (0.08 + 0.125 + 0.55 = 0.755)
  const r = await run("B1", "smoke", 900, { trials: 100_000 })
  assert.ok(Math.abs(r.figures[1e5].DR - 0.7525) < 0.005, String(r.figures[1e5].DR))
})

test("every arm repeats exactly from its seeds", async () => {
  for (const arm of ["B2", "B4", "B5", "B6", "B7", "F", "S"]) {
    const [p, q] = [await run(arm, "smoke", 901, { trials: 20_000 }), await run(arm, "smoke", 901, { trials: 20_000 })]
    assert.equal(p.blocks, q.blocks, arm)
    assert.deepEqual(JSON.stringify(p.report), JSON.stringify(q.report), arm)
  }
})

test("the wall: no run of Task A or B below seed 900 or above 1,000 trials", async () => {
  await assert.rejects(run("F", "A", 1, { trials: 10 }), /wall/)
  await assert.rejects(run("B1", "B", 20, { trials: 10 }), /wall/)
  await assert.rejects(run("B1", "A", 900, { trials: 1_001 }), /wall/)
})

test("P runs on its test build, meeting cells it could not meet by places, and the measures change nothing in it", async () => {
  const p = await run("P", "smoke", 902, { trials: 20_000 })
  assert.equal(p.crash, null)
  assert.ok(p.report.census.births > 0 && p.report.windows.every(w => w.measures !== null))
  const bare = await run("P", "smoke", 902, { trials: 20_000, make: o => population({ ...o, extra: { test: { anyone: true } }, measured: false }) })
  const strip = r => JSON.stringify({ ...r.report, windows: r.report.windows.map(w => ({ ...w, measures: null })) })
  assert.equal(bare.blocks, p.blocks)
  assert.equal(strip(bare), strip(p))
  const f = await run("F", "smoke", 902, { trials: 20_000 })
  assert.notEqual(f.blocks, p.blocks)
})

test("S runs without the measures", async () => {
  const r = await run("S", "smoke", 902, { trials: 10_000 })
  assert.equal(r.crash, null)
  assert.ok(r.report.windows.every(w => w.measures === null && w.choosy !== null))
})

test("B6 starts from F's sown strands, and its tournaments draw from a source apart from its seed bank", async () => {
  const b6 = (await import(H + "arms/B6.js")).default({ task: "smoke", seed: 10_900 }), f = population({ seed: 10_900, measured: false })
  assert.deepEqual(b6.report().strands, f.report().strands.map(s => s.genes))
  assert.notEqual(source(10_900 + 2 ** 32).next(), source(10_900).next())
})

test("regret after a change: absolute, so an arm that learns nothing cannot pass Y2 by staying where it was", () => {
  const r = new Float64Array(30_000).fill(0.9), c = 5_000
  assert.equal(S.recovery(r, c), 500)                    // recovery calls a constant arm recovered at once
  assert.ok(Math.abs(S.after(r, c) - 0.9) < 1e-12)       // regret after the change does not
  r.fill(0.1, c + 1_000)
  assert.ok(Math.abs(S.after(r, c) - 0.5) < 1e-12)
  assert.ok(Math.abs(S.after(r, 29_000) - 0.1) < 1e-12)  // a change near the end is read over what is there
})

test("recovery: 500 at the least, the trials of a slump, 20,000 at the most", () => {
  const r = new Float64Array(30_000), c = 5_000
  assert.equal(S.recovery(r, c), 500)
  r.fill(1, c, c + 1_000)
  assert.equal(S.recovery(r, c), 1_450)
  r.fill(1, c)
  assert.equal(S.recovery(r, c), 20_000)
})

test("medians, quartiles and both tests on known cases", () => {
  assert.equal(S.median([4, 1, 3, 2]), 2.5)
  assert.deepEqual(S.iqr([1, 2, 3, 4, 5]), [2, 4])
  assert.deepEqual(S.mannWhitney([1, 2], [3, 4]), { U: 4, p: 1 / 6, method: "exact" })
  assert.equal(S.mannWhitney([3, 4], [1, 2]).p, 1)
  const low = Array.from({ length: 20 }, (_, i) => i), high = low.map(v => v + 20)
  assert.equal(S.mannWhitney(low, high).p, 1 / 137_846_528_820)
  // with ties p is exact: of the 20 ways to pick three of [1, 1, 2, 2, 3, 3], two have a rank sum as low as 1, 1, 2
  assert.deepEqual(S.mannWhitney([1, 1, 2], [2, 3, 3]), { U: 8.5, p: 2 / 20, method: "exact" })
  assert.deepEqual(S.wilcoxon([0, 0, 3], [1, 2, 0]), { W: 3, n: 3, p: 5 / 8, method: "exact" })
  const x = Array.from({ length: 10 }, (_, i) => i), y = x.map((v, i) => v + i + 1)
  assert.deepEqual(S.wilcoxon(x, y), { W: 55, n: 10, p: 1 / 1024, method: "exact" })
  assert.equal(S.clearlyBeats(low, high), true)
  assert.equal(S.clearlyBeats(high.map(v => v - 1), high), false)
})

test("both tests equal brute force over every labeling and every signing, ties included", () => {
  const r = source(5), draw = n => Array.from({ length: n }, () => Math.floor(r.next() * 4))
  const U = (xs, ys) => xs.reduce((s, a) => s + ys.reduce((t, b) => t + (a < b) + (a === b) / 2, 0), 0)
  const rank = (v, i) => v.filter(w => w < v[i]).length + (v.filter(w => w === v[i]).length + 1) / 2
  const ones = m => m.toString(2).split("1").length - 1
  for (let k = 0; k < 30; k++) {
    const x = draw(5), y = draw(4), all = [...x, ...y]
    let hit = 0, total = 0
    for (let m = 0; m < 1 << 9; m++)
      if (ones(m) === 5) total++, (hit += U(all.filter((_, i) => (m >> i) & 1), all.filter((_, i) => !((m >> i) & 1))) >= U(x, y))
    assert.deepEqual(S.mannWhitney(x, y), { U: U(x, y), p: hit / total, method: "exact" })

    const d = draw(7).map((v, i) => v - (i % 3)).filter(v => v), abs = d.map(Math.abs), ranked = abs.map((_, i) => rank(abs, i))
    const W = signs => ranked.reduce((s, q, i) => s + ((signs >> i) & 1 ? q : 0), 0)
    const w0 = W(d.reduce((m, v, i) => m | ((v < 0) << i), 0))
    let more = 0
    for (let m = 0; m < 1 << d.length; m++) more += W(m) >= w0
    const wx = S.wilcoxon(d, d.map(() => 0))
    assert.equal(wx.W, w0)
    assert.ok(Math.abs(wx.p - more / 2 ** d.length) < 1e-15, `${wx.p} ${more / 2 ** d.length}`)
  }
})

test("the thresholds print the answer, and N2 overrides a yes", () => {
  const same = v => Array(20).fill(v)
  const table = over => (task, arm, k) => same(over[`${task}${arm}${k}`] ?? (arm === "S" ? 1 : 0.5))
  const yes = { BFDR: 0.1, BFAR: 0.2, BB6AR: 0.2, AFR: 0.1 }
  // with every seed equal there are ties, and the exact p of 20 against 20 all apart is 1 / C(40, 20)
  assert.equal(S.answer(table(yes)).answer, "yes")
  assert.equal(S.answer(table({ ...yes, AFR: 1 })).answer, "no")
  assert.equal(S.answer(table({ ...yes, BFAR: 0.23 })).answer, "in between")
  assert.equal(S.answer(table({ ...yes, BFAR: 0.22 })).answer, "yes")      // Y2 holds at 1.1 times GA's, exactly
  assert.equal(S.answer(table({ ...yes, BFRec: 20_000 })).answer, "yes")   // recovery is reported, not judged
  assert.match(S.answer(table(yes)).line, /^Yes: .*Y1 holds.*N2 fails/)
})

test("the floors: exact for the bandit grid, near zero for the policy on the smoke task", () => {
  assert.ok(Math.abs(floors.bandit([-1, 0.5, 1, 1, 0.7, 0.2]) - 0.1) < 1e-12)
  assert.ok(Math.abs(floors.bandit([0.5, 0.5, 1, 1, 0.9, 0.1]) - 0.09) < 1e-12)
  assert.ok(floors.parametric([-1, 0.5, 1, 1, 0.7, 0.2]).value < 1e-3)
})

test("the strand floor scores a strand of F with its cell's age and rich, and a strand of B6 with them at 0", async () => {
  const { genome } = await import(H + "shared.js"), G = genome(0), smoke = [-1, 0.5, 1, 1, 0.7, 0.2]
  const genes = [[G.V.sense.get("age"), G.V.act.get("threshold"), 127]]   // age moves the threshold up from 0.5
  assert.ok(Math.abs(floors.strands(smoke, [genes]).value - floors.grid(() => 0.5, smoke)) < 1e-12)
  assert.ok(Math.abs(floors.strands(smoke, [{ genes, age: 0.4, rich: 0 }]).value - floors.grid(() => 0.7, smoke)) < 1e-12)
})

test("CMA-ES reaches 1e-8 on the sphere in 6 dimensions, and keeps its covariance symmetric", () => {
  const used = evaluations("sphere", 6, 901)
  assert.ok(used !== null && used < 1_500, String(used))
  const es = cma([1, 2, 3], 0.5, 7)
  for (let g = 0; g < 30; g++) {
    const xs = es.ask()
    es.tell(xs, xs.map(x => x[0] ** 2 + 100 * x[1] ** 2 + x[2] ** 2))
  }
  assert.ok(es.sigma > 0 && es.mean.every(Number.isFinite))
})

test("CMA-ES ends by a criterion of the tutorial, never by values that are no longer finite", async () => {
  // a flat function ends at once by equal values; on the smoke task B7 ends by stagnation and its mean acts on
  const es = cma([0, 0], 1, 1)
  for (let g = 0; g < 100 && !es.stop; g++) es.tell(es.ask(), Array(es.lambda).fill(1))
  assert.equal(es.stop, "EqualFunValues")
  const r = await run("B7", "smoke", 900, { trials: 100_000 })
  assert.equal(r.crash, null)
  assert.equal(r.report.stop, "Stagnation")
})

test("C, a host that names an appeal: starts, repeats exactly, reads the stream every arm reads, and the measures change nothing", async () => {
  const [p, q] = [await run("C", "smoke", 903, { trials: 20_000 }), await run("C", "smoke", 903, { trials: 20_000 })]
  assert.equal(p.crash, null)
  assert.equal(p.blocks, q.blocks)
  assert.equal(JSON.stringify(p.report), JSON.stringify(q.report))
  assert.equal(p.checksum, (await run("B1", "smoke", 903, { trials: 20_000 })).checksum)
  assert.ok(p.report.census.meetings > 0 && p.report.windows.every(w => w.measures !== null))
  const bare = await run("C", "smoke", 903, { trials: 20_000, make: o => C({ ...o, measured: false }) })
  assert.equal(bare.blocks, p.blocks)
  // under places a held cell has answered, so no mate is ever told the 0.5 of a cell with no reward yet
  assert.equal(p.report.unknown, 0)
})

test("C tells each cell its mate's last delivered reward, as the appeal, and a child starts with none", () => {
  const c = C({ seed: 5, measured: false }), told = []
  c.pop.on("meet", e => told.push(e.appeal))
  const a = c.pop.ask(), b = c.pop.ask()
  a.act({ x: 0.1, y: 0.2 }), b.act({ x: 0.1, y: 0.2 })
  c.answer(a, 0.3)
  c.answer(b, 0.8)
  assert.equal(c.pop.view(a.id).payload.reward, 0.3)
  assert.equal(c.pop.view(b.id).payload.reward, 0.8)
  assert.deepEqual(told, [[0.3, 0.8]])                // b, answering, is told a's 0.3; a is told b's 0.8
  assert.equal(c.pop.toJSON().record.appeal, "earned")
})

test("the plan of all.js: 500 runs, Task A 13 arms, Task B 12, in order; its rehearsal the same on the smoke task", () => {
  const p = all.plan(), q = all.plan(true)
  assert.equal(p.length, 500)
  assert.equal(p.filter(r => r.task === "A").length, 260)
  assert.equal(new Set(p.map(all.name)).size, 500)
  assert.deepEqual(p.slice(0, 2).map(all.name), ["A-B1-01", "A-B1-02"])
  assert.equal(all.name(p[260]), "B-B1-01")
  assert.ok(!p.some(r => r.task === "B" && r.arm === "B7") && p.some(r => r.arm === "C"))
  assert.equal(q.length, 100)
  assert.ok(q.every(r => r.task === "smoke" && r.seed >= 900 && r.rehearsal))
  assert.deepEqual(q.map(r => [r.rehearsal, r.arm]), p.filter(r => r.seed <= 4).map(r => [r.task, r.arm]))
})

test("all.js resumes in the plan's order and keeps rule 6: a crash run once more, a second crash scored, nothing dropped", async () => {
  const { mkdtempSync, writeFileSync, existsSync, readFileSync } = await import("node:fs")
  const { tmpdir } = await import("node:os")
  const dir = mkdtempSync(tmpdir() + "/rehearse-") + "/", runs = all.plan(true).slice(0, 6), read = r => JSON.parse(readFileSync(all.file(dir, r), "utf8"))
  writeFileSync(all.file(dir, runs[1]), "{}")
  assert.deepEqual(all.pending(runs, dir), [runs[0], ...runs.slice(2)])

  // an attempt: what the run's process leaves and says, by run and attempt
  const calls = [], script = {}
  const attempt = async (r, k) => {
    calls.push([all.name(r), k])
    const s = script[all.name(r)]?.[k] ?? "clean"
    if (s === "died") return "killed"
    writeFileSync(all.file(dir, r), JSON.stringify({ ...r, crash: s === "arm" ? { trial: 7 } : null }))
    return s === "arm" ? "exit 2" : null
  }
  const worst = async (r, error) => ({ ...r, crash: { trial: 1, error } })
  const [clean, once, twice, died, resumed] = [runs[0], runs[2], runs[3], runs[4], runs[5]]
  script[all.name(once)] = { 1: "arm" }
  script[all.name(twice)] = { 1: "arm", 2: "arm" }
  script[all.name(died)] = { 1: "died", 2: "died" }
  writeFileSync(all.crash1(dir, resumed), JSON.stringify({ crash: { trial: 3 } }))   // interrupted after a first crash
  for (const r of all.pending(runs, dir)) await all.one(r, dir, attempt, worst)

  assert.deepEqual(calls.filter(([n]) => n === all.name(clean)), [[all.name(clean), 1]])
  assert.equal(read(once).crash, null)
  assert.deepEqual(JSON.parse(readFileSync(all.crash1(dir, once), "utf8")).crash, { trial: 7 })
  assert.deepEqual(read(twice).crash, { trial: 7 })
  assert.deepEqual(JSON.parse(readFileSync(all.crash1(dir, died), "utf8")).crash, { process: "killed" })
  assert.deepEqual(read(died).crash, { trial: 1, error: "killed" })
  assert.deepEqual(calls.filter(([n]) => n === all.name(resumed)), [[all.name(resumed), 2]])   // straight to its second attempt
  assert.deepEqual(JSON.parse(readFileSync(all.crash1(dir, resumed), "utf8")).crash, { trial: 3 })  // its first crash is kept
  assert.ok(!existsSync(all.file(dir, runs[1]) + ".part"))
  assert.deepEqual(Object.fromEntries(all.listing(runs, dir)), {
    [all.name(clean)]: "done", [all.name(runs[1])]: "done", [all.name(once)]: "crashed once",
    [all.name(twice)]: "crashed twice", [all.name(died)]: "crashed twice", [all.name(resumed)]: "crashed once",
  })
  assert.equal(all.listing([...runs, all.plan(true)[50]], dir).at(-1)[1], "missing")
})

test("a rehearsal's forced crash: only on the smoke task, at its trial, scored at the worst from there", async () => {
  await assert.rejects(run("B1", "A", 900, { trials: 10, rehearsal: "A" }), /smoke task only/)
  await assert.rejects(run("B1", "A", 900, { trials: 10, throwAt: 5 }), /smoke task only/)
  const r = await run("B1", "smoke", 900, { trials: 2_000, rehearsal: "B", throwAt: 1_001 })
  assert.equal(r.rehearsal, "B")
  assert.equal(r.crash.trial, 1_001)
  assert.ok(r.regret.subarray(1_000).every(v => v === 1) && r.regret.subarray(0, 1_000).some(v => v < 1))
})
