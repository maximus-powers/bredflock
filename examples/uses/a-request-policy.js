// Use (a) of docs/use-cases.md: a request policy. Each call to a backend is handled by one cell, whose acts are a timeout
// and a number of retries. A call that fails while its backend is healthy loses its cell. One that comes back is weighted by
// how far under the latency target it came. A call cancelled by its client, or made in an outage, counts for nothing. The
// backends are made up: an attempt usually answers in tens of milliseconds and now and then hangs, and backend B is down for
// five seconds. This shows the calls on a world small enough to run. It is not evidence that the method works.
import { fileURLToPath } from "node:url"
import { flock } from "@maximuspowers/bredflock"

export function run({ seed = 42, seconds = 60, rate = 400 } = {}) {
  let s = seed
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  const backends = { A: { ms: 30, hang: 0.08 }, B: { ms: 90, hang: 0.15 } }
  const down = (b, now) => b === "B" && now > 20_000 && now < 25_000

  // one call under a policy: attempts until one answers within the timeout, or the retries run out
  function call(b, now, inflight, { timeout, retries }) {
    let ms = 0, attempts = 0
    for (const tries = 1 + Math.round(retries); attempts < tries; ) {
      attempts++
      const took = down(b, now) || rand() < backends[b].hang ? Infinity : backends[b].ms * (1 + inflight / 100) * -Math.log(1 - rand())
      if (took <= timeout) return { ok: true, ms: ms + took, attempts }
      ms += timeout
    }
    return { ok: false, ms, attempts }
  }

  const pop = flock({
    senses: { inflight: [0, 256], slow: [0, 1] },
    acts: { timeout: { base: 800, span: 600, min: 50, max: 10_000 }, retries: { base: 1, span: 1.5, min: 0, max: 5 } },
    flow: 150, purse: 60, ttl: Infinity, seed,
    tariff: { act: c => 0.5 + 0.5 * c.payload.attempts + c.genes.length / 64 },   // the next fare bills this call's attempts
    birth: () => ({ attempts: 1 }),
  })
  pop.sow(128, { payload: () => ({ attempts: 1 }) })

  const waiting = [], tally = { calls: 0, byReadout: 0, failed: 0, early: [], late: [] }
  for (let now = 0, next = 10_000; now < seconds * 1000; now += 1000 / rate) {
    for (let i = waiting.length - 1; i >= 0; i--) {
      const w = waiting[i]
      if (w.due > now) continue
      waiting.splice(i, 1)
      pop.view(w.cell.id).payload.attempts = w.r.attempts
      if (w.cancelled || down(w.b, w.at)) w.cell.home({ reward: 0, place: {} })         // counts for nothing
      else if (w.r.ok) w.cell.home({ reward: Math.max(0, 1 - w.r.ms / 1200), place: w.b })
      else w.cell.lost()
    }
    if (now >= next) (next += 10_000), (pop.flow *= pop.size < 2 * waiting.length ? 1.05 : 0.99)
    if (pop.size === 0) pop.sow(128, { payload: () => ({ attempts: 1 }) })              // the host's call, counted

    const b = rand() < 0.5 ? "A" : "B", senses = { inflight: waiting.length, slow: b === "B" ? 1 : 0 }
    const cell = pop.ask()
    tally.calls++
    if (!cell) {                                                                         // no free cell: the read-out serves it
      tally.byReadout++
      call(b, now, waiting.length, pop.consult(senses) ?? { timeout: 800, retries: 1 })
      continue
    }
    const r = call(b, now, waiting.length, cell.act(senses))
    tally.failed += !r.ok
    if (now < 10_000) tally.early.push(r.ms)
    if (now >= (seconds - 10) * 1000) tally.late.push(r.ms)
    waiting.push({ cell, b, r, at: now, due: now + r.ms, cancelled: rand() < 0.02 })
  }

  const mean = xs => Math.round(xs.reduce((x, y) => x + y, 0) / Math.max(1, xs.length))
  const { living, births, lost, starved, sowings, flow } = pop.census()
  const policy = slow => Object.entries(pop.consult({ inflight: 40, slow }) ?? {}).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(", ")
  return {
    pop,
    report: {
      calls: tally.calls, "served by the read-out": tally.byReadout, "calls that failed": tally.failed,
      "mean ms of a call, first 10 s": mean(tally.early), "mean ms of a call, last 10 s": mean(tally.late),
      living, births, lost, starved, sowings, flow: Math.round(flow),
      "the eldest cells' policy for A": policy(0), "for B": policy(1),
    },
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(run().report)
