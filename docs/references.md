# References

Every source cited in these documents, one entry each, grouped by topic. Each entry gives what was read: the full text, the
abstract only, or a record or documentation page. A source that was not opened is listed only where a document names it, and
the entry says so. Package figures were read from the registries in December 2026 and will change.

The technique called "random immigrants" in the literature on changing environments is named in several documents without
a citation, because its primary paper was not opened.

## Artificial life with endogenous fitness

- **Ackley, D., & Littman, M. (1991).** Interactions between learning and evolution. In C. G. Langton, C. Taylor, J. D.
  Farmer, & S. Rasmussen (Eds.), *Artificial Life II* (pp. 487–509). Addison-Wesley. Copy read:
  https://www.gwern.net/doc/reinforcement-learning/meta-learning/1992-ackley.pdf (full text; the year and pages are as
  printed on the copy).
  Cited for: the "laws of nature" stance (apart from the algorithm, the world decides); the extinction rates (no more than 18%
  of populations reached 10,000 steps and 1.8% the limit of one million); learning and evolution together outlasting either
  alone; the last population dying out near nine million steps.
- **Baum, E. B., & Durdanovic, I. (2000).** Evolution of cooperative problem solving in an artificial economy. *Neural
  Computation*, 12(12), 2743–2775. https://doi.org/10.1162/089976600300014700 (record and abstract:
  https://gpbib.cs.ucl.ac.uk/gp-html/baum_2000_NeurComp.html).
  Cited for: the Hayek machine; Blocks World goal stacks of 200 against at most 8 for other methods; an economy built to
  assign credit.
- **Bedau, M. A., Snyder, E., & Packard, N. H. (1998).** A classification of long-term evolutionary dynamics. In C. Adami et
  al. (Eds.), *Artificial Life VI* (pp. 228–237). MIT Press. https://people.reed.edu/~mab/papers/alife6.pdf (full text).
  Cited for: evolutionary activity measured against a neutral shadow; Echo's activity is bounded.
- **Bedau, M. A., & Packard, N. H. (1992).** Measurement of evolutionary activity, teleology, and life. In *Artificial Life
  II*. Addison-Wesley. Not opened. Named in [`measures.md`](measures.md) as the origin of the activity statistics, which are
  cited through Bedau, Snyder and Packard (1998).
- **Holland, J. H. (1995).** *Hidden Order: How Adaptation Builds Complexity*. Addison-Wesley. Not opened. Holland's seven
  properties and mechanisms of complex adaptive systems (aggregation, nonlinearity, resource flows, diversity; tags, internal
  models, building blocks) are cited only as Smith and Bedau (2000) list them.
- **Hraber, P. T., Jones, T., & Forrest, S. (1997).** The ecology of Echo. *Artificial Life*, 3(3), 165–190.
  https://www.cs.unm.edu/~forrest/publications/echo-97.pdf (full text).
  Cited for: Echo's design (resources added to each site at a set rate, a tax that kills an agent that cannot pay, genomes made
  of resources and copied from the reservoir, tags and conditions, recombination only when each agent finds the other
  acceptable); the rule added to stop agents that accept every mate from proliferating; life history as a world constant, so
  that selection cannot act on the size and number of offspring; a neutral model for comparison.
- **Lenski, R. E., Ofria, C., Pennock, R. T., & Adami, C. (2003).** The evolutionary origin of complex features. *Nature*,
  423, 139–144. https://doi.org/10.1038/nature01568 (full text:
  https://www.cs.princeton.edu/courses/archive/fall24/cos597C/bib/598-2017/adami03Nature.pdf).
  Cited for: energy paid for tasks in Avida; 23 of 50 populations evolved EQU when simpler functions were paid, 0 of 50 when
  only EQU was paid.
- **Menczer, F., Degeratu, M., & Street, W. N. (2000).** Efficient and scalable Pareto optimization by evolutionary local
  selection algorithms. *Evolutionary Computation*, 8(2), 223–247. https://doi.org/10.1162/106365600568185. Record and
  abstract:
  https://iro.uiowa.edu/esploro/outputs/journalArticle/Efficient-and-Scalable-Pareto-Optimization-by/9984380453102771
  (abstract only).
  Cited for: ELSA, local selection as an optimizer, with fitness from "the consumption of finite shared environmental
  resources"; "minimal selection pressure"; diversity "in a way similar to fitness sharing"; reported wins on multimodal and
  Pareto problems.
