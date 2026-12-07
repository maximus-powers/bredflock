// B4, sliding-window UCB (Garivier and Moulines 2011) in each bin of B2's grid: the index of an arm is its mean reward over
// the window plus sqrt(xi log(min(t, tau)) / N), reward bound 1, tau = 5,000 trials, xi = 0.6, a loss counted as 0. An
// arm with no outcome in the window is played first, the lowest such arm first. It draws nothing.

import { ARMS, bin, tally } from "./B2.js"

const TAU = 5_000, XI = 0.6

export default function B4() {
  const s = tally(TAU)
  return {
    act(t, x, y) {
      s.slide(t)
      const b = bin(x, y) * ARMS, c = XI * Math.log(Math.min(t + 1, TAU))
      let best = -Infinity, arm = 0
      for (let i = 0; i < ARMS; i++) {
        const n = s.n[b + i]
        if (n === 0) {
          arm = i
          break
        }
        const index = s.sum[b + i] / n + Math.sqrt(c / n)
        if (index > best) (best = index), (arm = i)
      }
      return [arm / 10, [t, b + arm]]
    },
    answer([t, k], v) {
      s.add(t, k, v ?? 0)
    },
    report: () => ({}),
  }
}
