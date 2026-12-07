# Experiment 002 — Composable `if` Clauses, Length-Neutral Crossover, and Per-Place Resource Niches

## Why this experiment exists

[Experiment 001](../001-against-ordinary-methods/RESULT.md) tested Laws v2 (`v0`) on a fixed 2D corner conjunction (`Task A`: `x > 0.6 && y < 0.3 ? 0.8 : 0.3`) and a drifting signal (`Task B`), and found three structural bottlenecks in the engine rather than merely slow search:

1. **Non-composable soft `if` gates**: v0 replaced the gate on every `if` gene with a soft linear blend (`1 - |w| + |w| * on`), so consecutive `if` genes overwrote each other instead of forming AND-conjunctions. Even an oracle strand could not express `x > 0.6 && y < 0.3` cleanly (floor `0.1256` > constant oracle `0.1200`).
2. **Hidden crossover length ratchet + harsh gene tax**: v0 drew `cutQ = min(Q.length, cutP)`, which biased expected child length upward whenever parents differed in length (`7.942` mean child length from parents of length `4` and `10`, a `+13.5%` bloat ratchet per crossing). v0's `1 + genes / 64` tariff compensated by aggressively pruning strands toward 1 gene, starving neutral gene duplication.
3. **Single global resource pool (competitive exclusion)**: With one scalar `flow` shared across all living cells, the single highest-paying niche starved all other niches to extinction.

Laws v3 (`@maximuspowers/bredflock@1.0.0`) addresses all three without breaking any of the ten axioms:
- **Composable crisp zero-continuous `if` clauses** (`w > 0`: `x >= 1 - |w|/127`, `w < 0`: `x <= |w|/127`, `w = 0`: closed; consecutive `if`s AND together; an `if` after an action opens a new clause).
- **Symmetric proportional crossover** (`u ~ U[0,1)`, `cutP = floor(u*(P+1))`, `cutQ = floor(u*(Q+1))`) with blind weight redraw on kind change and gentle default tariff (`1 + genes / 512`).
- **First-class per-place resource flows** (`flow: { [place]: amount, default }`, `getFlow`/`setFlow`, `consult({ place })`) and evolvable phenotype tags (`mark` / `markAlike`).

## Reproduce

```sh
node docs/experiments/002-clauses-and-niches/run.js --seeds 10 --trials 100000 --steps 40000
```

## Part 1 — Composable `if` Clauses & Stepping-Stone Dynamics (10 seeds × 100,000 trials)

Metric matches Experiment 001 (`regret = min(1, 4 * |act - target|)` with delayed outcomes `0..20`, stochastic loss on error `> 0.4`, `reward = exp(-6 * err)`). Constant oracle regret is `0.1200` on Task A and `0.4000` on the 1D step (`x > 0.6 ? 0.8 : 0.3`).

| Condition | Consulted Regret (mean ± SD, med) | Tail Regret | Target-Region Acc | Background Acc | Mean Genes (`if`/cell) |
|---|---:|---:|---:|---:|---:|
| **Task A (seeded 8/48, v1)** | **0.0118 ± 0.0069 (0.0110)** | **0.0612 ± 0.0047** | **1.000 ± 0.000** | **0.998 ± 0.003** | 4.24 (2.24) |
| Task A (seeded 8/48, `no-if`) | 0.1411 ± 0.0098 (0.1449) | 0.1908 ± 0.0065 | 0.000 ± 0.000 | 1.000 ± 0.000 | 2.25 (0.34) |
| Task A (blind, v1) | 0.1463 ± 0.0198 (0.1443) | 0.1841 ± 0.0123 | 0.000 ± 0.000 | 1.000 ± 0.000 | 3.55 (0.49) |
| Task A (blind, `fresh`) | 0.2828 ± 0.0666 (0.2870) | 0.4924 ± 0.0061 | 0.000 ± 0.000 | 1.000 ± 0.000 | 3.00 (0.00) |
| **1D step (blind, v1)** | 0.4502 ± 0.1959 (0.4349) | 0.4799 ± 0.1777 | **0.656 ± 0.384 (0.875)** | 0.650 ± 0.319 | 5.03 (0.46) |
| 1D step (blind, `fresh`) | 0.8077 ± 0.1009 (0.8115) | 0.7744 ± 0.0075 | 0.000 ± 0.000 | 0.400 ± 0.516 | 3.00 (0.00) |

