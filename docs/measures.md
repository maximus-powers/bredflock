# Measures: how emergence is measured here and not asserted

A population that lives, breeds and dies always does something that looks like behavior. Most of it is chance: drift,
hitchhiking, the shape of the world. A claim that a behavior emerged is worth making only when the behavior is set against a
reference that has everything but the thing claimed. For each measure below: how it is computed, and what it can and cannot
show.

**Conventions.** Ledger tags as in [`docs/README.md`](README.md): **[established]**, **[adapted]**, **[ours]**. Numbers marked
*(record, §n)* are taken from the origin project's record (see [`origin.md`](origin.md)) and cannot yet be reproduced here.

## 1. Rules for every measure

1. **Every figure has a reference run beside it.** A measure is reported as a pair: its value in the run and its value under a
   reference that removes the cause being claimed. A figure with no reference is not reported as evidence. **[ours]**, after
   the neutral-model practice of Bedau, Snyder and Packard (1998) **[established]**.
2. **The reference sees the same world.** The reference run receives the same stream of contexts, rewards, delays and losses
   (common random numbers), so that the difference is the population's and not the world's. **[adapted]**
3. **Windows are counted in arrivals, not in time or generations.** The package has no clock and no generations. A window is a
   fixed number of answers, home or lost. **[ours]**
4. **Several seeds, and the spread.** Report the median and the interquartile range over seeds, never one run. **[ours]**
5. **No word in place of a number.** "Edge of chaos", "open-ended", "emergent intelligence" and the like are not reported as
   findings. When the evolutionary form of the edge-of-chaos claim was tested again, the original interpretation did not hold
   (Mitchell, Hraber, Crutchfield 1993), and a single instance of a hallmark falls short of open-endedness (Taylor et al.
   2016). Report the class and the metrics. **[established]**

## 2. The references a measure is set against

Three references are used. They remove different things, and they are not interchangeable.

| Reference | What it removes | How it is made | Ledger |
|---|---|---|---|
| **Shuffled labels** | the link between a cell and its figure | recompute the measure with the cells' labels permuted at random, many times. The band of the permuted values is chance | [ours] as applied in the origin project; a permutation test in general |
| **Partial shadows** (`HEREDITY 0`, `INERT 1`) | heredity, or the effect of genes beyond the sown ones | `HEREDITY 0`: a child's genes are drawn fresh, as a sown cell's are. `INERT 1`: genes beyond the sown ones are carried, inherited and lost as usual and do nothing. In the package these are the test builds "fresh genes" and "inert genes" ([`axioms.md`](axioms.md)). | [ours], partial forms of the neutral shadow |
| **Neutral shadow** | selection itself | a second population run beside the real one in which the outcome of every selection event is replaced by chance | [established] Bedau and Packard's shadow, as described by Bedau, Snyder, Packard 1998, and [adapted] as below |

**The neutral shadow, adapted to a population with endogenous death.** In the classic form, every selection event is replaced
by a random one. Here no step selects. Death and birth follow from energy, consent and loss. So the shadow copies the *numbers*
and randomizes the *identities*:

1. The shadow starts as an exact copy of the sown population.
2. In each window, the real run reports how many cells died and how many children were born.
3. In the shadow, that many living cells die, drawn uniformly. That many children are born, each of two parents drawn uniformly
   from the living, by the same crossover and slips as the real run.
4. Shadow cells act on the same contexts, but their acts do not reach the world, and the shadow's energy decides nothing.

The shadow keeps drift, inheritance and mutation, and removes every way in which a cell's genes change its chance to live or
breed. It is what chance alone does to a population of this size and turnover. **[adapted]**: the matching of death and birth
counts per window is ours, made necessary because nothing here is a selection step.

As built (section 7), the counts are matched event by event, so a shadow is the size of the real population after every
answer, and two sets of shadows are kept: the run's, copies of the population when the measures are attached that live
beside it to the end, and the window's, made again as copies of the population at each window. A term computed within a
window (the Price terms, takeover) is set against the window's shadows, since it scales with the spread of the trait at the
window's opening and the run's shadows have drifted to other spreads. **[ours]**

