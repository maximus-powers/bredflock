// The line the origin flock flies on, in fast time. It sends nothing. Far machines at their trip times, losses that wander,
// gaps, stalls, bad stretches and a rare total loss; a wire with a ceiling in any sliding second; the ground's judgment of
// which flights are lost; and the coded flock, which shares the wire and is here only so the bred flock meets real crowding.
// None of this is a law of the package or a rule of the bred flock. It is the origin model's world, rebuilt with the same
// constants, so that the origin world can be run on the package beside the origin model.
//
// The bred flock's owner gives four calls: landed(f) when a flight comes home, back(f) when a flight the ground had given up
// comes home after all (before anything else is judged), judged(f) when the ground takes a flight for lost, and lost(f, why)
// when the line really takes it, which the ground does not see.

export function random(seed) {
  let z = (seed * 2654435761) >>> 0 || 1
  return () => {
    z = (z + 0x6d2b79f5) | 0
    let t = Math.imul(z ^ (z >>> 15), 1 | z)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const TMIN = 0.12, JIT = 0.003, WAIT = 0.02, ONTIME = 0.01, JUDGE = 0.04, SILENCE = 5
const P0 = 0.0015, P0SPAN = 0.0008, GAP = 0.08, GAP_EVERY = 450, STALL_EVERY = 830, STALL_MIN = 1, STALL_MAX = 2, STALL_DROP = 0.1
const BAD_EVERY = 3600, BAD_LEN = 1020, BAD_LOSS = 0.008, TOTAL_EVERY = 86400
const REST_LOSSES = 2, REST_USES = 30, REST_S = 600
const CODED = 11, CODED_WIRE = 1428, CODED_T0 = 0.26, CODED_BAND = [0.2, 0.32], CODED_RESOW = 10

export function line({ seed, machines, allow, wall = 270_000 }) {
  const R = random(seed), RL = random(seed * 7919 + 13)
  const NM = machines.length, trip = Float64Array.from(machines, m => m[0]), extra = Float64Array.from(machines, m => m[1])
  const byTrip = [...trip.keys()].sort((a, b) => trip[a] - trip[b]), sorted = Float64Array.from(byTrip, i => trip[i])
  const below = x => { let lo = 0, hi = NM; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] < x) lo = m + 1; else hi = m } return lo }
  const last = new Float64Array(NM).fill(-1e9), restUntil = new Float64Array(NM), hist = new Uint8Array(NM * REST_USES), histAt = new Uint16Array(NM)
  const free = (m, t) => t - last[m] >= 2 && restUntil[m] <= t && trip[m] >= TMIN

  // a machine that loses 2 of its last 30 uses rests 10 minutes
  function outcome(m, t, lost) {
    hist[m * REST_USES + histAt[m]] = lost ? 1 : 0, (histAt[m] = (histAt[m] + 1) % REST_USES)
    if (!lost) return
    let n = 0
    for (let i = 0; i < REST_USES; i++) n += hist[m * REST_USES + i]
    if (n >= REST_LOSSES) restUntil[m] = t + REST_S
  }
  // a free machine with its trip in [lo, hi], by chance, or -1
  function pickIn(lo, hi, t) {
    const a = below(lo), b = below(hi + 1e-9), n = b - a
    if (n <= 0) return -1
    for (let k = 0; k < 24; k++) { const m = byTrip[a + Math.floor(R() * n)]; if (free(m, t)) return m }
    const ok = []
    for (let i = a; i < b; i++) if (free(byTrip[i], t)) ok.push(byTrip[i])
    return ok.length ? ok[Math.floor(R() * ok.length)] : -1
  }

  // ---- time: one queue of events, ties in the order they were set --------------------------------------------------
  const q = []
  let t = 0, seq = 0
  const less = (x, y) => x.t < y.t || (x.t === y.t && x.s < y.s)
  function at(when, fn) {
    const e = { t: when, s: seq++, fn }
    let i = q.length
    q.push(e)
    while (i > 0) { const p = (i - 1) >> 1; if (!less(e, q[p])) break; q[i] = q[p]; i = p }
    q[i] = e
  }
  function pop() {
    const top = q[0], end = q.pop()
    if (q.length) {
      let i = 0
      for (;;) {
        const l = 2 * i + 1, r = l + 1
        let m = i, x = end
        if (l < q.length && less(q[l], x)) (m = l), (x = q[l])
        if (r < q.length && less(q[r], x)) m = r
        if (m === i) break
        q[i] = q[m], (i = m)
      }
      q[i] = end
    }
    return top
  }

  // ---- the wire: no more than `wall` bytes in any sliding second, the bred flock no more than `allow` ---------------
  const sent = []
  let head = 0, all = 0, bred = 0, coded = 0
  const trim = () => {
    while (head < sent.length && sent[head][0] <= t - 1) {
      const [, n, b] = sent[head++]
      all -= n, b ? (bred -= n) : (coded -= n)
    }
    if (head > 4096) sent.splice(0, head), (head = 0)
  }

  // ---- flights, and the ground's judgment of them --------------------------------------------------------------------
  const air = []                                 // flights by due time; a flight that came home is skipped
  const airLess = (x, y) => x.due < y.due || (x.due === y.due && x.s < y.s)
  function airPush(f) { let i = air.length; air.push(f); while (i > 0) { const p = (i - 1) >> 1; if (!airLess(f, air[p])) break; air[i] = air[p]; i = p } air[i] = f }
  function airPop() {
    const top = air[0], end = air.pop()
    if (air.length) {
      let i = 0
      for (;;) {
        const l = 2 * i + 1, r = l + 1
        let m = i, x = end
        if (l < air.length && airLess(air[l], x)) (m = l), (x = air[l])
        if (r < air.length && airLess(air[r], x)) m = r
        if (m === i) break
        air[i] = air[m], (i = m)
      }
      air[i] = end
    }
    return top
  }
  let owner = null, lastLanding = 0, gapUntil = -1, stallUntil = -1, badUntil = -1, p0x = 0
  const inAir = new Set()

  // the ground learns: every flight due before `before` that has not come home is taken for lost
  function learn(before) {
    while (air.length && air[0].due <= before) {
      const f = airPop()
      if (f.done) continue
      f.judged = true
      outcome(f.m, t, true)
      f.coded ? codedGone(f) : owner.judged(f)
    }
  }

  // a cell in hand is launched when the second has room and a machine is free; otherwise it waits in hand. Each launch is a
  // new flight, so a flight the ground has judged is never confused with the cell's next one
  function launch(x) {
    trim()
    if (all + x.wire > wall || (x.coded ? coded : bred) + x.wire > (x.coded ? wall - allow : allow)) return at(t + WAIT, () => launch(x))
    const m = x.coded ? placeCoded() : pickBred(x)
    if (m < 0) return at(t + WAIT, () => launch(x))
    last[m] = t
    sent.push([t, x.wire, !x.coded]), (all += x.wire)
    x.coded ? (coded += x.wire) : (bred += x.wire)
    const f = { x, coded: x.coded, cell: x.cell, m, due: t + trip[m], s: seq++, done: false, judged: false, lost: false, stalled: false }
    if (x.coded) x.flight = f
    airPush(f), inAir.add(f)
    at(f.due + (R() * 2 - 1) * JIT, () => land(f))
  }
  // the ground places nothing for the bred flock: a free machine in the cell's own range, else within twice it, else any
  function pickBred(f) {
    let m = pickIn(f.trip - f.stray, f.trip + f.stray, t)
    if (m >= 0) return m
    const lo = pickIn(f.trip - 2 * f.stray, f.trip - f.stray, t), hi = pickIn(f.trip + f.stray, f.trip + 2 * f.stray, t)
    m = lo >= 0 && hi >= 0 ? (R() < 0.5 ? lo : hi) : lo >= 0 ? lo : hi
    return m >= 0 ? m : pickIn(TMIN, 10, t)
  }

  function land(f) {
    if (f.done || f.lost) return
    if (t < stallUntil && !f.stalled) {
      f.stalled = true
      if (RL() < STALL_DROP) return take(f, "stall")
      return at(stallUntil + R() * 0.003, () => land(f))
    }
    let lost = t < gapUntil
    if (!lost) lost = RL() < 1 - (1 - (t < badUntil ? BAD_LOSS : P0 + P0SPAN * Math.tanh(p0x))) * (1 - extra[f.m])
    if (lost) return take(f, t < gapUntil ? "gap" : "loss")
    f.done = true, inAir.delete(f), (lastLanding = t)
    if (f.judged) f.coded ? codedBack(f) : owner.back(f)
    else outcome(f.m, t, false)
    if (Math.abs(t - f.due) <= ONTIME) learn(t - JUDGE)
    f.coded ? codedLanded(f) : owner.landed(f)
  }
  // the line takes a flight: the truth, which the ground learns only by judging
  function take(f, why) {
    f.lost = true, inAir.delete(f)
    if (f.coded) codedAlive.delete(f.x)
    else owner.lost(f, why)
  }

  // ---- the coded flock: the yardstick, here as traffic ---------------------------------------------------------------
  const NCODED = Math.max(5, Math.min(CODED, Math.floor(((wall - allow) * CODED_T0) / CODED_WIRE)))
  const codedAlive = new Set()
  let codedKnown = 0, codedResow = -1
  function placeCoded() {
    const a = below(CODED_BAND[0]), b = below(CODED_BAND[1] + 1e-9), dues = []
    for (const d of codedAlive) if (d.flight && !d.flight.done) dues.push(d.flight.due, d.flight.due + trip[d.flight.m])
    let best = -1, far = -1
    for (let i = a; i < b; i++) {
      const m = byTrip[i]
      if (!free(m, t)) continue
      let near = 1e9
      for (const x of dues) near = Math.min(near, Math.abs(t + trip[m] - x))
      if (near > far) (far = near), (best = m)
    }
    return best < 0 ? pickIn(0.12, 10, t) : best
  }
  function sowCoded(n) {
    for (let i = 0; i < n; i++) {
      const c = { coded: true, wire: CODED_WIRE, flight: null }
      codedAlive.add(c), codedKnown++
      at(t + i * 0.002, () => launch(c))
    }
  }
  const codedBack = () => codedKnown++
  function codedGone() {
    if (--codedKnown || codedResow >= 0) return
    codedResow = t + CODED_RESOW
    at(codedResow, () => { codedResow = -1; if (codedKnown < NCODED) sowCoded(NCODED - codedKnown) })
  }
  function codedLanded(f) {
    launch(f.x)
    if (codedKnown < NCODED && codedResow < 0) sowCoded(1)
  }

  // ---- the weather ---------------------------------------------------------------------------------------------------
  const exp = mean => -Math.log(1 - RL()) * mean
  const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += R(); return (u - 3) * Math.SQRT2 }
  const every = (first, next, fn) => at(first, function tick() { fn(); at(t + next(), tick) })
  every(exp(GAP_EVERY), () => exp(GAP_EVERY), () => (gapUntil = t + GAP))
  every(exp(STALL_EVERY), () => exp(STALL_EVERY), () => (stallUntil = t + STALL_MIN + RL() * (STALL_MAX - STALL_MIN)))
  every(600 + RL() * 1800, () => BAD_EVERY * (0.5 + RL()), () => (badUntil = t + BAD_LEN))
  every(exp(TOTAL_EVERY), () => exp(TOTAL_EVERY), () => {
    net.inTotal = true
    for (const f of [...inAir]) take(f, "total")
    net.inTotal = false
  })
  every(60, () => 60, () => (p0x = 0.9 * p0x + 0.45 * gauss()))
  every(1, () => 1, () => t - lastLanding >= SILENCE && learn(t - JUDGE))

  const net = {
    inTotal: false,
    rand: R,
    now: () => t,
    trip: m => trip[m],
    at,
    after: (dt, fn) => at(t + dt, fn),
    every,
    // fly a bred cell: f carries its bytes on the wire and the trip and range it asked for
    fly: f => launch(f),
    start(bredOwner) { owner = bredOwner; sowCoded(NCODED) },
    run(until) { while (q.length && q[0].t <= until + 1e-9) { const e = pop(); t = e.t; e.fn() } },
  }
  return net
}
