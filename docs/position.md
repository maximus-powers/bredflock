# Position

This is what the author holds about how complexity comes about in an evolving population, and about what a designer does
that stops it. Each claim carries its ledger: **[established]** (from the literature, cited),
**[adapted]** (taken from the literature and changed), or **[ours]** (a position taken here, or a rule found in the origin
project, with the evidence for and against it). Figures marked *(origin record)* come from the runs of the project this
algorithm grew up in: a web page kept alive in flight as network pings, carried by two populations, the coded flock (an
erasure code, nothing evolving) and the bred flock (the algorithm). Most of those figures come from a fast-time model of that
world, which loses the page several times as often as the real line. They compare rules with each other. They do not
predict anything outside that world. [`origin.md`](origin.md) tells that history.

The case against the algorithm is part of the position and is stated at full strength in three places: section 4 below, the
findings of the origin project ([`origin.md`](origin.md), section 5), and where it loses to ordinary methods
([`limits.md`](limits.md)). Full references are in [`references.md`](references.md).

## 1. The position in one paragraph

A designer should fix a short list of laws of the world and then leave the population alone. The laws say what it costs to
live, how a cell dies, and how two cells make a third. They say nothing about what a good cell is. Whatever the population
then does, it composed. When the population fails at what the designer wanted, the designer looks for the feedback loop that
is open and asks whether the world can close it. The designer does not rank the cells, pick the best, repair the losses by
hand, or add a rule that does the population's work. The test of the method is not that it beats a hand-written rule. The
test is that the population really evolves, that what it does is measured against chance, and that the findings, including
the ones against it, are reported at full strength. **[ours]**, argued below claim by claim.

## 2. What the author holds

### P1. Fix the laws of the world, not the outcome.

The designer writes only goal-blind laws that apply alike to every cell. Structure that says what the population should look
like (how many copies, how large a cell, which cell carries what) is left out, and feedback from the world stands in its
place. **[ours]**

The literature supports the direction and warns about the limit. Smith and Bedau (2000, *Is Echo a CAS?*) ran Holland's
Echo, which had every ingredient of Holland's theory of complex adaptive systems, and found none of the hierarchy of adaptive
aggregates the theory predicts. Their diagnosis: the mechanisms were "installed by fiat" and not composed by evolution
**[established]**. The mechanisms they meant were Holland's tags, internal models and building blocks. Ackley and Littman
(1991, *Interactions between learning and evolution*) framed their world the same way: apart from their algorithm, everything
is decided by the world's "laws of nature" **[established]**. Soros and Stanley (2014, *Chromaria*) propose as a necessary
condition that individuals decide how and where they interact with the world **[established]**.

The evidence from the origin project is mixed. The first model built strictly to this rule did not keep the page: at two
simulated hours 44% of the page had no carrier *(origin record)*. What runs there today still has numbers set by hand: the
number of pieces the page is cut into, the ceiling on traffic, and the tolerance of a regulator on the flow *(origin record)*.
The position is a direction of travel, not a state the origin project reached.

### P2. Nothing ranks. Death is the only verdict.

No step in the algorithm compares cells and keeps the better. A cell lives while it comes back and can pay its way. It dies
when the world takes it or when it cannot pay. **[ours]**, resting on two established results.

The first is the minimal criterion. Soros and Stanley (2014) list a nontrivial criterion for reproduction, met by
interacting with the world, among their necessary conditions for open-ended evolution. They point out that their list omits
traditional fitness, because judging some individuals "less meritorious relative to others" risks blocking promising paths
**[established]**. Soros, Cheney and Stanley (2016, *Strictness of the minimal criterion*) find that the strictness of the
criterion decides between complete stagnation (when it is extremely strict or wholly relaxed) and orderly divergence, and that
stagnation came in every control run with no criterion **[established]**. The second is deception. Lehman and Stanley (2011, *Abandoning objectives*) show that an objective can
misdirect search toward dead ends and fail to reward the stepping stones, and that search for novelty alone beat search for
the objective on their maze and biped tasks **[established]**.

Two cautions go with this. A graded reward shared out as income is relative fitness under another name, so the moment a host
gives weights that differ between cells, the world is reward-weighted and no longer a pure minimal-criterion world. The design
says so and makes the bare "came home or did not", with every cell weighing one, the default (see
[`interface.md`](interface.md)). And a minimal criterion selects only as
far as death depends on the genes. In the origin world loss in flight was about one flight in five hundred and nearly even
across far machines, so a death said almost nothing about the genes that died *(origin record)*.

