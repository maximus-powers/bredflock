# Novelty: the candidate contributions

Each candidate below gives the claim in one sentence, the nearest prior work and how this differs, the experiment that would
establish it, the result that would sink it, and an estimate of its strength. The candidates are ranked.

**The plain answer first.** No candidate is strong enough to publish yet. Every axiom of the algorithm has an earlier name
(table in section 3). What could be new is one combination and one measurement. The first part of the test of the combination
has now been run: experiment 001 ([`RESULT.md`](experiments/001-against-ordinary-methods/RESULT.md)) answered "yes" by its
registered thresholds, but on lenient tolerances, and it showed none of the combination's own parts doing measurable work on
a changing signal (Candidate 1 below). The Price measurement on the origin world is not done. "A new general learner" is not a
candidate. Nothing shows the algorithm is one, and the evidence that exists, experiment 001 now included, points the other
way.

**Conventions.** Ledger tags as in [`docs/README.md`](README.md). Numbers marked *(record, §n)* are taken from the origin
project's record (see [`origin.md`](origin.md)).

## 1. The candidates, ranked

### Candidate 1. A population behind an asynchronous callback, run beside a mathematical baseline, with the conflict between levels measured

**Claim.** An embodied-evolution population that lives behind an asynchronous act-and-answer callback, where two cells meet when
their outcomes arrive one after the other, where both parents must consent and both pay, and whose genes are stacked
condition-action sentences gated in order, can be run beside a coded mathematical baseline inside a live system, and the
conflict between the cells' lines and the whole can be measured there as a Price decomposition against a neutral shadow.
**[ours]**

**Nearest prior work, and the difference.**

| Prior work | What it shares | How this differs |
|---|---|---|
| Embodied evolution: mEDEA and its task-driven variant MONEE (Bredeche, Haasdijk, Prieto 2018; Haasdijk, Bredeche, Eiben 2014) | decentralized, on-line, mating on encounter, environment-driven survival | meeting is by arrival order behind a callback, within a place the host gives, not by position in a shared space. Parents consent by their own genes and pay. MONEE's only baseline is random parent selection. Here the baseline is the mathematical answer to the same task, and ordinary learners in the protocol. |
| Echo (Hraber, Jones, Forrest 1997; Smith and Bedau 2000) | renewing resource, tax, mutual mating consent, paying from a reservoir | Echo had no task and no baseline. Its life history was fixed by the world. Here choosiness and mutation rate are genes, and so is any act a host reads at a birth (in the origin world, child size). |
| PolyWorld (Yaeger 1994) | both agents express mating, both parents give energy by a gene, mutation rate as a gene, energy for every act | PolyWorld has no outside task and no baseline, and its agents are neural networks, not rule strands |
| Learning classifier systems (Bull 2014) | populations of condition-action rules sharing a currency | here a whole rule list is one individual, read in order with gates, and nothing estimates fitness |
| ELSA (Menczer, Degeratu, Street 2000, abstract only) | local selection on finite shared resources, no global ranking | the abstract describes no consent, joint payment or rule strands |
| Levels of selection in embodied and evolutionary robotics (Montanier and Bredeche 2011; Waibel, Keller, Floreano 2009; both abstract only) | individual selection failing a group goal | those report the outcome. This measures it with a decomposition and a shadow, beside a coded baseline, in a live system. |

The parts are known. The claim is about the combination and the measurement. The one structural idea in it, meeting by arrival
order, is adapted, not new in principle (Candidate 1a).

**Experiment that would establish it.** Two parts.
1. The protocol in [`PROTOCOL.md`](experiments/001-against-ordinary-methods/PROTOCOL.md): the population against ordinary
   learners on a fixed and a changing signal, with the neutral shadow, inert genes and random pairing as ablations. This shows
   whether the population learns anything that a user can measure.
