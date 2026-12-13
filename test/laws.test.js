// One test or more for each law and constant of docs/axioms.md, each refusal and each ordering rule of the steps of home
// in docs/interface.md, the points the origin decides, the wall, and the seed.

import { test } from "node:test"
import assert from "node:assert/strict"
import { flock } from "../src/index.js"
import { source } from "../src/rng.js"
import { ACTS, SENSES, MOST, KIND, UNEVEN, CHOOSY, read, cross, kin } from "../src/strand.js"

// ---- helpers ---------------------------------------------------------------------------------------------------------

const T = { t: { base: 0, span: 1 } }
// a population whose acts cost nothing and whose flow is zero, unless the test says otherwise
const make = (extra = {}) => flock({ acts: T, flow: 0, tariff: { act: () => 0 }, ...extra })
// a population whose meetings always agree: the appeal is a host sense the meeting sets to one
const mating = (extra = {}) =>
  make({ senses: ["a"], appeal: "a", meet: () => [{ a: 1 }, { a: 1 }], ...extra })
const answer = (pop, options) => pop.ask().home(options)
const events = (pop, names) => {
  const log = []
  for (const n of names) pop.on(n, e => log.push([n, e]))
  return log
}
const close = (x, y, eps = 1e-12) => assert.ok(Math.abs(x - y) <= eps, `${x} is not ${y}`)
const sd = xs => {
  const m = xs.reduce((s, x) => s + x, 0) / xs.length
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / xs.length)
}
const vocab = (senses = [], acts = [{ name: "t", base: 0, span: 1, min: -Infinity, max: Infinity, slip: 3 }]) => {
  const V = { senses: [...SENSES, "unlike", ...senses], acts: [...ACTS, ...acts] }
  V.sense = new Map(V.senses.map((n, i) => [n, i]))
  V.act = new Map(V.acts.map((t, i) => [t.name, i]))
  return V
}

// A small world for the tests of the seed and of saving: answers come back out of order, some are lost, rewards vary,
// places are three. Its own randomness is its own.
function world(pop, steps, flying = [], seed = 3) {
  let s = seed
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < steps; i++) {
    for (let c; (c = pop.ask()); ) flying.push(c), c.act({ x: rand() })
    const k = Math.floor(rand() * flying.length), c = flying.splice(k, 1)[0]
    if (!c) break
    if (rand() < 0.1) c.lost()
    else c.home({ reward: rand(), place: Math.floor(rand() * 3) })
    if (pop.size === 0) pop.sow(8)
  }
  return flying
}
const worldOptions = seed => ({
  senses: ["x"], appeal: "x", meet: () => [{ x: 0.9 }, { x: 0.9 }],
  acts: { t: { base: 0.5, span: 0.5, min: 0, max: 1 } }, flow: 12, purse: 40, seed, ttl: Infinity,
})
const record = pop => events(pop, ["act", "meet", "birth", "poor", "death", "sown", "flow", "extinct"])

// ---- the random source -----------------------------------------------------------------------------------------------

test("seed: the same seed gives the same draws, another seed others", () => {
  const a = source(7), b = source(7), c = source(8)
  const xs = Array.from({ length: 50 }, a.next)
  assert.deepEqual(Array.from({ length: 50 }, b.next), xs)
  assert.notDeepEqual(Array.from({ length: 50 }, c.next), xs)
  assert.ok(xs.every(x => x >= 0 && x < 1))
})

test("seed: a saved state draws on exactly as before", () => {
  const a = source(1), b = source(99)
  a.next(), b.set(a.state())
  assert.deepEqual(Array.from({ length: 20 }, a.next), Array.from({ length: 20 }, b.next))
})

test("seed: gauss has mean 0 and deviation 1; near rounds by chance to the right mean", () => {
  const r = source(5), g = Array.from({ length: 100000 }, r.gauss)
  close(g.reduce((s, x) => s + x, 0) / g.length, 0, 0.02)
  close(sd(g), 1, 0.02)
  const n = Array.from({ length: 100000 }, () => r.near(2.3))
  assert.ok(n.every(x => x === 2 || x === 3))
  close(n.reduce((s, x) => s + x, 0) / n.length, 2.3, 0.01)
})

// ---- law 1 ------------------------------------------------------------------------------------------------------------

test("law 1: a lost cell is dead, with its genes, energy and payload, and is never handed out again", () => {
  const pop = make(), log = events(pop, ["death"])
  const [id] = pop.sow(1, { payload: { x: 1 } })
  pop.ask().lost()
  assert.equal(pop.view(id), null)
  assert.equal(pop.size, 0)
  assert.equal(pop.ask(), null)
  assert.equal(pop.answers, 1)
  assert.deepEqual(log[0][1], { id, cause: "lost", answers: 0 })
})

test("law 1: an answer that never comes within the time-to-live is a death, logged apart from a loss", () => {
  const pop = make(), log = events(pop, ["death"])
  const [a] = pop.sow(2)
  const late = pop.ask()                                    // ttl: ten times the living population at the ask = 20
  assert.equal(late.id, a)
  for (let i = 0; i < 19; i++) answer(pop)
  assert.notEqual(pop.view(a), null)
  answer(pop)
  assert.equal(pop.view(a), null)
  assert.equal(log[0][1].cause, "unanswered")
  assert.equal(pop.census().unanswered, 1)
  assert.equal(pop.census().lost, 0)
  assert.throws(() => late.home(), /spent/)
  assert.throws(() => late.lost(), /spent/)
})

test("law 1: a time-to-live given to the population or to one ask, and Infinity turns it off", () => {
  const short = make({ ttl: 3 })
  const [a] = short.sow(2)
  short.ask()
  for (let i = 0; i < 3; i++) answer(short)
  assert.equal(short.view(a), null)

  const one = make()
  const [b] = one.sow(2)
  one.ask({ ttl: 2 })
  answer(one), answer(one)
  assert.equal(one.view(b), null)

  const never = make({ ttl: Infinity })
  const [c] = never.sow(2)
  never.ask()
  for (let i = 0; i < 1000; i++) answer(never)
  assert.notEqual(never.view(c), null)
})

test("law 1: a cell that cannot pay for its next act dies starved, with the price and the energy", () => {
  const pop = make({ tariff: { act: c => (c.answers ? 5 : 0) } }), log = events(pop, ["death"])
  const [id] = pop.sow(1, { energy: 3 })
  assert.equal(answer(pop).starved, true)
  assert.deepEqual(log[0][1], { id, cause: "starved", answers: 1, price: 5, energy: 3 })
})

test("law 1: nothing else kills: no age limit, no rank, no replacement", () => {
  const pop = make({ flow: 1 })
  pop.sow(10)
  for (let i = 0; i < 20000; i++) answer(pop, { reward: i % 7, place: {} })
  assert.equal(pop.size, 10)
  const c = pop.census()
  assert.equal(c.lost + c.unanswered + c.starved, 0)
})

// ---- law 2 ------------------------------------------------------------------------------------------------------------

test("law 2: a cell is paid at its own answer the flow times its share; with no reward every living cell weighs one", () => {
  const pop = make({ flow: 8 })
  const [a, b] = pop.sow(4, { energy: 10 })
  answer(pop)
  assert.equal(pop.view(a).energy, 12)
  assert.equal(pop.view(b).energy, 10)                     // income only for the cell that answered
})

test("law 2: a reward given with the answer updates metabolic weight with Hill cooperativity and scale-invariant unweighed imputation", () => {
  const pop = make({ flow: 20 })
  const same = [["always", "t", 0]]
  const [a, b] = pop.sow(4, { energy: 10, genes: same })
  answer(pop, { reward: 3 })                               // first weighed cell: unweighed peers impute its affinity -> 1/4 share
  assert.equal(pop.view(a).weight, 3)
  close(pop.view(a).energy, 15)
  answer(pop, { reward: 1 })                               // b weighs 1 (aff 1) vs a's 3 (aff 9); 2 unweighed peers impute mean 5 -> total 20
  assert.equal(pop.view(b).weight, 1)
  close(pop.view(b).energy, 11)                            // 10 + 20 * (1 / 20) = 11 (a's affinity is 9x b's)
})

test("law 2: a share is never more than one", () => {
  const pop = make({ flow: 8, reward: { weight: () => 2, total: () => 1 } })
  const [a] = pop.sow(2, { energy: 0 })
  answer(pop)
  assert.equal(pop.view(a).energy, 8)
  assert.equal(pop.census().shares, 1)
})

test("law 2: with a total given only the answering cell's weight is read; without one every living cell's", () => {
  let calls = 0
  const given = make({ flow: 1, reward: { weight: () => (calls++, 1), total: () => 4 } })
  given.sow(4)
  answer(given)
  assert.equal(calls, 1)
  calls = 0
  const summed = make({ flow: 1, reward: { weight: () => (calls++, 1) } })
  summed.sow(4)
  answer(summed)
  assert.equal(calls, 4)
})

test("law 2: income above the purse is lost, and the purse bounds income only (decided: the purse on income only)", () => {
  const pop = make({ flow: 8, purse: 11 })
  const [a] = pop.sow(2, { energy: 10 })
  answer(pop, { place: "a" })                              // 10 + 4, cut to 11
  assert.equal(pop.view(a).energy, 11)
  assert.equal(pop.census().income, 1)
  const [rich] = pop.sow(1, { energy: 100 })               // a sowing above the purse keeps it
  assert.equal(pop.view(rich).energy, 100)
  answer(pop, { place: "b" })
  const flying = []
  for (let c; (c = pop.ask()); ) flying.push(c)
  for (const c of flying) c.home({ place: c.id })          // rich answers: paid nothing, and not cut
  assert.equal(pop.view(rich).energy, 100)

  const births = mating({ flow: 0, purse: 1, tariff: { act: () => 0, child: () => [20, 30] } })
  births.sow(2, { energy: 100 })
  answer(births), answer(births)
  const child = [...births.cells()].find(c => c.parents)
  assert.equal(child.energy, 50)                           // a birth above the purse keeps what was paid
})

