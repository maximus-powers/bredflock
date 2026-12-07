# `@maximuspowers/bredflock`

Evolution without a fitness function. A population of small cells lives inside your running system: you ask for a cell, it acts on what you let it sense, and later — in any order — you answer that it came home (with a weight and a place, if you like) or that it was lost. Who lives, who meets, who breeds, and what a child inherits follow from ten fixed laws of finite resource flow, act tariffs, local encounter, mutual consent, ordered clause strands, and blind variation. Nothing ranks one cell against another.

Zero dependencies. No build step. Runs as ES modules on Node 18+ and modern browsers.

## Install

```sh
npm install @maximuspowers/bredflock
```

In a browser, import `src/index.js` directly (or bundle `@maximuspowers/bredflock`).

## What it is for — and what it is not

`bredflock` is built for **online, noisy, asynchronous, multi-niche worlds** where trials are cheap, outcomes arrive out of order or vanish, and you want a living population of strategies rather than a single static optimum:

- **Multi-niche ecological coverage without competitive exclusion:** Pass per-place resource flows (`flow: { north: 18, east: 18, south: 18, west: 18 }`) so each niche sustains its own specialist subpopulation and adapts independently when regimes shift. In [Experiment 002](docs/experiments/002-clauses-and-niches/RESULT.md) (10 seeds × 40,000 steps across 4 niches with mid-run shifts), per-place flows eliminated niche extinctions (`minNicheCells` `0.00 -> 17.00`), doubled ecological quality (`0.314 -> 0.628`), and enabled continuous post-shift recovery (`0.000 -> 0.214`) with zero centralized fitness sharing.
- **Composable crisp `if`-clauses:** Consecutive `if` genes AND together using crisp zero-continuous thresholds (`w > 0`: `x >= 1 - |w|/127`; `w < 0`: `x <= |w|/127`); an `if` after an action opens a new independent clause. In Experiment 002, a seeded 2D conjunction (`x > 0.6 && y < 0.3`) invaded to fixation on 10/10 seeds (`0.0118` consulted regret, `100%` corner accuracy vs `0.1200` constant oracle), and blind evolution climbed non-deceptive 1D thresholds (`median 0.875` accuracy vs `0.000` with no heredity).
- **Evolvable phenotype tags (`mark` / `markAlike`):** Cells carry a heritable `mark` (`0..1`) exposed to mates as `markAlike = 1 - |markA - markB|`, enabling assortative mating (`appeal: "markAlike"`).

**What it is not:** It is not a drop-in scalar optimizer. Where trials are expensive and produce a clean scalar score, use CMA-ES, Optuna, or a sliding-window contextual bandit (Thompson sampling / LinUCB). In [Experiment 001](docs/experiments/001-against-ordinary-methods/RESULT.md) (20 seeds × 10⁶ trials), sliding-window Thompson sampling beat v0 on both a fixed and a drifting single-objective signal. And on deceptive multi-condition cliffs where every single-condition stepping stone is strictly worse than a constant action (Experiment 002, blind Task A), blind single-trial evolution converges to the constant basin rather than tunneling across the valley. Never use it where a single bad act is safety-critical or adversarial. See [`docs/limits.md`](docs/limits.md) for the full case.

## The smallest host

A world where the right heat is `0.3`. A cell that misses by more than `0.25` is lost; the rest come home weighted by how close they came.

```js
import { flock } from "@maximuspowers/bredflock"

const options = {
  acts: { heat: { base: 0.5, span: 0.5, min: 0, max: 1 } },   // base value, and how far one full gene moves it
  flow: 20,                                                   // energy shared among cells as they answer
  seed: 1,
}
const pop = flock(options)
pop.sow(32)                                                   // cells from nothing, counted

for (let t = 0; t < 50_000; t++) {
  const cell = pop.ask() ?? (pop.sow(32), pop.ask())          // after an extinction, sowing again is your call
  const miss = Math.abs(cell.act().heat - 0.3)
  if (miss > 0.25) cell.lost()                                // the world took it
  else cell.home({ reward: 1 - miss })                        // it came home, with a weight
}
console.log(pop.consult(), pop.size, pop.census().births)
```

With seed `1` under Laws v3, the eldest cells settle at `heat ≈ 0.30` from a start of `0.5` (`20` living cells, `170` births, `171` starved, `11` lost). Of `49,988` meetings, `47,567` were pairs too poor to pay for a child and `2,251` were refused because the two strands were identical in every gene (`unlike` is `0` between exact copies, `1` otherwise).

## The interface

Full reference and every refusal rule: [`docs/interface.md`](docs/interface.md) | Formal spec: [`SPEC.md`](SPEC.md) | Agent guide: [`AGENT.md`](AGENT.md).

