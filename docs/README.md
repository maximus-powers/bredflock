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
| [`position.md`](position.md) | What we believe about how complexity emerges in an evolving population, and what a designer does that kills it. The opinionated part, with the hardest objection to it at full strength. | written, edited; corrected to the boundary; brought to experiment 001's result |
| [`axioms.md`](axioms.md) | The ten laws the package follows, which are the origin algorithm's laws with the site taken out, each with its ledger; the package's constants, including the exact reading of a strand and the crossing; the five test builds; and what is not in the package. | settled after two challenges |
| [`ledger.md`](ledger.md) | The author's ruling on the boundary, then one table of every mechanism: its ledger, its source or its evidence, and where it lives (a law of the package, the interface, the measures, or the origin world). Also the few departures from the origin algorithm, each with its reason, and what was declined and why. | settled after two challenges; evidence from experiment 001 added |
| [`boundary.md`](boundary.md) | Where the package ends and a host's world begins: the test for a concept, the ten concepts that cross the line (each with the package's law, the host's part, its use in the origin project and the unrelated uses that need it), the concepts left out and why, and the origin project's flock built on top, rule by rule. | settled after two challenges |
| [`prior-art.md`](prior-art.md) | The closest relatives (artificial life with endogenous fitness, embodied evolution, learning classifier systems, minimal criteria and quality-diversity, credit for a share of a group's result), the packages that exist, and, axiom by axiom, how this differs. | written, edited; corrected to the boundary |
| [`design.md`](design.md) | How the code is to be laid out, what is sealed, what a host supplies, what it can and cannot reach, what the wall cannot stop and what the record shows instead, and the proof the first build must pass: the origin world against the origin model run beside it. | settled; the core and the measures built |
| [`interface.md`](interface.md) | The full reference for the first build: the calls, the hooks a host may give (senses at a meeting, a birth, tariffs, rewards), the steps of an answer in order, answers that never come or count for nothing, sowing, the flow, places, saving, views, events, test builds. | the reference for the core as built |
| [`measures.md`](measures.md) | How emergence is measured here and not merely asserted, each measure against a reference that removes the cause claimed. | written, edited; corrected to the boundary; first used in experiment 001 |
| [`origin.md`](origin.md) | Where the algorithm came from: a web page kept alive in flight as network pings, the rules that were tried and dropped, and what the runs showed, including the finding that selection favored a cell's own line over the whole. | written, edited; corrected to the boundary |
| [`novelty.md`](novelty.md) | What, if anything, is new here: the candidate contributions for a paper, each with the experiment that would establish or sink it. | written, edited; corrected to the boundary; brought to experiment 001's result (Candidate 1a sunk on its tasks) |
| [`limits.md`](limits.md) | Where this loses to ordinary methods, to which, the origin project's results against it, and what the boundary costs other uses. | written, edited; brought to the settled boundary and to experiment 001's result |
| [`use-cases.md`](use-cases.md) | Five hosts far from the origin project, written to test the boundary: each use, a dozen lines of host code, the concepts it needs, and whether this algorithm is the right tool for it against ordinary methods. | written; no host run |
| [`applications.md`](applications.md) | Where it may be the right tool, under which conditions, and why it must never run a network's security. | written, edited; corrected to the boundary; brought to experiment 001's result |
| [`experiments/`](experiments/) | One folder per experiment: the question, the protocol, the command and seed that reproduce it, the result. | [`001`](experiments/001-against-ordinary-methods/PROTOCOL.md): pre-registered, amended before any run, run once (500 runs, none crashed); [result](experiments/001-against-ordinary-methods/RESULT.md): yes by the registered thresholds, on lenient tolerances; equal to an ordinary GA on the same genome over a whole run, faster only in the 2,000 trials after a change, beaten by sliding-window bandits on both tasks |
| [`references.md`](references.md) | Every source cited anywhere, with what was read of it. | written, edited |

The author has ruled on where the package ends: the package holds laws, and a host's world holds tariffs and meaning. The
rules of the origin project that are about its site (a child priced by rarity, income by piece and pay for the trip,
restocking with outsiders, the squeeze, aging and a cost on holding energy) are rules of the origin world, built on the
package. The ruling is stated in [`position.md`](position.md), section 3, and in [`ledger.md`](ledger.md), and the line is
drawn in [`boundary.md`](boundary.md). The line was tested by writing the origin world on the interface and by writing five
unrelated hosts ([`use-cases.md`](use-cases.md)), and settled where the two pulled apart in favor of the origin's exact
behavior, with the cost to other uses in [`limits.md`](limits.md), section 6.

## Rules for these documents

- Theory first: a mechanism is argued for here before it is written in `src/`.
- Nothing is added to the package that is specific to one host's purpose. A concept enters the package only if the origin
  project and at least one unrelated use need it. A concept only unrelated uses need stays out, and its cost is written in
  `limits.md`. Where a world intervenes by its tariffs or rewards, `ledger.md` says so and why.
- Every number is reproducible from this repository with a command and a seed, or it is marked as taken from the origin
  project's record or from a rerun of the origin model.
- Plain words. American spelling.
