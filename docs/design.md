# Design

How the package is laid out: what is sealed, what a host supplies, what a host can reach, and why each wall stands where it
does. The core and the measures are built in `src/`; the baselines are not. The laws it implements are in [`axioms.md`](axioms.md),
the calls in [`interface.md`](interface.md), the line between the package and a host's world in [`boundary.md`](boundary.md),
and the hosts written to test that line in [`use-cases.md`](use-cases.md). Ledgers, as everywhere in these documents:
**established**, **adapted**, **ours**.

## 1. The principle of the layout

The package holds laws. A host's world holds tariffs and meaning. **[ours]**: this is the author's ruling on the boundary
([`position.md`](position.md), section 3).

The package enforces that every act and every child is paid for, that both parents agree and both pay, that a lost cell is
dead, that energy enters only as a flow shared by weight, that variation is blind, and that nothing ranks. The host says what
a reward is, what an act and a child cost, what a cell carries and what a child is given, which sense is a mate's appeal, when
to sow, and how the flow changes. Everything about how cells live, meet, breed, pay and die, given those answers, happens
behind the wall.

A concept crosses the wall only if the origin project and at least one unrelated use need it. Machinery that changes nothing in
how cells live (the read-out, saving, seeds, events, measures, the time-to-live) is the interface and is judged by whether a
host needs it.

The wall has a second job. It makes the designer's hand visible. A host can steer a population only through what it supplies:
its tariffs, its rewards, its appeal, its places, its payloads, its sowings and its flow. Each of these is a named function or
a counted call, so a reader of a run can tell the laws' part from the world's part. That is also why the origin project's rules
moved out of the package and into its world: there they are visible as that world's choices, and the package's laws are the
same for every host.

## 2. Files

| Path | What it holds | Reachable from a host |
|---|---|---|
| `src/index.js` | `flock(options)` and `flock.from(saved, options)`: the sealed face. Checks every option, settles the vocabulary and compares a saved record. | Yes. The package's export `.`. |
| `src/rng.js` | The seedable random source. Every draw in the package goes through it. | No. |
| `src/strand.js` | Genes: how a strand is read against senses, in order, with "if" genes. How two strands cross, slip, double, drop and change kind, with where each gene came from; `kin`; a strand's hash. | No. |
| `src/life.js` | The laws: income, fares, death, meeting, consent, payment, birth, sowing, the time-to-live, the five test builds. Holds the population, its views, handles and events, and checks every value a hook returns. Calls the host's functions at fixed points. | No. |
| `src/shadow.js` | The neutral shadow: the same births and deaths as the real run, event by event, falling on cells chosen by chance and made by `strand.js`'s crossing and nothing of `life.js`; the ledger of descent and gene sources the measures keep of every population; the vocabulary read from a population's record. | No. Read through measures. |
| `src/measures.js` | `measures(pop, options)` and `measures.from(saved, pop, options)`: per window, the Price decomposition of each trait, takeover, persistence-filtered MODES metrics, activity statistics and teams, each with the band of its reference ([`measures.md`](measures.md), section 7). Reads a population through its record, `pop.on`, `pop.cells()`, `pop.view()` and `pop.census()`, and never writes. | As the export `./measures`. The core does not load it. |
| `examples/origin/` | The origin project's world, written on the package, with all of its own rules in one world file, and a fast-time world to run it in. | An example, and the package's proof (section 6). |
| `examples/uses/` | The five hosts of [`use-cases.md`](use-cases.md), each with a small made-up world so it runs. | Examples. |
| `examples/baselines/` | Uniform random, (1+1)-ES, sliding-window Thompson sampling, a steady-state GA on the same genome. | Examples. |

