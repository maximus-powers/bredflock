// Genes. Law 7: a gene is one sentence, "when I sense this, do that, more or less", and a strand is read in order,
// consecutive "if" genes forming thresholded AND-clauses and an "if" after an action opening a new clause. Law 8: variation
// is blind, one crossing, a gene now and then doubled, dropped or changed in kind, and a slip in every gene.
//
// A gene is [sense, act, w]: indices into the population's vocabulary and a strength, a whole number from -127 to 127.
// The built-in senses and acts lead the vocabulary in the order below; the host's follow.

export const MOST = 64, KIND = 0.025, UNEVEN = 0.16, RAMP = 0.06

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
export const fail = why => { throw new Error("evolutionary-flock: " + why) }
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
      else if (w > 0) pass = clamp((x - (1 - m) + RAMP * m) / RAMP, 0, 1)
      else pass = clamp((m * (1 + RAMP) - x) / RAMP, 0, 1)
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
// Inter-clause recombination hotspots: cut points lie between transcriptional clauses (never slicing between an IF
// promoter and the action gene it governs). On strands without IF genes, every position 0..n is a cut point.
function clauseCuts(S) {
  const out = [0]
  for (let i = 1; i <= S.length; i++) {
    if (S[i - 1][1] !== IF || i === S.length) out.push(i)
  }
  return out
}

