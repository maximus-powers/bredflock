# Design

How the package is laid out so that the learning is sealed: what a host project can reach, what it cannot, and why each wall
stands where it does. This is a design to be built. Nothing in it is implemented yet. The laws it implements are in
[`axioms.md`](axioms.md), the calls in [`interface.md`](interface.md). Ledgers, as everywhere in these documents:
**established**, **adapted**, **ours**.

## 1. The principle of the layout

The core is the laws of the cells' world and nothing else. A host reaches the world only where a real system would touch a
living population: it says what the cells can sense, it reads what they do, it reports what happened to them, and it may sow
new ones. Everything about how cells live, meet, breed, pay and die is the population's affair, behind the wall. **[ours]**: this
is P1 and P7 of [`position.md`](position.md) turned into module boundaries.

The wall has a second job. It makes the designer's hand visible. Anything that changes who lives or who breeds and is not one
of the eight laws can only be added outside the sealed face, in code that says what it is. A reader of a run can then tell a
result of the laws from a result of a hand.

## 2. Files

| Path | What it holds | Reachable from a host |
|---|---|---|
| `src/index.js` | `flock(options)` and `flock.from(saved)`: the sealed face. | Yes. The package's main export. |
| `src/rng.js` | The seedable random source. Every draw in the package goes through it. | Through `parts` only. |
| `src/strand.js` | Genes: how a strand is read against senses (in order, with "if" genes), how two strands cross, slip, double, drop and change kind. | Through `parts` only. |
| `src/life.js` | The laws: the flow and the tax, death, meeting by order of answers, consent, payment, birth, places. Holds the population. | No. |
| `src/shadow.js` | The neutral shadow: the same number of births and deaths, falling on cells chosen by chance. | No. Read through measures. |
| `src/measures.js` | Activity statistics, persistence-filtered metrics, Price decomposition. Reads, never writes. | Through `pop.measures()`, and through `parts`. |
| `src/parts.js` | Re-exports `rng`, `strand` and `measures` for worlds with other laws. | Yes, as `bredflock/parts`. |
| `examples/origin/` | The origin project's world, written on `parts` with its own laws. | It is an example, not the package. |
| `examples/baselines/` | Uniform random, (1+1)-ES, sliding-window Thompson sampling, a steady-state GA on the same genome. | Examples. |

`package.json` exports `.` and `./parts`, and nothing else. There are no dependencies, no install scripts, no build step, and
no access to the network, the file system, timers or `eval`. The core takes numbers and gives numbers. Saving is a value the
host stores where it likes. **[ours]**: a component that might sit in a control path should be inert, pinned and vendored
([`applications.md`](applications.md), section 3). The package stays `"private": true` until the experiment in
[`PROTOCOL.md`](experiments/001-against-ordinary-methods/PROTOCOL.md) has a result.

## 3. What a host can reach

