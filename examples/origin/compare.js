// The proof of design.md, section 6: the origin world on the package, run beside the origin model under the same settings,
// on the same line, and compared over hours 3 to 8. The origin model is not part of this repository: give the path to its
// model.js. Its own files (rules.js, measures.js, the machine table and the page) are read from beside it, and nothing of it
// is changed; this file only listens to its measures, to count what the model's hourly rows do not.
//
//   node compare.js origin  <path to the origin's model.js> <seed> [hours]   one run of the origin model, as JSON
//   node compare.js rebuild <model.js | run.json | -> <seed> [hours]          one run of the origin world on the package
//   node compare.js table   <folder of runs>                                 the comparison, as markdown
//
// The settings a run used, the page's piece sizes, the bred flock's share of the wire and the starting flow, are written into
// it as `inputs`, since the origin model reads its page live and the page changes. The rebuild takes them from the model, so
// that both sides run the same values, or from the inputs of a stored run, or with "-" from this repository: PAGE, 197,000 and
// 185,180. A run's rows are one an hour of: losses of the page (not
// counting a total loss), living cells, births, starvations, births priced below the child's first act, mean pieces a cell,
// and the acts `choosy` and `trip` at rest, averaged over the ground's census every 10 s, in the origin's units.

import { createRequire } from "node:module"
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { line } from "./net.js"
import { originWorld, PAGE } from "./world.js"

const K = 16
let inputs
const fail = why => { throw new Error(why) }
const blank = () => ({ gone: 0, goneTotal: 0, births: 0, below: 0, starved: 0, n: 0, cells: 0, nc: 0, choosy: 0, trip: 0 })
const finish = (r, hour, pieces) => ({ hour, gone: r.gone, goneTotal: r.goneTotal, births: r.births, below: r.below, starved: r.starved, cells: r.cells / Math.max(1, r.n), pieces, choosy: r.choosy / Math.max(1, r.nc), trip: r.trip / Math.max(1, r.nc) })
// a census's means of `choosy` and `trip` at rest, in the origin's units (choosy in sixteenths, trip in 2 ms)
const census = (r, rests) => {
  if (!rests.length) return
  r.nc++, (r.choosy += rests.reduce((s, x) => s + x[1] / 16, 0) / rests.length), (r.trip += rests.reduce((s, x) => s + x[0] * 2, 0) / rests.length)
}

function origin(path, seed, hours) {
  const require = createRequire(path), M = require("./measures.js"), make = M.make, model = require(path)
  const rows = [], bin = t => (rows[Math.floor(t / 3600) + 1] ??= blank())
  M.make = o => {
    const m = make(o)
    return { ...m,
      birth(t, c, x, y, from) { if (x != null && y != null && x !== y) bin(t).births++, (bin(t).below += c.energy === 0); return m.birth(t, c, x, y, from) },
      census(t, cells) { census(bin(t), cells.map(c => [c.genes[0], c.genes[2]])); return m.census(t, cells) },
    }
  }
  const log = console.log
  console.log = () => {}
  const r = model.run({ SEED: seed, HOURS: hours })
  console.log = log
  inputs = { sizes: model.pieceSizes(K).sizes, allow: model.DEF.ALLOW_BRED, income: model.DEF.INCOME }
  return r.hourly.map(h => ({ ...finish(rows[h.hour] ?? blank(), h.hour, h.rest.pieces), gone: h.gone, goneTotal: h.goneTotal, births: h.births, starved: h.starved, cells: h.cells }))
}

function rebuild(path, seed, hours) {
  if (path === "-") inputs = { sizes: PAGE, allow: 197_000, income: 185_180 }
  else if (path.endsWith(".json")) inputs = JSON.parse(readFileSync(path)).inputs ?? fail(`${path} records no inputs`)
  else {
    const model = createRequire(path)(path)
    inputs = { sizes: model.pieceSizes(K).sizes, allow: model.DEF.ALLOW_BRED, income: model.DEF.INCOME }
  }
  const { sizes, allow, income } = inputs
  const machines = JSON.parse(readFileSync(new URL("./machines.json", import.meta.url)))
  const net = line({ seed, machines, allow }), w = originWorld(net, { seed, sizes, allow, income }), pop = w.pop

  // the truth, as the model keeps it: which pieces some living cell carries
  const truth = new Int32Array(K), carried = new Map(), rows = []
  let whole = true, row = blank()
  const add = id => {
    const p = pop.view(id).payload.pieces
    carried.set(id, p)
    for (const x of p) truth[x]++
    if (!whole && truth.every(n => n > 0)) whole = true
  }
  pop.on("sown", e => e.ids.forEach(add))
  pop.on("birth", e => { add(e.id), row.births++, (row.below += pop.view(e.id).energy === 0) })
  pop.on("death", e => {
    let gone = false
    for (const x of carried.get(e.id)) gone = --truth[x] === 0 || gone
    carried.delete(e.id)
    if (gone && whole) (whole = false), net.inTotal ? row.goneTotal++ : row.gone++
    row.starved += e.cause === "starved"
  })
  const rest = (genes, act, base, span, lo, hi) => {
    let gate = 1, sum = 0
    for (const [s, a, w] of genes) {
      const x = s === "always" ? 1 : 0, m = Math.abs(w)
      if (a === "if") gate = 1 - m + m * (w >= 0 ? x : 1 - x)
      else if (a === act) sum += gate * w * x
    }
    return Math.min(hi, Math.max(lo, base + span * sum))
  }
  const units = g => [Math.min(181, Math.max(60, Math.round(rest(g, "trip", 0.241, 0.121, 0.12, 0.362) * 500))), Math.min(255, Math.max(0, Math.round(rest(g, "choosy", 8, 8, 0, 255 / 16) * 16)))]
  net.every(3600, () => 3600, () => {
    const ks = [...w.known.values()]
    rows.push(finish(row, rows.length + 1, ks.reduce((s, k) => s + k.payload.pieces.length, 0) / Math.max(1, ks.length)))
    row = blank()
  })
  net.every(10, () => 10, () => { row.n++, (row.cells += pop.size), census(row, [...w.known.values()].map(k => units(k.genes))) })
  w.start()
  net.run(hours * 3600)
  return rows
}

