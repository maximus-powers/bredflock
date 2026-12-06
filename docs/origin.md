# Origin: the bred flock and the coded flock

This algorithm was not designed for a benchmark. It grew inside one running system: a web page kept alive in flight as network
pings. This document is the case history of that system, written so that a paper can cite it. It says what the task was, which
rules were tried and dropped and why, how the author's thinking moved, and what the runs and the model showed.

**Conventions.** Every claim carries a ledger tag: **[established]** (from the literature, cited), **[adapted]** (from the
literature and changed), or **[ours]** (a position of the author, or a rule or finding of the origin project). Every number
here is **taken from the origin project's record** and is marked *(record, §n)*, where *n* is the section of that project's
design record. None of these numbers can yet be reproduced from this repository. They are evidence about one world, not facts
about the algorithm in general.

Two kinds of run are reported. *The model* is the same rules run in fast simulated time, against a loss of pings drawn from
measurements, with nothing sent. *The live line* is the real system. The model's world is harsher than the live line: in the
later runs it lost the page about eight times as often under the same rules *(record, §21.4f, §21.4h)*. Model figures are for
comparing rules with each other, not for predicting the live system. The usual unit is three or six seeds of eight simulated
hours, counted over hours 2 or 3 to 8. A figure written "18 ± 7" is a mean and a spread over seeds.

## 1. The task

A page of text (about 17 kB, deflated to about 5 kB) is never stored on the host while the system runs. It lives in the
payloads of ICMP echo requests sent to several hundred far machines, which echo them back. A packet that is in flight is called
a **cell**. When a cell lands, the host sends it out again. A cell that does not come back is gone, with everything it carried.
The page is read by collecting cells as they land. This is a delay-line memory in which the delay is the network.

Two populations share the one line and its bandwidth.

- **The coded flock** is the mathematical answer. The deflated page is cut into K blocks (4, later 5). Each cell carries one
  linear combination of the blocks over the field of 256 elements, and any K cells with independent coefficients give the page.
  This is a block erasure code **[established]** (Luby et al. 2002, *RFC 3453*). The flock has a fixed size set by hand (16
  cells, later 11). Nothing in it evolves. It is the yardstick, and it is the store from which the other flock is sown again
  when that flock loses the page.
- **The bred flock** is the evolving answer. The page's text is cut into 16 pieces, each deflated against the text before it,
  so that a piece is a plain stretch of the page. A cell carries a few whole pieces, a strand of genes and a tally of what it
  has met. It lives, meets, breeds and dies by the rules in section 2. The page is **lost** from this flock at any moment when
  some piece has no living carrier. About ten seconds later the flock is sown again from a reading of the coded flock's cells,
  and the sowing is counted.

The task of the bred flock, then, is to keep every piece of the page alive in a population whose members die at random, with
no member that knows the whole page and no store that refills holes. The coded flock does the same job by arithmetic. The
comparison between them is the point of the project: the author acknowledged that the mathematical solutions exist and ran an
evolving population beside one to see whether, and how, a complex system would come to solve the same problem **[ours]**.

## 2. The rules as they last flew

The bred flock's rules were revised many times (section 3). This is the set flown on the live line at the end of the record,
together with a later revision that was modeled and run on a local copy but not flown *(record, §21.4f to §21.4h)*.