test("law 2: the flow is the host's, may change at any time, and every change is emitted and counted", () => {
  const pop = make({ flow: 4 }), log = events(pop, ["flow"])
  pop.flow = 6
  assert.equal(pop.flow, 6)
  assert.deepEqual(log[0][1], { from: 4, to: 6 })
  assert.equal(pop.census().flows, 1)
  assert.throws(() => (pop.flow = -1), /flow/)
  assert.throws(() => (pop.flow = NaN), /flow/)
  assert.equal(pop.flow, 6)
})

// ---- law 3 ------------------------------------------------------------------------------------------------------------

test("law 3: at each answer a cell pays the tariff of its next act, on its energy after income", () => {
  const seen = []
  const pop = make({ flow: 4, tariff: { act: c => (seen.push(c.energy), 1.5) } })
  const [a] = pop.sow(2, { energy: 10 })
  answer(pop)
  assert.equal(pop.view(a).energy, 10 - 1.5 + 2 - 1.5)
  assert.equal(seen.at(-1), 10 - 1.5 + 2)
})

test("law 3: a sown cell pays its first act as far as its energy goes, and starts with what is left, never below zero", () => {
  const pop = make({ tariff: { act: () => 2 } })
  const [a, b] = pop.sow(2, { energy: i => [0.5, 5][i] })
  assert.equal(pop.view(a).energy, 0)
  assert.equal(pop.view(b).energy, 3)
  assert.notEqual(pop.ask(), null)                         // alive, and its first act is paid
})

test("law 3: a child priced below its first act is born, and starts with nothing (decided: the origin bears it)", () => {
  const pop = mating({ tariff: { act: c => (c.parents && c.answers === 0 ? 10 : 0), child: () => [1, 1] } })
  pop.sow(2, { energy: 5 })
  answer(pop)
  const r = answer(pop)
  assert.notEqual(r.child, null)
  assert.equal(pop.view(r.child).energy, 0)
})

test("law 3: an act price must be finite and zero or more; a refused price leaves the population as it was", () => {
  for (const bad of [Infinity, -1, NaN, "1", undefined]) {
    let price = 0
    const pop = make({ tariff: { act: () => price } })
    pop.sow(2, { energy: 5 })
    const c = pop.ask(), before = JSON.stringify(pop.toJSON())
    price = bad
    assert.throws(() => c.home(), /price/)
    assert.equal(JSON.stringify(pop.toJSON()), before)
    price = 1
    assert.equal(c.home().starved, false)                  // the handle was not spent by the refusal
  }
})

test("law 3: the default act costs 1, and 1/512 more for each gene", () => {
  const pop = flock({ acts: T, flow: 0 })
  const [a] = pop.sow(1, { energy: 3 })                    // the default sowing: host act, choosy, mark (3 genes)
  assert.equal(pop.view(a).energy, 3 - (1 + 3 / 512))
})

// ---- law 4 ------------------------------------------------------------------------------------------------------------

test("law 4: the answering cell meets the cell that answered last in the same place; with no place, all is one place", () => {
  const pop = make()
  const [a, b] = pop.sow(2)
  assert.equal(answer(pop).met, null)
  assert.equal(answer(pop).met, a)
  assert.equal(answer(pop).met, b)
})

test("law 4: places are compared by identity, and a cell meets only in its own place", () => {
  const pop = make()
  pop.sow(3)
  answer(pop, { place: {} })
  assert.equal(answer(pop, { place: {} }).met, null)
  const p = {}
  answer(pop, { place: p })
  assert.equal(answer(pop, { place: p }).met, 2)
})

test("law 4: a cell that answers in the place where it is itself held meets no one", () => {
  const pop = make()
  pop.sow(1)
  answer(pop)
  assert.equal(answer(pop).met, null)
})

test("law 4: a starving lander does not take the place, and the held cell stays held (decided)", () => {
  const pop = make({ tariff: { act: c => (c.payload === "poor" && c.answers ? 99 : 0) } })
  const [a] = pop.sow(1)
  pop.sow(1, { payload: "poor" })
  pop.sow(1)
  answer(pop)                                              // a is held
  const r = answer(pop)                                    // the poor cell meets a, then starves
  assert.equal(r.met, a)
  assert.equal(r.starved, true)
  assert.equal(answer(pop).met, a)                         // a is still held
})

test("law 4: a living cell leaves the place it was held in before", () => {
  const pop = make()
  pop.sow(3)
  const [h0, h1, h2] = [pop.ask(), pop.ask(), pop.ask()]
  h0.home({ place: 1 })
  pop.ask().home({ place: 2 })                             // cell 0 again: it leaves 1 and is held at 2
  assert.equal(h1.home({ place: 1 }).met, null)
  assert.equal(h2.home({ place: 2 }).met, 0)
})

test("law 4: a cell that dies leaves its place, and a lost held cell is met by no one", () => {
  const pop = make({ ttl: Infinity })
  pop.sow(2)
  answer(pop)                                              // 0 held
  const h1 = pop.ask(), h0 = pop.ask()
  assert.equal(h0.id, 0)
  h0.lost()
  assert.equal(h1.home().met, null)
})

// ---- law 5 ------------------------------------------------------------------------------------------------------------

test("law 5: each cell agrees with chance appeal ^ choosy, read with the senses of the meeting", () => {
  const pop = make({ senses: ["a"], appeal: "a", meet: () => [{ a: 0.5 }, { a: 0.5 }], test: { fixed: { choosy: 2 } }, tariff: { act: () => 0, child: () => Infinity } })
  const log = events(pop, ["meet"])
  pop.sow(2)
  for (let i = 0; i < 20001; i++) answer(pop)
  const n = log.length, by = k => log.filter(([, e]) => e.agreed === k).length / n
  assert.equal(n, 20000)
  close(by("both") + by("a"), 0.25, 0.015)
  close(by("both") + by("b"), 0.25, 0.015)
  close(by("both"), 1 / 16, 0.008)
})

test("law 5: a cell whose appeal for the mate is zero refuses, whatever its choosiness", () => {
  const pop = make({ senses: ["a"], appeal: "a", meet: () => [{ a: 0 }, { a: 1 }], test: { fixed: { choosy: 0 } } })
  const log = events(pop, ["meet"])
  pop.sow(2)
  for (let i = 0; i < 200; i++) answer(pop)
  assert.ok(log.every(([, e]) => e.agreed === "b"))
  assert.equal(pop.census().births, 0)
  assert.equal(pop.census().appealZero, 199)
  assert.equal(pop.census().appealOne, 199)
})

test("law 5: the default appeal, unlike, is 0 for kin 1, 1 for matching phenotypes on distinct strands, and graded by phenotype similarity", () => {
  const pop = make(), log = events(pop, ["meet"])
  const [a, b, c, d] = [
    ...pop.sow(1, { genes: [["always", "t", 64 / 127]] }),
    ...pop.sow(1, { genes: [["always", "t", -64 / 127]] }),
    ...pop.sow(1, { genes: [["always", "t", -64 / 127]] }),
    ...pop.sow(1, { genes: [["always", "t", -64 / 127], ["always", "mut", 10 / 127]] }),
  ]
  void [a, b, c, d]
  pop.ask().home({ place: "p1" })
  pop.ask().home({ place: "p1" })                          // +64/127 meets -64/127
  pop.ask().home({ place: "p2" })
  pop.ask().home({ place: "p2" })                          // wait: c (-64/127) then d (-64/127 + mut) meet in p2
  close(log[0][1].appeal[0], 0.573, 0.01)                  // divergent phenotypes (+64/127 vs -64/127), same resting mark
  close(log[0][1].appeal[1], 0.573, 0.01)
  assert.deepEqual(log[1][1].appeal, [1, 1])               // distinct strand (kin < 1) with identical host phenotype & mark
  // Two exact copies alone in a place meet and refuse with appeal [0, 0]
  const pop2 = make(), log2 = events(pop2, ["meet"])
  pop2.sow(2, { genes: [["always", "t", -64 / 127]] })
  answer(pop2), answer(pop2)
  assert.deepEqual(log2[0][1].appeal, [0, 0])
  assert.equal(log2[0][1].agreed, "neither")
})

test("law 5: a population sown by default under the default appeal breeds assortatively and refuses every copy", () => {
  const pop = flock({ acts: T, flow: 6, seed: 1 }), log = events(pop, ["meet"])
  pop.sow(32)
  for (let i = 0; i < 4_000; i++) (pop.ask() ?? (pop.sow(32), pop.ask())).home()
  const c = pop.census()
  assert.ok(c.births > 0.01 * c.meetings, `${c.births} births in ${c.meetings} meetings`)
  assert.ok(log.every(([, e]) => (e.appeal[0] === 0 || e.appeal[1] === 0 ? e.agreed === "neither" : true)))
})

test("law 5: the meet event carries the place and both appeals", () => {
  const pop = make({ senses: ["a"], appeal: "a", meet: (a, b) => [{ a: 0.25 }, { a: 0.75 }] }), log = events(pop, ["meet"])
  pop.sow(2)
  pop.ask().home({ place: "p" })
  pop.ask().home({ place: "p" })
  const e = log[0][1]
  assert.equal(e.a, 1)
  assert.equal(e.b, 0)
  assert.equal(e.place, "p")
  assert.deepEqual(e.appeal, [0.25, 0.75])
})

// ---- law 6 ------------------------------------------------------------------------------------------------------------