### P3. Variation is blind. Nothing is tried and compared.

Change happens at birth by chance. One child is made from one crossing and is kept whatever it is, to live or die. No
candidate child is evaluated before birth. **[ours]** as a refusal. The operators are **[established]**: crossover,
duplication by unequal crossover and a change of a gene's kind produce what Banzhaf and colleagues (2016, *Open-ended
novelty*, abstract) call variation and innovation. A gene for the mutation rate was already in PolyWorld (Yaeger 1994,
*PolyWorld*), and the York workshop report counts the ongoing evolution of evolvability as one kind of open-endedness (Taylor
et al. 2016, *OEE workshop in York*).

The refusal has a measured price. In the origin project one unscreened crossing stored 5% to 10% more bytes than rules that
tried several crossings and kept the best, and the gap did not depend on the slip rate over a hundredfold range *(origin
record)*. The author accepts that price. A rule that tests children before birth is a fitness function placed at the door.

### P4. Energy flows in, and every act and every child is paid for.

A finite flow enters the population. A cell is paid its share when its own answer comes, pays for its next act, and dies if it
cannot. A child must be paid for by both its parents. The size of the population is whatever the flow carries. **[ours]**: these
are the origin algorithm's laws. Their earlier names are Holland's *resource flows* (as listed by Smith and Bedau 2000), Echo's
renewing resource and its tax, which kills an agent that cannot pay (Hraber, Jones and Forrest 1997, *The ecology of Echo*),
PolyWorld's energy cost for every act (Yaeger 1994), and ELSA, whose fitness stems from "the consumption of finite shared
environmental resources" (Menczer, Degeratu and Street 2000, *Pareto optimization by local selection*, abstract). The laws say
that every price is paid. What a price is belongs to the host's world ([`boundary.md`](boundary.md)).

Evidence from the origin project: pay with no ceiling let the cells breed to 952 *(origin record)*. With a fixed flow shared
among the living, energy set the flock's size as intended: about 18 cells at one income and about 57 at four times it
*(origin record)*. It did not, by itself, make the cells keep the page *(origin record)*. Starvation of a cell that cannot pay
for its next flight was the author's addition there, as a second way to die. With it, births rose about sixfold and losses of
the page fell from 49 ± 5 to 18 ± 7 an hour over six seeds *(origin record)*. Those runs also had income by piece and the price
on rarity, so the figure is not the effect of starvation alone.

### P5. Every new cell has two parents who meet, both agree, and both pay.

There are no clones. A child is made only when two cells meet, each agrees by its own genes, and each pays part of the price.
Consent and payment are **[established]**. Echo's recombination needs each agent to find the other acceptable, and an Echo
agent copies itself only when its reservoir holds the resources of its genome (Hraber, Jones and Forrest 1997). In PolyWorld a
child is made when two agents both express mating, and each parent gives the child a fraction of its energy that a gene sets
(Yaeger 1994). Soros and Stanley's third condition, that individuals decide how and where they interact, is the theory behind
consent, and Taylor (2015, *Requirements for open-ended evolution*) counts two or more individuals jointly producing an
offspring as one way to meet his third requirement. Both parents paying, as built here, is **[adapted]** from PolyWorld: the
payment is in the shared currency of the flow, and a parent that cannot pay its part does not bear.

Evidence from the origin project: a world with no clones read the page whole 95% to 96% of the time against 90% to 95% with
clones, and held 30 genomes alive at eight hours where the cloning world held 5 *(origin record)*. Both parents paying, taken
alone, was a little worse for the page (24 ± 4 losses an hour against 18 ± 4) *(origin record)*. It stays because it is the law
the author chose for this world, and the record says so.

Evidence from experiment 001 ([`RESULT.md`](experiments/001-against-ordinary-methods/RESULT.md)), which does not support
consent as a mechanism that helps a population learn. Under the package's default appeal consent refused 9.1e-5 of meetings
on the fixed signal and 1.3e-3 on the changing one, so it did nothing there; births were limited by payment (0.905 and 0.855 of
meetings were pairs too poor to pay). A host that named the mate's last reward as the appeal, under the sown choosiness, saw
7 of 20 populations collapse on the fixed signal and every population do worse than the default on the changing one (mean
regret 0.6179 against 0.4336). Consent here is the author's chosen law, not a mechanism shown to work.

