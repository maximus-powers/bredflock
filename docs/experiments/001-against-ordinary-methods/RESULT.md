# Experiment 001: result

**Status: the runs have been started; all 500 are complete, and the result is below the line.** It is written before the
first run, as [`PROTOCOL.md`](PROTOCOL.md) requires, to record what the runs use. Nothing above the line below may change once a run exists.

| | Commit | Date |
|---|---|---|
| The protocol as first registered | `3821fa8` | 2026-12-06 |
| The protocol with every amendment made before the first run, the harness, and the package the runs use | `c77efb7` | 2026-12-06 |

The amendments are the three dated sections at the end of the protocol. The author read the smoke result of the secondary
arm C (a host that names an appeal: under the sown choosiness its population does not breed) before the first run and chose
to run the experiment as registered, changing nothing.

The command, run from `harness/`: `node all.js --go` (500 runs of 10⁶ trials: Task A 13 arms, Task B 12 arms, 20 seeds each,
two at a time).

---

Everything below the line was written after the runs. Above it, only the second half of the status line changed. The sections
follow [`PROTOCOL.md`](PROTOCOL.md), section 8.

**The answer by the registered thresholds: yes, an engine for living systems** (Y1 holds, Y2 holds, Y3 holds, N1 fails, N2
fails; *B\** = B3). Read it with section 8 of this file, which says what that yes rests on. In short: the population F matched
the ordinary steady-state GA on the same genome (B6) over the whole of Task B, reacted faster than it in the first 2,000 trials
after a change and no faster after that (in the first 500 of those trials the no-heredity shadow S did as well as F, and S as
a whole passes Y2's bound too), lost to it on Task A, lost clearly to the sliding-window bandits on both tasks, did
not learn Task A's conjunction, and none of the three ideas the ablations isolate (extra genes, meeting by arrival order,
consent) did measurable work on the changing task.

## 1. The amendments

Every amendment was made on 2026-12-06, before any run of Task A or Task B: two in the text of section 4.3, and five dated
paragraphs at the end of [`PROTOCOL.md`](PROTOCOL.md). One paragraph each. The head above the line calls them "the three
dated sections"; that is an error, made before the first run and left standing because the head may not change. The protocol
has five dated paragraphs (`grep -c '^\*\*2026-12-06' PROTOCOL.md` prints 5).

**Section 4.3, in its own text.** F was redefined to follow the author's ruling on the boundary between the package and a
host's world: none of the origin world's rules (a price on rarity, income by what a cell carries, restocking with outsiders, a
changing flow, aging, a cost of holding energy) is in F, and those with a counterpart on these tasks form the secondary arm F+,
"origin-world tariffs". A second change removed a term for the time an act took from the package's pay (every act here took
one unit, so F is unchanged) and named S and I as the package's test builds.