test("law 6: both parents pay their parts, and the child starts with both parts less its first act", () => {
  const pop = mating({ tariff: { act: c => (c.parents && c.answers === 0 ? 1 : 0), child: () => [2, 3] } }), log = events(pop, ["birth"])
  const [a, b] = pop.sow(2, { energy: 10 })
  answer(pop)
  const r = answer(pop)                                    // b answers and meets a
  assert.equal(pop.view(b).energy, 8)
  assert.equal(pop.view(a).energy, 7)
  assert.equal(pop.view(r.child).energy, 4)
  assert.deepEqual(log[0][1].parents, [b, a])
  assert.deepEqual(log[0][1].price, [2, 3])
  assert.deepEqual(pop.view(r.child).parents, [b, a])
})

test("law 6: one number is a price split in half", () => {
  const pop = mating({ tariff: { act: () => 0, child: () => 4 } })
  const [a, b] = pop.sow(2, { energy: 10 })
  answer(pop), answer(pop)
  assert.equal(pop.view(a).energy, 8)
  assert.equal(pop.view(b).energy, 8)
})

test("law 6: a parent that cannot pay its part does not bear, and neither pays", () => {
  for (const [ea, eb] of [[10, 1], [1, 10]]) {
    const pop = mating({ tariff: { act: () => 0, child: () => [2, 2] } }), log = events(pop, ["poor", "birth"])
    const [x, y] = pop.sow(2, { energy: i => [eb, ea][i] })   // y answers second, so y is the answering cell
    answer(pop)
    assert.equal(answer(pop).child, null)
    assert.equal(log.length, 1)
    assert.equal(log[0][0], "poor")
    assert.deepEqual([pop.view(y).energy, pop.view(x).energy], [ea, eb])
  }
})

test("law 6: an infinite price forbids the child, with a poor event", () => {
  const pop = mating({ tariff: { act: () => 0, child: () => [Infinity, 0] } }), log = events(pop, ["poor"])
  pop.sow(2, { energy: 10 })
  answer(pop)
  assert.equal(answer(pop).child, null)
  assert.deepEqual(log[0][1], { a: 1, b: 0, price: [Infinity, 0] })
  assert.equal(pop.census().poor, 1)
})

test("law 6: the answering parent must keep its next fare, judged on its energy before either pays (decided)", () => {
  const seen = []
  const pop = mating({ tariff: { act: c => (seen.push([c.id, c.energy]), c.energy / 2), child: () => [6, 0] } })
  pop.sow(1, { energy: 20 })                               // 10 after its first act
  pop.sow(1, { energy: 20 })
  answer(pop)
  seen.length = 0
  const r = answer(pop)                                    // 10 >= 6 + 10 / 2 fails; judged after paying, 10 >= 6 + 2 would pass
  assert.equal(r.child, null)
  assert.deepEqual(seen[0], [1, 10])
  assert.equal(pop.census().poor, 1)
})

test("law 6: a child's price must be parts that are zero or more; a refusal leaves the population as it was", () => {
  for (const bad of [-1, [1, -1], [NaN, 1], [1], "2", null]) {
    let price = 1
    const pop = mating({ tariff: { act: () => 0, child: () => price } })
    pop.sow(2, { energy: 10 })
    answer(pop)
    const c = pop.ask(), before = JSON.stringify(pop.toJSON())
    price = bad
    assert.throws(() => c.home(), /price/)
    assert.equal(JSON.stringify(pop.toJSON()), before)
  }
})

test("law 6: the default child costs three times its first act, half from each parent", () => {
  const pop = flock({ acts: T, flow: 0, senses: ["a"], appeal: "a", meet: () => [{ a: 1 }, { a: 1 }] }), log = events(pop, ["birth"])
  pop.sow(2, { energy: 100 })
  answer(pop)
  const r = answer(pop)
  const f = 1 + log[0][1].genes.length / 512
  assert.deepEqual(log[0][1].price, [1.5 * f, 1.5 * f])
  close(pop.view(r.child).energy, 2 * f)
})

// ---- the steps of home, in order --------------------------------------------------------------------------------------

test("home: the steps run in the documented order, and each hook sees the state of its step", () => {
  const log = []
  let pop
  pop = mating({
    flow: 4,
    meet: (a, b) => (log.push(["meet", a.id, b.id, a.energy, a.answers]), [{ a: 1 }, { a: 1 }]),
    birth: ({ a, b, child }) => (log.push(["birth", child.id, typeof child.acts]), "payload"),
    tariff: { act: c => (log.push(["act", c.id, c.energy]), 0), child: ({ child }) => (log.push(["child", child.payload]), [1, 1]) },
    reward: { weight: c => (log.push(["weight", c.id, c.answers, pop.answers]), 1) },
  })
  pop.sow(2, { energy: 10 })
  answer(pop)
  log.length = 0
  answer(pop)
  assert.deepEqual(log, [
    ["weight", 1, 1, 2],                                   // 1: the clock and the cell's count moved first; 2: paid
    ["weight", 0, 1, 2],
    ["meet", 1, 0, 12, 1],                                 // 3: it meets after it is paid
    ["birth", 2, "undefined"],                             // 3.2, with no acts() on the child
    ["child", "payload"],                                  // 3.3, after the payload
    ["act", 1, 12],                                        // 3.4, on its energy before either pays
    ["act", 2, 2],                                         // 3.5, the child holds what both paid
    ["act", 1, 11],                                        // 4, after its part
  ])
})

test("home: the parents seen at a birth carry their acts as read at the meeting", () => {
  let seen
  const pop = mating({ senses: ["a", "m"], meet: () => [{ a: 1, m: 1 }, { a: 1, m: 0 }], birth: ({ a, b }) => void (seen = [a.acts, b.acts]) })
  pop.sow(2, { genes: [["m", "t", 1], ["m", "mut", 1]] })
  answer(pop), answer(pop)
  assert.deepEqual(seen, [{ choosy: 1, mut: 2, mark: 0.5, t: 1 }, { choosy: 1, mut: 0, mark: 0.5, t: 0 }])
  assert.ok(Object.isFrozen(seen[0]))
})

test("home: the child waits to be asked, before the cell that bore it", () => {
  const pop = mating()
  pop.sow(2, { energy: 10 })
  answer(pop)
  const r = answer(pop)
  assert.equal(pop.ask().id, 0)
  assert.equal(pop.ask().id, r.child)
  assert.equal(pop.ask().id, 1)
})

test("home: refuses a reward that is negative or not finite, and an answer on a spent handle", () => {
  const pop = make()
  pop.sow(1)
  const c = pop.ask()
  for (const bad of [-1, NaN, Infinity, "1"]) assert.throws(() => c.home({ reward: bad }), /reward/)
  c.home()
  assert.throws(() => c.home(), /spent/)
  assert.throws(() => c.lost(), /spent/)
  const again = pop.ask()
  assert.throws(() => c.home(), /spent/)                   // an old handle stays spent when the cell flies again
  again.home()
})

test("home: weights and totals must be finite and zero or more", () => {
  for (const reward of [{ weight: () => -1 }, { weight: () => NaN }, { weight: () => 1, total: () => -1 }, { weight: () => 1, total: () => Infinity }]) {
    const pop = make({ reward })
    pop.sow(2)
    assert.throws(() => answer(pop), /weight|total/)
    assert.equal(pop.answers, 0)
  }
})

test("home: an answer of weight zero in a place of its own counts for nothing but an answer survived", () => {
  const pop = make({ flow: 8 })
  const [a] = pop.sow(2, { energy: 1 })
  answer(pop)
  const r = pop.ask().home({ reward: 0, place: {} })
  assert.equal(r.met, null)
  assert.equal(pop.view(1).energy, 1)
  assert.equal(pop.view(1).answers, 1)
  assert.notEqual(pop.view(a), null)
})

// ---- act --------------------------------------------------------------------------------------------------------------

test("act: reads the strand against the senses once, scales and clamps them, and logs the act", () => {
  const pop = make({ senses: { load: [0, 100] } }), log = events(pop, ["act"])
  const [id] = pop.sow(1, { genes: [["load", "t", 1]] })
  const c = pop.ask()
  assert.deepEqual(c.act({ load: 150 }), { t: 1 })
  assert.equal(pop.census().clamped, 1)
  assert.equal(log[0][1].id, id)
  assert.deepEqual(log[0][1].values, { t: 1 })
  assert.equal(typeof log[0][1].strand, "number")
  assert.throws(() => c.act({ load: 1 }), /already acted/)
  const d = (c.home(), pop.ask())
  assert.deepEqual(d.act({ load: 25 }), { t: 0.25 })
  assert.equal(pop.view(id).acts({}).t, 0)                 // a declared sense that is missing reads 0
})

test("act: refuses an undeclared sense and a value that is not a finite number, and changes nothing", () => {
  const pop = make({ senses: ["x"] })
  pop.sow(1, { genes: [["x", "t", 1]] })
  const c = pop.ask()
  assert.throws(() => c.act({ y: 1 }), /undeclared/)
  assert.throws(() => c.act({ age: 1 }), /undeclared/)
  assert.throws(() => c.act({ x: NaN }), /finite/)
  assert.throws(() => c.act({ x: "1" }), /finite/)
  assert.deepEqual(c.act({ x: 0.5 }), { t: 0.5 })          // the refusals did not spend the act
})

// ---- law 7 and the reading of a strand -------------------------------------------------------------------------------

const reader = (genes, x) => {
  const pop = make({ senses: ["x"], acts: { t: { base: 0, span: 1, min: -2, max: 2 } } })
  pop.sow(1, { genes })
  return pop.ask().act({ x }).t
}

