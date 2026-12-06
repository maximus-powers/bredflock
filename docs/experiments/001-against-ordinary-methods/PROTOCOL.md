# Experiment 001: the population against ordinary methods

**Status: pre-registered, not run.** This file fixes the question, the tasks, the arms, the budgets, the measures and the
thresholds before any run. **Nothing in it may be tuned after the first run.** The git commit that adds this file, and the
commit of the harness and the package that the runs use, are recorded at the head of `RESULT.md` before the first run starts.

## 1. The question

Reading the literature cannot settle whether this algorithm learns anything that an ordinary method does not learn more
cheaply. We found no published work that compares a population with endogenous fitness, consenting and paying parents and death by the world
against a bandit or a simple evolution strategy on the same signal, and this project has not done so either. This experiment
does it, on one fixed signal and one signal that changes as it runs.

Its result decides what the package is:

- **Yes: an engine for living systems.** A population that lives inside a running system and adapts while the system runs, worth
  publishing in that narrow form.
- **No: a toolkit for studying emergence, or nothing.** The axioms cost learning and buy nothing a user can measure. The package
  is published, if at all, as an instrument for studying population dynamics, and says why.
- **In between.** The result is reported as it is, and the package stays private.

The thresholds are in section 7. They were set before any run.

## 2. Rules that hold for the whole experiment

1. **No tuning after the first run.** No setting in this file, in the harness or in the package changes after the first run of
   Task A or Task B at any seed in 1 to 20. If a fault in the harness is found after that, it is fixed, every arm is run again in
   full, both sets of results are published, and the fault is stated. The fix may not change any setting named here.
2. **Amendments only before the first run.** Before the first run this file may be amended in git with a stated reason. After
   it, it may not.
3. **Smoke runs are walled off.** Testing the harness is allowed only on the smoke task (section 3.3) or with seeds 900 and up,
   at budgets of at most 10³ trials. Nothing seen in smoke runs may change a setting, except the single calibration in
   section 4.6, which is done once, recorded, and frozen by an amendment before the first run.
4. **Common random numbers.** Every arm sees the same stream for a given task and seed: the same contexts, noise, delays,
   losses and, on Task B, the same changes of the world. Streams are generated once from the stream seed and written to files
   with checksums. Every arm reads those files.
5. **No method knows the budget.** Each arm is run once to 10⁶ trials per seed. The results at 10⁴ and 10⁵ are read from the
   first 10⁴ and 10⁵ trials of that run.
6. **Every run is reported.** No run is dropped. A run that crashes is run once more. If it crashes again, it is scored at the
   worst value (regret 1 on every remaining trial) and the crash is reported.

## 3. The tasks

### 3.1 Task A: a fixed signal

The world is a stream of trials *t* = 1, 2, … , *N*.

1. **Context.** Each trial draws a context (*x*, *y*), uniform on [0, 1]².
2. **Act.** The method returns one number, a threshold *a* in [0, 1]. A value outside that range is clipped.
3. **Target.** The best threshold is *t\** = 0.8 if *x* > 0.6 and *y* < 0.3, and 0.3 otherwise. This is a conjunction, so that a
   gated gene has something to do.
4. **Error.** *e* = |*a* − *t\**|.
5. **Loss.** If *e* > 0.4, the trial is **lost** with probability 0.5: no signal comes back, and the method is told `lost`.
6. **Signal.** Otherwise the signal is max(0, 1 − 4*e* + *ε*), with *ε* Gaussian, mean 0, standard deviation 0.05.
7. **Delay.** The outcome (signal or loss) is delivered at trial *t* + *d*, with *d* a uniform integer from 0 to 20. At each
   trial, outcomes due at that trial are delivered first, in an order drawn from the stream, and then the method is asked for its
   act. Outcomes therefore arrive late and out of order.

Every trial resolves as a signal or a loss. No answer is ever missing on these tasks.

