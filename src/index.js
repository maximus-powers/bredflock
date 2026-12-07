// The sealed face: flock(options) and flock.from(saved, options). It checks every option and settles the vocabulary, then
// hands the population to life.js, which holds the laws. A saved population is restored only under the laws, constants,
// test build, vocabulary, purse and rich it lived under (axioms.md: one history, one algorithm). The test builds are the
// only change to a law that can be made, and each is recorded.

import { SENSES, ACTS, fail } from "./strand.js"
import { life, LAWS } from "./life.js"

const OPTIONS = ["senses", "acts", "flow", "purse", "rich", "appeal", "meet", "birth", "tariff", "reward", "ttl", "test", "seed"]
const fn = (x, what) => (x === undefined || typeof x === "function" ? x : fail(`${what} must be a function`))
const finite = (x, what) => (Number.isFinite(x) ? x : fail(`${what} must be a finite number, not ${x}`))
const list = (x, what) => (Array.isArray(x) ? x : fail(`${what} must be a list`))

function settle(op, restoring) {
  if (op === null || typeof op !== "object") fail("options must be an object")
  for (const k in op) if (!OPTIONS.includes(k)) fail(`unknown option "${k}"`)

  const given = op.senses ?? []
  const host = Array.isArray(given) ? given.map(n => [n, 0, 1]) : Object.entries(given).map(([n, range]) => [n, range?.[0], range?.[1]])
  for (const [n, lo, hi] of host) if (!(Number.isFinite(lo) && Number.isFinite(hi) && lo < hi)) fail(`sense "${n}" needs a range [lo, hi] with lo < hi`)
  const unlike = op.appeal === undefined || op.appeal === "unlike"           // the default appeal, given or named
  const senses = [...SENSES, ...(unlike ? ["unlike"] : []), ...host.map(s => s[0])]

  if (op.acts === null || typeof op.acts !== "object" || Array.isArray(op.acts)) fail("acts must be an object of act declarations")
  const declared = Object.entries(op.acts).map(([name, t]) => {
    const { base, span, min = -Infinity, max = Infinity, slip = 3 } = t ?? {}
    finite(base, `act "${name}": base`), finite(span, `act "${name}": span`)
    if (!(min <= max) || !(slip >= 0 && slip < Infinity)) fail(`act "${name}": needs min <= max and a finite slip, zero or more`)
    return { name, base, span, min, max, slip }
  })
  const acts = [...ACTS, ...declared]
  for (const names of [senses, acts.map(t => t.name)]) if (new Set(names).size < names.length) fail("a sense or an act is named twice, or takes a built-in name")

  const V = {
    senses, acts,
    sense: new Map(senses.map((n, i) => [n, i])),
    act: new Map(acts.map((t, i) => [t.name, i])),
    ranges: new Map(host.map(([n, lo, hi]) => [n, [senses.indexOf(n), lo, hi]])),
    unlike,
  }
  V.appeal = V.sense.get(op.appeal ?? "unlike") ?? fail(`the appeal "${op.appeal}" is not a sense`)

  const t = op.tariff ?? {}, w = op.reward ?? {}
  const act = fn(t.act, "tariff.act") ?? (c => 1 + c.genes.length / 512)
  const h = {
    meet: fn(op.meet, "meet"), birth: fn(op.birth, "birth"),
    act, child: fn(t.child, "tariff.child") ?? (({ child }) => 3 * act(child)),
    weight: fn(w.weight, "reward.weight"), total: fn(w.total, "reward.total"),
  }

  const [test, built] = testBuild(op.test, V)
  const purse = op.purse ?? Infinity, rich = op.rich ?? 3
  const nicheFlow = op.flow !== null && typeof op.flow === "object" && !Array.isArray(op.flow)
  let flowMap = null, defaultFlow = 0
  if (nicheFlow) {
    flowMap = new Map()
    for (const [k, v] of Object.entries(op.flow)) {
      if (!(Number.isFinite(v) && v >= 0)) fail(`flow["${k}"] must be a finite number, zero or more, not ${v}`)
      if (k === "default") defaultFlow = v
      else flowMap.set(k, v)
    }
  } else if (!restoring && !(Number.isFinite(op.flow) && op.flow >= 0)) {
    fail("flow must be a finite number, zero or more, or an object of per-place flows")
  }
  const o = {
    flow: nicheFlow ? defaultFlow : op.flow,
    nicheFlow,
    flowMap,
    purse,
    rich,
    ttl: op.ttl,
    seed: op.seed ?? 0,
    test,
    // rich and nicheFlow are recorded because they shape what evolved genes experience; the purse is set once
    record: { laws: LAWS, senses: host, acts: declared, appeal: op.appeal ?? "unlike", nicheFlow, purse, rich, test: built },
  }
  if (!(o.purse >= 0)) fail("purse must be a number, zero or more")
  if (!(o.rich > 0 && o.rich < Infinity)) fail("rich must be a finite number above zero")
  if (o.ttl !== undefined && !(typeof o.ttl === "number" && o.ttl > 0)) fail("ttl must be a number above zero, or Infinity")
  if (!Number.isSafeInteger(o.seed)) fail("seed must be a whole number")
  return [V, h, o]
}

// The five test builds of axioms.md, one at a time: what the laws use, and what the record says.
function testBuild(test, V) {
  if (test === undefined) return [{}, undefined]
  const keys = Object.keys(test ?? {})
  if (keys.length !== 1) fail("a test build is one of { fresh }, { inert }, { fixed }, { still }, { anyone }")
  const [k] = keys, x = test[k], act = n => V.act.get(n) ?? fail(`unknown act "${n}"`)
  if (k === "fresh") {
    if (x !== true && typeof x !== "function") fail("test.fresh must be true or a function returning genes")
    return [{ fresh: x }, { fresh: x === true ? true : "host" }]
  }
  if (k === "inert") {
    const pair = ([s, a]) => (V.sense.get(s) ?? fail(`unknown sense "${s}"`)) * V.acts.length + act(a)
    return [{ inert: new Set(list(x, "test.inert").map(pair)) }, { inert: x.map(p => [...p]) }]
  }
  if (k === "fixed") {
    if (x === null || typeof x !== "object") fail("test.fixed must be an object of act values")
    return [{ fixed: new Map(Object.entries(x).map(([a, v]) => [act(a), finite(v, `test.fixed.${a}`)])) }, { fixed: { ...x } }]
  }
  if (k === "still") return [{ still: new Set(list(x, "test.still").map(act)) }, { still: [...x] }]
  if (k === "anyone") return x === true ? [{ anyone: true }, { anyone: true }] : fail("test.anyone must be true")
  fail(`unknown test build "${k}"`)
}

export function flock(options) {
  return life(...settle(options))
}

flock.from = (saved, options) => {
  const [V, h, o] = settle(options, true)
  if (saved === null || typeof saved !== "object" || !Array.isArray(saved.cells)) fail("not a saved population")
  if (JSON.stringify(saved.record) !== JSON.stringify(o.record)) fail("this population lived under other laws, another test build, another vocabulary, purse or rich")
  return life(V, h, o, saved)
}
