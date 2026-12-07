// B7, CMA-ES (cma.js) on the parametric policy in z: x0 = 0, sigma0 = 1, the default population, no restarts, minimizing
// minus the score. Each candidate acts on 20 trials, the candidates in turn; a score is the mean outcome, a loss counted as
// 0. While a generation waits for its last outcomes the mean acts, and those outcomes teach nothing. When a termination
// criterion of the tutorial ends the search (there are no restarts), the last mean acts for the rest of the run.

import { cma } from "./cma.js"
import { DIM, policy } from "../shared.js"

const EACH = 20

export default function B7({ seed }) {
  const es = cma(new Array(DIM).fill(0), 1, seed)
  let xs, acts, mean, score, issued, home, gen = -1, stopped = null, t = 0
  const begin = () => {
    xs = es.ask()
    acts = xs.map(policy)
    mean = policy(es.mean)
    score = xs.map(() => 0)
    issued = home = 0
    gen++
  }
  begin()
  return {
    act(now, x, y) {
      t = now + 1
      if (issued >= EACH * es.lambda) return [mean(x, y), null]
      const k = issued++ % es.lambda
      return [acts[k](x, y), [gen, k]]
    },
    answer(tag, v) {
      if (!tag || tag[0] !== gen) return
      score[tag[1]] += v ?? 0
      if (++home < EACH * es.lambda) return
      es.tell(xs, score.map(s => -s / EACH))
      if (es.stop) (issued = Infinity), (mean = policy(es.mean)), (stopped = t)
      else begin()
    },
    report: () => ({ generations: gen, sigma: es.sigma, mean: es.mean, stop: es.stop, stoppedAtTrial: stopped }),
  }
}
