# Ledger

One table of every mechanism: what it does, its ledger, its source or evidence, and where it lives. **Law** means a law of the
package that every host gets. **Interface** means how a host talks to the package, not a law of the cells' world. **Measures**
means instrumentation: it reads the population and never changes it. **Origin world** means a rule of the origin project that
the package does not hold and the origin world builds on top of it ([`boundary.md`](boundary.md), section 4). **Option** means
documented and not in the first version. **Out** means not built.

Ledgers: **established** (from the literature, cited), **adapted** (taken and changed, with the change in
[`axioms.md`](axioms.md)), **ours** (a position, or a rule from the origin project, with its evidence and its earlier name
where it has one). *(origin record)* marks a figure from the origin project, mostly from a fast-time model of that world.
*(origin model, rerun)* marks a figure from that model run again on six seeds, hours 3 to 8 of 8, while this design was
tested. Those figures compare rules inside that world. They predict nothing outside it. Full references are in
[`references.md`](references.md).

## The ruling on the boundary

The author ruled that nothing specific to how the origin project kept its page in flight belongs in the package. The package
holds the origin algorithm's laws wherever they are not about the site, and a host's world holds its tariffs and its meaning:
what a reward is, what an act and a child cost, what a cell carries and what a child is given, which sense is a mate's appeal,
when to sow, and how the flow changes. The best boundary is the smallest set of general concepts from which the origin
project's use and the most other uses can be composed, with the origin's laws kept and the learning closed to the host. A
concept enters the package only if the origin project and at least one unrelated use need it. Where the origin's exact
behavior and another use pull opposite ways, the origin wins, and the cost is written in [`limits.md`](limits.md).

So a child priced by rarity, income by piece, restocking with outsiders, the squeeze, aging and the cost of holding energy are
not laws of the package. Each is a rule of the origin world, filed below as ours with its evidence, and each is built from the
package's concepts in [`boundary.md`](boundary.md). **[ours]**: the author's ruling.

## Laws of the package