| # | Rule | Ledger |
|---|---|---|
| 1 | A cell that does not come back is dead. Nothing on the host rebuilds it. | [established] minimal criterion (Soros and Stanley 2014; Soros, Cheney, Stanley 2016) |
| 2 | Two cells meet when one lands just after the other. The host holds the last cell to land for a moment. | [adapted] embodied evolution's mating on encounter (Bredeche, Haasdijk, Prieto 2018), with arrival order in place of space |
| 3 | A child is born only if both cells agree. Each judges its mate by its own genes and its own tally of what it has met. | [established] mutual mating consent (Hraber, Jones, Forrest 1997) |
| 4 | Energy flows in and is shared among the living, each paid for the trip it comes home from. Every flight costs its bytes. A cell that cannot pay its fare is not sent again. | [ours] the origin's rule; earlier names: resource flows (Smith and Bedau 2000, after Holland) and a tax that kills an agent that cannot pay (Hraber, Jones, Forrest 1997) |
| 5 | A child costs three times its bytes: its first flight and two more to start life. Both parents pay, each for the pieces the child takes from it. | [adapted] paying from a reservoir (Hraber, Jones, Forrest 1997) and both parents giving energy (Yaeger 1994). Both parents paying is the later revision. |
| 6 | A gene is one sentence of two bytes: "when this sense is high, do that act more (or less)". A strand holds any number of them, up to 64. | [adapted] condition-action rules (Bull 2014, after Holland) |
| 7 | The strand is read in order. One kind of gene is an "if" that sets how much the genes after it count. | [adapted] Holland's nonlinearity, as glossed by Smith and Bedau 2000 |
| 8 | A child's strand is one parent's up to a cut and the other's after it. Now and then the cuts differ by one gene (a gene doubled or dropped), or a gene's sense or act changes. Every gene slips a little, blindly. A gene sets how much the child's genes slip. Nothing a parent learned is inherited. | [established] crossover and a mutation-rate gene (Yaeger 1994), insertions and deletions (Ray 1992) |
| 9 | A child is given a chance draw of its parents' pieces. | [ours] |
| 10 | A child is priced by how few cells carry its pieces: a byte of a piece costs its number of carriers over the mean, cubed, so rare pieces are cheap. | [ours] the designer's hand; earlier names in section 6 |
| 11 | The inflow is paid by the piece: each piece's share of the flow is split among the cells that carry it. | [ours] the designer's hand; earlier names in section 6 |
| 12 | A flock that has lost the page is restocked with cells that carry a sown cell's genes, not the survivors'. | [ours] the designer's hand; earlier names in section 6 |
| 13 | Later revision: a flight costs more as a cell ages (twice the fare after 300 flights), and holding energy costs one percent of it per flight. | [ours] chosen for legibility (section 4) |
| 14 | Later revision: each flock's allowance of bandwidth falls while it keeps the page and rises each time it loses it (the squeeze). | [ours] the designer's hand (section 6) |

Six senses and six acts are fixed by the design. The senses: always, how rare the mate's pieces are by the cell's own tally,
how alike the mate's genes are, how much the mate has that the cell lacks, age, and how much energy the cell holds. The acts: the
preferred trip time, how far it strays from it, how choosy it is, the "if", how small a child it makes, and how much its child's
genes slip. A sown cell has
three genes. The vocabulary is therefore at most 36 slots, and a cell's behavior is a gated, weighted sum over them
*(record, §21.4b)*.

## 3. What was tried and dropped

Each row is a rule that ran in the origin project and was removed. The reason is the one the record gives.

| Tried | Why it was dropped | Evidence *(record)* |
|---|---|---|
| An evolving compressor: cells evolve the code that packs the page | No rule tried made the page smaller over time. A plain compressor before packaging made the evolving one pointless. | Compression never kept improving under any rule (§13.11, §15.1) |
| A designed reward for compression, with selection strength as a dial | It was a fitness function by another name. It went with the model it lived in. | §13.3 |
| The best of several crossings becomes the child, and a change is kept only if it helps at once | It ranks candidates before birth. The author held that this removes changes before they have had time to prove themselves. | One blind crossing stored 5 to 10% more bytes than trying and choosing, and that cost did not depend on the slip rate across a hundredfold range (§13.11) |
| Lost cells rebuilt from parity woven across cells, and a keeper that refills holes | The host was doing the population's job. | Replaced by rule 1 |
| Cloning a cell on landing | It made a store of copies with a thermostat: about 2,000 clones an hour against 30 to 80 births. | A world with births only read the page whole 95 to 96% of the time against 90 to 95% with clones, and kept 30 genomes alive at eight hours against 5 (§15.1, §15.4) |
| Pay with no ceiling | The population grew without limit. | The cells bred to 952 (§13.10) |
| Pay by bytes carried, with no regard to which | Hard-to-compress text lost its carriers. | 30% of the page had no carrier (§13.10) |
| A first model built purely on "environment, not structure" | It did not hold the page. | At two simulated hours 44% of the page had no carrier, and no reading came out whole in any run (§13.13) |
| A store with nothing evolving, flown while no evolving form beat a hand rule | The author ruled that evolution is the point of the project, not an optimizer to drop when a hand rule ties. | More than a dozen evolving forms were each good for the cell and bad for the page (§19.4) |
| The child given the pair's rarest pieces first | The host was choosing for rarity, which is selection's work, so selection was being done twice. | Putting it back took losses from 90 to 109 an hour down to 60 to 77 (finding 5) |
| A gene for handing on seldom-met pieces first | Nothing selected its direction. | It ended at either end by chance (finding 5) |
| A cost of a lost page that falls on every cell alike (a long wait before restocking) | A cost shared equally selects nothing. | Choosiness still fell in two runs of three (§21.4c) |
| Several groups that restock one another | The host's copying between groups, not the cells, kept the page. | Finding 13 (§21.4c) |
| Restocking a lost flock with the survivors' genes | Losing the page bred the cells that lost it. | Finding 8 (§21.4f) |
| A purse limit of one child's price | It made losses worse. | §21.4f |
| Energy measured in joules at live prices | Never built. Energy came back as bytes of bandwidth with constant prices. The record holds no decision to drop joules. | §15.2 |

