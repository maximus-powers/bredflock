// B2, Thompson sampling (Russo et al. 2018) on a 5 x 5 grid of contexts and eleven thresholds, each (bin, arm) a Gaussian
// model of its mean reward: prior N(0.5, 0.5^2), known noise sd 0.25, a loss observed as 0. With a window, only outcomes of
// trials issued within the last `window` trials count (B3).

import { source } from "../../../../../src/rng.js"

export const ARMS = 11
export const bin = (x, y) => Math.min(4, Math.floor(5 * x)) * 5 + Math.min(4, Math.floor(5 * y))

// the sums of outcomes per (bin, arm), and with a window, each trial's outcome kept until it leaves the window
export function tally(window) {
  const n = new Float64Array(25 * ARMS), sum = new Float64Array(25 * ARMS)
  const kept = window ? new Map() : null
  return {
    n, sum,
    add(t, k, v) {
      n[k]++
      sum[k] += v
      kept?.set(t, [k, v])
    },
    // before the act of trial t: the trial issued `window + 1` trials ago leaves (every outcome is home within 21)
    slide(t) {
      const old = kept?.get(t - window - 1)
      if (!old) return
      kept.delete(t - window - 1)
      n[old[0]]--
      sum[old[0]] -= old[1]
    },
  }
}

export function thompson({ seed, window }) {
  const r = source(seed), s = tally(window)
  return {
    act(t, x, y) {
      s.slide(t)
      const b = bin(x, y) * ARMS
      let best = -Infinity, arm = 0
      for (let i = 0; i < ARMS; i++) {
        const prec = 4 + 16 * s.n[b + i], draw = (2 + 16 * s.sum[b + i]) / prec + r.gauss() / Math.sqrt(prec)
        if (draw > best) (best = draw), (arm = i)
      }
      return [arm / 10, [t, b + arm]]
    },
    answer([t, k], v) {
      s.add(t, k, v ?? 0)
    },
    report: () => ({}),
  }
}

export default ({ seed }) => thompson({ seed })
