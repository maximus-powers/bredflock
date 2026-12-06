# bredflock

Evolution without a fitness function. A population of small cells lives inside a running system; each one acts, the system
answers with a signal, and everything else (who lives, who meets, who breeds, what a child inherits) is the cells' own affair.

**Status: nothing to install yet.** The algorithm exists and runs inside the project it grew up in. This repository is where
it is being stated as theory first and then rebuilt as the least code that implements that theory. The name is a working
name.

## What this README will hold

A quick start, the interface (what a project declares, what it reads, what it tells the cells), and how to hook the
population into another project. The reasoning is not here; it is in [`docs/`](docs/README.md).

## What it is not

It is not a general optimizer. Nothing ranks candidates or copies the best one, and there is no best individual to read out
at the end: what has been learned is the living population. Where a problem has a clear score for one candidate and trials
are costly, an ordinary evolutionary algorithm or a gradient is the better tool. [`docs/`](docs/README.md) says where this
kind of evolution earns its place and where it does not, with the evidence.