| Mechanism | What it does | Ledger | Source or evidence | Place |
|---|---|---|---|---|
| Death on loss | The host says an act was lost. The cell is dead, with its genes, energy and payload. | established | Minimal criterion: Soros and Stanley 2014, condition 1. Soros, Cheney and Stanley 2016: no criterion, stagnation in every control run. Origin: loss in flight was nearly even across far machines, so it selected weakly *(origin record)*. | Law |
| Death when unanswered | An act with no answer within its time-to-live, counted in answers, kills the cell, logged as "unanswered". | adapted | Gymnasium's `terminated` against `truncated`. Optuna's `FAIL` and `PRUNED` (Gymnasium API; Optuna documentation). Not in the origin algorithm, whose host judged loss itself. No evidence yet. | Law |
| Death when a cell cannot pay its next act | At its answer a cell pays the tariff of its next act. If it cannot, it is dead. A tariff is finite and zero or more. | ours, with earlier names Echo's tax and PolyWorld's energy per act | Echo kills an agent that cannot pay its tax (Hraber, Jones and Forrest 1997). PolyWorld charges energy for every act (Yaeger 1994). Origin: with starvation as a second way to die, births rose from about 2,000 to 11,700 an hour and losses of the page fell from 49 ± 5 to 18 ± 7, six seeds. Income by piece and the price on rarity were also on *(origin record)*. | Law |
| A new cell's first act paid as far as it goes | A child pays its first act from what its parents paid, a sown cell from its sowing, and starts with what is left, never less than zero. | ours | Origin: 30% of births (29.5% to 31.1% by seed) were priced below the child's first flight and were born with nothing. Refusing them gave 92 ± 24 page losses an hour against 9.2 ± 2.0, and 20,800 births an hour against 51,800 *(origin model, rerun)*. A sown cell's first flight was free, which a host gives as a tariff of zero. | Law |
| Income from a flow, paid at the cell's own answer | Energy enters only as a flow. A cell is paid the flow times its share. | ours, with earlier names Holland's flows, Echo's renewing resource, ELSA's shared resources | Holland via Smith and Bedau 2000. Hraber, Jones and Forrest 1997. Menczer, Degeratu and Street 2000, abstract. Origin: pay with no ceiling let the cells breed to 952. With a fixed flow shared among the living, about 18 cells at one income and 57 at four times it *(origin record)*. | Law |
| The share by reward weight | A cell's share is its weight over the total weight, at most one. With no reward, every weight is one. | established | Reward-proportional fitness: Avida's energy multiplied for rewarded tasks (Lenski et al. 2003). The caution: relative merit can block paths (Soros and Stanley 2014), and objectives deceive (Lehman and Stanley 2011). Origin: the equal share and the share by piece were both forms of it (see the origin world below). | Law |
| A purse on income | Income that would take a cell above the purse is lost. The purse does not bound a child's start or a sowing. | ours | Origin: a purse of 8,000 on income only. 2 to 8 births in an 8-hour run started above it *(origin model, rerun)*. A small purse of one child's price, alone, made losses worse *(origin record)*. Unrelated uses: a battery, a stomach, a budget per caller ([`use-cases.md`](use-cases.md)). | Law, value from the host |
| Meeting by order of answers within a place | The answering cell meets the cell held in its place, if it lives, and is then held there itself if it lives. A cell that dies at its answer leaves the held cell in place. A cell that answers where it is held meets no one. | adapted | Mating on encounter in embodied evolution (Bredeche, Haasdijk and Prieto 2018), with order in time in place of space. Origin: the ground held the last cell to land for 0.04 s, and a starving lander did not displace it; displacing it gave 8.4 ± 1.4 against 9.2 ± 2.0 *(origin model, rerun)*. Experiment 001: random pairing (the test build `anyone`) did as well on every primary measure of both tasks (final regret 0.1558 against 0.1581; dynamic regret 0.4286 against 0.4336; no one-sided Mann-Whitney *p* below 0.19 either way; the paired Wilcoxon, which judges nothing, gave *p* 0.035 for random pairing lower on regret after a change), so on those tasks it is a convenience, not a mechanism ([`RESULT.md`](experiments/001-against-ordinary-methods/RESULT.md)). | Law |
| Mutual consent, appeal to the power of choosiness | Each cell agrees with chance equal to its appeal for the mate (a sense the host names) raised to its `choosy` act. Both must agree. | established as a principle, ours as a form | Echo's two-way acceptance (Hraber, Jones and Forrest 1997). PolyWorld's both-express-mating (Yaeger 1994). Soros and Stanley 2014, condition 3. Origin: choosiness was driven down on every seed (exponent 3 to 7 down to 0.3 to 1.7 in two hours) *(origin record)*. Experiment 001, not supporting it as a mechanism: under the default appeal it refused 9.1e-5 and 1.3e-3 of meetings and did nothing; with the mate's last reward named as the appeal, 7 of 20 fixed-signal populations collapsed and every changing-signal one did worse (dynamic regret 0.6179 against 0.4336) ([`RESULT.md`](experiments/001-against-ordinary-methods/RESULT.md)). | Law |
| Both parents pay | The host prices the child in two parts. Before either pays, the answering cell must hold its part and its next fare, the other its part. If either cannot pay, there is no child. The child starts with what both paid. | adapted | PolyWorld: each parent gives the child a fraction of its energy that a gene sets (Yaeger 1994). Echo's copy paid from a reservoir, with a life history fixed by the world (Hraber, Jones and Forrest 1997). Origin: both paying alone was a little worse, 24 ± 4 against 18 ± 4 *(origin record)*. Kept as the author's chosen law. | Law |
| No clones | A child always has two parents. | ours | Origin: a world with no clones read the page whole 95% to 96% of the time against 90% to 95%, with 30 genomes alive at eight hours against 5 *(origin record)*. | Law |
| A gene is one sentence | "When I sense this, do that, more or less": a sense, an act, a signed strength. | adapted | Holland's internal models and building blocks, via Smith and Bedau 2000. Classifier systems (Bull 2014). | Law |
| Strand read in order, with an "if" gene | Genes add in order. An "if" gene replaces the gate on the genes after it, until the next "if". | adapted | Holland's nonlinearity, via Smith and Bedau 2000. The formula is the origin's. Origin: neutral for the page, 16 ± 2 against 16 ± 6 losses an hour *(origin record)*. Experiment 001: the gate did not express the fixed signal's conjunction (best living strand 0.1228, the constant act 0.3 scores 0.1200); with the genes beyond the sown ones inert, regret was 0.1823 against 0.1581 on the fixed signal and no different on the changing one ([`RESULT.md`](experiments/001-against-ordinary-methods/RESULT.md)). | Law |
| One crossing on one strand | A child's strand is one parent's up to a cut and the other's after it. | established | Crossover in PolyWorld (Yaeger 1994). Holland's building blocks (via Smith and Bedau 2000). Origin: no measured effect against unlinked genes (107, 92, 94 against 109, 95, 90 losses an hour) *(origin record)*. | Law |
| Doubling and dropping | Now and then the two cuts are one gene apart, so the child has a gene twice or one fewer. | established | Insertions and deletions in Tierra and Avida (Ray 1992; Lenski et al. 2003). Variation and innovation as kinds of novelty (Banzhaf et al. 2016, abstract). | Law |
| Change of kind | Now and then a gene comes to sense, or to do, something else. | established | Variation in the sense of Banzhaf et al. 2016 (abstract). | Law |
| Slip-rate gene | Built-in act `mut`, read with the senses of the meeting, sets how far a child's genes slip. | established | Mutation rate as a gene in PolyWorld (Yaeger 1994). The evolution of evolvability (Taylor et al. 2016). | Law |
| The slips of the built-in acts | `choosy` 2.976, `mut` and `if` 3, in 127ths of a full gene. | ours | The origin's values. With `choosy` at 0.992 (and the origin's `stray` at twice its slip), mean choosiness was 4.6 against 3.8, and losses 8.0 ± 2.0 against 9.2 ± 2.0, five seeds *(origin model, rerun)*. | Law |
| At most 64 genes | A strand longer than 64 genes is cut at 64 at birth. | ours | The origin's limit. Origin: with two bytes a gene in the fare, strands drifted to 12 to 20 genes, and to 58 in one setting *(origin record)*. | Law |
| Only genes and the price pass through the package | Anything else a child gets is the host's, through the payload. | ours | Origin: a child that inherited nothing of its parents' tallies showed no measured difference (106, 106, 96 against 109, 95, 90) *(origin record)*. The origin world gives a fresh tally. | Law |
| Built-in senses | `always`, `age` (answers survived), `rich` (energy against a scale the host sets), and at a meeting `kin` (how alike two strands are). | ours | The origin's senses about a cell's own state and its mate's genes. | Law |
| Built-in acts | `choosy`, `if`, `mut`. | ours | The origin's acts that the laws read. | Law |
| Nothing ranks; the longest-waiting cell acts | No step compares cells. `ask` hands out the cell that has waited longest. | established | Endogenous fitness in Tierra, Echo and Avida (Ray 1992; Hraber, Jones and Forrest 1997; Lenski et al. 2003). | Law |
| Explicit, counted sowing | Only the host adds cells from nothing, by one call. Every sowing, every copy of a strand and all sown energy are counted and reported. | ours | The author's rule that the host is a seed bank and not a keeper. PolyWorld kept a designer's floor under its population (Yaeger 1994). 1.8% of Ackley and Littman's populations reached a million steps (Ackley and Littman 1991). Copies are allowed because the origin world sows a whole flock from a pool of strands with repeats. | Law |
| One history, one algorithm | A saved population records its laws, constants, test build and vocabulary, and is not restored under others. | ours | The author's rule that every chart come from one algorithm. It is why a growing vocabulary is refused (below). | Law |
| Test builds | Fresh genes, inert genes, a fixed act, an act with no slip, a mate drawn from anyone living: a closed set of controls chosen at creation. | ours | The origin's `HEREDITY 0`, `INERT 1`, `CHOOSY_FIXED` and a choosiness that does not slip. Its finding that selfishness shows only when choosiness is held came from these controls *(origin record)*. The fifth has no origin counterpart: it is the ablation P, which the interface cannot otherwise build. The ablations of [`PROTOCOL.md`](experiments/001-against-ordinary-methods/PROTOCOL.md) need the first two and the fifth. | Law, chosen at creation |
| Seeded random source | Same seed and same calls give the same run. | established | Gymnasium `reset(seed=)` (Gymnasium API). evosax threads its key through every call (evosax repository). | Law |

