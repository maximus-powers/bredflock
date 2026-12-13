# Limits

On any problem where an ordinary method applies, expect this algorithm to lose to it. It selects weakly, it spends trials on
keeping a population alive, in the project it came from it did the job worse than the mathematical answer run beside it, and
in a pre-registered comparison on a fixed and a changing signal (experiment 001, section 5) sliding-window bandits beat it on
both while an ordinary genetic algorithm on the same genome matched it over a whole run. This document says where it loses,
to what, and why, at full strength. Where a statement is reasoned and not yet measured, it says so. [`applications.md`](applications.md) says where it may still be the right tool.

Ledgers: statements about other methods are *established* and cited ([`references.md`](references.md)). Predictions about
this algorithm drawn from them are *ours* and marked "reasoned" unless the experiment in section 5 measured them, and then the
row gives its figures. Numbers
from the origin project (a web page kept alive in flight as network pings) are taken from that project's record, not
reproduced here, and are marked so.

## 1. Where it loses, and to what

| Problem | What wins | Why | Status |
|---|---|---|---|
| A clear scalar score per trial, and trials are costly | A bandit (Thompson sampling, LinUCB); (1+1)-ES or CMA-ES (pycma); Optuna's TPE | These spend every trial on finding the answer. This algorithm spends trials on keeping a population alive and selects weakly (section 2) | Measured in experiment 001, Task A (final regret, median of 20 seeds; 0 is perfect): Thompson sampling 0.0398, sliding-window Thompson sampling 0.0880 and one run of CMA-ES with the tutorial's termination criteria 0.1274, against this algorithm's 0.1581. (1+1)-ES did worse than it (0.2484) |
| One sharp optimum | CMA-ES | Local energy selection applies "minimal selection pressure" (Menczer, Degeratu and Street 2000, abstract) | Reasoned. On experiment 001's fixed conjunction, no arm that searched the strand genome or the parametric policy learned the conjunction, this algorithm included |
| A sparse or needle signal | Nothing finds it without stepping stones; a designed curriculum or a shaped signal is needed | With only the hard function rewarded, 0 of 50 Avida populations found it, against 23 of 50 when simpler functions were also paid (Lenski et al. 2003) | Established for Avida |
| A deceptive objective | Novelty search; MAP-Elites (pyribs, published as `ribs`) | An objective can lead search into dead ends (Lehman and Stanley 2011). A shared flow weighted by reward is an objective | Reasoned |
| A drifting signal over a few discrete choices | Sliding-window or discounted UCB; Thompson sampling | These come with regret bounds for changing rewards (Garivier and Moulines 2011). This algorithm has none | Established for the baselines. Measured in experiment 001, Task B (mean regret over 10⁶ trials with 49 changes): sliding-window Thompson sampling 0.3163 and sliding-window UCB 0.3899 against this algorithm's 0.4336, both lower at 20 of 20 seeds |
| A goal that belongs to the whole population | Difference rewards; cooperative coevolution | Aligned evaluations beat a global evaluation on a multi-rover task (Agogino and Tumer 2004). Without aligned credit, selection favors each line over the whole (section 4) | Measured in the origin project |
| Network intrusion detection | Rule engines, threat feeds and canaries; for anomalies, an online detector such as Kitsune or plain statistics, under thresholds a person sets | Immune-inspired detectors did not scale or did not beat simpler methods ([`applications.md`](applications.md), section 3) | Established |
| Hyperparameter tuning, engineering design | Optuna, Nevergrad, pycma | Mature, measured, and built for exactly this | Established |

Even a strong, centralized evolution strategy needed 3 to 10 times the data of deep reinforcement learning to match it on
Atari, and up to 10 times on continuous control (Salimans et al. 2017). That sets a floor on the cost of evolution on a
clear signal. This algorithm is weaker selection than that, so its cost should be higher still. Reasoned, not measured.

## 2. Reasons to expect it to be slow