**The default appeal (section 4.3, item 3).** The package's default appeal had been one less `kin`. Under the sown choosiness
of 4 to 12 a sown population could hardly breed (in the README's host 49,938 of 49,987 meetings were refused). It was replaced,
by a rule written down before any candidate was run, with an appeal of 1 for any mate and 0 for an exact copy. Consequence for
this experiment: in F, F+, S, I and P consent refuses only copies and choosiness acts on nothing, so their Price terms for
choosiness measure drift.

**The harness: every choice the sections leave open.** Fifteen readings, among them: streams made again from their seeds and
refused unless their SHA-256 matches `harness/streams.json`; an outcome with delay *d* delivered before the act of trial
*t* + *d* + 1; the trailing window of recovery lying wholly after the change, so the least recovery is 500; CMA-ES written in
plain JavaScript from Hansen's tutorial, because pycma could not be installed, with the tutorial's termination criteria and no
restarts; the parametric floor as ten runs of that code at seeds 901 to 910.

**The flow (section 4.6), found and frozen at 101.** The one calibration: F on the smoke task at stream seeds 900 to 904 held a
median of 49 living cells over trials 50,000 to 100,000 at a flow of 101, the value nearest 50. Every try is in
`harness/calibration.json`.

**The amendment after review.** Eleven items: the ablation P built as the package's fifth test build `{ anyone: true }`; Y2
judged on the regret after a change (*AR*, the mean regret over the 2,000 trials from a change on), not on recovery, because an
arm that learns little recovers at once; B7 kept as registered and named "CMA-ES, one run with the tutorial's termination
criteria, no restarts"; B4 kept in its registered reading, which explores nearly uniformly; the measures' band-based figures
reported with their coverage measured in a world with no selection, and only the Price terms read against chance; strand
floors scored as each arm read its strands; separate random sources for the measures and for B6's tournaments; exact tests with
ties; the wall of rule 3 named a guard and not an enforcement, since anyone can type `--experiment`, so that rule rests on the
record; a near copy of Task A that had been run under the old default appeal, stated; the calibration not redone.

The change of Y2 did not decide the answer. Y2 as first registered (commit `3821fa8`) was median *Rec*(F) ≤ 1.1 × median
*Rec*(GA); it would also have held, 1791.5 ≤ 1.1 × 2561.5 = 2817.65. It would also have passed uniform random (*Rec* 500, the
least possible) and the no-heredity shadow S (1272.5), which is the weakness the amendment named (`readings.js`, "What each
threshold admits").

**The third amendment: arm C and a rehearsal.** C is F with one sense a host may add, `earned` (the mate's last delivered
reward), named as the appeal, so that consent has something to act on. It is a host's choice, secondary, and enters no
threshold. Its smoke runs, read before the first run, showed a population that almost never bred; the author chose to run it
as registered. A rehearsal of `all.js` on the smoke task led to two repairs that touched no setting (a result file written
whole or not at all, and the resume of a run whose first attempt had crashed).

## 2. The command and the seeds

From `harness/`: `node all.js --go`. It runs, two at a time and each under `nice -n 10`,
`node run.js ARM TASK SEED 1000000 ../results/TASK-ARM-SEED.json --experiment` for Task A with the 13 arms B1 to B7, F, Fplus,
S, I, P and C, and Task B with the 12 arms other than B7, at stream seeds 1 to 20, each paired with method seed 10,000 plus the
stream seed (10,001 to 10,020). 500 runs of 10⁶ trials; the queue took 3,563 s. The figures at 10⁴ and 10⁵ are read from the
first trials of each run. The tables and the answer are printed by `node stats.js ../results`, the reference floors by
`node floors.js A ../results`, and the readings in sections 5 and 8 by `node readings.js ../results`, a file written after
the runs (it uses `stats.js`'s own tests and quantiles, and nothing it prints enters a threshold).

## 3. The tables

Median [first quartile, third quartile] over the 20 seeds. *R_A* is the mean regret over the last 10% of the budget, *DR* over
the whole budget, *AR* the median over a run's changes of the mean regret over the 2,000 trials from the change on, *Rec* the
median over a run's changes of the trials until the trailing 500 trials reach 90% of the level before the change (reported, not
judged; at least 500, at most 20,000). Regret is min(1, 4*e*), so 0 is perfect and uniform random scores about 0.75.

Regret and the three regret measures are printed to four significant digits, as `stats.js` prints them. *Rec* is printed
exactly: it is a quartile of medians of whole numbers, and some of its values lie exactly halfway between two four-digit
roundings, where `stats.js` (JavaScript's `toPrecision`) and the independent recomputation of section 7 (Python) round
differently. One regret cell has the same tie and is marked \*.

### Task A, a fixed signal: *R_A* at 10⁴, 10⁵ and 10⁶ trials

| Arm | 10⁴ | 10⁵ | 10⁶ |
|---|---|---|---|
| B1 uniform random | 0.7507 [0.7430, 0.7544] | 0.7510 [0.7490, 0.7540] | 0.7508 [0.7502, 0.7519] |
| B2 Thompson sampling | 0.04260 [0.03880, 0.04520] | 0.04111 [0.039335\*, 0.04200] | 0.03984 [0.03931, 0.04029] |
| B3 sliding-window Thompson sampling | 0.05010 [0.04265, 0.05380] | 0.08884 [0.08727, 0.09164] | 0.08803 [0.08757, 0.08828] |
| B4 sliding-window UCB (explores nearly uniformly) | 0.1075 [0.09685, 0.1146] | 0.2751 [0.2742, 0.2778] | 0.2728 [0.2720, 0.2733] |
| B5 (1+1)-ES | 0.2472 [0.2281, 0.3148] | 0.2468 [0.2281, 0.2736] | 0.2484 [0.2465, 0.2561] |
| B6 steady-state GA on the same genome | 0.1751 [0.1679, 0.1791] | 0.1687 [0.1596, 0.1734] | 0.1469 [0.1439, 0.1586] |
| B7 CMA-ES, one run with the tutorial's termination criteria, no restarts | 0.1494 [0.1431, 0.1626] | 0.1284 [0.1239, 0.1368] | 0.1274 [0.1243, 0.1372] |
| F the population | 0.1901 [0.1828, 0.1980] | 0.1802 [0.1759, 0.1843] | 0.1581 [0.1530, 0.1677] |
| F+ origin-world tariffs (secondary) | 0.1899 [0.1834, 0.1950] | 0.1803 [0.1770, 0.1845] | 0.1624 [0.1545, 0.1729] |
| S no-heredity shadow | 0.4897 [0.4692, 0.5079] | 0.4783 [0.4734, 0.4849] | 0.4809 [0.4787, 0.4819] |
| I inert genes | 0.1879 [0.1812, 0.2008] | 0.1856 [0.1831, 0.1871] | 0.1823 [0.1808, 0.1831] |
| P random pairing | 0.1892 [0.1802, 0.1925] | 0.1819 [0.1768, 0.1850] | 0.1558 [0.1512, 0.1776] |
| C a host that names an appeal (secondary) | 0.2106 [0.1947, 0.5874] | 0.1838 [0.1767, 0.5685] | 0.1713 [0.1517, 0.4764] |

\* Exactly 0.039335: `stats.js` prints 0.03934, the recomputation 0.03933.

**Reference floors on Task A** (section 5; `node floors.js A ../results`), the least expected regret on the noise-free target,
on a 200 × 200 grid for the two learned representations:

| Representation | Floor as registered | What it is |
|---|---|---|
| The bandit grid (B2 to B4) | 0.0400 | exact |
| The parametric policy (B5, B7) | 0.1200 | the best of ten CMA-ES runs; its point has *l* = *h* = 0.3, the constant act 0.3. **Not the least this policy can reach** (section 7): a point built by hand reaches 0.00453 |
| The strand genome (B6, F) | 0.1215 | the best of the 2,494 strands alive at the end of the F and B6 runs (from B6 at seed 7). The best strand found, not the least the genome can express |
| For scale: the constant act 0.3 (written after the runs) | 0.1200 | every context gets the threshold that is right outside the conjunction |

Against these, at 10⁶: B2 sits at its floor (0.03984); B3 is 0.048 above it and B4 0.233. B7 is 0.007 above the parametric
floor as registered and B5 0.128, both about 0.12 further above what the policy can reach. B6 is 0.025 above the strand floor,
P 0.034, F 0.037, F+ 0.041, I 0.061 and S 0.359. F, B6 and B7 all have more regret than the constant act 0.3.

### Task B, a changing signal, at 10⁴ trials (no change of regime yet: reported, not judged)

| Arm | *DR* | *AR* | *Rec* |
|---|---|---|---|
| B1 uniform random | 0.7528 [0.7501, 0.7574] | - | - |
| B2 Thompson sampling | 0.2835 [0.2685, 0.3360] | - | - |
| B3 sliding-window Thompson sampling | 0.2839 [0.2703, 0.3081] | - | - |
| B4 sliding-window UCB (explores nearly uniformly) | 0.3766 [0.3726, 0.3817] | - | - |
| B5 (1+1)-ES | 0.3406 [0.3153, 0.3555] | - | - |
| B6 steady-state GA on the same genome, with immigrants | 0.3482 [0.3358, 0.3684] | - | - |
| F the population | 0.3217 [0.2928, 0.3659] | - | - |
| F+ origin-world tariffs | 0.3187 [0.2903, 0.3481] | - | - |
| S no-heredity shadow | 0.4695 [0.4334, 0.5707] | - | - |
| I inert genes | 0.3154 [0.2921, 0.3634] | - | - |
| P random pairing | 0.3271 [0.3040, 0.3605] | - | - |
| C a host that names an appeal | 0.4238 [0.3330, 0.4756] | - | - |

### Task B at 10⁵ trials (four changes)

| Arm | *DR* | *AR* | *Rec* |
|---|---|---|---|
| B1 uniform random | 0.7614 [0.7586, 0.7673] | 0.7608 [0.7553, 0.7667] | 500 [500, 500] |
| B2 Thompson sampling | 0.4815 [0.4668, 0.4880] | 0.7197 [0.6566, 0.8037] | 6537 [4535.625, 8672.5] |
| B3 sliding-window Thompson sampling | 0.3038 [0.2943, 0.3141] | 0.5582 [0.5357, 0.5829] | 2313.5 [1920.125, 2493.875] |
| B4 sliding-window UCB (explores nearly uniformly) | 0.3838 [0.3801, 0.3864] | 0.4536 [0.4384, 0.4837] | 1115.5 [924.75, 1460.375] |
| B5 (1+1)-ES | 0.4811 [0.4276, 0.5348] | 0.5908 [0.5500, 0.7023] | 3585 [2530, 7493] |
| B6 steady-state GA on the same genome, with immigrants | 0.4206 [0.4000, 0.4456] | 0.6822 [0.6286, 0.7417] | 4148.75 [2426.125, 8417.125] |
| F the population | 0.4203 [0.3866, 0.4550] | 0.5955 [0.5207, 0.6731] | 2479.25 [1770.625, 5802.125] |
| F+ origin-world tariffs | 0.3979 [0.3794, 0.4193] | 0.5634 [0.5118, 0.5961] | 2271.75 [1131.625, 4476.375] |
| S no-heredity shadow | 0.5902 [0.5769, 0.6211] | 0.6733 [0.6299, 0.7423] | 8273.5 [3834.5, 11319.25] |
| I inert genes | 0.4022 [0.3855, 0.4390] | 0.6174 [0.5429, 0.7056] | 3573.25 [2306.875, 5219.625] |
| P random pairing | 0.4235 [0.3931, 0.4416] | 0.5697 [0.5348, 0.6801] | 3186 [1857.25, 4890.375] |
| C a host that names an appeal | 0.6184 [0.5751, 0.6450] | 0.7566 [0.6943, 0.7954] | 4001.5 [2404.75, 11588.125] |

### Task B at 10⁶ trials (49 changes): the budget the thresholds judge

| Arm | *DR* | *AR* | *Rec* |
|---|---|---|---|
| B1 uniform random | 0.7619 [0.7612, 0.7630] | 0.7574 [0.7563, 0.7581] | 500 [500, 500] |
| B2 Thompson sampling | 0.5853 [0.5773, 0.5935] | 0.7382 [0.7166, 0.7458] | 6198 [5448.25, 7475] |
| B3 sliding-window Thompson sampling | 0.3163 [0.3147, 0.3189] | 0.5735 [0.5605, 0.5877] | 2191.5 [2123.5, 2314.75] |
| B4 sliding-window UCB (explores nearly uniformly) | 0.3899 [0.3883, 0.3911] | 0.4550 [0.4469, 0.4609] | 1019.5 [974.5, 1081] |
| B5 (1+1)-ES | 0.6614 [0.5785, 0.7467] | 0.7309 [0.6433, 0.8779] | 1393 [765.25, 1722.5] |
| B6 steady-state GA on the same genome, with immigrants | 0.4339 [0.4243, 0.4452] | 0.6559 [0.6417, 0.6616] | 2561.5 [2291.25, 2929.5] |
| F the population | 0.4336 [0.4224, 0.4382] | 0.5556 [0.5455, 0.5764] | 1791.5 [1444, 2115.5] |
| F+ origin-world tariffs | 0.4068 [0.4009, 0.4154] | 0.5218 [0.4974, 0.5493] | 1398 [1266.75, 1757.25] |
| S no-heredity shadow | 0.6080 [0.5955, 0.6164] | 0.6555 [0.6408, 0.6740] | 1272.5 [920.75, 2081] |
| I inert genes | 0.4249 [0.4123, 0.4372] | 0.5553 [0.5412, 0.5869] | 1743 [1418.5, 2162.5] |
| P random pairing | 0.4286 [0.4178, 0.4373] | 0.5540 [0.5355, 0.5723] | 2022 [1504.5, 2304.75] |
| C a host that names an appeal | 0.6179 [0.5975, 0.6266] | 0.7372 [0.6958, 0.7501] | 1572.5 [1138.25, 2088.25] |

## 4. The tests of section 6, and the answer

One-sided, F lower, at 10⁶, as `stats.js` prints them. "Clearly beats" is a median at most 0.9 times the other's and an exact
one-sided Mann-Whitney *p* below 0.01. The Wilcoxon signed-rank test on the paired seeds is beside it and judges nothing.

| F against | Measure | Mann-Whitney U, *p* | Wilcoxon W, *p* | F clearly beats it |
|---|---|---|---|---|
| S | *R_A* | 400, 7.254e-12 | 210, 9.537e-7 | yes |
| S | *DR* | 400, 7.254e-12 | 210, 9.537e-7 | yes |
| S | *AR* | 399, 1.451e-11 | 210, 9.537e-7 | yes |
| S | *Rec* | 144, 0.9355 | 77, 0.8529 | no |
| I | *R_A* | 347, 1.246e-5 | 203, 1.812e-5 | yes |
| I | *DR* | 167, 0.8156 | 56, 0.9681 | no |
| I | *AR* | 195, 0.5585 | 94, 0.6629 | no |
| I | *Rec* | 204, 0.4627 | 108, 0.4636 | no |
| P | *R_A* | 199, 0.5160 | 116, 0.3506 | no |
| P | *DR* | 177, 0.7355 | 80, 0.8256 | no |
| P | *AR* | 174, 0.7612 | 56, 0.9681 | no |
| P | *Rec* | 229, 0.2225 | 140, 0.1012 | no |
| C | *R_A* | 247, 0.1055 | 155, 0.03186 | no |
| C | *DR* | 400, 7.254e-12 | 210, 9.537e-7 | yes |
| C | *AR* | 400, 7.254e-12 | 210, 9.537e-7 | yes |
| C | *Rec* | 164, 0.8364 | 81, 0.8159 | no |

The thresholds of section 7. *B\** is the arm of B1 to B6 with the lowest median *DR*: B1 0.7619, B2 0.5853, **B3 0.3163**,
B4 0.3899, B5 0.6614, B6 0.4339.

- **Y1 holds.** Median *DR*(F) 0.4336 ≤ 1.5 × 0.3163 = 0.4744 (F at 1.371 times B3).
- **Y2 holds.** Median *AR*(F) 0.5556 ≤ 1.1 × median *AR*(B6) 0.6559 = 0.7215 (F at 0.847 times B6).
- **Y3 holds.** F clearly beats S on *DR*: 0.4336 ≤ 0.9 × 0.6080 = 0.5472, *p* 7.254e-12.
- **N1 fails.** *R_A*(F) 0.1581 is not above 2 × 0.1469, and *DR*(F) 0.4336 is not above 2 × 0.4339.
- **N2 fails.** F clearly beats S on *R_A*: 0.1581 ≤ 0.9 × 0.4809 = 0.4328, *p* 7.254e-12.

**Yes: an engine for living systems (Y1 holds, Y2 holds, Y3 holds, N1 fails, N2 fails; B\* = B3).**

## 5. The secondary measures

Each is reported, none is judged. From `node readings.js ../results` unless said otherwise.

**F+ against F** (origin-world tariffs: an act tariff rising with age and with held energy, and a purse). Task A: no difference
(*R_A* 0.1624 against 0.1581, F+ lower at 9 of 20 seeds, MW *p* 0.67). Task B: F+ is lower on *DR* (0.4068 against 0.4336,
ratio 0.938, MW *p* 1.0e-4, lower at 19 of 20 seeds) and on *AR* (0.5218 against 0.5556, ratio 0.939, *p* 2.4e-4). Neither is
"clearly beats", because both ratios are above 0.9. *Rec* 1398 against 1791.5 (*p* 0.022).

**I and P against F.** On Task A, F clearly beats I (*R_A* 0.1581 against 0.1823, ratio 0.867) and is no different from P
(0.1581 against 0.1558, *p* 0.52 one way and 0.50 the other). On Task B neither differs from F on any primary measure in
either direction by the Mann-Whitney test that judges (*DR*: I 0.4249, P 0.4286; *AR*: I 0.5553, P 0.5540; the smallest
one-sided MW *p* either way is 0.19). The paired Wilcoxon test, which judges nothing, leans the other way in two places: I
lower than F on *DR* (*p* 0.035, I lower at 13 of 20 seeds) and P lower than F on *AR* (*p* 0.035, 14 of 20). If the ablations
differ from F at all on Task B, the paired data say they are slightly better, not worse.

**C against F.** On Task A, seven seeds (1, 3, 5, 8, 11, 12, 18) collapsed: their *R_A* is 0.4078 to 0.6489, births per run 4
to 7,456, and 0.990 to 1.000 of meetings refused. The other 13 seeds bred (76,728 to 87,713 births a run, 0.185 to 0.725 of
meetings refused) and their *R_A*, 0.1448 to 0.1824 with median 0.1557, does not differ from F's (*p* 0.21). On Task B every
seed fails: F is lower than C at all 20 seeds on *DR* (0.4336 against 0.6179) and on *AR* (0.5556 against 0.7372); C refused
0.88 of its meetings (median), was sown 14,063 times over the 20 runs (14,043 after the 20 first sowings), and its read-out acted 3,792,093 of the 20 × 10⁶
trials because no cell was free.

**The population arms.** Per run, median [quartiles] over 20 seeds, and totals over the 20 runs.

| | Task A F | F+ | S | I | P | C | Task B F | F+ | S | I | P | C |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Living, mean of the window closes | 75.45 | 71.80 | 69.34 | 75.09 | 75.13 | 74.56 | 69.84 | 67.13 | 60.53 | 70.88 | 69.11 | 56.03 |
| Living, least at a close | 66 | 62 | 58 | 66 | 64 | 62 | 25.5 | 27.5 | 2.5 | 24 | 25 | 2 |
| Births, total | 1,782,134 | 1,818,795 | 3,056,250 | 1,786,272 | 1,804,727 | 1,102,995 | 2,670,763 | 2,739,334 | 3,155,100 | 2,651,119 | 2,788,236 | 591,965 |
| Deaths by loss, total | 1,197,762 | 1,197,751 | 941,168 | 1,197,932 | 1,197,775 | 782,722 | 1,191,572 | 1,211,549 | 1,248,704 | 1,202,208 | 1,199,157 | 519,685 |
| Deaths by starvation, total | 583,878 | 620,630 | 2,114,698 | 587,868 | 606,486 | 319,804 | 1,497,613 | 1,552,729 | 2,169,924 | 1,467,678 | 1,606,846 | 774,169 |
| Sowings, total (the first included) | 20 | 20 | 20 | 20 | 20 | 20 | 398 | 526 | 5,294 | 405 | 384 | 14,063 |
| Trials acted by the read-out, total | 0 | 0 | 0 | 0 | 0 | 462,650 | 35,195 | 29,107 | 463,394 | 43,843 | 39,637 | 3,792,093 |
| Births per meeting | 0.0949 | 0.0968 | 0.160 | 0.0950 | 0.0960 | 0.0863 | 0.143 | 0.147 | 0.171 | 0.143 | 0.149 | 0.0365 |
| Refusals per meeting | 9.1e-5 | 6.9e-5 | 1.0e-4 | 5.3e-5 | 3.9e-5 | 0.5715 | 1.3e-3 | 1.2e-3 | 1.3e-4 | 1.3e-3 | 9.6e-4 | 0.884 |
| Poor pairs per meeting | 0.905 | 0.903 | 0.840 | 0.905 | 0.904 | 0.342 | 0.855 | 0.852 | 0.829 | 0.855 | 0.850 | 0.0818 |
| Strand length at 10⁴ | 2.30 | 2.45 | 2 | 2.39 | 2.35 | 2 | 2.56 | 2.21 | 2 | 2.80 | 2.20 | 2 |
| Strand length at 10⁵ | 5.62 | 6.22 | 2 | 5.89 | 6.52 | 4.71 | 5.08 | 7.01 | 2 | 5.74 | 6.42 | 2 |
| Strand length at the end | 7.93 | 8.00 | 2 | 7.99 | 8.90 | 8.46 | 5.89 | 5.06 | 2 | 4.65 | 5.34 | 2 |
| Choosiness at rest, end | 8.00 | 8.00 | 8.03 | 8.00 | 8.00 | 7.64 | 6.12 | 8.00 | 8.05 | 7.28 | 6.61 | 6.81 |
| Seconds per run | 34.8 | 34.6 | 8.5 | 33.0 | 32.6 | 30.3 | 35.0 | 36.7 | 10.1 | 36.1 | 36.5 | 12.2 |

Living cells are read at each of the 100 window closes. On Task A no population arm was sown again after its first sowing in
any run. The population lived at about 70 to 75 cells, not the "about 50" of section 9: the flow was calibrated on the smoke
task, where F held 49.

**The Price terms against the full neutral shadow** (19 and 19 shadows a window, closed every 10,000 trials; S has none). Each
cell is the share of windows in which the term lay outside the window shadows' band. In a world with no selection
([`measures.md`](../../measures.md), section 7) the selection terms lay outside in 0.097 to 0.119 of windows and the
transmission terms in 0.004 to 0.043. On Task B a window with no band is left out (F has bands in 1,730 of 2,000).

| | Task A F | F+ | I | P | C | Task B F | F+ | I | P | C |
|---|---|---|---|---|---|---|---|---|---|---|
| Strand length, selection | 0.100 | 0.086 | 0.099 | 0.093 | 0.077 | 0.182 | 0.156 | 0.206 | 0.163 | 0.157 |
| Strand length, transmission | 0.310 | 0.324 | 0.285 | 0.291 | 0.173 | 0.249 | 0.223 | 0.265 | 0.227 | 0.134 |
| Choosiness, selection | 0.054 | 0.044 | 0.068 | 0.066 | 0.056 | 0.142 | 0.142 | 0.159 | 0.144 | 0.238 |
| Choosiness, transmission | 0.085 | 0.111 | 0.104 | 0.092 | 0.057 | 0.178 | 0.223 | 0.199 | 0.173 | 0.103 |

Read with the amendment on the default appeal: in F, F+, I and P choosiness acts on nothing, so its terms there measure drift.
On Task A, strand length's selection term is at chance (0.100), and its transmission term lies outside the band in 620 of 2,000
windows, 613 of them below it. Summed over a run, the selection term on strand length is negative in all 20 F runs on Task A
(median −6.425) and transmission is positive in all 20 (median 12.53). These sums have no measured coverage and are
descriptive only. Read plainly: on Task A strands grew by how they were passed on, and less than they grow in the shadows; no
window shows them selected for. On Task B every term leaves its band more often than in the world with no selection, in every arm (0.103 to 0.265).
On Task B the selection term on strand length is beyond chance, and mostly below its band: for F outside in 314 of 1,730
windows (0.182), 221 of them below, and summed over a run it is negative in 19 of 20 runs (median −3.992); F+ 164 of 247
outside windows below (20 of 20 runs negative), I 253 of 353 (20 of 20), P 196 of 281 (19 of 20), C 113 of 181 (19 of 20). On
the changing signal longer strands were selected against.

**The other band-based measures**, as the share of windows in which the figure lay inside its band, beside the share measured
in a world with no selection ([`measures.md`](../../measures.md), section 7; the amendment after review, item 5). S has no
measures. None of these is read as beyond chance: windows of a run are not independent, the no-selection world is another
world, and teams lies outside in every window by construction.

| Figure | Inside, no selection | Task A F | F+ | I | P | C | Task B F | F+ | I | P | C |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Choosiness, mean | 0.577 to 0.889 | 0.989 | 0.958 | 0.973 | 0.941 | 0.959 | 0.923 | 0.916 | 0.921 | 0.935 | 0.798 |
| Strand length, mean | 0.577 to 0.889 | 0.048 | 0.069 | 0.056 | 0.079 | 0.323 | 0.722 | 0.774 | 0.739 | 0.732 | 0.894 |
| Choosiness, sd | 0.857 to 0.923 | 0.932 | 0.951 | 0.975 | 0.921 | 0.946 | 0.903 | 0.903 | 0.910 | 0.914 | 0.869 |
| Strand length, sd | 0.857 to 0.923 | 0.902 | 0.911 | 0.891 | 0.911 | 0.834 | 0.864 | 0.863 | 0.875 | 0.881 | 0.850 |
| Choosiness, aligned | 0.841 to 0.888 | 0.893 | 0.889 | 0.907 | 0.898 | 0.888 | 0.867 | 0.872 | 0.880 | 0.871 | 0.814 |
| Strand length, aligned | 0.841 to 0.888 | 0.873 | 0.885 | 0.879 | 0.871 | 0.874 | 0.870 | 0.874 | 0.855 | 0.857 | 0.844 |
| Takeover | 0.782 | 0.915 | 0.909 | 0.916 | 0.921 | 0.917 | 0.825 | 0.810 | 0.812 | 0.847 | 0.821 |
| Change | 0.979 to 0.989 | 0.940 | 0.942 | 0.946 | 0.932 | 0.964 | 0.950 | 0.966 | 0.965 | 0.958 | 0.949 |
| Novelty | 0.979 to 0.989 | 0.987 | 0.983 | 0.982 | 0.986 | 0.993 | 0.977 | 0.978 | 0.983 | 0.975 | 0.988 |
| Complexity | 0.979 to 0.989 | 0.542 | 0.534 | 0.545 | 0.541 | 0.673 | 0.944 | 0.949 | 0.947 | 0.946 | 0.943 |
| Ecology | 0.708 | 0.420 | 0.511 | 0.535 | 0.493 | 0.435 | 0.920 | 0.927 | 0.930 | 0.916 | 0.823 |
| Teams | 0.000 | 0.137 | 0.145 | 0.101 | 0.111 | 0.105 | 0.321 | 0.351 | 0.334 | 0.333 | 0.393 |

Each cell is over 2,000 windows (the 100 closes of 20 runs) except the aligned rows, which leave out windows with nothing to
rank. Described, not judged: on Task A mean strand length lay inside its band (set by the run's shadows) in about 0.05 of
windows, far under the no-selection world's least of 0.577, and complexity and ecology lay inside less often than there too;
on Task B the same figures lie near or above the no-selection shares. This fits strands growing less than in the shadows (the
transmission term above), but it is a description and not a test.

**Regret over time** (median over seeds of the mean regret in each stretch of the run; every arm is in `readings.js`'s output,
and the regret of every 10,000 trials of every run is in `results-summary.json`). Task A, from [0, 10⁴) to [5 × 10⁵, 10⁶): F
0.1996 to 0.1585, still falling at the end; B6 0.2100 to 0.1500; B7 0.2595 to 0.1274; P 0.2018 to 0.1612; I 0.2012 to 0.1823.
Task B: B2, which never forgets, rises from 0.2835 to 0.6133; B5 from 0.3406 to 0.8022; B3 holds at 0.28 to 0.32; F and B6 lie
between 0.42 and 0.45 after the first 10⁴ trials.

**The baselines' own ends.** B7 stopped by the tutorial's Stagnation criterion at every seed, between trials 29,520 (seed 2) and
65,349 (seed 16), and its last mean then acted for 93.5% to 97.0% of the run. Each seed's criterion and trial of ending, as the
amendment after review (item 3) requires:

| Seed | Criterion | Trial | Generation | Seed | Criterion | Trial | Generation |
|---|---|---|---|---|---|---|---|
| 1 | Stagnation | 50,878 | 259 | 11 | Stagnation | 50,856 | 259 |
| 2 | Stagnation | 29,520 | 150 | 12 | Stagnation | 34,618 | 176 |
| 3 | Stagnation | 50,120 | 255 | 13 | Stagnation | 37,535 | 191 |
| 4 | Stagnation | 32,439 | 165 | 14 | Stagnation | 54,961 | 280 |
| 5 | Stagnation | 40,183 | 204 | 15 | Stagnation | 40,516 | 206 |
| 6 | Stagnation | 38,717 | 197 | 16 | Stagnation | 65,349 | 333 |
| 7 | Stagnation | 31,524 | 160 | 17 | Stagnation | 45,972 | 234 |
| 8 | Stagnation | 53,623 | 273 | 18 | Stagnation | 49,791 | 254 |
| 9 | Stagnation | 38,320 | 195 | 19 | Stagnation | 33,687 | 171 |
| 10 | Stagnation | 61,072 | 311 | 20 | Stagnation | 43,430 | 221 |

B5 on Task A held a success rate of 0.20 at every seed; on Task B its step
size ended at the bound of 10 in 10 of 20 seeds, its success rates were 0.26 to 0.73 (ties count as successes under the
registered rule "not lower"), its regret over the last 400,000 trials was 0.8649, and 5 seeds have a *DR* above uniform
random's median. B5 enters the thresholds only through *B\**, a minimum, so it cannot favor F. B4, as the amendment says,
explores nearly uniformly.

**Wall-clock**, median seconds a run. Task A: B1 0.1, B2 0.5, B3 0.7, B4 0.3, B5 0.2, B6 0.7, B7 0.2, F 34.8, F+ 34.6, S 8.5,
I 33.0, P 32.6, C 30.3. Task B: B1 0.1, B2 0.5, B3 0.7, B4 0.3, B5 0.2, B6 14.0, F 35.0, F+ 36.7, S 10.1, I 36.1, P 36.5,
C 12.2.

## 6. The per-seed outputs

**Section 8, item 6 ("every per-seed output, as files") is not yet met.** The 500 result files, one a run, are 87 MB and are
not in the repository. They exist as one archive, `experiment-001-results.tar.gz` (42 MB, SHA-256
`114be3d57cdf77bb047458bac59c5e87d08ffc34525873c37159fecb8799af9f`), which unpacks to `results/`, but that archive is not
published anywhere yet: it is not tracked and is attached to no release. Until it is published beside this file (as a release
asset or a tracked large file), no result here should be cited as reproducible from published files.

Kept here is [`results-summary.json`](results-summary.json), written by `node harness/summarize.js` after the runs:
for every run its arm, task, stream and method seeds, stream checksum, crash (none), wall-clock seconds, every primary figure
at every budget exactly as stored, each change's trial, recovery and regret after it, the mean regret of every 10,000 trials,
the secondary counts (the arm's report without its strands, each window's counts, and the Price terms with their bands), and
two hashes: the SHA-256 of the full file, and the SHA-256 of its text with the one wall-clock field written as `null`. In a
revision of this write-up it was extended, also after the runs, with each Task B change's mean regret over the spans after it
that section 8 splits by (`afterSpans`), and the strands alive at the end of every F and B6 run (`strands`, which the strand
floor reads), so that those readings can be recomputed from the repository. What it still leaves out is the regret of every
100 trials; *Rec*, and the bounds check on it in section 7, need the full files.

The full files are reproduced by the command of section 2 for any single run, from `harness/`:
`nice -n 10 node run.js ARM TASK SEED 1000000 OUT --experiment`. A run made again is identical to the stored file in every
field but its wall-clock seconds, so it matches the second hash and not the first; the archived files match the first.
`node summarize.js --check FILE...` checks either. Twelve runs were made again this way after the experiment, one at a time:
A-F-07, B-F-02, A-B6-13, B-B6-04, B-B3-05, A-S-17, B-P-11, A-C-03, B-B5-19, A-B7-09, B-I-15 and A-Fplus-08. All twelve match
the stored files but for their seconds.

## 7. Faults, reruns and crashes

**Crashes: none.** All 500 runs ended cleanly on their first attempt; no `*.crash1.json` exists and no run was scored at the
worst value. No run was made again under section 2, rule 6.

**An independent recomputation** of the primary measures from the stored regret blocks, written in another language from the
protocol's text and not from `stats.js`, is not published with this file (nor are the twelve reruns of section 6 as files;
`summarize.js --check` and the command there make them again). It gives every table cell above to four significant digits (largest difference from the
stored figures 2.2e-12), the same sixteen tests and the same answer. It cannot recompute *Rec* exactly, because the files keep
regret summed over blocks of 100 trials; it checked all 11,760 stored recoveries against the bounds those blocks allow and found
none outside them. The cells where it and `stats.js` print a different last digit are exact half-way values (section 3).

**No fault was found in the harness's code or in the statistics.** Three statements the protocol makes do not hold as written.
None touches a run, a primary figure or a threshold. They are reported here and not repaired, since nothing in the protocol or
the harness may change after the first run. None is ruled a fault of the harness under section 2, rule 1, so nothing is run
again: in each case the harness did what was registered, and no arm, primary measure or threshold reads the figure. What was
registered was weaker than its own description, and that is stated here.

1. *The parametric floor is not "the least expected regret" the policy can reach* (section 5). `floors.js`, by the registered
   method, reports 0.12000; its best point has *l* = *h* = 0.3, which is the constant act 0.3. The policy with *l* 0.3, *h* 0.8
   and both gates cut at the target's edges (*x* 0.6, *y* 0.3) scores 0.01911 at gate slope 100 and 0.00453 at slope 400, in
   normalized coordinates *z* = (−1, 1.5, 80, −96, −80, 48), scored by `floors.js`'s own grid (`readings.js` prints both). The
   registered floor is a local optimum of the search.
2. *The strand floor is the best strand found* (0.1215), not the least the genome can express. The best living strand of each F
   run scores 0.1228 at all 20 seeds, and the median living strand of a run 0.137 to 0.178.
3. *The population is not "about 50"* (section 9): it lived at 70 to 75 on both tasks, because the flow was calibrated on the
   smoke task.

## 8. What this shows and what it does not

**The registered answer is yes.** By section 1 that means an engine for a population that lives inside a running system and
adapts while it runs, worth publishing in that narrow form. What follows is what the yes rests on, read from the same runs.

**The thresholds' tolerances.** Y1 allows F a factor of 1.5 over *B\**. F's *DR* is 1.371 times B3's. The ordinary GA, B6, is
at 1.372, and F+, I, P and B4 also pass: Y1 cannot tell the population from the ordinary GA or from its own ablations. Y3 and
N2 compare F with S, whose children are drawn fresh from the sowing and whose strands stay at two genes. B6 clears the same
bar (*DR* 0.4339 against S's 0.6080, ratio 0.714; *R_A* 0.1469 against 0.4809, ratio 0.306; both *p* 7.25e-12). So Y1, Y3 and
N2 show that F learns something heredity gives and that it is not far behind the best baseline; they do not show that F's
axioms add anything to ordinary selection.

**What Y2 admits.** Y2's bound is 1.1 × B6's median *AR*, 0.7215. It admits B3, B4, B6, F, F+, I, P and also S, the shadow with
no heredity: S's *AR* is 0.6555 against B6's 0.6559 (ratio 0.999; MW *p* 0.80 one way and 0.21 the other). Over the 2,000
trials after a change, a population with no heredity does as well as the GA that Y2 sets F against.
F is clearly better than S on *AR* (0.5556 against 0.6555, MW *p* 1.45e-11), but not in the first 500 trials: there F and S are
equal (0.6875 against 0.6925, MW *p* 0.47, F lower at 12 of 20 seeds), and both are clearly better than B6 (S against B6: 0.6925
against 0.7941, *p* 9.2e-6). In those 500 trials B6's median, 0.7941, is above uniform random's 0.7578 (uniform random lower at
13 of 20 seeds, MW *p* 0.054). So part of F's edge over B6 in Y2's window comes from B6 being slow, and a population with no
heredity has that part too. F's own lead over S begins after 500 trials (500 to 1,000: 0.5610 against 0.6490; 1,000 to 2,000:
0.5007 against 0.6431; both *p* 7.25e-12).

**Which baseline is *B\****. B3, sliding-window Thompson sampling. It clearly beats F on *DR* (0.3163 against 0.4336, ratio
0.729, lower at 20 of 20 seeds), and in the settled part of each regime, 2,000 to 20,000 trials after a change, it holds 0.2879
against F's 0.4004. B4, which explores nearly uniformly, also clearly beats F on *DR* (ratio 0.899) and on *AR* (0.4550
against 0.5556). On *AR*, F is not clearly better than B3 (0.5556 against 0.5735, *p* 0.048). F beats B2, which never forgets,
B5 and B1. On a changing signal over a grid of contexts, the sliding-window bandits are the better tool.

**F against the same genome under ordinary selection (B6).** Y2 is the one threshold that separates them, and F passes it with
room: *AR* 0.5556 against 0.6559, ratio 0.847, MW *p* 2.2e-10, lower at 20 of 20 seeds and at 693 of 980 changes; it would hold
with no tolerance. But the whole gain lies in the first 2,000 trials after a change, the window *AR* measures (its length was
fixed before any run, from the window recovery uses). By trials since the change, F against B6: 0 to 500, 0.6875 against
0.7941; 500 to 1,000, 0.5610 against 0.7120; 1,000 to 2,000, 0.5007 against 0.5592; 2,000 to 20,000, 0.4004 against 0.4022
(MW *p* 0.47). F reacts faster and settles no lower. Over the whole run they are equal: *DR* 0.4336 against 0.4339 at 10⁶ (MW
*p* 0.17; the paired Wilcoxon *p* 0.0053 for a shift of −0.0064) and 0.4203 against 0.4206 at 10⁵. *Rec* agrees with the
faster reaction (1791.5 against 2561.5, *p* 2.6e-5). On Task A, B6 is lower than F at every budget: 0.1751 against 0.1901 at
10⁴, 0.1687 against 0.1802 at 10⁵, 0.1469 against 0.1581 at 10⁶, with F lower at only 3, 1 and 3 seeds of 20. On the fixed
signal the axioms cost about 7% to 9% of regret against the same genome under tournament selection. This experiment does not
say which part of F gives the faster reaction; the ablations below say it is not the extra genes and not meeting by arrival.
Two explanations that are not the axioms are not excluded (reasoning written after the runs, not measured). The first is size:
F lived at a mean of 69.84 cells on Task B, against B6's fixed 50 strands. The second is B6's registered memory (section 4.2):
a strand is scored on its last 10 outcomes and acts once every 50 trials in round robin, so its score covers about 500 trials,
and one child replaces a strand every 10 arrivals. A GA that judges on about 500 trials of the old regime would be slow in
the first 500 trials after a change, which is where B6 sits above uniform random. Neither was varied, so neither is tested.

**Task A.** F loses to B2 and B3 at every seed, to B6 at 17 of 20 seeds, and to B7 (0.1274 against 0.1581, *p* 2.0e-8; B7 is one run of CMA-ES with
the tutorial's termination criteria and no restarts, and this is not a result against CMA-ES in general). Section 7 expected
F to lose to the bandits and CMA-ES here. It beats B4, B5, B1 and S. No arm that searches the strand genome or the parametric
policy learned the conjunction: F, B6 and B7 all have more regret than the constant act 0.3 (0.1200), and the best living
strand of every F run scores 0.1228. F's regret was still falling at the end of the run (0.1734 over trials 10⁵ to 5 × 10⁵,
0.1585 over the last half), so 10⁶ trials is not shown to be its limit.

**What the ablations say about the method's own ideas.**
- *Extra genes (I).* F clearly beats inert genes on Task A (0.1581 against 0.1823, ratio 0.867), so the genes beyond the sown
  ones do lower regret on the fixed signal, by about 13%, though not by expressing the conjunction they were given to express.
  On Task B they buy nothing (*DR* *p* 0.82; I's median, 0.4249, is below F's). On strand length the Price selection term is at
  chance on Task A and its sum over a run is negative in all 20 F runs: longer strands were not selected for. On Task B it is
  beyond chance and negative (outside its band in 0.182 of windows, 221 of the 314 below it; negative in 19 of 20 runs):
  longer strands were selected against.
- *Meeting by arrival order (P).* Random pairing equals arrival order on every primary measure of both tasks, in both
  directions. By section 7's own words, meeting by arrival order is a convenience and not a mechanism on these tasks.
- *Consent.* Under the package's default appeal consent refused 9.1e-5 of F's meetings on Task A and 1.3e-3 on Task B. Births
  were limited by the economy (0.905 and 0.855 of meetings were pairs too poor to pay), so F tested no consent mechanism. Arm C
  gave consent something to act on, the mate's last reward, under the sown choosiness, and consent then broke the population:
  7 of 20 Task A seeds collapsed to a few cells that almost never bred, and every Task B seed did worse than F, near the
  no-heredity shadow (*DR* 0.6179 against S's 0.6080). Where C bred, it did no better than F. Nothing in this experiment
  supports consent as a mechanism that helps a population learn.
- *The origin world's tariffs (F+)* gave about 6% lower *DR* and *AR* on Task B, at 19 of 20 seeds, short of "clearly beats",
  and nothing on Task A. They are a host's world, not the package's default.

**What section 9 already said this cannot settle, and still cannot.** Two tasks, both with a signal from outside the
population: the theory suggests this is not where such a population would do best, and a yes here is a yes for the narrow
engine, not evidence of a general learner. The origin question, whether aligned credit fixes the conflict between levels, is
untouched. Neither representation expresses the target exactly, and the floors that were meant to measure that are weaker
than registered (section 7). One population size, which turned out to be 70 to 75 and not 50, and one delay range: a
different size or delay could change every comparison above. Twenty seeds a cell, one machine, and one implementation of
each baseline; B7 is one run of CMA-ES as specified, and the check of `cma.js` against published evaluation counts
(amendment, item 10) is still owed.

**In one paragraph.** By its registered thresholds the population is an engine for living systems. The thresholds were
lenient, and the margin by which it passes the strict one, Y2, comes from reacting faster in the first 2,000 trials after a
change; in the first 500 of them a population with no heredity reacts as fast, and that shadow passes Y2's bound as well.
After 2,000 trials, and over the whole run, it is no better than an ordinary steady-state GA on the same genome, and on the
fixed signal it is worse. Its larger population and the GA's registered memory of about 500 trials are not excluded as the
cause of its faster reaction. Sliding-window bandits beat it on both tasks. Of its own ideas, extra genes helped a little on the
fixed signal only, meeting by arrival did nothing measurable, and consent either did nothing (the default appeal) or broke the
population (a named appeal).
