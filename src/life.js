// The population and the laws it lives by (axioms.md): 1, a cell dies only when the world takes it (lost, unanswered,
// starved); 2, energy enters only as a flow, shared by weight at a cell's own answer; 3, every act is paid for at the
// answer before it; 4, the answering cell meets the cell held in its place; 5, both agree, each with chance appeal ^ choosy;
// 6, both parents pay; 8, the child's genes are made blind; 9, nothing ranks; 10, only the host sows, and it is counted.
// Laws 7 and 8 are read and made in strand.js.

import { source } from "./rng.js"
import { ACTS, MOST, KIND, UNEVEN, RAMP, ALWAYS, CHOOSY, MUT, MARK, read, cross, kin, sown, hash, fail } from "./strand.js"

const AGE = 64, TTL = 10, HOST = ACTS.length, PARLOR = 20
const ONE = Symbol("the one place")

// What a saved population records and a restore compares: change any law, constant or default and this must change.
export const LAWS = { laws: 4, genes: MOST, kind: KIND, uneven: UNEVEN, ramp: RAMP, parlor: PARLOR, acts: ACTS, age: AGE, ttl: TTL }

const amount = (x, what) => (Number.isFinite(x) && x >= 0 ? x : fail(`${what} must be a finite number, zero or more, not ${x}`))

function median(xs) {
  xs.sort((p, q) => p - q)
  return (xs[(xs.length - 1) >> 1] + xs[xs.length >> 1]) / 2
}
function weightedMedian(vals, weights) {
  const pairs = vals.map((v, i) => [v, weights[i]]).sort((a, b) => a[0] - b[0])
  const total = weights.reduce((a, b) => a + b, 0)
  if (!(total > 0)) return median([...vals])
  const half = total / 2, eps = 1e-12 * total
  let acc = 0
  for (let i = 0; i < pairs.length; i++) {
    acc += pairs[i][1]
    if (acc > half + eps) return pairs[i][0]
    if (acc >= half - eps) return i + 1 < pairs.length ? (pairs[i][0] + pairs[i + 1][0]) / 2 : pairs[i][0]
  }
  return pairs.at(-1)[0]
}

