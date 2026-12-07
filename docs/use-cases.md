# Use cases

Five hosts far from the origin project and from each other, written against the interface to test whether its concepts are
general. Each section gives the use in a paragraph, about a dozen lines of host code on the settled interface, the concepts it
needs, and a plain line on whether this algorithm is the right tool for it against the ordinary methods that
[`limits.md`](limits.md) names. None of these hosts has been run, because the package does not exist yet. None is evidence
that the method works. What each one found against the first version of the interface, and what was decided, is in
[`boundary.md`](boundary.md), sections 2 and 3, and [`ledger.md`](ledger.md). Ledgers: **established**, **adapted**, **ours**.
Each host as a use is **[ours]**.

## (a) A request policy

A live service makes calls to its backends. Each call is handled by one cell, whose acts are a timeout, a number of retries
and a delay before a hedged second request. A call that fails while the backend is healthy loses its cell. A call that comes
back is weighted by how far under the latency target it came. Answers arrive late and out of order. The place is the backend,
so policies meet those that served the same backend. A call cancelled by its client, or made during an outage, is the cell's
fault in neither direction, and the host answers it with a weight of zero in a place of its own. The population's size is held
above the number of calls in flight by a controller on the flow.

```js
const pop = flock({ senses: { queue: [0, 512], hour: [0, 24], kb: [0, 2048] },
  acts: { timeout: { base: 800, span: 600, min: 50, max: 10_000 }, retries: { base: 1, span: 1.5, min: 0, max: 5 } },
  flow: 900, purse: 60, ttl: Infinity, seed: 42,
  tariff: { act: c => 0.5 + 0.5 * c.payload.attempts + c.genes.length / 64 },
  birth: () => ({ attempts: 1 }) })                                             // a child is billed as one attempt until it has flown
pop.sow(512, { payload: () => ({ attempts: 1 }) })
async function send(req, senses) {
  const cell = pop.ask(); if (!cell) return call(req, pop.consult(senses))     // no free cell: the read-out serves it
  const p = pop.view(cell.id).payload, r = await call(req, cell.act(senses))
  p.attempts = r.attempts                                                     // the next fare bills this call's attempts
  if (r.cancelled || outage()) cell.home({ reward: 0, place: {} })            // counts for nothing
  else if (r.ok) cell.home({ reward: Math.max(0, 1 - r.ms / 1200), place: req.backend })
  else cell.lost()
}
setInterval(() => { pop.flow *= pop.size < 512 ? 1.05 : 0.99 }, 10_000)
```

**Concepts.** Loss, reward (a weight with the answer), flow (and its changes), tariff (act), senses, acts, payload, sowing,
meeting (places). Not the child tariff, the appeal or the `meet` hook: the defaults serve.

**Is it the right tool?** Probably not. With a score per call and a drifting workload over a few settings, sliding-window or
discounted UCB and Thompson sampling come with regret bounds for changing rewards, and this algorithm has none (Garivier and
Moulines 2011; Russo et al. 2018) **[established]** for the baselines. Its only case is a workload that drifts in ways a
fixed set of arms does not cover, and Task B of [`PROTOCOL.md`](experiments/001-against-ordinary-methods/PROTOCOL.md) is the
test of that. It must not decide anything whose single failure is costly ([`limits.md`](limits.md), section 3).

## (b) Detectors with late verdicts

Each event in a stream of account events is looked at by many cells. A cell whose suspicion passes a line flags the event for
an analyst, and stays in flight until the verdict comes, days later. A refuted flag is a loss. A confirmed one comes home. A cell
that does not flag comes home at once. A flag that goes stale with no verdict counts for nothing. Credit arrives after the
answer, so the cell's weight is read from the verdicts kept in its payload. A flag costs an analyst's time and silence almost
nothing, so the act tariff bills the last flag.

```js
const pop = flock({ senses: ["newDevice", "geoJump", "velocity", "failedLogins"],
  acts: { suspicion: { base: 0.2, span: 0.4, min: 0, max: 1 } }, flow: 2_000, purse: 30, ttl: Infinity,
  reward: { weight: c => 0.05 + c.payload.confirmed / (1 + c.payload.flags) },
  tariff: { act: c => (c.payload.flagged ? 4 : 0.1) + c.genes.length / 64 },
  birth: () => ({ flags: 0, confirmed: 0, flagged: false }) })
function onEvent(ev) {
  for (let i = 0, cell; i < 64 && (cell = pop.ask()); i++) {
    const p = pop.view(cell.id).payload, flag = cell.act(ev.features).suspicion > 0.5
    p.flagged = flag; if (!flag) { cell.home(); continue }
    p.flags++
    analysts.push(ev, v => v === "confirmed" ? (p.confirmed++, cell.home())
      : v === "refuted" ? cell.lost() : cell.home({ place: {} }))       // stale: weight read as usual; no meeting
  }
}
```