## 4. How the author's thinking moved

The record shows a sequence of changes in what the author asked of the population. They are given here in order, stated as the
author's positions **[ours]**.

1. **From compression to reliability.** The first goal was a population that would evolve a better compressor for one page
   under the network's conditions. When the runs showed compression never improving, and an erasure code was offered that made
   the evolving compressor pointless, the author dropped compression and asked instead for an evolving population that keeps the
   page reliably and cheaply in flight.
2. **From designed mechanism to environment.** Early designs placed mechanism by hand: particles, orbits, collisions and a
   purpose-built gene language. The author then set the rule that governs everything later: remove all the structure possible
   and put feedback from the environment in its place, keeping only a short list of laws of the world. The author also asked,
   more than once, for the design to be gone over again for anything that could be left to emergence.
3. **From choosing the best to one blind crossing.** A rule that kept only changes with an immediate payoff, and a rule that
   made several crossings and kept the best, were replaced by a single blind crossing whose child lives or dies by the
   resources it can get, displacing others as it does. The position "nothing is ranked" was reached during the project. It was
   not held from the start: a designed reward for compression ran before it.
4. **From rebuilt cells to dead cells.** A lost cell is gone with its genes and data. The author compared this to dropout in a
   neural network: the network's noise enters the data, and the others must hold enough redundancy.
5. **From clones to births only.** Every new cell has two parents, so that data and genes are mixed.
6. **From evolution as an optimizer to evolution as the point.** After a night in which no evolving form beat a rule set by
   hand and a store with nothing evolving was flown, the author reversed it. The frame that followed was two flocks side by
   side: the mathematical answer as the yardstick and the bred flock beside it.
7. **From scale to the feedback loop.** Early on, the author welcomed a larger population for diversity. Later, when more cells
   were offered as the fix for lost pieces, the author rejected scale as a repair and asked for the open feedback loop to be
   found instead.
8. **From the host handing on rare pieces to rarity found by breeding.** The author's own first statement of the rules gave a
   child its parents' rarest pieces. Within the same evening the author called that rule selection done twice, removed it, and
   kept the removal when told that it doubled the losses. The loss was then recovered by a price on rarity, a rule of the world
   rather than a choice made for the child.
9. **From one way to die to two.** Death by loss in flight alone gave way to starvation as well: a cell that cannot pay for its
   next flight is not sent. The root was older: the author had held from early on that death should follow from what resources a
   cell can command.
10. **From rules that work to rules people recognize.** The author added both parents paying, aging and a cost of holding
    energy because a reader knows them from living things, and held that the model must be easy to explain, not only effective.
    This is a criterion for choosing rules, not a law of the cells' world, and the author applied it as one.
11. **From a specific fit to a general package.** In the first weeks the author valued that the population need not generalize
    and could overfit one page. At the end the author asked for a general algorithm, on the condition that it be practically
    general or not be packaged at all.
12. **From joules to bytes, by drift.** The author asked for energy in joules with prices measured live. When the two flocks
    replaced the earlier models, energy returned as bytes of bandwidth at constant prices. The record shows the change but not
    a decision.

One principle the author stated has no rule yet: one rule should organize the population at every scale, not one mechanism
for cells and another for groups **[ours]**. It is taken up in [`novelty.md`](novelty.md).

## 5. What the runs and the model showed

These are findings, including the ones against the algorithm. Each is **[ours]** as a measurement. Where the literature
predicted the result, the entry says so.

