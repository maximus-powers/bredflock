# 000. The origin on the package

## The question

Can the origin project's bred flock be written as one world on the package, with every rule of that flock that is not a law
of the package in the world file and nothing of it in `src/`, and behave as the origin model does? This is the proof that
[`design.md`](../../design.md), section 6, and [`boundary.md`](../../boundary.md), section 1, rule 2, require before any other
experiment.

## The protocol

- **The rebuild** is [`examples/origin/world.js`](../../../examples/origin/world.js) (the origin world on the package's
  interface) flying on [`examples/origin/net.js`](../../../examples/origin/net.js) (the origin model's simulated line, rebuilt:
  machines at their trip times, wandering loss, gaps, stalls, bad stretches, total losses, the wire's ceiling, the ground's
  judgment of loss, the coded flock as traffic) with the machine table
  [`examples/origin/machines.json`](../../../examples/origin/machines.json).
- **The target** is the origin model (the origin project's `model.js`, which is not in this repository) run beside it at its
  own present defaults. The model takes a seed already, so it is run unchanged: no copy of it was made. The comparison script
  only listens to its measures to count what its hourly rows do not (births priced below the first act, and the acts at rest
  at each census).
- **The same settings.** The rebuild reads the bred flock's share of the wire (197,000 bytes a second), the starting flow
  (185,180) and the page's 16 piece sizes from the model, so both run the same values. The model cuts its page into pieces
  from the origin project's live page, which has changed since these runs; see "Reproducing the stored rows" below.
- **The same line.** Both fly on the same 1,017 trip times. The machines that lose more than the rest are drawn by the same
  rule (one in 13, losing 12.3, 7.8, 5.8, 3.2 or 1.9% more), but the origin draws them again for each seed and the rebuild
  uses the one table in `machines.json`, drawn once by that rule (70 such machines, 59 of them at or above the 120 ms that is
  flown).
- **Six seeds each** (41 to 46), **eight simulated hours each**, compared over the rows for hours 3 to 8.
- **The figures**: losses of the page an hour (not counting a total loss), living cells (the mean of a census every 10 s),
  births an hour, mean pieces a cell (the cells the ground believes alive, at the hour), `choosy` and `trip` at rest (the mean
  over the ground's cells at each census, in the origin's own rounded units, averaged over the hour), starvations an hour, and
  the share of births priced below the child's first act (a child born with no energy).
- **The test**, fixed before the runs: the rebuild passes on a figure if its mean over the six seeds lies between the lowest
  and the highest of the origin model's six per-seed values. Nothing was tuned: the first full run is the result.

## The commands

From the repository's root, with `ORIGIN` the path to the origin project's `model.js`:

```sh
D=docs/experiments/000-the-origin-on-the-package/data
for s in 41 42 43 44 45 46; do
  node examples/origin/compare.js origin  "$ORIGIN"         $s 8 > $D/origin-s$s.json
  node examples/origin/compare.js rebuild $D/origin-s$s.json $s 8 > $D/rebuild-s$s.json
done
node examples/origin/compare.js table $D
```

Every run records its `inputs` (the piece sizes, the share of the wire and the starting flow), the rebuild takes them from the
origin's run of the same seed, and the table says whether the two sides ran on the same inputs. The runs below were made with
the model's path in place of the stored run, before runs recorded their inputs.

The runs were made two at a time under `nice -n 10` on Node 24.22.1. An eight-hour run took 96 to 124 s for the origin
model and 195 to 290 s for the rebuild (the `seconds` field of each data file). A rebuild run repeats exactly from its seed:
two runs of `compare.js rebuild - 7 1` gave identical rows. Without the origin, `node examples/origin/compare.js rebuild - <seed>`
runs the rebuild alone on the page sizes in `world.js` and a share of 197,000.

### Reproducing the stored rows

The stored runs were made on 2026-12-06, when the origin's page cut into the 16 piece sizes that
[`examples/origin/world.js`](../../../examples/origin/world.js) holds as `PAGE`. The page changed later that day, so the model
now cuts it into other sizes, and a run that reads them from the model no longer gives the stored rows (a review found every
hourly row of seeds 42 and 45 different). The inputs were then added to every stored file, and checked against the rows:

- `node examples/origin/compare.js rebuild - <seed> 8`, which runs on `PAGE`, 197,000 and 185,180 from this repository alone,
  gave rows identical to the stored rebuild rows at every seed, 41 to 46, one run each under `nice -n 10`
  (seed 42 before the package gained its fifth test build, the other five after it).
- The origin model at seed 42, run unchanged but with its page read from an earlier copy whose piece sizes are exactly `PAGE`,
  gave rows identical to the stored origin rows. The other five origin seeds were not run again; their files were made within
  the same twenty minutes as seed 42's.

So the rebuild's stored rows reproduce from this repository. The origin's reproduce only from the origin project as it was,
which this repository does not hold.

## The result

Every figure passes. From [`data/table.md`](data/table.md):

| figure | origin, mean ± sd [lowest, highest seed] | rebuild, mean ± sd [lowest, highest seed] | inside the origin's spread |
|---|---|---|---|
| losses of the page an hour | 9.22 ± 1.99 [6.33, 12.17] | 8.00 ± 1.76 [6.17, 10.00] | yes |
| living cells | 57.55 ± 0.53 [57.07, 58.55] | 57.51 ± 0.70 [56.13, 57.95] | yes |
| births an hour | 51,811 ± 423 [51,257, 52,454] | 51,823 ± 440 [50,953, 52,124] | yes |
| mean pieces a cell | 1.05 ± 0.08 [1.00, 1.20] | 1.01 ± 0.01 [1.00, 1.03] | yes |
| `choosy` at rest (exponent) | 3.91 ± 1.37 [1.66, 5.70] | 3.55 ± 1.22 [1.76, 5.38] | yes |
| `trip` at rest (ms) | 270 ± 3.6 [264, 274] | 269 ± 11.1 [257, 285] | yes |
| starvations an hour | 48,288 ± 507 [47,521, 48,923] | 48,297 ± 525 [47,259, 48,652] | yes |
| share of births priced below the first act | 0.315 ± 0.010 [0.303, 0.327] | 0.315 ± 0.005 [0.310, 0.323] | yes |

The acts over time, each hour the mean over seeds of that hour's census means:

| hour | `choosy`, origin | `choosy`, rebuild | `trip` ms, origin | `trip` ms, rebuild |
|---|---|---|---|---|
| 1 | 1.83 | 1.59 | 292 | 277 |
| 2 | 2.66 | 2.40 | 272 | 280 |
| 3 | 3.62 | 3.52 | 270 | 278 |
| 4 | 2.79 | 4.42 | 272 | 272 |
| 5 | 3.80 | 3.05 | 271 | 262 |
| 6 | 3.84 | 3.16 | 263 | 268 |
| 7 | 3.64 | 3.32 | 268 | 273 |
| 8 | 5.77 | 3.81 | 275 | 260 |

`choosy` wanders widely between seeds on both sides (a seed-to-seed sd above 1.2), so single hours differ by more than the
six-hour means do. The rebuild's `trip` spreads about three times as widely over seeds as the origin's (sd 11.1 against 3.6),
with its mean inside the origin's spread; this was not looked into further.

## Where the rebuild knowingly differs from the model

None of these was changed to make the numbers meet. Each is reported so that it can be judged.

1. **The purse.** The model sets a cell's energy to `min(8000, energy + pay)`, which cuts a cell above the purse down to it.
   Law 2 says the purse bounds income only, and the package adds nothing to a cell at or above the purse and takes nothing
   away. Recorded when the core was built; not measured here.
2. **One reading of the acts per flight.** The model reads a cell's `trip` and `stray` again at every attempt to launch it; the
   package's handle acts once, so a cell that waits in hand keeps the reading it made at its first attempt. The two differ only
   if the cell's senses change while it waits (as held parent it may pay for a child then).
3. **When the package hears of a loss.** The fast-time line knows when it takes a flight, and the world calls `lost()` at that
   moment, as the model's own truth does. The ground's count, which the world reads everywhere the origin did, changes only by
   the ground's judgment, as in the model. A real host does not have that truth and calls `lost()` past a limit of its own.
4. **The machine table** is fixed in the rebuild and drawn for each seed in the model (see the protocol).
5. **The order of random draws** differs (the package draws consent, then genes, then asks for the payload and the price;
   the model drew the child's order of pieces before consent), and the two sides use different random sources. Runs are
   compared within spread, never draw for draw.

## What the run showed of the package

- No rule of the origin needed anything outside the documented interface, and nothing in `src/` was changed.
- A view gives a cell's host acts at rest (`acts()`), but not the built-in `choosy` and `mut`. To report `choosy` at rest the
  comparison reads the strand by hand with the formula of [`axioms.md`](../../axioms.md). The world itself does not need it.
- Every refusal of a child is a `"poor"` event, so the world's reasons (page not whole, within 3 s of a sowing, no pieces, no
  room on the wire) are not told apart in the record.
