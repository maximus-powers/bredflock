// Use (b) of docs/use-cases.md: detectors with late verdicts. Each event in a stream is looked at by a few cells. A cell whose
// suspicion passes one half flags the event and stays in flight until its verdict comes, hundreds of events later. A refuted
// flag is a loss, a confirmed one comes home, a stale one counts for nothing, and a cell that does not flag comes home at
// once. Credit arrives after the answer, so the weight is read from the verdicts kept in the payload. A flag costs an
// analyst's time and silence almost nothing, so the act tariff bills the last flag. The stream is made up: 3% of events are
// bad, and most of those show a new device together with a jump in place. The default sowing would never flag here (suspicion
// stays within half a span of its base), so the host sows genes from the features. Silence is cheap and never refuted, so
// expect flagging to die out, as use-cases.md warns. It shows the calls; it is not evidence that the method works.
import { fileURLToPath } from "node:url"
import { flock } from "@maximuspowers/bredflock"

export function run({ seed = 7, events = 6_000, lookers = 8 } = {}) {
  let s = seed
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  function event() {
    const bad = rand() < 0.03, odd = () => (bad && rand() < 0.8 ? 0.6 + 0.4 * rand() : rand() ** 3)
    return { bad, features: { newDevice: odd(), geoJump: odd(), velocity: rand(), failedLogins: rand() ** 2 } }
  }

  const fresh = () => ({ flags: 0, confirmed: 0, flagged: false })
  const pop = flock({
    senses: ["newDevice", "geoJump", "velocity", "failedLogins"],
    acts: { suspicion: { base: 0.2, span: 0.4, min: 0, max: 1 } },
    flow: 12, purse: 30, ttl: Infinity, seed,
    reward: { weight: c => 0.05 + c.payload.confirmed / (1 + c.payload.flags) },
    tariff: { act: c => (c.payload.flagged ? 4 : 0.1) + c.genes.length / 64 },
    birth: fresh,
  })
  // the host sows what it guesses: a few genes from the features to suspicion, of strengths drawn by its own randomness
  const guess = () => [["always", "choosy", 0], ...["newDevice", "geoJump", "velocity"].map(f => [f, "suspicion", 2 * rand() - 1])]
  pop.sow(100, { genes: guess, payload: fresh })

  const desk = [], tally = { confirmed: 0, refuted: 0, stale: 0, caught: 0, bad: 0 }
  const fifths = Array.from({ length: 5 }, () => ({ flags: 0, confirmed: 0, refuted: 0 }))
  for (let t = 0; t < events; t++) {
    while (desk.length && desk[0].due <= t) {                                  // the analysts' verdicts, in order of arrival
      const { cell, bad, fifth } = desk.shift(), p = pop.view(cell.id).payload
      if (rand() < 0.1) tally.stale++, cell.home({ place: {} })               // stale: no verdict, no meeting
      else if (bad) tally.confirmed++, fifths[fifth].confirmed++, p.confirmed++, cell.home()
      else tally.refuted++, fifths[fifth].refuted++, cell.lost()
    }
    const ev = event()
    let flagged = false
    for (let i = 0, cell; i < lookers && (cell = pop.ask()); i++) {
      const p = pop.view(cell.id).payload, flag = cell.act(ev.features).suspicion > 0.5
      p.flagged = flag
      if (!flag) { cell.home(); continue }
      const fifth = Math.floor((5 * t) / events)
      p.flags++, fifths[fifth].flags++, (flagged = true)
      desk.push({ cell, bad: ev.bad, fifth, due: t + 200 + Math.floor(rand() * 800) })
      desk.sort((x, y) => x.due - y.due)
    }
    tally.bad += ev.bad, (tally.caught += ev.bad && flagged)
    if (pop.size === 0) pop.sow(100, { genes: guess, payload: fresh })   // the host's call, counted
  }

  const { living, births, lost, starved, sowings } = pop.census()
  return {
    pop,
    report: {
      events, "bad events": tally.bad, "bad events flagged": tally.caught,
      "flags, by fifth of the run": fifths.map(f => f.flags),
      "verdicts: confirmed": tally.confirmed, refuted: tally.refuted, stale: tally.stale,
      "judged flags confirmed, by fifth": fifths.map(f => `${f.confirmed} of ${f.confirmed + f.refuted}`),
      living, births, lost, starved, sowings,
    },
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(run().report)