`package.json` exports `.` and `./measures`. There are no dependencies, no install scripts, no build step, and no access to the
network, the file system, timers or `eval`. The package takes numbers and calls the host's functions, and gives numbers back.
Saving is a value the host stores where it likes. **[ours]**: a component that might sit in a control path should be inert,
pinned and vendored ([`applications.md`](applications.md), section 3). The package stayed `"private": true` until the
experiment in [`PROTOCOL.md`](experiments/001-against-ordinary-methods/PROTOCOL.md) had a result. It has one
([`RESULT.md`](experiments/001-against-ordinary-methods/RESULT.md)), and the package is still private: whether to publish is
the author's decision.

## 3. What a host supplies

Each row is one concept of [`boundary.md`](boundary.md). Each has a plain default, so a host that supplies nothing still runs.

| The host supplies | How | Why this is the host's |
|---|---|---|
| Senses | Names, each with an optional range that the package scales to 0..1. At an act, the host gives their values. At a meeting, a function `meet(a, b)` gives what each cell senses of the other. | The host is the only one who knows its world. This is also the honest ceiling: the cells combine the senses they are given and cannot invent new ones (Taylor 2015, requirement 2, asks for more, and the design does not claim it). |
| Acts | Names, each with a base, a span (how far one full gene moves it), bounds and a slip. | The host must be able to use what a cell does. The base and span fix the scale once, so no host tunes gene units. |
| The appeal | The name of one sense. | What makes a mate worth bearing with is a meaning of the world. The law (appeal to the power of choosiness, both must agree) is the package's. |
| Tariffs | `tariff.act(cell)` and `tariff.child({ a, b, child })`, each returning a price. An infinite child price forbids the child. | A price is a fact of the host's world: bytes on a wire, a battery's charge, a request's cost. The law that every price is paid is the package's. |
| Rewards | A weight given with an answer, or a function `reward.weight(cell)` and, if the host knows it, `reward.total()`. | What counts as doing well is the host's goal, and it enters here and nowhere else. The law (a flow shared by weight, paid at the answer) is the package's. |
| Payloads | Any value a cell carries. `birth({ a, b, child })` returns the child's. | The package never looks inside. What a child is given, and whether it inherits anything its parents learned, are the world's. |
| The flow and the purse | `flow` at creation and `pop.flow = x` at any time. `purse` once. | The flow is the world's supply of energy. How it changes is the world's. Every change is counted and emitted. |
| Places | `place` with an answer. | Where cells meet is a fact of the world: a region of an arena, a server, a window in time. |
| Sowings | `pop.sow(n, { genes?, energy?, payload? })`. | Cells from nothing are the one thing a living population cannot make for itself. The host decides when and with what, and every sowing is counted. |

## 4. What a host can reach, and what it cannot

