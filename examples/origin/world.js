// The origin project's bred flock, written as one world on the package (docs/boundary.md, section 4). Every rule here is the
// origin world's, not a law of the package: the page in pieces and the tally of pieces met (the payload), the senses `rare`
// and `lack` and the acts `trip`, `stray` and `small`, the meeting and the appeal, what a child is given, income by piece paid
// for the trip (the weight), the fare with aging and a cost on holding energy (the act tariff), a child priced by rarity with
// both parents paying their parts and none without room or a whole page (the child tariff), the squeeze (the flow), and
// restocking with outsiders and whole sowings from the gene pool (sowing). The constants are the origin model's as it last ran.
//
// The ground keeps its own count of the cells it believes alive, by its own judgment of loss, and reads that count wherever
// the origin did, never the package's `pop.size`.

import { flock } from "../../src/index.js"

// The page, as the origin cut it: 16 pieces of equal text, each deflated against the text before it, in bytes. These are
// the sizes experiment 000 ran on; the origin's page has changed since, and its model now cuts other sizes.
export const PAGE = [572, 657, 521, 411, 340, 331, 285, 272, 476, 542, 316, 627, 552, 500, 482, 481]

const K = 16, HEAD = 20, MAXP = 1392, IP = 28, PER = 3, G0 = 8          // a cell's head, its largest size, the wire's 28, 3 a piece
const HOLD = 0.04, RESCUE = 10, COPIES = 2, TMIN = 0.12, CENSUS = 10
const FARE = 1, AGE = 300, HEAVY = 0.01, COST = 3, POW = 3, START = 0.5, PURSE = 8000, TAU = 16
const BUDGET = 0.94, FLOOR = 50_000, SQUEEZE = 0.14, RELIEF = 0.15
const TRIP0 = [75, 175], WIDTH0 = [15, 30], CHOOSY0 = [48, 112]          // a sown cell's genes, in the origin's old units

