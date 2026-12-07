# Boundary

Where the package ends and a host's world begins. The package holds laws. A host's world holds tariffs and meaning. This
document gives the concepts that cross the line, the concepts left out and why, and then builds the origin project's flock on
top of them, rule by rule. Ledgers, as everywhere in these documents: **established**, **adapted**, **ours**.

## 1. The ruling, and the test for a concept

The ruling is stated in [`position.md`](position.md), section 3, and in [`ledger.md`](ledger.md). In short: the package
offers the smallest set of general concepts that compose into the origin project's use and into the most other uses, and the
origin project's own rules move, unchanged, from the algorithm into its world file. Two tests follow.

1. **A concept earns its place by being needed by the origin project and by at least one unrelated use.** A concept only the
   origin project needs lives in the origin world. A concept no use needs does not ship. A concept only unrelated uses need does
   not ship either, and its cost to them is written in [`limits.md`](limits.md), section 6.
2. **The origin world, built on the package, must match the origin model run beside it within their run-to-run spread**
   ([`design.md`](design.md), section 6). A law that would make that impossible is wrong. Where the origin's exact behavior and
   an unrelated use pull opposite ways, the origin wins, and the cost is written in [`limits.md`](limits.md).

The design was tested twice before any code. The origin world was written on the documented interface rule by rule, and each
place where it could not keep the origin's behavior was measured on a rerun of the origin model. Five hosts far from the
origin and from each other were written against the interface by someone reading only the documents. They are described in
[`use-cases.md`](use-cases.md):

- **(a) A request policy.** Timeouts, retries and hedging for calls from a live service.
- **(b) Detectors with late verdicts.** Cells look at a stream of account events. A flag gets its verdict days later, or never.
- **(c) Creatures on a grid.** Food, hazards, moves and meetings on tiles. No task.
- **(d) Prompts and a slow judge.** A prompt's text is the payload. A noisy judge scores its output.
- **(e) Two islands.** One population over two processes, with crashes, restores and attempted migration, chosen to break the
  interface.

None of these is claimed to work. They test whether a concept is general, not whether the method wins
([`applications.md`](applications.md), [`limits.md`](limits.md)).

## 2. The concepts

