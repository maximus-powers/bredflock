// evolutionary-flock/measures: it changes nothing in a run, keeps its shadows the size of the population, holds the Price identity
// in every window, saves and restores, and tells selection from chance on a world where the answer is known.

import { test } from "node:test"
import assert from "node:assert/strict"
import { flock } from "../src/index.js"
import { measures } from "../src/measures.js"
import { vocabulary } from "../src/shadow.js"
import { run as example } from "../examples/uses/f-measures.js"

// A world in which every meeting agrees (the appeal is a sense the world holds at one), every act costs the same, and the
// cells that are lost are lost by chance, so that no law selects. The world draws from its own source.
const span = { base: 0.5, span: 0.5, min: 0, max: 1 }
const options = seed => ({
  senses: ["mood"], appeal: "mood", meet: () => [{ mood: 1 }, { mood: 1 }],
  acts: { heat: span, hue: span }, flow: 120, purse: 30, seed, tariff: { act: () => 1 },
})
function world(pop, steps, rand, each = () => {}, from = 0) {
  const genes = () => [["always", "heat", 2 * rand() - 1], ["always", "hue", 2 * rand() - 1], ["always", "choosy", -rand()], ["always", "mark", 2 * rand() - 1]]
  for (let t = from; t < from + steps; t++) {
    if (pop.size < 40 || t % 3_000 === 1_500) pop.sow(20, { genes })
    const c = pop.ask()
    c.act()
    if (rand() < 0.03) c.lost()
    else c.home({ reward: 1 })
    each(t)
  }
}
const random = seed => {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}
const log = pop => {
  const out = []
  for (const n of ["act", "meet", "birth", "poor", "death", "sown", "flow", "extinct"]) pop.on(n, e => out.push([n, e]))
  return out
}
const traits = { heat: "heat", hue: "hue" }

test("measures change nothing in a run: the same seed gives the same events and the same save, with them or without", () => {
  const plain = flock(options(5)), measured = flock(options(5)), a = log(plain), b = log(measured)
  const m = measures(measured, { traits, shadows: 3 })
  const ra = random(9), rb = random(9)
  world(plain, 6_000, ra)
  world(measured, 6_000, rb, t => (t + 1) % 500 === 0 && m.close())
  assert.ok(measured.census().births > 100 && measured.census().sowings > 1)
  assert.deepEqual(b, a)
  assert.deepEqual(measured.toJSON(), plain.toJSON())
})

test("each shadow is the size of the real population after every answer", () => {
  const pop = flock(options(6)), m = measures(pop, { traits, shadows: 2 })
  world(pop, 3_000, random(4), t => {
    if (t % 200 === 0) m.close()
    if (t % 37) return
    const saved = m.toJSON()
    for (const g of [...saved.runs, ...saved.wins]) assert.equal(g.cells.length, pop.size)
    assert.equal(saved.real.cells.length, pop.size)
  })
})

test("the Price identity holds in every window: selection, transmission and the sown term sum to the change in the mean", () => {
  const pop = flock(options(7)), m = measures(pop, { traits: { ...traits, mut: "mut", strong: c => Math.max(0, ...c.genes.map(g => Math.abs(g[2]))) }, shadows: 3 })
  let windows = 0, sown = 0
  world(pop, 20_000, random(11), t => {
    if ((t + 1) % 400) return
    const w = m.close()
    for (const [name, z] of Object.entries(w.traits)) {
      if (z.change === null) continue
      windows++
      sown += z.sown !== 0
      const sum = z.selection.value + z.transmission.value + z.sown
      assert.ok(Math.abs(z.change - sum) < 1e-9, `${name}: change ${z.change}, terms ${sum}`)
    }
  })
  assert.ok(windows >= 200 && sown > 0, `${windows} windows, ${sown} with a sowing`)
})

test("a window reports every figure as a value and its band", () => {
  const pop = flock(options(8)), m = measures(pop, { traits, shadows: 4 })
  world(pop, 2_000, random(2), t => t === 999 && m.close())
  const w = m.close()
  assert.deepEqual(Object.keys(w.traits), ["choosy", "mark", "genes", "heat", "hue"])
  assert.deepEqual(w.answers, [1_000, 2_000])
  for (const z of Object.values(w.traits))
    for (const k of ["mean", "sd", "selection", "transmission", "aligned"]) {
      assert.ok(Number.isFinite(z[k].value) && z[k].lo <= z[k].hi, `${k}: ${JSON.stringify(z[k])}`)
    }
  for (const k of ["takeover", "change", "novelty", "ecology", "complexity", "teams"]) assert.ok(Number.isFinite(w[k].value) && w[k].lo <= w[k].hi, k)
  assert.equal(w.living, pop.size)
  assert.ok(w.activity.diversity > 0)
})