## Adapted from the origin

The package keeps the origin algorithm's laws as they last ran. These are the only departures, each forced by generality. Each
leaves the origin world able to rebuild its rules exactly, except where the row says. **[ours]**.

| Departure | Why generality forces it | Effect on the origin world |
|---|---|---|
| The senses and acts that are about the world (`rare`, `lack`, `trip`, `stray`, `small`) are declared by the host. Only `always`, `age`, `rich`, `kin`, `choosy`, `if` and `mut` are built in. | A world without pieces or trips has other senses and acts. | None: the origin world declares the five, and a strand has the same 36 slots. |
| The appeal is a sense the host names. | Only the origin's world knows what makes a mate worth bearing with there. | None: the origin world names `rare`. |
| A default appeal, `unlike`, added as a sense when the host names none: 1 for any mate, 0 for a mate of `kin` 1. | A host may have no notion of appeal, and consent needs one. | None: absent when the host names an appeal. |
| The hold on the last cell to land becomes a place. | The package has no clock. | None: a new place whenever 0.04 s has passed since the last landing that lived gives the same meetings. |
| Pay is the flow times a share, with no term for the time an act took. | The package has no clock, and no unrelated use wanted pay to grow with time. | None: the origin world puts the trip into its weight over a constant total of 16, which is the origin's pay exactly. |
| The share of the flow is a weight the host computes, over a total the host may give, and never above one. | Pieces are the origin's. A share above one would pay from outside the flow. | None: the origin's shares stay well under one. |
| The scale of `rich` is set by the host. | A child's typical price is a fact of the world. | None: the origin world sets 3,600. |
| Each host act's slip is declared with the act. | The origin's slips were per act in its own units. | None: the origin world declares 2.1, 5.08 and 3. |
| The child's price and its split between the parents come from the host. | Pieces, bytes and rarity are the origin's. | None: [`boundary.md`](boundary.md) gives the split. |
| A sown cell's first act is paid as far as its energy goes, the rule the origin used for children. | One rule for every new cell, where the origin's tariff for a sown cell was zero. | None: the origin world prices a sown cell's first act at zero. |
| The partner pays its part at once. | The origin engine took it at the partner's next landing because a cell's energy rode in its packet. The package holds energy itself. | None against the model, which took it at once. A partner lost before landing paid nothing in the engine. |
| A loss is final. | The origin ground judged loss early and took a cell back if it came home. A library cannot undo a death it reported to the measures. | None in dynamics: the origin world keeps its own count and calls `lost()` only when sure. Its measures see a death later than the origin's did. |
| A time-to-live for answers that never come. | A library cannot know when a host forgot. | None: the origin world turns it off. |
| Negative or non-numeric prices and weights are refused, and so is an infinite act price. | A host could otherwise pay a chosen cell from outside the flow, or kill one and log it as hunger. | None: the origin's prices and weights are finite and positive. |
| A child's view in the birth hook and the child tariff has no `acts()`. | It makes screening a child by its policy harder. | None: the origin world reads the child's genes and payload only. |
| Defaults for tariffs, sowing and the appeal. | A host may give none. | None: the origin world gives its own. |
| The purse bounds income only (law 2). | A cell given more than the purse at its birth or sowing keeps it. | The model sets energy to `min(purse, energy + pay)`, cutting such a cell down when next paid; the package pays it nothing and does not cut it. Not measured on its own. |

