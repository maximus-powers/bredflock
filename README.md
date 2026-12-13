# `@maximuspowers/bredflock`

**Evolution without a fitness function.**

Most evolutionary algorithms work from the outside in: run a generation of candidates, score every individual with a global objective function, rank them, discard the losers, and breed the top performers.

`bredflock` works from the inside out, like a living ecology. A population of small **cells** lives inside your running system. Nothing ranks, compares, or selects a "best" cell. Instead:

- **Energy flows into the world at a fixed rate**, and every action costs energy.
- **Cells die only when the world kills them or they run out of energy**—never because another cell scored higher.
- **Children are born locally** when two surviving neighbors meet, mutually consent to mate, and both invest their own saved energy.

What the system learns is not a single static parameter vector—it is **the living population itself**.

Zero dependencies. No build step. Pure ES modules for Node 18+ and modern browsers.

```sh
npm install @maximuspowers/bredflock
```

---

## How It Works

Your system (**the host**) owns time, tasks, and the outside world. `bredflock` seals the population's internal ecology behind a narrow boundary: you hand cells observations, let them act asynchronously, and report back—in any order—whether each cell made it home or was lost.

```mermaid
flowchart LR
  subgraph Host["Your System (The Host World)"]
    Ask["1. pop.ask()"] --> Act["2. cell.act(senses)"]
    Act --> Trial["3. Async work in real world"]
  end

  subgraph Flock["bredflock (Sealed Ecology)"]
    Pool["Living Cell Pool"] --> Ask
    Earn["Earn share of energy flow"] --> Meet["Meet neighbor in local parlor"]
    Meet --> Consent{"Both consent & afford child?"}
    Consent -- "Yes" --> Birth["Crossover + mutation -> Child"]
    Consent -- "No" --> Fare["Pay next act tariff"]
    Birth -- "New child" --> Pool
    Birth -- "Parent continues" --> Fare
    Fare -- "Can pay" --> Stay["Remain alive in parlor"]
    Fare -- "Empty" --> Starve["Starved (dies)"]
    Stay --> Pool
    Lost["Lost in world (dies)"]
  end

  Trial -- "cell.home({ reward, place })" --> Earn
  Trial -- "cell.lost() or TTL timeout" --> Lost
```

### The Host–Population Boundary

| Your System Defines (Host World) | `bredflock` Enforces (Sealed Laws) |
|---|---|
| **Senses** — normalized (`0..1`) observations a cell can read | **Dispatch** — `ask()` always hands out the cell waiting longest, blind to genes |
| **Acts** — continuous outputs (`base`, `span`, bounds) a cell produces | **Metabolism** — energy accounting, crowding normalization, and starvation |
| **Energy Flow & Tariffs** — resource inflow (`flow`) and action/birth costs | **Mating** — local neighbor encounters and mutual mate consent |
| **Outcomes** — whether an in-flight cell returned (`home`) or died (`lost`) | **Heredity** — clause-preserving crossover, structural budding, and weight slip |

---

## The Evolutionary Model (Ten Fixed Laws)

Everything inside `bredflock` emerges from ten fixed laws organized around four core mechanisms. No central controller overrides them.

### 1. Metabolism & Natural Carrying Capacity
Instead of a fixed population size or tournament culling, population size and specialist diversity self-regulate through a closed energy economy:

1. **Minimal-criterion & energy death *(Law 1)*:** A cell dies only when lost in the world (`cell.lost()`), unanswered within its time-to-live (`ttl`), or unable to pay for its next act (`starved`). Nothing ever kills a cell by rank, age cap, or replacement.
2. **Finite resource flow *(Law 2)*:** Energy enters only through `flow` (globally or per `place` niche) and is paid out as cells return home. Reward weights assimilate over a cell's lifetime and normalize against phenotypically similar neighbors (niche crowding), making the economy invariant to reward scale while allowing distinct niche specialists to coexist without one wiping out the rest.
3. **Every act costs *(Law 3)*:** At each return, a cell pays the tariff for its next act out of its saved energy. If it cannot pay, it starves.