The sketch leaves out the sowing and the seed. The default sowing keeps each act within half a span of its base, so `suspicion`
would stay between 0 and 0.4 and never pass the line at 0.5: measured, no flag in 6,000 events. A host whose decision lies
further out than that sets the base there or sows genes of its own, as the example host does.

**Concepts.** Loss, reward (a weight function over the payload), flow, tariff (act), senses, acts, payload, sowing. A stale flag
still earns the cell's usual weight here: a host that wants it to earn nothing keeps a flag in the payload that its weight reads.

**Is it the right tool?** No. The verdicts are rare, slow and shaped by an adversary, and a learner that adapts to what it sees
can be steered by what it is shown (Kloft and Laskov 2012, abstract) **[established]**. The ordinary methods are rules and
thresholds a person sets, with an online detector such as Kitsune or plain statistics for anomalies ([`limits.md`](limits.md),
section 1). The read-out is also wrong here: the eldest cells are the ones that never flag. [`applications.md`](applications.md),
section 3, gives the only safe shape for an experiment of this kind.

## (c) Creatures on a grid

Creatures live on a 64 by 64 grid with food that regrows and hazards. There is no task. Each tick every creature senses the
food near it, the crowd and the hazards, and moves or stays. Stepping on a hazard is a loss. Food eaten is the weight, over a
constant total, so that a meal is an absolute amount. A move costs more than standing still. A tile is a place, so creatures meet
where they stand, and a child is born where its first parent stands. Because a place holds the last creature to answer there,
the host answers those that stayed before those that moved.

```js
const pop = flock({ senses: ["foodHere", "foodE", "foodN", "crowd", "hazardNear"],
  acts: { east: { base: 0, span: 0.7, min: -1, max: 1 }, north: { base: 0, span: 0.7, min: -1, max: 1 } },
  flow: 1, purse: 20, rich: 6, seed: 3,
  reward: { weight: c => c.payload.ate, total: () => 1 },
  tariff: { act: c => 0.2 + c.genes.length / 64 + (c.payload.moved ? 0.3 : 0), child: () => [3, 3] },
  birth: ({ a }) => ({ x: a.payload.x, y: a.payload.y, ate: 0, moved: false }) })
function tick() {
  const turn = []; for (let c; (c = pop.ask()); ) turn.push({ c, p: pop.view(c.id).payload })
  for (const t of turn) step(t.p, t.c.act(sense(t.p)))                // moves, and sets p.moved
  turn.sort((u, v) => u.p.moved - v.p.moved)
  for (const t of turn) hazard(t.p) ? t.c.lost() : (eat(t.p), t.c.home({ place: tile(t.p) }))
}
```

**Concepts.** Loss, reward (a weight over a constant total), flow, purse, tariff (act and child), senses, acts, payload, birth,
sowing, meeting (places), and the default appeal `unlike`, under which a creature
refuses only a mate that is an exact copy of itself and prefers no other.

**Is it the right tool?** For this, yes in kind. A world with no task, where what is studied is what the population does, is
the use [`applications.md`](applications.md), sections 2.1 and 2.4, names as honest today. Its nearest relatives are PolyWorld
and Echo (Yaeger 1994; Hraber, Jones and Forrest 1997) **[established]**, and like them it promises no complex structure: rich
rules did not give Echo rich behavior (Smith and Bedau 2000). What the package adds is the measures against a neutral shadow,
which say whether anything seen was selected ([`measures.md`](measures.md)).

## (d) Prompts and a slow judge

A population of prompts for a summarizing task. The prompt's text is the payload. The genes set how the prompt is used (a
temperature, a number of examples) and how a child's text is mixed from its parents' (an act read at the birth). A slow, noisy
judge scores each output, and a cell's weight is the mean of its last five scores. Nothing is ever lost: bad prompts starve.
Two prompts meet in one place, and each judges the other by how unlike their texts are. A judge that times out is not the
prompt's fault, and that call counts for nothing.

