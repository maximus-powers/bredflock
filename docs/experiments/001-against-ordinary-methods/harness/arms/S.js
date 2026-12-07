// S, the no-heredity shadow: every child's genes drawn fresh, as a sown cell's are (the package's test build { fresh: true }).
// The measures refuse this build, since it has nothing to inherit, so S runs without them (amendment of 2026-12-06).

import { population } from "./population.js"

export default ({ seed, trials }) => population({ seed, trials, extra: { test: { fresh: true } }, measured: false })