| The host can | How | Why this is a door and not a hole |
|---|---|---|
| Declare senses | Names, each with an optional range. The core scales them to 0..1. | Senses are the host's world as a cell perceives it. The vocabulary must come from somewhere, and the host is the only one who knows its world. This is also the honest ceiling: the cells combine the senses they are given and cannot invent new ones (Taylor 2015, requirement 2, asks for more, and the design does not claim it). |
| Declare acts | Names, each with a base value and a span (how far one gene moves it), and optional bounds. | The host must be able to use what a cell does. The base and span fix the scale once, so no host tunes gene units. |
| Ask for a cell and give it senses | `pop.ask()`, then `cell.act(senses)`. | The host owns time and the number of acts in flight (PettingZoo's stance). It does not choose which cell: see section 4. |
| Answer | `cell.signal(x?)` (came back, with an optional weight) or `cell.lost()`. | This is the world speaking. It is the only channel through which the host's purpose enters, and law 3 confines it to a weight on income. |
| Set a time-to-live | Per population, optionally per ask. | Answers that never come must end somewhere, or handles leak and the dead stay alive. |
| Declare the flow | Once, at creation. | The flow is a fact of the host's world, like the rate at which resources are added to a site in Echo. It is the one size the host sets, and the population's size follows from it and from the laws. It cannot be changed during a run: a changing flow keyed to an outcome is the squeeze, which is outside the core. |
| Sow | `pop.sow(n, { genes? })`, counted and reported. | Cells from nothing are the one thing a living population cannot make for itself. The host decides when, and every sowing is on the record. This is the author's rule that the host is a seed bank and not a keeper **[ours]**. |
| Turn on places | Once, at creation: the split size and the number of places. Read `cell.place`. | The one structural option the theory recommends (Traulsen and Nowak 2006). A host may route a cell's act by its place. It cannot move a cell. |
| Read marks | `cell.mark`. | A mark is public by nature: other cells read it. A host that reads it learns nothing a cell could not. |
| Seed, save, restore | `seed`, `pop.toJSON()`, `flock.from(saved)`. | Reproducible runs. A saved population carries its laws, and a restore under other laws is refused. |
| Watch | Events, `pop.census()`, `pop.measures()`, `pop.consult(senses)`. | All read-only. `consult` asks the eldest cells to act and charges, ages and pairs no one. |

## 4. What a host cannot reach, and why each wall is there

| Sealed | What the host would do with it | Why the wall is here |
|---|---|---|
| Which cell answers an ask | Hand favored cells more acts, which is selection by the back door. | `pop.ask()` hands out the living cell that has waited longest. That order is fair and blind to genes, so the core's only selection stays death and consent. |
| Who meets whom | Pair cells it likes. | Meeting is the order of answers. Pairing by a chooser is the selection step the design leaves out (law 4, law 8). |
| Who breeds | Force or forbid a birth. | Consent is each cell's, by its own genes (law 5, and Soros and Stanley 2014, condition 3). Echo's designers added a rule to stop agents that accept every mate from proliferating (Hraber, Jones and Forrest 1997). Here no such rule exists: if cells that accept everyone spread, that is a result the population meets and the measures report, not one the host prevents. |
| What a child inherits | Hand a child chosen genes. | Variation is blind (law 7). A host that wants particular genes in the population can sow them, and the sowing is counted. |
| A cell's energy | Pay or fine a cell directly. | Income comes only from the flow by the signal's weight (laws 2 and 3). Direct payment is the designer's credit assignment, which belongs in a separate module if anywhere ([`axioms.md`](axioms.md), "not in the core"). A cell's wealth appears to the host only in aggregate, in the census. |
| The laws and their constants | Change them mid-run, or by the result of a run. | One history, one algorithm **[ours]**. Constants are fixed before the first experiment and recorded in every saved population. |
| The tax, the price of a child, the rates of variation | Tune them per task. | A law tuned to a task is the designer's hand. If a world needs other laws, it is another world, built on `parts`. |

## 5. What the wall cannot stop

The walls are a contract enforced by the shape of the API. They stop accidents and make the hand visible. They do not stop a
host that means to steer.

- A host owns the order of its answers, because it owns time. Holding one answer back changes who meets whom. That is the
  host's world acting, and it is allowed, but a host that times answers in order to pair cells has written a selection step.
- A host can report a loss that did not happen. `lost()` is a claim about the world. A host that calls it on cells it judges
  weak has written truncation selection.
- A saved population is data. A host can edit it before restoring. The restore checks the shape and the laws, not where the
  data came from.

Each of these is the host leaving the method. The README says so in one line, and a run produced that way is not evidence
about these laws.

## 6. Worlds with other laws: `parts`

Some worlds need laws the core does not have. The origin project's world is the first: its cells carry pieces of a page, learn
a tally of what they meet, pay by the byte for each flight, and live under the four rules that the theory files as the
designer's hand (a child priced by rarity, income by piece, restocking with outsiders, the squeeze), together with aging and a
cost on holding energy. Open: the author has not yet ruled on this.

Such a world is written on `bredflock/parts`: the same random source, the same strand reading and crossing, the same measures,
with its own economy and its own rules about matter. Two things follow. **[ours]**.

1. The shared parts are tested by the origin world itself. Written on `parts`, the origin world must match the origin project's
   own model within run-to-run spread on the same seeds. That is the proof that the strand and the inheritance in this package are
   the ones the origin project's findings were made with.
2. A run made on `parts` is not a run of the core. Its measures say which laws produced it. The documents never report an
   origin-world result as a property of the core.

## 7. A separate module for the designer's credit, if it ships

Paying each cell the difference it makes to a whole-population score (Agogino and Tumer 2004, *Evaluation functions for
multi-rover systems*) is the most direct tool for aligning the cells with the whole **[established]**. It is also the end of the
conflict between levels that the measures exist to show. If it ships, it is `bredflock/steer`, its first line says "designer's
credit assignment: switches off emergent conflict between levels", and a population built with it records that in its laws.
It is not in the first build.

## 8. Choices in this design that rest on nothing yet

These are **[ours]** and untested. Each is named so that the experiments can test it.

- Handing out the cell that has waited longest. An alternative is a draw by chance. Both are blind to genes.
- The default time-to-live of ten times the living population, counted in answers.
- Consulting the eldest cells for the read-out, and combining their acts by the median.
- The tax per answer as the only cost of living, with no separate fare per act. A cell that waits pays the same as one that
  acts. This is what makes the size settle (more cells, more tax per answer, the same flow), and it differs from the origin
  project, where a cell paid per flight.
- A signal weighed against an exponential mean of recent signals. Income is then conserved on average, not exactly.