test("law 7: an if gene gates by crisp zero-continuous threshold, consecutive ifs AND together, and an if after an act starts a new clause", () => {
  const m = 64 / 127                                       // threshold ~0.5
  assert.equal(reader([["x", "if", m], ["always", "t", 1]], 0.6), 1)
  assert.equal(reader([["x", "if", m], ["always", "t", 1]], 0.2), 0)
  assert.equal(reader([["x", "if", -m], ["always", "t", 1]], 0.2), 1)
  assert.equal(reader([["x", "if", -m], ["always", "t", 1]], 0.8), 0)
  assert.equal(reader([["x", "if", 0], ["always", "t", 1]], 0.5), 0)
  // Two-variable AND conjunction + separate second clause after an action gene
  const pop = make({ senses: ["x", "y"], acts: { t: { base: 0, span: 1, min: -2, max: 2 } } })
  const [id] = pop.sow(1, { genes: [["x", "if", 51 / 127], ["y", "if", -38 / 127], ["always", "t", 1], ["y", "if", 38 / 127], ["always", "t", -0.5]] })
  const evalXY = (x, y) => pop.view(id).acts({ x, y }).t
  close(evalXY(0.7, 0.2), 1)                               // x>=0.6 AND y<=0.3 -> +1; second clause y>=0.7 false
  close(evalXY(0.7, 0.5), 0)                               // first clause false; second clause false
  close(evalXY(0.2, 0.8), -64 / 127, 0.01)                 // first clause false; second clause y>=0.7 resets gate and fires
})

test("law 7: always>if >=0 opens a clause and <0 damps it, adding nothing itself", () => {
  close(reader([["always", "if", -1], ["always", "t", 1]], 0.3), 0)
  close(reader([["always", "if", -64 / 127], ["always", "t", 1]], 0.3), 1 - 64 / 127)
  assert.equal(reader([["always", "if", -1], ["x", "if", 1], ["always", "t", 1]], 0.3), 0) // consecutive IFs AND: 0 * 1 = 0
  assert.equal(reader([["always", "if", 1]], 1), 0)
})

test("law 7: the strand is read in order", () => {
  assert.equal(reader([["always", "t", 1], ["x", "if", 64 / 127]], 0), 1)
  assert.equal(reader([["x", "if", 64 / 127], ["always", "t", 1]], 0), 0)
})

test("law 7: genes stack: each act is its base plus its span times the sum, clamped to its bounds", () => {
  close(reader([["always", "t", 64 / 127], ["x", "t", 1]], 0.5), 64 / 127 + 0.5)
  assert.equal(reader([["always", "t", 1], ["always", "t", 1], ["always", "t", 1]], 0), 2)
  const pop = make({ acts: { t: { base: 0.5, span: 0.3, min: 0, max: 0.6 } } })
  pop.sow(1, { genes: [["always", "t", 1]] })
  assert.equal(pop.ask().act().t, 0.6)
})

test("constant: at rest only always reads 1", () => {
  const pop = make({ senses: ["x"] })
  const [id] = pop.sow(1, { genes: [["x", "t", 1], ["age", "t", 1], ["always", "t", 32 / 127]] })
  assert.equal(pop.view(id).acts().t, 32 / 127)
})

test("constant: a gene's strength is a whole number from -127 to 127, and w is that number over 127", () => {
  const pop = make()
  const [id] = pop.sow(1, { genes: [["always", "t", 1], ["always", "choosy", -1], ["always", "mut", 3 / 127]] })
  assert.deepEqual(pop.view(id).genes, [["always", "t", 1], ["always", "choosy", -1], ["always", "mut", 3 / 127]])
  assert.deepEqual(pop.toJSON().cells[0].genes.map(g => g[2]), [127, -127, 3])
  assert.throws(() => pop.sow(1, { genes: [["always", "t", 1.01]] }), /strength/)
})

test("constant: a sown strength is times 127, rounded by chance, and whole 127ths are kept exactly", () => {
  const pop = make()
  const all = Array.from({ length: 255 }, (_, i) => ["always", "t", (i - 127) / 127])
  pop.sow(1, { genes: all.slice(0, 64) })
  pop.sow(1, { genes: all.slice(64, 128) })
  for (const v of pop.cells()) for (const [, , w] of v.genes) assert.ok(Number.isInteger(Math.round(w * 127)) && Math.abs(w * 127 - Math.round(w * 127)) < 1e-9)
  const ids = pop.sow(4000, { genes: [["always", "t", 0.3 / 127]] })
  const mean = ids.reduce((s, id) => s + pop.view(id).genes[0][2] * 127, 0) / ids.length
  close(mean, 0.3, 0.03)
})

test("constant: most genes on a strand is 64", () => {
  assert.equal(MOST, 64)
  const pop = make()
  assert.throws(() => pop.sow(1, { genes: Array(65).fill(["always", "t", 0]) }), /64/)
  const V = vocab(), long = Array(64).fill([0, 3, 0])
  const r = source(1)
  for (let i = 0; i < 2000; i++) assert.ok(cross(long, long, 1, V, r).genes.length <= 64)
})

// ---- law 8 ------------------------------------------------------------------------------------------------------------

test("law 8: one crossing: the first parent's genes before its cut, the other's from its cut, with where each came from", () => {
  const V = vocab(), r = source(4)
  const x = Array.from({ length: 10 }, (_, i) => [0, 3, i]), y = Array.from({ length: 10 }, (_, i) => [0, 3, 100 + i])
  const still = new Set([3])
  let firstX = 0
  for (let n = 0; n < 4000; n++) {
    const { genes, from } = cross(x, y, 1, V, r, still)
    genes.forEach((g, i) => {
      const parent = from[i].from ? y : x
      assert.ok(from[i].at >= 0 && from[i].at < parent.length)
      if (!from[i].changed) assert.deepEqual(g, parent[from[i].at])
    })
    const parents = from.map(f => f.from)
    assert.deepEqual(parents, [...parents].sort((p, q) => (parents[0] === 0 ? p - q : q - p)))   // one switch at most
    firstX += from.length > 0 && from[0].from === 0 && from[0].at === 0 ? 1 : 0
  }
  close(firstX / 4000, 0.5 * (10 / 11) + 0.5 * (1 / 11), 0.03)
})

test("constant: unequal clause budding or deletion fires with chance 0.16", () => {
  assert.equal(UNEVEN, 0.16)
  const V = vocab(), r = source(9), x = Array(10).fill([0, 4, 0])
  let uneven = 0
  const N = 40000
  for (let n = 0; n < N; n++) uneven += cross(x, x, 1, V, r).genes.length !== 10
  close(uneven / N, 0.16 * (0.5 * (10 / 11) + 0.5), 0.008)
})

test("constant: a copied gene mutates kind with chance 0.025 a gene a birth", () => {
  assert.equal(KIND, 0.025)
  const V = vocab(["x", "y"]), r = source(2), x = Array(20).fill([0, 3, 0]), still = new Set([3])
  let changed = 0, n = 0
  for (let k = 0; k < 6000; k++) {
    const { genes, from } = cross(x, x, 1, V, r, still)
    if (genes.length !== 20) continue                      // measure pure copied genes apart from budded clauses
    genes.forEach((_, i) => { n++; if (from[i].changed) changed++ })
  }
  assert.ok(changed / n > 0.018 && changed / n < 0.026, `changed rate ${changed / n}`)
})

test("constant: a slip is Gaussian, the act's slip times 2 to the mean of the parents' mut, rounded by chance", () => {
  const V = vocab([], [{ name: "t", base: 0, span: 1, min: -Infinity, max: Infinity, slip: 5.08 }]), r = source(3)
  const x = Array(10).fill([0, 4, 0]), c = Array(10).fill([0, CHOOSY, 0])
  const slips = (strand, loud, act) => {
    const out = []
    for (let k = 0; k < 20000; k++) {
      const { genes, from } = cross(strand, strand, loud, V, r)
      genes.forEach((g, i) => !from[i].changed && g[1] === act && out.push(g[2]))
    }
    return out
  }
  close(sd(slips(x, 1, 4)), Math.sqrt(5.08 ** 2 + 1 / 6), 0.06)
  close(sd(slips(x, 2 ** 1.5, 4)), Math.sqrt((5.08 * 2 ** 1.5) ** 2 + 1 / 6), 0.15)
  close(sd(slips(c, 8, CHOOSY)), Math.sqrt((3 * 8) ** 2 + 1 / 6), 0.18)
  assert.ok(slips(c, 2 ** 6, CHOOSY).every(w => w >= -127 && w <= 127))
})

test("constant: built-in acts choosy, mut, if, mark have documented ranges and slips", () => {
  assert.deepEqual(ACTS.map(t => [t.name, t.slip]), [["choosy", 3], ["mut", 3], ["if", 5], ["mark", 3]])
  assert.deepEqual([ACTS[0].base, ACTS[0].span, ACTS[0].min, ACTS[0].max], [1, 2, 0, 6])
  assert.deepEqual([ACTS[1].base, ACTS[1].span, ACTS[1].min, ACTS[1].max], [0, 2, -2, 2])
  assert.deepEqual([ACTS[3].base, ACTS[3].span, ACTS[3].min, ACTS[3].max], [0.5, 0.5, 0, 1])
  let seen
  const pop = mating({ birth: ({ a }) => void (seen = a.acts) })
  pop.sow(2, { genes: [["always", "choosy", 1], ["always", "choosy", 1], ["always", "choosy", 1], ["always", "mut", -1], ["always", "mut", -1], ["always", "mark", 1]] })
  answer(pop), answer(pop)
  assert.deepEqual([seen.choosy, seen.mut, seen.mark], [6, -2, 1])
})

test("law 8: mut is read with the senses of the meeting (decided), and sets how far the child's genes slip", () => {
  const spread = m => {
    const kids = []
    const pop = make({ senses: ["a", "m"], appeal: "a", meet: () => [{ a: 1, m }, { a: 1, m }], ttl: Infinity, seed: 11, birth: ({ child }) => void kids.push(child.genes) })
    const log = events(pop, ["birth"])
    const genes = [["m", "mut", 1], ...Array(10).fill(["always", "t", 0])]
    const [p, q] = pop.sow(2, { genes })
    for (let i = 0; i < 600; i++) {
      const c = pop.ask()
      c.id === p || c.id === q ? c.home() : c.lost()
    }
    const out = []
    assert.equal(kids.length, log.length)
    log.forEach(([, e], k) => {
      kids[k].forEach(([, a, w], i) => !e.genes[i].changed && a === "t" && out.push(w * 127))
      for (const g of e.genes) assert.ok(g.from === p || g.from === q)
    })
    assert.ok(out.length > 1500)
    return out
  }
  close(sd(spread(1)), Math.sqrt(144 + 1 / 6), 0.8)          // mut 2 at the meeting: 3 * 2^2
  close(sd(spread(0)), Math.sqrt(9 + 1 / 6), 0.3)            // at rest, or with m = 0, mut is 0
})

