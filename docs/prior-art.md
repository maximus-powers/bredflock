# Prior art

Every axiom of this algorithm has an earlier name. No part of it is a new principle of evolution or learning. What could be
new is one structural rule (meeting by the order in which results arrive), a combination of old parts in one small library,
and a measurement (the conflict between a cell's line and the whole, set against a neutral shadow). [`novelty.md`](novelty.md)
argues those candidates. This document shows where each part comes from and what became of the systems that had it first.

**Ledgers in this document.** A description of another system is *established* and carries its citation. A statement of how
this algorithm differs is a statement about our design, and the table at the end files each of our mechanisms as
established, adapted or ours. A position the author takes is marked *ours*. Full entries for every citation are in
[`references.md`](references.md). Where a source was read only in its abstract, the citation says "(abstract)".

**Terms.** A *cell* is one individual. A cell *acts* on senses the host gives it, and the host answers later that the cell
came home, with an optional *reward* (a non-negative weight on its share of the flow), or reports the cell *lost* (dead). Two
cells *meet* when their answers arrive one after the other in the same place. The host's world sets the *tariffs*, the prices
of an act and of a child ([`boundary.md`](boundary.md)).
The *origin project* is the system the algorithm grew up in: a web page kept alive in flight as network pings, carried by two
populations, the bred flock (this algorithm) and the coded flock (an erasure code, with nothing evolving, run beside it as
the yardstick). [`origin.md`](origin.md) tells that story.

## 1. Artificial life with endogenous fitness

These systems have no fitness function. Who lives and who reproduces follows from resources and events in a world the system
owns. They are the algorithm's closest ancestors in design.

### 1.1 Tierra

**What it is.** Self-replicating machine-code programs in a virtual computer. CPU time is the "energy" resource and memory
is the "material" resource. A slicer gives out CPU time, optionally in proportion to genome size raised to a power. A reaper
kills creatures from a queue when memory is full, and a creature moves up or down that queue by the errors it makes (Ray
1992).

**Axiom by axiom.** Fitness-free: the same. Energy: shared by genome size, not by how well a creature does a task, because
there is no task. Death: by the reaper, not by failure in an outside world. Reproduction: asexual, so there is no meeting
and no consent. Genome: variable length, with insertions and deletions, as here.

**What it was used for.** Studying evolution. Parasites, immunity to parasites, hyper-parasites, cooperative aggregations
and cheaters that invade them all arose from a single self-replicator (Ray 1992). Ray also reported that freely evolving
creatures made their copying algorithm 5.75 times faster in a few hours and found the "unrolling the loop" technique, and
proposed evolution as a method for optimizing programs.

**What became of it.** It stayed a landmark model of evolution. The proposal to use it for program optimization did not
become a practice.

**Lesson.** An energy economy evolves exploiters early. This package should expect cheaters and parasites and should
measure them, not prevent them.

### 1.2 Avida

**What it is.** Tierra's descendant, with each program on its own virtual CPU on a grid. Each organism receives energy in
proportion to its genome length, multiplied by a bonus for each rewarded logic function it computes. Fitness is never
computed inside the system (Lenski et al. 2003).

**Axiom by axiom.** Energy paid for doing the task: very close to "energy shared by reward". Death: by replacement on a
full grid, not by a loss. Reproduction: asexual in the 2003 study. Genome: variable length. The answer is the
population.

**What it was used for, and the measured result.** Evolutionary biology. With all nine logic functions rewarded, 23 of 50
populations evolved the hardest function (EQU). With only EQU rewarded, none of 50 did (Lenski et al. 2003). An energy
economy reaches a hard target only when the reward also pays for the stepping stones. The paper compares against no other
search method.

**What became of it.** A maintained research and teaching platform. Its repository is a world to run, not a library to
call (Avida repository).

### 1.3 Echo

**What it is.** Holland's model of a complex adaptive system. Agents are a genome and a reservoir of resources. Resources
enter each site at a set rate. Copying a genome costs the resources it is made of. Visible tags and hidden conditions decide
fights, trades and mating, and mating needs mutual acceptance (Hraber, Jones and Forrest 1997).

**Axiom by axiom.** A renewing resource, a tax for living, death when broke, consent by each agent's own genes, a
condition-action genome: all the same in spirit. There is no outside reward. Life history (when to reproduce, how much to
give a child) is a world constant in Echo. Here it is evolvable, through the acts for choosiness and the slip rate, through any
act the host reads at a birth (in the origin world, how small a child to make), and through the rule that both parents pay.

**The measured result.** Smith and Bedau (2000) ran Echo and concluded that it "lacks the diversity of hierarchically
organized aggregates that typify complex adaptive systems". Every population settled into a simple trading ecology. Higher mutation
gave genotypic diversity without phenotypic diversity. Changing the interaction rate, the tax and the number of sites changed
nothing qualitative. Holland's mechanisms were present "by fiat" and did not compose into the aggregates his theory
predicts. Measured against a neutral shadow, Echo shows only bounded evolutionary activity (Bedau, Snyder and Packard 1998).

**What became of it.** A teaching model and a cautionary result.

**Lesson.** This is the clearest warning against the claim that simple axioms will compose into rich behavior. Echo had
nearly every axiom this algorithm has. *Ours:* we take it as the reason the package ships measures and not claims
([`measures.md`](measures.md)).

### 1.4 PolyWorld

**What it is.** An ecology of agents with neural-network brains and vision. Every action, including neural activity,
costs energy. When two overlapping agents both express their mating behavior, a child is made by crossover and mutation. A
gene sets the fraction of its energy each parent gives the child, and the child's energy is the sum of both gifts. Mutation
rate and the number of crossover points are themselves genes (Yaeger 1994).

**Axiom by axiom.** Fitness-free once established: the same. Energy cost per act: the same. Both agree and both pay: the
same, and PolyWorld is the clearest earlier case of it. Evolvable mutation rate: the same. Genome: a neural architecture,
not rule sentences. There is no task.

**A detail that matters here.** Until a population can sustain itself by births, PolyWorld runs as a steady-state genetic
algorithm with an ad hoc fitness function. Below a minimum population it adds a random organism, or a child of two of the N
fittest, or rarely the best organism ever (Yaeger 1994). The world-owning ancestor also kept a designer's floor under its
population. The origin project's restocking is the same kind of hand (section 6).

**What became of it.** A research platform for measuring whether neural complexity grows.

### 1.5 Evolutionary reinforcement learning (ERL)

**What it is.** Agents in a world with food and predators gain and lose energy, reproduce when well fed and die when they run
low. Each agent inherits an evaluation network that turns its senses into a reward and trains its action network during
its life. The authors state that their method does not set population size or decide who lives, dies or reproduces: the
"laws of nature" of the world decide (Ackley and Littman 1991).

**The measured result.** No more than 18% of populations reached 10,000 time steps and only 1.8% reached the limit of one
million. Learning and evolution together outlasted either alone. The longest-lived population went extinct at about nine
million steps (Ackley and Littman 1991).

**What became of it.** A classic paper on the interaction of learning and evolution. The name now refers to unrelated
hybrids of evolution and deep reinforcement learning.

**Lesson.** Populations on an energy economy go extinct often. A host must be able to sow a population again, and the
sowings must be counted.

### 1.6 Local selection with energy: ELSA

**What it is.** Local selection from artificial life turned into an optimizer on purpose. Fitness stems from "the
consumption of finite shared environmental resources", and selection is local, not a ranking of the whole population
(Menczer, Degeratu and Street 2000, abstract). Only the abstract was read, so the details of its energy rules are not
described here.

**Axiom by axiom.** Local selection on a finite shared resource, with no global ranking: the same in spirit. Consent and
joint payment: not described in the abstract.

**The measured result.** The authors report that local selection "maintains diversity in a way similar to fitness sharing",
is "not prone to premature convergence" but "applies minimal selection pressure", and "significantly outperforms" other
well-known evolutionary algorithms in their experiments on multimodal and Pareto problems (Menczer, Degeratu and Street 2000,
abstract).

**Lesson.** Local selection on a shared resource is weak selection that keeps diversity. Its reported wins are where coverage
is the goal. *Ours, reasoned:* it should lose where one sharp optimum is the goal. [`limits.md`](limits.md) builds on this.

### 1.7 The Hayek machine

**What it is.** An artificial economy of rule-agents that bid for the right to act, are paid by the next winner or by the
world, pay a tax for computation, and fund children from their wealth (Baum and Durdanovic 2000, abstract).

**The measured result.** Hayek solved Blocks World problems with goal stacks 200 blocks high. Competing methods of the time
reached at most 8 (Baum and Durdanovic 2000, abstract). The abstract attributes this to two principles of credit
assignment.

**How it differs.** Hayek was built to solve the credit problem, so that an agent's profit tracks its contribution. This
algorithm has a shared flow with no such guarantee, and in the origin project it showed the selfishness that an economy
designed for credit is meant to prevent.

## 2. Embodied and environment-driven evolution

### 2.1 The field

Embodied evolution runs evolution inside a population of robots during deployment, with no central authority that selects
parents. Robots exchange genomes when they meet (Bredeche, Haasdijk and Prieto 2018). The review names this algorithm's
central problem as the field's own: a task may oppose what the environment demands, and the process must trade
objective-driven optimization against keeping a viable population, "which is a challenge in itself". It reports that
embodied evolution outperformed other evolutionary-robotics methods only "in some setups", mainly in convergence speed, and
that the tasks solved so far "are of limited interest because of the simplicity of the tasks". It lists credit assignment
for collective tasks as open.

### 2.2 mEDEA

**What it is.** Each robot broadcasts its genome to the robots it meets during its lifetime. At the end of a lifetime the
robot takes a mutated copy of one received genome, chosen by simple random sampling. A robot that received none stays
inactive. There is no fitness function: genomes that make robots meet more spread more (Bredeche, Montanier, Liu and
Winfield 2012). The population size is fixed.

**Axiom by axiom.** Fitness-free: the same. Reproduction by meeting: the same in spirit, with meeting in space where here it
is adjacency in time. Energy, consent and payment for children: absent. The authors show it robust to abrupt changes in the
environment.

**How it differs.** *Adapted:* this algorithm replaces meeting in space with meeting in arrival order: two cells meet when
the host's answers for them arrive one after the other. That lets the scheme sit behind an asynchronous callback in a
system with no geography. We found no earlier system that defines meeting this way. It is a small design idea, and its
value is unmeasured. It also removes locality, and with it the groups that locality makes (section 5).

### 2.3 MONEE: mEDEA with tasks

**What it is.** Survivor selection stays with the environment. Parent selection uses task credits, copied to the new
genome as "parental investment" with "no cost to the parent". A market weights each task's credits by its scarcity
(Haasdijk, Bredeche and Eiben 2014).

**The measured result.** 100 simulated robots, one million time steps, 64 repeats. The control is parent choice that ignores
the task (as in mEDEA), and a variant without the market. With the market, effort across two tasks stayed near balance in
the standard setting, though the difference from no market was not significant at 5%. Under strong pressure to specialize,
the population most often focused on one task (Haasdijk, Bredeche and Eiben 2014). There is no comparison with centralized
evolution or any other learner.

**How it compares.** The market for scarce tasks is the nearest published relative of the origin project's rule that prices
a child by how rare its contents are. MONEE found what the origin project found: such a rule helps against collapse onto
one thing and does not hold under strong pressure.

### 2.4 Altruism and the level of selection

When cooperation is costly, selection on individuals in genetically mixed teams does worst (Waibel, Keller and Floreano 2009,
abstract). Altruism that the population needs to survive emerged in mEDEA under assumptions about genome relatedness
(Montanier and Bredeche 2011, abstract). The origin project's cells are unrelated and paid one by one. Its finding that
selection favors a cell's own line over the whole is the result this literature predicts, re-derived (section 5).

## 3. Learning classifier systems

### 3.1 Holland's system and the bucket brigade

**What it is.** A population of if-then rules that bid with their strength. Winners pay their bid to the rules that set the
stage the step before, reward from the world goes to the last winner, and a genetic algorithm now and then breeds strong
rules and replaces weak ones (Bull 2014).

**Axiom by axiom.** Rules as condition-action sentences, a currency passed by reward, the population as the solution
("Michigan style"): the same. A genetic algorithm that picks parents by strength: different, since here nothing picks
parents. Here a whole rule list sits inside one cell ("Pittsburgh style") and the population of cells is the answer, so the
algorithm crosses the two styles.

**What became of it.** In Bull's words, practical experience "found it difficult to realize the envisaged behaviour" and
"interest waned". Holland's tags and emergent rule hierarchies "do not feature in modern LCS" (Bull 2014).

### 3.2 ZCS and XCS

ZCS dropped Holland's message list and bids but kept strength as both fitness and currency. XCS made fitness the *accuracy*
of a rule's predicted payoff, ran the genetic algorithm within niches, and became the system that solved known problems
optimally and was applied, mostly to data mining (Bull 2014). XCS has a maintained implementation today (XCSF repository).

**Lesson, and the most important one in this document.** The family structurally nearest to this algorithm is also the one
that reached practical use. It got there by leaving the wealth economy for estimated accuracy, niche selection and a
Q-learning-like update. *Ours:* we read this as direct evidence that "wealth is fitness, compose from simple axioms" was
tried at length and was given up for engineering use. This package does not claim to have found what that line missed. It
claims a different purpose (section 7 and [`applications.md`](applications.md)).

## 4. Minimal-criterion and quality-diversity methods

### 4.1 Minimal criteria

An individual may reproduce if it meets a minimal criterion. Nothing ranks it against others. Soros and Stanley (2014)
propose four necessary conditions for open-ended evolution:

1. A nontrivial minimal criterion that involves interacting with the world.
2. New individuals that create new opportunities for others.
3. Individuals that decide how and where they interact.
4. Complexity not limited by the representation.

How strict the criterion is decides between complete stagnation (when it is extremely strict or wholly relaxed) and orderly
divergence, and stagnation came in every control run without a criterion (Soros, Cheney and Stanley 2016). Minimal criterion coevolution produces
working maze agents and varied mazes with no fitness function and no novelty archive (Brant and Stanley 2017, abstract).

**How it compares.** "A cell that does not come back is dead" is a minimal criterion in its purest form: it is interaction
with the world, and it is not relative. This is the best-founded axiom in the set. The reward is something else: a weight in
a shared flow is relative, reward-proportional fitness. *Ours:* the reward is optional and every cell weighs one by default,
because the theory supports the minimal criterion and argues against relative fitness (Soros and Stanley 2014 list relative
fitness as what their conditions leave out).

### 4.2 Novelty search

Novelty search ignores the objective and rewards behavioral novelty against an archive. On deceptive mazes the objective-based
method usually failed where novelty search succeeded (Lehman and Stanley 2011). It shares only "no fitness" with this
algorithm. It keeps a central archive and ranks by novelty. It is the main citation for the claim that an objective can
deceive search.

### 4.3 MAP-Elites and POET

MAP-Elites keeps the best solution in each cell of a grid of behavior features and returns a repertoire, not one best
(Mouret and Clune 2015, abstract). A damaged robot adapted quickly by searching such a repertoire evolved in advance (Cully
et al. 2015, abstract). POET coevolves environments and agents and solves challenges that direct optimization did not
(Wang et al. 2019, abstract). Both have fitness and central control. They share the population-as-output and the goal of
diversity. Quality-diversity is the success story of the fitness-light family, with maintained libraries (pyribs
documentation). Its lesson for this package: a population output is useful only with a way to query it. *Adapted:* the
interface has a read-out that asks living cells to act without paying, aging or meeting ([`interface.md`](interface.md)).

## 5. Credit for a share of a group's result

### 5.1 Difference rewards

Give each agent a private evaluation that is aligned with the global one and that the agent can learn from. The difference
evaluation is the global score less the global score without that agent. With agents that evolve their own controllers on a
multi-rover task, such evaluations outperformed the global evaluation by up to 600% in the 2004 study (Agogino and Tumer
2004), a paper that grounds the evaluation in the theory of collectives. The journal version of the work (Agogino and Tumer
2008) reports up to 400% in its abstract. Treat either figure as a best case on one
benchmark.

**How it compares.** An earlier proposal for this interface paid each cell "the score with it, less the score without it".
That is the difference reward under another name. It is also the heaviest hand a designer could use: it removes the
conflict between levels by definition, so the selfishness that the origin project measured cannot appear. *Ours:* the
package does not build it in. Since a reward is the host's, a host may give a difference reward as its weight, and its world
has then switched the emergent conflict off by its own choice.

### 5.2 Cooperative coevolution

Separate species evolve parts of a solution, and a part is scored by how well the whole does with it in (Potter and De Jong
2000, abstract). Credit is "the whole with me in it", computed centrally.

### 5.3 Levels of selection

A trait good for the whole spreads among individuals only through a term in each individual's own fitness, unless the
collectives themselves have parents and offspring (Okasha 2005, MLS1 against MLS2). Groups that split when full and die when
empty make group selection arise from individual births alone, and favor cooperation if b/c > 1 + n/m (Traulsen and Nowak
2006). The Price equation splits any change in a trait into between-group and within-group terms (Frank 2012).
Self-restraint is not enough for cooperation to deepen: policing must evolve too (Frank 1995, abstract). In the transition to
multicellular life, conflict mediators such as a lowered mutation rate, self-policing and programmed cell death arose in the
evolving group and helped make it an individual (Michod 2007).

**How it compares.** The origin project had one level: the page belonged to the whole population, and the population had no
offspring. By Okasha's account only MLS1 was possible, so selection could not favor keeping the page except through terms
the designer put in each cell's fitness. *Established prediction, ours as a measurement:* selection favored a cell's own line
over the page. *Adapted:* the one structural hook this theory recommends is groups that split and die, with no computed group
fitness. The package documents it as an option and leaves it out of the first version until a use needs it. A host can
already give places in which cells meet. A deme scheme in the origin project's model kept the page well but collapsed births and
let genes drift, because the ground's copying between groups did the work ([`origin.md`](origin.md)).

## 6. What each part of this algorithm was called before

| Axiom or mechanism here | Its earlier name | How ours differs | Ledger |
|---|---|---|---|
| No fitness function; the living population is the answer | Endogenous or implicit fitness (Ray 1992; Lenski et al. 2003; Hraber et al. 1997; Yaeger 1994) | The world is the host's system, reached through a callback, not a world the library owns | established |
| A cell that does not come back is dead | Minimal criterion (Soros and Stanley 2014; Soros, Cheney and Stanley 2016) | None in principle. It is the primary call | established |
| Energy enters as a flow; every act is paid for | Renewing resources and a tax (Echo, per Hraber et al. 1997); energy per act (Yaeger 1994); local selection on finite shared resources (Menczer et al. 2000) | A cell is paid the flow times its share at its own answer, and pays the host's tariff for its next act. The origin algorithm's rule, with pay for the trip moved into the origin world's weight | ours, with these earlier names |
| The flow shared by reward | Reward-proportional fitness, done implicitly (Lenski et al. 2003) | Optional. It is where the host's goal enters, and it makes fitness relative | established |
| A child only of two that meet and both agree | Mutual mating acceptance (Echo); both express mating (Yaeger 1994) | Each agrees with chance its appeal for the mate, a sense the host names, to the power of its own choosiness | established as a principle, ours as a form |
| Both parents pay | Both parents donate energy, the fraction a gene (Yaeger 1994) | The host's world sets the price and each parent's part. A parent that cannot pay its part does not bear | adapted |
| Meeting is two answers arriving one after the other | Mating on encounter in embodied evolution (Bredeche et al. 2012; Bredeche, Haasdijk and Prieto 2018) | Adjacency in time in place of space, so it works behind an asynchronous callback | adapted; the one structural idea we found in no earlier system |
| A gene is one condition-action sentence; sentences sum, read in order; an "if" gene gates those after it | Classifier rules (Bull 2014); Pittsburgh-style rule lists in a Michigan-style population | Real-valued, additive acts on declared senses; a gate in place of a matching string | adapted |
| Crossover on one strand, unequal crossover (a gene doubled or dropped), a gene's kind changed, an evolvable mutation rate | Insertions and deletions (Ray 1992; Lenski et al. 2003); crossover with a mutation-rate gene (Yaeger 1994) | Nothing appears from nothing | established |
| Genome length costs | Condition 4 of Soros and Stanley (2014) | A strand's length costs what the host's tariff says (in the origin world, two bytes a gene in every fare). The origin's limit of 64 genes stays | ours |
| Marks a cell displays, and a sense of how alike a mate's mark is | Holland's tags (Echo, per Hraber et al. 1997); tag-based cooperation (Riolo et al. 2001), with the dispute (Roberts and Sherratt 2002) | An option, not in the first version: no use needs it yet. The built-in sense `kin` reads how alike two strands are, as in the origin | adapted |
| Groups that split and die | Multilevel selection by splitting groups (Traulsen and Nowak 2006) | An option, not in the first version. A host's places decide only where cells meet | established |
| Counted sowing by the host | A designer's floor under the population (Yaeger 1994); extinction rates that make it necessary (Ackley and Littman 1991) | An explicit host call, not automatic, and every sowing counted | ours, on established grounds |
| Measures against a neutral shadow | Evolutionary activity against a shadow (Bedau et al. 1998); persistence-filtered metrics (Dolson et al. 2019); the Price decomposition (Frank 2012) | Counted in windows of answers, with a shadow that matches the run's births and deaths ([`measures.md`](measures.md)) | adapted |
| Selection favors a cell's line over the whole | Levels of selection (Okasha 2005); team composition and selection level (Waibel et al. 2009) | Measured in a live system beside a coded baseline | established prediction; ours as a measurement |
| Origin world: a child priced by how rare its contents are | Fitness sharing (named in Menczer et al. 2000); the market for scarce tasks (Haasdijk et al. 2014) | Not in the package. The origin world's child tariff | ours, a rule of the origin world |
| Origin world: income by what a cell carries | The same family as the price on rarity | Not in the package. The origin world's reward weight | ours, a rule of the origin world |
| Origin world: restocking with outsiders after a loss | A designer's floor with random newcomers (Yaeger 1994); the "random immigrants" scheme of the literature on changing environments, whose primary paper we have not opened | Triggered by the loss of the whole. Not in the package. The origin world's call to sow | ours, a rule of the origin world |
| Origin world: the flow tightens while the goal is met (the squeeze) | Strictness of the minimal criterion (Soros, Cheney and Stanley 2016) | Not in the package. The origin world changing its flow, a world that gets harder while it succeeds | ours, a rule of the origin world |
| Proposed difference pay | Difference rewards (Agogino and Tumer 2004) | Not in the package. A host may give it as its reward, and switches off the conflict between levels by doing so | established |

The four "origin world" rows, and aging and a cost on held energy, are rules the author chose in the origin project, each with
evidence in that project's runs ([`origin.md`](origin.md), [`limits.md`](limits.md) section 4). The theory in this document files
the first four as the designer doing what the population would have to compose. Aging and the cost on held energy were added
because a reader knows them from living things, and no cited theory needs them. By the author's ruling on the boundary
([`position.md`](position.md), section 3), none of the six is a law of the package. Each is a rule of the origin world, built on
the package's concepts ([`boundary.md`](boundary.md)) and filed as ours with its evidence ([`ledger.md`](ledger.md)).

## 7. The packages that exist, and why none is this

The figures in this section were read from the registries in December 2026.

**On npm** there is no maintained evolutionary library of any kind. The most downloaded, neataptic (about 1,900 downloads a
week), calls itself unmaintained, and its last release was in October 2017. The general genetic-algorithm library
`geneticalgorithm` (about 1,500 a week) was last released in December 2019 (npm registry). Every one of them is the textbook
loop: a fitness function the library calls, generations, ranking or tournament, and a best individual to read out.

**In Python**, evolutionary computation is used as optimization. Optuna has about 14.8 million downloads a month, pycma
(`cma`) about 2.5 million and Nevergrad about 1.1 million (PyPI statistics). These are ask-and-tell optimizers: the user's
code owns the loop and the evaluation, and the optimizer is a state machine (Optuna ask-and-tell recipe; Nevergrad
documentation). Nevergrad states that most of its optimizers accept results "in arbitrary order", so out-of-order answers are
not this algorithm's distinction. The quality-diversity library pyribs is published on PyPI as `ribs`, about 5,300 a month.
The classifier-system packages are small: XCSF about 1,600 a month (PyPI statistics; XCSF repository).

**The nearest relatives in code:**

- LEAP's asynchronous steady-state mode integrates each newly evaluated individual into the population as it returns, with
  no generations. Its default inserter replaces the worst individual if the new one is better (LEAP documentation). It is the
  engineering answer to answers that arrive out of order, and it kept selection.
- emevo, an embodied-evolution library with built-in birth and death, says of itself that it is "not very usable for others"
  (emevo repository).
- Avida and PolyWorld are worlds to run, not libraries to call.

**Why none is this.** No installed package combines a population that is the answer, no ranking or selection step, an energy
economy in which both parents pay, a per-cell answer that arrives late or never with "lost" as death, and mating by meeting
with consent by the cells' own genes. That absence is not evidence of demand. Demand for "learn from a reward in my project"
is met by bandits and ask-and-tell optimizers, which are better understood and learn faster. The systems in which fitness-free
evolution mattered all owned their worlds, so death, meeting and resources were physical facts there. A library that
receives one number per cell from outside cannot have that. What it has in their place is the host's own system: the order
of answers decides who meets, and the host's report decides who dies.

Away from such a system, it is reasoned, though not shown, that the axioms reduce to a steady-state genetic algorithm whose
energy sharing is reward-proportional selection, done slowly. Consent, meeting by arrival and paid births may change that.
The experiment in [`limits.md`](limits.md) section 5 tested it against a steady-state algorithm on the same genome: over a
whole changing run the two were equal (mean regret 0.4336 against 0.4339), on a fixed signal the steady-state algorithm was
better (0.1469 against 0.1581), and the population was faster only in the 2,000 trials after a change. Random pairing in
place of meeting by arrival changed nothing measurable.

**Interfaces worth borrowing.** *Adapted:* the shape of the interface follows ask-and-tell (Optuna, Nevergrad, pycma,
pyribs), Gymnasium's split of a real end from a stop imposed from outside (Gymnasium API), and PettingZoo's stance that the
environment owns time and the set of agents (PettingZoo AEC API). *Ours:* operator registries in the style of DEAP, where a
user swaps in selection and variation, are not borrowed. The laws are sealed. A host supplies its senses, acts, appeal,
tariffs, rewards, payloads, places, flow and sowings, and nothing else.