| | |
|---|---|
| **Declare** in `flock(options)` | `acts` (`{ base, span, min?, max?, slip? }`) and `flow` (scalar `>= 0` or per-place `{ [place]: amount, default?: amount }`). Optional: `senses` (array of `0..1` names or `{ name: [lo, hi] }`), `purse` (income cap), `rich` (half-scale for built-in `rich`), `appeal` (`"unlike"`, `"markAlike"`, or any declared sense), `ttl`, `test` (one of five controls), `seed`. |
| **Optional hooks** | `meet(a, b)` (senses each mate reads of the other), `birth({ a, b, child })` (child payload), `tariff.act(cell)` (default `1 + genes / 512`), `tariff.child({ a, b, child })` (default `3 * act(child)`, split half each; `Infinity` forbids), `reward.weight(cell)`, `reward.total()`. Hooks are synchronous; a throwing hook rolls back the call cleanly. |
| **Drive the cells** | `pop.ask({ ttl? })` hands out the cell waiting longest (or `null`). `cell.act(senses)` returns host acts. `cell.home({ reward?, place? })` or `cell.lost()` answers in any order. `pop.sow(n, { genes?, energy?, payload? })` injects cells on the record. Change energy via `pop.flow = x` or `pop.setFlow(place, x)`. |
| **Read state** | `pop.view(id)`, `pop.cells()`, `pop.consult(senses, { eldest?, place? })`, `pop.size`, `pop.answers`, `pop.flow`, `pop.getFlow(place?)`, `pop.census()`, and `pop.on(event, fn)`. |
| **Sealed by design** | Which cell answers `ask()`, who meets whom, mate consent, child genes, cell energy, and the ten laws and their constants. |

Every cell carries built-in senses (`always`, `age`, `rich`, `kin`, `markAlike`, plus `unlike` under default appeal) and built-in acts (`choosy`, `mut`, `if`, `mark`). Strands cross via symmetric proportional single-point crossover (exact length neutrality), with occasional gene duplication/deletion (`0.08`), blind kind mutation (`0.015`), and evolvable Gaussian slip (`mut`).

## Watching a run & neutral-shadow measures

Events arrive after the call that emitted them (`act`, `meet`, `birth`, `poor`, `death`, `sown`, `flow`, `extinct`), and a throwing listener never disrupts the population. Continuing from the sample above:

```js
const deaths = {}
const off = pop.on("death", ({ cause }) => { deaths[cause] = (deaths[cause] ?? 0) + 1 })
for (let t = 0; t < 1_000; t++) pop.ask()?.home()
off()
const { living, births, lost, starved, sowings } = pop.census()
console.log(deaths, { living, births, lost, starved, sowings })
```

Statistical measures comparing a run against neutral shadows (Price selection/transmission decomposition, evolutionary activity, takeover, MODES novelty/ecology/complexity) live in a separate entry point, `@maximuspowers/bredflock/measures`, which observes only public events and changes nothing in the population ([`docs/measures.md`](docs/measures.md)):

```js
import { measures } from "@maximuspowers/bredflock/measures"
const m = measures(pop, { traits: { heat: "heat" } })         // attach before continuing; zero side effects
for (let t = 0; t < 2_000; t++) pop.ask()?.home({ reward: 1 }); console.log(m.close().traits.heat.selection)
```

## Saving and restoring

A saved population is pure JSON. `flock.from(saved, options)` restores living cells, in-flight handles (`again.cell(id)`), held places, scalar or per-place flows, counts, and PRNG state bit-for-bit deterministically — refusing any mismatch in laws, test build, vocabulary, `nicheFlow` mode, `purse`, or `rich` (one history, one algorithm). Use strings or numbers as `place` keys if you serialize.

```js
const text = JSON.stringify(pop.toJSON())                     // store it anywhere
const again = flock.from(JSON.parse(text), options)           // identical cells, clock, flows and PRNG state
again.ask().home()
```

## Example hosts

Run any example directly with `node examples/uses/<file>`:

- [`a-request-policy.js`](examples/uses/a-request-policy.js): per-call timeout and retries across two backends with hangs, outages, and a flow regulator.
- [`b-late-verdicts.js`](examples/uses/b-late-verdicts.js): detectors whose flags are confirmed or refuted hundreds of events later via payloads.
- [`c-grid-creatures.js`](examples/uses/c-grid-creatures.js): open-ended creatures on a grid with food, hazards, and tile-local encounters.
- [`d-slow-judge.js`](examples/uses/d-slow-judge.js): prompts as payloads, a slow noisy judge, a named appeal, and acts read at birth.
- [`e-two-islands.js`](examples/uses/e-two-islands.js): two populations saving, crashing, restoring, and restarting on schema evolution.
- [`g-niche-speciation.js`](examples/uses/g-niche-speciation.js): four shifting ecological niches with per-place resource flows and `markAlike` assortative mating.

## Theory & lineage

`bredflock` began as the evolutionary engine behind a web page kept alive in network delay-line memory (ICMP pings in flight across the internet), extracted with all domain-specific rules moved cleanly into the host world. Start at [`docs/README.md`](docs/README.md); the ten laws and literature ledger live in [`docs/axioms.md`](docs/axioms.md), and the full experiment results in [`docs/experiments/001-against-ordinary-methods/RESULT.md`](docs/experiments/001-against-ordinary-methods/RESULT.md) and [`docs/experiments/002-clauses-and-niches/RESULT.md`](docs/experiments/002-clauses-and-niches/RESULT.md).

## License

[MIT](LICENSE) © 2026 Maximus Powers
