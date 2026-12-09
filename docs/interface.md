# Interface

The reference for the package as built in `src/`: the calls, the hooks a host may give, what each one does, and what each
one refuses. The laws behind
the calls are in [`axioms.md`](axioms.md), the layout and its walls in [`design.md`](design.md), the line between the package
and a host's world in [`boundary.md`](boundary.md), and five hosts written against it in [`use-cases.md`](use-cases.md).
Ledgers: **established**, **adapted**, **ours**.

The shape is ask, act, answer, the shape of pycma, Nevergrad and Optuna **[established]**. The host asks for a cell, the cell
acts on what the host lets it sense, and later, in any order, the host answers: the cell came home, or it was lost. Answers in
any order are not a distinction of this design. Nevergrad already allows them.

## Creating a population

```js
import { flock } from "@maximuspowers/bredflock"

const pop = flock({
  senses: { load: [0, 100], hour: [0, 24] },             // or ["load", "hour"] for senses already in 0..1
  acts:   { timeout: { base: 2, span: 1.5, min: 0.1, max: 10 } },
  flow:   40,                                            // energy shared among the cells that answer, per round of answers
  seed:   1,
})
pop.sow(48)                                              // cells from nothing, counted
```

| Option | Meaning | Default |
|---|---|---|
| `senses` | The host's senses. An array of names (each already in 0..1) or an object of name to `[lo, hi]`, which the package scales to 0..1 and clamps. | `[]` |
| `acts` | The host's acts. Each has `base` (its value with no gene for it), `span` (how far one full-strength gene moves it), optional `min` and `max`, and optional `slip` (the standard deviation of a slip at birth, in 127ths of a full gene). | required |
| `flow` | The energy a cell with a share of one is paid at its answer. May be a single number `>= 0` (one global pool, changeable via `pop.flow = x`) or an object `{ [place]: amount, default?: amount }` defining independent per-place resource pools (changeable at runtime via `pop.setFlow(place, x)` and readable via `pop.getFlow(place)`). | required |
| `purse` | Income that would take a cell above this is lost. It does not bound what a cell is given at its birth or its sowing. | `Infinity` |
| `rich` | The energy at which the built-in sense `rich` reads one half. | `3` |
| `appeal` | The name of the sense that is a mate's appeal (law 5). Naming `"unlike"` is the same as naming none. Use `"markAlike"` for assortative mating by evolvable phenotype marks, or name a host-supplied sense. | `"unlike"` |
| `meet(a, b)` | What each of two meeting cells senses of the other. Returns `[sensesOfA, sensesOfB]`, each an object of host sense values. A sense left out reads 0. `a` is the answering cell, `b` the cell it meets. The host may update the two payloads here. | no host senses at a meeting |
| `birth({ a, b, child })` | The child's payload. `a` and `b` are views of the parents, each with `acts` as they were read with the senses of the meeting. `child` is a view with its new genes and no `acts()`. | `undefined` |
| `tariff.act(cell)` | The price of the cell's next act: a finite number, zero or more. | `1 + genes / 512` |
| `tariff.child({ a, b, child })` | The child's price, as `[a's part, b's part]`, or one number split in half, each part finite and zero or more. `Infinity` forbids the child. `child` has its genes and payload and no `acts()`. | three times the child's first act, half each |
| `reward.weight(cell)` | A cell's weight in the share of the flow: finite, zero or more. Called for the answering cell, and for every living cell only when the host gives no `reward.total`. | the weight last given with the cell's answer, or 1 |
| `reward.total()` | The total weight the share is taken over, when the host knows it. | the sum of the living cells' weights |
| `ttl` | Answers to wait for an act's answer before the cell is counted dead as "unanswered". `Infinity` turns it off. | ten times the living population at the ask |
| `test` | One of the five test builds ([`axioms.md`](axioms.md)): `{ fresh: true }` or `{ fresh: () => genes }`, `{ inert: [[sense, act], ...] }`, `{ fixed: { act: value } }`, `{ still: [act, ...] }`, `{ anyone: true }`. | none |
| `seed` | Seed of the random source. | `0` |

The host sets no rate of variation and no population size. Those follow from the laws and the constants, which are fixed in
the package and recorded with every saved population.

Every cell also has built-in senses and acts, which the host does not declare:

| Built-in sense | Value, 0..1 |
|---|---|
| `always` | 1. |
| `age` | Answers the cell has survived, `a / (a + 64)`. |
| `rich` | The cell's energy, `e / (e + rich)`. |
| `kin` | At a meeting, how alike the two strands are. 0 at an act. |
| `markAlike` | At a meeting, `1 − |markA − markB|` from the two cells' built-in `mark` values (0..1). 0 at an act. |
| `unlike` | At a meeting, `0` if `kin` is `1` (an exact copy, or a strand with the same summed strength for every sense-act pair), and otherwise expressed-policy + `mark` phenotypic compatibility in `(0, 1]`. `0` at an act. Present only when the host names no appeal of its own. |

| Built-in act | What it sets |
|---|---|
| `choosy` | The power to which a cell raises its appeal for a mate to get its chance of agreeing (law 5). Base 1, span 2, clamped to `[0, 6]`. 0 agrees with any mate whose appeal is above zero. |
| `mut` | How far its children's genes slip, as a power of two, averaged over the two parents, each read with the senses of the meeting. |
| `if` | A zero-clamped smooth Hill threshold ramp (`RAMP = 0.06`) on the genes after it on the strand. Consecutive `if` genes AND together into a multi-condition clause; an `if` after any action opens a new independent clause. Does nothing itself. The exact formula is in [`axioms.md`](axioms.md). |
| `mark` | An evolvable phenotype tag in `[0, 1]` (base 0.5, span 0.5), cached at rest and exposed to mates through `markAlike`. |

## Asking, acting, answering

```js
const cell = pop.ask()                         // the living cell that has waited longest, or null if none is free
const out  = cell.act({ load: 72, hour: 9 })   // { timeout: 2.6 }: its strand read in order against what it senses
// ... the host's own code, as slow and as out of order as it likes ...
cell.home({ reward: 0.8 })                     // it came home, with weight 0.8
// or
cell.lost()                                    // the world took it
```

| Call | What it does | Refuses |
|---|---|---|
| `pop.ask({ ttl? })` | Hands out the living cell that has waited longest, or `null` if every living cell is in flight or the population is extinct. The host does not choose which cell. A cell that is handed out has already paid for this act. A host may take every free cell at once and use them in its own order. | Nothing. |
| `cell.id` | The cell's id, for `pop.view(id)` and the events. | |
| `cell.act(senses)` | Reads the cell's strand in order against the senses and the built-in senses, and returns the host's acts. Emits `"act"`. A sense outside its range is clamped and counted. A declared sense that is missing reads 0. A host that needs no acts may skip this call. | A second call on the same handle. An undeclared sense. A value that is not a finite number. |
| `cell.home({ reward?, place? })` | The answer "came home". The steps are listed below. Returns `{ met, child, starved }`: the id of the cell it met or `null`, the id of the child or `null`, and whether it died for want of its next fare. | A `reward` that is negative or not finite. An answer on a spent handle. A `meet` that does not return an array. A child's price that is not one number or two, each a number zero or more (each part is read once). |
| `cell.lost()` | The answer "lost". The clock moves one answer. The cell dies with its genes, its energy and its payload. It meets no one, and leaves any place it was held in. | An answer on a spent handle. |

A handle answers once. After `home` or `lost` it is spent. A cell that comes home and lives waits to be asked again.

### What `home` does, in order

These are the origin algorithm's steps at a landing, in its order **[ours]**.

1. **The clock moves one answer**, and the cell's count of answers survived rises by one.
2. **It is paid.** Under default endogenous pooling (`reward` given and no `reward.weight`/`reward.total`), the cell's metabolic weight updates via EMA (`0.70 × prev + 0.30 × reward`), and its share scales with cooperative Hill affinity divided by local phenotypic crowding (`w² / √crowd`, with unweighed newborns imputing the mean weighed affinity so shares remain invariant to reward scale). When custom `reward.weight` or `reward.total` is given, linear `weight / total` applies. Its energy rises by `flow × min(1, share)`, and income above the purse is lost (law 2).
3. **It meets**, if another living cell occupies the same place's parlor (`PARLOR = 20`, lowest-energy eviction on overflow) and is not itself (law 4); under the test build
   `anyone`, a living cell other than itself drawn uniformly, wherever it is held and whether or not it is in flight. The
   package calls `meet(a, b)`, reads both strands against the senses each has of the other, and each cell agrees with chance
   `appeal ^ choosy` (law 5). If both agree:
   1. the child's genes are made from the two strands, with `mut` read with the senses of the meeting (law 8);
   2. the package calls `birth` for the child's payload;
   3. the package calls `tariff.child` for the two parts of its price;
   4. before anyone pays, the package checks that the answering cell holds at least its part plus `tariff.act` of itself, and the
      other at least its part (law 6). If not, or if the price is infinite, there is no child, and `"poor"` is emitted;
   5. both pay. The child holds what they paid, the package calls `tariff.act` of the child, and the child starts with what is
      left after its first act, never less than zero (law 3). It waits to be asked. Emits `"birth"`.
