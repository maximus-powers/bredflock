# The documents

The README at the top of the repository is for using the package. These documents are for understanding it, defending it,
and building experiments on it. They are written so that a paper could be assembled from them.

## The three ledgers

Every principle, mechanism and claim in this repository is filed under exactly one of three headings, and says which:

- **Established.** From the literature, cited, used as given.
- **Adapted.** Taken from the literature and changed. The entry says what was changed and why.
- **Ours.** A position taken here, or a rule found in the project this algorithm came from. The entry gives the reasoning,
  and the evidence from our own runs for it and against it.

A claim with no ledger does not go in. A source is cited for a claim only if it was opened and says what it is cited for. A
source that is only named, as the origin of something cited through another paper, is listed in
[`references.md`](references.md) and marked as not opened. Where a rule of the origin project has an earlier name in the
literature, the rule is filed as ours and its earlier name is given beside it, so that nothing established is claimed.

## What goes where

| Document | What it answers | State |
|---|---|---|
| [`position.md`](position.md) | What we believe about how complexity emerges in an evolving population, and what a designer does that kills it. The opinionated part, with the hardest objection to it at full strength. | written, edited |
| [`axioms.md`](axioms.md) | The eight laws everything in the core follows from, each with its ledger, and what was deliberately left out of the core. | written, edited |
| [`ledger.md`](ledger.md) | One table: every mechanism, its ledger, its source or its evidence, and whether it is in the core. | written, edited |
| [`prior-art.md`](prior-art.md) | The closest relatives (artificial life with endogenous fitness, embodied evolution, learning classifier systems, minimal criteria and quality-diversity, credit for a share of a group's result), the packages that exist, and, axiom by axiom, how this differs. | written, edited |
| [`design.md`](design.md) | How the code is to be laid out, what is sealed and why, and what a host project can and cannot reach. | written, edited; nothing built |
| [`interface.md`](interface.md) | The full reference for the first build: senses, acts, answers, sowing, saving, watching a run. | written, edited; nothing built |
| [`measures.md`](measures.md) | How emergence is measured here and not merely asserted, each measure against a reference that removes the cause claimed. | written, edited |
| [`origin.md`](origin.md) | Where the algorithm came from: a web page kept alive in flight as network pings, the rules that were tried and dropped, and what the runs showed, including the finding that selection favored a cell's own line over the whole. | written, edited |
| [`novelty.md`](novelty.md) | What, if anything, is new here: the candidate contributions for a paper, each with the experiment that would establish or sink it. | written, edited |
| [`limits.md`](limits.md) | Where this loses to ordinary methods, to which, and the origin project's results against it. | written, edited |
| [`applications.md`](applications.md) | Where it may be the right tool, under which conditions, and why it must never run a network's security. | written, edited |
| [`experiments/`](experiments/) | One folder per experiment: the question, the protocol, the command and seed that reproduce it, the result. | [`001`](experiments/001-against-ordinary-methods/PROTOCOL.md): pre-registered, not run |
| [`references.md`](references.md) | Every source cited anywhere, with what was read of it. | written, edited |

Six decisions are the author's and are still open. Each is marked in the text with the sentence "Open: the author has not
yet ruled on this." They concern the rules of the origin project that the theory files as the designer's hand: a child priced
by rarity, income by what a cell carries, restocking with outsiders, the flow that tightens while a goal is met, aging, and a
cost on holding energy.

## Rules for these documents

- Theory first: a mechanism is argued for here before it is written in `src/`.
- Nothing is added to the core that is the designer's hand doing what the population could compose for itself. Where we
  chose to intervene anyway, `ledger.md` says so and why.
- Every number is reproducible from this repository with a command and a seed, or it is marked as taken from the origin
  project's record.
- Plain words. American spelling.
