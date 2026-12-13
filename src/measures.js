// evolutionary-flock/measures: the measures of docs/measures.md, a separate entry the core does not load. It reads a population only
// through documented calls (pop.on, pop.cells(), pop.view(), pop.census(), and the record in pop.toJSON()), draws only from
// a seeded source of its own, and changes nothing, so a run is the same whether or not it is measured.
//
// Each figure is a pair (measures.md, 1.1): its value in the run and the band [lo, hi] of its reference. Two sets of
// neutral shadows are kept. The run's shadows start as copies of the population when the measures are attached and live
// beside it to the end, as Bedau's shadow does: they are the reference for where the population has got to (a trait's mean
// and spread, the MODES metrics, activity). The window's shadows are made again as copies of the population at each window
// and are the reference for what happened within it (the Price terms, takeover): a selection term scales with the spread
// of the trait at the window's opening, and the run's shadows have drifted to other spreads. The rest are set against
// shuffled labels. With 19 references, a value that chance alone made falls outside its band about one window in ten.

import { source } from "./rng.js"
import { read, fail } from "./strand.js"
import { vocabulary, ledger, shadow, kindOf } from "./shadow.js"

const TRAITS = { choosy: "choosy", mark: "mark", genes: c => c.genes.length }   // measures.md, 5.6

