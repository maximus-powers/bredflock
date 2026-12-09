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

- **Asynchronous agentic harnesses & multi-dimensional policies:** Under Laws v4 (`LAWS.laws = 4`), scale-invariant cooperative Hill uptake (`w^2 / sqrt(crowd)`) with lifetime EMA assimilation (`0.70/0.30`) and vitality-weighted `pop.consult` adapts online across concurrent variable-latency workers and mid-run distribution shifts without tabular curse-of-dimensionality explosion ([Experiment 003](docs/experiments/003-generalization-and-clauses/RESULT.md)).
- **De-novo composable `if`-clauses & homologous Mendelian crossover:** Consecutive `if` genes compose by logical AND using zero-clamped smooth Hill threshold ramps (`RAMP = 0.06`, exact `0` outside, exact `1` inside, local gradient across boundaries), while homologous inter-clause crossover (`UNEVEN = 0.16` cis-regulatory clause budding/deletion) transmits coadapted `[if..., act]` modules intact at 50% Mendelian rate — discovering de-novo 2D conjunctions from `always`-only seeds where Laws v3 (`v1.0.0`) and gene-wise steady-state GAs stalled at `0%` corner accuracy.
- **Sympatric & allopatric multi-niche ecological coverage:** Out of the box in a single shared `place` and scalar `flow`, MacArthur-Levins phenotypic crowding normalization (`1 / sqrt(crowd)`), full-span default sowing (`-1..1`), and assortative `PARLOR = 20` lek encounters sustain coexisting specialist lineages and re-colonize shifting patches without external immigrants; hosts with known spatial niches can also pass per-place resource flows (`flow: { north: 18, east: 18, south: 18, west: 18 }`, [Experiment 002](docs/experiments/002-clauses-and-niches/RESULT.md)).

**What it is not:** It is not a low-dimensional tabular bandit or Hessian optimizer. On low-dimensional (`1D–2D`) scalar problems where trials are costly and a discrete context grid fits in memory, use CMA-ES, Optuna, or a sliding-window contextual bandit (Thompson sampling / LinUCB). Never use it where a single bad act is safety-critical or adversarial. See [`docs/limits.md`](docs/limits.md) for the full case.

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

With seed `1` under Laws v4, the population settles cleanly at `heat ≈ 0.30` from a full-span initial sowing, invariant to whether rewards are scaled in `[0, 0.001]` or `[0, 1000]`.

## The interface

Full reference and every refusal rule: [`docs/interface.md`](docs/interface.md) | Formal spec: [`SPEC.md`](SPEC.md) | Agent guide: [`AGENT.md`](AGENT.md).

| | |
|---|---|
| **Declare** in `flock(options)` | `acts` (`{ base, span, min?, max?, slip? }`) and `flow` (scalar `>= 0` or per-place `{ [place]: amount, default?: amount }`). Optional: `senses` (array of `0..1` names or `{ name: [lo, hi] }`), `purse` (income cap), `rich` (half-scale for built-in `rich`), `appeal` (`"unlike"`, `"markAlike"`, or any declared sense), `ttl`, `test` (one of five controls), `seed`. |
| **Optional hooks** | `meet(a, b)` (senses each mate reads of the other), `birth({ a, b, child })` (child payload), `tariff.act(cell)` (default `1 + genes / 512`), `tariff.child({ a, b, child })` (default `3 * act(child)`, split half each; `Infinity` forbids), `reward.weight(cell)`, `reward.total()`. Hooks are synchronous; a throwing hook rolls back the call cleanly. |
| **Drive the cells** | `pop.ask({ ttl? })` hands out the cell waiting longest (or `null`). `cell.act(senses)` returns host acts. `cell.home({ reward?, place? })` or `cell.lost()` answers in any order. `pop.sow(n, { genes?, energy?, payload? })` injects cells on the record. Change energy via `pop.flow = x` or `pop.setFlow(place, x)`. |
| **Read state** | `pop.view(id)`, `pop.cells()`, `pop.consult(senses, { eldest?, place? })`, `pop.size`, `pop.answers`, `pop.flow`, `pop.getFlow(place?)`, `pop.census()`, `pop.inspect({ place?, topStrands? })`, and `pop.on(event, fn)`. |
| **Sealed by design** | Which cell answers `ask()`, who meets whom, mate consent, child genes, cell energy, and the ten laws and their constants. |

Every cell carries built-in senses (`always`, `age`, `rich`, `kin`, `markAlike`, plus `unlike` under default appeal) and built-in acts (`choosy`, `mut`, `if`, `mark`). Strands cross via homologous inter-clause single-point crossover (preserving `[if..., act]` building blocks at 50% Mendelian transmission), with cis-regulatory clause budding/deletion (`0.16`), context-valid kind mutation (`0.025`), rare baseline dispersal (`0.03`), and evolvable Gaussian slip (`mut`).

## Watching a run & neutral-shadow measures

Events arrive after the call that emitted them (`act`, `meet`, `birth`, `poor`, `death`, `sown`, `flow`, `extinct`), and a throwing listener never disrupts the population. Continuing from the sample above:

```js
const deaths = {}
const off = pop.on("death", ({ cause }) => { deaths[cause] = (deaths[cause] ?? 0) + 1 })
for (let t = 0; t < 1_000; t++) pop.ask()?.home()
off()
const { living, births, lost, starved, sowings } = pop.census()
const { mating, acts, clauses, ecology } = pop.inspect()
console.log(deaths, { living, births, lost, starved, sowings, niches: ecology.effectiveNiches, gated: clauses.gatedShare, agreed: mating.agreementRate, heatSd: acts.host.heat.rest.sd })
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

`bredflock` began as the evolutionary engine behind a web page kept alive in network delay-line memory (ICMP pings in flight across the internet), extracted with all domain-specific rules moved cleanly into the host world. Start at [`docs/README.md`](docs/README.md); the ten laws and literature ledger live in [`docs/axioms.md`](docs/axioms.md), and the full experiment results in [`docs/experiments/001-against-ordinary-methods/RESULT.md`](docs/experiments/001-against-ordinary-methods/RESULT.md), [`docs/experiments/002-clauses-and-niches/RESULT.md`](docs/experiments/002-clauses-and-niches/RESULT.md), and [`docs/experiments/003-generalization-and-clauses/RESULT.md`](docs/experiments/003-generalization-and-clauses/RESULT.md).

## License

[MIT](LICENSE) © 2026 Maximus Powers