// One crossing of x and y, blind, aligned at homologous inter-clause boundaries so coadapted [if..., act] modules segregate
// intact with exact 50% Mendelian transmission while unequal crossover buds new 1D/2D clauses or prunes unneeded clauses.
export function cross(x, y, loud, V, r, still) {
  const first = r.next() < 0.5, [P, Q] = first ? [x, y] : [y, x]
  const pParent = first ? 0 : 1, qParent = first ? 1 : 0
  const cutsP = clauseCuts(P), cutsQ = clauseCuts(Q)
  const m = cutsP.length - 1, k = cutsQ.length - 1, L = Math.max(m, k)
  const c = Math.floor(r.next() * (L + 1))
  const cutP = cutsP[Math.min(c, m)]
  const baseIdxQ = Math.min(c, k)
  const baseCutQ = cutsQ[baseIdxQ]

  const hostStart = ACTS.length
  const nHostActs = V.acts.length - hostStart
  const hostSenseStart = SENSES.length + (V.sense.has("unlike") ? 1 : 0)
  const nHostSenses = V.senses.length - hostSenseStart

  const pickTargetAct = () => {
    if (nHostActs > 0 && r.next() < 0.84) return hostStart + Math.floor(r.next() * nHostActs)
    let a = Math.floor(r.next() * (V.acts.length - 1))
    if (a >= IF) a++
    return a
  }
  const pickCondSense = forHostAct => {
    if (forHostAct && nHostSenses > 0 && r.next() < 0.86) {
      return hostSenseStart + Math.floor(r.next() * nHostSenses)
    }
    if (forHostAct) {
      const pool = 2 + nHostSenses
      const j = Math.floor(r.next() * pool)
      return j < 2 ? 1 + j : hostSenseStart + (j - 2)
    }
    return Math.floor(r.next() * V.senses.length)
  }
  const drawGateW = () => {
    const mag = 22 + Math.floor(r.next() * 87)
    return r.next() < 0.5 ? mag : -mag
  }
  const fullW = () => Math.floor(r.next() * 255) - 127
  const gentleW = (a, scale = 36) => (a === IF ? drawGateW() : clamp(r.near(r.gauss() * scale), -127, 127))
  const clauseActW = () => clamp(r.near((r.next() < 0.5 ? 1 : -1) * (36 + r.next() * 84)), -127, 127)

  let cutQ = baseCutQ, budKind = 0
  if (r.next() < UNEVEN && Q.length > 0) {
    if (r.next() < 0.5) {
      if (baseIdxQ < k) {
        const nextCut = cutsQ[baseIdxQ + 1]
        if (!(cutP === 0 && nextCut >= Q.length && Q.length === 1)) cutQ = nextCut
      }
    } else {
      const uMode = r.next()
      budKind = uMode < 0.33 ? 1 : uMode < 0.66 ? 2 : 3
    }
  }

  const genes = [], from = []
  const pushGene = (s, a, w, parent, at, changed) => {
    if (genes.length >= MOST) return
    genes.push([s, a, w])
    from.push({ from: parent, at, changed })
  }
  const pushBud = (idx, s, a, newW) => {
    const [s0, a0, w0] = Q[idx]
    if (still?.has(a)) pushGene(s, a, s === s0 && a === a0 ? w0 : gentleW(a, 32), qParent, idx, s !== s0 || a !== a0)
    else pushGene(s, a, newW, qParent, idx, true)
  }

  const copyWithSlip = (S, i, parent) => {
    if (genes.length >= MOST) return
    let [s, a, w] = S[i]
    let changed = false
    if (r.next() < KIND) {
      const s0 = s, a0 = a, uKind = r.next()
      if (uKind < 0.50) s = pickCondSense(a >= hostStart || a === IF)
      else if (uKind < 0.85) a = Math.floor(r.next() * V.acts.length)
      else {
        a = Math.floor(r.next() * V.acts.length)
        s = pickCondSense(a >= hostStart || a === IF)
      }
      changed = s !== s0 || a !== a0
      if (changed && !still?.has(a)) w = gentleW(a, 34)
    }
    if (!changed && !still?.has(a)) w = clamp(r.near(w + V.acts[a].slip * loud * r.gauss()), -127, 127)
    pushGene(s, a, w, parent, i, changed)
  }

  for (let i = 0; i < cutP; i++) copyWithSlip(P, i, pParent)

  const src0 = Math.min(Q.length - 1, Math.max(0, baseCutQ - 1))
  if (budKind === 1) {
    if (!still?.has(IF) && baseCutQ < Q.length && Q[baseCutQ][1] === IF && r.next() < 0.40) {
      pushBud(src0, pickCondSense(true), IF, drawGateW())
    } else {
      const a = Q[src0][1] === IF ? pickTargetAct() : (r.next() < 0.5 ? Q[src0][1] : pickTargetAct())
      const s = pickCondSense(a >= hostStart)
      pushBud(src0, s, a, gentleW(a, 36))
    }
  } else if (budKind === 2 && !still?.has(IF)) {
    const sCond = pickCondSense(true), aTarget = pickTargetAct()
    const sAct = r.next() < 0.80 ? ALWAYS : pickCondSense(aTarget >= hostStart)
    const src1 = Math.min(Q.length - 1, src0 + 1)
    pushBud(src0, sCond, IF, drawGateW())
    pushBud(src1, sAct, aTarget, clauseActW())
  } else if (budKind === 3 && !still?.has(IF)) {
    const s1 = pickCondSense(true)
    let s2 = pickCondSense(true)
    if (nHostSenses >= 2 && s2 === s1 && r.next() < 0.85) {
      s2 = hostSenseStart + ((s1 - hostSenseStart + 1 + Math.floor(r.next() * (nHostSenses - 1))) % nHostSenses)
    }
    const aTarget = pickTargetAct()
    const src1 = Math.min(Q.length - 1, src0 + 1), src2 = Math.min(Q.length - 1, src0 + 2)
    pushBud(src0, s1, IF, drawGateW())
    pushBud(src1, s2, IF, drawGateW())
    pushBud(src2, ALWAYS, aTarget, clauseActW())
  } else if (budKind > 0 && Q[src0][1] !== IF) {
    copyWithSlip(Q, src0, qParent)
  }

  for (let i = cutQ; i < Q.length; i++) copyWithSlip(Q, i, qParent)

  // Per-birth rare long-range pioneer dispersal (3% of births, independent of strand length so complex multi-clause strands suffer zero extra load)
  if (genes.length > 0 && r.next() < 0.03) {
    const baseIdxs = []
    for (let i = 0; i < genes.length; i++) {
      const [s, a] = genes[i]
      if (s === ALWAYS && a >= hostStart && !still?.has(a)) baseIdxs.push(i)
    }
    if (baseIdxs.length > 0) {
      const pick = baseIdxs[Math.floor(r.next() * baseIdxs.length)]
      genes[pick][2] = fullW()
      from[pick].changed = true
    }
  }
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
