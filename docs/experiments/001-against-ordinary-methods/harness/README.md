# The harness of experiment 001

Built to [`PROTOCOL.md`](../PROTOCOL.md) and its amendments before the first run. Every command is run from this folder.

| File | What it is |
|---|---|
| `streams.js` | The tasks of section 3 as streams made from the stream seed, checked against `streams.json`. `node streams.js --pin` writes the pins once. |
| `shared.js` | The two representations of 4.1: the parametric policy, and the strand genome's host and vocabulary. |
| `arms/` | One file an arm: `B1` to `B7`, `F`, `Fplus`, `S`, `I`, `P`, `C` (a host that names an appeal; a host's choice, secondary); `cma.js` is CMA-ES, `population.js` what F and its variants share. |
| `run.js` | One arm, one task, one seed: `node run.js ARM TASK SEED [TRIALS] [OUT]`. Refuses Task A and B behind the wall of section 2, rule 3; the refusal is a guard against a slip, not an enforcement, since `--experiment` passes it. |
| `stats.js` | Recovery and regret after a change, medians and quartiles, the two tests (exact, ties included), "clearly beats", and the thresholds: `node stats.js [results-dir]`. On a rehearsal's folder it says that every figure and the answer mean nothing. |
| `floors.js` | The reference floors of section 5: `node floors.js TASK [results-dir]`. |
| `cma-check.js` | CMA-ES on sphere, ellipsoid and Rosenbrock, 20 seeds each, before B7 or the floors use it. |
| `calibrate.js` | The one calibration of 4.6; its record is `calibration.json`. |
| `smoke.js` | Smoke runs of every arm (never evidence): `node smoke.js [TRIALS]`, and `node smoke.js time` for one run of 10⁶ each. |
| `all.js` | The 500 runs into `../results/`, two at a time under nice, resumable: `node all.js --go`, once the harness is committed. `node all.js --rehearse [DIR]` does the same on the smoke task at seeds 900 to 903 and 10⁴ trials, into `notes/rehearsal-001/` by default (never evidence); `REHEARSE_CRASH_ONCE=A-F-901` and `REHEARSE_CRASH_TWICE=B-P-902` force a crash there and only there. |

The tests are in the package's `test/experiment.test.js`.
