# Interface

**This is a design to be built. None of it is implemented yet.** It is the working reference for the first build: the calls,
what each one does, and what each one refuses. Names may change while it is built. The laws behind the calls are in
[`axioms.md`](axioms.md), the layout and its walls in [`design.md`](design.md). Ledgers: **established**, **adapted**,
**ours**.

The shape is ask, act, answer, the shape of pycma, Nevergrad and Optuna **[established]**. The host asks for a cell, the cell
acts on what the host lets it sense, and later, in any order, the host answers: the cell came back, or it was lost. Answers in
any order are not a distinction of this design. Nevergrad already allows them.

## Creating a population

```js
import { flock } from "bredflock"

const pop = flock({
  senses: { load: [0, 100], hour: [0, 24] },             // or ["load", "hour"] for senses already in 0..1
  acts:   { threshold: { base: 0.5, span: 0.3, min: 0, max: 1 } },
  flow:   64,                                            // energy entering with each answer
  sow:    48,                                            // cells sown at the start (counted)
  seed:   1,
})
```

| Option | Meaning | Default |
|---|---|---|
| `senses` | What a cell can perceive of the host's world. An array of names (each already in 0..1) or an object of name to `[lo, hi]`, which the core scales to 0..1. | `[]` |
| `acts` | What the host reads from a cell. Each has `base` (the value with no gene for it), `span` (how far one full-strength gene moves it), and optional `min`, `max`. | required |
| `flow` | Energy entering the population with each answer, in units of the tax a cell with no genes pays per answer. The population settles near the number of cells this flow can pay for, fewer when strands are long. Fixed for the run. | required |
| `sow` | How many cells to sow at creation. | `0` |
| `ttl` | Answers to wait for an act's answer before the cell is counted dead as "unanswered". A number, or omitted for ten times the living population at the time of the ask. | omitted |
| `places` | Off, or `{ split, most }`: cells live in places, meet only in their own place, a place that reaches `split` cells divides in two, and when `most` places exist a place chosen by chance is emptied. | off |
| `seed` | Seed of the random source. | `0` |

The host sets no tax, no price, no rate of variation and no population size. Those are laws of the world, fixed in the
package and recorded with every saved population.

Every cell also has the built-in senses and acts, which the host neither declares nor reads:

| Built-in sense | Value, 0..1 |
|---|---|
| `always` | 1. |
| `age` | Answers the cell has survived, `a / (a + 64)`. |
| `rich` | The cell's energy against a child's base price, `e / (e + price)`. |
| `markAlike` | At a meeting, one less the distance between the mate's mark and the cell's own. 0 at an act. |

| Built-in act | What it sets |
|---|---|
| `choosy` | How seldom the cell agrees to bear when it meets a mate (0 agrees always, 1 never). |
| `give` | How much the cell pays toward a child, as a multiple of half the base price. The child starts with what both parents paid. |
| `mut` | How far the cell's children's genes slip, as a power of two. |
| `if` | A gate on the genes after it on the strand, until the next `if`. Does nothing itself. |
| `mark` | The value the cell displays to the cells it meets and to the host. |

At a meeting, a cell senses the host's senses as they were at its last act, its own built-in senses, and `markAlike`.

## Asking, acting, answering

```js
const cell = pop.ask()                    // the living cell that has waited longest, or null if none is free
const out  = cell.act({ load: 72, hour: 9 })   // { threshold: 0.71 }: its strand read in order against what it senses
// ... the host's own code, as slow and as out of order as it likes ...
cell.signal(0.8)                          // it came back, and 0.8 weighs its share of the flow
// or
cell.lost()                               // the world took it
```

| Call | What it does | Refuses |
|---|---|---|
| `pop.ask({ ttl? })` | Hands out the living cell that has waited longest, or `null` if every living cell is in flight or the population is extinct. The host does not choose which cell. | Nothing. |
| `cell.act(senses)` | Reads the cell's strand in order against the senses and returns the declared acts. Emits `"act"`. A sense outside its range is clamped and counted in the census. A declared sense that is missing counts as 0. | A second call on the same handle. An undeclared sense name. A value that is not a finite number. |
| `cell.signal(x = 1)` | The answer "came back". The clock moves one answer. The cell is paid `flow × x / mean`, where `mean` is a running mean of recent signals. Every living cell pays its tax. The cell meets the cell that answered before it (in the same place, with places on). If both agree and both can pay, a child is born and waits to be asked. | A negative or non-finite `x`. An answer on a spent handle. |
| `cell.lost()` | The answer "lost". The clock moves one answer, every living cell pays its tax, the cell dies with its genes and its energy. It meets no one. | An answer on a spent handle. |

