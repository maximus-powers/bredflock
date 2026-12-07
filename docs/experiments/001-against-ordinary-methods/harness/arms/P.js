// P, random pairing: an arriving cell meets a living cell drawn uniformly, by the package's test build { anyone: true }. No
// use of places or of the meet hook can build it: a cell is held in a place only after an answer of its own, and the
// arriving cell takes the place of the cell it met, so a cell just met or not yet answered could be met by no one.

import { population } from "./population.js"

export default ({ seed, trials }) => population({ seed, trials, extra: { test: { anyone: true } } })
