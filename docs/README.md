# The documents

The README at the top of the repository is for using the package. These documents are for understanding it, defending it,
and building experiments on it. They are written so that a paper could be assembled from them.

## The three ledgers

Every principle, mechanism and claim in this repository is filed under exactly one of three headings, and says which:

- **Established.** From the literature, cited, used as given.
- **Adapted.** Taken from the literature and changed. The entry says what was changed and why.
- **Ours.** A position taken here, or a rule found in the project this algorithm came from. The entry gives the reasoning,
  and the evidence from our own runs for it and against it.

A claim with no ledger does not go in. A citation is listed only if the source was opened and says what it is cited for.

## What goes where

| Document | What it answers | State |
|---|---|---|
| [`position.md`](position.md) | What we believe about how complexity emerges in an evolving population, and what a designer does that kills it. The opinionated part, stated plainly. | to write |
| [`axioms.md`](axioms.md) | The short list everything follows from. Each axiom with its ledger, and what was deliberately left out of the core. | to write |
| [`ledger.md`](ledger.md) | One table: every mechanism in the code, its ledger, its source or its evidence. | to write |
| [`prior-art.md`](prior-art.md) | The closest relatives (artificial life with endogenous fitness, embodied evolution, learning classifier systems, quality-diversity, credit assignment in groups) and, axiom by axiom, how this differs. | to write |
| [`design.md`](design.md) | How the code is laid out, what is sealed and why, and what a project can and cannot reach. | to write |
| [`interface.md`](interface.md) | The full reference: senses, acts, signals, saving, watching a run. | to write |
| [`measures.md`](measures.md) | How emergence is measured here and not merely asserted, each measure against what chance would give. | to write |
| [`origin.md`](origin.md) | Where the algorithm came from: a web page kept alive in flight as network pings, the rules that were tried and dropped, and what the runs showed, including the finding that selection favored a cell's own line over the whole. | to write |
| [`novelty.md`](novelty.md) | What, if anything, is new here; the candidate contributions for a paper, each with the experiment that would establish or sink it. | to write |
| [`limits.md`](limits.md) | Where this loses to ordinary methods, and to which. | to write |
| [`experiments/`](experiments/) | One folder per experiment: the question, the protocol, the command and seed that reproduce it, the result. | empty |
| [`references.md`](references.md) | Every source cited anywhere, checked. | to write |

## Rules for these documents

- Theory first: a mechanism is argued for here before it is written in `src/`.
- Nothing is added to the core that is the designer's hand doing what the population could compose for itself. Where we
  chose to intervene anyway, `ledger.md` says so and why.
- Every number is reproducible from this repository with a command and a seed, or it is marked as taken from the origin
  project's record.
- Plain words. American spelling.
