# `@maximuspowers/bredflock` — Agent Integration Guide

> **Package:** `@maximuspowers/bredflock` (v1.0.0, `stable`, zero-dependency ESM, Node `>= 18` & browsers)  
> **Repository:** https://github.com/maximus-powers/bredflock  
> **Specification:** `SPEC.md` | **Laws:** `docs/axioms.md` | **API Reference:** `docs/interface.md`

## What It Is

A zero-dependency, complexity-theory-grounded evolutionary population engine without centralized fitness ranking. Cells live inside a running host: the host asks for a cell, lets it act on normalized senses (`0..1`), and asynchronously reports whether it came home (optionally with a reward weight and a `place`) or was lost. Carrying capacity, competition, speciation, and adaptation emerge strictly from ten fixed laws of finite resource flow, act tariffs, local encounters, mutual consent, ordered crisp `if`-clause strands, and blind variation.

## Use When

- **Online, asynchronous, noisy environments** where trials are cheap/continuous, outcomes arrive out of order (or vanish), and the system must adapt continuously without offline batches.
- **Multi-niche coverage / ecological ensembles** where you want distinct specialist subpopulations to coexist across multiple regimes (`flow: { [place]: amount }`) and adapt independently to shifts without competitive exclusion.
- **Artificial life, open-ended evolution, or emergent collective behavior** where the living population itself is the artifact (e.g., delay-line packet storage, grid ecologies, self-organizing detector pools).

## Do NOT Use When

- You have a clean scalar objective with expensive evaluations and want one optimal parameter vector — use **CMA-ES**, **Bayesian optimization (Optuna)**, or a **sliding-window contextual bandit** (Thompson sampling / LinUCB). Experiment 001 confirmed standard bandits beat `bredflock` on single-objective delayed scalar regression.
- A single bad action is safety-critical, irreversible, or adversarial (security/access control).
- Your target is a deceptive needle-in-a-haystack multi-condition cliff with zero stepping-stone gradient (Experiment 002 Part 1 showed crisp `if`-clauses invade to `0.0118` regret once present, but blind single-trial evolution does not tunnel across deceptive valleys from `always`-only seeds).

## Minimal Integration

```js
import { flock } from "@maximuspowers/bredflock"

const pop = flock({
  senses: { load: [0, 100], latency: [0, 500] },
  acts: { timeout: { base: 2, span: 1.5, min: 0.2, max: 10 } },
  flow: 40, // or { east: 20, west: 20, default: 5 } for independent per-place niches
  purse: 20,
  seed: 1,
})

pop.sow(48)

// Online async loop:
const cell = pop.ask()
if (cell) {
  const { timeout } = cell.act({ load: 64, latency: 180 })
  // ... later, in any order ...
  // cell.home({ reward: score, place: "east" }) or cell.lost()
}

// Read-only consultation (never alters population):
const advice = pop.consult({ load: 64, latency: 180 }, { eldest: 8, place: "east" })
```

## Key v1.0 Capabilities

- **Composable crisp `if` clauses:** Consecutive `["sense", "if", w]` genes AND together (`w > 0`: `x >= 1 - |w|/127`, `w < 0`: `x <= |w|/127`); an `if` after an action opens a new clause.
- **Per-place resource pools:** Pass `flow: { [place]: amount, default?: amount }` to prevent competitive exclusion across niches; adjust live via `pop.setFlow(place, x)` / `pop.getFlow(place)` and read niche specialists via `pop.consult(senses, { place })`.
- **Evolvable phenotype tags (`mark` / `markAlike`):** Set `appeal: "markAlike"` for assortative mating by heritable `mark` tags (`0..1`).
- **Persistence:** `JSON.stringify(pop.toJSON())` and `flock.from(saved, options)` restore bit-for-bit deterministically (including in-flight cells via `pop.cell(id)`).
- **Neutral-shadow measures:** `import { measures } from "@maximuspowers/bredflock/measures"` attaches zero-side-effect Price decomposition and evolutionary activity tracking.

## Guardrails (Do Not Violate)

- Never try to mutate views or bypass `pop.ask()` — the API object and views are frozen by design.
- Keep `payload` JSON-serializable if you plan to call `pop.toJSON()`.
- Use string or number `place` values if you serialize state (object identities cannot survive JSON).
- Always handle `pop.size === 0` (`"extinct"` event) explicitly — the engine never silently refills itself (Law 10).