test("law 8: nothing but genes and the price passes to a child; the payload is the host's to give", () => {
  const plain = mating()
  plain.sow(2, { payload: { learned: 1 }, energy: 10 })
  answer(plain)
  assert.equal(plain.view(answer(plain).child).payload, undefined)
  const given = mating({ birth: ({ a, b }) => ({ from: [a.payload, b.payload] }) })
  given.sow(2, { payload: i => i, energy: 10 })
  answer(given)
  assert.deepEqual(given.view(answer(given).child).payload, { from: [1, 0] })
})

test("law 8: the birth event says where each of the child's genes came from", () => {
  const pop = mating({ test: { still: ["t"] } }), log = events(pop, ["birth"])
  const [a, b] = pop.sow(2, { genes: i => [["always", "t", (i + 1) / 127], ["always", "t", (i + 3) / 127]], energy: 10 })
  answer(pop)
  const r = answer(pop)
  const kid = pop.view(r.child), e = log[0][1]
  assert.equal(e.genes.length, kid.genes.length)
  e.genes.forEach((g, i) => assert.deepEqual(kid.genes[i], pop.view(g.from).genes[g.at]))
  assert.ok(e.genes.every(g => g.from === a || g.from === b))
})

// ---- law 9 ------------------------------------------------------------------------------------------------------------

test("law 9: ask hands out the cell that has waited longest, blind to its genes and energy", () => {
  const pop = make()
  pop.sow(1, { energy: 0 })
  pop.sow(1, { energy: 100, genes: [["always", "t", 1]] })
  pop.sow(1, { energy: 50 })
  const [h0, h1, h2] = [pop.ask(), pop.ask(), pop.ask()]
  assert.deepEqual([h0.id, h1.id, h2.id], [0, 1, 2])
  assert.equal(pop.ask(), null)
  h2.home({ place: 1 }), h0.home({ place: 2 }), h1.home({ place: 3 })
  assert.deepEqual([pop.ask().id, pop.ask().id, pop.ask().id], [2, 0, 1])
})

test("law 9: consult asks the eldest living cells and returns the median of their acts, and changes nothing", () => {
  const pop = make({ senses: ["x"] }), log = events(pop, ["act"])
  const k = [0, 32, 64, 95, 127]
  pop.sow(5, { genes: i => [["x", "t", k[i] / 127]] })
  for (let i = 0; i < 4; i++) answer(pop, { place: i })    // cells 0..3 have one answer each, cell 4 none
  const before = JSON.stringify(pop.toJSON())
  assert.deepEqual(pop.consult({ x: 1 }, { eldest: 3 }), { t: 32 / 127 })
  assert.deepEqual(pop.consult({ x: 1 }, { eldest: 4 }), { t: (32 / 127 + 64 / 127) / 2 })
  assert.equal(JSON.stringify(pop.toJSON()), before)
  assert.equal(log.length, 0)
  assert.throws(() => pop.consult({}, { eldest: 0 }), /eldest/)
  assert.equal(make().consult({}), null)
})

// ---- law 10 -----------------------------------------------------------------------------------------------------------

test("law 10: every sowing is counted, with its energy and its copies, apart from births and income", () => {
  const pop = make({ tariff: { act: () => 1 } }), log = events(pop, ["sown"])
  const [a] = pop.sow(1, { genes: [["always", "t", 64 / 127]], energy: 2 })
  const ids = pop.sow(3, { genes: i => (i < 2 ? [["always", "t", 64 / 127]] : [["always", "t", 1]]), energy: i => i + 1 })
  assert.deepEqual(log[1][1], { ids, energy: 6, copies: [ids[0], ids[1]] })
  const c = pop.census()
  assert.deepEqual([c.sowings, c.sown, c.sownEnergy, c.copies, c.births, c.income], [2, 4, 8, 2, 0, 0])
  assert.equal(pop.view(a).energy, 1)
})

test("law 10: the default sowing spans -1..1 on host acts and mark, -0.5..0.5 on choosy, with energy rich / 2", () => {
  const pop = flock({ acts: { t: T.t, u: T.t }, flow: 0, rich: 8, tariff: { act: () => 0 } })
  const ids = pop.sow(500)
  let wideHost = 0
  for (const id of ids) {
    const v = pop.view(id)
    assert.deepEqual(v.genes.map(g => [g[0], g[1]]), [["always", "t"], ["always", "u"], ["always", "choosy"], ["always", "mark"]])
    assert.ok(v.genes.every(g => Math.abs(g[2]) <= 1))
    assert.ok(Math.abs(v.genes[2][2]) <= 64 / 127)
    if (Math.abs(v.genes[0][2]) > 0.6) wideHost++
    assert.equal(v.energy, 4)
    assert.equal(v.parents, null)
  }
  assert.ok(wideHost > 100, `full-span host sowing covered extremes on ${wideHost}/500 cells`)
})

test("law 10: sowing a view's genes reproduces its strand exactly, and is marked a copy", () => {
  const pop = make(), log = events(pop, ["sown"])
  const [a] = pop.sow(1)
  const [b] = pop.sow(1, { genes: pop.view(a).genes })
  assert.deepEqual(pop.view(b).genes, pop.view(a).genes)
  assert.deepEqual(pop.toJSON().cells[1].genes, pop.toJSON().cells[0].genes)
  assert.deepEqual(log[1][1].copies, [b])
})

test("law 10: the package never sows by itself; the last death is the extinction", () => {
  const pop = make(), log = events(pop, ["death", "extinct"])
  pop.sow(2)
  pop.ask().lost()
  pop.ask().lost()
  assert.deepEqual(log.map(e => e[0]), ["death", "death", "extinct"])
  assert.deepEqual(log[2][1], { answers: 2 })
  assert.equal(pop.ask(), null)
  assert.equal(pop.size, 0)
  assert.equal([...pop.cells()].length, 0)
})

test("law 10: sow refuses what is not a cell of this vocabulary", () => {
  const pop = make({ appeal: "kin" })
  for (const bad of [[["nose", "t", 0]], [["always", "fly", 0]], [["unlike", "t", 0]], [["always", "t", NaN]], [["always", "t", null]], "x"])
    assert.throws(() => pop.sow(1, { genes: bad }), /gene/)
  assert.throws(() => pop.sow(-1), /whole/)
  assert.throws(() => pop.sow(1.5), /whole/)
  assert.throws(() => pop.sow(2, { energy: i => (i ? -1 : 1) }), /energy/)
  assert.equal(pop.size, 0)
  assert.equal(pop.census().sown, 0)
})

// ---- the built-in senses ----------------------------------------------------------------------------------------------

test("constant: age is a / (a + 64), counting the answer being made", () => {
  let seen
  const pop = mating({ birth: ({ a }) => void (seen = a.acts.t) })
  pop.sow(2, { genes: [["age", "t", 1]], energy: 10 })
  const first = pop.ask()
  assert.equal(first.act().t, 0)
  first.home()
  const second = pop.ask()
  assert.equal(second.act().t, 0)
  second.home()                                            // the answering cell is making its first answer
  assert.equal(seen, 1 / 65)
})

test("constant: rich is e / (e + h), with h the host's", () => {
  const pop = make({ rich: 4 })
  pop.sow(1, { genes: [["rich", "t", 1]], energy: 12 })
  assert.equal(pop.ask().act().t, 0.75)
})

test("constant: kin sums each strand's strengths for each pair, one less the differences over the sizes, 1 if both are empty", () => {
  assert.equal(kin([[0, 3, 10], [0, 3, 5]], [[0, 3, 5], [1, 3, 20]]), 1 - 30 / 40)
  assert.equal(kin([], []), 1)
  assert.equal(kin([[0, 3, 7]], [[0, 3, 7]]), 1)
  assert.equal(kin([[0, 3, 7]], [[0, 3, -7]]), 0)
  assert.equal(kin([[0, 3, 7]], [[0, 4, 7]]), 0)
})

test("constant: kin and unlike are 0 at an act", () => {
  const pop = make()
  pop.sow(1, { genes: [["kin", "t", 1], ["unlike", "t", 1]] })
  assert.equal(pop.ask().act().t, 0)
})

test("constant: the time-to-live is ten times the living population at the ask", () => {
  const pop = make()
  pop.sow(5)
  const h = pop.ask()
  for (let i = 0; i < 49; i++) answer(pop)
  assert.notEqual(pop.view(h.id), null)
  answer(pop)
  assert.equal(pop.view(h.id), null)
})

// ---- the test builds --------------------------------------------------------------------------------------------------

test("test build fresh: a child's genes are drawn as a sowing's, and nothing is inherited", () => {
  const pop = mating({ test: { fresh: true } }), log = events(pop, ["birth", "death"])
  pop.sow(2, { genes: Array(5).fill(["a", "t", 1]), energy: 10 })
  answer(pop)
  const kid = pop.view(answer(pop).child)
  assert.deepEqual(kid.genes.map(g => g.slice(0, 2)), [["always", "t"], ["always", "choosy"], ["always", "mark"]])
  assert.ok(log[0][1].genes.every(g => g.from === null))
  assert.deepEqual(log[0][1].test, { fresh: true })
  const host = mating({ test: { fresh: () => [["a", "mut", 1]] } })
  host.sow(2, { energy: 10 })
  answer(host)
  assert.deepEqual(host.view(answer(host).child).genes, [["a", "mut", 1]])
})