**Finding 1. Selection drove choosiness down, on every model seed and on the live line.** In 54 model runs the
choosiness exponent fell from 3 to 7 at sowing to between 0.3 and 1.7 within two simulated hours *(record, §21.3)*. With
choosiness held fixed by hand, the page was lost less the higher it was held: 185 to 211 times in six hours held at 0, and 41
to 55 held at 8. On the live line, in a run sown with very choosy cells to watch exactly this, the mean exponent went from 12.3
at the start to 8.9 at 11 hours and 0.37 at 34.6 hours *(record, §21.4a)*. A cell that agrees readily has more children. A
flock that agrees readily is blind to what the page lacks. This is the predicted outcome of selection at one level when the
good of the whole is not a term in any individual's fitness **[established prediction]** (Okasha 2005; Waibel, Keller,
Floreano 2009).

**Finding 2. Turning inheritance off did better than leaving it on.** Under the rules of that time, with children's genes drawn
fresh, the page was lost 86 to 128 times in six hours against 172 to 204 with inheritance *(record, §21.3)*. Selection, in
this world, was working against the whole.

**Finding 3. The selfishness measure sat inside chance unless choosiness was held.** The rank correlation between a cell's
children and what the page would lose without it was indistinguishable from shuffled labels with choosiness free, and 0.10 to
0.19 with it held high *(record, §21.3)*. No record shows it beyond chance under the rules that last flew. That question is
open.

**Finding 4. Stacking genes let the cells layer a second selfish strategy.** When the strand was allowed to grow, in all six
runs the cells kept losing choosiness and also evolved small children: different sentences in different runs ("when the pair
holds a rare piece", "when the line is crowded", "always", "when the mate has what I lack"), all to the same end. The flock
became about 72 cells of one piece each where it had been 26 cells of three or four, and lost the page about 2.3 times as often
(65 to 84 an hour against 28 to 31) *(record, §21.4b)*. With the same extra genes made inert, every run kept 26 cells of 3.5
pieces and the old loss rate (25 to 33). The layering was selected, not drifted. More freedom gave the cells more ways to serve
their lines at the page's cost.

**Finding 5. The hand rule "rarest pieces first" had been doing the whole's work.** With three genes and the rules as the
author asked for them, the page was lost 90 to 109 times an hour. With only that rule put back, 60 to 77. No other single rule
moved the figure outside the spread of the seeds *(record, §21.4d)*. Left to the breeding dynamics alone, the cells did not
seek what is rare. The reason the record gives: which pieces a cell carries changes neither how long it lives nor how many
children it has, so to the genes every piece is worth the same, and a piece's count wanders until it reaches zero
*(record, §21.4e)*.

**Finding 6. A gene that could do the whole's work was not selected for.** A gene for handing on seldom-met pieces first kept
the page as well as the hand rule when it ended pointing the right way (60 and 80 losses an hour) and badly when it pointed the
other way (120 and 123). Across six seeds it ended at either end about equally often, with or without income by the piece, in
flocks of 25 to 80 *(record, §21.4e, §21.4f)*. At a few hundred generations in eight hours, that is what drift does.

**Finding 7. A price paid at the point of decision restored much of the loss.** Pricing a child by how few cells carry its
pieces (power 3) cut losses from 95 to 51 an hour with three genes and from 112 to 49 with stacking genes, over six seeds
*(record, §21.4f)*. No gene is needed: a cell meets about a hundred mates for each child it can pay for, and the first draw it
can afford tends to be rich in rare pieces. This is the author's principle of closing the open loop where the choice is made,
and it worked. It is also conflict mediation installed by the designer, not evolved by the cells (section 6).

**Finding 8. Paid flights and a surplus of births cut losses further.** With every flight paid for and starvation as a second
death, losses fell from 49 ± 5 to 18 ± 7 an hour, births rose from about 2,000 to 11,700 an hour, and about 10,100 cells an
hour were whittled away *(record, §21.4f)*. The same with three fixed genes: 14 ± 9. Without the price on rarity: 31 ± 12. With
income paid by the cell instead of by the piece, the control: 324 ± 10, the page whole a tenth of the time. Whittling with no
signal of what the whole lacks removes cells blindly, and the page goes.

**Finding 9. Restocking with the survivors' genes bred the cells that lost the page.** Over 24 hours with stacking genes, one
gene took the flock in every run, stacked many times: "when rich, be choosier". A hoarder never starves and outlives the cells
that bear. When the flock lost the page, it was restocked with copies of the living, who were the hoarders *(record, §21.4f)*.
Restocking with a sown cell's genes held losses at about 11 an hour, level for 24 hours, with strands of 10 to 18 genes where
they had run to 58. With three fixed genes the takeover cannot happen and did not.

**Finding 10. Reading the strand in order changed nothing measurable.** 16 ± 2 against 16 ± 6 losses an hour over six seeds,
and level between 10 and 22 for 24 hours either way *(record, §21.4g)*. Some runs used the "if" (an "unless old", a strong mute
on the tail of a strand). It neither helped nor harmed the page.

**Finding 11. The rules chosen for legibility cost nothing and bought nothing.** Both parents paying, alone, was a little worse
(24 ± 4 against 18 ± 4). Aging and the cost of holding energy changed the flock's shape (about 58 cells against 28, three times
the births) and not its losses. The whole later revision lost the page 6 ± 2 times an hour against 18 ± 4, and nearly all of
that came from giving the bred flock more bandwidth by shrinking the coded flock *(record, §21.4h)*.