1. **Selection is weak by construction.** Nothing ranks cells. A good cell leaves more children only through a larger share
   of the flow and the chance to pay for a child when it meets a willing mate. Weak selection keeps diversity and loses on
   sharp optima (Menczer, Degeratu and Street 2000, abstract). Measured in experiment 001: on the fixed signal, binary
   tournaments on the same genome (B6) had less regret than this algorithm at every budget (0.1469 against 0.1581 at 10⁶
   trials, lower at 17 of 20 seeds).
2. **One answer is one meeting at most.** A child can come only when two answers arrive one after the other and both cells
   agree and can pay. Most answers make no child. In the origin project's model, about 95% of pairs that agreed found no room
   for a child before flights were paid for (origin record). In experiment 001, 0.095 of meetings made a child on the fixed
   signal and 0.143 on the changing one; 0.905 and 0.855 were pairs too poor to pay (medians over 20 seeds).
3. **Choosiness costs the chooser.** A cell that agrees readily has more children. In every seed of the origin project's
   model, selection drove the gene for choosiness down within two simulated hours, and a flock that agrees readily is blind
   to what the whole is short of (origin record). Echo's designers had to add a rule to stop agents that accept every mate from
   proliferating (Hraber, Jones and Forrest 1997).
4. **Genes drift in small populations.** With a few dozen cells, a gene that helps the whole only weakly goes to either
   extreme by chance. In the origin project, a gene for handing a child seldom-carried pieces first ended at "first" and at
   "last" about equally often over six seeds (origin record).
5. **Variation is blind and nothing is tried before birth.** That is an axiom ([`axioms.md`](axioms.md)). It costs trials an
   algorithm that screens children would save. In the origin project's early model, one unscreened crossing stored 5% to 10%
   more bytes than rules that tried several crossings and kept the best (origin record).
6. **Energy economies go extinct.** Only 1.8% of ERL populations reached the time limit (Ackley and Littman 1991). Each
   extinction ends in a sowing from outside, and what the population had learned is lost with it.
7. **A static signal suggests convergence, not continued novelty.** Proposed requirements for open-ended evolution include a
   drive that keeps the adaptive landscape changing (Taylor 2015). With a fixed signal from a host, the theory suggests the
   population settles. These are proposed requirements, not theorems.
8. **The behavior space is bounded.** A cell's acts are a sum of weighted senses, gated by "if" genes. That can express a
   conjunction. It cannot invent a sense or an act the host did not declare. In the terms of Banzhaf et al. (2016,
   abstract), it can produce variation and some innovation, and not emergence in their sense, a change of the model itself.
9. **There is no stop rule and no guarantee.** There is no convergence proof, no regret bound and no best individual. The
   read-out asks living cells to act. It is only as good as the population at that moment.

## 3. Cases it should not be used for

- **Anything where one bad act is costly or dangerous.** The population learns by acting and dying. Under this economy a
  wrong act is the normal way to learn.
- **Anything that needs a guarantee, an explanation or fast convergence.** The algorithm gives none of the three.
- **Anything where an adversary shapes the signal.** A learner that adapts to what it sees can be steered by what it is shown
  (Kloft and Laskov 2012, abstract). A population paid by reward will follow whoever controls the reward.
- **Network security in control.** It must never decide what a network allows ([`applications.md`](applications.md)).
- **A task whose whole matters more than each actor's share**, unless the host accepts that the population will serve its
  lines and wants that measured. That is the finding in section 4.
- **One global score with no per-actor answer.** The algorithm needs an answer per cell. With only a global score, use a
  method built for it.

## 4. The origin project's own results against it

All figures in this section are taken from the origin project's record. "The model" is that project's fast-time simulation of
the same rules. Its world lost the page several times as often as the real line did, so its figures compare rules and do not
predict the real line. "Lost the page" means some piece of the page had no living carrier in the bred flock.