- **Ray, T. S. (1992).** Evolution, ecology and optimization of digital organisms. Santa Fe Institute Working Paper
  92-08-042. Copy read: https://faculty.cc.gatech.edu/~turk/bio_sim/articles/tierra_thomas_ray.pdf (full text; the
  working-paper number is from a bibliography, not from the copy).
  Cited for: Tierra; CPU time as energy and memory as material; the slicer and the reaper; parasites, hyper-parasites and
  cheaters; the reported 5.75-fold speedup of the copying algorithm.
- **Smith, R. M., & Bedau, M. A. (2000).** Is Echo a complex adaptive system? *Evolutionary Computation*, 8(4), 419–442.
  https://doi.org/10.1162/106365600568248 (full text: https://people.reed.edu/~mab/publications/papers/smith.pdf).
  Cited for: Echo "lacks the diversity of hierarchically organized aggregates"; mechanisms present "by fiat"; parameter
  sweeps changed nothing qualitative; Holland's theory as quoted.
- **Yaeger, L. (1994).** Computational genetics, physiology, metabolism, neural systems, learning, vision, and behavior or
  PolyWorld: Life in a new context. In C. G. Langton (Ed.), *Artificial Life III*. Addison-Wesley. Copy read:
  https://shinyverse.org/larryy/Yaeger.ALife3.pdf (full text).
  Cited for: mating when both agents express it; both parents give energy to the child, the fraction a gene; mutation rate
  and crossover points as genes; energy cost for every act, neural activity included; a steady-state genetic algorithm with
  an ad hoc fitness and a minimum-population refill (a random organism, a child of two of the fittest, or rarely the best
  ever) until a population sustains itself.

## Embodied and environment-driven evolution

- **Bredeche, N., Haasdijk, E., & Prieto, A. (2018).** Embodied evolution in collective robotics: A review. *Frontiers in
  Robotics and AI*, 5. https://arxiv.org/abs/1709.08992 (full text; also
  https://pmc.ncbi.nlm.nih.gov/articles/PMC7806005/).
  Cited for: the definition of embodied evolution; the trade-off between task and viability as the field's central problem;
  wins only "in some setups"; tasks "of limited interest"; credit assignment as open.
- **Bredeche, N., Montanier, J.-M., Liu, W., & Winfield, A. F. T. (2012).** Environment-driven distributed evolutionary
  adaptation in a population of autonomous robotic agents. *Mathematical and Computer Modelling of Dynamical Systems*,
  18(1), 101–129 (volume and pages from a registry listing, not from the copy). Preprint read:
  https://montanier.github.io/content/pdf/bredeche2012environment.pdf (full text).
  Cited for: mEDEA; genomes passed on encounter, the next one chosen by simple random sampling; no fitness function; a fixed
  population; robustness to abrupt change.
- **Haasdijk, E., Bredeche, N., & Eiben, A. E. (2014).** Combining environment-driven adaptation and task-driven
  optimisation in evolutionary robotics. *PLoS ONE*, 9(6), e98466. https://doi.org/10.1371/journal.pone.0098466 (full text:
  https://pmc.ncbi.nlm.nih.gov/articles/PMC4047010/).
  Cited for: MONEE; parental investment with no cost to the parent; a market that weights scarce tasks; its controls; its
  failure under strong pressure to specialize.
- **Montanier, J.-M., & Bredeche, N. (2011).** Surviving the tragedy of commons. In *Proceedings of the European Conference
  on Artificial Life (ECAL 2011)*. https://hal.archives-ouvertes.fr/inria-00601776 (abstract only).
  Cited for: altruism needed for survival emerging in mEDEA under assumptions about relatedness.
- **Waibel, M., Keller, L., & Floreano, D. (2009).** Genetic team composition and level of selection in the evolution of
  cooperation. *IEEE Transactions on Evolutionary Computation*, 13(3), 648–660. https://doi.org/10.1109/TEVC.2008.2011741
  (abstract: https://infoscience.epfl.ch/record/111745).
  Cited for: individual-level selection in genetically mixed teams doing worst when cooperation is costly.

## Learning classifier systems

- **Bull, L. (2014).** A brief history of learning classifier systems: From CS-1 to XCS. arXiv:1401.3607.
  https://arxiv.org/abs/1401.3607 (full text of the preprint; a journal version, said to be in *Evolutionary Intelligence*
  in 2015, was not checked).
  Cited for: Holland's system and the bucket brigade; "interest waned"; tags and rule hierarchies absent from modern LCS;
  ZCS; XCS and accuracy-based fitness; XCS solving known problems optimally and applied to data mining.