export function life(V, h, o, saved) {
  const r = source(o.seed), cells = new Map(), free = new Set(), places = new Map(), listeners = new Map(), pending = []
  const flowMap = o.nicheFlow ? new Map(o.flowMap) : null
  const nicheMembers = o.nicheFlow ? new Map() : null
  let clock = 0, next = 0, flow = o.flow, busy = false, lastPosClock = 0
  const placeKey = p => (p === ONE ? ONE : String(p))
  const flowFor = p => (!o.nicheFlow ? flow : flowMap.has(placeKey(p)) ? flowMap.get(placeKey(p)) : flow)
  const leaveNiche = c => {
    if (!nicheMembers || c.niche === undefined) return
    const s = nicheMembers.get(c.niche)
    if (s) { s.delete(c); if (!s.size) nicheMembers.delete(c.niche) }
  }
  const moveNiche = (c, nextNiche) => {
    if (!nicheMembers || c.niche === nextNiche) return
    leaveNiche(c)
    c.niche = nextNiche
    if (nextNiche !== undefined) {
      let s = nicheMembers.get(nextNiche)
      if (!s) nicheMembers.set(nextNiche, (s = new Set()))
      s.add(c)
    }
  }
  const leaveParlor = c => {
    if (c.place === undefined) return
    const list = places.get(c.place)
    if (list) {
      const idx = list.indexOf(c)
      if (idx >= 0) list.splice(idx, 1)
      if (!list.length) places.delete(c.place)
    }
    c.place = undefined
  }
  const enterParlor = (c, place) => {
    leaveParlor(c)
    let list = places.get(place)
    if (!list) places.set(place, (list = []))
    list.unshift(c)
    if (list.length > PARLOR) {
      // Evict lowest-energy older occupant so well-fed niche pioneers remain available in the lek
      let minIdx = list.length - 1, minE = list[minIdx].energy
      for (let i = 1; i < list.length - 1; i++) {
        if (list[i].energy < minE) { minE = list[i].energy; minIdx = i }
      }
      const [evicted] = list.splice(minIdx, 1)
      if (evicted && evicted.place === place) evicted.place = undefined
    }
    c.place = place
  }
  const nHostActs = V.acts.length - HOST
  const hostSenseStart = 5 + (V.unlike ? 1 : 0)
  const nHostSenses = V.senses.length - hostSenseStart
  const phenoProbes = (() => {
    if (nHostSenses === 0) return [null]
    const mk = fn => V.senses.map((_, i) => (i === ALWAYS ? 1 : i < hostSenseStart ? 0 : fn(i - hostSenseStart)))
    return nHostSenses === 1
      ? [mk(() => 0.2), mk(() => 0.8)]
      : [mk(() => 0.2), mk(j => (j % 2 === 0 ? 0.8 : 0.2)), mk(j => (j % 2 === 0 ? 0.2 : 0.8)), mk(() => 0.8)]
  })()
  const policyPheno = genes => {
    if (!nHostActs) return null
    const out = new Float64Array(phenoProbes.length * nHostActs)
    let k = 0
    for (let p = 0; p < phenoProbes.length; p++) {
      const vals = read(genes, phenoProbes[p], V, o.test)
      for (let a = HOST; a < V.acts.length; a++) {
        const t = V.acts[a], sp = Math.max(1e-9, t.span)
        out[k++] = Math.min(1, Math.max(0, (vals[a] - t.base) / (2 * sp) + 0.5))
      }
    }
    return out
  }
  const actSim = (a, b) => {
    if (!a.pheno || !b.pheno) return 1
    let sumQ = 0, k = 0
    const Q = phenoProbes.length
    for (let p = 0; p < Q; p++) {
      let maxA = 0
      for (let j = 0; j < nHostActs; j++, k++) {
        const d = Math.abs(a.pheno[k] - b.pheno[k])
        if (d > maxA) maxA = d
      }
      sumQ += maxA
    }
    return 1 - sumQ / Q
  }
  const phenoCompat = (a, b) => {
    const mSim = 1 - Math.abs(a.mark - b.mark)
    if (!a.pheno || !b.pheno) return mSim
    return 0.15 * mSim + 0.85 * actSim(a, b)
  }
  let counts = {
    births: 0, refused: 0, poor: 0, lost: 0, unanswered: 0, starved: 0, overPurse: 0, sowings: 0, sown: 0,
    sownEnergy: 0, copies: 0, income: 0, shares: 0, flows: 0, meetings: 0, appealZero: 0, appealOne: 0, clamped: 0,
  }

  // ---- events: delivered after the call that made them has finished, and a listener that throws stops nothing --------
  const emit = (name, data) => pending.push([name, o.record.test ? { ...data, test: o.record.test } : data])
  function flush() {
    while (pending.length) {
      const [name, data] = pending.shift()
      for (const fn of [...(listeners.get(name) ?? [])]) {
        try {
          fn(data)
        } catch {}
      }
    }
  }

  // Every call that changes the population runs here. A hook that throws, or returns a value refused, leaves the
  // population as it was before the call: the clock, the counts, the random state and every cell touched are put back,
  // and only this call's events are dropped. A listener's call runs while the events of the call before it are still
  // being delivered, and those are not this call's to drop.
  function atomic(fn) {
    if (busy) fail("a hook may not change the population")
    const mark = pending.length, was = { rng: r.state(), clock, next, lastPosClock, counts: { ...counts } }, copies = new Map()
    const touch = c => {
      if (!copies.has(c)) copies.set(c, { ...c })
      return c
    }
    let out
    busy = true
    try {
      out = fn(touch)
    } catch (e) {
      r.set(was.rng)
      clock = was.clock
      next = was.next
      lastPosClock = was.lastPosClock
      counts = was.counts
      pending.length = mark
      for (const [c, k] of copies) {
        if (nicheMembers && c.niche !== k.niche) moveNiche(c, k.niche)
        Object.assign(c, k)
      }
      throw e
    } finally {
      busy = false
    }
    flush()
    return out
  }

  // ---- what a cell senses: the built-in senses, then the host's, scaled to 0..1 and clamped ----------------------------
  function sensing(c, given, other) {
    const on = V.senses.map(() => 0)
    let clamped = 0
    on[ALWAYS] = 1
    on[1] = c.answers / (c.answers + AGE)
    on[2] = c.energy / (c.energy + o.rich)
    if (other) {
      on[3] = kin(c.genes, other.genes)
      on[4] = 1 - Math.abs(c.mark - other.mark)
      // default appeal: refuses exact self-copies (0 at kin === 1) and otherwise enables expressed-phenotype assortative compatibility
      if (V.unlike) on[5] = on[3] < 1 ? phenoCompat(c, other) : 0
    }
    if (given != null && typeof given !== "object") fail("senses must be an object of values")
    for (const name in given) {
      const [i, lo, hi] = V.ranges.get(name) ?? fail(`undeclared sense "${name}"`), x = given[name]
      if (!Number.isFinite(x)) fail(`sense "${name}" must be a finite number, not ${x}`)
      const y = (x - lo) / (hi - lo)
      if (y < 0 || y > 1) clamped++
      on[i] = Math.min(1, Math.max(0, y))
    }
    return { on, clamped }
  }
  const acts = (c, on) => read(c.genes, on, V, o.test)
  const named = (values, from) => Object.fromEntries(V.acts.slice(from).map((t, i) => [t.name, values[from + i]]))

  // ---- read-only views. `acts` is a function of senses, or the values read at a meeting, or absent for a child -------
  function view(c, read) {
    const v = {
      get id() { return c.id },
      get answers() { return c.answers },
      get energy() { return c.energy },
      get weight() { return c.weight },
      get parents() { return c.parents && [...c.parents] },
      get born() { return c.born },
      get genes() { return c.genes.map(([s, a, w]) => [V.senses[s], V.acts[a].name, w / 127]) },
      get mark() { return c.mark },
      get payload() { return c.payload },
    }
    if (read === undefined) v.acts = senses => named(acts(c, senses === undefined ? null : sensing(c, senses).on), HOST)
    else if (read) {
      const { if: _, ...all } = named(read, 0)
      v.acts = Object.freeze(all)
    }
    return Object.freeze(v)
  }

  // law 3: the price of a cell's next act
  const fare = c => amount(h.act(view(c)), "an act's price")

  // law 1: the world takes a cell. It leaves its place, and the last death is the extinction.
  function die(c, cause, extra) {
    cells.delete(c.id)
    free.delete(c.id)
    leaveNiche(c)
    leaveParlor(c)
    c.flight = null
    counts[cause]++
    emit("death", { id: c.id, cause, answers: c.answers, ...extra })
    if (!cells.size) emit("extinct", { answers: clock })
  }

  // law 1: an act whose answer has not come within its time-to-live, counted in answers
  function expire() {
    for (const c of cells.values()) if (c.flight && c.flight.deadline <= clock) die(c, "unanswered")
  }

  // the default sowing: full-span exploration across declared host acts, then choosy and mark
  function sowing() {
    const genes = []
    for (let a = HOST; a < V.acts.length; a++) genes.push([ALWAYS, a, r.near((2 * r.next() - 1) * 127)])
    genes.push([ALWAYS, CHOOSY, r.near((r.next() - 0.5) * 127)])
    genes.push([ALWAYS, MARK, r.near((2 * r.next() - 1) * 127)])
    return genes
  }
  const born = (genes, parents) => {
    const restAll = read(genes, null, V, o.test)
    return { id: next++, genes, strand: hash(genes), rest: restAll, energy: 0, answers: 0, weight: 1, weighed: false, crowd: 1, lastFare: 1 + genes.length / 512, mark: restAll[MARK], pheno: policyPheno(genes), parents, born: clock, payload: undefined, flight: null, place: undefined, niche: undefined }
  }

  // ---- the answer "came home": the five steps, in the origin's order -------------------------------------------------
  function home(c, reward, place, touch) {
    touch(c)
    if (reward !== undefined) amount(reward, "a reward")

    // 1. the clock and the cell's age move one answer
    clock++
    c.answers++

    // 2. it is paid: lifetime metabolic EMA assimilation + cooperative Hill uptake (beta = 2 when using endogenous pool)
    const nk = placeKey(place)
    if (o.nicheFlow) moveNiche(c, nk)
    let w
    if (h.weight) {
      w = c.weight = amount(h.weight(view(c)), "a weight")
    } else if (reward !== undefined) {
      c.weight = c.weighed ? 0.70 * c.weight + 0.30 * reward : reward
      c.weighed = true
      if (reward > 0) lastPosClock = clock
      // Strict w = 0 on zero-reward trials during normal competition; circulate residual metabolic weight only during total population blackout
      w = reward === 0 && clock - lastPosClock <= cells.size ? 0 : c.weight
    } else {
      w = c.weight
    }
    let total = 0, share = 0
    if (h.total) {
      total = amount(h.total(place === ONE ? undefined : place), "a total")
      share = w > 0 && total > 0 ? Math.min(1, w / total) : 0
    } else {
      const pool = o.nicheFlow ? [...(nicheMembers.get(nk) ?? [c])] : [...cells.values()]
      const useHill = !h.weight
      if (useHill && c.weighed && nHostActs > 0 && pool.length > 1) {
        let crowdSum = 0
        for (const x of pool) {
          const s = x === c ? 1 : actSim(c, x)
          crowdSum += 0.30 + 0.70 * s * s
        }
        c.crowd = crowdSum / pool.length
      }
      if (useHill) {
        const myAff = c.weighed ? (w * w) / Math.sqrt(c.crowd) : 1
        let weighedSum = 0, weighedN = 0, unweighedN = 0
        for (const x of pool) {
          if (x === c) {
            if (c.weighed) { weighedSum += myAff; weighedN++ }
            else unweighedN++
          } else if (x.weighed) {
            weighedSum += (x.weight * x.weight) / Math.sqrt(x.crowd)
            weighedN++
          } else {
            unweighedN++
          }
        }
        if (weighedN > 0) {
          const meanAff = weighedSum / weighedN
          const effMy = c.weighed ? myAff : meanAff
          total = weighedSum + unweighedN * meanAff
          share = effMy > 0 && total > 0 ? Math.min(1, effMy / total) : 0
        } else {
          total = pool.length
          share = total > 0 ? 1 / total : 0
        }
      } else {
        for (const x of pool) {
          total += x === c ? w : amount(h.weight(view(x)), "a weight")
        }
        share = w > 0 && total > 0 ? Math.min(1, w / total) : 0
      }
    }
    counts.shares += share
    const activeFlow = flowFor(place)
    if (c.energy < o.purse) {
      const e = Math.min(o.purse, c.energy + activeFlow * share)
      counts.income += e - c.energy
      c.energy = e
    }

    // 3. local lek encounter in its place parlor (law 4), pairing once per answer (law 5)
    let b = undefined
    if (o.test.anyone) {
      b = anyone(c)
    } else {
      const list = (places.get(place) ?? []).filter(x => x !== c && cells.has(x.id))
      if (list.length === 1) {
        b = list[0]
      } else if (list.length > 1) {
        // Energetically ready neighbors display in the lek; under default assortative appeal, approach phenotypically closest non-copy neighbor
        const ready = list.filter(x => x.energy >= 1.5 * x.lastFare)
        const pool = ready.length ? ready : list
        if (V.unlike) {
          let bestScore = -1
          for (const x of pool) {
            const pc = phenoCompat(c, x)
            if (pc <= bestScore) continue
            const isClone = c.strand === x.strand && kin(c.genes, x.genes) >= 1
            const sc = isClone ? -0.5 : pc
            if (sc > bestScore) { bestScore = sc; b = x }
          }
          if (!b) b = pool[0]
        } else {
          b = pool[0]
        }
      }
    }
    const out = { met: null, child: null, starved: false }
    let child = null
    if (b && b !== c) {
      touch(b)
      out.met = b.id
      counts.meetings++
      const told = h.meet ? h.meet(view(c), view(b)) : []
      if (!Array.isArray(told)) fail("meet must return [sensesOfA, sensesOfB]")
      const ea = sensing(c, told[0], b), eb = sensing(b, told[1], c), ta = acts(c, ea.on), tb = acts(b, eb.on)
      const pa = ea.on[V.appeal], pb = eb.on[V.appeal]
      counts.clamped += ea.clamped + eb.clamped
      counts.appealZero += (pa === 0) + (pb === 0)
      counts.appealOne += (pa === 1) + (pb === 1)
      const ya = pa > 0 && r.next() < pa ** ta[CHOOSY], yb = pb > 0 && r.next() < pb ** tb[CHOOSY]
      emit("meet", { a: c.id, b: b.id, place: place === ONE ? undefined : place, appeal: [pa, pb], agreed: ya ? (yb ? "both" : "a") : yb ? "b" : "neither" })
      if (ya && yb) child = breed(c, b, ta, tb)
      else counts.refused++
      out.child = child?.id ?? null
    }

    // 4. it pays for its next act, on its energy after any part it paid, or dies (laws 1 and 3)
    const f = fare(c)
    c.lastFare = f
    out.starved = c.energy < f
    if (!out.starved) c.energy -= f

    // what follows cannot fail: the cells take their places
    if (child) {
      cells.set(child.id, child)
      free.add(child.id)
    }
    c.flight = null
    if (out.starved) {
      counts.overPurse += f > o.purse
      die(c, "starved", { price: f, energy: c.energy })     // a cell that dies at its answer does not take the place
    } else {
      // 5. it enters the front of its place's parlor, and leaves any place it was held in before
      enterParlor(c, place)
      free.add(c.id)
    }
    expire()
    return out
  }

  // the test build anyone, in place of law 4: a living cell other than the answering one, drawn uniformly, places aside
  function anyone(c) {
    if (cells.size < 2) return undefined
    let k = Math.floor(r.next() * (cells.size - 1))
    for (const x of cells.values()) if (x !== c && k-- === 0) return x
  }

  // law 6 and law 8: the child's genes, its payload, its price; both pay or there is no child
  function breed(a, b, ta, tb) {
    let genes, from
    if (o.test.fresh) genes = o.test.fresh === true ? sowing() : sown(o.test.fresh(), V, r)
    else ({ genes, from } = cross(a.genes, b.genes, 2 ** ((ta[MUT] + tb[MUT]) / 2), V, r, o.test.still))
    const child = born(genes, [a.id, b.id]), A = view(a, ta), B = view(b, tb), K = view(child, null)
    if (h.birth) child.payload = h.birth({ a: A, b: B, child: K })

    // each part is read from the host's value once, and only these copies are checked and paid
    const price = h.child({ a: A, b: B, child: K })
    let pa = NaN, pb = NaN
    if (typeof price === "number") {
      pa = price / 2
      pb = price / 2
    } else if (Array.isArray(price) && price.length === 2) {
      pa = price[0]
      pb = price[1]
    }
    for (const p of [pa, pb]) if (!(typeof p === "number" && p >= 0)) fail(`a child's price must be [a's part, b's part], each zero or more, not [${pa}, ${pb}]`)

    const fa = fare(a)
    if (pa === Infinity || pb === Infinity || a.energy < pa + fa || b.energy < pb) {
      counts.poor++
      emit("poor", { a: a.id, b: b.id, price: [pa, pb] })
      return null
    }
    a.energy -= pa
    b.energy -= pb
    child.energy = pa + pb
    const cf = fare(child)
    child.lastFare = cf
    child.energy = Math.max(0, child.energy - cf)               // its first act, as far as the price goes (law 3)
    counts.births++
    const provenance = from
      ? from.map(f => ({ from: f.from ? b.id : a.id, at: f.at, changed: f.changed }))
      : genes.map(() => ({ from: null, at: null, changed: false }))
    emit("birth", { id: child.id, parents: [a.id, b.id], price: [pa, pb], genes: provenance })
    return child
  }

  // ---- handles: one per act, answering once ------------------------------------------------------------------------
  function handle(c) {
    const t = c.flight
    const live = () => (cells.get(c.id) === c && c.flight === t) || fail(`cell ${c.id}: this handle is spent`)
    return Object.freeze({
      id: c.id,
      act: senses => atomic(touch => {
        live()
        if (t.acted) fail(`cell ${c.id} has already acted`)
        touch(c)
        const { on, clamped } = sensing(c, senses, null), all = acts(c, on), values = named(all, HOST)
        c.mark = all[MARK]
        t.acted = true
        counts.clamped += clamped
        emit("act", { id: c.id, strand: c.strand, values: { ...values } })
        return values
      }),
      home: ({ reward, place = ONE } = {}) => atomic(touch => {
        live()
        return home(c, reward, place, touch)
      }),
      lost: () => atomic(() => {
        live()
        clock++
        die(c, "lost")
        expire()
      }),
    })
  }

  // ---- the population ------------------------------------------------------------------------------------------------
  function ask({ ttl } = {}) {
    return atomic(() => {
      if (ttl !== undefined && !(typeof ttl === "number" && ttl > 0)) fail("ttl must be a number above zero, or Infinity")
      const id = free.values().next().value
      if (id === undefined) return null
      const c = cells.get(id)
      free.delete(id)
      c.flight = { deadline: clock + (ttl ?? o.ttl ?? TTL * cells.size), acted: false }
      return handle(c)
    })
  }

  // law 10: cells from nothing, by the host's call, every one counted; a copy of a living strand is marked
  function sow(n, { genes, energy, payload } = {}) {
    return atomic(() => {
      if (!Number.isInteger(n) || n < 0) fail("sow takes a whole number of cells")
      const value = (x, i) => (typeof x === "function" ? x(i) : x)
      const made = []
      let given = 0
      for (let i = 0; i < n; i++) {
        const c = born(genes === undefined ? sowing() : sown(value(genes, i), V, r), null), e = amount(value(energy, i) ?? o.rich / 2, "sown energy")
        c.payload = value(payload, i)
        c.energy = e
        const sf = fare(c)
        c.lastFare = sf
        c.energy = Math.max(0, e - sf)              // its first act, as far as its energy goes (law 3)
        given += e
        made.push(c)
      }
      const seen = new Set([...cells.values()].map(c => c.genes.join())), copies = []
      for (const c of made) {
        const k = c.genes.join()
        if (seen.has(k)) copies.push(c.id)
        seen.add(k)
        cells.set(c.id, c)
        free.add(c.id)
      }
      counts.sowings++
      counts.sown += n
      counts.sownEnergy += given
      counts.copies += copies.length
      emit("sown", { ids: made.map(c => c.id), energy: given, copies })
      return made.map(c => c.id)
    })
  }

  // law 9: the read-out consults the most metabolically vital elders (optionally within one place) and changes nothing
  function consult(senses, { eldest = 8, place } = {}) {
    if (!Number.isInteger(eldest) || eldest < 1) fail("eldest must be a whole number above zero")
    const pool = place === undefined ? [...cells.values()] : [...cells.values()].filter(c => c.place === place || (o.nicheFlow && c.niche === placeKey(place)))
    if (!pool.length) return null
    const anyAnswered = pool.some(c => c.answers > 0)
    const vitality = c => (c.answers > 0 ? (c.energy + 0.05) * Math.max(0.01, c.weight) * (c.answers / (c.answers + 3)) : 0)
    const top = anyAnswered
      ? pool.sort((x, y) => vitality(y) - vitality(x) || y.answers - x.answers || x.id - y.id).slice(0, eldest)
      : pool.sort((x, y) => y.answers - x.answers || x.id - y.id).slice(0, eldest)
    const reads = top.map(c => acts(c, sensing(c, senses, null).on))
    const ws = anyAnswered ? top.map(c => Math.max(1e-6, vitality(c))) : null
    return Object.fromEntries(
      V.acts.slice(HOST).map((t, i) => [
        t.name,
        ws ? weightedMedian(reads.map(v => v[HOST + i]), ws) : median(reads.map(v => v[HOST + i])),
      ])
    )
  }

  const inspectProbes = (() => {
    if (nHostSenses === 0) return [null]
    const mk = fn => V.senses.map((_, i) => (i === ALWAYS ? 1 : i < hostSenseStart ? 0 : fn(i - hostSenseStart)))
    return nHostSenses === 1
      ? [mk(() => 0.1), mk(() => 0.5), mk(() => 0.9)]
      : [mk(() => 0.15), mk(j => (j % 2 === 0 ? 0.85 : 0.15)), mk(j => (j % 2 === 0 ? 0.15 : 0.85)), mk(() => 0.85), mk(() => 0.5)]
  })()

  function numStats(xs) {
    const n = xs.length
    if (!n) return { mean: null, sd: null, median: null, min: null, max: null }
    const sorted = [...xs].sort((p, q) => p - q)
    const mean = sorted.reduce((s, x) => s + x, 0) / n
    const sd = Math.sqrt(sorted.reduce((s, x) => s + (x - mean) ** 2, 0) / n)
    const med = (sorted[(n - 1) >> 1] + sorted[n >> 1]) / 2
    return { mean, sd, median: med, min: sorted[0], max: sorted[n - 1] }
  }

  function analyzeClauses(genes) {
    let blocks = 0, gatedBlocks = 0, conjBlocks = 0, maxDepth = 0
    let inIf = false, curIfs = 0, curCondIfs = 0, blockOpen = false
    for (const [s, a, w] of genes) {
      if (o.test.inert && !o.test.inert.has(s * V.acts.length + a)) continue
      if (a === 2) { // IF
        if (!inIf) { curIfs = 0; curCondIfs = 0; blockOpen = false }
        curIfs++
        if (s !== ALWAYS && w !== 0) curCondIfs++
        inIf = true
      } else {
        if (!blockOpen) {
          blocks++
          if (curCondIfs > 0) gatedBlocks++
          if (curCondIfs >= 2) conjBlocks++
          if (curCondIfs > maxDepth) maxDepth = curCondIfs
          blockOpen = true
        }
        inIf = false
      }
    }
    return { blocks, gatedBlocks, conjBlocks, maxDepth, trailingIfs: inIf ? curIfs : 0 }
  }

  function inspect(options = {}) {
    if (options === null || typeof options !== "object" || Array.isArray(options)) fail("inspect options must be an object")
    for (const k in options) if (k !== "place" && k !== "topStrands") fail(`unknown inspect option "${k}"`)
    const { place, topStrands = 8 } = options
    if (!Number.isInteger(topStrands) || topStrands < 0) fail("topStrands must be a whole number, zero or more")

    const pool = place === undefined
      ? [...cells.values()]
      : [...cells.values()].filter(c => c.place === place || (o.nicheFlow && c.niche === placeKey(place)))
    const n = pool.length
    let inFlight = 0, held = 0, totalEnergy = 0, experienced = 0
    const energies = [], ages = [], weighedVals = []

    for (const c of pool) {
      if (c.flight) inFlight++
      if (c.place !== undefined) held++
      totalEnergy += c.energy
      energies.push(c.energy)
      ages.push(c.answers)
      if (c.answers > 0) experienced++
      if (c.weighed || h.weight) weighedVals.push(c.weight)
    }

    // 1. Mating & consent
    const agreed = counts.meetings - counts.refused
    const mating = {
      meetings: counts.meetings,
      agreed,
      refused: counts.refused,
      poor: counts.poor,
      births: counts.births,
      agreementRate: counts.meetings ? agreed / counts.meetings : null,
      birthRate: counts.meetings ? counts.births / counts.meetings : null,
      poorRate: agreed > 0 ? counts.poor / agreed : null,
      appealZero: counts.appealZero,
      appealOne: counts.appealOne,
    }

    // 2. Economy & inequality
    const eSorted = [...energies].sort((p, q) => p - q)
    let gini = null, topDecileShare = null
    if (n > 0) {
      if (totalEnergy > 0) {
        let weighted = 0
        for (let i = 0; i < n; i++) weighted += (2 * i - n + 1) * eSorted[i]
        gini = n > 1 ? Math.max(0, weighted / (n * totalEnergy)) : 0
        const kTop = Math.max(1, Math.ceil(n * 0.1))
        let topSum = 0
        for (let i = n - kTop; i < n; i++) topSum += eSorted[i]
        topDecileShare = topSum / totalEnergy
      } else {
        gini = 0
      }
    }
    const eStats = numStats(eSorted), wStats = numStats(weighedVals)
    const economy = {
      flow: place === undefined ? flow : flowFor(place),
      energy: { total: totalEnergy, ...eStats, gini, topDecileShare },
      weight: { weighed: weighedVals.length, ...wStats },
      deaths: { lost: counts.lost, starved: counts.starved, unanswered: counts.unanswered, overPurse: counts.overPurse },
      income: counts.income,
      sownEnergy: counts.sownEnergy,
    }

    // 3. Expressed acts (host acts at rest + probed + plasticity + consulted; built-in acts at rest)
    const vitality = c => (c.answers > 0 ? (c.energy + 0.05) * Math.max(0.01, c.weight) * (c.answers / (c.answers + 3)) : 0)
    const anyAns = experienced > 0
    const elders = n
      ? (anyAns
          ? [...pool].sort((x, y) => vitality(y) - vitality(x) || y.answers - x.answers || x.id - y.id).slice(0, 8)
          : [...pool].sort((x, y) => y.answers - x.answers || x.id - y.id).slice(0, 8))
      : []
    const elderW = anyAns ? elders.map(c => Math.max(1e-6, vitality(c))) : null

    const probeReads = n && nHostSenses > 0 ? pool.map(c => inspectProbes.map(pr => acts(c, pr))) : null
    const hostActs = {}
    for (let a = HOST; a < V.acts.length; a++) {
      const name = V.acts[a].name
      const restVals = pool.map(c => c.rest[a])
      const consulted = !n
        ? null
        : elderW
          ? weightedMedian(elders.map(c => c.rest[a]), elderW)
          : median(elders.map(c => c.rest[a]))
      let probed, plasticity
      if (!n) {
        probed = numStats([])
        plasticity = null
      } else if (!probeReads) {
        probed = numStats(restVals)
        plasticity = 0
      } else {
        const allProbed = []
        let rangeSum = 0
        for (let i = 0; i < n; i++) {
          let lo = Infinity, hi = -Infinity
          for (let p = 0; p < inspectProbes.length; p++) {
            const v = probeReads[i][p][a]
            allProbed.push(v)
            if (v < lo) lo = v
            if (v > hi) hi = v
          }
          rangeSum += hi - lo
        }
        probed = numStats(allProbed)
        plasticity = rangeSum / n
      }
      hostActs[name] = { rest: { ...numStats(restVals), consulted }, probed, plasticity }
    }
    const builtinActs = {
      choosy: numStats(pool.map(c => c.rest[CHOOSY])),
      mut: numStats(pool.map(c => c.rest[MUT])),
      mark: numStats(pool.map(c => c.rest[MARK])),
    }

    // 4. Clauses, signed stack & living strands
    const geneLens = [], blockCounts = []
    let gatedCells = 0, conjunctionCells = 0, maxGateDepth = 0, unexpressedIfCells = 0
    const stackMap = new Map(), strandMap = new Map()

    for (const c of pool) {
      geneLens.push(c.genes.length)
      const cl = analyzeClauses(c.genes)
      blockCounts.push(cl.blocks)
      if (cl.gatedBlocks > 0) gatedCells++
      if (cl.conjBlocks > 0) conjunctionCells++
      if (cl.maxDepth > maxGateDepth) maxGateDepth = cl.maxDepth
      if (cl.trailingIfs > 0) unexpressedIfCells++

      const seenInCell = new Map()
      for (const [s, a, w] of c.genes) {
        const sign = w > 0 ? "+" : w < 0 ? "-" : "0"
        const key = `${s}:${a}:${sign}`
        let entry = stackMap.get(key)
        if (!entry) stackMap.set(key, (entry = { s, a, sign, carriers: 0, copies: 0, weightSum: 0 }))
        entry.copies++
        entry.weightSum += w / 127
        if (!seenInCell.has(key)) {
          seenInCell.set(key, true)
          entry.carriers++
        }
      }

      const sk = c.genes.map(g => g.join(":")).join("|")
      let st = strandMap.get(sk)
      if (!st) {
        strandMap.set(sk, (st = {
          strand: c.strand,
          carriers: 0,
          energySum: 0,
          weightSum: 0,
          weighedN: 0,
          answersSum: 0,
          clauses: cl.blocks,
          maxGateDepth: cl.maxDepth,
          genes: c.genes.map(([s, a, w]) => [V.senses[s], V.acts[a].name, w / 127]),
        }))
      }
      st.carriers++
      st.energySum += c.energy
      if (c.weighed || h.weight) { st.weightSum += c.weight; st.weighedN++ }
      st.answersSum += c.answers
    }

    const stack = [...stackMap.values()]
      .sort((p, q) => q.carriers - p.carriers || q.copies - p.copies || p.s - q.s || p.a - q.a || p.sign.localeCompare(q.sign))
      .map(e => ({
        sense: V.senses[e.s],
        act: V.acts[e.a].name,
        sign: e.sign,
        carriers: e.carriers,
        share: e.carriers / n,
        copies: e.copies,
        meanWeight: e.weightSum / e.copies,
      }))

    const topStrandList = topStrands === 0 ? [] : [...strandMap.values()]
      .sort((p, q) => q.carriers - p.carriers || q.energySum / q.carriers - p.energySum / p.carriers || p.strand - q.strand)
      .slice(0, topStrands)
      .map(st => ({
        strand: st.strand,
        carriers: st.carriers,
        share: st.carriers / n,
        meanEnergy: st.energySum / st.carriers,
        meanWeight: st.weighedN ? st.weightSum / st.weighedN : null,
        meanAnswers: st.answersSum / st.carriers,
        clauses: st.clauses,
        maxGateDepth: st.maxGateDepth,
        genes: st.genes.map(g => [...g]),
      }))

    const clauses = {
      distinctStrands: strandMap.size,
      genes: numStats(geneLens),
      blocks: numStats(blockCounts),
      gatedCells,
      gatedShare: n ? gatedCells / n : null,
      conjunctionCells,
      conjunctionShare: n ? conjunctionCells / n : null,
      maxGateDepth: n ? maxGateDepth : null,
      unexpressedIfCells,
      stack,
      topStrands: topStrandList,
    }

    // 5. Ecology: niche crowding, phenotypic diversity, strand entropy, age
    let effectiveNiches = null, meanCrowding = null, phenoSpread = null
    let strandEntropy = null, effectiveStrands = null, dominantStrandShare = null
    if (n > 0) {
      let hBits = 0, maxCarriers = 0
      for (const st of strandMap.values()) {
        const p = st.carriers / n
        if (p > 0) hBits -= p * Math.log2(p)
        if (st.carriers > maxCarriers) maxCarriers = st.carriers
      }
      strandEntropy = hBits
      effectiveStrands = 2 ** hBits
      dominantStrandShare = maxCarriers / n

      const sample = n <= 256 ? pool : Array.from({ length: 256 }, (_, k) => pool[Math.floor((k * n) / 256)])
      const m = sample.length
      if (m === 1) {
        meanCrowding = 1
        effectiveNiches = 1
        phenoSpread = 0
      } else {
        let crowdTotal = 0, distTotal = 0
        for (let i = 0; i < m; i++) {
          let rowCrowd = 1
          for (let j = 0; j < m; j++) {
            if (i === j) continue
            const sim = nHostActs > 0 ? actSim(sample[i], sample[j]) : 1 - Math.abs(sample[i].mark - sample[j].mark)
            rowCrowd += sim * sim
            distTotal += 1 - sim
          }
          crowdTotal += rowCrowd / m
        }
        meanCrowding = crowdTotal / m
        effectiveNiches = meanCrowding > 0 ? 1 / meanCrowding : m
        phenoSpread = distTotal / (m * (m - 1))
      }
    }
    const ecology = {
      effectiveNiches,
      meanCrowding,
      phenoSpread,
      strandEntropy,
      effectiveStrands,
      dominantStrandShare,
      age: { ...numStats(ages), experienced },
    }

    // 6. Places & local parlors
    const byPlace = {}
    let totalParlorHeld = 0
    const activePlaces = new Set()
    const labelOf = p => (p === ONE ? "default" : typeof p === "symbol" ? p.toString() : String(p))
    for (const [p, list] of places) {
      totalParlorHeld += list.length
      activePlaces.add(o.nicheFlow ? placeKey(p) : p)
      const label = labelOf(p)
      if (!byPlace[label]) byPlace[label] = { held: 0, living: 0, flow: flowFor(p) }
      byPlace[label].held += list.length
      if (!o.nicheFlow) byPlace[label].living += list.length
    }
    if (o.nicheFlow) {
      for (const k of flowMap.keys()) {
        activePlaces.add(k)
        const label = labelOf(k)
        if (!byPlace[label]) byPlace[label] = { held: 0, living: 0, flow: flowFor(k) }
      }
      for (const [k, members] of nicheMembers) {
        activePlaces.add(k)
        const label = labelOf(k)
        if (!byPlace[label]) byPlace[label] = { held: 0, living: 0, flow: flowFor(k) }
        byPlace[label].living += members.size
      }
    }

    return {
      living: n,
      inFlight,
      held,
      answers: clock,
      place: place === undefined ? null : labelOf(place),
      mating,
      economy,
      acts: { host: hostActs, builtin: builtinActs },
      clauses,
      ecology,
      places: {
        nicheFlow: o.nicheFlow,
        parlorCap: PARLOR,
        active: activePlaces.size,
        held: totalParlorHeld,
        byPlace,
      },
    }
  }

  function census() {
    let energy = 0, genes = 0, inFlight = 0
    const kinds = {}
    for (const c of cells.values()) {
      energy += c.energy
      genes += c.genes.length
      if (c.flight) inFlight++
      for (const [s, a] of c.genes) {
        const kind = `${V.senses[s]}>${V.acts[a].name}`
        kinds[kind] = (kinds[kind] ?? 0) + 1
      }
    }
    const n = cells.size
    return { living: n, inFlight, answers: clock, flow, ...counts, energy, meanEnergy: n && energy / n, meanGenes: n && genes / n, kinds, test: o.record.test }
  }

  function toJSON() {
    const plain = c => ({ id: c.id, genes: c.genes.map(g => [...g]), energy: c.energy, answers: c.answers, weight: c.weight, weighed: c.weighed, crowd: c.crowd, lastFare: c.lastFare, mark: c.mark, parents: c.parents && [...c.parents], born: c.born, payload: c.payload, niche: c.niche === ONE ? null : c.niche, flight: c.flight && { acted: c.flight.acted, deadline: c.flight.deadline === Infinity ? null : c.flight.deadline } })
    return {
      record: structuredClone(o.record), flow, flows: flowMap ? [...flowMap] : null, clock, next, lastPosClock, rng: r.state(), counts: { ...counts },
      cells: [...cells.values()].map(plain), free: [...free],
      held: [...places].flatMap(([p, list]) => list.map(c => (p === ONE ? [c.id] : [c.id, p]))),
    }
  }

  if (saved) {
    r.set(saved.rng)
    clock = saved.clock
    next = saved.next
    lastPosClock = saved.lastPosClock ?? saved.clock
    flow = saved.flow
    if (flowMap && Array.isArray(saved.flows)) { flowMap.clear(); for (const [k, v] of saved.flows) flowMap.set(k, v) }
    counts = { ...saved.counts }
    const fits = ([s, a, w]) => Number.isInteger(s) && s >= 0 && s < V.senses.length && Number.isInteger(a) && a >= 0 && a < V.acts.length && Number.isInteger(w) && Math.abs(w) <= 127
    for (const k of saved.cells) {
      if (k.genes.length > MOST || !k.genes.every(fits) || !(k.energy >= 0)) fail(`saved cell ${k.id} is not a cell of these laws`)
      const nk = k.niche === null ? ONE : k.niche
      const genes = k.genes.map(g => [...g])
      const restAll = read(genes, null, V, o.test)
      const c = { ...k, genes, strand: hash(genes), rest: restAll, niche: undefined, weighed: k.weighed ?? (k.answers > 0), crowd: k.crowd ?? 1, lastFare: k.lastFare ?? (1 + genes.length / 512), mark: k.mark ?? restAll[MARK], pheno: policyPheno(genes), parents: k.parents && [...k.parents], place: undefined }
      if (c.flight) c.flight = { acted: k.flight.acted, deadline: k.flight.deadline ?? Infinity }
      cells.set(c.id, c)
      if (o.nicheFlow && nk !== undefined) moveNiche(c, nk)
    }
    for (const id of saved.free) free.add(id)
    for (const [id, ...p] of saved.held) {
      const c = cells.get(id) ?? fail(`saved place holds cell ${id}, which is not among the saved cells`)
      const place = p.length ? p[0] : ONE
      let list = places.get(place)
      if (!list) places.set(place, (list = []))
      list.push(c)
      c.place = place
    }
  }

  return Object.freeze({
    ask,
    sow,
    consult,
    census,
    inspect,
    toJSON,
    getFlow: place => (place === undefined ? flow : flowFor(place)),
    setFlow(place, x) {
      if (!o.nicheFlow) fail("setFlow(place, x) requires per-place flows (pass flow: { ... } in options)")
      atomic(() => {
        amount(x, "the flow")
        const k = placeKey(place), prev = flowMap.has(k) ? flowMap.get(k) : flow
        emit("flow", { place, from: prev, to: x })
        counts.flows++
        flowMap.set(k, x)
      })
    },
    view: id => (cells.has(id) ? view(cells.get(id)) : null),
    *cells() {
      for (const c of [...cells.values()]) if (cells.has(c.id)) yield view(c)
    },
    cell: id => (cells.get(id)?.flight ? handle(cells.get(id)) : null),
    on(name, fn) {
      if (typeof fn !== "function") fail("a listener must be a function")
      if (!listeners.has(name)) listeners.set(name, new Set())
      listeners.get(name).add(fn)
      return () => listeners.get(name).delete(fn)
    },
    get size() { return cells.size },
    get answers() { return clock },
    get flow() { return flow },
    set flow(x) {
      atomic(() => {
        amount(x, "the flow")
        emit("flow", { from: flow, to: x })
        counts.flows++
        flow = x
      })
    },
  })
}