```js
const pop = flock({ senses: { docLen: [0, 20_000], novel: [0, 1] }, appeal: "novel",
  acts: { temperature: { base: 0.7, span: 0.3, min: 0, max: 1.5 }, mix: { base: 0.5, span: 0.4, min: 0, max: 1 } },
  flow: 5, purse: 40, seed: 11,
  meet: (a, b) => { const d = 1 - jaccard(a.payload.text, b.payload.text); return [{ novel: d }, { novel: d }] },
  birth: ({ a, b }) => ({ text: splice(a.payload.text, b.payload.text, a.acts.mix), scores: [], tokens: 0 }),
  reward: { weight: c => mean(c.payload.scores.slice(-5), 0.5) },
  tariff: { act: c => 0.2 + c.payload.tokens / 4_000, child: ({ child }) => 1 + child.payload.text.length / 1_000 } })
async function one(task) {
  const cell = pop.ask(); if (!cell) return
  const p = pop.view(cell.id).payload, out = await complete(p.text, task, cell.act({ docLen: task.doc.length }))
  p.tokens = out.tokens
  try { p.scores.push(await judge(task, out.text)); cell.home() } catch { cell.home({ place: {} }) }
}
```

**Concepts.** Reward (a weight function), flow, purse, tariff (act and child), senses, acts (one read at a birth), consent (a
named appeal, with the `meet` hook), payload, birth, sowing. Not loss: here starvation is the only death. The result is the
eldest prompts' texts, read through `pop.cells()`. A judge timeout still reads the cell's last scores as its weight here. A host
that wants it to earn nothing flags it in the payload. A better crossing of two texts needs a model call, which no hook may make.
The host rewrites the child's text before its first act, and that rewrite is its own variation, which the measures do not see.

**Is it the right tool?** Probably not. Each trial is a costly judged call with a scalar score, which is the first row of
[`limits.md`](limits.md), section 1: methods that spend every trial on finding the answer, such as Optuna's TPE or a bandit over
candidate prompts, should win, and this algorithm spends trials on keeping a population alive. Its case would be a judge whose
standard shifts, so that a living population has something to track.

## (e) Two islands

One population spread over two processes of a load shedder, each cell deciding per request whether to shed it. The host was
chosen to break the interface: it saves and restores after a crash, tries to pass migrants between the islands, and adds a
sense in a new release. On the settled interface, the islands are two separate populations. Cells in flight when a process
crashed are restored in flight and answered at once as counting for nothing. A new sense starts a new run, sown from the
strands of the old one.

```js
const pop = saved ? flock.from(saved, options) : flock(options)
if (!saved) pop.sow(128, { payload: () => ({ from: ME }) })
for (const v of [...pop.cells()]) pop.cell(v.id)?.home({ reward: 0, place: {} })     // the requests died with the crash
setInterval(() => store.put(`pop-${ME}`, pop.toJSON()), 30_000)
function decide(req) {
  const cell = pop.ask(); if (!cell) return pop.consult(req.load).shed > 0.5
  const shed = cell.act(req.load).shed > 0.5
  req.onDone(ok => ok ? cell.home({ reward: shed ? 0.3 : 1 }) : cell.lost())
  return shed
}
function upgrade(newOptions) {                                     // a new vocabulary is a new run
  const strands = [...pop.cells()].map(v => v.genes), next = flock(newOptions)
  next.sow(128, { genes: i => strands[i % strands.length] }); return next
}
```

**Concepts.** Loss, reward (a weight with the answer), flow, senses, acts, payload, sowing, saving and restoring, `pop.cells()`.
Migration is not supported: done by `lost()` and `sow()`, it records a death and a sowing that did not happen, makes the
migrant's energy from nothing on the far side, and cuts its line of descent. The `"sown"` event marks such a copy when the strand
is still alive anywhere in the same population, which across islands it is not.

**Is it the right tool?** This is a stress test, not a use. Shedding load on two signals is a threshold that a person or a
simple controller sets. The test showed where the interface had to say what happens after a crash, and where a long-lived
service will find the rule of one history costly ([`limits.md`](limits.md), section 6).

## What the five share

Loss, the flow, the act tariff, payload, sowing and the purse were used by nearly every host. Places, a weight computed from
the payload or the population, a named appeal with the `meet` hook, and acts read at a birth were each used by at least one,
which is what kept them in the package. No host used pay for the time an act took, which is why it left law 2. Four hosts
wanted an answer that counts for nothing and composed it from `home`. Four priced an act by what it did and kept that fact in
the payload. No host wanted marks or groups that split.