2. On the origin world, re-run from this package: the Price decomposition of a named trait `z` (how much of what the page lacks
   a cell carries) per window, in the real run and in the full neutral shadow ([`measures.md`](measures.md), sections 2 and
   4.3), over at least ten seeds, with and without the origin world's mediating rules. The expected result is `Cov(w, z) < 0`
   in the real run, near zero in the shadow, and moved toward zero by the mediating rules.

**What part 1 showed** (experiment 001, 20 seeds of 10⁶ trials, median regret; 0 is perfect, uniform random about 0.75). The
population F beat its no-heredity shadow on both tasks (fixed signal 0.1581 against 0.4809; changing signal 0.4336 against
0.6080), so it learns something a user can measure. It did not beat ordinary selection on the same genome: the steady-state GA
B6 matched it over the whole changing run (0.4339) and beat it on the fixed signal (0.1469), and the GA also beats the shadow.
F's one advantage over B6 was in the 2,000 trials after a change (0.5556 against 0.6559, at 20 of 20 seeds); from 2,000 to
20,000 trials after a change the two were equal (0.4004 against 0.4022). That threshold also admits the no-heredity shadow
(0.6555), and in the first 500 trials after a change the shadow did as well as F (0.6925 against 0.6875), while B6 was above
uniform random there (0.7941 against 0.7578): part of F's edge is B6 being slow. Sliding-window Thompson sampling beat F on
both tasks (0.0880 and 0.3163). No arm that searched the strand genome or the parametric policy learned the fixed task's
conjunction; plain Thompson sampling on its grid of bins reached that grid's floor (0.0398 against 0.0400). The parts of the
claim, one by one:
- *Meeting by arrival order*: random pairing did as well on every primary measure (Candidate 1a, sunk on these tasks).
- *Consent*: under the package's default appeal it refused 9.1e-5 of meetings on the fixed task and 1.3e-3 on the changing
  one, so it did nothing; a host that named the mate's last reward as the appeal saw 7 of 20 fixed-task populations collapse
  and every changing-task population do worse than F (0.6179). **Unsupported** as a mechanism that helps learning.
- *Both parents paying*: not ablated; it is what limited births (0.905 and 0.855 of meetings were pairs too poor to pay).
- *Stacked, gated genes*: F's regret was 13% lower than with the extra genes made inert on the fixed task (0.1581 against
  0.1823) and no different on the changing one; the gate did not express the conjunction (the best living strand of every run scored 0.1228, the constant act 0.3
  scores 0.1200); the Price selection term on strand length sat at chance on the fixed signal, and on the changing signal it
  was beyond chance and negative (outside its band in 0.182 of windows, 221 of 314 below; negative over the run in 19 of 20
  runs): longer strands were selected against. **Unsupported** as the mechanism that makes the population learn; a small
  effect on a fixed signal only.

So far the combination behaves as an ordinary GA on the same genome that reacts somewhat faster after a change, and the
experiment does not say which part makes it faster. Two explanations that are not the method's ideas were not excluded: the
population lived at about 70 cells against the GA's 50 strands, and the GA's registered score covers about 500 trials of
outcomes, which would make it slow just after a change (reasoning written after the runs, not measured). What remains for the
claim is the measurement, part 2.

**Result that would sink it.** Any one of these:
- The population does not beat its own neutral shadow on the fixed task of the protocol. Then its learning is not separable
  from drift, and the claim about a population "behind a callback" is a claim about nothing. *Not tested as written in
  experiment 001: the full neutral shadow does not act, so no arm stood in for it. The population beat the partial,
  no-heredity shadow on both tasks, as an ordinary GA on the same genome also did.*
- `Cov(w, z)` in the real run is not distinguishable from the shadow. Then the origin finding was drift or a side effect of the
  rules, not a conflict between levels.
- The package, run on the origin world, does not reproduce the origin model's loss rates within their seed spread. Then the
  record's numbers do not belong to this algorithm.