### 3.2 Task B: a signal that changes as it runs

As Task A, with a target that moves.

1. **Regime.** A regime is (*α*, *β*, *s_x*, *s_y*, *h*, *l*). The target is *t\** = *h* if *s_x*(*x* − *α*) > 0 and
   *s_y*(*y* − *β*) > 0, and *l* otherwise. Task B begins in Task A's regime: *α* = 0.6, *β* = 0.3, *s_x* = +1, *s_y* = −1,
   *h* = 0.8, *l* = 0.3.
2. **Abrupt change.** At trials 20,001, 40,001, and every 20,000 trials after, a new regime is drawn: *α* and *β* uniform on
   [0.2, 0.8]. *s_x* and *s_y* are each +1 or −1 with equal chance. *h* and *l* are uniform on [0.1, 0.9], drawn again until
   |*h* − *l*| ≥ 0.3.
3. **Drift.** Between changes, *h* and *l* each take a Gaussian step of standard deviation 0.002 every trial, reflected at 0.05
   and 0.95.
4. Loss, signal and delay are as in Task A, against the current *t\**.

A run of 10⁶ trials has 49 changes. A run of 10⁵ has 4. A run of 10⁴ has none, so Task B at 10⁴ is reported but not judged.

### 3.3 The smoke task

As Task A, with target *t\** = 0.7 if *y* > 0.5 and 0.2 otherwise. It exists only to test the harness and for the calibration
in section 4.6. Its results are never reported as evidence.

## 4. The arms

### 4.1 Shared representations

Two representations are shared, so that the comparison is between methods and not between what each can express.

- **The parametric policy** (for the evolution strategies): six numbers *θ* = (*l*, *h*, *p*, *q*, *r*, *u*), and
  *a* = clip(*l* + (*h* − *l*) · σ(*p x* + *q*) · σ(*r y* + *u*), 0, 1), with σ the logistic function. The product of two
  logistic gates is the smooth form of the conjunction that the "if" gene can express. It starts at *θ*₀ = (0.5, 0.5, 0, 0,
  0, 0). Search is in normalized coordinates *z*, with *θ* = *θ*₀ + *s* ⊙ *z* and scales *s* = (0.2, 0.2, 5, 2.5, 5, 2.5).
  **[ours]**
- **The strand genome** (for the steady-state genetic algorithm and the population): the package's own genome at the tagged
  commit, its sowing distribution, crossover, unequal crossover, change of kind and slips, with the package's default rates.
  The host declares two senses, *x* and *y*, and one act, `threshold`, with base 0.5 and span 0.5, clipped to [0, 1].

### 4.2 Baselines