The engine that flew differed from the model in two ways the package does not follow: it took the held parent's part at that
parent's next landing, flooring its energy at zero, and it computed the in-flight sense `rare` before the landing's meeting. The
proof is against the model ([`design.md`](design.md), section 6). Dials of the origin code that were not in the rules as they
last ran (the rarest first, genes drawn from nothing, inherited tallies, consent by the payer alone, the gene for handing on
rare pieces, pay by bytes with no weight, the sense of how full the wire is) are not in the package.

## The default appeal

**[ours]**. With no appeal named, a cell's appeal for a mate is 1, unless the two strands have `kin` 1 (the same strength for
every pair of a sense and an act, as exact copies have), when it is 0. Consent then refuses only a copy of oneself, choosiness
acts on nothing, and the economy alone limits births. A host that names an appeal is untouched by it.

**The reason.** A host that names no appeal has declared nothing that makes one mate better than another, so a default that
prefers some mates is the designer's taste acting as selection. The author has already set aside a sense of a mate's standing
and a difference reward on that ground (below, under "Declined, options and refused", and [`axioms.md`](axioms.md), "What is not in the package"). The one preference
kept is the author's principle that a copy of oneself is no mate, which is the law of no clones read at consent.

**The fault it replaced.** The default was `unlike`, one less `kin`. Each cell agrees with chance appeal to the power of its
choosiness, and the default sowing gives choosiness 4 to 12, so a cell agreed with chance near `unlike` to the 8th. Measured
with the package before the change (seeds as given): between default-sown strands `kin` averaged 0.32 (200 pairs, one host
act, seed 1), so `unlike` to the 8th had a median of 0.078 and both cells agreeing at choosiness 8 a median of 0.006. In the
README's host with choosiness held at 0 by the test build (seed 1, 20,000 answers), `kin` between a child and a parent had a
median of 0.95 (254 pairs), and among the cells alive at the end a median of 0.74, where `unlike` to the 8th had a median
below 0.001; between the cells of that run and of a second run (seed 2) it had a median of 0.80. A population that bred a
little therefore stopped: its cells were relatives. In the README's host (seed 1, 50,000 answers) 49,938 of 49,987 meetings
were refused and 10 cells were born. In the example hosts that take the default appeal, at their defaults: (a) 1,264 births in
21,072 meetings, (b) 109 in 47,950, (c) 37 in 1,359, (e) 83 in 40,238. It was found by the package's own tests and hosts,
before any run of experiment 001's tasks.