### What Part 1 shows honestly
- **Expressiveness & invasion are fixed:** When the 2-condition crisp `if` clause enters the population (8 of 48 sown cells), Laws v3 drives it to fixation on **10 of 10 seeds**, achieving **`0.0118` consulted regret (`100%` corner accuracy, `99.8%` background accuracy)** — an order of magnitude below the constant oracle (`0.1200`) and impossible in v0 or without `if` (`0.1411`, `0%` corner accuracy).
- **Deceptive stepping-stone valleys remain deceptive:** Starting blindly from `always`-only seeds on Task A (`12%` corner, `+0.5` jump), every 1-condition stepping stone (`x > 0.6` alone fails on `28%` of trials; `y < 0.3` alone fails on `18%` of trials) is strictly worse than constant `0.3`. Selection converges on the `0.3` basin and suppresses `mut`, so blind evolution does not spontaneously tunnel across that 3-gene valley in 100k single-sample trials (`0.1463`). When stepping stones exist (1D step `x > 0.6`), blind evolution climbs them (`median 0.875` target-region accuracy vs `0.000` under `fresh`).

## Part 2 — Multi-Niche Shifting Ecological Coverage & Speciation (10 seeds × 40,000 steps)

Four ecological niches (`north`, `east`, `south`, `west`) with distinct optimal actions (`0.15, 0.40, 0.65, 0.90`). Halfway through (`t = 20,000`), two niches shift abruptly (`east -> 0.85`, `west -> 0.20`). Quality per niche is `exp(-6 * |consult(place).action - target|)`; `ecoQuality` averages all 4 niches (0 if extinct).

| Mode | Ecological Quality (mean ± SD, med) | Niches Covered (`/4`) | Min Niche Cells | Post-Shift Quality (`+5k` steps) | Mark SD (Between / Within) |
|---|---:|---:|---:|---:|---:|
| `global` (v0 baseline, `flow: 72`) | 0.314 ± 0.130 (0.249) | 1.30 ± 0.48 (1.00) | **0.00 ± 0.00 (0.00)** | 0.000 ± 0.000 | 0.115 / 0.049 |
| **`niche` (per-place `flow`, `unlike`)** | **0.628 ± 0.091 (0.567)** | 2.30 ± 0.48 (2.00) | **17.00 ± 0.47 (17.00)** | **0.214 ± 0.129** | 0.234 / 0.070 |
| **`niche+mark` (per-place `flow`, `markAlike`)** | **0.628 ± 0.093 (0.570)** | **2.40 ± 0.52 (2.00)** | **14.60 ± 5.40 (17.00)** | 0.170 ± 0.063 | 0.235 / 0.096 |

### What Part 2 shows honestly
- **Per-place resource flows eliminate competitive exclusion:** Global flow collapsed to 1–2 niches with `minNicheCells = 0.00` on **10 of 10 seeds** and `0.000` recovery on shifted niches. Splitting the exact same total energy budget (`72 = 18 × 4`) across per-place flows kept **all 4 niches populated on 10 of 10 seeds** (`minNicheCells = 17.00 ± 0.47`), doubled ecological quality (`0.314 -> 0.628`), and enabled continuous post-shift adaptation (`0.000 -> 0.214`) with zero centralized fitness sharing.
- **Role of `markAlike`:** Because distinct `place` values already spatially isolate mating (allopatric isolation), per-place `flow` alone captures most of the multi-niche gain; `markAlike` yields slightly higher mean coverage (`2.40` vs `2.30`) and provides assortative mating when distinct lineages share the same meeting place (sympatric speciation).

## Part 3 — Crossover Length Neutrality

Over 10,000 crossings between parent strands of length `4` and `10` (parent mean `7.000`):
- **v0 (`cutQ = min(Q.length, cutP)`):** mean child length **`7.942`** (`+13.5%` bloat ratchet per crossing; caused strands to bloat to `18–27` genes once the harsh `/64` tariff was relaxed).
- **v1 (`u ~ U[0,1)`, `cutP = floor(u*(P+1))`, `cutQ = floor(u*(Q+1))`):** mean child length **`6.999`** (exact length neutrality; steady-state strands stay lean at `3.5–5.0` genes).
