# Axioms

Everything in the package follows from these ten laws. They are the laws of the origin algorithm as it last ran, with the
site taken out of them. Each law is one sentence, then its ledger, its source, and what it rules out. Ledgers: **established**
(from the literature, cited), **adapted** (taken and changed, with what changed and why), **ours** (a position taken here, or a
rule found in the origin project, with its earlier name beside it where it has one). The few places where the package departs
from the origin algorithm are listed, each with its reason, in [`ledger.md`](ledger.md) under "Adapted from the origin". Where
the package ends and a host's world begins is in [`boundary.md`](boundary.md). The reasoning behind the laws is in
[`position.md`](position.md). Full references are in [`references.md`](references.md).

*(origin record)* marks a figure from the origin project's record. *(origin model, rerun)* marks a figure from the origin
model run again on six seeds while this design was tested. Neither can be reproduced from this repository.

## Terms

A *cell* is one individual: a strand of genes, an amount of energy, a count of the answers it has survived, and a payload
that the package carries and never reads. A host *asks* for a cell, the cell *acts* on senses the host gives it, and later the
host *answers*: the cell came home, or it was lost. The package's only clock is the order of answers. The host owns time.

The laws name four things that the host supplies. A *tariff* is what an act or a child costs. A *reward* is a cell's weight in
the share of the flow. The *appeal* is the sense by which a cell judges a mate. A *payload* is whatever a cell carries in the
host's world. The package enforces the laws. The host says what these four things are.

## The laws

### 1. A cell dies only when the world takes it: it was lost, its answer never came, or it could not pay for its next act.

- **Ledger.** Established, with one adapted part. Death on failure in the world is the minimal criterion. Death of a cell that
  cannot pay is Echo's rule, and in the origin project it was the second way to die that the author added on purpose. The
  adapted part is the third cause: an answer that never comes within a time-to-live, counted in answers, is a death, and it is
  logged apart from a loss.
- **Source.** Soros and Stanley 2014 (*Chromaria*), condition 1, the minimal criterion. Soros, Cheney and Stanley 2016
  (*Strictness of the minimal criterion*): with no criterion, stagnation came in every control run. Hraber, Jones and Forrest
  1997 (*The ecology of Echo*): an agent without the resources to pay its tax is killed. The split between an ended trial and
  one stopped from outside follows Gymnasium's `terminated` and `truncated` and Optuna's `FAIL` and `PRUNED` (Gymnasium API;
  Optuna documentation).
- **Rules out.** Death by rank, by an age limit, or by replacement with a better child. Rebuilding a dead cell as itself. A
  handle that lives forever because its host forgot it. Aging is not ruled out: a host may make an act dearer with age through
  its tariff, and then age kills only through law 3.

### 2. Energy enters only as a flow, and a cell is paid when its own answer comes: the flow times its share.

A cell's share is its reward weight over the total weight, and never more than one. The total is the sum of the living cells'
weights, or a total the host gives. When the host supplies per-place flows (`flow: { [place]: amount, default?: amount }`),
each place forms its own independent finite resource pool: a cell answering in `place` draws its share from that place's flow
divided by the total weight of living cells currently belonging to that place (its last answered place). With no reward given,
every living cell weighs one, and the share is equal. Income that would take a cell above the purse is lost. The purse bounds
income only: it does not bound what a cell is given at its birth or its sowing. The host sets the flow (globally or per place),
may change it at any time, and may set the purse.

