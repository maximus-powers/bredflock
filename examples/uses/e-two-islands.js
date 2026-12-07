// Use (e) of docs/use-cases.md: two islands, a host chosen to break the interface. Two processes of a load shedder each keep a
// population, and each cell decides per request whether to shed it. The islands stay two populations: no cell moves between
// them. Each saves itself as text every 2,000 requests. East crashes once and is restored from its last save; the cells that
// were in flight then are answered at once as counting for nothing. Later a release adds a sense, the save is refused under
// the new vocabulary, and each island starts a new run sown from the strands of the old one. The load is made up, and the
// host sows genes that read the cpu. It shows the calls; it is not evidence that the method works.
import { fileURLToPath } from "node:url"
import { flock } from "@maximuspowers/bredflock"

export function run({ seed = 1, requests = 30_000 } = {}) {
  let s = seed
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  const options = (n, senses) => ({ senses, acts: { shed: { base: 0.1, span: 0.6, min: 0, max: 1 } }, flow: 60, purse: 60, seed: seed + n })
  const v1 = { cpu: [0, 1], queue: [0, 1_000] }, v2 = { ...v1, p99: [0, 2_000] }
  const island = (name, n) => ({ name, n, v: v1, pop: flock(options(n, v1)), waiting: [], saved: null, log: [], extinct: 0 })
  const islands = [island("east", 0), island("west", 1)]
  const genes = () => [["always", "shed", 2 * rand() - 1], ["cpu", "shed", 2 * rand() - 1], ["always", "choosy", 2 * rand() - 1]]
  for (const i of islands) i.pop.sow(128, { genes })

  for (let t = 0; t < requests; t++) {
    for (const i of islands) {
      const { pop, waiting } = i
      for (let k = waiting.length - 1; k >= 0; k--) {
        const w = waiting[k]
        if (w.due > t) continue
        waiting.splice(k, 1)
        w.ok ? w.cell.home({ reward: w.shed ? 0.3 : 1 }) : w.cell.lost()
      }
      if (pop.size === 0) i.extinct++, pop.sow(128, { genes })                 // the host's call, counted
      const hot = (Math.sin(t / 900 + i.n) + 1) / 2, load = { cpu: hot * (0.8 + 0.2 * rand()), queue: 1_000 * hot * rand(), p99: 2_000 * hot }
      const senses = Object.fromEntries(Object.keys(i.v).map(k => [k, load[k]])), cell = pop.ask()
      const shed = cell ? cell.act(senses).shed > 0.5 : pop.consult(senses)?.shed > 0.5
      const ok = shed || load.cpu < 0.7 || rand() < 0.5                    // a request let through under load may fail
      if (cell) waiting.push({ cell, shed, ok, due: t + 1 + Math.floor(rand() * 30) })
      if (t % 2_000 === 0) i.saved = JSON.stringify(pop.toJSON())
    }

    if (t === Math.floor(requests / 3) + 777) {                                // east crashes and comes back from its last save
      const east = islands[0], before = east.pop.answers
      east.pop = flock.from(JSON.parse(east.saved), options(0, v1)), (east.waiting = [])
      for (const v of [...east.pop.cells()]) east.pop.cell(v.id)?.home({ reward: 0, place: {} })   // died with the crash
      east.log.push(`${t}: crashed at answer ${before}, restored at answer ${east.pop.answers}`)
    }
    if (t === Math.floor(requests / 2)) for (const i of islands) {       // release 2 adds the sense p99: a new run
      try { flock.from(JSON.parse(i.saved), options(i.n, v2)) } catch (e) { i.log.push(`${t}: ${e.message}`) }
      const strands = [...i.pop.cells()].map(v => v.genes)
      i.pop = flock(options(i.n, v2)), (i.waiting = []), (i.v = v2)
      i.pop.sow(128, { genes: k => strands[k % strands.length] })
      i.log.push(`${t}: a new run sown from ${strands.length} strands`)
    }
  }

  const report = {}
  for (const { name, pop, log, extinct } of islands) {
    const { living, births, lost, starved, sowings } = pop.census()
    const at = cpu => pop.consult({ cpu, queue: 1_000 * cpu, p99: 2_000 * cpu })?.shed.toFixed(2)
    report[name] = { log, "extinctions over both runs": extinct, "the run since the release": { living, births, lost, starved, sowings } }
    report[name]["the eldest cells' shed at cpu 0.2 and 0.9"] = [at(0.2), at(0.9)]
  }
  return { pop: islands.map(i => i.pop), report }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.dir(run().report, { depth: 4 })