**What the partial shadows show, and what they do not.** `HEREDITY 0` asks whether inheritance helps the task. In the origin
world it did not: with children drawn fresh, the page was lost 86 to 128 times in six hours against 172 to 204 with inheritance
*(record, §21.3)*. `INERT 1` asks whether a change in the genes is selected or drifted: with the extra genes inert, the flock
kept its old shape and loss rate, so the small-children strategy that appeared with live genes was selected *(record, §21.4b)*.
Neither removes selection. The population under `HEREDITY 0` is still selected each generation, only without memory. The full
shadow is the reference for every claim about adaptation.

## 3. The origin project's measures

The origin project measured eight behaviors, each against shuffled labels *(record, §21.2)*. Several are tied to that world's
pieces and bandwidth. For each, the table gives the original definition, the general form this package can compute for any
host, and the ledger.

| Measure | Original definition (origin world) | General form | Ledger |
|---|---|---|---|
| **Selfishness** (`aligned`) | over the cells that died in the last hour, the rank correlation between the children a cell bore and what the page would have lost without it (the sum over its pieces of one over their copies, averaged over its life) | the Price selection term for a host-named contribution `z` (section 4.3). The rank correlation is kept as a robust check. | [ours], the general form [established] |
| **Takeover** | the largest share of the flock whose copy of a gene descends from one cell of an hour before | the same, over a window of arrivals, read from the gene sources that each `"birth"` event reports | [ours] |
| **Hoarding** | copies of the commonest and of the rarest piece | for a host that gives cells tokens to carry: the same. Without tokens: the spread of energy among the living (largest share held by the richest tenth). | [ours] |
| **Healing** | how long a piece that fell to half its mean count takes to come back | arrivals until a measure that a perturbation pushed down recovers 90% of its value before | [ours] |
| **Migration** | the trip the cells prefer against the trip they fly | the act a cell's genes ask for against the act the world lets it take, where the host can refuse an act | [ours], meaningful only where the world constrains acts |
| **Choosiness** | the mean and spread of the choosiness gene | the same: choosiness is a built-in act | [ours] |
| **Teams** | pieces riding together more often than chance, in bits | genes (sense, act, sign) occurring together on strands more often than chance, in bits | [ours] |
| **Rhythm** | how evenly landings are spread | not general: it depends on the host's timing. Kept for hosts that have time. | [ours] |

**What the origin measures showed, and why they are not enough.** Teams were beyond chance in every model run (9.4 bits against
a chance band of 3.7 to 4.7), but the record traces them to a rule, not to evolution: a child took the pair's rarest pieces
together *(record, §21.3)*. Takeover read 0 because each restocking was reported as sown, which cut every line of descent. Both
cases show the weakness of shuffled labels as a reference: they tell whether a pattern is random, not whether *selection*
made it. A rule of the world can make a pattern beyond chance with no evolution at all. That is why every adaptive claim also
needs the neutral shadow.

## 4. The measures the literature supplies

### 4.1 The persistence filter

A component (a gene, or a clause: an "if" with the genes it governs) counts only if a lineage that carries it still has
descendants `t` births later. Components that appear and vanish are mutational noise and are not counted.

- **Source.** Dolson, Vostinar, Wiser and Ofria (2019), the MODES toolbox **[established]**.
- **Adapted.** MODES counts `t` in generations. This population has none, so `t` is counted in births in the lineage. A gene's
  identity is its (sense, act, sign) triple, and its strength is ignored. A clause's identity is the "if" with the triples it
  gates. **[adapted]**
- **Can show:** which components are kept by the population, as against produced and lost.
- **Cannot show:** why they are kept. A persistent component may ride with another that pays (hitchhiking). Pair it with the
  shadow.

### 4.2 The MODES metrics

Computed over persistent components only, at each window, in the real run and in the shadow:

| Metric | Definition (Dolson et al. 2019) | Here | Ledger |
|---|---|---|---|
| **Change** | persistent components not present at the previous time point | the same, per window | [established] |
| **Novelty** | persistent components never seen before in the run | the same | [established] |
| **Complexity** | the largest count of informative sites in any persistent component | the largest number of genes in a persistent strand whose knockout changes the cell's acts by more than a set tolerance on a fixed probe set of senses | [adapted]: MODES judges a site informative by its effect on fitness. There is no fitness here, so the effect is on acts. |
| **Ecology** | the Shannon entropy of persistent types | the entropy of persistent strands (or clauses) | [established] |

- **Can show:** the hallmarks the York report lists: ongoing adaptive novelty, and growth in the complexity of individuals
  (Taylor et al. 2016) **[established]**.
- **Cannot show:** open-endedness. It is not possible in finite time to establish that a measure is truly unbounded (Taylor et
  al. 2016). MODES has no measure of a system's potential for transitions in individuality, and its authors say they would
  welcome one (Dolson et al. 2019).
- **Limit specific to this genome.** The vocabulary is fixed by the host: senses times acts, gated by "if"s. Complexity measured
  as informative genes can grow only inside that space. In the terms of Banzhaf and colleagues (2016, abstract only), the cells
  can produce variation and some innovation (new combinations through duplication and change of kind), but not emergence of a
  new level of the model. A complexity curve that rises and levels off is the expected shape here and is not a failure of
  measurement.

### 4.3 The Price decomposition of a named trait

For any trait `z` the host names (on the origin world: how much of what the whole lacks a cell carries), over a window:

    w̄ Δz̄ = Cov(w, z) + E(w Δz)

`w` is a cell's number of children in the window, `z` its trait value, and `Δz` the difference between its children's mean
trait and its own. The first term is the change in mean `z` due to selection. The second is the change due to transmission
(mutation, crossover and drift in what children inherit).

- **Source.** Frank (2012), an account of the Price equation in this form **[established]**. With groups (see 4.5), the
  equation can be expanded recursively over nested levels, which separates selection between groups from selection within
  them. Frank credits the recursive expansion to Price (1972), which was not opened here **[established]**.
- **Adapted.** `w` is counted in a window of arrivals, not per generation. A cell alive when the window opens counts one for
  itself if it survives and one half for each child, so that the masses of the living sum exactly and the equation holds with
  generations overlapping inside the window (section 7). **[adapted]**
- **The conflict between levels, measured.** If the host names a `z` that serves the whole, then `Cov(w, z) < 0` in the real
  run and not in the shadow is selection *against* the whole's interest. That is the origin finding stated as a number with a
  reference. It is the measurement behind the main candidate contribution in [`novelty.md`](novelty.md). **[ours]** as an
  application.
- **Relation to the origin's selfishness measure.** `aligned` is a rank correlation of `w` and `z` over dead cells. It has the
  sign of the selection term, without its units and without the transmission term. Report both.
- **Can show:** the direction and size of selection on `z`, and whether transmission works with it or against it.
- **Cannot show:** cause. `Cov(w, z)` includes selection on any trait correlated with `z`. A trait can rise by hitchhiking with
  a trait that pays. Read it with the shadow and, where possible, with a knockout of the genes that set `z`.

### 4.4 The evolutionary activity class

Each component accumulates activity while it is present. Components whose activity exceeds what the neutral shadow accumulates
are counted as adaptive. From diversity `D`, new adaptive activity `A_new` and mean cumulative activity `A_cum`, a run is placed
in one of three classes of long-term dynamics: none, bounded, unbounded.

- **Source.** Bedau, Snyder and Packard (1998), who found Echo bounded against its neutral shadow **[established]**. The original
  method is Bedau and Packard (1992), which was not opened here and is cited through the 1998 paper. Dolson et al. (2019) merge
  the activity classes of the earlier literature into one table **[established]**.
