// I, inert genes: only the sown genes are read, always -> threshold and always -> choosy (the package's test build inert).

import { population } from "./population.js"

export default ({ seed, trials }) =>
  population({ seed, trials, extra: { test: { inert: [["always", "threshold"], ["always", "choosy"]] } } })