### 2. Composable Rule Genomes
Rather than optimizing a fixed array of floats, each cell carries an ordered, variable-length strand (up to 64 genes) of simple condition-action rules that compose into nonlinear logic:

```mermaid
flowchart LR
  In["Senses (0..1)"] --> G1["always -> act A (+w)"]
  G1 --> IF1["if sense X >= threshold"]
  IF1 -- "AND" --> IF2["if sense Y <= threshold"]
  IF2 -- "gates clause" --> G2["sense Z -> act B (-w)"]
  G2 --> IF3["if rich >= threshold"]
  IF3 -- "new clause" --> G3["kin -> choosy (+w)"]
  G3 --> Out["Sum around base -> Acts"]
```

4. **Sequential sentences & `if` clauses *(Law 7)*:**
   - **Action genes** read *"when **sense** is high, push **act** up or down by **weight**."* Active contributions sum around each act's `base` value.
   - **Conditional `if` genes** output no action of their own—they gate the genes that follow them using smooth threshold ramps. Consecutive `if` genes combine via logical **AND**; an `if` gene after an action gene opens a new independent clause.
   - **Built-in self & social awareness:** Alongside the senses and acts you declare, every cell automatically perceives its own state and prospective mates, and evolves its own reproductive behavior:

     | Built-in Senses | Meaning | Built-in Acts | Meaning |
     |---|---|---|---|
     | `always` | Constant baseline (`1`) | `choosy` | How picky the cell is when judging a mate (`0..6`) |
     | `age` | Lifetime survival maturity | `mut` | How much offspring gene weights slip (`2^mut`) |
     | `rich` | Saved energy relative to wealth scale | `mark` | Evolvable phenotypic tag (`0..1`) for assortative recognition |
     | `kin` | Genetic similarity to a prospective mate | `if` | Conditional threshold gate on subsequent genes |
     | `markAlike` / `unlike` | Tag similarity / non-clone phenotypic compatibility | | |

### 3. Local Encounters, Mutual Consent & Inheritance
Reproduction is completely decentralized—driven by who meets whom, whether both agree, and whether both can pay:

```mermaid
flowchart TD
  A["Returning Cell A"] --> Consent["Mutual Consent: each agrees with p = appeal ^ choosy"]
  B["Local Parlor Neighbor B"] --> Consent
  Consent -- "Either refuses" --> NoMate["No birth (energy untouched)"]
  Consent -- "Both agree" --> Afford{"Can both pay child tariff (+ A's next act)?"}
  Afford -- "No" --> Poor["No birth (insufficient energy)"]
  Afford -- "Yes" --> Cross["Inter-clause crossover (keeps [if..., act] modules intact)"]
  Cross --> Vary["Clause budding / pruning + Gaussian slip scaled by parents' mut"]
  Vary --> Child["New Child Cell (funded by parents' invested energy)"]
```

5. **Local parlor encounters *(Law 4)*:** Each `place` maintains a bounded local parlor of recent survivors. Returning cells encounter an energetically ready neighbor in that same `place`—there is no global mating pool.
6. **Mutual consent *(Law 5)*:** Both meeting cells independently evaluate `appeal ^ choosy` using their own meeting senses and genes. A child is attempted only if **both** agree.
7. **Biparental investment *(Law 6)*:** Both parents pay their share of the child's tariff out of their own reserves (and the returning parent must still retain enough to fund its own next act). Their payment becomes the child's starting energy.
8. **Blind, clause-preserving variation *(Law 8)*:** Recombination cuts only *between* `[if..., act]` clauses so multi-condition rules segregate intact rather than being sliced apart. Unequal crossover occasionally buds new conditional clauses or prunes unneeded ones, genes occasionally mutate in kind, and weights slip blindly—with zero pre-birth screening.