- **Adapted.** Components are the persistent genes and clauses of 4.1. Activity is counted per window of arrivals. **[adapted]**
- **Can show:** whether adaptive activity keeps arriving or stops within the horizon of a run. Echo, built on axioms close to
  these, was bounded. That is the standing caution that rich axioms do not guarantee rich dynamics (Smith and Bedau 2000)
  **[established]**.
- **Cannot show:** unbounded activity in principle. A finite run that looks unbounded may level off later.

### 4.5 Groups, when a host gives places

A host whose cells answer in the same place through their lives, and whose children answer where their parents did, makes
groups of cells that meet only among themselves. The Price decomposition then gains its between-group term, taken over places.
A place that changes from answer to answer, such as the origin world's window in time, makes no groups. Groups that split when full and are removed at random, the form the theory recommends,
are a documented option and not in the first version ([`boundary.md`](boundary.md), section 3). With them, the between-group
term is the theory's own. Group selection then arises from individual births and deaths and population
structure, with no group fitness computed (Traulsen and Nowak 2006) **[established]**. A between-group term that is positive
for `z` while the within-group term is negative is the signature of conflict between levels. With few groups that term is
weak: cooperation is favored only if the benefit-to-cost ratio exceeds 1 + n/m, with `n` the largest group size and `m` the
number of groups (Traulsen and Nowak 2006, under weak selection and rare splitting). The origin project's one model with groups
found the host's copying, not the groups' own births, doing the work (see [`origin.md`](origin.md), finding 13).

## 5. What a run reports

For every population run, per window and at the end:

1. Population size, births, deaths by loss and by starvation, and counted sowings.
2. The origin measures of section 3 that apply to the host, each with its band under shuffled labels.
3. The MODES change, novelty, complexity and ecology, in the run and in the neutral shadow.
4. The activity class, against the shadow.
5. The Price decomposition of each trait the host names, in the run and in the shadow.
6. Choosiness and strand length over time, since these were where selection showed first in the origin world.

## 6. Summary

| Measure | Ledger | Source | Can show | Cannot show |
|---|---|---|---|---|
| Shuffled labels | [ours] | origin record | a pattern is not random | that selection made it |
| `HEREDITY 0`, `INERT 1` (test builds) | [ours] | origin record | whether heredity helps, and whether a gene change is selected | selection as such |
| Neutral shadow | [established], [adapted] | Bedau, Snyder, Packard 1998 | what chance alone does at this size and turnover | which trait was selected |
| Persistence filter | [established], [adapted] | Dolson et al. 2019 | what is kept, as against produced | why it is kept |
| Change, novelty, complexity, ecology | [established], [adapted] | Dolson et al. 2019 | the hallmarks of ongoing novelty and growth | open-endedness |
| Price decomposition | [established], [adapted] | Frank 2012 | selection for or against a named trait, and transmission | cause, apart from correlated traits |
| Activity class | [established], [adapted] | Bedau, Snyder, Packard 1998 | bounded or ongoing adaptive activity within a run | unboundedness in principle |
| Between-group term | [established] | Traulsen and Nowak 2006; Frank 2012 | conflict between levels, where groups exist | anything in a population with one level |

## 7. The measures as built

`src/measures.js` and `src/shadow.js`, exported as `evolutionary-flock/measures`. The core does not load them.

```js
import { measures } from "evolutionary-flock/measures"

const m = measures(pop, { traits: { timeout: "timeout", eager: c => c.acts({ load: 90 }).timeout } })
const w = m.close()                                  // closes the window, returns its figures, opens the next
const kept = m.toJSON()                              // plain data; keep it beside pop.toJSON()
const again = measures.from(kept, flock.from(saved, options), { traits })   // the same options again
m.off()                                              // stops listening
```

**What it reads.** The population's record once (`pop.toJSON().record`, for the vocabulary, the acts' slips and the test
build), the living cells once (`pop.cells()`), the events `"sown"`, `"birth"` and `"death"` as they come, a child's and a sown
cell's genes through `pop.view(id)`, and `pop.census()` at each window. It calls nothing that changes the population and draws
only from its own seeded source, so a run with the measures attached is the same run, event for event and save for save
(`test/measures.test.js`). Attach it before any listener of the host's that changes the population: such a listener's events
can arrive before the ones that made them have reached the measures.