A handle answers once. After `signal` or `lost` it is spent.

**The signal is optional, and the bare form is the one the theory supports best.** A host that only ever calls `signal()` with
no value and `lost()` runs a pure minimal-criterion world: a cell lives while it comes back and can pay, and nothing judges how
well it did (Soros and Stanley 2014, *Chromaria*) **[established]**. A graded signal turns the world into a reward-weighted one.
That is where the host's goal enters, and it is relative fitness under another name. Use it knowing that **[established]**:
an objective can mislead a search away from its stepping stones (Lehman and Stanley 2011, *Abandoning objectives*), and a
signal that does not pay for partial progress may never be found (Lenski et al. 2003, *Evolutionary origin of complex
features*).

## Answers that never come

An act whose answer has not come after `ttl` answers is closed by the core. The cell is dead, the cause is `"unanswered"`, and
the handle is spent. A later `signal` or `lost` on it throws. This keeps the record honest about the difference between a cell
the world took and a cell the host forgot, as Gymnasium separates `terminated` from `truncated` and Optuna separates `FAIL` from
`PRUNED` **[adapted]**. The default (ten times the living population, counted in answers) is **[ours]** and untested.

## Reading out what was learned

```js
const advice = pop.consult({ load: 72, hour: 9 })            // { threshold: 0.69 }
const wider  = pop.consult({ load: 72, hour: 9 }, { eldest: 16 })
```

`pop.consult(senses, { eldest = 8 })` asks the eldest living cells (by answers survived) to act on the senses and returns, for
each declared act, the median of their values. It charges no energy, adds no age, makes no meeting, moves no clock and emits no
`"act"`. It is the only global view of the population, and it is read-only. **[ours]**: learning is local, only reading is
global. The eldest are the cells that have survived longest, which is not the same as the best, and a run should say how far
consulted acts differ from acts drawn from the whole population.

## Sowing

```js
pop.sow(20)                                                  // 20 cells with sown strands
pop.sow(4, { genes: [["load", "threshold", 0.5], ["always", "choosy", -0.2]] })
```

`pop.sow(n, { genes? })` adds `n` cells from nothing and returns their ids. A sown cell's strand, unless given, holds one gene
`always → act` of small random strength for each declared act. Given genes are `[sense, act, strength]`, strength in -1..1, in
the order they are to be read. Each sown cell starts with the energy of a child of two parents each giving the base amount.
Every sowing is counted in the census and emitted as `"sown"`.

The core never sows by itself. When the last cell dies it emits `"extinct"`, `pop.ask()` returns `null`, and what happens next
is the host's to decide. **[ours]**: the host is a seed bank, not a keeper. Restocking with fresh genes after the host's goal
fails is the host's call, made on purpose and counted. It is not a law of the core. Open: the author has not yet ruled on this.

## Saving and restoring

```js
const saved = pop.toJSON()                    // a plain value: store it anywhere
const again = flock.from(saved)               // the same population, the same laws, the same random state
const cell  = again.cell(id)                  // a handle to a cell that was in flight when it was saved, or null
```

A saved population holds every living cell (strand, energy, age, place, mark, whether in flight), the clock, the counts, the
random state, the shadow, and the laws and constants it lived under. `flock.from` refuses a saved population whose laws differ
from the package's: one history, one algorithm **[ours]**. Cells in flight at the save are restored in flight. `again.cell(id)`
gives a handle to answer for one. Cells nobody answers for die as `"unanswered"` when their time-to-live runs out.

## Seeds

Every random draw goes through one seeded source. The same seed, the same options and the same sequence of calls give the
same run, answer for answer. A host whose answers arrive in an order it does not control (a network, a thread pool) will not
repeat a run exactly, and should record its own sequence of calls if it needs to. **[established]** practice: Gymnasium's
`reset(seed=)`, evosax's threaded key.

## Events

```js
const off = pop.on("death", ({ id, cause, age }) => log(id, cause))
```

| Event | Payload |
|---|---|
| `"act"` | `{ id, strand, values }`. `strand` is a hash of the cell's genes, `values` the declared acts it returned. Enough for a host to keep a log of acts and evaluate another policy off line, as with Vowpal Wabbit's logged bandit data **[established]**. |
| `"birth"` | `{ id, parents: [a, b], place }`. |
| `"death"` | `{ id, cause, age }`, cause one of `"lost"`, `"unanswered"`, `"starved"`, `"place"` (its place was emptied). |
| `"sown"` | `{ ids }`. |
| `"extinct"` | `{ answers }`, the clock at the moment the last cell died. |