4. **It pays for its next act.** The package calls `tariff.act` of the cell, on its energy after any part it paid. If its
   energy is less, it dies, cause `"starved"` (laws 1 and 3), and it does not take the place: the cell held there stays held.
5. **It is held** in its place until the next answer in that place.

So `tariff.act` is called at a sowing, at the check of step 3.4, for a child at step 3.5, and at step 4. A tariff that reads a
cell's energy gives a different price at each call, as the origin world's does.

## Answers that never come, and answers that count for nothing

An act whose answer has not come after `ttl` answers is closed by the package. The cell is dead, the cause is `"unanswered"`,
and the handle is spent. A later `home` or `lost` on it throws. This keeps the record honest about the difference between a
cell the world took and a cell the host forgot, as Gymnasium separates `terminated` from `truncated` and Optuna separates
`FAIL` from `PRUNED` **[adapted]**. The default (ten times the living population, counted in answers) is **[ours]** and
untested. An act expires after the steps of the answer that reaches its deadline, so that answer can still meet the cell
held there. A host that judges losses itself, as the origin world does, calls `lost()` only when it is sure, and sets `ttl` to
`Infinity` or well beyond its own limit. Until it answers, such a cell is alive for the package: `pop.size`, the census, the
default total of weights and `"extinct"` all count it. A host that gives cells up before it reports them keeps its own count.

Some answers are neither a success nor a loss: a cancelled call, an outage, a judge that timed out, a crash that lost the
request. The package has no third answer, because the origin does not need one ([`boundary.md`](boundary.md), section 3). A host
gives such an answer as `home` with a weight of zero and a place of its own, such as a fresh object. The cell is paid nothing,
meets no one, and pays for its next act as after any answer. The record counts it as an answer survived, and the host counts it
apart if it wants it apart. A host that knows on its own clock that an answer will never come does the same, or calls `lost()`
if the failure was the cell's.

## Rewards

**A reward is optional, and the bare form is the one the theory supports best.** A host that gives no reward runs a world in
which every living cell weighs one and the only verdicts are loss and starvation: a minimal-criterion world with an economy
(Soros and Stanley 2014, *Chromaria*) **[established]**. A weight that differs between cells makes the world reward-weighted.
That is where the host's goal enters, and it is relative fitness under another name. Use it knowing that
**[established]**: an objective can mislead a search away from its stepping stones (Lehman and Stanley 2011, *Abandoning
objectives*), and a reward that does not pay for partial progress may never be found (Lenski et al. 2003, *Evolutionary origin
of complex features*).

Two forms. A host with one number per answer gives `reward` with `home`. A host whose weights depend on the whole population,
or on facts it keeps in the payload, gives `reward.weight`, and `reward.total` if the total is known in closed form. With
`reward.total` given, only the answering cell's weight is read. Without it, every living cell's weight is read at each answer.

The weight is where a host puts anything else it pays for. Pay for time away is the time in the weight, as in the origin
world. An absolute amount, such as food eaten, is the amount as the weight over a constant total. Credit that arrives after an
answer is kept in the payload and read by the weight at the cell's next answer. A share is never more than one, and the census
sums the shares paid (`shares`), so that a total below the real sum shows.

## Reading out what was learned

```js
const advice = pop.consult({ load: 72, hour: 9 })            // { timeout: 2.5 }
const wider  = pop.consult({ load: 72, hour: 9 }, { eldest: 16 })
const local  = pop.consult({ load: 72, hour: 9 }, { eldest: 8, place: "east" })
```