// ---- the comparison --------------------------------------------------------------------------------------------------
const FIGURES = [
  ["gone", "losses of the page an hour"],
  ["cells", "living cells"],
  ["births", "births an hour"],
  ["pieces", "mean pieces a cell"],
  ["choosy", "choosy at rest (exponent)"],
  ["trip", "trip at rest (ms)"],
  ["starved", "starvations an hour"],
  ["below", "share of births priced below the first act"],
]
function table(dir) {
  const runs = { origin: [], rebuild: [] }
  for (const f of readdirSync(dir).sort()) {
    const m = f.match(/^(origin|rebuild)-s(\d+)\.json$/)
    if (m) runs[m[1]].push({ seed: +m[2], ...JSON.parse(readFileSync(join(dir, f))) })
  }
  const differ = runs.rebuild.filter(b => JSON.stringify(b.inputs) !== JSON.stringify(runs.origin.find(o => o.seed === b.seed)?.inputs)).map(b => b.seed)
  const late = rows => rows.filter(r => r.hour >= 3 && r.hour <= 8)
  const value = (rows, k) => k === "below" ? late(rows).reduce((s, r) => s + r.below, 0) / late(rows).reduce((s, r) => s + r.births, 0) : late(rows).reduce((s, r) => s + r[k], 0) / late(rows).length
  const stats = xs => { const m = xs.reduce((s, x) => s + x, 0) / xs.length; return { m, sd: Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1)), lo: Math.min(...xs), hi: Math.max(...xs) } }
  const f = x => (Math.abs(x) >= 100 ? x.toFixed(0) : Math.abs(x) >= 1 ? x.toFixed(2) : x.toFixed(3))
  const out = [`Seeds: origin ${runs.origin.map(r => r.seed).join(", ")}; rebuild ${runs.rebuild.map(r => r.seed).join(", ")}. Hours 3 to 8.`,
    differ.length ? `**The two sides ran on different inputs at seeds ${differ.join(", ")}.**` : "Both sides ran on the same inputs at every seed.", "",
    "| figure | origin, mean ± sd [lowest, highest seed] | rebuild, mean ± sd [lowest, highest seed] | rebuild's mean inside the origin's spread |", "|---|---|---|---|"]
  for (const [k, name] of FIGURES) {
    const o = stats(runs.origin.map(r => value(r.rows, k))), b = stats(runs.rebuild.map(r => value(r.rows, k)))
    out.push(`| ${name} | ${f(o.m)} ± ${f(o.sd)} [${f(o.lo)}, ${f(o.hi)}] | ${f(b.m)} ± ${f(b.sd)} [${f(b.lo)}, ${f(b.hi)}] | ${b.m >= o.lo && b.m <= o.hi ? "yes" : "**no**"} |`)
  }
  out.push("", "The acts over time, the mean over seeds of each hour's census means:", "", "| hour | choosy, origin | choosy, rebuild | trip ms, origin | trip ms, rebuild |", "|---|---|---|---|---|")
  for (let h = 1; h <= Math.max(...runs.origin.map(r => r.rows.length)); h++) {
    const at = (side, k) => stats(runs[side].map(r => r.rows.find(x => x.hour === h)?.[k]).filter(x => x !== undefined)).m
    out.push(`| ${h} | ${f(at("origin", "choosy"))} | ${f(at("rebuild", "choosy"))} | ${f(at("origin", "trip"))} | ${f(at("rebuild", "trip"))} |`)
  }
  return out.join("\n")
}

const [mode, a, b, c] = process.argv.slice(2)
if (mode === "origin" || mode === "rebuild") {
  const seed = +b, hours = +(c ?? 8), t0 = Date.now()
  const rows = (mode === "origin" ? origin : rebuild)(a, seed, hours)
  console.log(JSON.stringify({ side: mode, seed, hours, seconds: (Date.now() - t0) / 1000, inputs, rows }))
} else if (mode === "table") console.log(table(a))
else console.error("usage: node compare.js origin|rebuild <path to the origin model's model.js; for the rebuild also a stored run, or - for this repository's inputs> <seed> [hours]\n       node compare.js table <folder of origin-sN.json and rebuild-sN.json>")
