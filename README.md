# evolutionary-flock

**Open-ended local-economy evolutionary algorithm (bring your own fitness function).**

Standard genetic algorithms work like a breeding program: run a batch of candidates, score them all with a central fitness function, throw out the losers, and breed the winners.

`evolutionary-flock` works more like an actual ecosystem. A population of small **cells** lives inside a running system, and nothing ever scores or ranks one cell against another. Instead, survival and reproduction come down to local economics and mate choice:

- Energy flows into the world at a steady rate, and every action costs energy.
- Cells only die if they fail at their task or run out of energy to act again.
- New cells are born only when two surviving neighbors meet, both agree to mate, and both can afford to split the cost of a child.

There is no "best individual" to read out at the end. What the system learns is the living population itself.

```sh
npm install evolutionary-flock
```

## How the loop works

Your program owns the outside world. You hand a cell some inputs (its **senses**), read what it decides to do (its **acts**), and send it out to do real work. Whenever that work finishes, in whatever order responses come back, you report whether the cell made it back or was lost.

```mermaid
flowchart LR
  Pool["Living cells"] --> Out["1. Cell reads senses & acts"]
  Out --> World["2. Sent out into your system"]
  World -- "Failed / timed out" --> Dead["Dies"]
  World -- "Made it back" --> Earn["3. Earns share of energy"]
  Earn --> Meet["4. Meets a surviving neighbor"]
  Meet --> Mate{"Both agree & can afford a kid?"}
  Mate -- "Yes" --> Kid["New child joins pool"]
  Mate -- "No" --> Pay["5. Pays energy for next trip"]
  Kid -- "Child enters" --> Pool
  Mate -- "Yes (parent continues)" --> Pay
  Pay -- "Has enough" --> Pool
  Pay -- "Out of energy" --> Dead
```

## The rules of the world

Everything in `evolutionary-flock` comes from ten fixed rules (covered in detail in [`docs/axioms.md`](docs/axioms.md)):

1. **Death is real, not relative.** A cell dies only if it gets lost out in the world, fails to report back in time, or cannot afford its next action. It never dies just because another cell scored higher.
2. **A fixed energy budget sets the population size.** Energy enters the world at a steady rate (`flow`) and gets split among cells as they come home. If the population grows too large, each cell gets less energy and the crowd trims itself back naturally. Cells doing the exact same thing share the same slice of energy, which keeps one dominant strategy from wiping out specialists in other niches.
3. **Every action has a price.** Before a cell can go back out, it pays for its next trip from its saved energy.
4. **Mating is local.** There is no global breeding pool. Each location (`place`) holds a small group of recent survivors, and a returning cell only meets a neighbor right there.
5. **Both mates have to say yes.** Each cell judges a prospective mate using its own genes and decides how picky to be. If either one refuses, nothing happens.
6. **Both parents pay for the child.** Having offspring costs energy. Both parents have to afford their share (while keeping enough to fund their own next trip), and what they pay becomes the child's starting energy.
7. **Genes are small stackable rules.** Instead of a fixed array of numbers, a cell's DNA is a variable-length list of simple rules: *"when I sense X, push Y up (or down)."* Alongside whatever senses and actions your system defines, every cell can also sense its own age, energy reserves, and similarity to a mate, and tune how picky it is or how fast its kids mutate. Special `if` genes act as gates on the rules after them, so cells can chain conditions together into richer behavior over time.

```mermaid
flowchart LR
  G1["always: base behavior"] --> IF1["if low on energy"]
  IF1 -- "AND" --> IF2["if mate looks unfamiliar"]
  IF2 -- "gates next rule" --> G2["be pickier about mating"]
  G2 --> IF3["if environment looks risky"]
  IF3 -- "new clause" --> G3["act more conservatively"]
```

8. **Variation is blind.** When two cells mate, their gene strands cross over cleanly between clauses so `if` gates stay attached to the actions they control. Clauses occasionally duplicate, drop, or drift slightly in strength, with no pre-screening before birth.
9. **Nothing ranks.** Cells are handed out in simple waiting order, blind to their DNA. You can ask the oldest survivors for a consensus answer (`consult`), which reads the population without changing it.
10. **No hidden respawns.** If every cell dies, the population is extinct. `evolutionary-flock` never secretly refills it behind your back; seeding new cells (`sow`) is always explicit and counted separately.

## Where it fits

This model is built for messy, asynchronous, ongoing systems where trials are cheap, results arrive out of order (or vanish), conditions shift over time, and keeping a diverse mix of strategies alive matters more than converging on a single static point.

It is the wrong tool for clean, low-dimensional optimization or expensive evaluations where Bayesian optimization, CMA-ES, or standard contextual bandits can solve the problem directly in fewer steps, and it should never run safety-critical decisions where a single bad mutation causes real harm.

## Seeing it live

`evolutionary-flock` grew out of **[maximus-powers.com](https://maximus-powers.com/#where)**, a personal website that isn't served from a file on disk. Instead, the site's data is kept alive in network latency through ICMP echo (ping) round-trips bouncing continuously between a Raspberry Pi and hundreds of hosts around the world.

Each round-trip in flight is a living `evolutionary-flock` cell carrying pieces of the site along with its own DNA. Cells earn energy by keeping rare pieces of the page alive, spend energy on every launch, age over hundreds of flights, and breed with whatever neighbor lands home at the same moment. You can watch the live population, family trees, global flights, and evolved gene strands in real time at **[maximus-powers.com/#where](https://maximus-powers.com/#where)**.

## Docs & API

Zero dependencies, pure ES modules (Node 18+ and browsers).

- **API & integration:** [`docs/interface.md`](docs/interface.md) and [`AGENT.md`](AGENT.md)
- **Formal spec:** [`SPEC.md`](SPEC.md)
- **Theory, citations & experiments:** [`docs/README.md`](docs/README.md), [`docs/axioms.md`](docs/axioms.md), and [`docs/limits.md`](docs/limits.md)

[MIT](LICENSE) © 2026 Maximus Powers
