# `@maximuspowers/bredflock` — Specification (Laws v3)

## Summary

`@maximuspowers/bredflock` is a zero-dependency ES module implementing an open-ended, local-economy evolutionary population engine without centralized fitness ranking. Cells live inside a host system: the host asks for a cell (`pop.ask()`), supplies observations (`cell.act(senses)`), and asynchronously reports survival or loss (`cell.home({ reward, place })` or `cell.lost()`). Survival, energy, encounters, mutual-consent mating, inheritance, and death follow ten fixed laws (`LAWS.laws = 3`).

## Ten Fixed Laws

1. **Minimal-criterion & energy death:** A cell dies only when lost (`cell.lost()`), unanswered within `ttl`, or unable to pay its next act tariff (`starved`). Nothing kills by rank, age cap, or replacement.
2. **Finite resource flow:** Energy enters only through `flow`, paid at a cell's own answer as `flow * min(1, weight / total)`, capped by `purse` (income only). `flow` may be a scalar (one global pool) or a per-place map (`{ [place]: amount, default }`), where each place maintains an independent renewing resource pool over living cells belonging to that place.
3. **Every act costs:** At each answer a cell pays `tariff.act(cell)` (default `1 + genes.length / 512`); inability to pay kills it (`starved`). A new cell pays its first act from starting energy, floored at 0.
4. **Local encounter:** An answering cell meets the last surviving cell to answer in the same `place` (if still alive and not itself). A starving lander does not displace the held cell.
5. **Mutual consent:** Both meeting cells evaluate `appeal ^ choosy` using meeting senses; a child is attempted only if both agree. Default `appeal` is `"unlike"` (1 unless `kin === 1`). Built-in `"markAlike"` (`1 - |markA - markB|`) supports assortative mating on evolvable tags, or hosts may name any declared sense.
6. **Biparental investment:** Both parents pay their share of `tariff.child({ a, b, child })` (default `3 * tariff.act(child)`, split equally). The answering parent must retain at least its own next act tariff.
7. **Ordered clause strands:** A strand holds up to `64` genes `[sense, act, w]` with integer `w in [-127, 127]`. Genes execute in order. Consecutive `if` genes compose by logical AND using crisp zero-continuous thresholds (`w > 0`: `x >= 1 - |w|/127`; `w < 0`: `x <= |w|/127`; `w = 0`: `0`; for `always`: `w >= 0 ? 1 : 1 - |w|/127`). An `if` gene following any action gene opens a new independent clause. Action genes accumulate `gate * (w / 127) * x`, yielding `clamp(base + span * sum, min, max)`.
8. **Blind variation:** Single-point symmetric proportional crossover (`u ~ U[0,1)`, `cutP = floor(u*(P+1))`, `cutQ = floor(u*(Q+1))`, exact length neutrality), uneven offset (`UNEVEN = 0.08`) for gene duplication/deletion, kind mutation (`KIND = 0.015`, redrawing `w` blindly on change), and Gaussian weight slip scaled by `2 ^ mean(mut_A, mut_B)`. Zero pre-birth screening.
9. **No ranking:** No step compares or selects a "best" cell. `pop.ask()` serves the cell waiting longest. `pop.consult(senses, { eldest, place })` is a strictly read-only median readout over the eldest living cells (optionally scoped to one `place`).
10. **Host as seed bank:** Only `pop.sow()` creates cells from nothing; every sowing, copy, and injected unit of energy is logged and counted separately from births and flow income.

## Constants (Laws v3)

| Constant | Value |
|---|---|
| `LAWS.laws` | `3` |
| `MOST` (max genes/strand) | `64` |
| `UNEVEN` (duplication/deletion rate) | `0.08` |
| `KIND` (sense/act mutation rate per gene) | `0.015` |
| Built-in senses | `always`, `age` (`a/(a+64)`), `rich` (`e/(e+h)`), `kin`, `markAlike` (plus `unlike` when default appeal) |
| `choosy` | `base: 1, span: 2, min: 0, max: 6, slip: 3` |
| `mut` | `base: 0, span: 2, min: -2, max: 2, slip: 3` |
| `if` | `slip: 5` (gate only) |
| `mark` | `base: 0.5, span: 0.5, min: 0, max: 1, slip: 3` |
| Default `tariff.act` | `1 + c.genes.length / 512` |
| Default `tariff.child` | `3 * tariff.act(child)`, split `[half, half]` |

## Public Surface

- **`@maximuspowers/bredflock`**: `flock(options)`, `flock.from(saved, options)`
  - Population object (frozen): `ask({ ttl? })`, `sow(n, opts?)`, `consult(senses, { eldest?, place? })`, `census()`, `toJSON()`, `view(id)`, `cells()`, `cell(id)`, `on(event, fn)`, `size`, `answers`, `flow` (get/set), `getFlow(place?)`, `setFlow(place, x)`.
  - Cell handle (frozen): `id`, `act(senses?)`, `home({ reward?, place? })`, `lost()`.
- **`@maximuspowers/bredflock/measures`**: `measures(pop, opts?)`, `measures.from(saved, pop, opts?)`
  - Read-only statistical instrumentation against neutral shadows (Price decomposition, selection/transmission, evolutionary activity, takeover, MODES novelty/ecology/complexity, trait bands).

## Determinism & Persistence

- Single seeded PRNG (`seed`, default `0`) drives all internal draws. Identical seed, options, and call sequence yield bit-for-bit identical trajectories.
- `pop.toJSON()` produces pure JSON (living cells, in-flight handles, held places, scalar or per-place flows, PRNG state, law/vocabulary record).
- `flock.from(saved, options)` enforces **one history, one algorithm**: refuses restoration if laws, constants, test build, vocabulary, `nicheFlow` mode, `purse`, or `rich` differ.

## Verification

- `npm test` runs 158+ deterministic unit, law, measure, example, README, and experiment harness tests (`node --test`).
- Zero external runtime dependencies; ESM-only; Node `>= 18` and modern browsers.
