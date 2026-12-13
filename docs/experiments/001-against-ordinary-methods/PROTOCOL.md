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
| B7 | **CMA-ES** | A only | The parametric policy, in the normalized coordinates, through a plain JavaScript CMA-ES written from Hansen's tutorial (`harness/arms/cma.js`, amended before any run: pycma could not be installed), *x*₀ = 0, *σ*₀ = 1, default population size, no restarts, minimizing minus the score. Each candidate is evaluated on 20 trials. B7 enters no threshold. | [established] Hansen 2016 |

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
   gene). A child costs three times its first act, half from each parent. The appeal is the default, `unlike`, as amended
   before any run: 1 for any mate and 0 for a mate of `kin` 1, so that consent refuses only copies and choosiness acts on
   nothing. The flow is fixed for the run, set by the calibration of 4.6.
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

**C, labeled "a host that names an appeal" (secondary).** F with one thing a host may add through the documented interface
([`interface.md`](../../interface.md)) and nothing else: one more sense, `earned` in [0, 1], named as the appeal; at a meeting
each cell is told, as `earned`, the other's last delivered reward, which the host keeps in the cell's payload (0.5 for a cell
with no reward yet; a sown cell's and a child's payload start with none). The flow, the sowing and the measures are F's. C is a
host's choice and not the package's default, is reported in full like F+, and enters no threshold. It was added before any
run (the third amendment below).

This section was amended before any run, to follow the author's ruling on the boundary between the package and a host's
world. A second amendment, also before any run, removed the term for the time an act took from the package's pay (every act
here took one unit, so nothing changes for F) and named the ablations S and I as the package's test builds.

### 4.4 Ablations of F