**Options.**

| Option | Meaning | Default |
|---|---|---|
| `traits` | Named traits, added to the two always kept: `choosy` and `genes` (strand length), section 5.6. A trait is an act's name, read from the strand at rest (only `always` on), or a function given `{ genes, acts(senses) }`: the genes as views give them, and every act, `choosy` and `mut` among them, read from the strand with the host's senses given and the built-in ones at rest. A trait is a function of the strand because a shadow cell has nothing else: no energy, age or payload. | `{}` |
| `shadows` | How many shadows in each of the two sets. With 19, a value that chance alone made falls outside its band one window in ten. | `19` |
| `seed` | The measures' own source: the shadows, the shuffles and the probes. | `0` |
| `probes`, `tolerance` | For complexity: how many fixed sense vectors a knockout is tried on, and the share of an act's span it must move. | `16`, `0.01` |

**A window.** The host closes it, after as many answers as it likes (section 1.3), and `close()` returns:

| Field | What it is | Reference |
|---|---|---|
| `answers` | `[from, to]`, the clock at the window's opening and at its close | |
| `living`, `births`, `deaths: { lost, unanswered, starved }`, `sowings`, `sown` | from the census (section 5.1): the living at the close, the rest counted in the window | |
| `traits[name].mean`, `.sd` | the trait over the living at the close | the run's shadows |
| `traits[name].change` | the mean at the close less the mean over the cells alive at the opening | |
| `traits[name].selection`, `.transmission` | `Cov(w, z)/w̄` and `E(wΔz)/w̄` (below) | the window's shadows |
| `traits[name].sown`, `.w` | the part of the change made by cells sown in the window, and `w̄` | |
| `traits[name].aligned` | Spearman's rank correlation of `w` and `z` over the cells alive at the opening | shuffled labels |
| `takeover` | the largest share of the living that carries a gene copied from one cell alive at the opening | the window's shadows |
| `change`, `novelty` | MODES: kinds of gene that persist (below) and did not persist at the last close, or never before | the run's shadows |
| `ecology` | MODES: the entropy, in bits, of the living over strand types that persist | the run's shadows |
| `complexity` | MODES: the most informative genes in the first cell met of any persistent strand type | the run's shadows |
| `activity: { diversity, new, cumulative }` | `D`, the kinds of gene that persist; `A_new`, those that became adaptive in this window; `A_cum`, the summed cumulative activity of the adaptive kinds present, over `D` | adaptive means above every run shadow |
| `teams` | the summed mutual information, in bits, between the presence of each two kinds of gene in the living | shuffled labels, each kind's column permuted apart |

Every figure with a reference is `{ value, lo, hi }`, `lo` and `hi` the least and greatest of the references; `null` where
there is nothing to compute, as in a window that opened on no cells. A kind of gene is its (sense, act, sign); a strand type is
its kinds in order.

**The Price form.** Each cell alive at the window's opening is one unit of the cohort. Every living cell at the close carries a
mass of one, which it owes to the cells it descends from: a survivor owes all of it to itself, and a child owes half to each
parent's debts, so that a grandchild born in the same window owes a quarter to each grandparent. `w` of a cohort cell is the
mass it is owed; the rest is owed to cells sown in the window. With `z̄'` the mass-weighted mean of what descends from the
cohort,

    w̄ (z̄' − z̄) = Cov(w, z) + E(w(z' − z))         (Frank 2012, over the cohort, population moments)

holds exactly, and the window's change in the mean is `selection + transmission + sown`, where `sown` is the share of the
mass owed to sown cells times the difference of their mean from `z̄'`. The test asserts this sum to 1e-9 in every window.
Counting a survivor as one and a child as one half is our accounting for two parents and overlapping generations; it is not
taken from a source. **[ours]**

**Where the build differs from sections 2 to 5, each the least change that could be built.**