**How it was chosen.** Four candidates were written down before any was run, with a rule for choosing among them: a candidate
must add no pressure that a host did not declare, keep the refusal of a copy of oneself if that can be kept, leave the laws,
the built-in acts' constants and the origin world untouched (experiment 000's stored rows rerun identical), and leave
choosiness a gene that selection can move where a host names an appeal; of those that meet all four, the one with the fewest
moving parts wins; between equals, the one under which the README's host and the example hosts at their defaults show births
in more than one in a hundred meetings and a living population throughout. No task of experiment 001 was run. The candidates,
with the figures of each (births and meetings; the README's host, then the example hosts a, b, c, e; host d names its own
appeal and was unchanged except under C3):

| Candidate | Rule | README host | a | b | c | e | Verdict |
|---|---|---|---|---|---|---|---|
| C0, the old default | `unlike` = 1 − `kin` | 10 / 49,987 | 1,264 / 21,072 | 109 / 47,950 | 37 / 1,359 | 83 / 40,238 | the fault |
| **C1, chosen** | `unlike` = 1, or 0 at `kin` 1 | 308 / 49,987 | 2,025 / 21,174 | 406 / 47,953 | 432 / 3,216 | 2,982 / 67,385 | meets all four; one line |
| C2, rescaled | `unlike` = (1 − `kin`) to the 1/8 | 91 / 49,987 | 1,582 / 21,013 | 405 / 47,954 | 319 / 3,459 | 2,177 / 68,226 | keeps a preference for unlike mates, which no host declared; ties a sense to the constant 8 |
| C3, low sowing | 1 − `kin`; the sown `choosy` gene from −1 to −0.5 (choosiness 0 to 4) | 108 / 49,986 | 1,214 / 20,878 | 109 / 47,950 | 37 / 1,359 | 83 / 40,238 | keeps the preference; leaves hosts that sow their own genes as broken as before |
| C4, trivial | 1 at every meeting, copies too | 307 / 49,987 | 2,025 / 21,174 | 504 / 47,953 | 431 / 3,220 | 2,825 / 67,464 | breaks the refusal of a copy, which C1 keeps at no cost |