| The host can | How | Why this is a door and not a hole |
|---|---|---|
| Ask for a cell and give it senses | `pop.ask()`, then `cell.act(senses)`. | The host owns time and the number of acts in flight (PettingZoo's stance). It does not choose which cell. A host may take every free cell at once and use them in its own order. |
| Answer | `cell.home({ reward?, place? })` or `cell.lost()`. | This is the world speaking. |
| Read a cell, or all of them | A read-only view by id, or `pop.cells()` for the living: id, answers survived, energy, genes, parents, payload, and its acts on any senses. | A tariff that charges for holding energy must see the energy. A host that sows again after an extinction must see the strands. A view changes nothing, and `reward.weight` already sees every cell. |
| Read and change the flow | `pop.flow`. | The flow is the world's. Each change is counted. |
| Set a time-to-live | Per population, optionally per ask. | Answers that never come must end somewhere, or handles leak and the dead stay alive. |
| Seed, save, restore | `seed`, `pop.toJSON()`, `flock.from(saved, options)`. | Reproducible runs. A saved population carries its laws, and a restore under other laws is refused. |
| Watch | Events, `pop.census()`, `pop.consult(senses)`, and the measures. | All read-only. `consult` asks the eldest cells to act and charges, ages and pairs no one. |
| Choose a test build | `test` at creation. | One of five closed controls, recorded in the laws and named in every event (see [`axioms.md`](axioms.md)). |

| Sealed | What the host would do with it | Why the wall is here |
|---|---|---|
| Which cell answers an ask | Hand favored cells more acts, which is selection by the back door. | `pop.ask()` hands out the living cell that has waited longest. That order is blind to genes. |
| Who meets whom | Pair cells it likes. | Meeting is the order of answers within a place (law 4). |
| Who agrees | Force or forbid a birth for a pair. | Consent is each cell's, by its own genes (law 5). The host names the appeal, which applies to every pair alike. |
| What a child's genes are | Hand a child chosen genes. | Variation is blind (law 8). A host that wants particular genes in the population can sow them, and the sowing is counted. |
| A cell's energy | Write it. | Energy moves only by the flow and the tariffs (laws 2, 3 and 6). |
| The laws and their constants | Change them mid-run, or by the result of a run. | One history, one algorithm **[ours]**. |

The package refuses, and leaves the population as it was before the call, every value that would open the sealed part
directly: a price that is negative or not a number, an infinite act price, a weight or a total that is negative or not a
number, a flow that is negative or not finite, and a change to the population made from inside a hook; a share above one is
cut to one. Each part of a child's price is read once, and only that copy is checked and paid. These checks cost the origin
world nothing.

## 5. What the wall cannot stop

The walls are a contract enforced by the shape of the interface. They stop accidents and make the hand visible. They do not
stop a host that means to steer, because a tariff, a weight, a place and an appeal are the host's, and a host computes them
from a cell. Each way below was found by writing a host ([`use-cases.md`](use-cases.md)). Where it cannot be closed without
taking away what the origin world needs, the record shows it instead.

- **A tariff can judge.** A price keyed to a cell's genes is selection written as a price. A large finite act price kills a
  cell the host dislikes, logged as hunger: the `"death"` event carries the price and the energy, and the census counts deaths
  where the price was above the purse. The origin world's price on rarity sits between a fact and a judgment: it is computed
  from a fact (how many cells carry each piece), and it was put there to favor the cells the page needed.
- **A child tariff can screen.** It sees the child's genes and payload. The child's view has no `acts()`, so testing a child's
  policy takes reading its genes by hand, but a host can still do it. A child price of zero breeds for free, and its first act
  is then unpaid (law 3).
- **A weight can rank.** A reward that compares cells is relative fitness, and a difference reward removes the conflict between
  levels by construction (Agogino and Tumer 2004) **[established]**. A total below the real sum pays more than the flow. The
  share is cut at one, and the census sums the shares paid (`shares`) so that it shows.
- **Places and the appeal can pick mates.** A place keyed to two chosen cells puts them alone together, and an appeal of exactly
  1 or 0 makes the choice for them, whatever their choosiness. The `"meet"` event carries the place and both appeals, and the
  census reports how often an appeal was exactly 0 or 1. Under the default appeal every appeal is 0 or 1 by the package's own
  rule, so these counts audit a host only where it names an appeal.
- **A sowing can copy.** A host can sow copies of the cells it ranks highest, with energy it chooses. The origin world must
  sow copies of a pool of strands after its flock dies, so copies are not refused. Each copy of a living strand, or of another
  in the same sowing, is marked in the `"sown"` event, and sown energy is counted apart from income. A copy of a dead strand is
  not marked, because the package keeps no record of the dead: a host can bring a dead cell back from a view it kept, and the
  first draw of each strand from the origin world's gene pool after an extinction reads as fresh.
- **A host owns the order of its answers**, because it owns time. Holding one answer back changes who meets whom.
- **A host can report a loss that did not happen.** A host that calls `lost()` on cells it judges weak has written truncation
  selection.
- **A saved population is data.** A host can edit it before restoring. The restore checks the shape and the laws, not where the
  data came from.

Each of these is the host leaving the method or choosing a world. The README says so in one line, and the documents file each
world's choices in the ours ledger with their evidence.

## 6. The proof: the origin world on the package

The origin project's flock is the first world written on the package, and it is the test the package must pass. Its world
file holds all of its own rules and nothing of them is in the package: pieces and the tally of pieces met (payload), income by
piece and pay for the trip (reward weight), a child priced by rarity and no child when there is no room on the wire or the page
is not whole (child tariff), the fare, aging and the cost of holding energy (act tariff), the squeeze (changing the flow),
restocking with outsiders and a whole flock from the gene pool (sowing), and the hold on the last cell to land (place).
[`boundary.md`](boundary.md), section 4, gives each in host code. **[ours]**.

1. **The target is the origin model run beside the rebuild**, on the same seeds, the same simulated world and the same
   settings, over hours 3 to 8 of 8 on six seeds. The rebuilt flock must match it within the run-to-run spread on page losses an
   hour, living cells and births an hour. A figure from the record is not the target: the same setting has measured differently
   on another day. Run at its own defaults, the model gives 9.2 ± 2.0 page losses an hour, 57.6 cells and 51,800 births an hour
   *(origin model, rerun; confirmed on six seeds with a page of 18,603 bytes: 9.22 ± 1.99, 57.55 and 51,811)*. If a law as documented makes the match impossible, the law is wrong and is corrected here before any
   other experiment. One law already was: a refusal of children priced below their first act gave 92 ± 24 losses an hour, and
   law 3 now pays a child's first act as far as its price goes.
2. **The model, not the engine that flew.** The engine took the held parent's part of a child when that cell next landed, and
   floored its energy at zero then. It also computed the in-flight sense `rare` before the landing's meeting. The package takes
   the part at once, as the model did, and the rebuild computes `rare` after the meeting, as the model did. The flock as it flew
   differs from the rebuild in these two ways.
3. **Within spread, not draw for draw.** The package draws consent, then the child's genes, then asks the host for the payload
   and the price. The model checked whether the page was whole after consent and before the genes. The distributions are the
   same, and the seeds do not give the same runs.
4. A run of the origin world is a run of the package with that world's tariffs and rewards. Its measures say so. The documents
   never report an origin-world result as a property of the package's laws alone.

## 7. Choices in this design that rest on nothing yet

These are **[ours]** and untested. Each is named so that the experiments can test it.

- Handing out the cell that has waited longest. An alternative is a draw by chance. Both are blind to genes.
- The default time-to-live of ten times the living population, counted in answers.
- Consulting the eldest cells for the read-out, and combining their acts by the median. In a world where doing nothing is safe,
  the eldest are the least active cells, not the best.
- The default tariffs (an act costs 1, and 1/64 more for each gene, and a child costs three times its first act, half from each
  parent). The ratio of three is the origin world's, where a child cost three bytes for each byte it flew as and a flight one.
  The cost of genes stands in for the origin world's two bytes a gene.
- The default appeal, `unlike`: 1 for any mate, and 0 for a mate of `kin` 1, such as an exact copy. A host that names no
  appeal has declared nothing that makes one mate better than another, so the package prefers none: consent refuses only a
  copy of oneself, choosiness acts on nothing until a host names an appeal, and the economy alone limits births. It replaced
  one less `kin`, under which a sown population could hardly breed: choosiness of 4 to 12 put each cell's chance of agreeing
  near `unlike` to the 8th, which is nothing between relatives (the README's host: 10 births, and 49,938 of 49,987 meetings
  refused). The fault, the candidates and the rule that chose among them are in [`ledger.md`](ledger.md), "The default appeal".
- The default sowing (one `always` gene to each act, strengths drawn from −0.5 to 0.5), which leaves choosiness at 4 to 12.
- A sown cell's first act paid as far as its energy goes, the rule the origin used for children. The origin's sown cells had a
  free first act, so either rule reproduces it.
- The share cut at one, and the census's sum of the shares paid.
