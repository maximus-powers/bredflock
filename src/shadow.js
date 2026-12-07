// The neutral shadow of measures.md, section 2, and the ledger the measures keep of a population, real or shadow. A ledger
// knows each living cell's strand and, since the window opened, what fraction of the cell descends from each cell then
// alive or sown since, and from which of those cells each of its genes was copied. The shadow is a ledger that lives by
// chance: as many deaths, drawn uniformly, and as many births, of two parents drawn uniformly from the living, made by the
// same crossing and slips as the real run (strand.js), and nothing of life.js. It reads no energy and no world.

import { SENSES, ACTS, MUT, read, cross, fail } from "./strand.js"

// The vocabulary a population lives under, settled from its saved record in the order index.js settles it from the options.
// The shadow needs every sense and act, since a gene that changes kind may become any of them.
export function vocabulary(record) {
  const senses = [...SENSES, ...(record.appeal === "unlike" ? ["unlike"] : []), ...record.senses.map(s => s[0])]
  const acts = [...ACTS, ...record.acts]
  const V = {
    senses, acts,
    sense: new Map(senses.map((n, i) => [n, i])),
    act: new Map(acts.map((t, i) => [t.name, i])),
    ranges: new Map(record.senses.map(([n, lo, hi]) => [n, [senses.indexOf(n), lo, hi]])),
  }
  const t = record.test ?? {}, test = {}
  // without heredity there is nothing for the shadow to inherit: that build is itself a partial shadow (measures.md, 2)
  if (t.fresh) fail("a population under the test build of fresh genes has no neutral shadow")
  if (t.inert) test.inert = new Set(t.inert.map(([s, a]) => V.sense.get(s) * acts.length + V.act.get(a)))
  if (t.fixed) test.fixed = new Map(Object.entries(t.fixed).map(([a, v]) => [V.act.get(a), v]))
  if (t.still) test.still = new Set(t.still.map(a => V.act.get(a)))
  return { V, test }
}

// A gene's identity as a component (measures.md, 4.1): its sense, act and sign; its strength is ignored.
export const kindOf = (V, [s, a, w]) => (s * V.acts.length + a) * 2 + (w < 0)

export function ledger(V, saved) {
  const cells = new Map(), list = []
  const L = {
    cells, list, next: 0,
    cohort: new Map(), // the cells alive when the window opened: id -> { z: trait values, type: strand type }
    seen: new Set(), prev: new Set(), activity: new Map(),
    add(id, genes, anc = new Map([[id, 1]]), tags = genes.map(g => [id, kindOf(V, g)])) {
      const c = { id, genes, anc, tags, i: list.length }
      list.push(c)
      cells.set(id, c)
      return c
    },
    remove(id) {
      const c = cells.get(id)
      if (!c) return
      cells.delete(id)
      const last = list.pop()
      if (last !== c) (list[c.i] = last), (last.i = c.i)
    },
    // a child descends half from each parent, and each gene from the parent and position it was copied from
    bear(id, genes, A, B, from) {
      const anc = new Map()
      for (const [k, f] of A.anc) anc.set(k, f / 2)
      for (const [k, f] of B.anc) anc.set(k, (anc.get(k) ?? 0) + f / 2)
      return L.add(id, genes, anc, from.map(f => (f.from === 0 ? A : B).tags[f.at]))
    },
    toJSON: () => ({
      next: L.next,
      cells: list.map(c => [c.id, c.genes, c.tags, [...c.anc]]),
      cohort: [...L.cohort].map(([id, { z, type }]) => [id, z, type]),
      seen: [...L.seen], prev: [...L.prev], activity: [...L.activity],
    }),
  }
  if (saved) {
    L.next = saved.next
    for (const [id, genes, tags, anc] of saved.cells) L.add(id, genes, new Map(anc), tags)
    L.cohort = new Map(saved.cohort.map(([id, z, type]) => [id, { z, type }]))
    L.seen = new Set(saved.seen)
    L.prev = new Set(saved.prev)
    L.activity = new Map(saved.activity)
  }
  return L
}

// The shadow: a ledger, and the three things chance does to it in place of the world. A shadow can also be made again as
// a copy of the real population, which is how the measures give each window a shadow that starts where the run starts.
export function shadow(V, test, r, saved) {
  const L = ledger(V, saved), mut = c => (c.mut ??= read(c.genes, null, V, test)[MUT])
  L.sow = genes => L.add(L.next++, genes.map(g => [...g]))
  L.die = () => {
    if (L.list.length) L.remove(L.list[Math.floor(r.next() * L.list.length)].id)
  }
  // The real birth's loudness is read at the meeting's senses, which the shadow does not have; it reads the parents at
  // rest, where only `always` is on.
  L.breed = () => {
    const n = L.list.length
    if (n < 2) return
    const i = Math.floor(r.next() * n)
    let j = Math.floor(r.next() * (n - 1))
    if (j >= i) j++
    const A = L.list[i], B = L.list[j]
    const { genes, from } = cross(A.genes, B.genes, 2 ** ((mut(A) + mut(B)) / 2), V, r, test.still)
    L.bear(L.next++, genes, A, B, from)
  }
  // a copy keeps what has been read from each strand, since a strand never changes
  L.copy = R => {
    for (const c of [...L.list]) L.remove(c.id)
    for (const { genes, ...read } of R.list) Object.assign(L.sow(genes), { z: read.z, type: read.type, informative: read.informative })
  }
  return L
}
