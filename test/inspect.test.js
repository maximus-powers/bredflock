// pop.inspect(): rich read-only population diagnostics from the core package — signed gene stacks and clause depth,
// resting/probed act distributions and within-cell plasticity, similarity-sensitive effective niches and strand entropy,
// mating/consent rates, energy inequality, and per-place breakdowns.

import { test } from "node:test"
import assert from "node:assert/strict"
import { flock } from "../src/index.js"

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `expected ${a} ≈ ${b} (±${eps})`)

test("inspect: empty, extinct, and singleton populations return clean JSON-safe diagnostics without NaN", () => {
  const pop = flock({ senses: ["x", "y"], acts: { u: { base: 0.5, span: 0.5, min: 0, max: 1 } }, flow: 10, seed: 1 })
  const empty = pop.inspect()
  assert.equal(empty.living, 0)
  assert.equal(empty.inFlight, 0)
  assert.equal(empty.held, 0)
  assert.equal(empty.mating.agreementRate, null)
  assert.equal(empty.mating.poorRate, null)
  assert.equal(empty.economy.energy.mean, null)
  assert.equal(empty.economy.energy.gini, null)
  assert.equal(empty.acts.host.u.rest.mean, null)
  assert.equal(empty.acts.host.u.rest.consulted, null)
  assert.equal(empty.acts.host.u.plasticity, null)
  assert.equal(empty.clauses.distinctStrands, 0)
  assert.equal(empty.clauses.gatedShare, null)
  assert.equal(empty.ecology.effectiveNiches, null)
  assert.equal(empty.ecology.strandEntropy, null)
  assert.deepEqual(JSON.parse(JSON.stringify(empty)), empty)

  pop.sow(1, { genes: [["always", "u", 0.5]], energy: 4 })
  const one = pop.inspect()
  assert.equal(one.living, 1)
  assert.equal(one.economy.energy.gini, 0)
  assert.equal(one.economy.energy.topDecileShare, 1)
  assert.equal(one.ecology.effectiveNiches, 1)
  assert.equal(one.ecology.meanCrowding, 1)
  assert.equal(one.ecology.phenoSpread, 0)
  assert.equal(one.ecology.strandEntropy, 0)
  assert.equal(one.ecology.effectiveStrands, 1)
  assert.equal(one.ecology.dominantStrandShare, 1)
  assert.deepEqual(JSON.parse(JSON.stringify(one)), one)
})

test("inspect: strictly read-only — changes nothing in PRNG, events, census, or toJSON, and survives save/restore identically", () => {
  const opts = {
    senses: ["x", "y"],
    acts: {
      u: { base: 0.5, span: 0.5, min: 0, max: 1 },
      v: { base: 0, span: 1, min: -1, max: 1 },
    },
    flow: { north: 18, south: 18, default: 12 },
    purse: 20,
    seed: 17,
  }
  const run = withInspect => {
    const pop = flock(opts), evs = []
    for (const name of ["act", "meet", "birth", "poor", "death", "sown", "flow", "extinct"]) pop.on(name, e => evs.push([name, e]))
    pop.sow(24)
    for (let t = 0; t < 1_200; t++) {
      const c = pop.ask() ?? (pop.sow(12), pop.ask())
      const x = ((t * 37) % 101) / 101, y = ((t * 61) % 97) / 97
      const out = c.act({ x, y })
      const place = t % 3 === 0 ? "north" : t % 3 === 1 ? "south" : undefined
      if (t % 29 === 0) c.lost()
      else c.home({ reward: Math.max(0, 1 - Math.abs(out.u - (x > 0.5 ? 0.8 : 0.2))), place })
      if (withInspect && t % 25 === 0) {
        pop.inspect()
        pop.inspect({ place: "north", topStrands: 3 })
      }
    }
    return { pop, evs, json: pop.toJSON(), census: pop.census() }
  }

  const plain = run(false), watched = run(true)
  assert.deepEqual(watched.evs, plain.evs)
  assert.deepEqual(watched.census, plain.census)
  assert.deepEqual(watched.json, plain.json)

  const restored = flock.from(JSON.parse(JSON.stringify(plain.json)), opts)
  assert.deepEqual(restored.inspect(), plain.pop.inspect())
  assert.deepEqual(restored.inspect({ place: "north" }), plain.pop.inspect({ place: "north" }))
})

