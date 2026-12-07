// WRITTEN AFTER THE RUNS of experiment 001. It is not part of the harness the runs used: it reads their files and changes
// nothing in them. `node summarize.js [results-dir] [out]` writes ../results-summary.json by default, and
// `node summarize.js --check FILE...` checks result files, stored or made again by run.js, against the hashes it keeps.
//
// The 500 result files are too large to keep in the repository (87 MB). This keeps, for every run: its arm, task, stream and
// method seeds, the stream checksum it read, whether it crashed, its wall-clock seconds, the SHA-256 of its full file, every
// primary figure at every budget (R, DR, Rec, AR at 10^4, 10^5 and 10^6, exactly as stored), the trials of each change of
// regime with that change's recovery and regret after it, the mean regret of each 10,000 trials (regret over time), the
// arm's report without its strands, and, for the population arms,
// each window's counts and the Price terms of choosiness and strand length with their shadows' bands. What it leaves out:
// the regret summed over each 100 trials (`blocks`), the strands alive at the end, and the window measures other than the
// Price terms (readings.js reads those). Those are in the full files, which run.js reproduces exactly (RESULT.md says how) and which are checked
// against the hashes kept here.
//
// Added in a revision of the write-up, also after the runs, so that the central readings can be recomputed from this file
// alone: for every Task B run, each change's mean regret over the spans of trials after it that readings.js splits by
// (`afterSpans`, null where the span runs past the end of the run); and for every F and B6 run, the strands alive at the end
// (`strands`), which floors.js and readings.js score. Still left out: the 100-trial blocks themselves, so Rec can only be
// recomputed from the full files.

import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { fileURLToPath } from "node:url"

const SUMMARY = fileURLToPath(new URL("../results-summary.json", import.meta.url))
if (process.argv[2] === "--check") {
  const kept = new Map(JSON.parse(readFileSync(SUMMARY, "utf8")).results.map(r => [r.run, r]))
  let bad = 0
  for (const file of process.argv.slice(3)) {
    const name = file.split("/").at(-1).replace(/\.json$/, ""), r = kept.get(name), bytes = readFileSync(file)
    const same = r && barSeconds(bytes) === r.sha256BarSeconds, whole = r && createHash("sha256").update(bytes).digest("hex") === r.sha256
    bad += !same
    console.log(`${name}: ${!r ? "not in the summary" : whole ? "identical to the stored file" : same ? "identical but for its seconds" : "DIFFERENT"}`)
  }
  process.exit(bad ? 1 : 0)
}
const dir = process.argv[2] ?? fileURLToPath(new URL("../results", import.meta.url))
const out = process.argv[3] ?? SUMMARY

// the counts each window closes with, kept as one column a count
const WINDOW = ["trials", "living", "births", "refused", "poor", "meetings", "lost", "starved", "unanswered", "sowings", "genes", "choosy"]
const TRAITS = ["choosy", "genes"], TERMS = ["selection", "transmission"]

// A run made again writes the same file but for its wall-clock seconds. So beside the hash of the file as stored, the hash of
// its text with the one top-level "seconds" value written as null: a run made again matches this one, byte for byte.
// `node summarize.js --check FILE...` checks files made again against it.
export function barSeconds(bytes) {
  const text = bytes.toString("utf8"), out = text.replace(/"seconds":[-+.\deE]+/, '"seconds":null')
  if (out === text) throw new Error("a result file with no seconds")
  return createHash("sha256").update(out).digest("hex")
}

// regret over time (a secondary measure of section 5): the mean regret of each 10,000 trials, from the sums over 100 trials
function tenThousands(blocks) {
  const raw = Buffer.from(blocks, "base64"), b = new Float64Array(raw.buffer, raw.byteOffset, raw.length / 8), out = []
  for (let i = 0; i < b.length; i += 100) out.push(b.subarray(i, i + 100).reduce((p, q) => p + q, 0) / 10_000)
  return out
}

// the spans of trials after a change that readings.js splits the regret after a change by
const SPANS = [[0, 500], [500, 1000], [1000, 2000], [2000, 5000], [5000, 10000], [10000, 20000], [2000, 20000]]
function afterSpans(blocks, changes, trials) {
  const raw = Buffer.from(blocks, "base64"), b = new Float64Array(raw.buffer, raw.byteOffset, raw.length / 8)
  const span = (lo, hi) => { let s = 0; for (let i = lo / 100; i < hi / 100; i++) s += b[i]; return s / (hi - lo) }
  return Object.fromEntries(SPANS.map(([lo, hi]) => [`${lo}-${hi}`, changes.map(c => (c + hi <= trials ? span(c + lo, c + hi) : null))]))
}

function summarize(name, bytes) {
  const r = JSON.parse(bytes.toString("utf8"))
  const run = {
    run: name, arm: r.arm, task: r.task, seed: r.seed, methodSeed: r.methodSeed, trials: r.trials, checksum: r.checksum,
    crash: r.crash, seconds: r.seconds, sha256: createHash("sha256").update(bytes).digest("hex"), sha256BarSeconds: barSeconds(bytes),
    figures: r.figures, changes: r.changes, recoveries: r.recoveries, afters: r.afters,
    regret10k: tenThousands(r.blocks),
  }
  if (r.task === "B" && r.changes) run.afterSpans = afterSpans(r.blocks, r.changes, r.trials)
  if (r.report) {
    const { strands, windows, ...rest } = r.report
    run.report = rest
    if (strands) run.strandsAtEnd = strands.length
    if (strands && (r.arm === "F" || r.arm === "B6")) run.strands = strands
    if (windows) {
      run.windows = Object.fromEntries(WINDOW.map(k => [k, windows.map(w => w[k])]))
      // [value, lo, hi] for each window, null where the measures were off (S) or gave no band
      if (windows.some(w => w.measures))
        run.price = Object.fromEntries(TRAITS.map(t => [t, Object.fromEntries([
          ...TERMS.map(term => [term, windows.map(w => (w.measures ? [w.measures.traits[t][term].value, w.measures.traits[t][term].lo, w.measures.traits[t][term].hi] : null))]),
          ["sown", windows.map(w => (w.measures ? w.measures.traits[t].sown : null))],
        ])]))
    }
  }
  return run
}

const names = readdirSync(dir).filter(f => f.endsWith(".json")).sort()
const runs = names.map(f => summarize(f.replace(/\.json$/, ""), readFileSync(`${dir}/${f}`)))
writeFileSync(out, JSON.stringify({
  experiment: "001-against-ordinary-methods",
  written: "after the runs, by harness/summarize.js",
  runs: runs.length,
  crashed: runs.filter(r => r.crash).map(r => r.run),
  results: runs,
}) + "\n")
console.log(`${runs.length} runs summarized into ${out.split("/").slice(-1)[0]}; crashed: ${runs.filter(r => r.crash).length}`)