### P6. A gene is one simple sentence. Sentences stack and are read in order.

A gene says "when I sense this, do that, more or less". A strand holds any number of genes. They are read from first to last,
and one kind of gene is an "if" that sets how much the genes after it count. In the origin world a longer strand cost more,
because a gene was two bytes and a flight was paid by the byte. In the package, a strand's length costs what the host's tariff
says, and the default tariff charges a little for each gene. **[adapted]**
from Holland's condition-action rules, which Smith and Bedau (2000) gloss as tacit internal models and building blocks, and from
learning classifier systems (Bull 2014, *A brief history of LCS*), with these changes: one cell carries a whole ordered rule
list, actions are real-valued and additive, and the "if" gene is the least device that gives a conjunction, which Holland's
list calls nonlinearity **[adapted]**.

Evidence from the origin project, against the author's hope as much as for it. When genes were allowed to stack, strategies
did layer: in all six runs the cells found a second strategy (small, cheap children) on top of the first (agreeing readily to
mate). With the same genes made inert the flock did not change, so this was selection and not chance *(origin record)*. But the
second strategy served the cells' lines, and the page was lost about 2.3 times as often *(origin record)*. Reading the strand in
order was neutral: 16 ± 2 against 16 ± 6 losses an hour over six seeds *(origin record)*.

Evidence from experiment 001 ([`RESULT.md`](experiments/001-against-ordinary-methods/RESULT.md)). Strands grew, from 2 genes
to a median of 7.9 on the fixed signal, but by how they were passed on, not by selection: the Price selection term on strand
length was at chance there. On the changing signal it was beyond chance and negative (outside its band in 0.182 of windows,
221 of 314 below it): longer strands were selected against. With the genes beyond the sown ones made inert, the population's regret was 15% higher on the
fixed signal (0.1823 against 0.1581) and no different on the changing one. The "if" gene did not give the conjunction it was
put there for: the best living strand of every run scored 0.1228, worse than the constant act 0.3 (0.1200). Stacked, gated
genes are not shown to be what makes the population learn.

### P7. Learning is local and closed. Only reading is global.

A cell learns only from what happens to it and from the cell it meets. The learning is closed: it depends on the cells'
dynamics among themselves, plus one function the host configures for its task to give the cells a sense of good and bad, the
reward. The library sees nothing of the host's world but the senses it declares, the acts it reads, whether each cell came
home, the weights it gives, and the prices it sets. A global view is needed only to read out what the population has learned.
**[ours]**. Its nearest established forms are ELSA's local selection (Menczer, Degeratu and Street 2000,
abstract) and embodied evolution, in which no central authority selects parents (Bredeche, Haasdijk and Prieto 2018, *Embodied
evolution in collective robotics*) **[established]**.

The origin project did not fully keep this rule. Its price on rarity and its income by piece read a global count of how many
cells carry each piece. That count is the ground's knowledge, not a cell's. Under the boundary of section 3 this is a choice of
the origin world, made through its tariff and its reward, and the package neither forbids it nor makes it.

### P8. When the whole fails, close the open loop at the point of decision.

When the population fails at the whole's task, the designer does not add cells, does not repair, and does not write a rule
that does the work. The designer finds the decision whose consequences never come back to the one who decides. **[ours]**.

The theory of levels of selection says what that loop has to look like. Frank (1995, *Mutual policing*, abstract) finds that
self-restraint is not enough for cooperative groups: mutual policing and enforced fairness must also evolve. Michod (2007,
*Evolution of individuality*) lists the conflict mediators that arose in the transition to multicellular life, among them high
kinship from development out of a single cell, a lowered mutation rate, self-policing of selfish cells and programmed cell death
**[established]**. In this view a mediator is something the population evolves, not something the designer installs.

Evidence from the origin project cuts both ways. A cost that fell on every cell alike when the page was lost selected nothing:
choosiness still fell in two runs of three *(origin record)*. A price placed at the decision, where a child's price followed how
few cells carried its pieces, lowered the losses from 95 to 51 an hour with three genes and from 112 to 49 with stacking genes
*(origin record)*. That price is the author's rule, and it is also, by the theory above, a mediator installed by the designer.
See section 4.

### P9. Measure emergence. Do not assert it.