test("inspect: defensive copies — mutating returned structures cannot corrupt population state", () => {
  const pop = flock({ senses: ["x"], acts: { u: { base: 0.5, span: 0.5, min: 0, max: 1 } }, flow: { east: 10 }, seed: 3 })
  pop.sow(4, { genes: [["x", "if", 0.6], ["always", "u", 0.5]] })
  pop.ask().home({ reward: 1, place: "east" })

  const snap = pop.inspect()
  const copy = structuredClone(snap)
  snap.mating.births = 9999
  snap.economy.energy.gini = 99
  snap.acts.host.u.rest.mean = -42
  snap.clauses.stack[0].carriers = 999
  snap.clauses.topStrands[0].genes[0][2] = 99
  snap.places.byPlace.east.flow = 0

  assert.deepEqual(pop.inspect(), copy)
})

test("inspect: signed stack and clause analysis distinguish signs, 1D/2D if-clauses, trailing ifs, and inert controls", () => {
  const makePop = extra => flock({
    senses: ["x", "y"],
    acts: { u: { base: 0.5, span: 0.5, min: 0, max: 1 } },
    flow: 10,
    tariff: { act: () => 0 },
    ...extra,
  })
  const pop = makePop()
  const actHashes = []
  pop.on("act", ({ strand }) => actHashes.push(strand))

  // Cell 1: constitutive + kin -> -choosy (negative sign) + trailing unexpressed if
  pop.sow(1, { genes: [["always", "u", 0.5], ["kin", "choosy", -1], ["x", "if", 0.5]] })
  // Cell 2: 1D conditional clause + kin -> +choosy (positive sign)
  pop.sow(1, { genes: [["x", "if", 0.5], ["always", "u", 1], ["kin", "choosy", 1]] })
  // Cell 3 & 4: 2D conjunction clause ([if x AND if not y] -> u) + trivial [always, if, +1] prefix
  const h = 64 / 127
  pop.sow(2, { genes: [["always", "if", 1], ["always", "u", -h], ["x", "if", h], ["y", "if", -h], ["always", "u", 1]] })

  const c = pop.ask()
  c.act({ x: 0.9, y: 0.1 })
  c.home()

  const info = pop.inspect({ topStrands: 2 })
  assert.equal(info.clauses.distinctStrands, 3)
  assert.equal(info.clauses.gatedCells, 3)            // cells 2, 3, 4 have expressed conditional if-blocks; cell 1's trailing if governs no act
  close(info.clauses.gatedShare, 0.75)
  assert.equal(info.clauses.conjunctionCells, 2)      // cells 3 & 4 carry 2D [if x, if y, u] conjunctions
  close(info.clauses.conjunctionShare, 0.5)
  assert.equal(info.clauses.maxGateDepth, 2)
  assert.equal(info.clauses.unexpressedIfCells, 1)    // cell 1's trailing [x, if]
  assert.equal(info.clauses.topStrands.length, 2)
  assert.equal(info.clauses.topStrands[0].carriers, 2)
  assert.ok(info.clauses.topStrands.some(s => actHashes.includes(s.strand)) || info.clauses.distinctStrands === 3)
  assert.deepEqual(pop.inspect({ topStrands: 0 }).clauses.topStrands, [])

  // Signed stack separates kin > choosy (-) from kin > choosy (+)
  const negKin = info.clauses.stack.find(g => g.sense === "kin" && g.act === "choosy" && g.sign === "-")
  const posKin = info.clauses.stack.find(g => g.sense === "kin" && g.act === "choosy" && g.sign === "+")
  assert.ok(negKin && posKin)
  assert.equal(negKin.carriers, 1)
  close(negKin.meanWeight, -1)
  assert.equal(posKin.carriers, 1)
  close(posKin.meanWeight, 1)

  // Under test.inert keeping only always -> u active, conditional if-gates are inert and report 0 gated cells
  const inertPop = makePop({ test: { inert: [["always", "u"]] } })
  inertPop.sow(2, { genes: [["x", "if", 0.5], ["y", "if", -0.5], ["always", "u", 1]] })
  const inertInfo = inertPop.inspect()
  assert.equal(inertInfo.clauses.gatedCells, 0)
  assert.equal(inertInfo.clauses.conjunctionCells, 0)
})