## Minimal criteria, novelty, quality-diversity and open-endedness

- **Banzhaf, W., Baumgaertner, B., Beslon, G., Doursat, R., Foster, J. A., McMullin, B., de Melo, V. V., Miconi, T., Spector,
  L., Stepney, S., & White, R. (2016).** Defining and simulating open-ended novelty: Requirements, guidelines, and
  challenges. *Theory in Biosciences*, 135(3), 131–161. https://doi.org/10.1007/s12064-016-0229-7 (abstract only).
  Cited for: variation, innovation and emergence as three kinds of novelty.
- **Brant, J. C., & Stanley, K. O. (2017).** Minimal criterion coevolution: A new approach to open-ended search. In
  *Proceedings of GECCO 2017*. Record and abstract: https://stars.library.ucf.edu/scopus2015/7496 (abstract only).
  Cited for: working agents and varied mazes with no fitness function and no novelty archive.
- **Cully, A., Clune, J., Tarapore, D., & Mouret, J.-B. (2015).** Robots that can adapt like animals. *Nature* (2015);
  preprint arXiv:1407.3501. https://arxiv.org/abs/1407.3501 (abstract only).
  Cited for: adapting after damage by searching a repertoire evolved in advance.
- **Lehman, J., & Stanley, K. O. (2011).** Abandoning objectives: Evolution through the search for novelty alone.
  *Evolutionary Computation*, 19(2), 189–223. https://doi.org/10.1162/EVCO_a_00025 (full text:
  https://www.cs.swarthmore.edu/~meeden/cs81/f17/papers/lehman_ecj11.pdf).
  Cited for: objectives can deceive search; novelty search on deceptive mazes.
- **Mouret, J.-B., & Clune, J. (2015).** Illuminating search spaces by mapping elites. arXiv:1504.04909.
  https://arxiv.org/abs/1504.04909 (abstract only).
  Cited for: MAP-Elites; a repertoire as output.
- **Soros, L. B., & Stanley, K. O. (2014).** Identifying necessary conditions for open-ended evolution through the
  artificial life world of Chromaria. In *ALIFE 14* (pp. 793–800). MIT Press. https://doi.org/10.7551/978-0-262-32621-6-ch128
  (full text read from an archived author copy by one of the researchers behind these documents; the editor could not
  reach a copy).
  Cited for: the four proposed necessary conditions; relative fitness as what the conditions leave out.
- **Soros, L. B., Cheney, N., & Stanley, K. O. (2016).** How the strictness of the minimal criterion impacts open-ended
  evolution. In *ALIFE XV*. https://doi.org/10.7551/978-0-262-33936-0-ch040 (full text:
  https://www.uvm.edu/neurobotics/pubs/pdf/2016_SorosCheneyStanley_HowTheStrictnessOfTheMinimalCriterionImpactsOpenEndedEvolution_ALIFE.pdf).
  Cited for: the strictness of the criterion deciding between complete stagnation (extremely strict or wholly relaxed) and
  orderly divergence; stagnation in every control run without a criterion; Chromaria having no explicit notion of
  competition or relative fitness.
- **Taylor, T. (2015).** Requirements for open-ended evolution in natural and artificial systems. arXiv:1507.07403.
  https://arxiv.org/abs/1507.07403 (full text).
  Cited for: five proposed requirements: robustly reproductive individuals; a medium allowing a practically unlimited
  diversity of individuals and interactions; individuals capable of producing more complex offspring, alone or two or more
  jointly; mutational pathways to other viable individuals; a drive for continued evolution, such as a changing adaptive
  landscape through coevolution, ecosystem engineering or niche construction.
- **Taylor, T., Bedau, M., Channon, A., Ackley, D., Banzhaf, W., et al. (2016).** Open-ended evolution: Perspectives from
  the OEE workshop in York. *Artificial Life*, 22(3), 408–423. https://doi.org/10.1162/ARTL_a_00210 (full text:
  https://publications.aston.ac.uk/id/document/88319).
  Cited for: hallmarks kept apart from hypothesized mechanisms; a single instance of a hallmark falls short of
  open-endedness; the ongoing evolution of evolvability as a kind of open-endedness; no finite run can establish that a
  measure is truly unbounded.