`pop.consult(senses, { eldest = 8, place })` selects the top `eldest` metabolically vital experienced cells (ranked by `(energy + 0.05) × weight × answers/(answers + 3)`, or by `answers` when none has answered yet; optionally filtered to `place`) to act on the senses and returns, for each host act, the vitality-weighted median of their values. It charges no energy, adds no age, makes no meeting, moves no clock and emits no
`"act"`. It is the only global view of the population, and it is read-only. **[ours]**: learning is local, only reading is
global. The eldest are the cells that have survived longest, which is not the same as the best. Where doing nothing is safe,
they are the least active cells. A run should say how far consulted acts differ from acts drawn from the whole population. A
host whose result is a payload reads `pop.cells()` instead.

## Sowing

```js
pop.sow(20)                                                  // 20 cells with the default sowing
pop.sow(4, {
  genes:   [["load", "timeout", 0.5], ["always", "choosy", -0.2]],
  energy:  2,
  payload: i => ({ seeds: frontier.slice(i * 10, i * 10 + 10) }),
})
```

`pop.sow(n, { genes?, energy?, payload? })` adds `n` cells from nothing and returns their ids. Each option is a value, or a
function of the cell's index that returns one. Genes are `[sense, act, strength]`, strength in −1..1, in the order they are to
be read. Sowing a view's genes reproduces its strand exactly. By default a sown cell has one gene `always → act` for each host
act in the order declared (drawn across full `−1..1`), then for `choosy` (`−0.5..0.5`) and `mark` (`−1..1`), and starts with energy `rich / 2`.
That explores the full `[base − span, base + span]` range of every declared act out of the box. Under the default appeal (`unlike`),
exact copies (`kin === 1`) have appeal `0` and never breed, while distinct strands have appeal graded by expressed-policy and `mark` compatibility in `(0, 1]`, enabling assortative mating without extra host configuration.
The payload is set first. Then the cell pays for its first act from its energy, as far as that goes, and starts with what is
left (law 3). The purse does not bound a sown cell's energy. Every sowing is counted in the census and emitted as `"sown"`, with
the energy given and, for each new cell, whether its strand is a copy of a living cell's or of another in the same sowing. A
copy of a strand that is no longer alive is not marked: the package keeps no record of the dead. Sown energy is counted apart
from income.

The package never sows by itself. When the last cell dies it emits `"extinct"`, `pop.ask()` returns `null`, and what happens
next is the host's to decide. **[ours]**: the host is a seed bank, not a keeper. Restocking after the host's goal fails, with
whatever genes, is the host's call, made on purpose and counted.

## The flow

```js
pop.flow                       // the scalar or default flow now
pop.flow = 30                  // emits "flow"; counted
pop.getFlow("east")            // the flow of place "east" (or default/global flow)
pop.setFlow("east", 24)        // updates a place's flow in per-place flow mode; emits "flow"
```

