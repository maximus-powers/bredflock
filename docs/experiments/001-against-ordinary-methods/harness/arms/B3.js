// B3, sliding-window Thompson sampling: B2 on the outcomes of trials issued within the last 5,000 trials (the window of
// Garivier and Moulines 2011).

import { thompson } from "./B2.js"

export default ({ seed }) => thompson({ seed, window: 5_000 })