| Finding | Figures |
|---|---|
| The bred flock did the job worse than the coded flock beside it | Model, three seeds of eight simulated hours: the coded flock lost the page no times, on about two thirds of the bandwidth the bred flock had. The bred flock as first written lost it 172 to 204 times in six hours, and was rescued each time by the coded flock |
| The same on the real line | Over the first 34.6 hours of the first real run, the bred flock lost the page 141 times and was brought back 134 times from the coded flock in the air. The coded flock lost it 5 times, 55 seconds in all |
| Inheritance did worse than no inheritance | With nothing inherited (the control), 86 to 128 losses in six hours, against 172 to 204 as written |
| Selection favored each cell's line over the page | Choosiness fell from an exponent of 3 to 7 to between 0.3 and 1.7 inside two hours, on every seed. Held fixed, the higher it was held the fewer the losses. On the real line it fell from 12.3 at the start to 0.37 at 34.6 hours. The selfishness measure stayed inside chance unless choosiness was held high |
| More freedom gave more ways to be selfish | With genes that stack, every run layered a second selfish strategy (small, cheap children) on the first, and the page was lost about 2.3 times as often. With the same genes made inert, nothing changed, so it was selection and not chance |
| Left to breeding alone, the cells did not seek what was rare | Under the six rule changes the author asked for, one of which replaced a hand rule that gave each child the rarest pieces with a chance draw, losses rose about 2.4 times. Putting back that one hand rule removed most of the rise (60 to 77 losses an hour against 90 to 109) |
| What recovered the losses was the designer's hand | Pricing a child by how rare its pieces are (power 3) took losses from about 95 and 112 an hour to 51 and 49. Paying for every flight, with income by piece, took them to 18 ± 7. The same with pay by cell and not by piece: 324 ± 10. No price on rarity: 31 ± 12 |
| Restocking with survivors bred the failure | Over 24 hours, with genes that stack, a hoarding gene ("when rich, be choosier") took the flock, and each loss was restocked from the hoarders. Restocking with outsiders' genes held losses level at about 11 an hour |
| A cost on everyone selects nothing | Leaving the flock longer without the page after each loss did not stop choosiness from falling in two runs of three |
| Groups kept the page, but the ground did the keeping | With two or three groups that restock each other, losses fell to a third or less. Births fell from about 3,000 an hour to a few hundred or fewer, and genes drifted toward empty. The copying between groups was a repair scheme run from outside |
| Biological rules chosen for legibility did not help | Both parents paying alone was a little worse (24 ± 4 against 18 ± 4). Aging and a cost on held energy changed the flock's shape, not its losses. The later fall to 6 ± 2 an hour came almost wholly from giving the bred flock more bandwidth |
| No improvement over a run | Under every rule set measured over 24 hours, losses settled within a few hours and stayed level. The expected sharp fall over a run did not appear |
| Reading the genome in order made no difference | 16 ± 2 against 16 ± 6 losses an hour, six seeds |

**What these results say.** Each of them is the result the levels-of-selection literature predicts for a one-level world in
which the whole has no offspring (Okasha 2005; Waibel, Keller and Floreano 2009, abstract). The rules that made the bred
flock keep the page are the ones the theory files as the designer's hand: the price on rarity, income by what a cell carries,
and restocking with outsiders. By the author's ruling on the boundary ([`position.md`](position.md), section 3), they are not
laws of the package. They are rules of the origin world, built on the package's tariff, reward and sowing
([`boundary.md`](boundary.md)), with this evidence attached. A host that wants the same effect in another world must build its
own mediator in the same way, and the measures will report what it does.

**What these results do not say.** They come from one world, one model and a few seeds per setting. They are evidence about
that world. They do not show how the algorithm does on another signal. Section 5 gives the test for that and its result.

## 5. The experiment against ordinary methods, and what it showed

One harness, two tasks, five kinds of baseline, three ablations. The protocol is fixed before the first run, and no setting
is tuned on results. The full protocol, with its exact thresholds, is
[`experiments/001-against-ordinary-methods/PROTOCOL.md`](experiments/001-against-ordinary-methods/PROTOCOL.md), and the
result, with every figure, is [`RESULT.md`](experiments/001-against-ordinary-methods/RESULT.md). This section is the
summary of both.

- **Task A, a clear fixed signal.** A context of two numbers, a threshold to act, a best threshold that depends on a
  conjunction of the two (so the "if" gene has something to do), noisy signal, answers delayed and out of order, and a
  chance of being lost for a bad act.