**Finding 12. Losses settled at a level and stayed there.** The author expected the rate of losses to fall sharply over a run.
In every 24-hour model run it settled within a few hours and held level (5 to 10 an hour in every four-hour block under the
later revision) *(record, §21.4f, §21.4h)*. Nothing faded and nothing improved.

**Finding 13. Groups kept the page, and the host kept the groups.** With the flock split into groups that restock one another,
the page was lost a third as often with two groups and one time in twenty with three. But births fell from about 3,000 an hour
to a few hundred, and under 25 with three groups, while the host copied a group from another every 11 to 18 seconds. The genes
for choosiness, trip and stray were lost from the whole flock and the strands drifted toward empty *(record, §21.4c)*. The
bandwidth held about five copies of the page, too few for groups large enough to stay whole by their own births.

**Finding 14. Energy set the population's size, as intended, and did nothing else for the page.** At an income of 300 the flock
was 18 cells, at 1,200 about 57, and hundreds of thousands of would-be births an hour were refused for want of the price
*(record, §21.4d)*.

**Finding 15. Loss was a weak selector.** On the live line about one flight in five hundred was lost, nearly evenly across
machines, so a cell's death said almost nothing about its genes *(record, §19.4)*. What loss did select was a liking for longer
trips: the preferred trip climbed to about 300 ms on every seed while the trips flown rose only to about 215 ms, because few far
machines exist *(record, §20.3)*. An evolving trip band kept the page as well as a hand-set band in the model (no losses in
three 24-hour runs) and was less exposed on each seed (0.093 to 0.168% against 0.139 to 0.307%), with one lineage
*(record, §19.7)*.

**Finding 16. The bred flock never matched the coded flock.** In the model, the coded flock lost the page in no run
*(record, §21.3)*. On the live line, in the run of 34.6 hours under the rules of that time, the bred flock lost the page 141
times (about twice an hour for 11 hours, about five an hour after) and was sown again from the coded flock 134 times. The coded
flock lost the page 5 times, for 55 seconds in all *(record, §21.4a)*.

**Finding 17. Learning was not wholly local.** The author holds that learning should happen one cell at a time, with only the
reading of the result global, and that each cell's knowledge of rarity should be its own tally. The price on rarity and income
by the piece both read the host's global count of carriers. In what last flew, the host knows something about cells that are
not in front of it.

**Limits of the record.** One world, one task, one page. The model's world is harsher than the live line, and its harshness was
an assumption that was never measured against a long live run *(record, §21.3)*. Most rows rest on three or six seeds. No run
compared the bred flock with an ordinary learner on the same signal. Late in the record the author decided to add an option
that plays the coded flock's part from storage, to save bandwidth. Every comparison cited here predates that decision.

## 6. Read against the theory

The origin world has one population and no groups with parents and offspring of their own. The page is a property of the
whole population. In Okasha's terms only MLS1 bookkeeping is possible there: the page can matter to a cell only through a
term in the cell's own fitness (Okasha 2005) **[established]**. Selection on cells then favors whatever makes a cell's line
larger, which is bearing cheaply and often. Findings 1 to 6 are that prediction, measured. The literature on embodied evolution
names the same tension as the field's central problem: a task may oppose what the environment demands, and the process must
trade one against the other (Bredeche, Haasdijk, Prieto 2018) **[established]**.

