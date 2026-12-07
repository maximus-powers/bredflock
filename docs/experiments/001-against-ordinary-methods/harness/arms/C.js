// C, "a host that names an appeal" (secondary; a host's choice, not the package's default). F with one thing a host may add
// through the documented interface (interface.md: `senses`, `appeal`, `meet`, `birth`, payloads) and nothing else. Under
// the default appeal, which refuses only a copy, choosiness acts on nothing in F; here it acts on what the host tells a cell
// of its mate. The host declares one more sense, `earned` in [0, 1], names it as the appeal, and at a meeting tells each
// cell the other's last delivered reward, kept in the cell's payload. A cell with no reward yet reads 0.5; a sown cell's and
// a child's payload start with none. The flow, the sowing and the measures' windows are F's (amendment of 2026-12-06).

import { population } from "./population.js"
import { HOST } from "../shared.js"

export const UNKNOWN = 0.5

export default ({ seed, trials, measured = true }) => {
  let unknown = 0 // how often a mate with no reward yet was told: under places it should be never, since a held cell answered
  const earned = view => {
    const r = view.payload.reward
    if (r === undefined) unknown++
    return r ?? UNKNOWN
  }
  const p = population({
    seed, trials, measured,
    extra: {
      senses: [...HOST.senses, "earned"],
      appeal: "earned",
      meet: (a, b) => [{ earned: earned(b) }, { earned: earned(a) }],
      birth: () => ({}),
    },
    sown: { payload: () => ({}) },
  })
  const { answer, report } = p
  return {
    ...p,
    // The reward is kept before home(), so that the cell meets as one whose reward has been delivered. A reward above 1
    // (signal plus noise) is told as it is, and the package clamps it to 1 and counts it in the census as `clamped`.
    answer(cell, v) {
      if (cell && v !== null) {
        const view = p.pop.view(cell.id)
        if (view) view.payload.reward = v
      }
      answer(cell, v)
    },
    report: () => ({ ...report(), unknown }),
  }
}