- **Task B, a changing signal.** As A, with abrupt switches and slow drift between them.
- **Baselines.**
  1. Uniform random choice.
  2. Contextual bandits on a grid: Thompson sampling (Russo et al. 2018), its sliding-window form, and sliding-window UCB
     (Garivier and Moulines 2011).
  3. (1+1)-ES with a one-fifth success rule on a parametric policy (after Auger and Hansen 2013).
  4. A steady-state genetic algorithm with tournament selection *on the same genome*, with random newcomers for Task B.
  5. CMA-ES, for Task A only (Hansen 2016).
- **Ablations of this algorithm.** A no-heredity shadow in which children are drawn fresh (a partial shadow), genes that are
  carried but inert, and random pairing in place of meeting by arrival. Two secondary arms, in no threshold: the origin
  world's tariffs, and a host that names the mate's last reward as the appeal, so that consent has something to act on.

The same-genome steady-state algorithm is the decisive baseline. It isolates what the axioms (energy, consent, meeting by
arrival, death) cost or buy over ordinary central selection with the same representation.

**How it was to be read** (registered before any run). If, on Task B, this algorithm's dynamic regret is within 1.5 times
the best baseline, its regret in the 2,000 trials after a switch is within 1.1 times the same-genome algorithm's (amended
before any run from a test on recovery), and it clearly beats its own no-heredity shadow, it is an engine for
living systems in the narrow sense of [`applications.md`](applications.md). If it is more than twice as bad as the
same-genome algorithm on both tasks, or does not beat its no-heredity shadow on Task A, the axioms cost learning and buy nothing a
user can measure, and the package is a toolkit for studying emergence and nothing more. If both readings hold, "no" wins.
Losing Task A to the bandit and to CMA-ES is expected and does not count against it.

**What it showed** (20 seeds of 10⁶ trials an arm, medians; regret is 0 when perfect and about 0.75 for uniform random). By
those rules the answer is **yes**: dynamic regret 0.4336, 1.371 times the best baseline's (sliding-window Thompson sampling,
0.3163); regret after a switch 0.5556 against the same-genome algorithm's 0.6559; and the no-heredity shadow beaten on both
tasks. What the yes rests on, at full strength:

- The tolerances let ordinary selection through as well. The same-genome algorithm's dynamic regret is 1.372 times the best
  baseline's, and it beats the no-heredity shadow on both tasks by as wide a margin. Of the three conditions, only the one on
  the regret after a switch separates this algorithm from it, and that one lets through the no-heredity shadow too (0.6555,
  within 1.1 times the same-genome algorithm's 0.6559).
- That one advantage lies wholly in the first 2,000 trials after a switch (0.6875 against 0.7941 in the first 500; 0.5007
  against 0.5592 from 1,000 to 2,000). From 2,000 to 20,000 trials after a switch the two are equal (0.4004 against 0.4022),
  and so is the whole run (0.4336 against 0.4339). It reacts faster and settles no lower. In the first 500 trials the
  no-heredity shadow reacts as fast as it (0.6925 against 0.6875), while the same-genome algorithm is above uniform random
  there (0.7941 against 0.7578): part of the advantage is the other algorithm being slow, not this one learning. Its larger
  population (about 70 cells against 50 strands) and the other algorithm's score over about 500 trials of outcomes are not
  excluded as causes (reasoning, not measured).
- On the fixed signal the same-genome algorithm beats it at every budget (0.1469 against 0.1581 at 10⁶, lower at 17 of 20
  seeds), and so do Thompson
  sampling (0.0398), its sliding-window form (0.0880) and one run of CMA-ES with the tutorial's termination criteria (0.1274).
  Neither this algorithm nor any other arm searching a genome or a policy learned the conjunction: all have more regret than
  the constant act 0.3 (0.1200).
- On the changing signal both sliding-window bandits beat it on dynamic regret at every seed (0.3163 and 0.3899), and
  sliding-window UCB also on the regret after a switch (0.4550 against 0.5556).
- Its own ideas did no measurable work on the changing signal. Inert extra genes, and random pairing in place of meeting by
  arrival, did as well there on every primary measure. Under the default appeal consent refused at most about one meeting in
  800 and did nothing; with the mate's last reward named as the appeal, under the sown choosiness (one appeal, one sowing,
  the only one tested), 7 of 20 fixed-signal populations collapsed, the other 13 did no better than this algorithm, and
  every changing-signal population did worse (0.6179). The extra genes helped on the fixed signal only (0.1581 against
  0.1823 with them inert). The origin world's tariffs gave about 6% less regret on the changing signal, short of "clearly".