export function measures(pop, options = {}, saved) {
  const { traits: given = {}, shadows: K = 19, seed = 0, probes: P = 16, tolerance = 0.01 } = options
  const record = pop.toJSON().record, { V, test } = vocabulary(record)
  if (!(Number.isInteger(K) && K >= 1)) fail("shadows must be a whole number above zero")
  const r = source(seed)

  // A trait is a function of a cell's strand, the part a shadow cell has: an act's name, read at rest (only `always` on),
  // or a function given { genes, acts(senses) }: the genes as views give them, and every act read from the strand with the
  // host's senses given and the built-in ones at rest.
  const rest = V.senses.map((_, i) => +(i === 0))
  const senses = given => {
    const on = [...rest]
    for (const name in given) {
      const [i, lo, hi] = V.ranges.get(name) ?? fail(`undeclared sense "${name}"`)
      on[i] = Math.min(1, Math.max(0, (given[name] - lo) / (hi - lo)))
    }
    return on
  }
  const strand = c => ({
    get genes() { return c.genes.map(([s, a, w]) => [V.senses[s], V.acts[a].name, w / 127]) },
    acts: given => Object.fromEntries(read(c.genes, senses(given), V, test).map((x, a) => [V.acts[a].name, x]).filter(([n]) => n !== "if")),
  })
  const all = { ...TRAITS, ...given }, names = Object.keys(all)
  const traits = names.map(name => {
    const t = all[name]
    if (typeof t === "string") {
      const a = V.act.get(t) ?? fail(`trait "${name}": unknown act "${t}"`)
      return c => read(c.genes, rest, V, test)[a]
    }
    if (typeof t !== "function") fail(`trait "${name}" must be an act's name or a function`)
    return c => {
      const z = t(strand(c))
      return Number.isFinite(z) ? z : fail(`trait "${name}" must give a finite number, not ${z}`)
    }
  })

  const ints = view => view.genes.map(([s, a, x]) => [V.sense.get(s) ?? fail(`unknown sense "${s}"`), V.act.get(a) ?? fail(`unknown act "${a}"`), Math.round(x * 127)])
  // a cell's strand never changes, so what is read from it is read once
  const zOf = c => (c.z ??= traits.map(t => t(c)))
  const type = c => (c.type ??= c.genes.map(g => kindOf(V, g)).join())
  const counts = () => {
    const c = pop.census()
    return { answers: c.answers, births: c.births, lost: c.lost, unanswered: c.unanswered, starved: c.starved, sowings: c.sowings, sown: c.sown }
  }

  // ---- the real ledger, the two sets of shadows, and what is kept between windows ------------------------------------
  let real, runs, wins, probes, adaptive, start
  if (saved) {
    if (JSON.stringify(saved.record) !== JSON.stringify(record)) fail("these measures were kept of a population under other laws or another vocabulary")
    if (saved.shadows !== K || saved.seed !== seed || saved.probes.length !== P || saved.tolerance !== tolerance || saved.traits.join() !== names.join())
      fail("these measures were kept with other shadows, seed, probes, tolerance or traits")
    r.set(saved.rng)
    real = ledger(V, saved.real)
    runs = saved.runs.map(g => shadow(V, test, r, g))
    wins = saved.wins.map(g => shadow(V, test, r, g))
    probes = saved.probes
    adaptive = new Set(saved.adaptive)
    start = saved.start
  } else {
    real = ledger(V)
    runs = Array.from({ length: K }, () => shadow(V, test, r))
    wins = Array.from({ length: K }, () => shadow(V, test, r))
    probes = Array.from({ length: P }, () => rest.map((x, i) => (i ? r.next() : x)))   // fixed senses for knockouts
    adaptive = new Set()
    for (const v of pop.cells()) real.add(v.id, ints(v))
    for (const g of runs) g.copy(real)
    open()
  }
  const ghosts = [...runs, ...wins]

  // Every real event is matched as it happens, so a shadow is always the size of the real population.
  const offs = [
    pop.on("sown", ({ ids }) => {
      for (const id of ids) {
        const genes = ints(pop.view(id))
        real.add(id, genes)
        for (const g of ghosts) g.sow(genes)
      }
    }),
    pop.on("birth", ({ id, parents: [a, b], genes: from }) => {
      real.bear(id, ints(pop.view(id)), real.cells.get(a), real.cells.get(b), from.map(f => ({ from: f.from === a ? 0 : 1, at: f.at })))
      for (const g of ghosts) g.breed()
    }),
    pop.on("death", ({ id }) => {
      real.remove(id)
      for (const g of ghosts) g.die()
    }),
  ]

  // A window opens: the window's shadows are copies of the population, and in every ledger each living cell descends
  // wholly from itself and carries its own genes.
  function open() {
    for (const g of wins) g.copy(real)
    for (const L of [real, ...runs, ...wins]) {
      L.cohort = new Map(L.list.map(c => [c.id, { z: zOf(c), type: type(c) }]))
      for (const c of L.list) {
        c.anc = new Map([[c.id, 1]])
        c.tags = c.genes.map(g => [c.id, kindOf(V, g)])
      }
    }
    start = counts()
  }

  // ---- what happened in a window: descent, the Price terms and takeover (measures.md, 3 and 4.3) --------------------
  // Each cell alive at the window's opening has a fitness w: the mass of the living that descends from it, a survivor
  // counting one for itself and a child one half for each parent, so that over generations within the window the masses
  // stay exact. The rest of the living descends from cells sown since. With z its trait and z' the mass-weighted mean of
  // what descends from it, w̄(z̄' − z̄) = Cov(w, z) + E(w(z' − z)) holds exactly (Frank 2012), and the window's change in
  // the mean is the selection term, the transmission term and the sown term.
  function descent(L) {
    const T = traits.length, n = L.list.length, z = L.list.map(zOf)
    const by = new Map([...L.cohort.keys()].map(id => [id, { w: 0, wz: Array(T).fill(0) }]))
    let sMass = 0
    const sz = Array(T).fill(0), origin = new Map()
    L.list.forEach((c, j) => {
      for (const [k, f] of c.anc) {
        const d = by.get(k)
        if (d) {
          d.w += f
          for (let t = 0; t < T; t++) d.wz[t] += f * z[j][t]
        } else {
          sMass += f
          for (let t = 0; t < T; t++) sz[t] += f * z[j][t]
        }
      }
      for (const cell of new Set(c.tags.map(g => g[0]))) if (by.has(cell)) origin.set(cell, (origin.get(cell) ?? 0) + 1)
    })
    const C = [...L.cohort].map(([id, { z }]) => ({ z, ...by.get(id) })), N = C.length
    const W = C.reduce((s, d) => s + d.w, 0), wbar = W / N
    const price = traits.map((_, t) => {
      if (!W) return null
      const sum = f => C.reduce((s, d) => s + f(d), 0)
      const zbar = sum(d => d.z[t]) / N, mean = z.reduce((s, v) => s + v[t], 0) / n, desc = sum(d => d.wz[t]) / W
      return {
        change: mean - zbar,
        selection: sum(d => (d.w - wbar) * (d.z[t] - zbar)) / N / wbar,
        transmission: sum(d => d.wz[t] - d.w * d.z[t]) / N / wbar,
        sown: (sz[t] - sMass * desc) / n,
        w: wbar,
      }
    })
    // takeover: the largest share of the living that carries a gene copied from one cell alive at the window's opening
    return { price, cohort: C, takeover: n ? Math.max(0, ...origin.values()) / n : null }
  }

  // ---- where the population has got to: traits, MODES, activity (measures.md, 4.1, 4.2, 4.4) -------------------------
  // Persistence over one window: a kind of gene persists if a living copy descends, unchanged in kind, from a gene of a
  // cell alive at the window's opening; a strand type (its kinds in order) persists if a living cell of that type descends
  // from a cell of that type then.
  function state(L) {
    const n = L.list.length, z = L.list.map(zOf)
    const carriers = new Map(), types = new Map(), kept = new Map()
    for (const c of L.list) {
      const mine = new Set(), t = type(c)
      c.tags.forEach(([cell, kind], i) => L.cohort.has(cell) && kind === kindOf(V, c.genes[i]) && mine.add(kind))
      for (const k of mine) carriers.set(k, (carriers.get(k) ?? 0) + 1)
      types.set(t, (types.get(t) ?? 0) + 1)
      if (!kept.has(t) && [...c.anc.keys()].some(k => L.cohort.get(k)?.type === t)) kept.set(t, c)
    }
    const P = new Set(carriers.keys()), m = [...kept.keys()].reduce((s, t) => s + types.get(t), 0)
    const out = {
      mean: traits.map((_, t) => (n ? z.reduce((s, v) => s + v[t], 0) / n : null)),
      change: [...P].filter(k => !L.prev.has(k)).length,
      novelty: [...P].filter(k => !L.seen.has(k)).length,
      ecology: [...kept.keys()].reduce((h, t) => h - (types.get(t) / m) * Math.log2(types.get(t) / m), 0),
      complexity: Math.max(0, ...[...kept.values()].map(informative)),
      kept: P,
    }
    out.sd = out.mean.map((mean, t) => (n ? Math.sqrt(z.reduce((s, v) => s + (v[t] - mean) ** 2, 0) / n) : null))
    for (const k of P) L.seen.add(k), L.activity.set(k, (L.activity.get(k) ?? 0) + carriers.get(k))
    L.prev = P
    return out
  }

  // MODES complexity, adapted (measures.md, 4.2): the genes whose knockout moves some act by more than `tolerance` of its
  // span on some probe, in the first cell met of each persistent strand type.
  function informative(c) {
    if (c.informative !== undefined) return c.informative
    const base = probes.map(on => read(c.genes, on, V, test))
    return (c.informative = c.genes.filter((_, i) => {
      const out = c.genes.filter((_, j) => j !== i)
      return probes.some((on, p) => read(out, on, V, test).some((x, a) => V.acts[a].span > 0 && Math.abs(x - base[p][a]) > tolerance * V.acts[a].span))
    }).length)
  }

  // ---- references -----------------------------------------------------------------------------------------------------
  const band = (value, refs) => {
    const xs = refs.filter(x => x !== null && x !== undefined)
    return { value, lo: value !== null && xs.length ? Math.min(...xs) : null, hi: value !== null && xs.length ? Math.max(...xs) : null }
  }
  const shuffle = xs => {
    const ys = [...xs]
    for (let i = ys.length - 1; i > 0; i--) {
      const j = Math.floor(r.next() * (i + 1))
      ;[ys[i], ys[j]] = [ys[j], ys[i]]
    }
    return ys
  }
  const ranks = xs => {
    const order = xs.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]), out = Array(xs.length)
    for (let i = 0, j; i < order.length; i = j) {
      for (j = i; j < order.length && order[j][0] === order[i][0]; ) j++
      for (let k = i; k < j; k++) out[order[k][1]] = (i + j - 1) / 2       // ties take their mean rank
    }
    return out
  }
  const spearman = (x, y) => {
    const a = ranks(x), b = ranks(y), mid = (a.length - 1) / 2
    let ab = 0, aa = 0, bb = 0
    for (let i = 0; i < a.length; i++) (ab += (a[i] - mid) * (b[i] - mid)), (aa += (a[i] - mid) ** 2), (bb += (b[i] - mid) ** 2)
    return aa && bb ? ab / Math.sqrt(aa * bb) : null
  }
  // teams (measures.md, 3): the summed mutual information, in bits, between the presence of each two kinds of gene
  const bits = columns => {
    let sum = 0
    const n = columns[0]?.length ?? 0
    for (let u = 0; u < columns.length; u++)
      for (let v = u + 1; v < columns.length; v++) {
        const c = [0, 0, 0, 0]
        for (let i = 0; i < n; i++) c[columns[u][i] * 2 + columns[v][i]]++
        for (let q = 0; q < 4; q++) {
          const x = (c[q & 2] + c[(q & 2) + 1]) / n, y = (c[q & 1] + c[(q & 1) + 2]) / n
          if (c[q]) sum += (c[q] / n) * Math.log2(c[q] / n / (x * y))
        }
      }
    return sum
  }

  // ---- the host closes a window ---------------------------------------------------------------------------------------
  function close() {
    const now = counts(), D = descent(real), Dw = wins.map(descent), S = state(real), Sr = runs.map(state)
    const out = {
      answers: [start.answers, now.answers],
      living: real.list.length,
      births: now.births - start.births,
      deaths: { lost: now.lost - start.lost, unanswered: now.unanswered - start.unanswered, starved: now.starved - start.starved },
      sowings: now.sowings - start.sowings,
      sown: now.sown - start.sown,
      traits: {},
    }
    names.forEach((name, t) => {
      const p = D.price[t], ps = Dw.map(d => d.price[t]), w = D.cohort.map(d => d.w), z = D.cohort.map(d => d.z[t])
      const rho = w.length > 2 ? spearman(w, z) : null
      out.traits[name] = {
        mean: band(S.mean[t], Sr.map(s => s.mean[t])),
        sd: band(S.sd[t], Sr.map(s => s.sd[t])),
        change: p?.change ?? null,
        selection: band(p?.selection ?? null, ps.map(q => q?.selection)),
        transmission: band(p?.transmission ?? null, ps.map(q => q?.transmission)),
        sown: p?.sown ?? null,
        w: p?.w ?? null,
        aligned: band(rho, rho === null ? [] : Array.from({ length: K }, () => spearman(w, shuffle(z)))),
      }
    })
    out.takeover = band(D.takeover, Dw.map(d => d.takeover))
    for (const k of ["change", "novelty", "ecology", "complexity"]) out[k] = band(S[k], Sr.map(s => s[k]))

    // evolutionary activity (measures.md, 4.4): a kind of gene becomes adaptive once its cumulative activity in the run
    // exceeds its cumulative activity in every one of the run's shadows
    let fresh = 0, sum = 0
    for (const k of S.kept) {
      if (!adaptive.has(k) && real.activity.get(k) > Math.max(...runs.map(g => g.activity.get(k) ?? 0))) adaptive.add(k), fresh++
      if (adaptive.has(k)) sum += real.activity.get(k)
    }
    out.activity = { diversity: S.kept.size, new: fresh, cumulative: S.kept.size ? sum / S.kept.size : 0 }

    const kinds = [...new Set(real.list.flatMap(c => c.genes.map(g => kindOf(V, g))))]
    const columns = kinds.map(k => real.list.map(c => +c.genes.some(g => kindOf(V, g) === k))).filter(col => col.includes(0) && col.includes(1))
    out.teams = band(bits(columns), Array.from({ length: K }, () => bits(columns.map(shuffle))))

    open()
    return out
  }

  return Object.freeze({
    close,
    off: () => offs.forEach(f => f()),
    toJSON: () => ({
      record: structuredClone(record), shadows: K, seed, tolerance, traits: names, probes, rng: r.state(),
      adaptive: [...adaptive], start, real: real.toJSON(), runs: runs.map(g => g.toJSON()), wins: wins.map(g => g.toJSON()),
    }),
  })
}

measures.from = (saved, pop, options) => {
  if (saved === null || typeof saved !== "object" || !saved.real) fail("not saved measures")
  return measures(pop, options, saved)
}
