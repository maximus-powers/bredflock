// Genes. Law 7: a gene is one sentence, "when I sense this, do that, more or less", and a strand is read in order,
// consecutive "if" genes forming thresholded AND-clauses and an "if" after an action opening a new clause. Law 8: variation
// is blind, one crossing, a gene now and then doubled, dropped or changed in kind, and a slip in every gene.
//
// A gene is [sense, act, w]: indices into the population's vocabulary and a strength, a whole number from -127 to 127.
// The built-in senses and acts lead the vocabulary in the order below; the host's follow.

export const MOST = 64, KIND = 0.015, UNEVEN = 0.08

export const SENSES = ["always", "age", "rich", "kin", "markAlike"]          // then "unlike", when the host names no appeal of its own
export const ACTS = [
  { name: "choosy", base: 1, span: 2, min: 0, max: 6, slip: 3 },
  { name: "mut", base: 0, span: 2, min: -2, max: 2, slip: 3 },
  { name: "if", base: 0, span: 0, min: 0, max: 0, slip: 5 },
  { name: "mark", base: 0.5, span: 0.5, min: 0, max: 1, slip: 3 },
]
export const ALWAYS = 0, CHOOSY = 0, MUT = 1, IF = 2, MARK = 3

// Every refusal of interface.md. It is here, not at the face, because this module is the root of the imports
// (index.js, then life.js, then this) and strand.js refuses sown genes itself; at the face it would make a cycle.
export const fail = why => { throw new Error("bredflock: " + why) }
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))

// The acts of a strand against the senses `on` (one value in 0..1 for each sense), or at rest when `on` is null: at rest
// only `always` reads 1. Consecutive "if" genes compose by AND (multiplying the gate); an "if" following any non-"if" gene
// opens a new clause (replacing the gate). For non-`always` senses, positive strength gates `x >= 1 - |w|/127` and negative
// strength gates `x <= |w|/127`, with 0 gating closed (continuous at 0 so newly mutated gates start narrow and safe).
export function read(genes, on, V, test) {
  const sum = V.acts.map(() => 0)
  let gate = 1, inIf = false
  for (const [s, a, w] of genes) {
    if (test.inert && !test.inert.has(s * V.acts.length + a)) continue
    const x = on ? on[s] : s === ALWAYS ? 1 : 0, m = Math.abs(w) / 127
    if (a === IF) {
      let pass
      if (s === ALWAYS) pass = w >= 0 ? 1 : 1 - m
      else if (w === 0) pass = 0
      else if (w > 0) pass = x >= 1 - m ? 1 : 0
      else pass = x <= m ? 1 : 0
      gate = inIf ? gate * pass : pass
      inIf = true
    } else {
      sum[a] += gate * (w / 127) * x
      inIf = false
    }
  }
  return V.acts.map((t, a) => test.fixed?.has(a) ? test.fixed.get(a) : clamp(t.base + t.span * sum[a], t.min, t.max))
}

// One crossing of x and y, blind. `loud` is 2 to the mean of the parents' mut. `still` holds the acts that do not slip.
// Returns the child's genes and, for each, which parent (0 for x, 1 for y) and which position it was copied from.
export function cross(x, y, loud, V, r, still) {
  const first = r.next() < 0.5, [P, Q] = first ? [x, y] : [y, x]
  const u = r.next()
  const cutP = Math.floor(u * (P.length + 1))
  let cutQ = Math.floor(u * (Q.length + 1))
  if (r.next() < UNEVEN) cutQ = clamp(cutQ + (r.next() < 0.5 ? -1 : 1), 0, Q.length)   // a gene twice, or one fewer
  const genes = [], from = []
  const take = (S, i, parent) => {
    if (genes.length >= MOST) return
    let [s, a, w] = S[i]
    let changed = false
    if (r.next() < KIND) {
      const s0 = s, a0 = a
      if (r.next() < 0.5) s = Math.floor(r.next() * V.senses.length)
      else a = Math.floor(r.next() * V.acts.length)
      changed = s !== s0 || a !== a0
      if (changed && !still?.has(a)) w = Math.floor(r.next() * 255) - 127
    }
    if (!changed && !still?.has(a)) w = clamp(r.near(w + V.acts[a].slip * loud * r.gauss()), -127, 127)
    genes.push([s, a, w])
    from.push({ from: parent, at: i, changed })
  }
  for (let i = 0; i < cutP; i++) take(P, i, first ? 0 : 1)
  for (let i = cutQ; i < Q.length; i++) take(Q, i, first ? 1 : 0)
  return { genes, from }
}

// How alike two strands are: for each pair of a sense and an act, the sum of each strand's strengths for that pair;
// one less the summed differences over the summed sizes; 1 if both are empty.
const pairs = g => g.reduce((m, [s, a, w]) => m.set(s + ":" + a, (m.get(s + ":" + a) ?? 0) + w), new Map())
export function kin(x, y) {
  const X = pairs(x), Y = pairs(y)
  let diff = 0, size = 0
  for (const k of new Set([...X.keys(), ...Y.keys()])) {
    const u = X.get(k) ?? 0, v = Y.get(k) ?? 0
    diff += Math.abs(u - v)
    size += Math.abs(u) + Math.abs(v)
  }
  return size ? 1 - diff / size : 1
}

// Sown genes, given as [sense, act, strength in -1..1]: times 127, rounded by chance, and kept exactly when already a whole
// number of 127ths, so that sowing a view's genes reproduces its strand.
export function sown(list, V, r) {
  if (!Array.isArray(list) || list.length > MOST) fail(`genes must be a list of at most ${MOST} [sense, act, strength]`)
  return list.map(g => {
    const s = V.sense.get(g?.[0]), a = V.act.get(g?.[1]), x = g?.[2] * 127, k = Math.round(x)
    if (s === undefined || a === undefined) fail(`unknown gene [${g}]`)
    if (typeof g[2] !== "number" || !(Math.abs(x) <= 127)) fail(`a gene's strength must be a number in -1..1, not ${g[2]}`)
    return [s, a, Math.abs(x - k) < 1e-9 ? k : r.near(x)]
  })
}

// A hash of a strand, for the "act" event.
export const hash = genes =>
  genes.reduce((h, g) => g.reduce((h, n) => Math.imul(h ^ (n & 255), 16777619), h), 2166136261) >>> 0