### 4. Population Integrity
9. **No ranking *(Law 9)*:** No internal step ever ranks cells or crowns a "best" individual. `pop.consult(senses)` offers a strictly read-only, vitality-weighted consensus over the eldest living cells without feeding back into survival.
10. **Host as explicit seed bank *(Law 10)*:** Only `pop.sow()` creates cells from nothing. `bredflock` never silently refills an extinct population behind your back, and every sowing is logged separately from births.

---

## Interface at a Glance

```js
import { flock } from "@maximuspowers/bredflock"

const pop = flock({
  senses: ["signal"],
  acts: { response: { base: 0.5, span: 0.5, min: 0, max: 1 } },
  flow: 20,
})

pop.sow(32)

const cell = pop.ask()
const { response } = cell.act({ signal: 0.8 })
cell.home({ reward: 1 }) // or cell.lost()

console.log(pop.consult({ signal: 0.8 }), response)
```

- **Create & seed:** `flock(options)` configures `senses`, `acts`, `flow` (scalar or `{ [place]: amount }`), and optional world hooks (`meet`, `birth`, `tariff`, `reward`); `pop.sow(n)` seeds initial cells.
- **Drive asynchronously:** `pop.ask()` checks out a cell; `cell.act(senses)` reads its response; `cell.home({ reward?, place? })` or `cell.lost()` resolves the trial whenever it finishes.
- **Observe & measure:** `pop.consult(senses)` reads consensus output; `pop.census()`, `pop.inspect()`, and `pop.on(event, fn)` expose live diagnostics; `@maximuspowers/bredflock/measures` attaches zero-side-effect neutral-shadow Price selection analysis.
- **Save & restore:** `pop.toJSON()` and `flock.from(saved, options)` serialize and restore living cells, in-flight handles, flows, and PRNG state deterministically.

---

## Where It Fits (and Where It Doesn't)

- **Built for:** Online, asynchronous, noisy, or shifting environments where trials are cheap, outcomes return out of order or drop completely, multiple niches coexist, or maintaining a living ecology of conditional rules matters more than converging to a single point.
- **Not built for:** Low-dimensional static optimization with expensive evaluations (use CMA-ES, Bayesian optimization, or contextual bandits instead), or safety-critical / adversarial settings where a single bad exploratory act is unacceptable.

---

## Seeing It Live

`bredflock` was extracted from **[maximus-powers.com](https://maximus-powers.com/#where)**—a website stored not on disk, but in flight inside ICMP echo (ping) round-trips bouncing continuously between a Raspberry Pi and hundreds of hosts around the world.

Each echo in flight is a living `bredflock` cell carrying pieces of the site's compressed bytes alongside its own gene strand. Cells earn energy from keeping scarce pieces of the page aloft, pay energy for every launch, age over hundreds of round-trips, and breed with neighbors during the brief window when two cells land home together—competing against an erasure-code baseline under a tightening bandwidth squeeze.

You can watch the live population, family lineages, global flights, resource-squeeze curves, and the prefix tree of every gene strand the cells have evolved at **[maximus-powers.com/#where](https://maximus-powers.com/#where)**.

---

## Documentation

- [`SPEC.md`](SPEC.md) — Formal Laws v4 specification, constants, and determinism guarantees
- [`docs/axioms.md`](docs/axioms.md) — The ten laws in full, with literature citations across established, adapted, and novel ledgers
- [`docs/interface.md`](docs/interface.md) — Complete API contract, world hooks, events, and refusal rules
- [`docs/measures.md`](docs/measures.md) — Neutral-shadow statistical instrumentation (`@maximuspowers/bredflock/measures`)
- [`docs/limits.md`](docs/limits.md) & [`docs/README.md`](docs/README.md) — Boundary trade-offs, prior art, and reproducible experiments

## License

[MIT](LICENSE) © 2026 Maximus Powers
