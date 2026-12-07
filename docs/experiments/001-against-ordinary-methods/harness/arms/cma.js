// CMA-ES as in Hansen, "The CMA Evolution Strategy: A Tutorial" (2016, arXiv:1604.00772): the (mu/mu_w, lambda) form with
// the default parameters of its Table 1, negative weights included, the termination criteria of its Appendix B.3 with
// their values, and no restarts. pycma is not used because nothing may be installed here; this is checked against standard
// test functions in cma-check.js before B7 or the floors use it. Minimizes. ask() gives lambda points, tell(points, values)
// updates from them, and `stop` names the criterion that ended the search, or is null.

import { source } from "../../../../../src/rng.js"

// eigenvectors (columns of B) and eigenvalues of a symmetric matrix, by cyclic Jacobi rotations
function eigen(C) {
  const n = C.length, A = C.map(r => [...r]), B = A.map((_, i) => A.map((_, j) => +(i === j)))
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] ** 2
    if (off < 1e-30) break
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (A[p][q] === 0) continue
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q])
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c
        for (let k = 0; k < n; k++) {
          const akp = A[k][p], akq = A[k][q]
          A[k][p] = c * akp - s * akq
          A[k][q] = s * akp + c * akq
        }
        for (let k = 0; k < n; k++) {
          const apk = A[p][k], aqk = A[q][k]
          A[p][k] = c * apk - s * aqk
          A[q][k] = s * apk + c * aqk
        }
        for (let k = 0; k < n; k++) {
          const bkp = B[k][p], bkq = B[k][q]
          B[k][p] = c * bkp - s * bkq
          B[k][q] = s * bkp + c * bkq
        }
      }
  }
  return { B, d: A.map((r, i) => r[i]) }
}

