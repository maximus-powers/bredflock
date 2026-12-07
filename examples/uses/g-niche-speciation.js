// Multi-niche ecological coverage with per-place resource flows and evolvable phenotype marks (mark / markAlike).
// Four distinct ecological niches (regions of a 2D context space) each carry their own finite renewing resource flow.
// Cells decide where to forage (or act on niche context), carry a heritable mark (0..1), and mate assortatively by
// markAlike. When one niche shifts its target mid-run, its subpopulation adapts without wiping out the other niches.
import { fileURLToPath } from "node:url"
import { flock } from "@maximuspowers/bredflock"

export function run({ seed = 1, steps = 25_000 } = {}) {
  let s = seed
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647

  const niches = ["north", "east", "south", "west"]
  const targets = { north: 0.15, east: 0.40, south: 0.65, west: 0.90 }
  const flow = { north: 18, east: 18, south: 18, west: 18, default: 6 }

  const pop = flock({
    senses: ["x", "y"],
    acts: {
      niche: { base: 0.5, span: 0.5, min: 0, max: 1 },
      action: { base: 0.5, span: 0.5, min: 0, max: 1 },
    },
    appeal: "markAlike",
    flow,
    purse: 18,
    seed,
  })

  pop.sow(64, { energy: 4 })

  const placeOf = v => niches[Math.min(3, Math.floor(v * 4))]

  for (let t = 0; t < steps; t++) {
    if (t === Math.floor(steps / 2)) targets.east = 0.85   // mid-run ecological shift in one niche
    if (pop.size === 0) pop.sow(64, { energy: 4 })
    const cell = pop.ask()
    if (!cell) continue
    const x = rand(), y = rand()
    const out = cell.act({ x, y })
    const place = placeOf(out.niche)
    const err = Math.abs(out.action - targets[place])
    if (err > 0.35 && rand() < 0.25) cell.lost()
    else cell.home({ place, reward: Math.exp(-6 * err) })
  }

  const coverage = {}
  for (const name of niches) {
    const advice = pop.consult({ x: 0.5, y: 0.5 }, { place: name, eldest: 6 })
    coverage[name] = {
      target: targets[name],
      consulted: advice ? Number(advice.action.toFixed(3)) : null,
      error: advice ? Number(Math.abs(advice.action - targets[name]).toFixed(3)) : null,
    }
  }
  const { living, births, starved, lost } = pop.census()
  return { pop, report: { living, births, starved, lost, coverage } }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.dir(run().report, { depth: 4 })