Every claim of emergent behavior is a number set against what chance gives. **[established]** as method: Bedau, Snyder and
Packard (1998, *Long-term evolutionary dynamics*) compare a run against its neutral shadow, a copy in which every selection
event is replaced by chance. Dolson and colleagues (2019, *The MODES toolbox*) give change, novelty, complexity and ecology
metrics counted only over components that persist. The York report keeps observable hallmarks apart from hypothesized
mechanisms and warns that one hallmark is not open-endedness (Taylor et al. 2016) **[established]**. The Price equation in its
recursive form splits any change into a between-group and a within-group part (Frank 2012, *The Price equation*)
**[established]**. The origin project's own measures (selfishness, takeover, hoarding, healing, teams) are **[ours]** and are
described in [`measures.md`](measures.md).

## 3. What the author refuses to do, and why

| Refusal | Why | Ledger |
|---|---|---|
| Rank cells, or compare them to keep the better | A relative judgment of merit risks blocking promising paths (Soros and Stanley 2014). An objective can deceive (Lehman and Stanley 2011). | ours, on established grounds |
| Select: choose the best of several children, or test a change before keeping it | It is a fitness function at the door. Variation is blind, survival is the only test (P3). | ours |
| Repair by hand: rebuild a lost cell, refill what the population lost, restock with the genes the designer prefers | It hides the failure the population should feel and does its work for it. In the origin project, groups restocked from each other kept the page but breeding all but stopped and the genes drifted toward empty: the ground was repairing and the cells were not evolving *(origin record)*. | ours |
| Add structure where a feedback loop is missing | In Echo, mechanisms installed by fiat produced no complex adaptive structures (Smith and Bedau 2000). Policing must evolve (Frank 1995), and the mediators of the major transitions arose in the evolving units (Michod 2007). | ours, on established grounds |
| Switch a law by the result of a run | One history, one algorithm. A run whose rules changed partway is not evidence about either set of rules. Every law is fixed before a run, and a change of law starts the run again. | ours |
| Call any of this the "edge of chaos" | When the evolutionary form of that claim was tested again, the authors found that the interpretation of the original results "is not correct" (Mitchell, Hraber and Crutchfield 1993, *Revisiting the edge of chaos*). The defensible frame is the strictness of the minimal criterion (Soros, Cheney and Stanley 2016). | established |
| Build a true reading of another cell's fitness into the package | That is an oracle, and mate choice on it is a selection step done by the cells. The package has no such sense. A host may declare one and name it as the appeal, and then its world has a selection step and should say so. A displayed mark that the cell's own genes set is the alternative the documents keep as an option (Riolo, Cohen and Axelrod 2001, *Cooperation without reciprocity*, abstract, with the dispute of Roberts and Sherratt 2002, *Does similarity breed cooperation?*, abstract). | adapted |

The author has not always kept these refusals. In the origin project the author added rules that the theory files as the
designer's hand: a child priced by how rare its contents are, income by what a cell carries, restocking with outsiders after a
loss, and a flow that tightens while the page is kept and eases when it is lost. Aging and a cost on holding energy followed,
because a reader knows them from life. Each was added after the population did something the author did not want, or to make
the world legible, and each is recorded with its evidence in [`ledger.md`](ledger.md).

**The ruling on the boundary.** The author ruled that nothing specific to how the origin project kept its page in flight
belongs in the package. The package holds the origin algorithm's laws wherever they are not about the site: every act and every
child is paid for, both parents agree and both pay, a lost cell is dead, and energy enters as a flow shared by reward. The host's
world holds the tariffs and the meaning: what a reward is, what an act and a child cost, what a cell carries and what a child is
given, which sense is a mate's appeal, when to sow, and how the flow changes. The best boundary is the one that supports the
origin project and the most other uses, with the least change to how the origin project works. So the six rules above are not
laws of the package. Each is a rule of the origin world, expressible on top of the package's concepts, filed under ours with
its evidence ([`boundary.md`](boundary.md); [`ledger.md`](ledger.md)). The author also holds that the basics of the algorithm
are right for the kind of composable complexity wanted here: its laws are simple enough that the population can compose them.
**[ours]**.

## 4. The hardest objection: the cells served their own lines

