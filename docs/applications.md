# Applications

This algorithm is honest today in one role and possible in a second. It is a toolkit for studying emergent behavior in an
evolving population, where the population's dynamics are the product. It may also be an engine for populations that live
inside a running system and adapt while it runs. The experiment in [`limits.md`](limits.md) section 5 answered "yes" to that
by its registered thresholds, on tolerances that an ordinary genetic algorithm on the same genome also meets; section 2.2 says
what that does and does not license.
It must never run a network's security. This document gives the conditions for each and the one safe shape for a security
experiment.

Ledgers: statements about other systems are *established* and cited ([`references.md`](references.md)). The conditions and
the security design are *adapted* from those sources, as marked. Judgments of fit are *ours*.

## 1. The conditions under which it may be the right tool

*Ours, drawn from where its relatives reported their wins* (embodied evolution: Bredeche, Haasdijk and Prieto 2018; local
selection: Menczer, Degeratu and Street 2000, abstract). All of these must hold:

1. **Many concurrent actors in a live system.** Many decisions are in flight at once, each made by one cell, and the host can
   tell which cell made which.
2. **Outcomes return one by one, late, out of order, or never.** The host answers each cell when its outcome is known, or
   reports it lost, or never answers. A central optimizer that wants one candidate scored per evaluation fits this poorly.
3. **Failure is cheap and frequent.** A cell that does badly costs little, and many cells fail every hour. The algorithm
   learns by losing cells, so a costly failure is a costly lesson.
4. **No central evaluator.** Nobody can score a candidate policy offline, and there is no simulator worth trusting. If there
   is one, use it with an ordinary optimizer.
5. **The world drifts slowly.** A population that keeps adapting is worth more than a point that converged last month.
6. **A per-cell answer exists.** The host can say, for each cell, how it went. A single global score with no per-actor answer
   does not fit (see section 2.3).

*Established:* online learning has been deployed where the signal is dense, quick and cheap to be wrong about. Contextual
bandits have run as a decision service on live traffic (Agarwal et al. 2016, abstract). Online-learning congestion control
adjusts a sender's rate continually from measured performance (Dong et al. 2018, abstract). Neither is evolution, and both
would be the first thing to try in their settings. They show the shape of a world in which adaptation inside a running system
pays.

## 2. Uses, and the condition each one needs

### 2.1 Studying and teaching emergence (honest today)