- **Wang, R., Lehman, J., Clune, J., & Stanley, K. O. (2019).** Paired open-ended trailblazer (POET). arXiv:1901.01753.
  https://arxiv.org/abs/1901.01753 (abstract only).
  Cited for: coevolving environments and agents to solve challenges direct optimization did not.

## Levels of selection and credit for a share of the whole

- **Agogino, A., & Tumer, K. (2004).** Efficient evaluation functions for multi-rover systems. In *Proceedings of GECCO
  2004*. Copy read: https://ntrs.nasa.gov/api/citations/20040068184/downloads/20040068184.pdf (full text).
  Cited for: the difference evaluation (the global score less the score without the agent); aligned evaluations beating the
  global one by up to 600% on a rover domain.
- **Agogino, A., & Tumer, K. (2008).** Efficient evaluation functions for evolving coordination. *Evolutionary
  Computation*, 16(2), 257–288. https://doi.org/10.1162/evco.2008.16.2.257 (abstract only, read through a search result; the
  title and pages are from a record and were not checked against the paper).
  Cited for: the journal version's "up to 400%".
- **Frank, S. A. (1995).** Mutual policing and repression of competition in the evolution of cooperative groups. *Nature*,
  377, 520–522. https://doi.org/10.1038/377520a0 (abstract only).
  Cited for: self-restraint is not enough; policing must evolve.
- **Frank, S. A. (2012).** Natural selection. IV. The Price equation. *Journal of Evolutionary Biology*, 25(6), 1002–1019.
  https://doi.org/10.1111/j.1420-9101.2012.02498.x (full text: https://pmc.ncbi.nlm.nih.gov/articles/PMC3354028/).
  Cited for: the Price equation, w̄Δz̄ = Cov(w, z) + E(wΔz); its recursive expansion over nested levels, which Frank credits
  to Price (1972).
- **Michod, R. E. (2007).** Evolution of individuality during the transition from unicellular to multicellular life.
  *PNAS*, 104(suppl. 1), 8613–8618. https://doi.org/10.1073/pnas.0701489104 (full text:
  https://pmc.ncbi.nlm.nih.gov/articles/PMC1876437/).
  Cited for: the conflict mediators of the transition to multicellular life (high kinship from a single cell, a lowered
  mutation rate, self-policing, parental control, programmed cell death, determinate size, early germ-soma separation); a
  group becoming indivisible, and so an individual.
- **Okasha, S. (2005).** Multilevel selection and the major transitions in evolution. *Philosophy of Science*, 72(5),
  1013–1025. https://doi.org/10.1086/508102 (full text read by one of the researchers behind these documents; the record was
  checked by the editor).
  Cited for: MLS1 against MLS2; collectives must form lineages for group-level selection of the second kind.
- **Price, G. R. (1972).** Extension of covariance selection mathematics. *Annals of Human Genetics*, 35(4), 485–490. Not
  opened. Cited only through Frank (2012), as the source of the recursive expansion.
- **Potter, M. A., & De Jong, K. A. (2000).** Cooperative coevolution: An architecture for evolving coadapted
  subcomponents. *Evolutionary Computation*, 8(1), 1–29. https://doi.org/10.1162/106365600568086 (abstract:
  https://cs.gmu.edu/~mpotter/abstract_ecj00.html).
  Cited for: a part scored by how the whole does with it.
- **Riolo, R. L., Cohen, M. D., & Axelrod, R. (2001).** Evolution of cooperation without reciprocity. *Nature*, 414,
  441–443. https://doi.org/10.1038/35106555 (abstract only).
  Cited for: cooperation by tags with no memory of encounters.
- **Roberts, G., & Sherratt, T. N. (2002).** Does similarity breed cooperation? *Nature*, 418, 499–500.
  https://doi.org/10.1038/418499b (abstract only).
  Cited for: the dispute over tag cooperation; it collapses when same-tag agents may decline. Cited as a dispute, not a
  settled result.