**Strength.** Moderate for an artificial-life venue, weak for a machine-learning venue, and weaker after experiment 001,
which found no measurable work done by the combination's distinctive parts. The conflict it measures is the one the theory
predicts (Okasha 2005), so the contribution is a measurement in a new setting, not a surprise. What it offers that the prior
work does not is a live system with a mathematical yardstick and a measured, not asserted, conflict.

### Candidate 1a. Meeting by arrival order

**Claim.** Defining a meeting as two outcomes that arrive one after the other lets an embodied-evolution mating rule run behind
any asynchronous callback, with no space and no clock. **[adapted]**

**Nearest prior work.** Mating on encounter in embodied evolution, where meeting is spatial (Bredeche, Montanier, Liu,
Winfield 2012; Bredeche, Haasdijk, Prieto 2018). Out-of-order tells are not the distinction: ask-and-tell optimizers already
accept them in any order (Nevergrad documentation). We found no system that uses arrival order as the mating rule, among those
in [`prior-art.md`](prior-art.md).

**Experiment.** The random-pairing ablation of the protocol, on both tasks. Then, on a task where outcomes that arrive together
share a cause (a burst of loss, a drift in the world), test whether arrival-order pairing mates cells that faced the same world
more than chance does, and whether that changes the measures.

**Result that would sink it.** Random pairing is indistinguishable from arrival-order pairing on regret, recovery and every
measure. Then arrival order is a convenience for implementation, not a contribution.

**What the random-pairing ablation showed** (experiment 001, P against F, 20 seeds, one-sided exact Mann-Whitney tests in both
directions). Fixed signal: final regret 0.1558 against 0.1581 (*p* 0.52 and 0.50). Changing signal: dynamic regret 0.4286
against 0.4336, regret after a change 0.5540 against 0.5556, recovery 2022 against 1791.5 trials; no Mann-Whitney *p* below
0.19 either way. The paired Wilcoxon test, which judges nothing, gave *p* 0.035 for random pairing lower on regret after a
change (14 of 20 seeds): if anything, random pairing did slightly better. The protocol's own rule (section 7) reads this as: meeting by arrival order is a convenience and not a mechanism on these
tasks. The sinking condition holds on regret and recovery; the measures were not tested for equivalence. The second experiment
above, on outcomes that arrive together because they share a cause, is not done.

**Strength.** None as a contribution on present evidence. It is how the package runs behind a callback with no space and no
clock, which is an implementation convenience. **[adapted]**, withdrawn as a candidate unless the second experiment shows an
effect.

### Candidate 2. The selfish-cells finding, as a measurement in a live system

**Claim.** In a live networked system, a heritable choosiness trait was driven down by selection on every model seed and on the
live line, and the population kept the whole worse with inheritance than without it. **[ours]** as a measurement, and
**[established]** as a prediction.

**Evidence from the record.** Choosiness fell from an exponent of 3 to 7 to between 0.3 and 1.7 within two simulated hours on
every seed, and from 12.3 to 0.37 over 34.6 hours on the live line. With children's genes drawn fresh, the page was lost 86 to
128 times in six hours against 172 to 204 with inheritance *(record, §21.3, §21.4a)*. When the genome was allowed to grow, the
cells layered a second selfish strategy, and with the extra genes inert they did not *(record, §21.4b)*.

**Nearest prior work.** The tragedy of the commons in embodied evolution (Montanier and Bredeche 2011, abstract only).
Individual-level selection in genetically mixed teams doing worst when cooperation is costly (Waibel, Keller, Floreano 2009,
abstract only). The theory: MLS1 against MLS2 (Okasha 2005), and the need for mediators to evolve (Frank 1995; Michod 2007).

**How it differs.** Only in setting: a live system, beside a coded baseline, with a measured decline of a named trait.

**Experiment.** The Price measurement of Candidate 1, part 2, on choosiness and on `z`, against the full shadow. The live-line
figure is one run. It needs repeats.