| # | Arm | Tasks | Settings | Ledger |
|---|---|---|---|---|
| B1 | **Uniform random** | A, B | *a* uniform on [0, 1] every trial. The floor. | none |
| B2 | **Thompson sampling** | A, B | Contexts in a 5 × 5 grid of equal bins. Eleven arms, *a* ∈ {0, 0.1, … , 1}. Each (bin, arm) has a Gaussian model of its mean reward: prior mean 0.5, prior standard deviation 0.5, known noise standard deviation 0.25. A lost trial is observed as reward 0. Each trial: sample every arm's mean in the context's bin and play the largest. | [established] Russo et al. 2018 |
| B3 | **Sliding-window Thompson sampling** | A, B | As B2, using only outcomes of trials issued within the last 5,000 trials. | [adapted] the sliding window of Garivier and Moulines 2011 applied to B2 |
| B4 | **Sliding-window UCB** | A, B | Per bin, the SW-UCB index of Garivier and Moulines: window *τ* = 5,000 trials, *ξ* = 0.6, reward bound 1. An arm with no play in the window is played first. Lost = reward 0. | [established] Garivier and Moulines 2011 |
| B5 | **(1+1)-ES with the one-fifth success rule** | A, B | The parametric policy. Parent and offspring are each evaluated on 20 trials, interleaved. A score is the mean outcome with lost = 0. The offspring replaces the parent if its score is not lower. Step size *σ* starts at 1, is multiplied by e^(1/3) on success and by e^(−1/12) on failure, and is held within [10⁻³, 10]. The parent is evaluated afresh at every comparison, so a changing world does not leave it with a stale score. | [adapted] the generalized one-fifth success rule (Auger and Hansen 2013). The two factors hold the success rate at 1/5 at equilibrium. |
| B6 | **Steady-state GA on the same genome** | A, B | 50 strands, sown as the population's sown cells. They act in turn. A strand's score is the mean of its last 10 outcomes, lost = 0. A strand with fewer than 5 outcomes is not eligible. Every 10 arrivals: two parents by binary tournament among eligible strands (higher score wins, ties at random), one child by the strand genome's operators, and the child replaces the loser of a binary tournament among eligible strands. Senses that need energy, age or a mate read 0. No energy, no consent, no death by loss. **On Task B only:** with probability 0.1 at each replacement, the child is replaced by a freshly sown strand (random immigrants). | [ours] as a construction. This is the decisive baseline. |
| B7 | **CMA-ES** | A only | The parametric policy, in the normalized coordinates, through pycma (version pinned at the tagged commit), *x*₀ = 0, *σ*₀ = 1, default population size, no restarts, minimizing minus the score. Each candidate is evaluated on 20 trials. | [established] Hansen 2016 |

**Waiting for outcomes.** B5, B6 and B7 decide on outcomes that arrive late. A method must still return an act on every trial.
While a comparison (B5) or a generation (B7) waits for its last outcomes, further trials are acted by the incumbent (the parent
for B5, the distribution mean for B7), and those outcomes are not used for learning. Their regret counts. B6 never waits.

**Why B6 decides.** B6 has the same genome, operators, delays and signal as the population, and none of its axioms: no energy,
no consent, no meeting by arrival, no death by loss. Ranking by recent signal stands in for all of them. It isolates what the
axioms cost or buy over ordinary central selection with the same representation.

### 4.3 The population

**F, the population as the package builds it.** The package at the tagged commit, with its laws and its plain defaults, on
the strand genome of 4.1. F supplies nothing the package does not ask for: no tariffs of its own, no payload, no appeal of its
own, no places.

1. **Who acts.** At each trial the harness asks the population for a cell, by the package's own rule (`pop.ask()`). If the
   package has none free, the trial is acted by the read-out (`pop.consult`), its outcome is delivered to no cell, and its
   regret counts, as for the incumbents of B5 and B7.
2. **Outcomes.** A signal *v* is delivered to the cell as `home({ reward: v })`, a loss as `lost()`. Meetings are by arrival order in one place: a cell whose outcome arrives meets the cell whose outcome
   arrived just before it, if that cell lives ([`axioms.md`](../../axioms.md), law 4).
3. **Economy.** The package's laws with their defaults ([`axioms.md`](../../axioms.md), laws 2, 3 and 6;
   [`interface.md`](../../interface.md)). A cell is paid at its answer the flow times its share, its share being its last reward
   over the sum of the living cells' last rewards. It pays for its next act at the default tariff (1, and 1/64 more for each
   gene). A child costs three times its first act, half from each parent. The appeal is the default, `unlike`. The flow is fixed
   for the run, set by the calibration of 4.6.
4. **Sowing.** The population is sown with 50 cells by the package's default sowing. If it falls below 2 living cells, the
   harness calls `sow(50)`. Every sowing is counted and reported.
5. **Absent from F.** By the author's ruling on the boundary, none of the origin world's rules is a law of the package, so none
   is in F: no price on a child by the rarity of its contents, no income by what a cell carries (these tasks give cells nothing
   to carry), no automatic restocking with outsiders (the explicit, counted `sow` above is the only restocking), no change of
   the flow, no aging and no cost of holding energy. There is no sense of a mate's standing and no difference reward.