- **Traulsen, A., & Nowak, M. A. (2006).** Evolution of cooperation by multilevel selection. *PNAS*, 103(29), 10952–10955.
  https://doi.org/10.1073/pnas.0602530103 (full text: https://pmc.ncbi.nlm.nih.gov/articles/PMC1544155/).
  Cited for: a group that reaches its largest size splits and another group, chosen at random, is removed, with no group
  fitness computed; cooperation favored if b/c > 1 + n/m (n the largest group size, m the number of groups), under weak
  selection and rare splitting.

## Measurement and cautions from complexity theory

- **Ashby, W. R. (1956).** *An Introduction to Cybernetics*. Chapman & Hall. Free edition:
  http://pespmc1.vub.ac.be/books/IntroCyb.pdf, ch. 11 (full text).
  Cited for: requisite variety, used qualitatively.
- **Dolson, E. L., Vostinar, A. E., Wiser, M. J., & Ofria, C. (2019).** The MODES toolbox: Measurements of open-ended
  dynamics in evolving systems. *Artificial Life*, 25(1), 50–73. https://doi.org/10.1162/artl_a_00280 (full text:
  https://par.nsf.gov/biblio/10104628).
  Cited for: change, novelty, complexity and ecology metrics with a persistence filter.
- **Kauffman, S. A., & Johnsen, S. (1991).** Coevolution to the edge of chaos: Coupled fitness landscapes, poised states, and
  coevolutionary avalanches. *Journal of Theoretical Biology*, 149(4), 467–505. https://doi.org/10.1016/S0022-5193(05)80094-3
  (read by one of the researchers behind these documents).
  Cited for: fitness landscapes deformed by the adaptive moves of coevolving partners.
- **Mitchell, M., Hraber, P. T., & Crutchfield, J. P. (1993).** Revisiting the edge of chaos: Evolving cellular automata to
  perform computations. *Complex Systems*, 7, 89–130. https://arxiv.org/abs/adap-org/9303003 (full text).
  Cited for: their finding that "the interpretation of the original results is not correct": the evolutionary form of the
  edge-of-chaos claim is not supported.

## Baselines and online learning in live systems

