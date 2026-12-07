# bredflock

Evolution without a fitness function. A population of small cells lives inside your running system: you ask for a cell, it
acts on what you let it sense, and later you answer that it came home (with a weight, if you like) or that it was lost. Who
lives, who meets, who breeds and what a child inherits follow from ten fixed laws of energy, consent and death, and nothing in
them ranks one cell against another.

The name is a working name.

## What it is not

It is not an optimizer, and on any problem an ordinary method fits, expect it to lose. With a clear score per trial and
costly trials, a bandit, CMA-ES or Optuna spends every trial on the answer, while this spends trials on keeping a population
alive and selects weakly. On a drifting signal over a few choices, sliding-window bandits come with regret bounds and this has
none. It gives no guarantee, no explanation, no stop rule and no best individual: what it has learned is the living
population. In a pre-registered comparison on a fixed and a changing signal, 20 seeds of 10⁶ trials each
([experiment 001](docs/experiments/001-against-ordinary-methods/RESULT.md)), sliding-window Thompson sampling beat it on both
(mean regret on the changing signal 0.316 against 0.434). On the fixed signal Thompson sampling (final regret 0.040),
sliding-window Thompson sampling (0.088) and CMA-ES, one run with the tutorial's termination criteria and no restarts (0.127),
all beat it (0.158). A plain steady-state genetic algorithm on the same genome matched it over the whole changing run (0.434)
and beat it on the fixed signal (0.147). Its one edge over that algorithm was a faster reaction in the 2,000 trials after a
change (0.556 against 0.656); in the first 500 of those, a population with no heredity reacted as fast. Meeting by arrival
order and its extra genes showed no measurable effect on the changing signal. One appeal a host might name for consent (the
mate's last reward), under the sown choosiness, made it worse on the changing signal and split the fixed-signal runs between
collapse and no gain. In the project it came from, it did the job worse than the
mathematical answer run beside it, and selection favored each cell's own line over the whole. Never let it decide anything where one bad act is costly, or anything
an adversary can steer, such as a network's security. Where it may still be the right tool is a world with no task, where
what you study is what the population does. [`docs/limits.md`](docs/limits.md) has the full case against it.

## Install

The package is private and unpublished. It has no dependencies and no build step, and runs as ES modules on Node 18 or later
and in modern browsers. Install it from the folder:

```sh
npm install ../bredflock        # the path to this folder
```

In a browser, import `src/index.js` directly.

## The smallest host

A world where the right heat is 0.3. A cell that misses by more than 0.25 is lost; the rest come home, weighted by how close
they came.

```js
import { flock } from "bredflock"

const options = {
  acts: { heat: { base: 0.5, span: 0.5, min: 0, max: 1 } },   // what a cell does: a base, and how far one full gene moves it
  flow: 20,                                                   // the energy shared among the cells as they answer
  seed: 1,
}
const pop = flock(options)
pop.sow(32)                                                   // cells from nothing, counted

for (let t = 0; t < 50_000; t++) {
  const cell = pop.ask() ?? (pop.sow(32), pop.ask())          // after an extinction, sowing again is your call
  const miss = Math.abs(cell.act().heat - 0.3)
  if (miss > 0.25) cell.lost()                                // the world took it
  else cell.home({ reward: 1 - miss })                        // it came home, with a weight
}
console.log(pop.consult(), pop.size, pop.census().births)
```

With seed 1 the eldest cells end at a heat of about 0.29, from a start of 0.5. That shows the calls; it is not evidence that
the method learns well. In the run, 12 cells were lost, 308 were born and 308 starved. Of 49,987 meetings, 48,080 were pairs
too poor to pay for a child and 1,599 were refused because the two strands were alike in every gene: under the defaults the
economy, not consent, is what limits births (see below).

## The interface

The full reference, with every refusal, is [`docs/interface.md`](docs/interface.md).

| | |
|---|---|
| **You declare**, in `flock(options)` | `acts` (each a `base` and a `span`, optional `min`, `max` and `slip`) and `flow`. Optionally `senses` (names, each with a range `[lo, hi]` that is scaled to 0..1), `purse` (income above it is lost), `rich` (the energy at which the built-in sense `rich` reads one half), `appeal` (the sense by which a cell judges a mate), `ttl` (answers to wait before an act counts as unanswered), `test` (one of five controls) and `seed`. |
| **You may give hooks** | `meet(a, b)` (what each of two meeting cells senses of the other), `birth({ a, b, child })` (the child's payload), `tariff.act(cell)` (the price of a cell's next act), `tariff.child({ a, b, child })` (a child's price; `Infinity` forbids it), `reward.weight(cell)` and `reward.total()` (a cell's share of the flow). Hooks are synchronous. A hook that throws leaves the population as it was before the call. |
| **You tell the cells** | `pop.ask()` hands out the cell that has waited longest, or `null`. `cell.act(senses)` returns its acts. `cell.home({ reward, place })` or `cell.lost()` answers it, in any order and as late as you like. `pop.sow(n, { genes, energy, payload })` makes cells from nothing. `pop.flow = x` changes the supply of energy. |
| **You read** | `pop.view(id)` and `pop.cells()` (read-only views: `id`, `answers`, `energy`, `weight`, `parents`, `born`, `genes`, `payload`, and `acts(senses)`), `pop.consult(senses)` (the median acts of the eldest cells), `pop.size`, `pop.answers`, `pop.flow`, `pop.census()`, and events through `pop.on`. |
| **You never reach** | Which cell answers an ask, who meets whom, who agrees, a child's genes, a cell's energy, the laws and their constants. |

A payload is yours: the package carries it and never reads it, and you may change it through a view. The defaults are plain:
an act costs 1 and 1/64 more for each gene, a child three times its first act, half from each parent, and a cell sown with no
genes given has one gene from `always` to each act and to `choosy`, of strength between −0.5 and 0.5. That keeps every act
within half a span of its base, so if what matters in your world lies further out, set the `base` there or sow genes of your
own. With no appeal named, a cell's appeal for any mate is 1, except for a mate whose strand is alike to its own in every
gene, such as an exact copy, which is 0: two cells agree unless they are copies, whatever their choosiness, and only the
economy limits births. Choosiness then acts on nothing until you name an appeal of your own, a sense by which cells in your
world judge a mate.

The wall stops accidents and makes your hand visible; it does not stop a host that means to steer. A tariff can judge, a
weight can rank, a place can pick mates, a sowing can copy the cells you like. Each of these is you choosing a world, and the
events and the census record it ([`docs/design.md`](docs/design.md), section 5).

## Watching a run

Events arrive after the call that made them, and a listener that throws stops nothing. This continues the host above:

```js
const deaths = {}
const off = pop.on("death", ({ cause }) => { deaths[cause] = (deaths[cause] ?? 0) + 1 })
for (let t = 0; t < 1_000; t++) pop.ask()?.home()
off()
const { living, births, lost, starved, sowings } = pop.census()
console.log(deaths, { living, births, lost, starved, sowings })
```

The events are `act`, `meet`, `birth` (with where each of the child's genes came from), `poor` (both agreed and a parent could
not pay), `death` (cause `lost`, `unanswered` or `starved`), `sown` (with copies marked), `flow` and `extinct`. The census
counts all of these, and the income paid, sown energy apart from income, the meetings, how often an appeal was exactly 0 or 1,
the mean energy and strand length, and how often each kind of gene is carried. The measures that set a run against chance
(a neutral shadow, the Price equation, persistence, evolutionary activity) are a separate entry, `bredflock/measures`, which
watches through the same events and changes nothing; you close a window when you like, and every figure comes with the band
chance gives it ([`docs/measures.md`](docs/measures.md), section 7):

```js
import { measures } from "bredflock/measures"
const m = measures(pop, { traits: { heat: "heat" } })         // attach before the run goes on; it changes nothing
for (let t = 0; t < 2_000; t++) pop.ask()?.home({ reward: 1 }); console.log(m.close().traits.heat.selection)
```

## Saving and restoring

A saved population is plain data. Restoring it takes your options again, and refuses a population saved under other laws,
another test build, another vocabulary, purse or `rich`. Cells in flight at the save come back in flight, and `again.cell(id)`
gives a handle to any living cell in flight. Use numbers or strings as places if you save: an object used as a place cannot keep its identity through text.

```js
const text = JSON.stringify(pop.toJSON())                     // store it anywhere
const again = flock.from(JSON.parse(text), options)          // the same cells, clock and random state
again.ask().home()
```

The same seed, the same options and the same sequence of calls give the same run, answer for answer. A host whose answers
arrive in an order it does not control will not repeat a run unless it records that order.

## Five example hosts

Each runs for a moment with `node examples/uses/<file>` and prints what its population did in a small made-up world. None is
evidence that the method works, and for most of them [`docs/use-cases.md`](docs/use-cases.md) says an ordinary method is the
better tool.

- [`a-request-policy.js`](examples/uses/a-request-policy.js): a timeout and retries for each call to two backends, with
  hangs, an outage, cancelled calls and a controller on the flow.
- [`b-late-verdicts.js`](examples/uses/b-late-verdicts.js): detectors whose flags are confirmed or refuted hundreds of events
  later, with credit read from the payload.
- [`c-grid-creatures.js`](examples/uses/c-grid-creatures.js): creatures on a grid with food, hazards and no task, meeting on
  tiles.
- [`d-slow-judge.js`](examples/uses/d-slow-judge.js): prompts as payloads, a slow noisy judge three calls at a time, a named
  appeal and an act read at a birth.
- [`e-two-islands.js`](examples/uses/e-two-islands.js): two populations that save, crash, restore, and start again when a
  release adds a sense.

## Where the reasoning lives

The laws are the rules of an earlier project, a web page kept alive in flight as network pings, with that project's own
rules moved out into its world: energy enters only as a flow shared at each cell's answer, every act and every child is paid
for, a child comes only of two cells that meet and both agree, variation is blind, and nothing ranks. Each law is filed as
established, adapted from the literature, or ours, with its source and what the earlier project showed. Start at
[`docs/README.md`](docs/README.md); the laws are in [`docs/axioms.md`](docs/axioms.md).