test("test build inert: only the named pairs are read; the rest are carried and do nothing", () => {
  const pop = make({ senses: ["x"], test: { inert: [["always", "t"]] } })
  const [id] = pop.sow(1, { genes: [["x", "t", 1], ["always", "t", 32 / 127], ["always", "if", -1]] })
  assert.equal(pop.ask().act({ x: 1 }).t, 32 / 127)
  assert.equal(pop.view(id).genes.length, 3)
})

test("test build fixed: a named act takes one value, whatever the genes say", () => {
  const pop = make({ test: { fixed: { t: 0.7 } } }), log = events(pop, ["death"])
  pop.sow(1, { genes: [["always", "t", 1]] })
  const c = pop.ask()
  assert.equal(c.act().t, 0.7)
  c.lost()
  assert.deepEqual(log[0][1].test, { fixed: { t: 0.7 } })
})

test("test build still: a named act's genes do not slip at a birth", () => {
  const kids = []
  const pop = make({ senses: ["a"], appeal: "a", meet: () => [{ a: 1 }, { a: 1 }], test: { still: ["t"] }, ttl: Infinity, birth: ({ child }) => void kids.push(child.genes) })
  const log = events(pop, ["birth"])
  const [p, q] = pop.sow(2, { genes: [["always", "t", 5 / 127], ["always", "t", 9 / 127], ["always", "mut", 1]] })
  for (let i = 0; i < 400; i++) {
    const c = pop.ask()
    c.id === p || c.id === q ? c.home() : c.lost()
  }
  assert.ok(log.length > 50)
  log.forEach(([, e], k) =>
    e.genes.forEach((g, i) => !g.changed && kids[k][i][1] === "t" && assert.equal(kids[k][i][2], pop.view(g.from).genes[g.at][2])))
})

test("test build anyone: the answering cell meets a living cell drawn uniformly, in flight or not, places aside", () => {
  const pop = make({ test: { anyone: true }, ttl: Infinity, tariff: { act: () => 0, child: () => Infinity } }), log = events(pop, ["meet"])
  const ids = pop.sow(4), away = pop.ask()                  // one cell stays in flight and never answers
  const pairs = new Map()
  for (let i = 0; i < 6_000; i++) pop.ask().home({ place: i })   // a new place each time: law 4 would give no meeting
  assert.equal(log.length, 6_000)
  for (const [, e] of log) pairs.set(`${e.a} ${e.b}`, (pairs.get(`${e.a} ${e.b}`) ?? 0) + 1)
  assert.equal(pairs.size, 9)                                // three answering cells, each meeting the three others
  for (const n of pairs.values()) assert.ok(Math.abs(n - 6_000 / 9) < 100, String(n))
  assert.ok(log.some(([, e]) => e.b === away.id) && log.every(([, e]) => e.a !== e.b && ids.includes(e.b)))
  assert.deepEqual(log[0][1].test, { anyone: true })
  const one = make({ test: { anyone: true } })
  one.sow(1)
  assert.equal(one.ask().home().met, null)
})

test("test builds: one at a time, of the five, with names of this vocabulary", () => {
  for (const bad of [{}, { fresh: true, still: ["t"] }, { heredity: false }, { fresh: 1 }, { inert: "x" }, { inert: [["nose", "t"]] }, { fixed: { fly: 1 } }, { fixed: { t: NaN } }, { still: ["fly"] }, { anyone: 1 }, { anyone: true, still: ["t"] }, null])
    assert.throws(() => make({ test: bad }), /test|unknown|finite|list/)
})

// ---- refusals at creation ---------------------------------------------------------------------------------------------

test("options: every option is checked, and an unknown one is refused", () => {
  const ok = { acts: T, flow: 1 }
  assert.doesNotThrow(() => flock(ok))
  const bad = [
    null, {}, { ...ok, flow: undefined }, { ...ok, flow: -1 }, { ...ok, flow: Infinity }, { ...ok, acts: [] },
    { ...ok, acts: { t: { base: 0 } } }, { ...ok, acts: { t: { base: 0, span: 1, min: 2, max: 1 } } }, { ...ok, acts: { choosy: T.t } },
    { ...ok, senses: { x: [1, 0] } }, { ...ok, senses: { x: 3 } }, { ...ok, senses: ["age"] }, { ...ok, senses: ["x", "x"] },
    { ...ok, appeal: "nose" }, { ...ok, purse: -1 }, { ...ok, rich: 0 }, { ...ok, ttl: 0 }, { ...ok, seed: 1.5 },
    { ...ok, meet: 1 }, { ...ok, tariff: { act: 1 } }, { ...ok, reward: { total: "x" } }, { ...ok, took: 1 },
  ]
  for (const o of bad) assert.throws(() => flock(o), /evolutionary-flock/, JSON.stringify(o))
})

test("options: a sense left out of meet reads 0, and meet must return two sets of senses", () => {
  const pop = make({ senses: ["a"], appeal: "a", meet: () => [{}, { a: 1 }] }), log = events(pop, ["meet"])
  pop.sow(2)
  answer(pop), answer(pop)
  assert.deepEqual(log[0][1].appeal, [0, 1])
  const bad = make({ meet: () => 1 })
  bad.sow(2)
  answer(bad)
  assert.throws(() => answer(bad), /meet/)
})

// ---- what a refusal and a throw leave behind ---------------------------------------------------------------------------

test("hooks: a hook that throws stops the call and leaves the population as it was", () => {
  let boom = false
  const pop = mating({ birth: () => { if (boom) throw new Error("host") } }), log = events(pop, ["meet", "birth"])
  pop.sow(2, { energy: 10 })
  answer(pop)
  const c = pop.ask(), before = JSON.stringify(pop.toJSON())
  boom = true
  assert.throws(() => c.home(), /host/)
  assert.equal(JSON.stringify(pop.toJSON()), before)
  assert.equal(log.length, 0)                              // the events of a refused call are never sent
  boom = false
  assert.notEqual(c.home().child, null)
})

test("hooks: a hook may not change the population", () => {
  let pop
  pop = make({ tariff: { act: c => (c.answers ? pop.sow(1) && 0 : 0) } })
  pop.sow(1)
  assert.throws(() => answer(pop), /hook/)
  assert.equal(pop.size, 1)
})

test("events: a listener that throws does not stop the population; on returns a function that removes it", () => {
  const pop = make(), seen = []
  pop.on("death", () => { throw new Error("listener") })
  const off = pop.on("death", e => seen.push(e.id))
  pop.sow(3)
  assert.doesNotThrow(() => pop.ask().lost())
  off()
  pop.ask().lost()
  assert.deepEqual(seen, [0])
  pop.on("extinct", () => pop.sow(1))                      // a listener runs after the call, and may call the population
  pop.ask().lost()
  assert.equal(pop.size, 1)
})

// ---- the census -------------------------------------------------------------------------------------------------------

test("census: counts the living, the flight, births, refusals, deaths by cause and kinds of gene", () => {
  const pop = make({ ttl: Infinity })
  pop.sow(3, { genes: [["always", "t", 0], ["always", "choosy", 1]] })
  answer(pop), answer(pop)
  pop.ask()
  const c = pop.census()
  assert.equal(c.living, 3)
  assert.equal(c.inFlight, 1)
  assert.equal(c.answers, 2)
  assert.equal(c.meetings, 1)
  assert.equal(c.refused, 1)                               // the same strands: unlike is 0
  assert.equal(c.places, undefined)
  assert.deepEqual(c.kinds, { "always>t": 3, "always>choosy": 3 })
  assert.equal(c.meanGenes, 2)
})

test("census: starvations where the price was above the purse are counted", () => {
  const pop = make({ purse: 5, tariff: { act: c => (c.answers ? 6 : 0) } })
  pop.sow(1, { energy: 5 })
  answer(pop)
  assert.equal(pop.census().starved, 1)
  assert.equal(pop.census().overPurse, 1)
})

// ---- the wall ---------------------------------------------------------------------------------------------------------

test("wall: the population offers only the documented calls, and none of them writes the sealed part", () => {
  const pop = make({ flow: 1 })
  assert.deepEqual(Object.keys(pop).sort(), ["answers", "ask", "cell", "cells", "census", "consult", "flow", "getFlow", "inspect", "on", "setFlow", "size", "sow", "toJSON", "view"])
  assert.ok(Object.isFrozen(pop))
  assert.throws(() => (pop.size = 9), TypeError)
  assert.throws(() => (pop.answers = 9), TypeError)
  assert.throws(() => (pop.secret = 1), TypeError)
  const [id] = pop.sow(1, { payload: { mine: 1 } })
  const v = pop.view(id)
  assert.ok(Object.isFrozen(v))
  for (const k of ["id", "answers", "energy", "weight", "parents", "born", "genes", "mark", "payload", "acts"]) assert.throws(() => (v[k] = 1), TypeError, k)
  v.genes[0][2] = 1, v.genes.push(["always", "t", 1])
  assert.equal(pop.view(id).genes.length, 3)
  assert.notEqual(pop.view(id).genes[0][2], 1)
  v.payload.mine = 2                                       // the payload is the host's
  assert.equal(pop.view(id).payload.mine, 2)
  const h = pop.ask()
  assert.ok(Object.isFrozen(h))
  assert.deepEqual(Object.keys(h).sort(), ["act", "home", "id", "lost"])
  assert.throws(() => (h.id = 5), TypeError)
  const saved = pop.toJSON()
  saved.cells[0].energy = 1e9, saved.cells[0].genes[0][2] = 127, saved.counts.births = 99, saved.record.laws.genes = 1
  assert.notEqual(pop.view(id).energy, 1e9)
  assert.equal(pop.census().births, 0)
  const census = pop.census()
  census.kinds["always>t"] = 99
  assert.equal(pop.census().kinds["always>t"], 1)
})