**The objection.** In the origin project, selection served a cell's own line over the whole. The page was the population's
purpose, and the cells evolved against it. Choosiness, the gene that made a cell bear only for what the page was short of, was
driven from an exponent of 3 to 7 down to between 0.3 and 1.7 within two simulated hours, on every seed *(origin record)*. With
choosiness held fixed, the page was lost less the higher it was held: 185 to 211 times in six hours at 0, 41 to 55 at 8 *(origin
record)*. Turning inheritance off did better than leaving it on: 86 to 128 losses against 172 to 204 *(origin record)*. On the
real line the same gene fell from 12.3 to 0.37 in 35 hours *(origin record)*. When genes could stack, the cells layered a second
selfish strategy on the first *(origin record)*. And the bred flock never matched the coded flock run beside it: in the model the
coded flock lost the page no times *(origin record)*. If evolution under the author's laws works against the goal it is given,
why build a library on those laws?

**What the theory says.** This is the predicted outcome of a world with one level of selection, not a fault of the code.
**[established]** as a prediction, **[ours]** as a measurement. Okasha (2005, *Multilevel selection and the major transitions*)
separates two kinds of multilevel selection. In MLS1 a collective's fitness is the mean of its members' and only the members need
lineages. In MLS2 a collective's fitness is how many offspring collectives it leaves, and the collectives themselves must form
parent-offspring lineages. In the origin world the page is a property of the whole population, and the population has no
parents and no offspring. So only MLS1 is available, and the page can matter to a cell only through a term in that cell's own
fitness. In Price's terms (Frank 2012), selection changes the mean of a trait by its covariance with fitness. Nothing in the world
made a cell's children depend on the page, and the covariance rewarded bearing cheaply and often. Experiments in collective
robotics reached the same place: when cooperation is costly, selection at the level of the individual in genetically mixed teams
does worst (Waibel, Keller and Floreano 2009, *Genetic team composition and level of selection*, abstract), and the review of
embodied evolution names the trade-off between the task and a viable population as "a challenge in itself" (Bredeche, Haasdijk
and Prieto 2018) **[established]**. The origin project's finding is evidence about that one world, from one model and one real
run. It is not a general law, and nothing here states it as one.

**What the author holds in reply.** Three things. **[ours]**.

1. *The conflict is the subject, not a defect to hide.* A library that removed the conflict by definition could not show it. The
   most direct tool for removing it is to pay each agent the difference it makes to the whole: the score with the agent, less the
   score with the agent taken out (Agogino and Tumer 2004, *Evaluation functions for multi-rover systems*). That makes a private
   payoff aligned with the global one by construction **[established]**. It also abolishes the conflict between levels that the
   author wants measured. The package does not build it in. A host may give it as its reward weight, and then its world has
   removed the conflict by its own choice, and should say so.
2. *The least orchestrated route to a second level is groups that split and die.* Traulsen and Nowak (2006, *Cooperation by
   multilevel selection*) give the minimal model: groups split when they reach a size and another group is removed, so selection
   between groups arises from individual reproduction and population structure, with no group fitness computed anywhere
   **[established]**. The design documents this as an option, not in the first version until a use needs it, and a host can
   already give places in which cells meet. The author states the evidence against it at full
   strength. Their condition for cooperation, `b/c > 1 + n/m` (group size `n`, number of groups `m`), asks for a large benefit
   when there are few groups. In the origin model, groups that had to hold the whole page kept it well, but births fell from
   about 3,000 an hour to a few hundred, or under 25 with three groups, the copying between groups did the work, and the genes
   drifted toward empty *(origin record)*. Groups are kept in view so that the question can be asked, not as a fix.
3. *Measure it in every run.* The Price decomposition of any trait the host names, and the same against a neutral shadow, are
   part of the measures (P9). Whether the cells serve their lines or the whole is then a reported number in every run, under
   every law.

**What the author did.** In the origin project the author did not leave the conflict alone. The price on rarity and income by
piece are a designer's mediator, installed after the fact. They lowered the losses (P8), and the theory calls them the
designer's hand. Under the rules that run there now, no record shows the selfishness measure beyond chance *(origin record)*.
By the ruling of section 3 they are the origin world's tariff and reward, not laws of the package. Any host can install a
mediator the same way, and the measures report what it did.

## 5. What the theory says to expect, and the limits

- **A fixed reward is a static landscape.** Taylor's fifth requirement asks for a drive that keeps the adaptive landscape
  changing, through coevolution, ecosystem engineering or niche construction (Taylor 2015). Soros and Stanley's second condition
  asks that new individuals create new opportunities for others. Kauffman and Johnsen (1991, *Coupled fitness landscapes*) show
  landscapes deformed by the moves of partners **[established]**. These are proposed requirements, not theorems, so the honest
  verb is "suggests": a host that gives a fixed reward function suggests convergence, not continuing novelty. Emergence is not a
  property of this library alone. It depends on a world whose rewards and prices depend on the population.