export function originWorld(net, { seed, sizes = PAGE, allow = 197_000, income = BUDGET * allow }) {
  const rand = net.rand, now = net.now
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
  const near = x => Math.floor(x + rand())
  const span = ([lo, hi]) => lo + rand() * (hi - lo)
  const shuffle = xs => { for (let j = xs.length - 1; j > 0; j--) { const i = Math.floor(rand() * (j + 1)); [xs[j], xs[i]] = [xs[i], xs[j]] } return xs }

  // ---- pieces: how many fit, and what a cell weighs on the wire ------------------------------------------------------
  const roomOf = glen => MAXP - HEAD - glen - K                 // glen in bytes, two a gene
  const ROOM = roomOf(G0)                                        // a sown cell is loaded as if it had four genes
  const SHARE = Math.min(1, Math.max(1, Math.floor(ROOM / (sizes.reduce((s, x) => s + x + PER, 0) / K))) / K)
  const carry = (pieces, genes) => {
    const mask = new Uint8Array(K)
    for (const p of pieces) mask[p] = 1
    const tally = new Uint8Array(K).fill(clamp(Math.round(255 * SHARE), 0, 255))     // no opinion: every piece at its fair share
    return { pieces, mask, tally, wire: IP + HEAD + 2 * genes + K + pieces.reduce((s, p) => s + sizes[p] + PER, 0) }
  }
  // pieces in the given order, each taken if it still fits in the part of the room the parents fill; the first if it fits at all
  function load(order, room, part) {
    const got = []
    let used = 0
    for (const p of order) { const need = sizes[p] + PER; if (used + need <= (got.length ? room * part : room)) got.push(p), (used += need) }
    return got
  }
  // n cells, each piece dealt to as many as any other
  function deal(n) {
    const cells = Array.from({ length: n }, () => ({ pieces: [], used: 0 })), dealt = new Array(K).fill(0)
    for (let i = 0, dry = 0; dry < n; i = (i + 1) % n) {
      const c = cells[i]
      let best = -1
      for (let p = 0; p < K; p++) {
        if (c.pieces.includes(p) || c.used + sizes[p] + PER > ROOM) continue
        if (best < 0 || dealt[p] < dealt[best] || (dealt[p] === dealt[best] && rand() < 0.5)) best = p
      }
      if (best < 0) { dry++; continue }
      c.pieces.push(best), (c.used += sizes[best] + PER), dealt[best]++, (dry = 0)
    }
    return cells.map(c => c.pieces)
  }

  // ---- the tally: what a cell has met, and how it judges by it ------------------------------------------------------
  const learn = (tally, mask) => { for (let p = 0; p < K; p++) tally[p] = clamp(near(tally[p] + ((mask[p] ? 255 : 0) - tally[p]) / TAU), 0, 255) }
  const alone = ({ mask, tally }) => { let r = 0; for (let p = 0; p < K; p++) if (mask[p]) r = Math.max(r, 1 - tally[p] / 255); return r }
  const judge = (me, other) => { let n = 0, s = 0; for (let p = 0; p < K; p++) if (other.mask[p]) n++, (s += 1 - me.tally[p] / 255); return n ? clamp(s / n, 0, 1) : 0 }
  const lack = (me, other) => { let has = 0, no = 0; for (let p = 0; p < K; p++) if (other.mask[p]) has++, (no += !me.mask[p]); return has ? no / has : 0 }

  // a sown cell's three genes, always -> trip, stray, choosy, rounded here so the package keeps them exactly
  function sownGenes() {
    const g = [clamp(span(TRIP0), 60, 181) / 500, clamp(span(WIDTH0), 15, 40) / 500, clamp(span(CHOOSY0), 0, 255) / 16]
    const w = [((g[0] - 0.241) / 0.121) * 127, ((g[1] - 0.055) / 0.025) * 127, ((g[2] - 8) / 8) * 127]
    return ["trip", "stray", "choosy"].map((act, i) => ["always", act, clamp(near(w[i]), -127, 127) / 127])
  }

  // ---- the ground's count: the cells it believes alive, and their pieces ------------------------------------------
  const known = new Map(), copies = new Int32Array(K)
  const whole = () => copies.every(n => n > 0)
  let bytes = 0, goneSaid = false, rescueAt = -1, sownAt = 0, tripNow = 0, trip = 0, genePool = []
  const counts = { rescues: 0, resows: 0 }

  function believe(id) {
    if (known.has(id)) return
    const v = pop.view(id)
    known.set(id, { payload: v.payload, genes: v.genes })
    for (const p of v.payload.pieces) copies[p]++
    bytes += v.payload.wire
    if (goneSaid && whole()) goneSaid = false
  }
  function giveUp(id) {
    const k = known.get(id)
    if (!k) return
    known.delete(id), (bytes -= k.payload.wire)
    for (const p of k.payload.pieces) copies[p]--
    if (whole()) return
    if (!goneSaid) (goneSaid = true), (pop.flow = Math.min(BUDGET * allow, pop.flow * (1 + RELIEF)))   // the squeeze's relief
    if (rescueAt < 0) (rescueAt = now() + RESCUE), net.at(rescueAt, rescue)
  }

  // ---- the population ------------------------------------------------------------------------------------------------
  const pop = flock({
    senses: ["rare", "lack"],
    acts: {
      trip: { base: 0.241, span: 0.121, min: 0.12, max: 0.362, slip: 2.1 },
      stray: { base: 0.055, span: 0.025, min: 0.03, max: 0.08, slip: 5.08 },
      small: { base: 0, span: 1, min: 0, max: 0.9 },
    },
    appeal: "rare",
    flow: income,
    purse: PURSE,
    rich: 1200 * COST,
    ttl: Infinity,
    seed,

    // the landing cell learns what the held cell carries; each judges the other by its own tally
    meet(a, b) {
      learn(a.payload.tally, b.payload.mask)
      return [{ rare: judge(a.payload, b.payload), lack: lack(a.payload, b.payload) }, { rare: judge(b.payload, a.payload), lack: lack(b.payload, a.payload) }]
    },
    // a child is given its parents' pieces in an order drawn by chance, as many as fit in the room they leave it
    birth({ a, b, child }) {
      const either = []
      for (let p = 0; p < K; p++) if (a.payload.mask[p] || b.payload.mask[p]) either.push(p)
      const glen = 2 * child.genes.length
      return carry(load(shuffle(either), roomOf(glen), 1 - (a.acts.small + b.acts.small) / 2), child.genes.length)
    },
    tariff: {
      // a byte a byte flown, dearer by 1/300 for each flight made, and a hundredth of what the cell holds. A sown cell's first
      // flight is free; a child's is its bytes, which the package takes from its price as far as the price goes
      act: c => (c.answers === 0 ? (c.parents ? FARE * c.payload.wire : 0) : FARE * c.payload.wire * (1 + c.answers / AGE) + HEAVY * c.energy),
      // three a byte, a byte of a piece weighted by its carriers against the mean, cubed; each parent pays for the pieces it
      // gives (one both carry is the answering cell's) and half the rest. No child while the page is not whole, within 3 s of
      // a sowing, with no pieces, or with no room on the wire
      child({ a, child }) {
        const k = child.payload
        if (!whole() || now() <= sownAt + 3 || !k.pieces.length) return Infinity
        if ((bytes + k.wire) / Math.max(TMIN, tripNow || 0.2) > (0.95 * pop.flow) / BUDGET) return Infinity
        const mean = Math.max(1e-9, copies.reduce((s, n) => s + n, 0) / K)
        let pa = 0, pb = 0, plain = 0
        for (const p of k.pieces) {
          const by = sizes[p] + PER, w = clamp((copies[p] / mean) ** POW, 0.05, 4)
          plain += by
          a.payload.mask[p] ? (pa += by * w) : (pb += by * w)
        }
        const rest = Math.max(0, k.wire - plain) / 2
        return [COST * (pa + rest), COST * (pb + rest)]
      },
    },
    // income by piece, paid for the trip: each piece's part of the flow is split among its carriers, times the trip just flown
    reward: {
      weight: c => trip * c.payload.pieces.reduce((s, p) => s + 1 / Math.max(1, copies[p]), 0),
      total: () => K,
    },
  })

  // ---- flights: every free cell is flown at once; the lander first, a newborn a moment later --------------------------
  function fly(h, delay) {
    const go = () => {
      const { payload } = pop.view(h.id), wants = h.act({ rare: alone(payload) })
      net.fly({ cell: h, wire: payload.wire, trip: wants.trip, stray: wants.stray })
    }
    delay > 0 ? net.after(delay, go) : go()
  }
  const drain = () => { const hs = []; for (let h; (h = pop.ask()); ) hs.push(h); return hs }

  // the hold on the last cell to land is a place: a new place whenever HOLD has passed since the last landing that lived
  let place = 0, heldAt = -Infinity
  const owner = {
    back: f => believe(f.cell.id),
    judged: f => giveUp(f.cell.id),
    lost: f => f.cell.lost(),
    landed(f) {
      trip = net.trip(f.m)
      tripNow = tripNow ? tripNow + (trip - tripNow) * 0.02 : trip
      if (now() - heldAt > HOLD) place++
      const r = f.cell.home({ place })
      if (r.child !== null) believe(r.child)
      if (r.starved) giveUp(f.cell.id)
      else heldAt = now()
      for (const h of drain()) fly(h, h.id === f.cell.id ? 0 : 0.0001)
    },
  }

  // ---- the squeeze: a little less flow each minute the page is whole --------------------------------------------------
  net.every(60, () => 60, () => whole() && (pop.flow = Math.max(BUDGET * FLOOR, pop.flow * (1 - SQUEEZE / 60))))
  // ---- the gene pool, kept while the ground believes four or more cells alive ----------------------------------------
  net.every(CENSUS, () => CENSUS, () => known.size >= 4 && (genePool = [...known.values()].map(k => k.genes)))

  // ---- sowing: the first flock, a whole flock after extinction, and outsiders for missing pieces -----------------------
  function sowAll(lists, genes, energy, stagger) {
    const at = lists.map((l, i) => i).filter(i => lists[i].length)
    const ids = pop.sow(at.length, { genes: j => genes[at[j]], energy, payload: j => carry(lists[at[j]], genes[at[j]].length) })
    ids.forEach(believe)
    for (const h of drain()) fly(h, (at[ids.indexOf(h.id)] * 0.25) / stagger)
    sownAt = now()
  }
  function sowWhole(fromPool) {
    const n = Math.max(Math.ceil(2 / SHARE), Math.floor((0.85 * allow * (tripNow || 0.2)) / (IP + MAXP)))
    const lists = deal(n), genes = lists.map(l => (l.length ? (fromPool ? genePool[Math.floor(rand() * genePool.length)] : sownGenes()) : null))
    sowAll(lists, genes, START * COST * 1200, n)
    place++, (heldAt = -Infinity)
  }
  function rescue() {
    rescueAt = -1
    if (whole()) return
    if (!known.size) return counts.resows++, sowWhole(genePool.length > 0)
    counts.rescues++
    const lists = [], genes = []
    for (let p = 0; p < K; p++) {
      if (copies[p]) continue
      for (let c = 0; c < COPIES; c++) {
        lists.push(load([p, ...shuffle([...Array(K).keys()].filter(q => q !== p))], ROOM, 1)), genes.push(sownGenes())
      }
    }
    sowAll(lists, genes, 0, lists.length)
  }

  return {
    pop, known, counts,
    start() { net.start(owner); sowWhole(false) },
  }
}