test("wall: the views given to hooks are read-only too, and a child's view has no acts", () => {
  const caught = []
  const pop = mating({
    meet: (a, b) => { try { a.energy = 1e9 } catch (e) { caught.push(e) } return [{ a: 1 }, { a: 1 }] },
    birth: ({ a, child }) => { try { a.acts.t = 9 } catch (e) { caught.push(e) } caught.push("acts" in child) },
    tariff: { act: c => { try { c.answers = 0 } catch (e) { caught.push(e) } return 0 } },
  })
  pop.sow(2, { energy: 3 })
  answer(pop), answer(pop)
  assert.ok(caught.filter(e => e instanceof TypeError).length >= 3)
  assert.ok(caught.includes(false))
  assert.ok([...pop.cells()].every(c => c.energy < 10))
})

test("wall: the core loads nothing but its own modules: no measures, no dependency, nothing from Node", async () => {
  const { readFile, readdir } = await import("node:fs/promises")
  for (const f of ["index.js", "rng.js", "strand.js", "life.js"]) {
    const text = await readFile(new URL(`../src/${f}`, import.meta.url), "utf8")
    for (const [, from] of text.matchAll(/from\s+"([^"]+)"/g)) assert.match(from, /^\.\/(rng|strand|life)\.js$/, `${f} imports ${from}`)
    assert.doesNotMatch(text, /\b(eval|setTimeout|setInterval|require|process|Math\.random)\b/)
  }
  const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"))
  assert.equal(pkg.dependencies, undefined)
  assert.equal(pkg.name, "evolutionary-flock")
  void readdir
})

// ---- the seed, saving and restoring -----------------------------------------------------------------------------------

test("seed: the same seed, options and calls give the same run, answer for answer", () => {
  const run = seed => {
    const pop = flock(worldOptions(seed)), log = record(pop)
    pop.sow(16)
    world(pop, 6000)
    return [log, pop.census()]
  }
  const [a, ca] = run(5), [b, cb] = run(5), [c] = run(6)
  assert.ok(ca.births > 20, `births ${ca.births}`)
  assert.deepEqual(a, b)
  assert.deepEqual(ca, cb)
  assert.notDeepEqual(a, c)
})

test("saving: a population saved, stored as text and restored runs on exactly as if it had never stopped", () => {
  const whole = flock(worldOptions(8)), log = record(whole)
  whole.sow(16)
  world(whole, 7000)

  const first = flock(worldOptions(8)), early = record(first)
  first.sow(16)
  let s = 3
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  // the same world, cut at step 3000: its own random state and its flights carry over
  const flying = []
  const step = pop => {
    for (let c; (c = pop.ask()); ) flying.push(c), c.act({ x: rand() })
    const k = Math.floor(rand() * flying.length), c = flying.splice(k, 1)[0]
    if (rand() < 0.1) c.lost()
    else c.home({ reward: rand(), place: Math.floor(rand() * 3) })
    if (pop.size === 0) pop.sow(8)
  }
  for (let i = 0; i < 3000; i++) step(first)
  const text = JSON.stringify(first.toJSON())
  const again = flock.from(JSON.parse(text), worldOptions(8)), late = record(again)
  for (let i = 0; i < flying.length; i++) flying[i] = again.cell(flying[i].id)
  assert.ok(flying.every(Boolean))
  for (let i = 0; i < 4000; i++) step(again)
  assert.deepEqual([...early, ...late], log)
  assert.deepEqual(again.census(), whole.census())
  assert.equal(JSON.stringify(again.toJSON()), JSON.stringify(whole.toJSON()))
})

test("saving: a restored cell in flight keeps its act; pop.cell gives no handle to a cell that is not in flight", () => {
  const pop = make()
  pop.sow(2)
  const h = pop.ask()
  h.act()
  const again = flock.from(JSON.parse(JSON.stringify(pop.toJSON())), { acts: T, flow: 0, tariff: { act: () => 0 } })
  assert.throws(() => again.cell(h.id).act(), /already acted/)
  assert.equal(again.cell(1), null)
  assert.equal(again.cell(99), null)
  again.cell(h.id).home()
  assert.equal(again.answers, 1)
})

test("saving: a restore under other laws, another test build or another vocabulary is refused", () => {
  const options = { acts: T, flow: 1, senses: ["x"] }
  const pop = flock(options)
  pop.sow(3)
  const saved = () => JSON.parse(JSON.stringify(pop.toJSON()))
  assert.doesNotThrow(() => flock.from(saved(), options))
  const laws = saved()
  laws.record.laws.genes = 32
  assert.throws(() => flock.from(laws, options), /other laws/)
  assert.throws(() => flock.from(saved(), { ...options, senses: ["x", "y"] }), /vocabulary/)
  assert.throws(() => flock.from(saved(), { ...options, acts: { t: { base: 0, span: 2 } } }), /vocabulary/)
  assert.throws(() => flock.from(saved(), { ...options, appeal: "kin" }), /vocabulary/)
  assert.throws(() => flock.from(saved(), { ...options, test: { still: ["t"] } }), /test build/)
  assert.throws(() => flock.from(null, options), /saved/)
  const broken = saved()
  broken.cells[0].genes[0] = [99, 0, 0]
  assert.throws(() => flock.from(broken, options), /not a cell/)
})

test("saving: the flow, the clock, the counts, places and the random state are kept", () => {
  const options = { acts: T, flow: 3, purse: 50 }
  const pop = flock(options)
  pop.sow(4)
  answer(pop, { place: "p" })
  pop.flow = 7
  const again = flock.from(JSON.parse(JSON.stringify(pop.toJSON())), { ...options, flow: 1 })
  assert.equal(again.flow, 7)
  assert.equal(again.answers, 1)
  assert.equal(again.census().flows, 1)
  assert.equal(again.ask().home({ place: "p" }).met, 0)
})

// ---- faults found in review, each pinned ------------------------------------------------------------------------------

// a meeting that always agrees, between two sown cells of 10 energy each, with the child priced by `child`
function priced(child) {
  const pop = mating({ tariff: { act: () => 0, child } })
  pop.sow(2, { energy: 10 })
  answer(pop, { place: 1 })
  return pop
}
const held = pop => [...pop.cells()].reduce((s, v) => s + v.energy, 0)

test("law 6: a price that is not a number is refused, and energy is not made from nothing", () => {
  for (const bad of [["5", "5"], "10", [1, "1"], [null, 0], [NaN, 0], [-1, 1], [1], [1, 2, 3], {}]) {
    const pop = priced(() => bad)
    assert.throws(() => answer(pop, { place: 1 }), /price/, JSON.stringify(bad))
    assert.equal(held(pop), 20)
  }
})

test("law 6: each part of a price is read once, so a value that changes after the check cannot pay out", () => {
  let reads = 0
  const pop = priced(() => {
    const p = [0, 0]
    Object.defineProperty(p, 0, { get: () => (reads++ < 1 ? 1 : -1000), enumerable: true })
    return p
  })
  const out = answer(pop, { place: 1 })
  assert.equal(reads, 1)
  assert.equal(pop.view(out.child).energy, 1)
  assert.equal(held(pop), 20)
})

test("law 6: the poor and birth events carry the parts as read, not the host's array", () => {
  const given = [3, 4]
  const pop = priced(() => given), log = events(pop, ["birth"])
  answer(pop, { place: 1 })
  given[0] = 99
  assert.deepEqual(log[0][1].price, [3, 4])
})

test("events: a listener's refused call drops only its own events, not the rest of the call that triggered it", () => {
  const pop = make({ tariff: { act: c => (c.answers ? c.payload : 0) } })
  pop.sow(2, { genes: [["always", "t", 0], ["always", "choosy", -1]], energy: 1, payload: i => [0, 5][i] })
  const heard = []
  pop.on("meet", () => {
    heard.push("meet")
    assert.throws(() => pop.sow(-1))
  })
  pop.on("death", () => heard.push("death"))
  const [a, b] = [pop.ask(), pop.ask()]
  a.home({ place: 1 })
  b.home({ place: 1 })                                     // meets a, then starves
  assert.deepEqual(heard, ["meet", "death"])
})

test("law 5: naming the default appeal, unlike, is the same population as naming none", () => {
  const run = extra => {
    const pop = flock({ acts: T, flow: 4, seed: 5, ...extra })
    pop.sow(16)
    for (let i = 0; i < 400; i++) pop.ask()?.home({ place: i % 3 })
    return JSON.stringify(pop.toJSON())
  }
  assert.equal(run({ appeal: "unlike" }), run({}))
  const saved = JSON.parse(run({}))
  assert.doesNotThrow(() => flock.from(saved, { acts: T, flow: 4, appeal: "unlike" }))
})

test("law 10: a copy of a living strand, or of another in the same sowing, is marked; a copy of a dead strand is not", () => {
  const pop = make(), log = events(pop, ["sown"])
  const genes = [["always", "t", 0.37]]
  const [a] = pop.sow(1, { genes })
  const [b] = pop.sow(1, { genes })
  assert.deepEqual(log[1][1].copies, [b])
  pop.ask().lost()
  pop.ask().lost()
  const [c, d] = pop.sow(2, { genes })
  assert.deepEqual(log[2][1].copies, [d], `${a}: the dead strand is not remembered`)
  void c
})

test("saving: a restore under another purse or rich is refused; the ttl may change", () => {
  const options = { acts: T, flow: 1, purse: 5 }
  const pop = flock(options)
  pop.sow(2)
  const saved = () => JSON.parse(JSON.stringify(pop.toJSON()))
  assert.throws(() => flock.from(saved(), { ...options, purse: 1e9 }), /purse or rich/)
  assert.throws(() => flock.from(saved(), { ...options, rich: 1000 }), /purse or rich/)
  assert.throws(() => flock.from(saved(), { acts: T, flow: 1 }), /purse or rich/)
  assert.doesNotThrow(() => flock.from(saved(), { ...options, ttl: 7 }))
  const unbounded = flock({ acts: T, flow: 1 })
  assert.doesNotThrow(() => flock.from(JSON.parse(JSON.stringify(unbounded.toJSON())), { acts: T, flow: 1, purse: Infinity }))
})