1. *The shadow's loudness.* A real child's mutation rate is set by its parents' `mut` read at the meeting's senses, which a
   shadow does not have. A shadow reads its parents at rest.
2. *Persistence* (4.1) is over one window, not `t` births in a lineage: a kind of gene persists if a living copy descends,
   unchanged in kind, from a gene of a cell alive at the opening; a strand type persists if a living cell of it descends from
   a cell of it alive at the opening. Survivors persist.
3. *Aligned* (section 3) is computed over the cohort of the window with the window's `w`, not over the cells that died with
   their lifetime's children.
4. *Complexity* (4.2) is judged on the first cell met of each persistent strand type, not on every cell, to bound its cost.
5. *The activity class* (4.4) is not computed: `D`, `A_new` and `A_cum` are given each window, and placing a run as none,
   bounded or unbounded needs the whole run and a rule for "levels off" that the sources do not fix. A kind is adaptive once
   its cumulative activity exceeds that of the same kind in every run shadow.
6. *Not built*: hoarding, healing, migration and rhythm (section 3) depend on a host's tokens, perturbations, refusals or time;
   the between-group term needs groups, which the first version does not have (4.5); the partial shadows are the core's test
   builds. A population under the test build of fresh genes is refused, since it has nothing to inherit.

**Calibration, measured.** In the example world `examples/uses/f-measures.js` with nothing selected (`node
examples/uses/f-measures.js neutral`: every cell paid alike, every meeting agreeing, a flat act price, a cell lost with chance
0.03 at each answer; five seeds, 200 windows of 1,000 answers each, about 110 living), the share of windows in which each
figure lay inside its band, against a claimed 0.90:

| Figure | Inside | Figure | Inside |
|---|---|---|---|
| `selection`, four traits | 0.881 to 0.903 | `mean`, four traits | 0.577 to 0.889 |
| `transmission`, four traits | 0.957 to 0.996 | `sd`, four traits | 0.857 to 0.923 |
| `aligned`, four traits | 0.841 to 0.888 | `takeover` | 0.782 |
| `change`, `novelty`, `complexity` | 0.979 to 0.989 | `ecology` | 0.708 |
| `teams` | 0.000 | | |

Read with care. Windows of one run are not independent, so these are rates, not tests. The selection term sits near its
claimed rate. Before the window's shadows were added, with the run's shadows as its reference, it lay inside 0.868 of the time
over four of these seeds (not kept in the code). The means, `ecology` and `takeover` leave their bands more often than chance
should: the real population drifts further than shadows whose births and deaths fall uniformly. A likely cause, not tested:
real births go only to cells that can pay (in seed 1, 5,957 births against 188,139 agreements refused for want of energy),
which makes the number of children more uneven than uniform draws do. In this world the run's shadows understate drift. `transmission` and the counted
MODES figures are inside more often than claimed: their bands are wide or tied. `teams` is outside in every window: genes ride
together because they are inherited together, and shuffled labels remove that. This is section 3's warning measured: shuffled
labels show that a pattern is not random, not that selection made it.

**Selection told from chance, measured.** In the same world with heat selected (`node examples/uses/f-measures.js`, a target
for heat that moves every 5,000 answers, hue doing nothing), the selection term for heat left the window's shadows' band in
530 of 720 windows over twelve seeds of 60 windows (0.74), and the one for hue in 141 of 720 (0.20; per seed from 4 to 33 of
60). Hue leaves its band twice as often as chance because it rides with heat: in six seeds, the windows in which hue's term
left the band opened with a median correlation of 0.39 between heat and hue over the living, against 0.20 in the windows where
it stayed inside. That is the hitchhiking of 4.3, as a number. The test runs four seeds of 30 windows and asserts heat outside
in more than 0.6 of the windows, hue in fewer than 0.3, and heat more often than hue in each seed.

**Cost, measured.** The example world with heat selected, 200,000 answers, a window every 1,000: 1.9 to 2.0 s without the
measures and 5.0 to 5.4 s with 19 and 19 shadows, on a shared machine (two runs each). With one and one shadow, 2.2 s.
