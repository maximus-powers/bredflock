# `@maximuspowers/bredflock` — Agent Integration Guide

> **Package:** `@maximuspowers/bredflock` (v1.2.0, `Laws v4`, zero-dependency ESM, Node `>= 18` & browsers)  
> **Repository:** https://github.com/maximus-powers/bredflock  
> **Specification:** `SPEC.md` | **Laws:** `docs/axioms.md` | **API Reference:** `docs/interface.md`

## What It Is

A zero-dependency, complexity-theory-grounded evolutionary population engine without centralized fitness ranking. Cells live inside a running host: the host asks for a cell, lets it act on normalized senses (`0..1`), and asynchronously reports whether it came home (optionally with a reward weight — invariant to reward scale — and a `place`) or was lost. Carrying capacity, niche coexistence, assortative speciation, and compositional rule discovery emerge out of the box from ten fixed laws (`LAWS.laws = 4`).

## Use When

- **Asynchronous agentic harnesses, multi-dimensional contextual policies, and noisy online services** where multiple continuous/conditional decisions (`4D+` context × `4D+` policy) run concurrently with variable latencies, timeouts (`cell.lost()`), and mid-run workload shifts — outperforming tabular contextual bandits (which curse-of-dimensionality explode) and centralized steady-state GAs.
- **Sympatric or allopatric multi-niche coverage** where distinct specialist subpopulations must coexist and re-colonize shifting niches — works out of the box in a single shared `place` via MacArthur-Levins phenotypic crowding + assortative lek encounters, or explicitly isolated via per-place flows (`flow: { [place]: amount }`).
- **Piecewise nonlinear & conjunctive rule discovery** where ordered `[if..., act]` clauses must be discovered de novo from `always`-only seeds and preserved intact across sexual recombination.
- **Artificial life & collective embodied computation** where the living population itself is the artifact (delay-line packet storage, grid ecologies, self-organizing detector pools).

## Do NOT Use When

- You have a low-dimensional (`1D–2D`), stationary or simple tabular scalar objective with expensive evaluations where a **contextual Thompson sampler**, **CMA-ES**, or **Bayesian optimizer (Optuna)** directly estimates per-bin posteriors or Hessian curvature in fewer samples.
- A single bad action is safety-critical, irreversible, or adversarial (security/access control).

## Minimal Integration

```js
import { flock } from "@maximuspowers/bredflock"

const pop = flock({
  senses: { complexity: [0, 1], ambiguity: [0, 1], budgetPressure: [0, 1] },
  acts: {
    planDepth: { base: 0.5, span: 0.5, min: 0, max: 1 },
    verifyDepth: { base: 0.5, span: 0.5, min: 0, max: 1 },
  },
  flow: 60, // works out of the box (scale-invariant rewards!); or pass { east: 30, west: 30 }
  purse: 24,
  seed: 1,
})

pop.sow(48) // full-span initial exploration out of the box

// Online async loop (safe across concurrent workers & out-of-order completions):
const cell = pop.ask()
if (cell) {
  const policy = cell.act({ complexity: 0.8, ambiguity: 0.6, budgetPressure: 0.2 })
  // ... later, in any order ...
  // cell.home({ reward: utilityScore }) or cell.lost()
}

// Read-only vitality-weighted consultation (never alters population):
const advice = pop.consult({ complexity: 0.8, ambiguity: 0.6, budgetPressure: 0.2 })

// Rich read-only diagnostics (mating rates, energy Gini, resting/probed acts & plasticity, signed clause stack, effective niches, places):
const diag = pop.inspect()
```

## Key Laws v4 Capabilities

- **Homologous inter-clause crossover & cis-regulatory operon budding:** Recombination cuts only at inter-clause boundaries (50% Mendelian transmission of `[if..., act]` building blocks without slicing multi-condition conjunctions apart) while budding new 1D/2D clauses and pruning dead genes.
- **Smooth zero-clamped Hill `if` ramps (`RAMP = 0.06`):** Zero leak outside active thresholds, exact `1` inside, and non-zero local boundary gradient so Gaussian weight slips smoothly tune thresholds.
- **Scale-invariant cooperative metabolic uptake & niche crowding:** Lifetime EMA assimilation (`0.70/0.30`), Hill cooperativity (`w^2`), MacArthur-Levins niche-crowding normalization (`1 / sqrt(crowd)`), and mean-imputed unweighed newborns make `reward` invariant across 6+ orders of magnitude while preventing competitive exclusion in a single shared `place`.
- **Assortative parlor lek & full-span sowing:** Default `sow(n)` explores the full `[base - span, base + span]` action range, and default `unlike` pairs compatible non-copy specialists in a local `PARLOR = 20` lek.
- **Persistence & neutral-shadow measures:** `pop.toJSON()` / `flock.from(saved, options)` restore bit-for-bit deterministically; `@maximuspowers/bredflock/measures` attaches zero-side-effect Price decomposition.

## Guardrails (Do Not Violate)

- Never try to mutate views or bypass `pop.ask()` — the API object and views are frozen by design.
- Keep `payload` JSON-serializable if you plan to call `pop.toJSON()`.
- Use string or number `place` values if you serialize state (object identities cannot survive JSON).
- Always handle `pop.size === 0` (`"extinct"` event) explicitly — the engine never silently refills itself (Law 10).
