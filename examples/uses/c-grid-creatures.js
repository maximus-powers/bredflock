// Use (c) of docs/use-cases.md: creatures on a grid. There is no task. Each tick every creature senses the food near it, the
// crowd and the hazards, and moves or stays. Stepping on a hazard is a loss. Food eaten is the weight, over a constant total,
// so that a meal is an absolute amount. A move costs more than standing still. A tile is a place, so creatures meet where they
// stand, and a child is born where its first parent stands. Because a place holds the last creature to answer there, the host
// answers those that stayed before those that moved. The world, a 16 by 16 torus with food that regrows and ten hazards, is
// made up. It shows the calls; it is not evidence that the method works.
import { fileURLToPath } from "node:url"
import { flock } from "@maximuspowers/bredflock"

export function run({ seed = 3, ticks = 600 } = {}) {
  let s = seed
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  const W = 16, food = new Float64Array(W * W).fill(1), hazard = new Set()
  while (hazard.size < 10) hazard.add(Math.floor(rand() * W * W))
  const at = (x, y) => ((y + W) % W) * W + ((x + W) % W)
  const near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => hazard.has(at(x + dx, y + dy)))

  const pop = flock({
    senses: ["foodHere", "foodE", "foodN", "crowd", "hazardNear"],
    acts: { east: { base: 0, span: 0.7, min: -1, max: 1 }, north: { base: 0, span: 0.7, min: -1, max: 1 } },
    flow: 1, purse: 20, rich: 6, seed,
    reward: { weight: c => c.payload.ate, total: () => 1 },
    tariff: { act: c => 0.2 + c.genes.length / 64 + (c.payload.moved ? 0.3 : 0), child: () => [3, 3] },
    birth: ({ a }) => ({ x: a.payload.x, y: a.payload.y, ate: 0, moved: false }),
  })
  // sown with genes of the host's choosing: a drift of any direction, and choosiness from 0 to 8, below the default
  const genes = () => [["always", "east", 2 * rand() - 1], ["always", "north", 2 * rand() - 1], ["always", "choosy", -rand()]]
  const spot = () => ({ x: Math.floor(rand() * W), y: Math.floor(rand() * W), ate: 0, moved: false })
  const scatter = () => pop.sow(60, { genes, energy: 6, payload: spot })
  scatter()

  const history = []
  for (let t = 0; t < ticks; t++) {
    const turn = [], crowd = new Map()
    for (let c; (c = pop.ask()); ) turn.push({ c, p: pop.view(c.id).payload })
    for (const { p } of turn) crowd.set(at(p.x, p.y), (crowd.get(at(p.x, p.y)) ?? 0) + 1)
    for (const u of turn) {
      const { x, y } = u.p
      const { east, north } = u.c.act({
        foodHere: food[at(x, y)], foodE: food[at(x + 1, y)], foodN: food[at(x, y - 1)],
        crowd: Math.min(1, (crowd.get(at(x, y)) - 1) / 4), hazardNear: near(x, y) ? 1 : 0,
      })
      const dx = Math.abs(east) > 1 / 3 ? Math.sign(east) : 0, dy = Math.abs(north) > 1 / 3 ? -Math.sign(north) : 0
      u.p.moved = dx !== 0 || dy !== 0
      u.p.x = (x + dx + W) % W, (u.p.y = (y + dy + W) % W)
    }
    turn.sort((u, v) => u.p.moved - v.p.moved)                            // those that stayed answer first
    for (const { c, p } of turn) {
      const i = at(p.x, p.y)
      if (hazard.has(i)) { c.lost(); continue }
      p.ate = Math.min(food[i], 1), (food[i] -= p.ate)
      c.home({ place: i })
    }
    for (let i = 0; i < food.length; i++) food[i] = Math.min(1, food[i] + 0.1)
    if (pop.size === 0) scatter()                                          // the host's call, counted
    const moving = turn.filter(u => u.p.moved).length / Math.max(1, turn.length)
    if (t % 100 === 99) history.push({ tick: t + 1, living: pop.size, moving: +moving.toFixed(2) })
  }

  const { births, lost, starved, refused, poor, sowings, meanGenes } = pop.census()
  const report = { history, births, "lost to hazards": lost, starved, "meetings refused": refused, "pairs too poor": poor }
  return { pop, report: { ...report, sowings, "mean genes": +meanGenes.toFixed(2) } }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.dir(run().report, { depth: 3 })
