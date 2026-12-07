// F+, "origin-world tariffs" (secondary): F with the origin world's act tariff and purse, built as a host world exactly as
// boundary.md builds them. The act costs the default times 1 + answers survived / 300, plus 1% of the cell's energy (aging
// and the cost of holding energy). The purse is 8,000 / 3,600 times the default price of a child, taken at the strand of a
// sown cell (two genes): 3 (1 + 2/64). A child's price stays the default, three times its first act.

import { population } from "./population.js"

const fare = c => 1 + c.genes.length / 64
export const PURSE = (8_000 / 3_600) * 3 * (1 + 2 / 64)

export default ({ seed, trials }) =>
  population({ seed, trials, extra: { purse: PURSE, tariff: { act: c => fare(c) * (1 + c.answers / 300) + 0.01 * c.energy } } })