The product is the population's behavior: selfishness, conflict between a line and the whole, the rise and fall of
lineages, the evolution of choosiness and of life history. The origin project, a web page kept alive in flight as network
pings, measured exactly these against chance, and its central finding (selection favored a cell's own line over the whole)
matches the levels-of-selection prediction (Okasha 2005). The package ships measures against a neutral shadow
([`measures.md`](measures.md)), so that a claim of emergence is a number beside a control.

**Condition.** The world must give the cells something to do with each other. With a fixed signal from a host, the theory
suggests convergence and not continued novelty (Taylor 2015). A signal that depends on the population (frequency-dependent,
relative or coevolving), or a world the cells can change, is needed for anything to keep happening.

### 2.2 An engine for a living system (conditional)

Examples of the shape, not of tested uses:

- Per-request policies in a service with many concurrent requests (a timeout, a retry threshold, a route). Each request is a
  cell, and its outcome is its answer.
- Crawlers or probes in flight, each reporting back or not.
- Agents in a game or simulation that reproduce and die as part of play.

**Condition.** Each of the six conditions in section 1 holds, *and* the experiment in [`limits.md`](limits.md) section 5
shows the algorithm within 1.5 times the best baseline on a changing signal and, in the 2,000 trials after a change, within
1.1 times a steady-state genetic algorithm on the same genome (the protocol's test, amended before any run from one on
recovery).

**What the experiment found** ([`RESULT.md`](experiments/001-against-ordinary-methods/RESULT.md); medians of 20 seeds of 10⁶
trials). On its changing signal the algorithm's mean regret was 0.4336, 1.371 times sliding-window Thompson sampling's 0.3163;
in the 2,000 trials after a change it was 0.5556 against the same-genome genetic algorithm's 0.6559. So the condition holds.
But the genetic algorithm meets the first part as well (0.4339), the two are equal after the first 2,000 trials of each regime
(0.4004 against 0.4022), and the sliding-window bandits beat both. What this licenses is narrow: where the six conditions hold
and a population must keep acting through changes, this algorithm reacts to a change somewhat faster than an ordinary genetic
algorithm on the same genome and otherwise does as well as it on the changing signal; on the fixed signal the genetic
algorithm did better (0.1469 against 0.1581, lower at 17 of 20 seeds). Even the faster reaction is partly the genetic
algorithm's slowness: in the first 500 trials after a change a population with no heredity reacted as fast as this one
(0.6925 against 0.6875), and over the 2,000 trials it also passes the 1.1 bound (0.6555). Where a contextual bandit fits the
problem, use the bandit.

**What the host must expect.** Cheaters and exploiters early (Ray 1992). Extinctions, and so counted sowings from outside
(Ackley and Littman 1991). No best individual: what is learned is the living population, read through the read-out
([`interface.md`](interface.md)). A sparse signal will not be found unless the signal also pays for partial progress (Lenski
et al. 2003).

### 2.3 Not a fit: a goal that belongs to the whole

If the host cares about a property of the whole population and not of each cell, plain individual selection works against
it. That is the origin project's finding and the prediction of the literature (Waibel, Keller and Floreano 2009, abstract).
The established fix is aligned credit: pay each actor the difference it makes to the whole (Agogino and Tumer 2004). That fix
is the designer's hand and switches the conflict off. *Ours:* the package does not build it in. A host that wants it gives
it as its reward weight and says so, or uses a method built for team credit.

### 2.4 Generative and art projects

Where an unpredictable, living population is itself the thing shown, the algorithm's weakness as an optimizer does not
matter. *Ours:* this is a legitimate use, and it was the origin project's purpose. It needs no experiment to justify it, only
honesty about what the population is doing, which the measures provide.

## 3. Security

### 3.1 What the artificial-immune-system work found

Immune-inspired populations were tried for intrusion detection, and the closest of them is close to this design.

- **LISYS** (Hofmeyr and Forrest 2000). A population of network detectors on each host of a subnet. A detector is born at
  random, must survive a tolerization period without matching normal traffic, then matures, and dies at random or for lack
  of a second signal. An alarm that a human operator does not confirm within a delay kills the detector that raised it
  (costimulation). Confirmed detectors compete to become memory. On 50 days of one department's traffic, filtered to remove
  the servers that had "no stable definition of normal", with seven real incidents re-inserted into simulated time, it caught
  7 of 7 at 1.76 false positives a day. The authors showed that each suppressor of alarms mattered: tolerization cut false
  positives from 15 a day to 1.7, costimulation by a factor of 3. They also named the poisoning risk: a long tolerization lets
  the system be tolerized to rare nonself.
- **The machine-learning evaluation of LISYS** (Glickman, Balthrop and Forrest 2005). On 68 days of new traffic, with attacks
  staged by the authors and re-inserted, LISYS raised about 4.1 false positives a day against 101.7 false-positive packets a
  day for a baseline that stores every packet seen and flags anything new. The mechanisms that mattered most were those that
  suppress alarms, and costimulation is described as feedback from an expert teacher. Parameters were tuned on the first 42
  days.
- **Negative selection does not scale** (Kim and Bentley 2001). For an 80% detection rate on a small slice of traffic, their
  estimate needed 643,775,165 detectors, about 1,429 years to generate on their machine.
- **It does not beat statistics** (Stibor et al. 2005, abstracts). Real-valued negative selection was not competitive with
  statistical anomaly detection and was judged not appropriate for network intrusion detection.
- **The dendritic cell algorithm** is, viewed as a whole population, a single classifier whose applicability to more complex
  problems is "highly limited" (Stibor et al. 2009, abstract). A population of summing agents can collapse, on analysis, into
  one rule. If this algorithm's cells end up doing what one weighted sum would, the population adds nothing but cost.
- **Learning for intrusion detection in general** is rarely deployed, because attacks are outliers in an open world, errors
  are costly, labels do not come, traffic varies enormously and sound evaluation is hard (Sommer and Paxson 2010). Because
  intrusions are rare, the false-alarm rate, not the detection rate, limits a detector (Axelsson 2000, abstract).
- **A learner can be taught to accept an attack.** Slowly raised chaff made a PCA detector learn to accept the attack
  (Rubinstein et al. 2009, abstract). An online detector that keeps updating its idea of normal can be shifted by an
  attacker, bounded only by limits set outside it (Kloft and Laskov 2012, abstract).
- **Where evolution did earn a place in security,** it ran offline, on labeled data, setting weights on rules people wrote,
  under a target false-positive rate: SpamAssassin's scores were set by a genetic algorithm until a perceptron replaced it
  because it did the same job far faster (SpamAssassin documentation).

The network immune systems did not become deployed network detectors that we could find. What survived was the vocabulary,
the "have I seen this before" baseline, and the lesson that the second signal, a teacher, is what makes such a system usable.

### 3.2 Why this package must not run a network's security

*Ours, on the evidence above:*

1. **The signal is wrong for it.** Attacks at home or in a small site are rare, slow, unlabeled and shaped by an adversary.
   This algorithm learns from a dense signal and from death. A "dead" detector here is a missed intrusion.
2. **Its economy rewards quiet.** If cells are paid whenever nothing is confirmed, and raising an alarm costs a fare, the
   economy pays for silence. That follows from the rules. It has not been measured, and it does not need to be for the risk to
   rule out control.
3. **Its own measured tendency.** In the origin project, selection favored whatever was easiest to be paid for over the job
   (see [`limits.md`](limits.md) section 4). In security, the easiest thing to be paid for is to stay quiet.
4. **It can be steered.** Anything that adapts to what it sees can be trained by what it is shown (Rubinstein et al. 2009;
   Kloft and Laskov 2012, abstracts).
5. **A requisite-variety argument, stated qualitatively.** A regulator can absorb only as much variety of disturbance as it
   has variety of response (Ashby 1956). A population whose acts are a few numbers cannot regulate a threat space of far
   greater variety however long it evolves. The direction is sound. It is not a quantitative argument here.
6. **A package in a control path is itself an attack surface.**

Nothing supports "gets more secure over time" as a property of this method.

### 3.3 The only safe shape for an experiment

*Adapted from LISYS's costimulation (Hofmeyr and Forrest 2000), the evaluations of Glickman, Balthrop and Forrest (2005), and
the poisoning results (Rubinstein et al. 2009; Kloft and Laskov 2012).* If anyone runs this algorithm near a network's
defenses, it is an experiment beside the defense, never the defense.

1. **Every act is advisory.** A cell may raise or lower a detector's attention, rank what to show a person, or propose a label
   or a quarantine for a person or a fixed rule to accept. No act may open, allow, unblock, whitelist, or teach "this is
   normal". The library never receives an act with an effect.
2. **Fixed rules stay out of its reach.** Firewall rules, threat-feed blocks, quarantine of unknown devices, canaries and
   automatic rollback of any rule change keep deciding. The population cannot read or write them.
3. **The signal comes only from trusted sources, each rate-limited.** The sources are hits on canaries and honeytokens,
   attacks staged on purpose on a schedule, threat-feed matches seen inside the network, and a person's confirmations. A held-out set of staged
   attacks is never used as signal.
4. **An unconfirmed alarm costs the cell that raised it.** This is costimulation: an alarm nobody confirms is a cost, as in
   LISYS. A missing answer is never counted as evidence that all is well.
5. **Silence is never paid.** "Nothing happened" is not a signal.
6. **"Normal" moves slowly and never during an alarm.** Cap how far the learned baseline may move per week and how much of it
   any one source can contribute (Kloft and Laskov 2012, abstract). Learn nothing while an alarm is open.
7. **The yardstick is fixed before it runs.** "Better" means catching more of the held-out staged attacks at a fixed budget
   of false alarms a week, tracked over months, against a "have I seen this before" table (the packet-hash baseline of
   Glickman, Balthrop and Forrest 2005) and an online detector such as Kitsune (Mirsky et al. 2018, abstract), run beside it
   on the same stream. A poisoning drill (a slow, staged drift toward one held-out attack) passes only if that attack is still
   raised at the end.
8. **The library stays inert.** It needs no network, file system or code evaluation. It takes numbers and returns numbers. In
   a control path it is pinned and vendored.

**Not evidence that it works:** fewer alarms, a growing population, longer-lived cells, or longer genomes. Each of these also
happens when a population learns to keep quiet.