test("saved measures restore beside a restored population and go on exactly as they would have", () => {
  const go = (pop, m, steps, rand, out, from) => world(pop, steps, rand, t => (t + 1) % 300 === 0 && out.push(m.close()), from)
  const once = [], twice = []
  const a = flock(options(9)), ma = measures(a, { traits, shadows: 3, seed: 4 }), ra = random(6)
  go(a, ma, 3_000, ra, once)
  const b = flock(options(9)), mb = measures(b, { traits, shadows: 3, seed: 4 }), rb = random(6)
  go(b, mb, 1_500, rb, twice)
  const text = JSON.stringify([b.toJSON(), mb.toJSON()])
  const [p, q] = JSON.parse(text), b2 = flock.from(p, options(9)), mb2 = measures.from(q, b2, { traits, shadows: 3, seed: 4 })
  go(b2, mb2, 1_500, rb, twice, 1_500)
  assert.equal(once.length, 10)
  assert.deepEqual(twice, once)
  assert.throws(() => measures.from(q, b2, { traits: { heat: "heat" }, shadows: 3, seed: 4 }), /other shadows, seed, probes, tolerance or traits/)
})

test("the measures' own seed moves the bands and not the population", () => {
  const run = seed => {
    const pop = flock(options(3)), m = measures(pop, { traits, shadows: 3, seed })
    let w
    world(pop, 2_000, random(5), t => (t + 1) % 1_000 === 0 && (w = m.close()))
    return [pop.toJSON(), w]
  }
  const [p1, w1] = run(1), [p2, w2] = run(2)
  assert.deepEqual(p1, p2)
  assert.notDeepEqual(w1.traits.heat.selection, w2.traits.heat.selection)
})

test("traits: an act read at rest, or a function of the strand with any senses", () => {
  const pop = flock({ senses: { load: [0, 10] }, acts: { t: { base: 1, span: 2 } }, flow: 0, tariff: { act: () => 0 } })
  pop.sow(1, { genes: [["load", "t", 1], ["always", "choosy", -1]] })
  const m = measures(pop, { traits: { rest: "t", busy: c => c.acts({ load: 10 }).t, n: c => c.genes.length }, shadows: 1 })
  pop.sow(1, { genes: [["load", "t", 1], ["always", "choosy", -1]] })
  const w = m.close().traits
  assert.equal(w.rest.mean.value, 1)
  assert.equal(w.busy.mean.value, 3)
  assert.equal(w.n.mean.value, 2)
  assert.equal(w.choosy.mean.value, 0)
  assert.throws(() => measures(pop, { traits: { x: "nothing" } }), /unknown act/)
})

test("the measures know every sense and act the population knows, and refuse a run without heredity", () => {
  for (const op of [{ acts: { t: span }, flow: 1 }, { senses: { x: [0, 2] }, appeal: "x", acts: { t: span, u: span }, flow: 1 }]) {
    const pop = flock(op), { V } = vocabulary(pop.toJSON().record)
    for (const s of V.senses) for (const a of V.acts) pop.sow(1, { genes: [[s, a.name, 0.5]] })
    assert.equal(pop.size, V.senses.length * V.acts.length)
    let unlike = true
    try {
      flock(op).sow(1, { genes: [["unlike", "t", 1]] })
    } catch {
      unlike = false
    }
    assert.equal(V.senses.includes("unlike"), unlike)
  }
  assert.throws(() => measures(flock({ acts: { t: span }, flow: 1, test: { fresh: true } })), /fresh genes has no neutral shadow/)
})

// The example world selects on heat and not on hue. Over four seeds, how often each act's selection term left the band of
// the window's shadows. Heat leaves it in most windows. Hue, which does nothing, leaves it more often than the band's one
// window in ten, because hue rides on strands with heat (docs/measures.md, "The measures as built").
test("the example: selection on the selected act leaves the shadows' band, the neutral act mostly stays inside", () => {
  let heat = 0, hue = 0, n = 0
  for (const seed of [1, 2, 3, 4]) {
    const { report: r } = example({ seed, answers: 30_000 })
    assert.ok(r.heatOutside > r.hueOutside, `seed ${seed}: heat ${r.heatOutside}, hue ${r.hueOutside}`)
    heat += r.heatOutside
    hue += r.hueOutside
    n += r.heatCounted
  }
  assert.ok(heat / n > 0.6, `heat outside in ${heat} of ${n}`)
  assert.ok(hue / n < 0.3, `hue outside in ${hue} of ${n}`)
})
