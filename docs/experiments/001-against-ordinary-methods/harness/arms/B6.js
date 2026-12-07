// B6, a steady-state GA on the package's strand genome: the decisive baseline. Fifty strands sown by the package's own
// sowing act in turn. A strand's score is the mean of its last 10 outcomes, a loss counted as 0, and it is eligible with 5
// or more. Every 10 arrivals two parents are picked by binary tournaments among the eligible, one child is made by the
// package's own crossing and slips (strand.js), and it replaces the loser of a third tournament. Senses that need energy,
// age or a mate read 0. On Task B, with chance 0.1 the child is a freshly sown strand instead (random immigrants).

import { source } from "../../../../../src/rng.js"
import { cross, MUT } from "../../../../../src/strand.js"
import { genome } from "../shared.js"

const SIZE = 50, LAST = 10, ELIGIBLE = 5, EVERY = 10, IMMIGRANTS = 0.1

export default function B6({ task, seed }) {
  // the bank sows at the method seed, as F does, so the two start from the same strands; the tournaments draw apart from it
  const r = source(seed + 2 ** 32), G = genome(seed)
  const strand = genes => ({ genes, outs: [], score: 0 })
  const slots = G.sow(SIZE).map(strand)
  let turn = 0, arrivals = 0, children = 0, immigrants = 0, skipped = 0

  const pick = pool => {
    const i = Math.floor(r.next() * pool.length)
    let j = Math.floor(r.next() * (pool.length - 1))
    if (j >= i) j++
    return [pool[i], pool[j]]
  }
  // the higher score wins a tournament, a tie by chance
  const wins = ([p, q]) => (p.score > q.score || (p.score === q.score && r.next() < 0.5) ? [p, q] : [q, p])

  function breed() {
    const pool = slots.filter(s => s.outs.length >= ELIGIBLE)
    if (pool.length < 2) return skipped++
    const [a] = wins(pick(pool)), [b] = wins(pick(pool)), [, loser] = wins(pick(pool))
    const loud = 2 ** ((G.rest(a.genes)[MUT] + G.rest(b.genes)[MUT]) / 2)
    let genes = cross(a.genes, b.genes, loud, G.V, r).genes
    if (task === "B" && r.next() < IMMIGRANTS) (genes = G.sow(1)[0]), immigrants++
    loser.gone = true
    slots[slots.indexOf(loser)] = strand(genes)
    children++
  }

  return {
    act(t, x, y) {
      const s = slots[turn++ % SIZE]
      return [G.threshold(s.genes, x, y), s]
    },
    answer(s, v) {
      // an outcome of a strand that has since been replaced is not scored, but it is an arrival
      if (!s.gone) {
        s.outs.push(v ?? 0)
        if (s.outs.length > LAST) s.outs.shift()
        s.score = s.outs.reduce((p, q) => p + q, 0) / s.outs.length
      }
      if (++arrivals % EVERY === 0) breed()
    },
    report: () => ({ children, immigrants, skipped, strands: slots.map(s => s.genes) }),
  }
}
