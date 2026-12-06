# Axioms

Everything in the core follows from these eight laws. Each is one sentence, then its ledger, its source, and what it rules
out. Ledgers: **established** (from the literature, cited), **adapted** (taken from the literature and changed, with what
changed and why), **ours** (a position taken here, with the evidence). The reasoning behind them is in
[`position.md`](position.md). Every mechanism, in and out of the core, is in [`ledger.md`](ledger.md). Full references are in
[`references.md`](references.md).

The only clock the core knows is the order in which answers arrive. An *answer* is the host saying, of one act, that the
cell came back (with or without a signal) or that it was lost.

## The laws

### 1. A cell dies only when the world takes it: it was lost, its answer never came, or it cannot pay to live.

- **Ledger.** Established, with one adapted part. Death on failure in the world is the minimal criterion. Death when a cell
  cannot pay is Echo's. The adapted part is the third cause: an answer that never comes within a time-to-live, counted in
  answers, is a death and is logged apart from a loss.
- **Source.** Soros and Stanley 2014 (*Chromaria*), condition 1, the minimal criterion. Soros, Cheney and Stanley 2016
  (*Strictness of the minimal criterion*): with no criterion, stagnation came in every control run. Hraber, Jones and Forrest
  1997 (*The ecology of Echo*): an agent without the resources to pay its tax is killed. The split between an ended trial and
  one stopped from outside follows Gymnasium's `terminated` and `truncated` and Optuna's `FAIL` and `PRUNED` states (Gymnasium
  API; Optuna documentation).
- **Rules out.** Death by rank, by age limit, by replacement with a better child, or by being absorbed in a trade. Rebuilding a
  dead cell as itself. A handle that lives forever because its host forgot it.

### 2. A fixed flow of energy enters with each answer, and every living cell pays a tax at each answer, larger for a longer strand.

- **Ledger.** Adapted.
- **Source.** Holland's *resource flows*, as listed by Smith and Bedau 2000 (*Is Echo a CAS?*). Echo's renewing resource at
  each site and its tax (Hraber, Jones and Forrest 1997). ELSA's fitness from "the consumption of finite shared environmental
  resources" (Menczer, Degeratu and Street 2000, abstract).
- **What changed, and why.** (a) Echo's tax is paid each time step. Here the time step is one answer, because the host owns
  time and the core knows no other clock. (b) The tax grows with the length of the strand. That replaces a fixed cap on genes
  with a cost, as Taylor 2015 (*Requirements for open-ended evolution*, requirement 2) and Soros and Stanley 2014 (condition 4)
  ask that complexity not be bounded by the representation. It also keeps the author's rule that a genome is under pressure to
  stay short. (c) With income fixed per answer and tax paid by every living cell, the population settles where the flow pays
  the tax. Its size is a consequence, not a parameter. The host declares the flow, as a fact of its world.
- **Rules out.** A population size set by a dial. A free world where living costs nothing. A gene cap. A purse cap.

### 3. When the host gives a signal, it is a weight on the answering cell's share of the flow, and nothing else.

- **Ledger.** Established. This is reward-proportional (relative) fitness, done implicitly. It is also the one place where the
  host's goal enters the world, and the documents say so wherever it matters.
- **Source.** Avida, where an organism's energy is multiplied by a bonus for each rewarded task it performs (Lenski et al. 2003,
  *Evolutionary origin of complex features*). ELSA, where fitness comes from consuming finite shared resources (Menczer,
  Degeratu and Street 2000, abstract). The caution that goes with it:
  a relative judgment of merit risks blocking paths (Soros and Stanley 2014), and an objective can deceive (Lehman and Stanley
  2011, *Abandoning objectives*).
- **Rules out.** A signal that buys anything directly (a child, a mate, a longer life). A signal read by other cells. A signal
  in fixed units that every host must tune: it is a weight against the recent mean, so its scale does not matter.

A host that gives no signal, only "came back" or "lost", runs a pure minimal-criterion world. That is the form the theory
supports best, and the interface makes it the default.

### 4. A child comes only of two cells that meet, and two cells meet when their answers arrive one after the other.

