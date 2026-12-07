// The population on the task (PROTOCOL.md 4.3), shared by F, F+, S, I, P and C. At each trial the package hands out a cell by
// its own rule; if none is free, the read-out acts and its outcome reaches no cell. A signal comes home as the reward, a loss
// as lost(). Every answer is in one place. Below 2 living cells the harness sows 50, counted. The full neutral shadow runs
// inside through bredflock/measures wherever the measures accept the build, and changes nothing in the run.

import { flock } from "@maximuspowers/bredflock"
import { measures } from "@maximuspowers/bredflock/measures"
import { read } from "../../../../../src/strand.js"
import { LAWS } from "../../../../../src/life.js"
import { vocabulary } from "../../../../../src/shadow.js"
import { HOST } from "../shared.js"

export const FLOW = 101 // set once by the calibration of 4.6 (calibrate.js, calibration.json), frozen by the amendment of 2026-12-06
export const SOW = 50, WINDOW = 10_000

// `sown` is passed to every sowing: a host that keeps a payload (arm C) must give each sown cell its own
export function population({ seed, flow = FLOW, extra = {}, sown = {}, measured = true, trials = 0 }) {
  if (!(typeof flow === "number" && flow >= 0)) throw new Error("the flow is not set: run the calibration of PROTOCOL.md 4.6 first")
  const pop = flock({ ...HOST, ...extra, flow, seed })
  pop.sow(SOW, sown)
  // the measures draw from a source of their own: at the population's seed their shadows would replay its draws
  const m = measured ? measures(pop, { seed: seed + 2 ** 32 }) : null
  // Choosiness at rest is read by the harness too, under the run's own test build, so that a run the measures refuse still
  // reports it. Fresh genes change no reading, and the vocabulary refuses that build, so it is read without it.
  const record = pop.toJSON().record, { V, test } = vocabulary({ ...record, test: record.test?.fresh ? undefined : record.test })
  const CHOOSY = V.act.get("choosy")
  const ints = v => v.genes.map(([s, a, w]) => [V.sense.get(s), V.act.get(a), Math.round(w * 127)])
  const living = new Uint16Array(trials)
  const windows = []
  let last = pop.census(), consulted = 0, stale = 0, n = 0

  function close(t) {
    const c = pop.census(), cells = [...pop.cells()].map(ints)
    const d = k => c[k] - last[k]
    windows.push({
      trials: t,
      living: c.living,
      births: d("births"), refused: d("refused"), poor: d("poor"), meetings: d("meetings"),
      lost: d("lost"), starved: d("starved"), unanswered: d("unanswered"), sowings: d("sowings"),
      genes: c.meanGenes,
      choosy: cells.length ? cells.reduce((s, g) => s + read(g, null, V, test)[CHOOSY], 0) / cells.length : null,
      measures: m ? m.close() : null,
    })
    last = c
  }

  return {
    pop,
    living,
    act(t, x, y) {
      if (t > 0 && t % WINDOW === 0) close(t)
      if (pop.size < 2) pop.sow(SOW, sown)
      if (t < living.length) living[t] = Math.min(65535, pop.size)
      n = t + 1
      const cell = pop.ask()
      if (cell) return [cell.act({ x, y }).threshold, cell]
      consulted++
      return [pop.consult({ x, y }).threshold, null]
    },
    answer(cell, v) {
      if (!cell) return
      // a cell the package has closed as unanswered is dead; its outcome reaches no one
      if (!pop.view(cell.id)) return stale++
      v === null ? cell.lost() : cell.home({ reward: v })
    },
    report() {
      close(n)
      // each strand with the built-in senses its cell would act with next, so that the floor scores it as the cell acted
      const strands = [...pop.cells()].map(v => ({ genes: ints(v), age: v.answers / (v.answers + LAWS.age), rich: v.energy / (v.energy + record.rich) }))
      return { flow, consulted, stale, census: pop.census(), windows, strands }
    },
  }
}