| Concept | The package's law | The host's part | In the origin project | Unrelated uses that need it |
|---|---|---|---|---|
| **Reward** | At its answer a cell is paid the flow times its weight over the total weight, at most one (law 2). | What a weight is, by any logic. Optionally the total, when it is known. | The trip it came home from, times the sum over its pieces of one over the number of carriers, over a total of 16 pieces. | (b) confirmed flags over flags made; (c) food eaten, over a constant total; (d) the mean of its last judged scores. |
| **Loss** | A lost cell is dead, with its genes, energy and payload, and nothing rebuilds it. An answer that never comes within the time-to-live is a death too (law 1). | When a cell was lost. | A ping that did not come home, judged by the ground. | (a) a failed call; (b) a refuted flag; (c) a hazard. |
| **Flow** | Energy enters only as a flow. Every change is counted. Income above the purse is lost (law 2). | The rate, how it changes as the run goes, and the purse. | The flock's budget of flight. The squeeze moves it. A purse of 8,000. | (a) a controller that holds enough cells for the calls in flight; a purse in (a), (b), (c), (d). |
| **Tariff** | Every act is paid for at the answer before it, and a cell that cannot pay dies. A new cell's first act is paid as far as its energy goes. Every child is priced, both parents pay their parts, the answering parent keeps its next fare, and no child is born if either cannot pay (laws 3 and 6). | The price of an act and of a child, as functions of the cells. An infinite child price forbids. | A fare of a byte of energy a byte flown, dearer by 1/300 for each flight made, plus a hundredth of what the cell holds. A child at three a byte, each parent paying for the pieces it gives, weighted by rarity, infinite when there is no room on the wire or the page is not whole. | Act: (a) attempts made, (b) a flag costs more than silence, (c) a move costs more than standing, (d) tokens. Child: (c), (d). |
| **Senses** | Genes read senses, summed and gated in order (law 7). Built in: `always`, `age`, `rich`, and at a meeting `kin`. | Its own senses, their values at an act, and what one cell senses of another at a meeting. | `rare` (in flight, how seldom its own rarest piece has been met; at a meeting, the mate's appeal) and `lack` (the share of the mate's pieces it does not carry). | (a) queue length, hour, size; (b) the event's features; (c) food nearby, crowding, hazards; (d) the document's length. |
| **Acts** | Genes produce acts, readable at an act, at a meeting and at rest. Built in: `choosy`, `if`, `mut` (laws 5, 7 and 8). | Its own acts, their scale, and what it does with them, including at a birth. | `trip` (the trip it prefers), `stray` (how far from it it will go), `small` (how much of a child's room is left empty, read at the birth). | (a) timeout, retries, hedge; (c) moves; (d) temperature, examples, and `mix`, read at the birth. |
| **Consent** | A child only if both agree, each with chance appeal to the power of its own choosiness (law 5). | Which sense is a mate's appeal. | `rare`: how seldom, by its own tally, a cell has met the pieces its mate carries, averaged over them. | (d) how unlike two prompts' texts are; (c) the default, which refuses only a mate that is an exact copy. |
| **Payload** | None: the package carries it, never reads it, hands it to the host at a meeting and at a birth, and passes on nothing but genes and the price paid (law 8). | What a cell carries, what a child is given, and what a cell learns in its life. | The pieces of the page and the tally of pieces met. A child gets a chance draw of its parents' pieces and a fresh tally. | (c) a position; (d) the prompt's text and its scores; (b) the verdicts of its flags. |
| **Sowing** | Only the host makes cells from nothing, by an explicit call, and every sowing, copy and unit of sown energy is counted (law 10). | When, how many, with what genes, energy and payload. | The first flock. After a piece has no carrier for ten seconds, two cells for each missing piece with a sown cell's genes ("outsiders"). After extinction, a whole flock from the strands saved at the last census. | All five: a first population, and a new one after extinction. |
| **Meeting** | The answering cell meets the cell held in its place, if that cell lives, and is then held there itself if it lives (law 4). | The place, if any. | The ground held the last cell to land for 0.04 s. A new place whenever that moment has passed gives the same rule. | (a) the backend a call went to; (c) the tile. |

Every concept is needed by the origin project and by at least one of the five. The time-to-live, the read-out, `pop.cells()`,
seeds, saving, events, test builds and measures are parts of the interface, not concepts of the world: they change nothing in
how cells live ([`interface.md`](interface.md)).

## 3. Concepts considered and left out

| Concept | Why it is not in the package |
|---|---|
| A clock in the package | The package's clock is the order of answers. Where the origin world needed time (the hold, pay for the trip), the host gives it: as a place, and inside its weight. |
| Pay for the time an act took | The first version of this design had it as a term of law 2. None of the five hosts used it, and in (a) it would pay a slow call more than a fast one. The origin world puts its trip into its weight over a constant total, which gives its pay exactly. |
| Pieces, rarity, room on the wire | Only the origin project needs them. They are its payload and its tariffs. |
| An answer that is neither home nor lost | Hosts (a), (b), (d) and (e) wanted one, for a cancelled call, a stale flag, a judge that timed out, a request lost in a crash. The origin does not need it, so it fails the first test. A host gives such an answer as a weight of zero in a place of its own ([`interface.md`](interface.md)). The cost is in [`limits.md`](limits.md), section 6. |
| The act just answered, passed to the act tariff | Hosts (a), (b), (c) and (d) priced an act by what it did. Each kept the fact in its payload and read it in its tariff, which works and needs no change. Two of the four needed facts that are not act values (attempts made, tokens used), so passing the values would not have spared them the payload. |
| Moving a living cell between populations | Only (e) wanted it, and the origin does not. Done by `lost()` and `sow()`, it records a death and a sowing that did not happen, and the copy is marked as such in the record. |
| Adding senses or acts to a living population | Hosts (a), (b) and (e) add features over months. A new vocabulary changes what genes can read in the middle of one history, against the author's rule of one history under one algorithm ([`ledger.md`](ledger.md)). |
| Asynchronous hooks | Only (d) wanted one. |
| Refusing a sown strand equal to a living cell's | It would close a way to clone and to keep elites, but the origin world sows a whole flock by drawing strands from a pool with repeats. The origin wins. Copies are marked instead. |
| Marks: a value a cell's genes set and other cells may read | No use names a need. They wait for one, as a built-in act `mark` and a sense of how alike two marks are. Tag cooperation is disputed (Riolo, Cohen and Axelrod 2001, abstract, against Roberts and Sherratt 2002, abstract). |
| Groups that split when full and are removed at random | The theory's least-orchestrated route to a second level of selection (Traulsen and Nowak 2006) **[established]**, but no use names a need, places gave every host the structure it asked for, and the origin project's one model with groups kept the page only because the ground copied between them *(origin record)*. |
| A cap on genes as a host option | The package keeps the origin's limit of 64 as a constant. A host that wants strands kept short prices their length in its act tariff. |
| A separate module for the designer's credit | A host can give a difference reward as a weight. It is the host's choice, and the documents name it for what it does ([`position.md`](position.md), section 4). |

## 4. The origin project on top

This is the origin project's bred flock, written as one world on the package. Every rule of that flock that is about the site
is here and nowhere in the package. The code is a sketch for the world file in `examples/origin/`. Helpers named in comments
(`bytes`, `room`, `load`, `deal`, `shuffle`, `carry`) are a few lines each. The constants are the origin model's values as it
last ran. The test is section 1, rule 2, against the model run beside it.

The ground keeps its own count of the carriers it believes alive, by its own judgment of loss, as the origin ground did. It
reads its own count everywhere the origin did, never the package's `pop.size`, which still counts cells the ground has given up
and not yet reported.

```js
const K = 16, FARE = 1, COST = 3, AGE = 300, HEAVY = 0.01, POW = 3, HOLD = 0.04
const BUDGET = 0.94, ALLOW = 197_000, INCOME = 185_180, FLOOR = 50_000, SQUEEZE = 0.14, RELIEF = 0.15
const copies = new Array(K).fill(0)          // carriers of each piece the ground believes alive
const whole = () => copies.every(n => n > 0)
```

**The six senses and six acts.** Four senses and three acts are built in. The origin world declares the other two senses and
three acts, with the origin's scales and slips, so that a strand has the same 36 slots it had. The built-in `choosy` slips by
2.976, the origin's value.

```js
senses: ["rare", "lack"],
acts: {
  trip:  { base: 0.241, span: 0.121, min: 0.12, max: 0.362, slip: 2.1 },
  stray: { base: 0.055, span: 0.025, min: 0.03, max: 0.08,  slip: 5.08 },
  small: { base: 0,     span: 1,     min: 0,    max: 0.9 },
},
rich: 1200 * COST,                           // energy against about what a child costs
purse: 8000,
ttl: Infinity,                               // the ground judges loss itself
```

**A flight.** Every free cell is flown at once: after each answer the world takes every cell `ask()` gives. The cell senses
how seldom its own rarest piece has been met, after this landing's meeting, and its acts say where it would like to fly.

```js
for (let cell; (cell = pop.ask()); ) {
  const { trip, stray } = cell.act({ rare: rarest(pop.view(cell.id)) })   // 1 − its tally of its least-met piece
  fly(cell, pickMachine(trip, stray))                                     // the ground's own choice of a free machine in range
}
```

**The hold on the last cell to land** is a place. A new place whenever the moment has passed since the last landing that
lived means no one is held there. A cell that starves at its landing does not take the place (law 4), so the world moves its
mark only when the lander lives. A whole sowing starts a new place.

```js
let ground = 0, last = -Infinity, trip = 0
function landed(cell, at, rtt) {
  if (at - last > HOLD) ground++
  trip = rtt                                                       // read by the weight below
  const r = cell.home({ place: ground })
  if (!r.starved) last = at
}
```

**Loss judged by the ground.** The ground counts a flight's pieces down when it judges the flight lost and up again if the cell
comes home after all, as the origin ground did. It calls `lost()` only past its own limit, so the package never sees a death
it would have to undo. (The proof of experiment 000 runs in fast time against a modeled line, and there the world calls
`lost()` at the moment the line takes a flight, as the origin model's own truth does. A real host has no such truth and uses a
limit.)

**Pieces and the tally** are the payload: `{ pieces, mask, tally, wire }`.

**The meeting.** The landing cell learns what the held cell carries, and each judges the other by its own tally.

```js
meet(a, b) {
  learn(a.payload.tally, b.payload.mask)     // each byte moves 1/16 of the way toward 255 or 0
  return [{ rare: judge(a, b), lack: lack(a, b) }, { rare: judge(b, a), lack: lack(b, a) }]
},
appeal: "rare",                              // judge(me, other): mean over other's pieces of 1 − me's tally / 255
```

**What a child is given**: a chance draw of the parents' pieces, as many as fit in the room the parents leave it, and a tally
with no opinion. `small` is each parent's act as read at the meeting.

```js
birth({ a, b, child }) {
  const order = shuffle(union(a.payload.pieces, b.payload.pieces))
  const fill = 1 - (a.acts.small + b.acts.small) / 2
  return carry(load(order, room(child.genes.length), fill), child.genes.length, freshTally())
},
```

**Income by piece, paid for the trip** is the reward. Each piece's part of the flow is split among its carriers, and a cell is
paid for the trip it came home from. Over a constant total of 16 this is the origin's pay to the byte.

```js
reward: {
  weight: c => trip * c.payload.pieces.reduce((w, p) => w + 1 / Math.max(1, copies[p]), 0),
  total: () => K,
},
```

**The fare, aging and the cost of holding energy** are the act tariff. A child's first flight is its bytes, which the package
takes from the child's price as far as the price goes (law 3), so a child priced below it starts with nothing, as in the
origin. A sown cell's first flight is free.

```js
act: c => c.answers === 0
  ? (c.parents ? FARE * bytes(c) : 0)
  : FARE * bytes(c) * (1 + c.answers / AGE) + HEAVY * c.energy,
```

**A child priced by rarity, both parents paying for what each gives, and no child without room or a whole page** are the child
tariff. A piece both carry is the answering cell's to pay for, and the rest of the child (its head, genes and tally) is halved.

```js
child({ a, b, child }) {
  const k = child.payload
  if (!whole() || now() <= sownAt + 3 || !k.pieces.length) return Infinity
  if ((loadNow() + k.wire) / Math.max(0.12, tripNow) > 0.95 * pop.flow / BUDGET) return Infinity   // no room
  const mean = copies.reduce((s, n) => s + n, 0) / K
  const w = p => Math.min(4, Math.max(0.05, (copies[p] / mean) ** POW))
  let pa = 0, pb = 0, plain = 0
  for (const p of k.pieces) {
    const by = size[p] + PER; plain += by
    if (a.payload.mask[p]) pa += by * w(p); else pb += by * w(p)
  }
  const rest = (k.wire - plain) / 2
  return [COST * (pa + rest), COST * (pb + rest)]
},
```

**The squeeze** is the world changing its flow: a little less each minute while the page is whole, more each time it is lost.

```js
every(60, () => { if (whole()) pop.flow = Math.max(BUDGET * FLOOR, pop.flow * (1 - SQUEEZE / 60)) })
function pageLost() { pop.flow = Math.min(BUDGET * ALLOW, pop.flow * (1 + RELIEF)) }
```

**Restocking with outsiders** is the world calling `sow`. Ten seconds after a piece has no carrier, two cells for each missing
piece, with a sown cell's genes and no energy, each loaded to the room of a cell with four genes as the origin loaded them.
When the ground believes no cell alive, a whole flock instead.

```js
function rescue() {
  const missing = [...copies.keys()].filter(p => copies[p] === 0)
  if (!missing.length) return
  if (known.size === 0) return sowWhole(genePool)                  // the ground's own count, not pop.size
  pop.sow(2 * missing.length, {
    genes: () => sownGenes(),                                      // always → trip, always → stray, always → choosy
    energy: 0,
    payload: i => carry(load(pieceFirst(missing[i >> 1]), room(4), 1), 3, freshTally()),
  })
  sownAt = now()
}
```

**The gene pool and a whole flock.** Every ten seconds, while the ground believes four or more cells alive, the world copies
their strands from `pop.cells()`. A whole flock is dealt so that every piece has as many carriers as any other, as many cells
as 0.85 of the flock's share of the wire carries, each with 1,800 of energy and a strand drawn from the pool with repeats. The
package marks the repeats as copies. The origin's own measures counted such a cell as a child of the cell whose strand it
copied, and the world records that from the ids `sow` returns. A whole sowing starts a new place.

**The flow at the start** is the model's income, 185,180 bytes a second (0.94 of its share of the wire, 197,000).

**The origin's measures** read the `"birth"` event's gene sources for its measure of takeover and its tree of genes explored.

That is every rule of the bred flock as it last ran. The coded flock, the reading of the page from the air, and the wire's
ceiling are the host's own system and are not part of the population at all. The origin's controls (no heredity, inert genes,
a fixed choosiness, a choosiness that does not slip) are the package's test builds.

### What was checked, and what the rebuild must still show

The sketch was written in full against the interface before this version of the documents, and each point where it could not
keep the origin's behavior was measured on the origin model *(origin model, rerun)*. One was a break: the earlier law 6 refused
a child priced below its first act, and that gave 92 ± 24 losses an hour against 9.2 ± 2.0. Law 3 now pays a child's first act
as far as its price goes. The others were points the documents left open and the origin decides one way: whether a starving
lander takes the place (law 4), when the answering parent's next fare is judged (law 6), which reading of `mut` sets a child's
slip (law 8), whether the purse bounds a child's start (law 2), and the formula of an "if" gene and the slip of `choosy`
([`axioms.md`](axioms.md)). Each now follows the origin.

The rebuild has not been run. It must match the model run beside it within the spread over seeds, not draw for draw
([`design.md`](design.md), section 6).

## 5. What else the line changes

- **The host sees a cell's energy**, read-only, because a tariff on holding energy must.
- **The flow may change during a run**, counted and emitted. The documents describe it as the world's regulator.
- **`kin` is a built-in sense**, as in the origin. Marks wait for a use.
- **The host can list the living**, through `pop.cells()`, because the origin's gene pool and three of the five hosts need the
  strands, and `reward.weight` already sees every cell.
- **A host can steer more**, because a tariff, a weight, a place and an appeal are functions of a cell.
  [`design.md`](design.md), section 5, says what the wall cannot stop and what the record shows instead.