- **Agarwal, A., et al. (2016).** Making contextual decisions with low technical debt (first version titled "A multiworld
  testing decision service"). arXiv:1606.03966. https://arxiv.org/abs/1606.03966 (abstract only).
  Cited for: contextual bandits run on live traffic with a quick, dense reward.
- **Dong, M., Meng, T., Zarchy, D., Arslan, E., Gilad, Y., Godfrey, B., & Schapira, M. (2018).** PCC Vivace: Online-learning congestion control. In *15th USENIX Symposium on Networked
  Systems Design and Implementation (NSDI 18)*. https://www.usenix.org/conference/nsdi18/presentation/dong (abstract only).
  Cited for: online learning from every round trip, where a bad step is cheap.
- **Auger, A., & Hansen, N. (2013).** Linear convergence on positively homogeneous functions of a comparison based step-size
  adaptive randomized search: The (1+1) ES with generalized one-fifth success rule. arXiv:1310.8397.
  https://arxiv.org/abs/1310.8397 (abstract only).
  Cited for: the (1+1)-ES with a generalized one-fifth success rule (baseline B5 of the protocol).
- **Garivier, A., & Moulines, E. (2011).** On upper-confidence bound policies for switching bandit problems. In
  *Algorithmic Learning Theory (ALT 2011)*. Preprint titled "On upper-confidence bound policies for non-stationary bandit
  problems": https://arxiv.org/abs/0805.3415 (full text of the preprint; the published title and venue were not checked).
  Cited for: discounted and sliding-window UCB under abrupt changes, matching the lower bound on regret up to a logarithmic
  factor; the baseline for a drifting signal.
- **Hansen, N. (2016).** The CMA evolution strategy: A tutorial. arXiv:1604.00772. https://arxiv.org/abs/1604.00772
  (abstract only).
  Cited for: CMA-ES (baseline B7 of the protocol).
- **Luby, M., Vicisano, L., Gemmell, J., Rizzo, L., Handley, M., & Crowcroft, J. (2002).** The use of forward error
  correction (FEC) in reliable multicast. RFC 3453. https://www.rfc-editor.org/rfc/rfc3453 (section 2.2 read).
  Cited for: a block erasure code, from any k encoding symbols of which the k source symbols can be rebuilt (the coded
  flock).
- **Russo, D., Van Roy, B., Kazerouni, A., Osband, I., & Wen, Z. (2018).** A tutorial on Thompson sampling. *Foundations and
  Trends in Machine Learning*, 11(1). arXiv:1707.02038. https://arxiv.org/abs/1707.02038 (abstract only).
  Cited for: Thompson sampling (baselines B2 and B3 of the protocol).
- **Salimans, T., Ho, J., Chen, X., Sidor, S., & Sutskever, I. (2017).** Evolution strategies as a scalable alternative to
  reinforcement learning. arXiv:1703.03864. https://arxiv.org/abs/1703.03864 (full text).
  Cited for: a strong central evolution strategy needing 3 to 10 times the data of deep reinforcement learning.

## Security

- **Axelsson, S. (2000).** The base-rate fallacy and the difficulty of intrusion detection. *ACM Transactions on Information
  and System Security*, 3(3), 186–205. https://dblp.org/rec/journals/tissec/Axelsson00 (abstract only).
  Cited for: the false-alarm rate, not the detection rate, limits a detector of rare events.
- **Glickman, M., Balthrop, J., & Forrest, S. (2005).** A machine learning evaluation of an artificial immune system.
  *Evolutionary Computation*, 13(2), 179–212. https://doi.org/10.1162/1063656054088503 (full text:
  https://www.cs.unm.edu/~forrest/classes/immuno-class/readings/glickman.pdf).
  Cited for: LISYS at about 4.1 false positives a day against 101.7 for a store-everything baseline; staged and re-inserted
  attacks; alarm suppressors mattering most; costimulation as a teacher's feedback.
- **Hofmeyr, S. A., & Forrest, S. (2000).** Architecture for an artificial immune system. *Evolutionary Computation*, 8(4),
  443–473. https://doi.org/10.1162/106365600568257 (full text:
  https://www.cs.unm.edu/~forrest/classes/cs523-2015/readings/ARTIS-hofmeyr_forrest.pdf).
  Cited for: LISYS's detector life cycle; costimulation; 7 of 7 incidents at 1.76 false positives a day on filtered traffic
  with re-inserted incidents; the effect of each mechanism; the risk of being tolerized to rare nonself.
- **Kim, J., & Bentley, P. J. (2001).** An evaluation of negative selection in an artificial immune system for network
  intrusion detection. In *Proceedings of GECCO 2001*. https://homeostasis.scs.carleton.ca/~soma/biosec/readings/kim-bentley.pdf
  (full text; the venue is not printed on the copy).
  Cited for: the scaling problem: 643,775,165 detectors, about 1,429 years to generate.
- **Kloft, M., & Laskov, P. (2012).** Security analysis of online centroid anomaly detection. *Journal of Machine Learning
  Research*, 13, 3681–3724. https://jmlr.org/papers/v13/kloft12b.html (abstract only).
  Cited for: an online detector of normal behavior can be shifted by an attacker, bounded only by outside limits.
- **Mirsky, Y., Doitshman, T., Elovici, Y., & Shabtai, A. (2018).** Kitsune: An ensemble of autoencoders for online network
  intrusion detection. In *NDSS 2018*. https://arxiv.org/abs/1802.09089 (abstract only).
  Cited for: an online, unsupervised detector light enough for a small computer; the baseline a population would have to beat.
- **Rubinstein, B. I. P., Nelson, B., Huang, L., Joseph, A. D., Lau, S., Rao, S., Taft, N., & Tygar, J. D. (2009).**
  ANTIDOTE: Understanding and defending against poisoning of anomaly detectors. In *Proceedings of the 9th ACM SIGCOMM
  Internet Measurement Conference*. https://doi.org/10.1145/1639562.1639592 (abstract only).
  Cited for: slow poisoning that teaches a PCA detector to accept an attack.
- **Sommer, R., & Paxson, V. (2010).** Outside the closed world: On using machine learning for network intrusion detection.
  In *2010 IEEE Symposium on Security and Privacy* (pp. 305–316). https://ieeexplore.ieee.org/document/5504793 (full text
  read from a course copy).
  Cited for: why learning is rarely deployed for intrusion detection.