**Result that would sink it.** Choosiness falls as fast in the full neutral shadow. In the origin record, drift alone took
another gene to either end in flocks of 25 to 80 *(record, §21.4e)*, so drift is a live alternative for any single trait. The
consistency of the direction across seeds argues against it but does not exclude it.

**Strength.** Weak on its own. One world, one model, mostly three or six seeds, and a predicted result. It is evidence inside
Candidate 1, not a separate contribution.

### Candidate 3. Close the loop where the decision is made

**Claim.** When a population fails a goal of the whole, a cost or price that falls on the individual decision restores the
whole's interest, where a cost shared by every cell alike selects nothing. **[ours]**

**Evidence from the record.** A child priced by the rarity of its contents cut losses from 95 to 51 an hour (three genes) and
from 112 to 49 (stacking genes). A cost of a lost page shared by all cells left choosiness falling. Income to the child for
carrying rare pieces was too weak to show over chance in flocks of 25 to 80 *(record, §21.4c, §21.4e, §21.4f)*.

**Nearest prior work.** Fitness sharing (named in Menczer, Degeratu, Street 2000, abstract). MONEE's market weighting scarce
tasks, which helped keep effort spread but could not guarantee balance under strong pressure to specialize (Haasdijk,
Bredeche, Eiben 2014). Difference rewards, which pay each agent the difference it makes to the whole (Agogino and Tumer 2004).
Policing and conflict mediation in the literature on cooperation and the major transitions (Frank 1995; Michod 2007).

**How it differs.** The specific point is *timing and place*: the price is paid by the parent at the moment it chooses, not
earned later by the child. That is a narrow variation on known credit assignment.

**Problem with the claim.** The price is computed by the world from a global count of carriers. It is conflict mediation
installed by the designer, of the kind Smith and Bedau (2000) found built nothing in Echo, and it contradicts the author's own principle
that learning is local. By the author's ruling on the boundary ([`position.md`](position.md), section 3) it is not a law of
the package. It is the origin world's child tariff, and any host can place a price at the decision the same way
([`boundary.md`](boundary.md)).

**Experiment.** On a task with a whole-population goal, compare three placements of the same reward, each built as a host world on the package: a price on the parent's
choice, an income to the child, and a difference reward. Equal total payment, the full shadow, ten or more seeds.

**Result that would sink it.** The difference reward, or the income to the child at a matched scale, does as well. Then the
claim reduces to "credit assignment helps", which is known.

**Strength.** Weak as novelty. Useful as an engineering note in the origin world's documentation.

### Candidate 4. One simple principle at every scale

**Claim.** The same laws that govern cells (consent, payment, death by the world) could govern groups of cells, so that
selection at the level of the whole arises without a second mechanism. **[ours]**, a principle the author has stated that no
rule yet expresses.

**Nearest prior work.** Groups that split when full and die when empty give group selection as a byproduct of individual
reproduction (Traulsen and Nowak 2006). Collectives need parent-offspring lineages of their own for MLS2 (Okasha 2005). In the
transition to multicellular life, a group of cells became an individual as conflict mediators arose inside it (Michod 2007).

**How it would differ.** In those models the splitting rule is a separate law of the world. Here a group would be born, would
pay and would die by the same rules as a cell, with no group-specific mechanism. The literature gives no example of exactly
this among the sources we read, but we did not search for it directly.

**Evidence so far.** Against the naive form. The origin project's one model with groups kept the page better, but births fell
from about 3,000 an hour to a few hundred, the host's copying between groups did the work, and the genes drifted away
*(record, §21.4c)*. The bandwidth held too few copies of the page for groups to be whole by their own births.

**Experiment.** First, a formal statement: what "a group pays" and "a group consents" mean when the same rules are applied one
level up. Then groups that split and die, documented in the package as an option and not yet built, and the between-group
Price term against the shadow ([`measures.md`](measures.md), section 4.5).

**Result that would sink it.** No formal statement makes the cell laws apply to groups without a new rule. Or the
between-group term stays at chance under every setting the author is willing to fix in advance.

