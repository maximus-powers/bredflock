# `@maximuspowers/bredflock` — Specification (Laws v4)

## Summary

`@maximuspowers/bredflock` is a zero-dependency ES module implementing an open-ended, local-economy evolutionary population engine without centralized fitness ranking. Cells live inside a host system: the host asks for a cell (`pop.ask()`), supplies observations (`cell.act(senses)`), and asynchronously reports survival or loss (`cell.home({ reward, place })` or `cell.lost()`). Survival, energy, encounters, mutual-consent mating, inheritance, and death follow ten fixed laws (`LAWS.laws = 4`).

## Ten Fixed Laws

1. **Minimal-criterion & energy death:** A cell dies only when lost (`cell.lost()`), unanswered within `ttl`, or unable to pay its next act tariff (`starved`). Nothing kills by rank, age cap, or replacement.
2. **Finite resource flow:** Energy enters only through `flow`, paid at a cell's own answer as `flow * min(1, share)`, capped by `purse` (income only). Under default endogenous reward pooling (`reward` passed to `home`, no custom `reward.weight`/`reward.total`), a cell's metabolic weight assimilates lifetime outcomes via EMA (`0.70 * prev + 0.30 * reward`), shares scale with cooperative Hill uptake (`w^2 / sqrt(crowd)`) normalized by local phenotypic niche crowding (`sum(shares) === 1`), and unweighed newborns impute the mean weighed affinity (rendering the economy strictly invariant to multiplicative reward rescaling). When custom `reward.weight` or `reward.total` is supplied, exact linear `weight / total` sharing applies. `flow` may be a scalar or a per-place map (`{ [place]: amount, default }`).
3. **Every act costs:** At each answer a cell pays `tariff.act(cell)` (default `1 + genes.length / 512`); inability to pay kills it (`starved`). A new cell pays its first act from starting energy, floored at 0.
4. **Local encounter:** Each `place` maintains a bounded local parlor (`PARLOR = 20`, lowest-energy eviction on overflow) of the cells whose last survived answer was there. An answering cell meets an energetically ready occupant of its `place` parlor (approaching its most phenotypically compatible non-copy neighbor under default `unlike`, or the most recent lander under custom appeals). A starving lander does not enter the parlor.
5. **Mutual consent:** Both meeting cells evaluate `appeal ^ choosy` using meeting senses; a child is attempted only if both agree. Default `appeal` is `"unlike"`: `0` for exact copies (`kin === 1`), and expressed-policy + `mark` phenotypic compatibility in `(0, 1]` otherwise (enabling sympatric assortative mating out of the box). Built-in `"markAlike"` (`1 - |markA - markB|`) or any host-declared sense may also be named.
6. **Biparental investment:** Both parents pay their share of `tariff.child({ a, b, child })` (default `3 * tariff.act(child)`, split equally). The answering parent must retain at least its own next act tariff.
7. **Ordered clause strands:** A strand holds up to `64` genes `[sense, act, w]` with integer `w in [-127, 127]`. Genes execute in order. Consecutive `if` genes compose by logical AND using zero-clamped smooth Hill threshold ramps (`RAMP = 0.06`: exact `0` outside, exact `1` inside, exact `0` at `w = 0`, smooth local boundary gradient for threshold tuning; for `always`: `w >= 0 ? 1 : 1 - |w|/127`). An `if` gene following any action gene opens a new independent clause. Action genes accumulate `gate * (w / 127) * x`, yielding `clamp(base + span * sum, min, max)`.
8. **Blind variation:** Homologous inter-clause single-point crossover (cuts only between `[if..., act]` clauses so coadapted multi-condition clauses segregate intact at 50% Mendelian rate), unequal clause budding/deletion (`UNEVEN = 0.16`, budding 1D/2D cis-regulatory clauses or pruning unneeded clauses), context-valid kind mutation (`KIND = 0.025`), rare per-birth baseline pioneer dispersal (`0.03`), and Gaussian weight slip scaled by `2 ^ mean(mut_A, mut_B)`. Zero pre-birth screening.
9. **No ranking:** No step compares or selects a "best" cell to live or breed. `pop.ask()` serves the cell waiting longest. `pop.consult(senses, { eldest, place })` is a strictly read-only vitality-weighted median readout over the top `eldest` living cells (optionally scoped to one `place`).
10. **Host as seed bank:** Only `pop.sow()` creates cells from nothing (default sowing explores full `-1..1` span on host acts and `mark`, `-0.5..0.5` on `choosy`); every sowing, copy, and injected unit of energy is logged and counted separately from births and flow income.

## Constants (Laws v4)

| Constant | Value |
|---|---|
| `LAWS.laws` | `4` |
| `MOST` (max genes/strand) | `64` |
| `UNEVEN` (clause budding/deletion rate) | `0.16` |
| `KIND` (sense/act mutation rate per gene) | `0.025` |
| `RAMP` (`if` threshold boundary ramp width) | `0.06` |
| `PARLOR` (local encounter parlor capacity per place) | `20` |
| Built-in senses | `always`, `age` (`a/(a+64)`), `rich` (`e/(e+h)`), `kin`, `markAlike` (plus `unlike` when default appeal) |
| `choosy` | `base: 1, span: 2, min: 0, max: 6, slip: 3` |
| `mut` | `base: 0, span: 2, min: -2, max: 2, slip: 3` |
| `if` | `slip: 5` (zero-clamped smooth threshold gate) |
| `mark` | `base: 0.5, span: 0.5, min: 0, max: 1, slip: 3` |
| Default `tariff.act` | `1 + c.genes.length / 512` |
| Default `tariff.child` | `3 * tariff.act(child)`, split `[half, half]` |

## Public Surface

- **`@maximuspowers/bredflock`**: `flock(options)`, `flock.from(saved, options)`
  - Population object (frozen): `ask({ ttl? })`, `sow(n, opts?)`, `consult(senses, { eldest?, place? })`, `census()`, `inspect({ place?, topStrands? })`, `toJSON()`, `view(id)`, `cells()`, `cell(id)`, `on(event, fn)`, `size`, `answers`, `flow` (get/set), `getFlow(place?)`, `setFlow(place, x)`.
  - Cell handle (frozen): `id`, `act(senses?)`, `home({ reward?, place? })`, `lost()`.
- **`@maximuspowers/bredflock/measures`**: `measures(pop, opts?)`, `measures.from(saved, pop, opts?)`
  - Read-only statistical instrumentation against neutral shadows (Price decomposition, selection/transmission, evolutionary activity, takeover, MODES novelty/ecology/complexity, trait bands).

## Determinism & Persistence

- Single seeded PRNG (`seed`, default `0`) drives all internal draws. Identical seed, options, and call sequence yield bit-for-bit identical trajectories.
- `pop.toJSON()` produces pure JSON (living cells, in-flight handles, held places, scalar or per-place flows, PRNG state, law/vocabulary record).
- `flock.from(saved, options)` enforces **one history, one algorithm**: refuses restoration if laws, constants, test build, vocabulary, `nicheFlow` mode, `purse`, or `rich` differ.

## Verification

- `npm test` runs 172 deterministic unit, law, inspection, measure, example, README, and experiment harness tests (`node --test`).
- Zero external runtime dependencies; ESM-only; Node `>= 18` and modern browsers.