- **Rich laws do not guarantee rich behavior.** Echo had them and showed bounded activity only (Bedau, Snyder and Packard 1998,
  Smith and Bedau 2000) **[established]**. That is why measures ship and claims do not.
- **The genome's vocabulary is fixed by the host.** A sum of gated sentences over declared senses and acts is a large but
  bounded space. In Banzhaf and colleagues' terms the cells can produce variation and some innovation, new combinations of kinds
  through duplication and change of kind, but not emergence in their sense, a change of the model itself (Banzhaf et al. 2016,
  abstract) **[established]**. This is the ceiling on what may be claimed.
- **As a general learner it is unshown, and the prior odds are poor.** The nearest family that reached practical use, the
  learning classifier systems, got there by dropping the economy of strength: Holland's system proved hard to make work, and
  interest waned until accuracy-based XCS (Bull 2014) **[established]**. ELSA, the closest attempt to make local selection on
  shared resources an optimizer, says that local selection "applies minimal selection pressure" (Menczer, Degeratu and Street
  2000, abstract) **[established]**. Avida populations evolved its hardest function in 23 of 50 runs when simpler functions also paid, and in none
  of 50 when only the hardest paid (Lenski et al. 2003, *Evolutionary origin of complex features*) **[established]**: a reward
  that does not pay for stepping stones will not be found. Populations that live on an energy economy often go extinct: in
  Ackley and Littman's world only 1.8% of populations reached a million steps (Ackley and Littman 1991) **[established]**. We
  found no published test of a consent-and-energy population against a bandit or a simple evolution strategy on the same
  reward. Experiment 001 made one, pre-registered, on a fixed and a changing signal
  ([`RESULT.md`](experiments/001-against-ordinary-methods/RESULT.md)). Sliding-window Thompson sampling beat the population on
  both (mean regret 0.3163 against 0.4336 on the changing signal; final regret 0.0880 against 0.1581 on the fixed one), and
  nothing that searched a genome or a policy learned the fixed signal's conjunction **[ours]**, measured.
- **A plausible reduction, measured on two tasks and not refuted.** Taken out of a world it owns, this design may reduce to a
  slow steady-state genetic algorithm whose energy sharing is selection in proportion to reward. In experiment 001 the
  same-genome steady-state GA matched the population over a whole changing run (mean regret 0.4339 against 0.4336) and beat
  it on the fixed signal (0.1469 against 0.1581). The population's one advantage was a faster reaction in the 2,000 trials
  after a change (0.5556 against 0.6559); from 2,000 to 20,000 trials after a change the two were equal (0.4004 against
  0.4022) **[ours]**, measured. On these tasks the reduction describes the population, except for that faster reaction, whose
  cause the experiment does not isolate. Part of it is the GA's slowness rather than the population's learning: in the first
  500 trials after a change the no-heredity shadow did as well as the population (0.6925 against 0.6875), and the GA was above
  uniform random (0.7941 against 0.7578). The population's size (about 70 cells against the GA's 50 strands) and the GA's
  registered score over about 500 trials of outcomes are not excluded as causes (reasoning written after the runs).
- **The improvement over time the author expected did not come.** In the origin model the losses settled within a few hours at a
  level and stayed there for 24 hours, under every rule set tried *(origin record)*.

## 6. What may be new, and what is not

No law here is a new principle. Each has an earlier name, given in [`ledger.md`](ledger.md) and
[`prior-art.md`](prior-art.md). The one structural idea we found in no earlier system is small: two cells meet when their
results arrive one after the other, which puts the meeting rule of embodied evolution behind an asynchronous callback
**[adapted]**. Experiment 001 measured its value on two tasks and found none: random pairing did as well on every primary
measure, so there it is a convenience that lets the package run behind a callback, not a mechanism. What a paper could claim
is the combination (consenting, paying parents with stacked, gated genes, living behind a callback, run beside a coded
mathematical baseline inside a real system) and the measurement of the conflict between the cells' lines and the whole,
rather than its assertion. Experiment 001 found no measurable work done on a changing signal by the combination's own parts
(consent, meeting by arrival, extra genes), so the claim rests on the measurement, which is not yet made. [`novelty.md`](novelty.md) states each candidate with the experiment that would establish or sink it.