The rules that brought losses down (findings 7 to 9) each put the whole's interest into the world from outside. In the
literature on cooperation and the major transitions, self-restraint alone is not enough and policing must evolve (Frank 1995),
and the conflict mediators of the transition to multicellular life arose in the evolving groups (Michod 2007)
**[established]**. Smith and Bedau found that Holland's mechanisms, installed by fiat in Echo, built no complex adaptive
structures (Smith and Bedau 2000) **[established]**. By that standard, four of the origin rules are the designer's hand. The
author's ruling on the boundary ([`position.md`](position.md), section 3) settles where they live: none of them is a law of
the package, and each is a rule of the origin world, built on the package's concepts ([`boundary.md`](boundary.md)) and kept in
the "ours" ledger with the evidence above.

- **A child priced by how rare its contents are** (rule 10). Earlier names: fitness sharing, and MONEE's market that weights
  tasks by scarcity (Haasdijk, Bredeche, Eiben 2014). Evidence for: finding 7. Against: it is computed from the host's global
  count (finding 17) and installs the mediator by hand. On the package it is the origin world's child tariff.
- **Income paid by what a cell carries** (rule 11). Evidence for: finding 8, the control at 324 ± 10. Against: as above, and
  alone it was no clear help (92 to 102 against 118 to 134, within what a change of page moved the figures that day,
  *record, §21.4d*). On the package it is the origin world's reward weight.
- **Restocking with outsiders** (rule 12). Earlier names: random immigrants, and PolyWorld's floor of random newcomers (Yaeger
  1994). Evidence for: finding 9. Against: it is random immigrants triggered by an outcome, the designer overruling what the
  population composed. On the package it is the origin world's explicit, counted call to sow.
- **The squeeze: the flow tightens while the goal is met** (rule 14). Evidence: it does what it says. Asked to tolerate 14 losses
  an hour, it held the flock near 16 *(record, §21.4h)*. Against: it is a regulator keyed to the designer's goal, and its
  tolerance is a figure set by hand. On the package it is the origin world changing its flow, described as the strictness of a
  minimal criterion (Soros, Cheney, Stanley 2016), never as an "edge of chaos" (Mitchell, Hraber, Crutchfield 1993).

Two further rules were chosen by the author for legibility, not effect: aging and the cost of holding energy (rule 13). No cited
theory needs them, and finding 11 shows no effect on the page. On the package both are the origin world's act tariff.

Every flight paid for, and both parents paying (rules 4 and 5), are laws of the package, as the origin algorithm had them. The
package enforces that each is paid. The prices (a byte of energy a byte flown, three a byte for a child, each parent paying for
what it gives) are the origin world's tariffs. PolyWorld's parents already both gave energy to a child (Yaeger 1994)
**[adapted]**.

## 7. What carries into the package

| From the origin world | In the package | Ledger |
|---|---|---|
| A ping that does not come back | `lost()`: the cell is dead | [established] minimal criterion |
| A ping that comes back, paid for its trip by the piece | `home()`: paid the flow times its share; the share, the trip times the pieces carried over their carriers, is the origin world's reward weight | [ours] the origin's income rule; reward-proportional fitness [established] |
| A fare for every flight, starvation when it cannot be paid | the act tariff, paid at each answer; death when it cannot be paid; the fare's size, aging and the cost of holding are the origin world's | [ours], earlier names Echo's tax and PolyWorld's energy per act |
| Two cells on the ground together | the answering cell meets the cell held in its place; the hold of 0.04 s is the origin world's place | [adapted] mating on encounter, by arrival order |
| Consent by each cell's own genes, appeal to the power of choosiness | the same; the appeal (rarity by the cell's own tally) is the origin world's sense | [established] / [ours] |
| Both parents pay; a child's first flight paid from its price as far as it goes | the same; the price and the split are the origin world's child tariff | [adapted] |
| Strands of sentences, the "if", crossover, slips, a limit of 64 genes | the same, with the world's senses and acts declared by the host | [adapted] |
| The pieces of the page and the tally | the payload, which the package never reads | [ours] |
| Rarity price, income by piece, outsiders, squeeze, aging, holding cost | the origin world's tariffs, reward, sowing and flow ([`boundary.md`](boundary.md)) | [ours], rules of the origin world |
| The coded flock | a baseline run beside the population | [ours] as a method, see [`PROTOCOL.md`](experiments/001-against-ordinary-methods/PROTOCOL.md) |
| The measures of emergent behavior | the measures, against a neutral shadow | see [`measures.md`](measures.md) |