- **Ledger.** Adapted. This is the one structural idea we found in no earlier system ([`prior-art.md`](prior-art.md)).
- **Source.** Mating on encounter in embodied evolution, which is decentralized and has no central authority that selects
  parents (Bredeche, Haasdijk and Prieto 2018, *Embodied evolution in collective robotics*).
- **What changed, and why.** In embodied evolution two robots meet in space. Here two cells meet in the order of their answers:
  the cell that has just answered meets the one that answered before it. That puts the meeting rule behind an asynchronous
  callback, so it works in any host that hands out acts and hears back later. Its value is not measured.
- **Rules out.** Clones. A child of one parent. Pairing by rank or by a library's choice. Mating among cells that never
  answered.

### 5. The two must both agree, each by its own genes, and both must pay for the child.

- **Ledger.** Consent is established. Both paying is adapted.
- **Source.** In Echo, recombination needs each agent to find the other acceptable, and copying a genome costs the resources
  the genome is made of (Hraber, Jones and Forrest 1997). In PolyWorld both agents must express mating, and each parent gives
  the child a fraction of its energy that a gene sets (Yaeger 1994, *PolyWorld*). Soros and Stanley 2014, condition 3:
  individuals decide how and where they interact. Taylor 2015, requirement 3, which two or more individuals may meet jointly.
- **What changed, and why.** PolyWorld's parents give from their own energy. Here each parent pays its part of a child's price
  from the shared flow's currency, by a built-in act its genes set, and the child starts life with what the two paid. A parent
  that cannot pay its part does not bear. Echo's authors note that its life history was a world constant, so selection could
  not act on the size and number of offspring (Hraber, Jones and Forrest 1997). Here, as in PolyWorld, it can.
- **Rules out.** A child forced on a cell. A child paid for by the library. A cell that bears for nothing.
- **Evidence.** In the origin project, both parents paying was a little worse for the page than one parent paying (24 ± 4
  losses an hour against 18 ± 4 over six seeds). It stays as the author's chosen law, not because it helped.

### 6. A gene is one sentence, "when I sense this, do that, more or less", and the sentences on one strand are read in order, one kind being an "if" on the sentences after it.

- **Ledger.** Adapted.
- **Source.** Holland's condition-action rules as tacit internal models and building blocks, and nonlinearity, as listed in
  Smith and Bedau 2000. Learning classifier systems (Bull 2014, *A brief history of LCS*).
- **What changed, and why.** A classifier system's population is a set of rules. Here one cell carries a whole ordered list of
  rules, and the population of cells is the answer, so the design crosses the two styles of classifier system. Actions are real
  values that add, so genes stack. The "if" is the least device that gives "when this and that", which a plain sum cannot.
  Reading in order lets neighbors on the strand form a clause that crossover keeps together.
- **Rules out.** A fixed genome of a few numbers. A rule language larger than this one. A vocabulary the cells did not get from
  the host or from the built-in senses and acts.
- **Evidence.** In the origin project stacked genes layered a second strategy on the first, by selection, and it served the
  cells' lines at the page's cost. Reading in order was neutral for the page.

### 7. Variation is blind: one crossing of the two strands, small slips, now and then a gene doubled, dropped or changed in kind, at a rate a gene of the parents sets, with nothing learned in life passed on and nothing tested before birth.

- **Ledger.** Established.
- **Source.** Variation and innovation as kinds of novelty (Banzhaf et al. 2016, *Open-ended novelty*, abstract). Mutation
  rate and crossover points as genes in PolyWorld (Yaeger 1994). The ongoing evolution of evolvability as a kind of
  open-endedness in the York report (Taylor et al. 2016, *OEE workshop in York*). Mutational pathways to other viable
  individuals, Taylor 2015, requirement 4.
- **Rules out.** Choosing the best of several crossings. Screening a child. Genes that appear from nothing. Inheriting what a
  parent learned in life.
- **Evidence.** In the origin project one unscreened crossing cost 5% to 10% in bytes stored against trying and choosing.

### 8. Nothing ranks: no step compares cells, and what has been learned is the living population.

- **Ledger.** Established.
- **Source.** Endogenous or implicit fitness in Tierra (Ray 1992), Echo (Hraber, Jones and Forrest 1997) and Avida (Lenski et
  al. 2003). The population as the answer in Michigan-style classifier systems (Bull 2014).