The flow may change at any time. Every change is emitted and counted, so a reader of a run sees how the host's world moved its
supply of energy. A flow keyed to an outcome (the origin world's squeeze) is the host's regulator, and the documents describe it
as the strictness of a criterion (Soros, Cheney and Stanley 2016), never as the edge of chaos (Mitchell, Hraber and Crutchfield
1993) **[established]**.

The flow is also how a host sets the size of its population, since the package has no size option. A host that needs a number
of cells free (for example, at least as many as its calls in flight) moves the flow a little toward that number at intervals:

```js
setInterval(() => { pop.flow *= pop.size < want ? 1.05 : 0.99 }, 10_000)
```

## Places

`home({ place })` puts the answer in a place, any value compared by identity. A host that saves uses numbers or strings: an
object cannot keep its identity through a save as text. A cell meets only the cell held in its own place,
and one cell is held in each place. A cell that lives through its answer is held in that place and leaves any place it was held
in before. A cell that dies, by any cause, leaves its place, and the place is then empty. A cell that dies at its answer does
not take the place. A cell that answers where it is itself held meets no one. A place is the host's notion of where cells
meet: a region of an arena, a server, or a window in time. With no place, every answer is in one place. A place holds the last
cell to answer there, not the cells that are there now, so a host whose cells move answers in an order that suits its world.
The package holds no other structure: no group splits, and no place is removed. Under the test build `anyone` places still
hold cells, and a meeting ignores them.

## Saving and restoring

```js
const saved = pop.toJSON()                         // a plain value: store it anywhere
const again = flock.from(saved, options)           // the same population, laws and random state; the host's hooks again
const cell  = again.cell(id)                       // a handle to a living cell in flight, or null
```

A saved population holds every living cell (strand, energy, answers survived, stored weight, payload, whether in flight), the
place each held cell is held in, the flow, the clock, the counts, the random state, and the laws, constants, test build,
vocabulary, purse and `rich` it lived under. A host that saves must keep its payloads plain data. A host that never saves may
keep anything in them. Functions are not saved: `flock.from` takes the host's options again, and refuses a saved population
whose laws, constants, test build, senses, acts, appeal, purse or `rich` differ: one history, one algorithm **[ours]**. The
`ttl` and the flow given may differ; the saved flow is kept. Cells in flight at the save are restored in flight.
`pop.cell(id)` gives a handle to any living cell in flight, restored or not; answering either handle spends both. A host that
knows they will never answer gives each the answer that counts for nothing, or `lost()`.

## Seeds

Every random draw of the population goes through one seeded source. The same seed, the same options and the same sequence of
calls give the same run, answer for answer. A host's own functions must not draw from it. A host whose answers arrive in an
order it does not control (a network, a thread pool) will not repeat a run exactly, and should record its own sequence of calls
if it needs to. **[established]** practice: Gymnasium's `reset(seed=)`, evosax's threaded key.

## Read-only views

The hooks, `pop.view(id)` and `pop.cells()` give read-only views of cells: `id`, `answers`, `energy`, `weight`, `parents` (two
ids, or `null` for a sown cell), `born` (the clock at birth), `genes` as `[sense, act, strength]` triples, `payload`, and
`acts(senses)`, its host acts on any senses without effect. `pop.cells()` iterates over the living. In `birth` and
`tariff.child`, a parent's view has in place of the function an object `acts` of the values read with the senses of the meeting,
the host's acts with `choosy` and `mut`. A child's view there has no `acts`. A host may change a payload it owns. It cannot
change anything else through a view.

## Events

```js
const off = pop.on("death", ({ id, cause, answers }) => log(id, cause))
```

| Event | Payload |
|---|---|
| `"act"` | `{ id, strand, values }`. `strand` is a hash of the cell's genes, `values` the host acts it returned. Enough for a host to keep a log of acts and evaluate another policy off line, as with Vowpal Wabbit's logged bandit data **[established]**. |
| `"meet"` | `{ a, b, place, appeal: [ofA, ofB], agreed }`, with `agreed` one of `"both"`, `"a"`, `"b"`, `"neither"`. |
| `"birth"` | `{ id, parents: [a, b], price: [pa, pb], genes }`, where `genes[i]` is `{ from, at, changed }`: the parent the child's i-th gene was copied from, its position there, and whether its sense or act changed to another (a draw that lands on the same one is no change). Under the test build of fresh genes each is `{ from: null, at: null, changed: false }`. |
| `"poor"` | `{ a, b, price }`: both agreed, and the child was not born because a parent could not pay or the price was infinite. |
| `"death"` | `{ id, cause, answers }`, cause one of `"lost"`, `"unanswered"`, `"starved"`. A `"starved"` death also carries the price and the energy. |
| `"sown"` | `{ ids, energy, copies }`. `copies` lists the new cells whose strand equals a living cell's or another's in the same sowing. |
| `"flow"` | `{ from, to }`. |
| `"extinct"` | `{ answers }`, the clock at the moment the last cell died. |

In a test build every event also carries `test`. `pop.on` returns a function that removes the listener. A listener that throws
does not stop the population. A listener may call the population; if its call is refused, only that call's events are dropped.
A hook that throws, or returns a value the package refuses, stops the call that made it and leaves the population as it was
before that call. A hook may read the population but not change it: `ask`, `sow`, an answer, `act` or setting the flow from
inside a hook is refused. Setting a flow that is negative or not finite is refused.

## Census, inspection and measures

```js
pop.size                                     // living cells, including those in flight that have not been answered
pop.answers                                  // the clock: answers so far
pop.census()                                 // fast flat snapshot of counts, energy and unsigned sense>act tallies
pop.inspect({ place: "east", topStrands: 8 }) // rich structured diagnostics (read-only, pure JSON, zero side effects)
```

`pop.census()` returns `living`, `inFlight`, `answers`, `flow`, the total and mean `energy`, `meanGenes`, `kinds` (how many
genes of each sense and act are carried, as `"sense>act"`), `test`, and these counts since the population began: `births`,
`refused` (meetings where not both agreed), `poor`, deaths by cause (`lost`, `unanswered`, `starved`, and `overPurse`, the
starvations whose price was above the purse), `sowings`, `sown`, `sownEnergy`, `copies`, `income` (energy credited by the
flow), `shares` (the sum of the shares paid), `flows` (changes of the flow), `meetings`, `appealZero` and `appealOne` (appeals
exactly 0 or 1), and `clamped` (sense values outside their range). A window is the difference between two snapshots. With a
total equal to the real sum of weights, `shares` grows by about one for each round in which every living cell answers once; a
faster growth shows a total below the real sum. Where each meeting took place is in the `"meet"` event.

`pop.inspect({ place?, topStrands = 8 })` is a strictly read-only core diagnostic snapshot (making zero PRNG draws, emitting no
events, keeping no record of the dead, and returning pure JSON-safe defensive copies). When `place` is passed, cell-level sections
are scoped to cells belonging to that place (the same scoping rule as `pop.consult` with `{ place }`); `topStrands` sets how many
dominant living strands are listed (`0` omits them). Unknown options or a negative/non-integer `topStrands` are refused. Empty or
extinct scopes return `null` (never `NaN`) for undefined statistics.

| Section | Fields |
|---|---|
| Top-level | `living`, `inFlight`, `held` (parlor-occupied cells in scope), `answers`, `place` (`null` or place label). |
| `mating` | `meetings`, `agreed` (`meetings − refused`), `refused`, `poor`, `births`, `agreementRate` (`agreed / meetings`), `birthRate` (`births / meetings`), `poorRate` (`poor / agreed`, separating economic carrying-capacity limits from consent boycotts), `appealZero`, `appealOne`. |
| `economy` | `flow` (global or scoped place flow), `energy: { total, mean, sd, median, min, max, gini, topDecileShare }`, `weight: { weighed, mean, sd, median, min, max }`, `deaths: { lost, starved, unanswered, overPurse }`, `income`, `sownEnergy`. |
| `acts` | `host[name]: { rest: { mean, sd, median, min, max, consulted }, probed: { mean, sd, median, min, max }, plasticity }` and `builtin: { choosy, mut, mark }` (at rest). `rest.consulted` is the top-8 elder vitality median at rest; `probed` evaluates across a canonical sensory probe grid, and `plasticity` is the mean within-cell `(maxProbe − minProbe)` range (`0` for constitutive specialists, `> 0` for context-responsive policies). |
| `clauses` | `distinctStrands`, `genes` and `blocks` (`{ mean, sd, median, min, max }`), `gatedCells` and `gatedShare` (cells with `>= 1` expressed conditional `if`-block), `conjunctionCells` and `conjunctionShare` (cells with `>= 1` expressed `2D+` `[if, if, ..., act]` AND-block), `maxGateDepth`, `unexpressedIfCells` (trailing `if`s governing no action), signed `stack` (`[{ sense, act, sign, carriers, share, copies, meanWeight }]`), and `topStrands` (`[{ strand, carriers, share, meanEnergy, meanWeight, meanAnswers, clauses, maxGateDepth, genes }]`, where `strand` matches `"act"` event hashes). |
| `ecology` | `effectiveNiches` (`1 / meanCrowding`, similarity-sensitive phenotypic diversity where `1` is monomorphic and `M` reflects `M` orthogonal expressed niches), `meanCrowding`, `phenoSpread`, `strandEntropy` (Shannon bits), `effectiveStrands` (`2 ^ strandEntropy`), `dominantStrandShare`, and `age: { mean, sd, median, min, max, experienced }`. |
| `places` | `nicheFlow`, `parlorCap`, `active` (distinct active places), `held` (total cells across parlors), and `byPlace: { [label]: { held, living, flow } }`. |

The measures that set a population against chance are a separate entry, `@maximuspowers/bredflock/measures`, which the core does not load
([`measures.md`](measures.md), section 7, has every field):

```js
import { measures } from "@maximuspowers/bredflock/measures"
const m = measures(pop, { traits, shadows: 19, seed: 0 })   // traits: { name: an act's name, or a function of the strand }
const w = m.close()                                         // this window's figures; the next window opens
const again = measures.from(m.toJSON(), restoredPop, { traits, shadows: 19, seed: 0 })
```

It reads the population's record once from `pop.toJSON()`, the living once from `pop.cells()`, the events `"sown"`, `"birth"`
and `"death"`, new cells' genes through `pop.view()`, and `pop.census()` at each window. It keeps two sets of neutral shadows,
its own seeded source and its own save, and changes nothing, so a run is the same whether or not it is measured. A window
returns the census counts of the window; for `choosy`, `genes` (strand length) and each named trait its mean and spread, its
change, the Price selection and transmission terms, the part made by sowings, `w̄`, and its rank correlation with `w`; and
takeover, the MODES change, novelty, ecology and complexity, the activity statistics and teams. Every figure that has a
reference comes as `{ value, lo, hi }`, the band of 19 shadows or 19 shuffles by default.

## What is not in this interface

No call pays or fines one cell outside the tariffs, picks a mate, sets a child's genes, writes a cell's energy, moves a living
cell to another population, or changes a law or the vocabulary during a run. No hook is asynchronous: a host that needs a slow
computation for a child does it before the cell's first act, as its own world's work. There are no explicit group splits or
centralized niches outside per-place resource flows and evolvable phenotype marks. There is no step
function, no budget and no stop rule. The host owns time.

## A complete small example

A made-up world. Each request has a context `(x, y)` in 0..1. The best threshold is 0.8 when `x > 0.6` and `y < 0.3`, and 0.3
otherwise, so a cell needs an "if" gene to get it right. Answers come back 0 to 20 asks later, out of order. A badly wrong cell
is lost half the time. This is a simplified form of the first task of the planned experiment. It shows the calls. It is not
evidence that the method learns this task well, and the README must not present it as such.

```js
import { flock } from "@maximuspowers/bredflock"

let s = 7
const rand = () => (s = (s * 16807) % 2147483647) / 2147483647      // the world's own randomness
const best = (x, y) => (x > 0.6 && y < 0.3 ? 0.8 : 0.3)

const pop = flock({
  senses: ["x", "y"],
  acts: { threshold: { base: 0.5, span: 0.3, min: 0, max: 1 } },
  flow: 40,
  seed: 1,
})
pop.sow(48)

const waiting = []
for (let t = 0; t < 200_000; t++) {
  const cell = pop.ask()
  if (cell) {
    const x = rand(), y = rand()
    const { threshold } = cell.act({ x, y })
    waiting.push({ cell, miss: Math.abs(threshold - best(x, y)), due: t + Math.floor(rand() * 21) })
  }
  for (let i = waiting.length - 1; i >= 0; i--) {
    const w = waiting[i]
    if (w.due > t) continue
    waiting.splice(i, 1)
    if (w.miss > 0.4 && rand() < 0.5) w.cell.lost()                       // the world took it
    else w.cell.home({ reward: Math.max(0, 1 - 4 * w.miss) })             // it came home, weighted
  }
  if (pop.size === 0) pop.sow(48)                                         // the host's call, counted
}

console.log(pop.consult({ x: 0.9, y: 0.1 }))        // the eldest cells' threshold here, and nothing learns from this
console.log(pop.census().births, pop.census().refused)
```

Under the default appeal the package had before (one less `kin`, replaced before experiment 001 ran because a sown
population could hardly breed under it) this world bred 131 times, and 195,844 of 195,994 meetings were refused. The eldest
cells read 0.42 at both `(0.9, 0.1)` and `(0.1, 0.9)`: they did not learn the "if". It has not been run under the present
default. Its target, losses and delays are those of Task A of
[experiment 001](experiments/001-against-ordinary-methods/PROTOCOL.md), whose result
([`RESULT.md`](experiments/001-against-ordinary-methods/RESULT.md)) is that neither the population F nor the genetic
algorithm on its genome learned the "if" there either (theirs are the strands that were scored).

To run the same world with no reward, replace the weighted `home(...)` with `home()`. Then every living cell takes an equal
share, and the only pressure toward the right threshold is that badly wrong cells are lost. The baselines that
judge what a population of this kind learns are those of experiment 001, in its harness
(`docs/experiments/001-against-ordinary-methods/harness/arms/`).
