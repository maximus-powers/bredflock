# Smoke runs of the harness

**These are not evidence.** They were run on the smoke task (PROTOCOL.md 3.3) only, to see that each arm runs, repeats from
its seeds and reads the same stream as every other arm. Nothing here may be read as a result of experiment 001, and nothing
here changed a setting, except the one calibration of 4.6, which is recorded in the protocol's amendments.

Measured on 2026-12-06 on a shared machine (load average 6 to 9), every run under `nice -n 10`, one process at a time, and
measured again the same day after the repairs of the review (the protocol's amendment after review; load average 12 to 18): the
table, the 10⁶ column and the floors below are from that second pass. Between the two passes the regret of every arm but B6
was identical, trial block for trial block, in each arm's 10⁶ run at seed 900; B6's changed because its tournaments now draw
from a source of their own, and P ran for the first time.
Commands, from `harness/`: `node smoke.js 100000` (the table), `node smoke.js time` and `node run.js B7 smoke 900 1000000 ...`
(the full-length column), `node floors.js smoke ../smoke` (the floors). The outputs are in `smoke/`.

## Each arm, stream seeds 900 to 904, 10⁵ trials

Medians over the five seeds. *R* is the mean regret over the last 10% of the budget, *DR* over the whole budget. Every arm
that ran gave identical output when run again at seed 900, and every arm read the stream with the same checksum at each
seed.

| Arm | *R* at 10⁴ | *DR* at 10⁴ | *R* at 10⁵ | *DR* at 10⁵ | *R* at 10⁵, range | Seconds, 10⁵ | Seconds, 10⁶ (seed 900) |
|---|---|---|---|---|---|---|---|
| B1 uniform random | 0.7526 | 0.7545 | 0.7522 | 0.7530 | 0.7460 to 0.7551 | 0.02 | 0.1 |
| B2 Thompson | 0.1048 | 0.1309 | 0.1018 | 0.1044 | 0.0988 to 0.1037 | 0.06 | 0.6 |
| B3 sliding-window Thompson | 0.1198 | 0.1549 | 0.1496 | 0.1494 | 0.1471 to 0.1534 | 0.08 | 0.8 |
| B4 sliding-window UCB | 0.1754 | 0.3242 | 0.3264 | 0.3261 | 0.3251 to 0.3294 | 0.03 | 0.3 |
| B5 (1+1)-ES | 0.6441 | 0.6690 | 0.6237 | 0.6407 | 0.6148 to 0.6336 | 0.02 | 0.2 |
| B6 steady-state GA | 0.5387 | 0.5581 | 0.5433 | 0.5399 | 0.5363 to 0.5511 | 0.05 | 0.9 |
| B7 CMA-ES, one run | 0.5255 | 0.5904 | 0.5121 | 0.5233 | 0.1160 to 0.5244 | 0.02 | 0.2 |
| F | 0.5852 | 0.5671 | 0.5895 | 0.5832 | 0.5836 to 0.6053 | 5.0 | 57.2 |
| F+ | 0.5615 | 0.5706 | 0.5838 | 0.5815 | 0.5371 to 0.5878 | 5.0 | 59.8 |
| S | 0.7506 | 0.7454 | 0.7450 | 0.7477 | 0.7419 to 0.7467 | 0.8 | 9.4 |
| I | 0.5548 | 0.5647 | 0.5645 | 0.5627 | 0.5494 to 0.5680 | 5.8 | 120.7 |
| P | 0.5628 | 0.6105 | 0.5860 | 0.5869 | 0.5305 to 0.5973 | 5.2 | 51.3 |
| C, a host's choice | 0.7918 | 0.7873 | 0.7845 | 0.7855 | 0.7163 to 0.8642 | 0.3 | 4.7 |

- **B1 against its analytic value.** With *a* uniform, the expected regret is 0.75 when *t\** = 0.7 and 0.08 + 0.125 + 0.55 =
  0.755 when *t\** = 0.2; the two are equally likely, so 0.7525. Measured: 0.7530 at 10⁵ (median of five seeds) and 0.7525 at
  10⁶ (seed 900). The bandits are well under it, near the bandit grid's floor of 0.1.
- **The floors on the smoke task.** Bandit grid 0.1, exact (five of the 25 bins are split in half between 0.7 and 0.2, and the
  best arm there loses 0.5). Parametric policy 1.6 × 10⁻⁶. Strand genome 0.415, the best of the 116 strands alive at the end
  of the 10⁶ runs of F and B6 at seed 900, each scored as its arm read it (a strand of F with its cell's own `age` and `rich`).
- **P runs** on the package's test build `{ anyone: true }`. In its 10⁶ run at seed 900: 135,351 births in 986,604 meetings,
  2 refused, one sowing, 64 living at the end, strands 13.6 genes long; F's run beside it had 114,801 births in 989,113
  meetings, 14 refused, 66 living, 10.8 genes.
- **B7 ends early.** With the tutorial's termination criteria, B7 ended by stagnation at generation 258 (trial 50,697 of
  seed 900), and its mean acted from then on. Before those criteria were added, the full-length smoke run at seed 900 crashed
  at trial 278,097: the condition number of its covariance passed 10¹⁴ near generation 1,150, reached 10¹⁶ by 1,400, and at
  generation 1,422 its step size became infinite. That was a fault of the harness, found here, and fixed by implementing the
  tutorial's criteria. At seed 902 it found the target before it stopped. It is kept as registered, one run with no restarts,
  and is named that way wherever it is reported (the protocol's amendment after review, item 3).
- **The population on the smoke task** (end of the 10⁵ runs, seeds 900 to 904): F living 46, 47, 39, 64, 50, strand length
  median 16.3, choosiness 10.7; F+ 40, 36, 60, 47, 41; S 40, 47, 36, 39, 44, strand length 2.0; I 33, 22, 28, 32, 35, strand
  length 23.2, and the read-out acted on 2 to 10 trials; P 48, 42, 68, 47, 42, strand length 15.9. None was sown again after its first sowing. In the 10⁶ run at seed
  900, F held 73 living at trial 500,000 and 66 at the end, its strands 10.8 genes long; I's strands reached 54.9 genes and
  its population 22.

- **C, a host that names an appeal** (added by the third amendment; a host's choice, not the package's default). Run by
  the same `run.js` on the same seeds after the other rows (load average about 8), with a script of its own that prints the
  census, not by `smoke.js`; its outputs are `smoke/summary-C-100000.json` and `smoke/full-C-900.json`. It repeated exactly
  at seed 900 and read the same checksum as every other arm. Its population does not learn: births 0, 1, 3, 0 and 3 in the
  five runs of 10⁵, every meeting but those refused (an appeal of 0 is a mate whose last reward was 0, and choosiness stays as
  sown, 7.4 to 11.0); within 500 trials it falls to 8, 4, 3, 8 and 2 cells that act thresholds between 0.30 and 0.60, are
  never lost on this target and are never chosen, and it holds at that size to the end. It was sown again once (seed 902).
  In the 10⁶ run at seed 900: 8 living in every window, no birth in 663,054 meetings, the read-out acting on 312,770 trials.
  Its final regret at 10⁵ is above uniform random's 0.7525 at three of five seeds. It is reported as found, and C stays as specified.

## The rehearsal of `all.js`

`node all.js --rehearse` (third amendment, item 4): the whole plan of 100 runs (Task A's 13 arms and Task B's 12, each at
stream seeds 900 to 903 of the smoke task, 10⁴ trials), two at a time under `nice -n 10`, into an untracked folder. Run on
2026-12-06, load average about 8:

- **Interrupted and resumed.** Started with `REHEARSE_CRASH_ONCE=A-F-901 REHEARSE_CRASH_TWICE=B-P-902`, killed (the queue and
  its two runs) after 40 runs were listed, about 6 s in, and started again with the same command: it found 40 of 100 done,
  ran the 60 left in 11.8 s, and listed `{"done":98,"crashed once":1,"crashed twice":1}`, no run missing.
- **One crash.** A-F-901 crashed at trial 5,000 in its first attempt. Its file was kept as `A-F-901.crash1.json` (regret 1
  from trial 5,000), and the second attempt ran clean and stands.
- **Two crashes.** B-P-902 crashed at trial 5,000 in both attempts. The first is kept as `*.crash1.json`; the second stands,
  each of its trials from 5,000 on at regret 1, and the run is listed and counted in P's figures.
- **Uninterrupted, no crash:** 100 runs in 16.9 s of wall-clock, 41.7 s of user time, preflight included.
- **`node stats.js` on the rehearsal's folder** printed every table, F against S, I, P and C, and the one-line answer,
  without error, each under the warning that it is a rehearsal on the smoke task and means nothing.

## Cost of the 500 runs

The 40 runs added by C cost little more on the smoke task, where its population stays at a few cells (4.7 s for 10⁶ trials
at seed 900), and as much as F if on Task A or B it holds about 50 cells (57 s). Each run also spends well under a second
starting its process and making its stream (0.08 s for one stream). So the 500 runs are about 12,100 + 200 to 2,300 s of one
core, about 1.7 to 2.0 hours at two at a time, on a machine loaded as the reckoning below was.

### Cost of the 460 runs, as first reckoned

From the 10⁶ column of the second pass: one seed of Task A costs about 302 s with all twelve arms, almost all of it F, F+, S,
I and P, and Task B the same less B7. So 20 seeds of both tasks are about 12,100 s of one core, plus about 0.3 s a process: at
two at a time, about 1.7 hours. This is a reckoning from one smoke seed on a loaded machine (load average 12 to 18): Task A and
Task B may hold larger populations or longer strands than the smoke task, and I, whose inert genes grow its strands, is the
slowest. One full run of F peaked at 479 MB of memory (first pass).