**Strength.** Not yet a contribution. It is a research direction with a known theoretical frame and one discouraging data point.

## 2. Not candidates

- **"A new general learner."** The relatives that kept pure endogenous fitness stayed models of evolution: Echo (Smith and
  Bedau 2000), Ackley and Littman's evolutionary reinforcement learning, where only 1.8% of populations reached the run's limit
  (Ackley and Littman 1991), and embodied evolution, whose review calls the tasks solved so far of limited interest
  (Bredeche, Haasdijk, Prieto 2018). The nearest family that reached practical use, the learning classifier systems, got there
  by dropping the wealth economy for accuracy (Bull 2014). ELSA, the closest attempt at a general optimizer by local selection,
  says local selection applies minimal selection pressure (Menczer, Degeratu, Street 2000, abstract). Experiment 001 did not
  move this: on two tasks the population lost to sliding-window bandits and was no better than a steady-state GA on the same
  genome over a whole run ([`RESULT.md`](experiments/001-against-ordinary-methods/RESULT.md)). It is not a claim.
- **A built-in sense of a mate's standing.** Proposed in an earlier design as the one new idea. It hands each cell an oracle of
  its mate's fitness, which makes mate choice a selection step done by the cells. It is untested, and the package does not
  build it in. A host may declare such a sense and name it as the appeal, and its world then has a selection step. **[ours]**,
  withdrawn.
- **Rules chosen because a reader recognizes them** (both parents paying, aging, a cost of holding energy). A criterion of
  communication, not a scientific claim. In the origin record they changed the population's shape and not its result
  *(record, §21.4h)*.
- **The measures as a JavaScript library.** A software contribution, not a scientific one. The MODES metrics already exist with
  C++ code (Dolson et al. 2019).

## 3. What already has a name

| Part of the algorithm | Its earlier name | Ledger |
|---|---|---|
| No fitness function, and the population is the answer | endogenous fitness (Echo, after Smith and Bedau 2000, and Avida, after Lenski et al. 2003) | [established] |
| A cell that does not come back is dead | minimal criterion (Soros and Stanley 2014; Soros, Cheney, Stanley 2016) | [established] |
| Energy enters as a flow; every act is paid for | flows and a tax (Smith and Bedau 2000, after Holland; Hraber, Jones, Forrest 1997); energy per act (Yaeger 1994) | [ours] as the origin algorithm's rule, with these earlier names: a cell is paid at its own answer and pays the host's tariff for its next act |
| Mating only when both agree | mutual mating consent (Hraber, Jones, Forrest 1997; Yaeger 1994) | [established] |
| Both parents pay | both parents giving energy by a gene (Yaeger 1994) | [adapted] |
| Meeting by arrival order | mating on encounter, with time order for space (Bredeche, Haasdijk, Prieto 2018) | [adapted] |
| Strands of condition-action sentences, an "if" gating the rest | classifier rules (Bull 2014); Holland's nonlinearity (via Smith and Bedau 2000) | [adapted] |
| Crossover, duplication, change of kind, a gene for the mutation rate | crossover and a mutation-rate gene (Yaeger 1994); insertions and deletions (Ray 1992); variation and innovation (Banzhaf et al. 2016, abstract) | [established] |
| Restocking with outsiders after a loss (origin world) | random immigrants; PolyWorld's floor of random newcomers (Yaeger 1994) | [ours] as the origin world's call to sow, triggered by outcome; the technique itself has these earlier names |
| A child priced by rarity; income by piece (origin world) | fitness sharing; MONEE's market (Haasdijk, Bredeche, Eiben 2014) | [ours] as the origin world's child tariff and reward weight; the idea has these earlier names |
| A proposed score with a cell less the score without it | difference reward (Agogino and Tumer 2004) | [established] |
| Cells favoring their own line over the whole | levels of selection (Okasha 2005; Waibel, Keller, Floreano 2009) | [established] prediction, [ours] as a measurement |