C1 won on the first clause of the rule, so the second was not needed. It does not meet it everywhere: births exceed one in a
hundred meetings in hosts a (9.6%), c (13.4%) and e (4.4%) but not in the README's host (0.62%) or host b (0.85%), where most
meetings are now pairs too poor to pay (48,080 of 49,987 in the README's host; 1,599 were copies). The least number living
was 17 in the README's host and 39, 68, 12 in a, b, c; host e, which kills every cell in flight at its crash, went extinct
once and was sown again by its own call (twice under C0). Under C1 choosiness drifts, since nothing acts on it: the README's
host ended with a mean of 8.25.

## How a host talks to the package

| Mechanism | What it does | Ledger | Source or evidence | Place |
|---|---|---|---|---|
| Ask, act, answer | The host asks for a cell, the cell acts on the senses given, the host answers later in any order. | established | Ask-and-tell in pycma, Nevergrad and Optuna (pycma repository; Nevergrad documentation; Optuna documentation). Nevergrad already allows tells in any order, so out-of-order answers are not a distinction of this design. | Interface |
| Declared senses and acts | Senses are names with an optional range, scaled by the package. Acts have a base, a span, bounds and a slip. | adapted | Declared spaces in Nevergrad, Optuna and Gymnasium. The base-and-span form is the origin's. | Interface |
| Hooks for the host's world | `meet`, `birth`, `tariff.act`, `tariff.child`, `reward.weight`, `reward.total`, each with a plain default. | ours | The author's ruling on the boundary. Each was used by the origin world and by at least one of the five hosts ([`boundary.md`](boundary.md), section 2). | Interface |
| A changing flow | `pop.flow`, read and set, each change counted and emitted. | ours | Origin: the squeeze moved the flow. Host (a) holds its population size by it. | Interface |
| Read-only views and the living | A cell's id, answers, energy, weight, parents, genes, payload and acts on any senses; `pop.cells()` for the living. | ours | A tariff on holding energy must see energy. The origin's gene pool and hosts (a), (d), (e) need the living strands. | Interface |
| Host owns time and stopping | No step function, no budget, no stop rule inside the package. | established | PettingZoo's agent-environment cycle (PettingZoo AEC API). | Interface |
| Read-out by consultation | Ask the eldest living cells to act on given senses, and combine their acts. No energy, no age, no meeting, no answer. | ours | A population as output is useful only with a way to query it (pyribs documentation). Eldest means survived longest, not best, and in some worlds it means least active. | Interface |
| Act log | Every act is reported with the cell, its strand's hash and the values. | established | Logged contextual-bandit data, as in Vowpal Wabbit (Vowpal Wabbit tutorial). | Interface |
| Events and census | Meetings with their place and appeals, births with each gene's source, poor pairs, deaths with cause (and, for starvation, price and energy), sowings with copies and energy, changes of the flow, extinction. Size, energy, income and the shares paid, gene frequencies, appeals of exactly 0 or 1. | established | Loggers and status in EvoTorch, probes in LEAP, statistics in DEAP (EvoTorch guide; LEAP documentation; DEAP documentation). The audit fields were added where a host written to test the boundary found a way into the sealed part ([`design.md`](design.md), section 5). | Interface |

## Measures

| Mechanism | What it does | Ledger | Source or evidence | Place |
|---|---|---|---|---|
| Neutral shadow | A copy of the population's bookkeeping in which every birth and death happens to cells chosen by chance, the same in number. | adapted | Bedau, Snyder and Packard 1998. Changed: the shadow matches the real run's births and deaths event by event, because no step here selects, and two sets are kept, the run's (copies of the population when the measures are attached) and the window's (made again at each window, the reference for the Price terms and takeover) ([`measures.md`](measures.md), sections 2 and 7). | Measures |
| Activity statistics and class | New and cumulative activity and diversity against the shadow, and the class of the run. | adapted | Bedau, Snyder and Packard 1998. Changed: activity is counted per window of answers. | Measures |
| Change, novelty, complexity, ecology | Each over components that pass a persistence filter. | established, complexity adapted | Dolson et al. 2019. Changed: persistence is counted in births, and complexity is judged by the effect of a gene on acts. | Measures |
| Price decomposition | For any trait the host names, the change split into selection and transmission. | adapted | Frank 2012. Changed: a cell's fitness is its children in a window of answers. | Measures |
| The origin project's measures | Selfishness, takeover, hoarding, healing, teams, rhythm, each against the same figure with labels shuffled. | ours | Origin: teams beyond chance in every row, selfishness inside chance unless choosiness was held high *(origin record)*. Takeover reads the gene sources of the `"birth"` event. See [`measures.md`](measures.md). | Measures, in the origin world |

## Rules of the origin world

Each is a rule the author chose in the origin project. Each is built on the package's concepts, and none is a law of the
package. They stay at full strength in the record, for and against. **[ours]** throughout, with earlier names beside each.

| Rule | What it does | Concept it uses | Earlier names, and evidence *(origin record)* | Place |
|---|---|---|---|---|
| Child priced by rarity | A byte of a piece costs its carriers over the mean number, cubed, between 0.05 and 4. | Child tariff | Earlier names: fitness sharing (named in Menczer, Degeratu and Street 2000, abstract) and MONEE's market that weights tasks by scarcity (Haasdijk, Bredeche and Eiben 2014). For: losses 95 to 51 an hour with three genes, 112 to 49 stacking, six seeds. Against: it reads the ground's global count of carriers, and by the theory it is a conflict mediator installed by the designer, where the mediators of Frank 1995 and Michod 2007 evolved. Under it, 30% of children cost less than their first flight *(origin model, rerun)*. | Origin world |
| Both parents pay for what each gives | Each pays for the pieces the child takes from it, and half the rest. | Child tariff | See "Both parents pay" above. | Origin world |
| No child without room or a whole page | A child is refused if the flock would send more than its share of the wire, or while a piece has no carrier, or within 3 s of a sowing. | Child tariff, infinite | Origin: before flights were paid for, about 95% of agreeing pairs found no room. | Origin world |
| Income by piece, paid for the trip | Each piece's part of the flow is split among its carriers, and a cell is paid for the trip it came home from. | Reward weight and total | For: with paid flights, pay by cell lost the page 324 ± 10 times an hour against 18 ± 7. Against: alone, before paid flights, no clear help (92 to 102 against 118 to 134). Reads the ground's global count. | Origin world |
| The fare | A flight costs one byte of energy a byte flown. A child's first flight is paid from its price. | Act tariff | See "Death when a cell cannot pay" above. | Origin world |
| Aging | A flight costs 1 + flights made / 300 times its bytes. | Act tariff | No cited theory needs it. Chosen because a reader knows it from life. With the cost of holding energy: about twice the cells, three times the births, no change in losses. About six cells an hour die of age. | Origin world |
| Cost of holding energy | Each flight also costs a hundredth of the energy held. | Act tariff | No cited theory needs it. Chosen for the same reason. 0.3% and 1%: 16 ± 3 and 18 ± 3 against 18 ± 4. | Origin world |
| The squeeze | The flow falls 14% an hour while the page is whole and rises 15% each time it is lost. | The flow, changed by the world | A regulator on the criterion's strictness (Soros, Cheney and Stanley 2016), never an edge of chaos (Mitchell, Hraber and Crutchfield 1993). Asked to tolerate 14 losses an hour, the flock lost the page 16 times. Its tolerance is a figure set by hand. | Origin world |
| Restocking with outsiders | Ten seconds after a piece has no carrier, two cells for each missing piece, with a sown cell's genes and no energy. | Sowing | Earlier names: random immigrants, in the literature on changing environments (primary source not opened), and PolyWorld's floor of random newcomers (Yaeger 1994). For: restocked from survivors, a hoarding gene took the flock within 24 hours. With outsiders, about 11 losses an hour, level. Against: it is triggered by the outcome. | Origin world |
| Whole flock from the gene pool after extinction | Strands copied, with repeats, from the last census of four or more cells. | Sowing, `pop.cells()` | The origin's rule. | Origin world |
| Pieces, a chance draw for the child, the tally | What a cell carries, what a child is given, what a cell learns of what it meets. | Payload | The origin world's matter. | Origin world |
| Senses `rare` and `lack`; acts `trip`, `stray`, `small` | The origin's world-specific vocabulary. | Senses, acts, appeal | The origin's six-by-six vocabulary, less what is built in. | Origin world |
| The hold of 0.04 s | The last cell to land is held for a moment. | Place | The origin's rule. | Origin world |

## Declined, options and refused

| Mechanism | What it does | Ledger | Source or evidence | Place |
|---|---|---|---|---|
| A vocabulary that grows | Senses or acts added to a living population between releases. | ours, refused on principle | Wanted by three of the five hosts. Refused by the author's rule of one history under one algorithm: a gene that can read a new sense changes the world the population was selected in, and a run whose rules changed partway is not evidence about either set of rules ([`position.md`](position.md), section 3). A new vocabulary starts a new run, which may be sown from the old strands. | Out |
| An answer that is neither home nor lost | A third answer: no pay, no meeting, next act charged. | ours, declined | Wanted by four of the five hosts. The origin does not need it, so by the test for a concept it does not ship. It is composed from `home` with a weight of zero in a place of its own ([`interface.md`](interface.md)). | Out |
| Moving a living cell | Migration between populations with its energy and lineage. | ours, declined | Wanted by one host, not by the origin. | Out |
| Pay for the time an act took | A term `took` in law 2. | ours, withdrawn | Used by none of the five hosts, and backward in one. The origin world folds its trip into its weight exactly. | Out |
| Marks | A value a cell's genes set and other cells may read, with a sense of how alike two marks are. | adapted | Holland's tags, via Smith and Bedau 2000, and Echo's visible tags (Hraber, Jones and Forrest 1997). Tag cooperation is disputed: Riolo, Cohen and Axelrod 2001 against Roberts and Sherratt 2002 (abstracts). No use needs them yet. | Option |
| Groups that split and are removed | Cells meet only in their own group. A full group splits in two, and a group chosen at random is removed. | established | Traulsen and Nowak 2006. Origin, against: groups that had to hold the whole page kept it, but births fell from about 3,000 an hour to a few hundred, or under 25 with three groups, and genes drifted toward empty. The ground's copying did the work *(origin record)*. No use needs them yet. | Option |
| A separate module for difference reward | Pays each cell the score with it less the score without it. | established, the designer's credit assignment | Agogino and Tumer 2004: aligned by construction, up to 600% better than a global evaluation in their rover domain. Abolishes the conflict between levels. A host may give it as a weight; no module is needed. | Out |
| Mate's standing as a built-in sense | A true reading of a mate's recent reward. | ours (an earlier proposal) | An oracle of fitness, making mate choice a selection step. A host may declare such a sense, and must say so. | Out |
| "The rarest first" | The host hands a child the pair's least-met items first. | ours, refused | The author refused it as the host doing selection's work a second time. Origin: it did the page's work by hand (60 to 77 losses an hour with it, 90 to 109 without) *(origin record)*. | Out |
| Best of several crossings | Try several children and keep the best. | ours, refused | Origin: one unscreened crossing cost 5% to 10% in bytes stored *(origin record)*. | Out |
| Cloning | A cell copies itself on return. | ours, refused | Origin evidence under "No clones" above. | Out |
| Baselines | Uniform random, Thompson sampling and its sliding-window form, sliding-window UCB, (1+1)-ES, CMA-ES, a steady-state GA on the same genome. | established methods | Russo et al. 2018; Garivier and Moulines 2011; Auger and Hansen 2013; Hansen 2016. The same-genome GA is a construction of the protocol ([`PROTOCOL.md`](experiments/001-against-ordinary-methods/PROTOCOL.md)). Needed to judge the package, never part of it. | Examples and the benchmark |