**F+, labeled "origin-world tariffs" (secondary).** F, with those rules of the origin world that have a counterpart on these
tasks, built as a host world on the package exactly as [`boundary.md`](../../boundary.md) builds them: an act tariff that is
the default multiplied by 1 + answers survived / 300, plus 1% of the cell's energy (aging and the cost of holding energy), and a
purse of 8,000 / 3,600 times the default price of a child (the origin's purse, in the origin's ratio to a child's price).
Restocking with outsiders needs no counterpart: F already sows fresh genes, never the survivors'. The price on rarity, income
by piece and the squeeze have no counterpart on these tasks and are not in F+. F+ is reported in full and does not enter the
thresholds. It shows what the origin world's tariffs do on an unrelated task. It is not the package's default.

This section was amended before any run, to follow the author's ruling on the boundary between the package and a host's
world. A second amendment, also before any run, removed the term for the time an act took from the package's pay (every act
here took one unit, so nothing changes for F) and named the ablations S and I as the package's test builds.

### 4.4 Ablations of F

| # | Ablation | What it removes | Ledger |
|---|---|---|---|
| S | **No-heredity shadow** | heredity: every child's genes are drawn fresh, as a sown cell's are (`HEREDITY 0`; the package's test build `{ fresh: true }`). In the terms of [`measures.md`](../../measures.md) it is a partial shadow, not the full neutral shadow. | [ours] |
| I | **Inert genes** | the effect of every gene beyond the sown ones (`INERT 1`; the test build `inert`, naming the `always` gene to each act and to `choosy`) | [ours] |
| P | **Random pairing** | meeting by arrival order: an arriving cell meets a living cell drawn uniformly | [ours] |

The full neutral shadow of [`measures.md`](../../measures.md), section 2, runs inside every F, F+, S, I and P run for the
measures. It does not act on the world and does not enter the thresholds.

### 4.5 Seeds and budgets

- **Seeds.** 20 per arm: stream seeds 1 to 20, and method seeds 10,001 to 10,020, paired.
- **Budgets.** 10⁴, 10⁵ and 10⁶ trials, read from one run of 10⁶ (section 2, rule 5).
- **Runs.** Task A: 12 arms (B1 to B7, F, F+, S, I, P) × 20 seeds. Task B: 11 arms (no B7) × 20 seeds. 460 runs of 10⁶
  trials.

### 4.6 The one calibration

The host's flow ([`interface.md`](../../interface.md)) is set once so that F, on the smoke task,
holds a median of 50 ± 10 living cells over trials 5 × 10⁴ to 10⁵ across seeds 900 to 904. This is the only setting fixed by looking at a run. The values found are written into this file
by an amendment before the first run, and they hold for F, F+, S, I and P.

## 5. What is measured

**Regret.** On every trial, *r* = min(1, 4*e*), with *e* the error of the act against the current target, noise-free, whether
the trial was lost or not.

**Primary measures.**

| Measure | Task | Definition |
|---|---|---|
| **Final regret**, *R_A* | A | mean *r* over the last 10% of the budget |
| **Dynamic regret**, *DR* | B | mean *r* over the whole budget |
| **Recovery**, *Rec* | B | for each change of regime: the trials after the change until the mean of 1 − *r* over the trailing 500 trials reaches 90% of its mean over the 2,000 trials before the change, capped at 20,000. A run's *Rec* is the median over its changes. |

**Secondary measures** (reported, not judged):

- regret over time, for every arm.
- for F, F+, S, I and P: population size, births, refusals and poor pairs, deaths by loss and by starvation, sowings, strand
  length, choosiness, and the
  measures of [`measures.md`](../../measures.md) section 5 against the full shadow, with the Price decomposition of choosiness
  and of strand length.
- wall-clock time per arm.

**Reference floors** (reported, not judged), on Task A: the least expected regret each representation can reach. For the bandit
grid it is computed exactly. For the parametric policy it is found offline by CMA-ES with ten restarts on noise-free expected
regret, integrated on a 200 × 200 grid. For the strand genome it is the best of every strand alive at the end of any F or B6
run, scored the same way. A gap between an arm and its floor is the arm's failure to learn. A gap between floors is a limit of
the representation.

## 6. Statistics

- Every measure is reported per arm, task and budget as the median and the interquartile range over 20 seeds.
- "*X* clearly beats *Y*" on a measure means both: the median of *X* is at most 0.9 times the median of *Y*, and a one-sided
  Mann-Whitney U test of "*X* lower than *Y*" over the 20 runs of each gives *p* < 0.01.
- Paired seeds share streams. The Mann-Whitney test ignores the pairing, which makes it conservative. A Wilcoxon signed-rank test
  on the pairs is reported beside it and does not enter the thresholds.
- **The best baseline on Task B**, *B\**, is the arm among B1 to B6 with the lowest median *DR* at 10⁶.

## 7. The thresholds

All at a budget of 10⁶ trials. "GA" is B6.

**Yes: an engine for living systems.** All three hold:

- **Y1.** median *DR*(F) ≤ 1.5 × median *DR*(*B\**).
- **Y2.** median *Rec*(F) ≤ 1.1 × median *Rec*(GA with immigrants). The tolerance of 10% is set now and allows for noise in a
  measure that is a median of medians.
- **Y3.** F clearly beats S on *DR*.

On Task A, F may lose to the bandits and to CMA-ES. That is expected, and it is reported in the README if the answer is yes.

**No: a toolkit for studying emergence, or nothing.** Either holds:

- **N1.** median *R_A*(F) > 2 × median *R_A*(GA), **and** median *DR*(F) > 2 × median *DR*(GA with immigrants).
- **N2.** F does not clearly beat S on *R_A*.

**In between.** Neither yes nor no holds.

**Precedence.** Y1 and N1 cannot both hold. If all of Y1 to Y3 hold and N2 also holds, the answer is **no**: a population that
does not beat its own no-heredity shadow on a fixed signal has not shown that its axioms buy learning, whatever it does on a
changing one.

**The ablations I and P** are reported with the same tests against F and enter no threshold. If F does not clearly beat I,
selection on the extra genes buys nothing on these tasks. If F does not clearly beat P on any primary measure, meeting by
arrival order is a convenience and not a mechanism (Candidate 1a in [`novelty.md`](../../novelty.md)).

## 8. What is reported

`RESULT.md` in this folder, with:

1. The commits of this file, the harness and the package, and the amendments made before the first run.
2. The command that runs each arm, and the seeds.
3. One table per task and budget: every arm's median and interquartile range for each primary measure, with the reference
   floors.
4. The tests of section 6 and the answer by the rules of section 7, stated in one line.
5. Every secondary measure, including F+ against F.
6. Every per-seed output, as files.
7. Faults, reruns and crashes, if any.

## 9. What this experiment cannot settle

- **Generality beyond two tasks.** Both tasks give a fixed or externally changing signal. The theory suggests that a static
  external signal gives convergence, not continued novelty, unless the signal depends on the population (Taylor 2015, whose
  requirements are proposed, not proved). These tasks do not test the population where the theory suggests it would do best. A "yes" is
  a yes for the narrow engine. It is not evidence of a general learner.
- **The origin question.** Whether aligned credit fixes the conflict between levels in the origin world is a different
  experiment ([`novelty.md`](../../novelty.md), Candidates 1 and 3).
- **Representation.** Neither the strand genome nor the parametric policy can express the sharp target exactly. The floors in
  section 5 say how much of each arm's regret is the representation's.
- **Scale.** One population size (about 50) and one delay range. A different size or delay could change the answer, and no
  claim is made about them.