export function cma(x0, sigma0, seed) {
  const n = x0.length, r = source(seed)
  const lambda = 4 + Math.floor(3 * Math.log(n)), mu = Math.floor(lambda / 2)
  const raw = Array.from({ length: lambda }, (_, i) => Math.log((lambda + 1) / 2) - Math.log(i + 1))
  const pos = raw.slice(0, mu), neg = raw.slice(mu)
  const sum = a => a.reduce((p, q) => p + q, 0)
  const mueff = sum(pos) ** 2 / sum(pos.map(w => w * w)), mueffNeg = sum(neg) ** 2 / sum(neg.map(w => w * w))
  const cs = (mueff + 2) / (n + mueff + 5)
  const ds = 1 + 2 * Math.max(0, Math.sqrt((mueff - 1) / (n + 1)) - 1) + cs
  const cc = (4 + mueff / n) / (n + 4 + (2 * mueff) / n)
  const c1 = 2 / ((n + 1.3) ** 2 + mueff)
  const cmu = Math.min(1 - c1, (2 * (0.25 + mueff + 1 / mueff - 2)) / ((n + 2) ** 2 + mueff))
  const negScale = Math.min(1 + c1 / cmu, 1 + (2 * mueffNeg) / (mueff + 2), (1 - c1 - cmu) / (n * cmu)) / -sum(neg)
  const w = raw.map(v => (v >= 0 ? v / sum(pos) : v * negScale))
  const chiN = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n))

  let m = [...x0], sigma = sigma0, g = 0, stop = null
  const bests = [], medians = [], flat = 10 + Math.ceil((30 * n) / lambda)
  let C = m.map((_, i) => m.map((_, j) => +(i === j))), B = C.map(row => [...row]), D = m.map(() => 1)
  const ps = m.map(() => 0), pc = m.map(() => 0)
  const BDz = z => B.map(row => row.reduce((s, b, k) => s + b * D[k] * z[k], 0))
  // C^(-1/2) v = B D^-1 B' v
  const invsqrt = v => {
    const t = D.map((dk, k) => B.reduce((s, row, i) => s + row[k] * v[i], 0) / dk)
    return B.map(row => row.reduce((s, b, k) => s + b * t[k], 0))
  }

  // Appendix B.3, in its order, after a guard of our own against values no longer finite; the first that holds ends it
  function ended(f) {
    if (![sigma, ...m, ...D].every(Number.isFinite)) return "NotFinite"
    const range = a => Math.max(...a) - Math.min(...a), recent = bests.slice(-flat), sd = C.map((row, k) => sigma * Math.sqrt(row[k]))
    const med = a => [...a].sort((p, q) => p - q)[(a.length - 1) >> 1]
    const axis = g % n
    if (m.every((mk, k) => mk + 0.1 * sigma * D[axis] * B[k][axis] === mk)) return "NoEffectAxis"
    if (m.some((mk, k) => mk + 0.2 * sd[k] === mk)) return "NoEffectCoord"
    if ((Math.max(...D) / Math.min(...D)) ** 2 > 1e14) return "ConditionCov"
    if (bests.length >= flat && range(recent) === 0) return "EqualFunValues"
    const span = Math.min(20_000, Math.max(Math.ceil(120 + (30 * n) / lambda), Math.ceil(0.2 * g)))
    if (bests.length >= span) {
      const k = Math.ceil(0.3 * span), worse = h => med(h.slice(-k)) >= med(h.slice(-span, -span + k))
      if (worse(bests.slice(-span)) && worse(medians.slice(-span))) return "Stagnation"
    }
    if (sigma * Math.max(...D) > 1e4 * sigma0) return "TolXUp"
    if (bests.length >= flat && Math.max(range(recent), range(f)) < 1e-12) return "TolFun"
    if (sd.every(v => v < 1e-12 * sigma0) && pc.every(v => Math.abs(sigma * v) < 1e-12 * sigma0)) return "TolX"
    return null
  }

  return {
    get mean() { return [...m] },
    get sigma() { return sigma },
    get stop() { return stop },
    lambda,
    ask: () =>
      Array.from({ length: lambda }, () => {
        const y = BDz(m.map(() => r.gauss()))
        return m.map((mi, i) => mi + sigma * y[i])
      }),
    tell(xs, f) {
      const order = xs.map((_, i) => i).sort((a, b) => f[a] - f[b] || a - b)
      const ys = order.map(i => xs[i].map((v, k) => (v - m[k]) / sigma))
      const yw = m.map((_, k) => ys.slice(0, mu).reduce((s, y, i) => s + w[i] * y[k], 0))
      m = m.map((mk, k) => mk + sigma * yw[k])
      const ic = invsqrt(yw), a = Math.sqrt(cs * (2 - cs) * mueff)
      for (let k = 0; k < n; k++) ps[k] = (1 - cs) * ps[k] + a * ic[k]
      const norm = Math.hypot(...ps)
      sigma *= Math.exp((cs / ds) * (norm / chiN - 1))
      const hs = norm / Math.sqrt(1 - (1 - cs) ** (2 * (g + 1))) < (1.4 + 2 / (n + 1)) * chiN ? 1 : 0
      const b = hs * Math.sqrt(cc * (2 - cc) * mueff)
      for (let k = 0; k < n; k++) pc[k] = (1 - cc) * pc[k] + b * yw[k]
      const wo = ys.map((y, i) => (w[i] >= 0 ? w[i] : (w[i] * n) / Math.hypot(...invsqrt(y)) ** 2))
      const keep = 1 + c1 * (1 - hs) * cc * (2 - cc) - c1 - cmu * sum(w)
      C = C.map((row, i) =>
        row.map((cij, j) => keep * cij + c1 * pc[i] * pc[j] + cmu * ys.reduce((s, y, l) => s + wo[l] * y[i] * y[j], 0)),
      )
      ;({ B, d: D } = eigen(C))
      D = D.map(v => Math.sqrt(Math.max(v, 1e-300)))
      g++
      const sorted = [...f].sort((p, q) => p - q)
      bests.push(sorted[0])
      medians.push((sorted[(lambda - 1) >> 1] + sorted[lambda >> 1]) / 2)
      stop = ended(sorted)
    },
  }
}