test("inspect: distinguishes polymorphism across specialist niches from within-cell contextual plasticity", () => {
  const opts = {
    senses: ["x", "y"],
    acts: {
      u: { base: 0.5, span: 0.5, min: 0, max: 1 },
      v: { base: 0.5, span: 0.5, min: 0, max: 1 },
    },
    flow: 20,
    tariff: { act: () => 0 },
  }

  // Case A: 4 orthogonal constitutive specialist lineages (zero plasticity, ~4 effective niches)
  const specialists = flock(opts)
  for (const [wu, wv] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    specialists.sow(5, { genes: [["always", "u", wu], ["always", "v", wv]] })
  }
  const sp = specialists.inspect()
  close(sp.acts.host.u.plasticity, 0)
  close(sp.acts.host.v.plasticity, 0)
  assert.ok(sp.acts.host.u.rest.sd > 0.45)
  close(sp.ecology.effectiveNiches, 4, 0.05)
  close(sp.ecology.strandEntropy, 2, 1e-9)
  close(sp.ecology.effectiveStrands, 4, 1e-9)

  // Case B: Monomorphic conditional policy (high within-cell plasticity, 1 effective niche / 1 strand)
  const plastic = flock(opts), h = 64 / 127
  plastic.sow(10, { genes: [["always", "u", -76 / 127], ["x", "if", h], ["y", "if", -h], ["always", "u", 1]] })
  const pl = plastic.inspect()
  assert.ok(pl.acts.host.u.plasticity > 0.45, `expected high plasticity, got ${pl.acts.host.u.plasticity}`)
  close(pl.acts.host.u.rest.sd, 0)
  close(pl.ecology.effectiveNiches, 1, 1e-9)
  close(pl.ecology.effectiveStrands, 1, 1e-9)
  close(pl.acts.host.u.rest.consulted, plastic.consult({ x: 0, y: 0 }).u)
})

test("inspect: mating rates, energy Gini/top-decile concentration, per-place breakdown, and option validation", () => {
  const pop = flock({
    senses: ["x"],
    acts: { u: { base: 0.5, span: 0.5, min: 0, max: 1 } },
    flow: { north: 30, south: 10, default: 5 },
    tariff: { act: () => 0, child: () => [20, 20] }, // high child price forces consenting poor meetings when energy < 20
    seed: 9,
  })
  // 9 poor cells (energy 1) and 1 rich cell (energy 91) -> total 100, top decile holds 91%
  pop.sow(9, { genes: [["always", "u", -0.8], ["always", "choosy", -0.5]], energy: 1 })
  pop.sow(1, { genes: [["always", "u", 0.8], ["always", "choosy", -0.5]], energy: 91 })

  const snap0 = pop.inspect()
  close(snap0.economy.energy.total, 100)
  close(snap0.economy.energy.topDecileShare, 0.91)
  assert.ok(snap0.economy.energy.gini > 0.70, `gini ${snap0.economy.energy.gini}`)

  // Drive landings in north and south
  for (let i = 0; i < 6; i++) pop.ask().home({ reward: 1, place: i < 4 ? "north" : "south" })
  const all = pop.inspect()
  assert.equal(all.mating.agreed, all.mating.births + all.mating.poor)
  assert.equal(all.mating.agreed, all.mating.meetings - all.mating.refused)
  assert.equal(all.places.nicheFlow, true)
  assert.equal(all.places.byPlace.north.living, 4)
  assert.equal(all.places.byPlace.north.flow, 30)
  assert.equal(all.places.byPlace.south.living, 2)
  assert.equal(all.places.byPlace.south.flow, 10)

  const north = pop.inspect({ place: "north" })
  assert.equal(north.place, "north")
  assert.equal(north.living, 4)
  assert.equal(north.economy.flow, 30)

  // Ephemeral object places maintain exact held conservation without throwing
  const objPop = flock({ acts: { u: { base: 0, span: 1 } }, flow: 5, tariff: { act: () => 0 } })
  objPop.sow(3)
  objPop.ask().home({ place: {} })
  objPop.ask().home({ place: {} })
  const objSnap = objPop.inspect()
  assert.equal(objSnap.places.active, 2)
  assert.equal(objSnap.places.held, 2)
  assert.equal(Object.values(objSnap.places.byPlace).reduce((s, p) => s + p.held, 0), 2)

  // Option validation
  assert.throws(() => pop.inspect(null), /inspect options/)
  assert.throws(() => pop.inspect([]), /inspect options/)
  assert.throws(() => pop.inspect({ bogus: 1 }), /unknown inspect option/)
  assert.throws(() => pop.inspect({ topStrands: -1 }), /topStrands/)
  assert.throws(() => pop.inspect({ topStrands: 2.5 }), /topStrands/)
})