- **Rules out.** A best individual. A hall of fame. Selection by tournament, truncation or roulette. A read-out that feeds back
  into who lives. (The read-out the interface offers consults the eldest cells and changes nothing. See
  [`interface.md`](interface.md).)

## Constants of the world

The laws need a few numbers: the tax and its rise with strand length, a child's base price, the rates of doubling, dropping
and change of kind, the base slip, and the default time-to-live. Each is fixed once, before the first experiment, and never
tuned on a result. The flow is declared by the host. A change to any law or constant starts a run again: a saved population
records the laws it lived under and is not restored under others. **Ours**: the author's rule of one history under one
algorithm.

## What is deliberately not in the core

Each item below was in the origin project, in an earlier proposal, or in common practice. Each is left out for a reason the
theory gives.

| Left out | Reason | Where it lives instead |
|---|---|---|
| A child priced by how rare its contents are | It computes what the whole lacks and pays the cell for supplying it. That is a conflict mediator installed by the designer. Frank 1995 and Michod 2007 describe mediators that evolve, and Smith and Bedau 2000 found that mechanisms installed by fiat in Echo built nothing. It also reads a global count, against the rule that learning is local. Its earlier names are fitness sharing and MONEE's market for scarce tasks (Haasdijk, Bredeche and Eiben 2014). Open: the author has not yet ruled on this. | The origin world, written on `parts` ([`design.md`](design.md)) |
| Income by what a cell carries | The same mediator on the income side: each item's share of the flow split among its carriers. Open: the author has not yet ruled on this. | The origin world |
| Restocking with outsiders after a loss | Fresh genes brought in when the population fails, keyed to the outcome. The literature on changing environments knows the technique as random immigrants, and PolyWorld kept a floor of random newcomers (Yaeger 1994). The author's own rule is that the host is a seed bank and not a keeper, so the host decides when to sow, by an explicit and counted call. Open: the author has not yet ruled on this. | The host's `sow` call, and the origin world |
| A flow that tightens while the goal is met and eases when it is missed | A regulator keyed to the designer's goal. If kept, it is a world that gets harder while the population succeeds, fixed once, and described as the strictness of a criterion (Soros, Cheney and Stanley 2016), never as the edge of chaos (Mitchell, Hraber and Crutchfield 1993). Open: the author has not yet ruled on this. | The origin world |
| Aging (a dearer act after many acts) | No cited theory needs it. It was added in the origin project because readers know it from life. Together with the cost of holding energy it changed the flock's shape (about twice the cells, three times the births) but not its losses. Open: the author has not yet ruled on this. | The origin world, if kept |
| A cost on holding energy | The tax of law 2 already makes living cost. A second tax on wealth has no theoretical need and showed no effect on losses in the origin project. Open: the author has not yet ruled on this. | The origin world, if kept |
| A cap on genes, a cap on wealth | Bounds on the representation and on state. Law 2 prices length instead. | Nowhere |
| Pay by the difference a cell makes to a whole-population score | It is difference evaluation (Agogino and Tumer 2004), which aligns each payoff with the whole by construction and so abolishes the conflict between levels that the measures exist to show. | A separate, labeled module, if it ships ([`design.md`](design.md)) |
| A sense of a mate's standing (its recent signal) | It hands a cell an oracle of its mate's fitness and turns mate choice into a selection step. | Replaced by marks: a value a cell's genes set and others may read |
| A sense of kinship read from the genome | A tag that cannot be faked, read with privileged access. | Replaced by marks, with the warning that tag cooperation is disputed (Riolo, Cohen and Axelrod 2001, abstract, against Roberts and Sherratt 2002, abstract) |
| Items a cell carries and hands to a child, and senses of how rare they are | They belong to a world where cells carry matter, like the pages of the origin project. The general form is not built yet. | The origin world |
| Groups as the default | Groups that split and die are the theory's least-orchestrated route to a second level of selection (Traulsen and Nowak 2006), but they are structure, and with few groups the effect is weak. | An optional law, off by default |
| Prices measured from the host's real costs | The author once held that every price should be measured, not set. No such meter was built in the origin project, and in a library it would hand the host a lever on the economy. | Not built |
| Switching any law by the result of a run | One history, one algorithm. | Nowhere |