- **Ledger.** Ours: this is the origin algorithm's income rule. Its earlier names are Holland's resource flows (as listed by
  Smith and Bedau 2000), Echo's renewing resource (Hraber, Jones and Forrest 1997) and ELSA's finite shared resources (Menczer,
  Degeratu and Street 2000, abstract). A weight on the share is reward-proportional fitness, which is established (Avida
  multiplies an organism's energy by a bonus for each rewarded task, Lenski et al. 2003).
- **What changed from the origin.** The origin paid a cell for the time its trip took. The package has no clock, and no
  unrelated use wanted pay to grow with the time an act took, so the time is not a term of the law. A host that pays for time
  away puts the time into the weight, as the origin world does: its weight is the trip times what the cell carries, and the
  pay is the origin's to the byte ([`boundary.md`](boundary.md), section 4).
- **What the origin project showed.** With a flow shared among the living, the flow set the flock's size: about 18 cells at one
  income, about 57 at four times it *(origin record)*. Pay with no ceiling let the cells breed to 952 *(origin record)*. The
  origin world used two weightings: an equal share for every living cell, and a share by what a cell carried. With paid
  flights, the equal share lost the page 324 ± 10 times an hour, against 18 ± 7 with the share by what was carried *(origin
  record)*.
- **The caution.** A weight is the one place where the host's goal enters, and a weight that judges cells against each other
  is relative fitness. A relative judgment of merit risks blocking promising paths (Soros and Stanley 2014), and an objective
  can deceive (Lehman and Stanley 2011, *Abandoning objectives*).
- **Rules out.** Energy from anywhere but the flow and the host's counted sowings. A share above one. A payment or a fine aimed
  at one cell from outside the tariffs. Income for a cell that has not answered.

### 3. Every act is paid for: at each answer a cell pays the tariff of its next act, and a cell that cannot pay is dead.

A new cell pays for its first act from what it starts with, as far as that goes, and starts with what is left, never less
than zero. A tariff is a finite number, zero or more. The host gives it as a function of the cell, or takes the default.
Because it is charged at the answer, a tariff may reflect what the cell has just done, through what the host keeps in its
payload.

- **Ledger.** Ours: the origin algorithm's fare. Its earlier names are Echo's tax (Hraber, Jones and Forrest 1997) and
  PolyWorld's energy cost for every act (Yaeger 1994, *PolyWorld*).
- **The first act.** In the origin a child's first flight was paid from its price as far as the price went, and a child priced
  below its first flight started with nothing. That was 30% of the origin's births (29.5% to 31.1% by seed). A rule that
  refused those children lost the page 92 ± 24 times an hour against 9.2 ± 2.0, with 20,800 births an hour against 51,800
  *(origin model, rerun)*. A sown cell's first flight was free, which a host gives as a tariff of zero.
- **What the origin project showed.** With a fare on every flight, births rose from about 2,000 to 11,700 an hour and losses
  of the page fell from 49 ± 5 to 18 ± 7 an hour, over six seeds *(origin record)*. Income by what a cell carried and the price
  on rarity were also in those runs, so the figure is not the effect of the fare alone.
- **Rules out.** A free act after the first. A negative price, which would pay a cell from outside the flow. An infinite act
  price, which would be a death decided by the host and logged as hunger. A tax charged to cells that did not act. A cap on
  wealth set as a law: in the origin world the length of a strand cost bytes through the fare, and a host prices length the
  same way if it wants it priced.

### 4. A child comes only of two cells that meet, and the answering cell meets the cell that answered last in the same place, if that cell still lives.

The host may give each answer a place. With no place given, every answer is in one place. A cell that lives through its
answer is then held in that place, and leaves any place it was held in before. A cell that dies at its answer does not take
the place, and the cell held there stays held. A cell that answers in the place where it is itself held meets no one.

- **Ledger.** Adapted. The origin algorithm held the last cell to land for a moment, and the next cell to land met it. Its
  earlier name is mating on encounter in embodied evolution (Bredeche, Haasdijk and Prieto 2018, *Embodied evolution in
  collective robotics*), which has no central authority that selects parents. What changed: the moment became the host's place,
  because the package has no clock. A host that wants a window in time gives a new place whenever the window has passed
  ([`boundary.md`](boundary.md)). The value of meeting by arrival order is not measured.
- **What the origin project showed.** A lander that starved did not displace the held cell: 4.8% of the origin's meetings came
  after such a lander. Displacing it gave 8.4 ± 1.4 losses an hour against 9.2 ± 2.0, inside the spread, but a different rule
  *(origin model, rerun)*. The law keeps the origin's.
- **Rules out.** Clones. A child of one parent. Pairing by rank or by the package's choice.

### 5. The two must both agree, each by its own genes: a cell agrees with chance equal to its appeal for the mate raised to the power of its choosiness.

The appeal is the value of one sense, the one the host names, as this cell senses the other at the meeting. Choosiness is a
built-in act, read with the senses of the meeting. A cell whose appeal for the mate is zero refuses.

- **Ledger.** Established as a principle, ours as a form. In Echo, recombination needs each agent to find the other acceptable,
  and in PolyWorld both agents must express mating (Hraber, Jones and Forrest 1997; Yaeger 1994). Soros and Stanley 2014,
  condition 3: individuals decide how and where they interact. The form, appeal to the power of choosiness, is the origin
  algorithm's.
- **What the origin project showed.** Choosiness was driven down on every seed, from an exponent of 3 to 7 to between 0.3 and
  1.7 in two simulated hours *(origin record)*. Echo's designers added a rule to stop agents that accept every mate from
  proliferating (Hraber, Jones and Forrest 1997). This package adds none.
- **Rules out.** A child forced on a cell. A cell that judges its mate by anything but its own genes and its own senses.

### 6. Both parents pay, and a parent that cannot pay its part does not bear.

The host prices the child and says each parent's part. Before either pays, the answering cell must hold at least its part
and the tariff of its own next act, and the cell it meets at least its part. Then both pay. The child starts life with what
both paid, and pays for its first act from it by law 3.

- **Ledger.** Adapted. In PolyWorld each parent gives the child a fraction of its energy that a gene sets (Yaeger 1994). Echo's
  copy is paid from a reservoir, with a life history fixed by the world (Hraber, Jones and Forrest 1997). The origin algorithm
  priced the child and had each parent pay for what the child took from it. The package keeps the law (both pay, both must be
  able to, the answering parent keeps its next fare, judged on its energy before it pays) and leaves the price and the split to
  the host.
- **What the origin project showed.** Both parents paying was a little worse for the page than one parent paying (24 ± 4
  losses an hour against 18 ± 4, six seeds) *(origin record)*. It is the author's chosen law, kept because two parents
  investing is what a reader knows from living things, not because it helped.
- **Rules out.** A child paid for by the package or by the host. A parent that bears and keeps nothing to act on.

### 7. A gene is one sentence, "when I sense this, do that, more or less", and the sentences on one strand are read in order, one kind being an "if" on the sentences after it.

- **Ledger.** Adapted. This is the origin algorithm's gene and its reading in order. The reading is given exactly under the
  package's constants below.
- **Source.** Holland's condition-action rules as tacit internal models and building blocks, and nonlinearity, as listed in
  Smith and Bedau 2000. Learning classifier systems (Bull 2014, *A brief history of LCS*).
- **What changed, and why.** A classifier system's population is a set of rules. Here one cell carries a whole ordered list of
  rules, and the population of cells is the answer. Acts are real values that add, so genes stack. An "if" gene does nothing
  itself and sets how much the genes after it count, until the next "if". It is the least device that gives "when this and
  that", which a plain sum cannot. Neighbors on the strand form a clause that crossover keeps together.
- **What the origin project showed.** Stacked genes layered a second strategy on the first, by selection, and it served the
  cells' lines at the page's cost. Reading in order was neutral for the page: 16 ± 2 against 16 ± 6 losses an hour *(origin
  record)*.
- **Rules out.** A fixed genome of a few numbers. A rule language larger than this one. A vocabulary the cells did not get from
  the host or from the built-in senses and acts.

### 8. Variation is blind: one crossing of the two strands, a gene now and then doubled, dropped or changed in kind, and a slip in every gene that the parents' genes scale, with nothing tested before birth.

The parents' `mut`, like every act read at a birth, is read with the senses of the meeting. The package passes on genes and
the price paid. Anything else a child receives is the host's to give, through the payload. The package reports where each of
a child's genes came from.

- **Ledger.** Established.
- **Source.** Variation and innovation as kinds of novelty (Banzhaf et al. 2016, *Open-ended novelty*, abstract). Mutation
  rate and crossover points as genes in PolyWorld (Yaeger 1994). Insertions and deletions in Tierra and Avida (Ray 1992; Lenski
  et al. 2003). The ongoing evolution of evolvability as a kind of open-endedness (Taylor et al. 2016, *OEE workshop in York*).
- **What the origin project showed.** One unscreened crossing stored 5% to 10% more bytes than trying several and keeping the
  best *(origin record)*. A child that inherited nothing of what its parents learned showed no measured difference from one
  that did (106, 106, 96 against 109, 95, 90 losses an hour) *(origin record)*.
- **Rules out.** Choosing the best of several crossings. Screening a child. Genes that appear from nothing.

### 9. Nothing ranks: no step compares cells, and what has been learned is the living population.

- **Ledger.** Established.
- **Source.** Endogenous or implicit fitness in Tierra (Ray 1992), Echo (Hraber, Jones and Forrest 1997) and Avida (Lenski et
  al. 2003). The population as the answer in Michigan-style classifier systems (Bull 2014).
- **Rules out.** A best individual. A hall of fame. Selection by tournament, truncation or roulette. A read-out that feeds back
  into who lives. The package hands out the cell that has waited longest, which is blind to genes. The read-out the interface
  offers consults the eldest cells and changes nothing ([`interface.md`](interface.md)).

### 10. Only the host makes cells from nothing, and every sowing is counted.

The host says how many, with what genes, what energy and what payload. A sowing may copy a strand that is alive or was alive,
because the origin world sows a whole flock from a pool of strands after its flock dies. Each copy of a living strand, or of
another in the same sowing, and all sown energy, are reported apart from births and income.

- **Ledger.** Ours: the author's rule that the host is a seed bank and not a keeper. PolyWorld kept a designer's floor under its
  population (Yaeger 1994). Populations that live on an energy economy often go extinct: 1.8% of Ackley and Littman's reached a
  million steps (Ackley and Littman 1991).
- **Rules out.** A package that refills itself. A sowing off the record.

## Constants of the package

The laws need these numbers. Each is the value the origin algorithm ran with, unless the row says otherwise, and none is
tuned on a result. A change to any law or constant starts a run again: a saved population records the laws it lived under and
is not restored under others. **Ours**: the author's rule of one history under one algorithm.

| Constant | Value |
|---|---|
| Most genes on a strand | 64 |
| A gene's strength | a whole number from −127 to 127; *w* is that number over 127. A full gene moves its act by the act's span. |
| Reading a strand | The gate starts at 1, `inIf = false`. Each gene in order has its sense's value *on* (at rest, 1 for `always` and 0 for every other sense). For an `if` gene: if `!inIf`, a new clause opens (`inIf = true`). The gene's zero-clamped smooth Hill threshold ramp (`RAMP = 0.06`) multiplies into the clause gate: for `always`, *w* ≥ 0 yields 1 and *w* < 0 yields `1 + w`; for any other sense, *w* = 0 yields 0, *w* > 0 yields `clamp((on − (1 − m) + 0.06·m) / 0.06, 0, 1)` where `m = |w|`, and *w* < 0 yields `clamp((m·1.06 − on) / 0.06, 0, 1)`. Consecutive `if` genes therefore AND together with zero leak outside their active region and local gradient at the threshold boundary; an `if` gene after any action gene begins a new independent clause. Every non-`if` gene sets `inIf = false` and adds `gate × w × on` to its act's sum. Each act is then its base plus its span times its sum, clamped to its bounds. |
| One crossing | One parent is first, with chance one half. Crossover breakpoints are restricted to inter-clause boundaries (never slicing between an `if` gene and the action gene it governs) and aligned homologously across the `L = max(m, k)` clauses of the two parents (`c` drawn uniformly from `0..L`), yielding exact 50% Mendelian transmission of every clause. With chance `0.16` (`UNEVEN`) a birth, half the time one clause is deleted and half the time a 1-, 2-, or 3-gene cis-regulatory clause or sensory feature buds at the junction. With chance `0.03` a birth, one `[always, hostAct]` baseline gene takes a full-range exploratory hop across `−127..127`. |
| A gene's sense or act changes | `0.025` (`KIND`) a gene a birth, targeting context-valid senses for host acts and `if` gates and drawing gentle initial weights (`scale ≈ 34`) |
| A slip | Gaussian, standard deviation the slip of the gene's act times 2 to the power of the mean of the two parents' `mut`, in 127ths of a full gene, then rounded by chance to a whole number and clamped. The slip is 3 unless the act sets it. |
| A sown strength | given in −1..1, times 127, rounded by chance. A strength that is already a whole number of 127ths, as a view gives it, is kept exactly. |
| `choosy` | base 1, span 2, between 0 and 6, slip 3 |
| `mut` | base 0, span 2, between −2 and 2, slip 3 |
| `if` | slip 5, ramp width `0.06` |
| `mark` | base 0.5, span 0.5, between 0 and 1, slip 3 (evolvable phenotype tag; read between mates as `markAlike = 1 − |markA − markB|`) |
| `age` | answers survived, *a* / (*a* + 64), counting the answer being made |
| `kin` | for each pair of a sense and an act, the sum of each strand's strengths for that pair. One less the summed differences over the summed sizes; 1 if both are empty. |
| `markAlike` | at a meeting, `1 − |markA − markB|`; 0 at an act |
| `rich` | energy *e* / (*e* + *h*), with *h* set by the host (the origin world used about the price of a child). Not an origin value: the scale is the host's. |
| Time-to-live | ten times the living population at the time of the ask, counted in answers. Not an origin value. |
| Defaults for a host that gives none | an act costs 1, and 1/512 more for each gene. A child costs three times its first act, half from each parent. A sown cell has one gene `always` to each host act in the order declared (drawn across full `−1..1`), then to `choosy` (`−0.5..0.5`) and `mark` (`−1..1`), and starts with *h*/2. Each `place` holds a local parlor of up to `20` recent survivors (evicting lowest energy on overflow). Under default endogenous `reward` pooling, cell weights assimilate via lifetime EMA (`0.70` retention + `0.30` reward) with cooperative Hill uptake (`w² / √crowd`, MacArthur-Levins phenotypic crowding normalization, scale-invariant unweighed newborn imputation). The default appeal `unlike` is `0` for `kin === 1` (refusing exact copies) and expressed-policy + `mark` phenotypic compatibility in `(0, 1]` otherwise, supporting sympatric assortative mating out of the box. |

## Test builds

A population may be made as one of five controls, chosen at creation, recorded in its laws and named in every event. Each
changes a law on purpose, so that a run can be read against it. They exist because the origin's findings were read against
them, and because the ablations of [`PROTOCOL.md`](experiments/001-against-ordinary-methods/PROTOCOL.md) need them. No other
change to a law can be made.

| Build | What it changes |
|---|---|
| Fresh genes | A child's genes are drawn as a sowing's are, by the default sowing or by a function the host gives. Nothing is inherited. |
| Inert genes | Only the genes the host names, as pairs of a sense and an act, are read. Every other gene is carried, inherited and lost as usual, and does nothing. |
| A fixed act | A named act takes one value, whatever the genes say. |
| No slip | A named act's genes do not slip at a birth. |
| Anyone | In place of law 4, the answering cell meets a living cell other than itself, in flight or not, drawn uniformly by the population's own source. Places still hold cells and change nothing. |

**Ours**: the first four are the origin's controls `HEREDITY 0`, `INERT 1`, `CHOOSY_FIXED` and a choosiness that does not slip. The
fifth has no origin counterpart: it is the ablation P of experiment 001, which no use of places or of `meet` can build, since a
cell is held in a place only after an answer of its own and the arriving cell takes the place of the cell it meets.

## What is not in the package

The author's ruling on the boundary is stated in [`position.md`](position.md), section 3, and in [`ledger.md`](ledger.md). Each
row below was in the origin project, was asked for by a host written to test the boundary ([`use-cases.md`](use-cases.md)), or
is common practice. Where an origin rule moved out, it is a rule of the origin world, filed as ours with its evidence in
[`ledger.md`](ledger.md), and built in [`boundary.md`](boundary.md).

| Not in the package | Why | Where it lives |
|---|---|---|
| A child priced by how rare its pieces are | It is about pieces. Rarity of contents means nothing in a world without them. | The origin world's child tariff |
| Income by the pieces a cell carries | It is about pieces. | The origin world's reward weight |
| Pay for the time an act took | No unrelated use wanted it, and it pays a slow act more than a fast one. | A host's weight, if it wants it (the origin world's does) |
| Restocking with outsiders after the page is lost | When to sow, and with what genes, is the host's decision by law 10. | The origin world's call to sow |
| The squeeze: a flow that tightens while the page is kept | How the flow changes is the host's. | The origin world, changing the flow |
| Aging: a dearer fare after many flights | A price is the host's. | The origin world's act tariff |
| A cost on holding energy | A price is the host's. | The origin world's act tariff |
| No room on the wire for a child | A fact of the origin world. | The origin world's child tariff, which is infinite when there is no room |
| Pieces, the tally of pieces met, and what a child is given | Matter in the origin world. | The origin world's payload |
| An answer that is neither home nor lost | The origin does not need it, so it fails the test for a concept. A host gives such an answer as a weight of zero in a place of its own ([`interface.md`](interface.md)). | A host's own count |
| Moving a living cell between populations | The origin does not need it. | Not supported |
| Adding senses or acts to a living population | It would change what the genes can read in the middle of one history. | Not supported: a new vocabulary starts a new run |
| The difference a cell makes to a whole-population score, as pay | A host may give it as a weight. It aligns each cell with the whole by construction and so removes the conflict between levels that the measures exist to show (Agogino and Tumer 2004). | A host's reward, named as such |
| A sense of a mate's standing (its recent reward) | A host may declare it. If it is the appeal, mate choice becomes a selection step done by the cells. | A host's sense, named as such |
| Marks a cell displays, and groups that split and die | No use needs them yet. Tag cooperation is disputed (Riolo, Cohen and Axelrod 2001, abstract, against Roberts and Sherratt 2002, abstract). Groups that split and die are the theory's least-orchestrated route to a second level of selection (Traulsen and Nowak 2006). | Documented options, not in the first version |
| "The rarest first", the best of several crossings, cloning | Refused in the origin project as selection done by hand. | Nowhere |
| Switching any law by the result of a run | One history, one algorithm. | Nowhere |
