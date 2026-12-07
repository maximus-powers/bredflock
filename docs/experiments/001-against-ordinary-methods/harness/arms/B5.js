// B5, the (1+1)-ES with the one-fifth success rule (Auger and Hansen 2013), on the parametric policy in z. Parent and
// offspring each act on 20 trials, interleaved, parent first. A score is the mean outcome, a loss counted as 0. The offspring
// replaces the parent if its score is not lower; sigma is multiplied by e^(1/3) on success and e^(-1/12) on failure, held in
// [1e-3, 10]. While a comparison waits for its last outcomes the parent acts, and those outcomes teach nothing. The parent
// is scored afresh at every comparison.

import { source } from "../../../../../src/rng.js"
import { DIM, policy } from "../shared.js"

const EACH = 20

export default function B5({ seed }) {
  const r = source(seed)
  let parent = new Array(DIM).fill(0), sigma = 1, child, acts, gen = -1, issued, home, score, comparisons = 0, successes = 0
  const begin = () => {
    child = parent.map(v => v + sigma * r.gauss())
    acts = [policy(parent), policy(child)]
    gen++
    issued = 0
    home = 0
    score = [0, 0]
  }
  begin()
  return {
    act(t, x, y) {
      if (issued === 2 * EACH) return [acts[0](x, y), null]
      const who = issued++ % 2
      return [acts[who](x, y), [gen, who]]
    },
    answer(tag, v) {
      if (!tag || tag[0] !== gen) return
      score[tag[1]] += v ?? 0
      if (++home < 2 * EACH) return
      comparisons++
      if (score[1] >= score[0]) {
        parent = child
        successes++
        sigma *= Math.exp(1 / 3)
      } else sigma *= Math.exp(-1 / 12)
      sigma = Math.min(10, Math.max(1e-3, sigma))
      begin()
    },
    report: () => ({ comparisons, successes, sigma, parent }),
  }
}