| # | Ablation | What it removes | Ledger |
|---|---|---|---|
| S | **No-heredity shadow** | heredity: every child's genes are drawn fresh, as a sown cell's are (`HEREDITY 0`; the package's test build `{ fresh: true }`). In the terms of [`measures.md`](../../measures.md) it is a partial shadow, not the full neutral shadow. | [ours] |
| I | **Inert genes** | the effect of every gene beyond the sown ones (`INERT 1`; the test build `inert`, naming the `always` gene to each act and to `choosy`) | [ours] |
| P | **Random pairing** | meeting by arrival order: an arriving cell meets a living cell drawn uniformly (the package's test build `{ anyone: true }`, last amendment, item 1) | [ours] |

The full neutral shadow of [`measures.md`](../../measures.md), section 2, runs inside every F, F+, I, P and C run (S excepted, amendment of 2026-12-06, item 13) for the
measures. It does not act on the world and does not enter the thresholds.

### 4.5 Seeds and budgets

- **Seeds.** 20 per arm: stream seeds 1 to 20, and method seeds 10,001 to 10,020, paired.
- **Budgets.** 10⁴, 10⁵ and 10⁶ trials, read from one run of 10⁶ (section 2, rule 5).
- **Runs.** Task A: 13 arms (B1 to B7, F, F+, S, I, P, C) × 20 seeds. Task B: 12 arms (no B7) × 20 seeds. 500 runs of 10⁶
  trials.

### 4.6 The one calibration

The host's flow ([`interface.md`](../../interface.md)) is set once so that F, on the smoke task,
holds a median of 50 ± 10 living cells over trials 5 × 10⁴ to 10⁵ across seeds 900 to 904. This is the only setting fixed by looking at a run. The values found are written into this file
by an amendment before the first run, and they hold for F, F+, S, I, P and C. **Found and frozen: a flow of 101** (amendment of
2026-12-06).

## 5. What is measured

**Regret.** On every trial, *r* = min(1, 4*e*), with *e* the error of the act against the current target, noise-free, whether
the trial was lost or not.

**Primary measures.**

| Measure | Task | Definition |
|---|---|---|
| **Final regret**, *R_A* | A | mean *r* over the last 10% of the budget |
| **Dynamic regret**, *DR* | B | mean *r* over the whole budget |
| **Recovery**, *Rec* | B | for each change of regime: the trials after the change until the mean of 1 − *r* over the trailing 500 trials reaches 90% of its mean over the 2,000 trials before the change, capped at 20,000. A run's *Rec* is the median over its changes. Reported, not judged (the amendment after review, item 2). |
| **Regret after a change**, *AR* | B | for each change of regime: the mean *r* over the 2,000 trials from the change's first trial on. A run's *AR* is the median over its changes. Added before any run (the amendment after review, item 2). |

**Secondary measures** (reported, not judged):

- regret over time, for every arm.
- for F, F+, S, I, P and C: population size, births, refusals and poor pairs, deaths by loss and by starvation, sowings, strand
  length, choosiness, and the
  measures of [`measures.md`](../../measures.md) section 5 against the full shadow, with the Price decomposition of choosiness
  and of strand length.
- wall-clock time per arm.

**Reference floors** (reported, not judged), on Task A: the least expected regret each representation can reach. For the bandit
grid it is computed exactly. For the parametric policy it is found offline by CMA-ES (the same `cma.js`, amended before any run) with ten restarts on noise-free expected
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
- **Y2.** median *AR*(F) ≤ 1.1 × median *AR*(GA with immigrants), amended before any run from *Rec* (the amendment after
  review, item 2). The tolerance of 10% is set now and allows for noise in a measure that is a median of medians.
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

## Amendments before the first run

**2026-12-06, section 4.3, item 3: the default appeal.** The package's default appeal was `unlike`, one less `kin`. With the
default sowing's choosiness of 4 to 12, a sown population under it could hardly breed: in the README's host 49,938 of 49,987
meetings were refused and 10 cells were born, and exact copies never bred. F, which takes the package's plain defaults, would
have tested a population that does not breed. This was a fault of the package, found by its own tests and example hosts before
any run of Task A or Task B (but see the amendment after review, item 10, on a near copy of Task A). The default was replaced by one under which, with no appeal named, a cell's appeal for any mate is
1 and for a mate of `kin` 1 (an exact copy) is 0. It was chosen by a rule written down before any candidate was run, which
looked at neither task and at no measure of learning: add no pressure a host did not declare, keep the refusal of a copy of
oneself, leave the laws, the built-in acts' constants and experiment 000's rows unchanged, leave choosiness a gene selection can
move where an appeal is named, and then the fewest moving parts. The candidates and their figures are in
[`ledger.md`](../../ledger.md), "The default appeal". A consequence for the secondary measures: in F, S, I and P choosiness acts
on nothing, so its Price decomposition there measures drift, not selection on consent.

**2026-12-06, the harness: every choice the sections above leave open.** Written before any run of Task A or Task B, from
reading the sections, not from any run. Each is the plainest reading we could find. The harness is in `harness/`; its files
say the same in their headers.

1. *Streams (section 2, rule 4).* A stream of 10⁶ trials is about 49 MB, and the 40 streams of Task A and Task B about 2 GB, so a stream is not
   kept as a file. It is made again from its stream seed for every run and refused unless its SHA-256 matches the checksum
   pinned for it in `harness/streams.json`, which was written once, before any run, for Task A and Task B at seeds 1 to 20
   and the smoke task at seeds 900 to 909. Every run records the checksum it read. Per trial, in this order, from the
   package's seeded source at the stream seed: *x*, *y*, *ε*, a uniform *u* (the trial is lost when *e* > 0.4 and
   *u* < 0.5), the delay *d*, and a uniform key. Task B's changes and drift come from a second source, at the stream seed
   plus 2³², so that Task B meets Task A's contexts at the same seed.
2. *Delay and order (3.1, item 7).* An outcome of trial *t* with delay *d* is delivered before the act of trial *t* + *d* + 1,
   so *d* acts are made in between and *d* = 0 arrives before the next act. Outcomes due before the same act are delivered in
   the order of their keys. An outcome due after the last trial is never delivered.
3. *Drift (3.2, item 3).* *h* and *l* step at every trial except the first and the trials where a regime is drawn, the first
   regime included, with one reflection at each bound.
4. *Recovery (section 5).* The change is at the first trial of the new regime. The trailing 500 trials lie wholly after the
   change, so the least recovery is 500. Without this, the trailing window at the first trials after a change would be mostly
   the old regime, and an arm that did well before a change would recover at once whatever it did after.
5. *Seeds (4.5).* The method seed is 10,000 plus the stream seed, so stream seed 1 pairs with 10,001, and smoke seed 900 with
   10,900.
6. *B2 and B3.* The bins are cut at multiples of 0.2, a context of exactly 1 in the last bin. In B3 the trial issued 5,001
   trials before the act leaves the window; every outcome is home by then.
7. *B4.* *t* in log(min(*t*, *τ*)) is the trial number. An outcome counts in the window once it has arrived, and an arm with
   no arrived outcome in the window is played first, the lowest such arm first. B4 draws nothing.
8. *B5.* In each comparison the parent acts first, then the two alternate. The next comparison starts at the first act after
   its last outcome has arrived.
9. *B6.* "In turn" is round robin over the 50 places. An outcome of a strand that has since been replaced is not scored, but
   it is an arrival. A tournament draws two distinct eligible strands uniformly; the two parents and the loser come from three
   independent tournaments, so a strand may be both parents. With fewer than two eligible strands the breeding is skipped and
   counted. A child's loudness reads the parents' `mut` with only `always` on, since a breeding has no context. Strands and
   immigrants are sown by the package's own sowing, and children made by its own `cross`, imported, not copied.
10. *B7 and the floors.* pycma could not be installed. CMA-ES is written in plain JavaScript (`harness/arms/cma.js`) from Hansen
    (2016, *The CMA Evolution Strategy: A Tutorial*): the (*μ*/*μ_w*, *λ*) form with its Table 1's default parameters, negative
    weights included, the termination criteria of its Appendix B.3 with their values, no restarts. When a criterion ends the
    search, the last mean acts for the rest of the run and no outcome teaches anything. The criteria were added after a
    smoke run of B7 at 10⁶ trials crashed: its covariance's condition number passed 10¹⁴ (where the tutorial's ConditionCov,
    and pycma's default, stop) and its step size became infinite at generation 1,422. The whole list was taken, not the one
    criterion that would have caught the crash, because a default CMA-ES has all of them; on the smoke task B7 now ends by
    Stagnation (at generation 258 at seed 900, about 50,700 trials into the run), and that is stated with its results. Before use it was run on standard functions, 20 seeds each, counting evaluations until the
    best value is at most 10⁻⁸ (`node harness/cma-check.js`): sphere (from 1, *σ*₀ 1) median 821 in 6 dimensions and 1,348 in
    10; ellipsoid of condition 10⁶ (from 1, *σ*₀ 1) 1,800 and 3,928; Rosenbrock (from 0, *σ*₀ 0.5) 2,277 and 5,168; every
    run reached the target. These were set beside the evaluation counts of default CMA-ES in Hansen, Müller and
    Koumoutsakos (2003) as remembered, not as read from the paper, which was not at hand; that check is still owed. Candidates
    act in turn, 20 trials each. B7 enters no threshold. The parametric floor is ten runs of the same code from *z* = 0,
    *σ*₀ = 1, at its own seeds 901 to 910, 3,000 evaluations each or until a criterion ends it, on the centers of the
    200 × 200 grid. A strand's floor is
    scored with only `always`, *x* and *y* on, as B6 reads a strand.
11. *F (4.3).* Before each ask, the harness sows 50 if fewer than 2 cells live. An outcome of a cell the package has already
    closed as unanswered reaches no cell. The measures close a window every 10,000 trials and at the end, with 19 and 19
    shadows and the method seed as their seed. Choosiness at rest and strand length are also read by the harness itself.
12. *F+ (4.3).* "The default price of a child" is taken at the length of a sown strand, two genes: 3 (1 + 2/64), so the purse
    is 8,000 / 3,600 × 3.09375 = 6.875.
13. *S (4.4).* `evolutionary-flock/measures` refuses a population under the test build of fresh genes, which has nothing to inherit, so
    S runs without the full neutral shadow. Its choosiness and strand length come from the harness alone.
14. *P (4.4) cannot be built through the documented interface.* A cell meets only the cell held in its answer's place, a cell
    is held only after an answer of its own, and the arriving cell then takes the place of the cell it met (law 4). A cell
    just met, or not yet answered, can be met by no one until it answers, so no choice of places or of `meet` makes the
    partner a uniform draw from the living. P needs a fifth test build, proposed and not built: `{ anyone: true }`, under which
    the answering cell meets a living cell other than itself drawn uniformly by the population's own source, places aside.
    Until the package has it, P does not start, and `harness/all.js` refuses to begin while any arm fails to start.
15. *Rule 3 (section 2).* Read as: the smoke task at any budget, or Task A and Task B only with stream seeds of 900 and up and
    at most 10³ trials. The calibration of 4.6 needs 10⁵ trials of the smoke task. `harness/run.js` refuses everything else
    unless `all.js` starts the experiment.

**2026-12-06, section 4.6: the flow, found and frozen at 101.** The rule was fixed before the first try and is in
`harness/calibrate.js`: whole flows; the median over every (seed, trial) pair pooled, trials 50,000 to 100,000 of the smoke
task at stream seeds 900 to 904, the living counted at each ask; the measures off, since they change nothing in a run. One
probe came first, at seed 900 alone: flow 55 gave a median of 28. The search then gave, in order: 55, 29; 110, 55; 83, 42;
97, 46; 104, 53; 101, 49. The flow kept is 101, median 49, the one nearest 50. Every try is in `harness/calibration.json`.
It holds for F, F+, S, I and P and is not changed again.

**2026-12-06, the amendment after review: after a hostile review of the package, the harness and this file, before any run of
Task A or Task B.** The review found no fault in how a baseline is coded and none that favors the population. It found the
faults below. Each was repaired where it lives, or answered here with its evidence.

1. *P (4.4) is built; item 14 of the amendment above no longer holds.* The package has a fifth test build, `{ anyone: true }`
   ([`axioms.md`](../../axioms.md), Test builds): in place of law 4, the answering cell meets a living cell other than itself,
   in flight or not, drawn uniformly by the population's own source; places still hold cells and change nothing. It is
   recorded in the population's record and named in every event, like the other four. The measures accept it, since their
   shadows already pair uniformly. P runs with the full neutral shadow. A P run with and without the measures gives the same
   regret, census and report (`test/experiment.test.js`). Adding it changes nothing in any other build: after the repairs
   of this amendment, the regret of F, F+, S and I in their 10⁶ smoke runs at seed 900 was identical, block for block, to
   their regret before them. P has run on the smoke task only (`SMOKE.md`).
2. *Y2 (section 7) is judged on regret after a change, not on recovery.* Recovery is measured against an arm's own level
   before the change, so an arm that learns little recovers at once: uniform random always scores 500, the least possible
   value, and an arm whose regret is 0.5 and rises to 0.54 recovers in 500 trials, while one at 0.2 that rises to 0.3 never
   does. Y2 could therefore be passed by a population that learns no more than GA. **Regret after a change**, *AR* (Task B):
   for each change, the mean *r* over the 2,000 trials from the change's first trial on; a run's *AR* is the median over its
   changes. **Y2** now reads: median *AR*(F) ≤ 1.1 × median *AR*(GA with immigrants). The 2,000 trials are the length of the
   window recovery already used before a change, and the tolerance of 10% is the one set for Y2 at registration; neither was
   chosen by looking at any run, and no arm has run on Task B. *Rec* stays a primary measure, reported and not judged.
3. *B7 is kept as registered, and is named for what it is.* The registration says CMA-ES with default settings and no
   restarts. A default CMA-ES has termination criteria, and on the smoke task the tutorial's Stagnation criterion ends the
   search about 5% into a run of 10⁶ trials (generation 258, trial 50,697, at seed 900), after which the last mean acts.
   Restarts would make a stronger B7 but contradict the registration, and adding them now, after seeing B7 weak on the smoke
   task, is the kind of change section 2, rule 3 forbids. The criteria themselves were added after a smoke run crashed, which
   strains that rule; they were taken whole from the tutorial, not chosen by any figure of a run, and without them the
   protocol's own rule 6 would have scored a crashing B7 at the worst value. So: in `RESULT.md` and anywhere else, B7 is
   called "CMA-ES, one run with the tutorial's termination criteria, no restarts", with each seed's criterion and trial of
   ending; the sentence of section 7 that F may lose to CMA-ES on Task A refers to that run only; and no result against B7 is
   stated as a result against CMA-ES in general. The comparison of `cma.js` with published evaluation counts is still owed
   (item 10 above).
4. *B4 is kept in its registered reading.* With a window of 5,000 trials shared by 25 bins, an arm in a bin has about 18
   plays in the window and an exploration bonus near 0.5, so B4 explores almost uniformly (regret 0.326 on the smoke task,
   against 0.10 for B2). The other reading, a window of 5,000 of the bin's own plays, is not a stronger baseline where B4
   counts: on Task B it would hold about 125,000 trials, six regimes, of stale outcomes. B4 enters the thresholds only through
   *B\**, a minimum, so a weak B4 cannot favor F. `RESULT.md` says that it explores nearly uniformly.
5. *The secondary measures against the full shadow (section 5) are reported with their measured coverage.* In a world with
   no selection ([`measures.md`](../../measures.md), section 7) the selection terms lay inside their bands in 0.881 to 0.903
   of windows, near the claimed 0.90, and the transmission terms in 0.957 to 0.996; the trait means in only 0.577 to 0.889,
   ecology in 0.708, takeover in 0.782, and teams in none. Only the Price terms are described as set against chance. Every
   other band-based figure is printed with that measured coverage beside it, and teams is never read as beyond chance.
6. *The strand floor scores each strand as its arm read it.* B6 reads `age` and `rich` at 0, and a strand of B6 is scored so.
   A cell of F acted with its own age and energy, so a strand of F is scored with the `age` and `rich` its cell would have
   acted with next, at the end of the run. This replaces the last sentence of item 10 above.
7. *Seeds.* The measures draw from the method seed plus 2³², not the method seed, which the population's own source uses
   (amends item 11). B6's tournaments draw from the method seed plus 2³², and its seed bank sows at the method seed, so that
   its first 50 strands are still F's first 50 cells (amends item 9). A strand may still be both parents.
8. *Statistics (section 6).* The Mann-Whitney and Wilcoxon p are exact with ties as well as without: the share of equally
   likely labelings (or signings) whose statistic is at least as extreme, average ranks included. With ties the normal
   approximation had differed from the exact p by up to 0.06 on small samples.
9. *The wall (item 15 above) is a guard, not an enforcement.* `harness/run.js` refuses Task A and Task B at seeds below 900 or
   above 10³ trials unless given `--experiment`, which anyone can type. Rule 3 rests on the record: every result names its
   arm, task, seed and stream checksum, and `RESULT.md` names the commits.
10. *A near copy of Task A had been run, and the amendment on the default appeal did not say so.* The complete small example
    of [`interface.md`](../../interface.md) has Task A's target, loss rule and delays, with a span of 0.3, a flow of 40, its
    own world source at seed 7 and population seed 1. It was run when the core was built, under the default appeal then in force,
    after this file was committed and before the default was changed; the eldest cells read 0.414 and 0.420 on two runs, the
    same at both test contexts, so they did not learn the "if", and that result is printed there. The rule that chose the new
    default looks at no measure of learning, so it could not use this result; that its authors had seen it cannot be undone,
    and is stated here. The example has not been run under the present default.
11. *The calibration of 4.6 is not redone.* None of these changes touches what it read: F on the smoke task with the measures
    off. F's regret in its 10⁶ smoke run at seed 900 is identical to what it was before them, block for block, and the
    calibration's own reading at the frozen flow gives the same figure as before: `calibrate.js`'s `living(101)` gave a
    median of 49 living cells.

**2026-12-06, the third amendment: arm C, a host that names an appeal; and a rehearsal of `all.js`. Before any run of Task A
or Task B.**

1. *Why C.* The amendment on the default appeal made the package's appeal trivial: 1 for any mate that is not an exact copy.
   In F, F+, S, I and P consent by choosiness therefore acts on nothing and only drifts, and as registered the experiment
   would say nothing about consent, which is one of the method's claimed ideas. C (section 4.3) is F with the one thing a
   host may legitimately add to give consent something to act on: a sense of its own, named as the appeal, told at each
   meeting through the documented `meet(a, b)` hook from what the host keeps in the payload. It has no new knob and no new
   calibration: F's flow of 101, F's sowing of 50 by the package's default sowing, F's windows for the measures. C is
   secondary: reported in full like F+, in the tables and against F with the same tests as I and P, and in no threshold of
   section 7. Wherever it is reported it is labeled a host's choice, not the package's default. The runs become 500
   (section 4.5).
2. *Choices C leaves open* (in `harness/arms/C.js`). A reward is written into the payload before `home()`, so the answering
   cell meets as one whose reward has been delivered. A lost answer writes nothing (the cell dies). A reward above 1 (signal
   plus noise) is told as it is, and the package clamps the sense to 1 and counts it in its census. Under meeting by places
   a held cell has always answered with a reward, so the 0.5 for a cell with no reward yet is never read; the harness counts
   it (`unknown` in C's report), and it was 0 in every smoke run. C's strands live under another vocabulary (no `unlike`,
   one more sense), so they are not in the strand floor of section 5, which reads F and B6 only.
3. *What C's smoke runs showed* (smoke task only, never evidence; nothing in them changed a setting). At 10⁵ trials, stream
   seeds 900 to 904: final regret 0.864, 0.785, 0.743, 0.822, 0.716 (median 0.785, above uniform random's 0.7525); births 0,
   1, 3, 0, 3; of 66,350, 31,574, 22,385, 66,365 and 12,948 meetings, all but those births were refused, and of the 132,700 appeals read at
   seed 900, 66,192 were exactly 0. The population fell from 50 to between 2 and 8 cells within the first 500 trials and then
   held: 8, 4, 3, 8 and 2 living cells at every reading from trial 501 to 10⁵ (3 in the last window at seed 904, after a birth). It was sown
   again once in the five runs, at seed 902 before trial 201. The survivors act thresholds between 0.30 and 0.60, which a smoke
   target of 0.2 or 0.7 never puts more than 0.4 away, so they are never lost; most earn a reward of 0, so they are never
   chosen. Mean choosiness at rest at the end: 9.44, 7.62, 11.00, 7.41, 8.73, as sown (4 to 12). In the one run of 10⁶ trials
   (seed 900): final regret 0.866, 8 cells living in every window from trial 10,000 to 10⁶, no birth in 663,054 meetings
   (all refused), one sowing (the first), choosiness 9.44 throughout, the read-out acting on 312,770 trials. Read plainly:
   under the sown choosiness, an appeal of the mate's last reward refuses almost every meeting, and a population of a few
   cells that are never lost and never chosen holds itself without learning. That is reported as a finding about consent
   under the sown choosiness, not repaired: C stays as specified. The figures are in `SMOKE.md`.
4. *A rehearsal of `all.js`.* `node all.js --rehearse` runs the whole plan of section 4.5 through the same code as the real
   mode (the preflight of every arm, the queue two at a time under nice, the resume, the rerun of a crash with its
   `*.crash1.json` kept, the score at the worst after a second crash, the final listing), but on the smoke task at stream
   seeds 900 to 903 and 10⁴ trials, each run labeled with the task it stands in for, into an untracked folder. It never
   passes the wall of section 2, rule 3. A crash can be forced only in a rehearsal. `stats.js` reads a rehearsal's folder at
   the rehearsal's budget and seeds and says, above every table and beside the answer, that the answer means nothing. Two
   repairs came of it, neither touching a setting: a run's file is now written whole or not at all (written aside, then
   renamed), so that an interruption cannot leave a truncated file that a resume would take for done; and a run whose
   first attempt crashed before an interruption is resumed at its second attempt, so that its first crash is kept and the
   run is not given a third. What the rehearsal showed is in `SMOKE.md`.