`pop.on` returns a function that removes the listener. A listener that throws does not stop the population.

## Census and measures

```js
pop.size            // living cells
pop.answers         // the clock: answers so far
pop.census()        // a snapshot
pop.measures({ trait: cell => myContribution(cell.id) })
```

`pop.census()` returns the population's state in aggregate: living cells, cells in flight, answers, births, deaths by cause,
sowings, total and mean energy, mean strand length, how often each kind of gene (sense, act) is carried, how many lineages are
alive, how many places, and how many sense values were clamped. A single cell's energy is not in it.

`pop.measures({ trait?, window? })` returns the measures that set the population against chance. Each is **[established]** in
the literature and **[adapted]** here to a population with no generations. [`measures.md`](measures.md) says what changed:

- `shadow`: new and cumulative evolutionary activity and diversity, against the neutral shadow kept beside the population, and
  the activity class of the run (Bedau, Snyder and Packard 1998, *Long-term evolutionary dynamics*).
- `modes`: change, novelty, complexity and ecology, over components that pass a persistence filter (Dolson et al. 2019, *The
  MODES toolbox*).
- `price`: if the host names a trait (a function from a read-only view of a cell to a number), the change in its mean over the
  window split into selection and transmission, and with places into a between-place and a within-place part (Frank 2012, *The
  Price equation*). This is how a host measures whether its cells serve their own lines or the whole. The trait is read, never
  fed back.

A read-only view of a cell has `id`, `place`, `mark`, `age`, its genes as `[sense, act, strength]` triples, and its acts at rest
(what it does with every host sense at 0). It has no energy.

## Places and marks

With `places` on, `cell.place` says where a cell lives. The host may use it, for instance to route a cell's acts to one of
several servers. The host cannot move a cell. With few places the selection between them is weak: in Traulsen and Nowak's
model (2006, *Cooperation by multilevel selection*) cooperation is favored only if `b/c > 1 + n/m` **[established]**. In the
origin project, groups that had to hold the whole page all but stopped breeding *(origin record)*. Places are there to ask the
question, not to fix the answer.

`cell.mark` is the value the cell's genes display. Cells read it on each other through `markAlike`. Nothing in the core says
that alike marks agree. Whether marks come to mean anything is a result, and a disputed one in the literature (Riolo, Cohen and
Axelrod 2001 against Roberts and Sherratt 2002, abstracts) **[established]**.

## What is not in this interface

No call pays or fines a cell, picks a mate, sets a child's genes, reads one cell's energy, or changes a law during a run. No
call scores the whole population and pays each cell its difference: that is the designer's credit assignment, and if it ships
it is a separate module, `bredflock/steer` ([`design.md`](design.md), section 7). There is no step function, no budget and no
stop rule. The host owns time.

## A complete small example

A made-up world. Each request has a context `(x, y)` in 0..1. The best threshold is 0.8 when `x > 0.6` and `y < 0.3`, and 0.3
otherwise, so a cell needs an "if" gene to get it right. Answers come back 0 to 20 asks later, out of order. A badly wrong cell
is lost half the time. This is a simplified form of the first task of the planned experiment. It shows the calls. It is not
evidence that the method learns this task well, and the README must not present it as such.

```js
import { flock } from "bredflock"

let s = 7
const rand = () => (s = (s * 16807) % 2147483647) / 2147483647      // the world's own randomness
const best = (x, y) => (x > 0.6 && y < 0.3 ? 0.8 : 0.3)

const pop = flock({
  senses: ["x", "y"],
  acts: { threshold: { base: 0.5, span: 0.3, min: 0, max: 1 } },
  flow: 64,
  sow: 48,
  seed: 1,
})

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
    if (w.miss > 0.4 && rand() < 0.5) w.cell.lost()                    // the world took it
    else w.cell.signal(Math.max(0, 1 - 4 * w.miss))                    // it came back, weighted
  }
  if (pop.size === 0) pop.sow(48)                                      // the host's call, counted
}

console.log(pop.consult({ x: 0.9, y: 0.1 }))        // the eldest cells' threshold here, and nothing learns from this
console.log(pop.census().sown, pop.measures().shadow)
```

To run the same world as a pure minimal-criterion world, replace the weighted `signal(...)` with `signal()`. Then a cell lives
while it comes back, and the only pressure toward the right threshold is that badly wrong cells are lost. To judge what the
population learned, run the same world through the baselines in `examples/baselines/` with the same seed for the world's
randomness.