- **SpamAssassin project (Apache Software Foundation).** GeneticAlgorithm (wiki page) and README.perceptron.
  https://cwiki.apache.org/confluence/spaces/SPAMASSASSIN/pages/119543090/GeneticAlgorithm and
  https://svn.apache.org/repos/asf/spamassassin/trunk/masses/README.perceptron (read in part).
  Cited for: rule scores set offline by a genetic algorithm on hand-sorted mail, later replaced by a perceptron.
- **Stibor, T., Mohr, P., Timmis, J., & Eckert, C. (2005).** Is negative selection appropriate for anomaly detection? In
  *Proceedings of GECCO 2005*. https://doi.org/10.1145/1068009.1068061 (abstract only; with the group's companion abstracts
  at https://www.sec.in.tum.de/i20/publications/a-comparative-study-of-real-valued-negative-selection-to-statistical-anomaly-detection-techniques).
  Cited for: real-valued negative selection needing both classes where a one-class SVM needs one, and not competing with
  statistical anomaly detection.
- **Stibor, T., Oates, R., Kendall, G., & Garibaldi, J. M. (2009).** Geometrical insights into the dendritic cell algorithm.
  In *Proceedings of GECCO 2009* (pp. 1275–1282).
  https://www.sec.in.tum.de/i20/publications/geometrical-insights-into-the-dendritic-cell-algorithm (abstract only).
  Cited for: the dendritic cell population acting as one classifier, with applicability to complex problems "highly
  limited".

## Packages and documentation

- **Avida repository.** https://github.com/devosoft/avida. Cited for: a research world, not a library.
- **DEAP documentation.** https://deap.readthedocs.io/en/master/tutorials/basic/part2.html. Cited for: operator registries in
  which the user swaps in selection and variation; statistics of a run.
- **emevo repository.** https://github.com/oist/emevo. Cited for: an embodied-evolution library its author calls "not very
  usable for others".
- **evosax repository.** https://github.com/RobertTLange/evosax. Cited for: a functional ask-and-tell interface that threads a
  random key through every call.
- **EvoTorch user guide.** https://docs.evotorch.ai/v0.6.1/user_guide/general_usage/. Cited for: loggers and status reports
  of a run.
- **Gymnasium API.** https://gymnasium.farama.org/api/env/. Cited for: the split of a real end (terminated) from a stop
  imposed from outside (truncated); `reset(seed=)`.
- **LEAP documentation.** https://leap-gmu.readthedocs.io/en/latest/distributed.html. Cited for: asynchronous steady-state
  evaluation with a fitness-based inserter; probes that report on a run.
- **Nevergrad documentation.** https://facebookresearch.github.io/nevergrad/optimization.html. Cited for: ask-and-tell, and
  tells that "can be called in arbitrary order".
- **npm registry.** Package entries at https://registry.npmjs.org/neataptic and https://registry.npmjs.org/geneticalgorithm;
  weekly downloads at https://api.npmjs.org/downloads/point/last-week/neataptic (and the same for `geneticalgorithm`);
  neataptic's README at https://github.com/wagenaartje/neataptic. Cited for: release dates, download counts and maintenance
  status.
- **Optuna documentation.** https://optuna.readthedocs.io/en/stable/tutorial/20_recipes/009_ask_and_tell.html. Cited for:
  the ask-and-tell interface; the trial states `FAIL` and `PRUNED`.
- **PettingZoo AEC API.** https://pettingzoo.farama.org/api/aec/. Cited for: the environment owning time and the set of
  agents.
- **pycma repository.** https://github.com/CMA-ES/pycma. Cited for: the reference CMA-ES with an ask-and-tell interface.
- **pyribs documentation.** https://docs.pyribs.org/en/stable/. Cited for: a maintained quality-diversity library (PyPI name
  `ribs`), whose population output is read through queries.
- **PyPI download statistics.** https://pypistats.org/api/packages/{name}/recent for `optuna`, `cma`, `nevergrad`, `ribs`
  and `xcsf`. Cited for: monthly download counts.
- **Vowpal Wabbit tutorial.** Contextual bandits and Vowpal Wabbit.
  https://vowpalwabbit.org/docs/vowpal_wabbit/python/latest/tutorials/python_Contextual_bandits_and_Vowpal_Wabbit.html.
  Cited for: logging each action with its cost and probability, so a policy can be evaluated off line.
- **XCSF repository.** https://github.com/xcsf-dev/xcsf. Cited for: a maintained XCS implementation.