test("saving: a saved place that holds a cell not among the saved cells is refused", () => {
  const pop = make()
  pop.sow(1)
  answer(pop, { place: 1 })
  const s = JSON.parse(JSON.stringify(pop.toJSON()))
  s.held = [[12345, 1]]
  assert.throws(() => flock.from(s, { acts: T, flow: 0 }), /evolutionary-flock: saved place/)
})

test("pop.cell(id) gives a handle to any living cell in flight, and null for one that is not", () => {
  const pop = make()
  const [a, b] = pop.sow(2)
  const h = pop.ask()
  assert.equal(h.id, a)
  assert.equal(pop.cell(b), null)
  const again = pop.cell(a)
  again.home()
  assert.throws(() => h.home(), /spent/)
})

test("ttl: a value that is not a number is refused, at the ask and as an option", () => {
  const pop = make()
  pop.sow(1)
  assert.throws(() => pop.ask({ ttl: "2" }), /ttl/)
  assert.equal(pop.census().inFlight, 0)
  assert.throws(() => make({ ttl: "2" }), /ttl/)
})

test("v1.0: composable crisp if clauses support multi-condition conjunctions and multiple independent clauses", () => {
  const pop = flock({
    acts: { out: { base: 0, span: 1, min: 0, max: 1 } },
    senses: ["x", "y"],
    flow: 0,
    seed: 1,
  })
  // Clause 1: if x >= 0.6 && y <= 0.3 then out += 0.8 (x >= 1 - 51/127 ≈ 0.598, y <= 38/127 ≈ 0.299)
  // Clause 2: if x <= 0.2 then out += 0.5 (x <= 25/127 ≈ 0.197)
  const genes = [
    ["x", "if", 51 / 127],
    ["y", "if", -38 / 127],
    ["always", "out", 0.8],
    ["x", "if", -25 / 127],
    ["always", "out", 0.5],
  ]
  const [id] = pop.sow(1, { genes })
  const v = pop.view(id)
  assert.ok(Math.abs(v.acts({ x: 0.8, y: 0.1 }).out - 0.8) < 0.02)
  assert.ok(Math.abs(v.acts({ x: 0.8, y: 0.7 }).out - 0) < 0.02)
  assert.ok(Math.abs(v.acts({ x: 0.1, y: 0.7 }).out - 0.5) < 0.02)
  assert.ok(Math.abs(v.acts({ x: 0.4, y: 0.5 }).out - 0) < 0.02)
})

test("v1.0: built-in mark act and markAlike sense allow assortative mating by evolvable tags", () => {
  const pop = flock({
    acts: T,
    appeal: "markAlike",
    flow: 100,
    seed: 2,
  })
  const meets = []
  pop.on("meet", e => meets.push(e))
  // Cell A & B have mark = 1 (markAlike = 1 -> agree); Cell C has mark = 0 (markAlike = 0 -> refuse)
  const aGenes = [["always", "mark", 1], ["always", "choosy", 1]]
  const cDiff  = [["always", "mark", -1], ["always", "choosy", -1]]
  const bSame  = [["always", "mark", 1], ["always", "choosy", -1]]
  pop.sow(1, { genes: aGenes, energy: 100 })
  pop.sow(1, { genes: cDiff, energy: 100 })
  pop.sow(1, { genes: bSame, energy: 100 })
  const a = pop.ask(), c = pop.ask(), b = pop.ask()
  a.home({ place: "p" })
  c.home({ place: "p" }) // meets A: opposite marks (markAlike = 0) -> refuses
  assert.equal(meets.length, 1)
  assert.equal(meets[0].agreed, "neither")
  assert.deepEqual(meets[0].appeal, [0, 0])
  // Now re-ask A and meet B (same mark, markAlike = 1) -> agrees
  const a2 = pop.ask()
  a2.home({ place: "q" })
  b.home({ place: "q" })
  assert.equal(meets.length, 2)
  assert.equal(meets[1].agreed, "both")
  assert.deepEqual(meets[1].appeal, [1, 1])
})

test("v1.0: per-place resource flows split pools independently, support setFlow/getFlow, consult({ place }), and bit-for-bit save/restore", () => {
  const pop = flock({
    acts: T,
    flow: { north: 10, south: 30, default: 5 },
    seed: 7,
  })
  assert.equal(pop.getFlow("north"), 10)
  assert.equal(pop.getFlow("south"), 30)
  assert.equal(pop.getFlow("west"), 5)
  assert.equal(pop.getFlow(), 5)
  pop.sow(2, { genes: [["always", "t", -0.8]], energy: 5 })
  pop.sow(1, { genes: [["always", "t", 0.8]], energy: 5 })
  pop.sow(1, { genes: [["always", "t", 0]], energy: 5 })
  const h = [pop.ask(), pop.ask(), pop.ask(), pop.ask()]
  // Put 2 cells in north (flow 10 -> 5 each) and 1 cell in south (flow 30 -> 30) and 1 in west (default 5 -> 5)
  h[0].home({ place: "north", reward: 1 })
  h[1].home({ place: "north", reward: 1 })
  h[2].home({ place: "south", reward: 1 })
  h[3].home({ place: "west", reward: 1 })
  const eNorth0 = pop.view(h[0].id).energy
  const eSouth = pop.view(h[2].id).energy
  assert.ok(eSouth > eNorth0 * 2, `south cell (${eSouth}) should earn much more than north cell (${eNorth0})`)
  // consult({ place }) restricts consultation to specialists last home at that place
  const qNorth = pop.consult({}, { place: "north" })
  const qSouth = pop.consult({}, { place: "south" })
  assert.ok(qNorth !== null && qNorth.t < 0.2, `north consult: ${JSON.stringify(qNorth)}`)
  assert.ok(qSouth !== null && qSouth.t > 0.8, `south consult: ${JSON.stringify(qSouth)}`)
  assert.equal(pop.consult({}, { place: "nowhere" }), null)
  // setFlow updates pool at runtime and survives save/restore bit-for-bit
  pop.setFlow("north", 25)
  assert.equal(pop.getFlow("north"), 25)
  const snap = JSON.parse(JSON.stringify(pop.toJSON()))
  const restored = flock.from(snap, { acts: T, flow: { north: 10, south: 30, default: 5 } })
  assert.equal(restored.getFlow("north"), 25)
  assert.equal(restored.getFlow("south"), 30)
  for (let i = 0; i < 40; i++) {
    const p = ["north", "south", "west"][i % 3]
    pop.ask()?.home({ place: p })
    restored.ask()?.home({ place: p })
  }
  assert.equal(JSON.stringify(pop.toJSON()), JSON.stringify(restored.toJSON()))
})

test("laws v4: homologous clause crossover never slices [if, if, act] modules apart and transmits them at Mendelian rate", () => {
  const V = vocab(["x", "y"]), r = source(17), still = new Set([2, 4])
  const sx = V.sense.get("x"), sy = V.sense.get("y"), tAct = V.act.get("t"), ifAct = V.act.get("if")
  const mutant = [[0, tAct, -51], [sx, ifAct, 51], [sy, ifAct, -38], [0, tAct, 127]]
  const resident = [[0, tAct, -51]]
  let nonMutated = 0, withClause = 0, brokenClause = 0
  for (let i = 0; i < 6000; i++) {
    const { genes, from } = cross(mutant, resident, 1, V, r, still)
    if (from.some(f => f.changed)) continue
    nonMutated++
    const hasIf = genes.some(g => g[1] === ifAct)
    const clauseStr = mutant.slice(1).map(g => g.join(",")).join("|")
    const intactClause = genes.map(g => g.join(",")).join("|").includes(clauseStr)
    if (hasIf && !intactClause) brokenClause++
    if (intactClause) withClause++
  }
  assert.equal(brokenClause, 0)
  // Normal crossover transmits at 0.5; filtering out changed=true excludes UNEVEN buds while keeping UNEVEN deletions (~0.47)
  close(withClause / nonMutated, 0.47, 0.025)
})

test("laws v4: endogenous reward economy is invariant to multiplicative reward rescaling across six orders of magnitude", () => {
  const runScaled = scale => {
    const pop = flock({ senses: ["x"], acts: { u: { base: 0.5, span: 0.5, min: 0, max: 1 } }, flow: 30, seed: 19 })
    pop.sow(24)
    for (let t = 0; t < 2000; t++) {
      const c = pop.ask(), x = ((t * 73) % 97) / 97
      const err = Math.abs(c.act({ x }).u - (x > 0.5 ? 0.8 : 0.2))
      c.home({ reward: scale * Math.max(0, 1 - 3 * err) })
    }
    return { consultLow: pop.consult({ x: 0.2 }).u, consultHigh: pop.consult({ x: 0.8 }).u, births: pop.census().births, starved: pop.census().starved }
  }
  const milli = runScaled(1e-3), kilo = runScaled(1e3)
  assert.equal(milli.births, kilo.births)
  assert.equal(milli.starved, kilo.starved)
  close(milli.consultLow, kilo.consultLow, 1e-12)
  close(milli.consultHigh, kilo.consultHigh, 1e-12)
})

test("laws v4: smooth zero-clamped Hill ramp provides local boundary gradient with zero leak outside active region", () => {
  const g = [["x", "if", 64 / 127], ["always", "t", 1]]    // threshold 1 - 64/127 ≈ 0.496, ramp width 0.06
  assert.equal(reader(g, 0.2), 0)                          // zero leak outside
  assert.equal(reader(g, 0.7), 1)                          // full opening inside
  const mid1 = reader(g, 0.48), mid2 = reader(g, 0.50)
  assert.ok(mid1 > 0 && mid1 < mid2 && mid2 <= 1, `ramp values ${mid1} < ${mid2}`)
})