## 6. What the boundary costs other uses

The package holds a concept only if the origin project and at least one unrelated use need it, and where the origin's exact
behavior and another use pull opposite ways, the origin wins ([`boundary.md`](boundary.md), section 1). Five hosts written to
test the boundary ([`use-cases.md`](use-cases.md)) pay for that in these ways. **[ours]**.

| What a host does not get | Who wanted it | What it does instead, and what that costs |
|---|---|---|
| A third answer, neither home nor lost | Four of five: a cancelled call, an outage, a stale flag, a judge that timed out, a request lost in a crash | It answers `home` with a weight of zero in a place of its own. The cell meets no one, earns nothing and pays its next fare, but the record counts an answer survived, so the measures see it as one. A host that wants these counted apart keeps its own count. |
| A growing vocabulary | Three of five, whose features change every few weeks | A new sense or act starts a new run, sown from the old strands. What the population learned in its energy, its lineages and its record does not carry over. A long-lived service pays this at every release that adds a sense. |
| Migration of a living cell | One of five | Two populations stay two populations. Done by `lost()` and `sow()`, a move records a death and a sowing that did not happen and makes energy on the far side. |
| A refusal of sown copies | None asked; it would have closed a way to keep elites | The origin world sows a whole flock from a pool of strands with repeats, so a host can sow copies of the cells it ranks highest. The record marks every copy and counts sown energy apart, and that is all. |
| A purse on gifts | None asked; it would have bounded energy given at a sowing | The purse bounds income only, as in the origin, so a host can sow a cell with any energy it likes. It is counted apart from income. |
| A child that pays its first act in full | None asked | A child priced below its first act starts with nothing and its first act is partly unpaid, as in the origin, where it was 30% of births. A host whose child tariff is zero breeds for free. |
| An act price set by the act just answered | Four of five | The host keeps what the act did in the payload, and its tariff reads it at the answer. One more line in each host, and the law reads "paid at the answer before it" in a world where the price follows the act. |
| An asynchronous hook | One of five | A slow computation for a child is the host's own work before the child's first act, and the measures do not see it as variation. |

None of these touches the laws. Each is a place where the package is less convenient than a library built for that use alone.

## 7. Claims this repository does not make

- That the algorithm is a general learner. Nothing shows it, and the evidence in this document points the other way.
- That it "gets better over time" on any task. Section 4 shows level losses over 24 hours.
- That it shows open-ended evolution. A single instance of a hallmark falls short of open-endedness, and it is not possible
  in finite time to establish that a measure is truly unbounded (Taylor et al. 2016).
- That it operates at "the edge of chaos". When the evolutionary form of that claim was tested again, the original
  interpretation did not hold (Mitchell, Hraber and Crutchfield 1993).
- That rich axioms guarantee rich behavior. Echo had them and did not (Smith and Bedau 2000).
- That anything in it is a new principle. Every axiom has an earlier name ([`prior-art.md`](prior-art.md)).
- That it learns better than ordinary selection on every problem. In experiment 001 (`Laws v2`), v0 matched a steady-state GA over a
  changing run and lost on a fixed signal; in [experiment 003](experiments/003-generalization-and-clauses/RESULT.md) (`Laws v4`),
  homologous inter-clause crossover, Hill metabolic cooperativity, and phenotypic niche crowding enabled `evolutionary-flock` to discover de-novo
  2D conjunctions and outperform the same-genome steady-state GA across all five tested domains (conjunctive rule discovery, abrupt
  regime switches, 3D piecewise control, sympatric 4-patch ecology, and 4D×4D async agentic routing), while low-dimensional (`2D`)
  tabular sliding-window Thompson sampling still achieves lower cumulative regret when a discrete context-action grid fits in memory.
