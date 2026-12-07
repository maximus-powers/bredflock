// The 500 runs of PROTOCOL.md 4.5: Task A, 13 arms, Task B, 12 arms (no B7), stream seeds 1 to 20. At most two at a time,
// each under nice. Resumable: a run whose file is in results/ is not run again. A run that crashes, in the arm or in the
// process, is run once more, its first file kept beside it as *.crash1.json; if it crashes again, the second stands,
// scored at regret 1 from the crash on (section 2, rule 6). Before the first run every arm must start on the smoke task, so
// that an arm the package cannot build stops the experiment instead of being scored at the worst value. At the end every
// run of the plan is listed as done, crashed once, or scored at the worst, and a run that is missing stops it with an error.
//
// `node all.js --go`. It is the only caller of run.js with --experiment.
//
// `node all.js --rehearse [DIR]` does all of the above with the same code, but on the smoke task at the stream seeds and
// budget of stats.js's REHEARSAL, each run labeled with the task it stands in for, into DIR (by default notes/rehearsal-001/,
// which git does not keep). It never gives --experiment, so the wall of rule 3 holds. Only in a rehearsal are two variables
// read, to force a crash at the middle trial of one named run: REHEARSE_CRASH_ONCE=A-F-901 on its first attempt alone,
// REHEARSE_CRASH_TWICE=B-P-902 on both.

import { spawn } from "node:child_process"
import { existsSync, readFileSync, renameSync, mkdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { run, ARMS, relative, put } from "./run.js"
import { REHEARSAL } from "./stats.js"

const HERE = fileURLToPath(new URL(".", import.meta.url))
const OUT = fileURLToPath(new URL("../results/", import.meta.url)), NOTES = fileURLToPath(new URL("../../../../notes/rehearsal-001/", import.meta.url))
export const AT_ONCE = 2, TRIALS = 1_000_000
const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1)

// The runs in order: Task A, arm by arm, each arm's seeds in turn; then Task B. A rehearsal is the same plan on the smoke task.
export function plan(rehearse = false) {
  const runs = []
  for (const task of ["A", "B"])
    for (const arm of ARMS.filter(a => !(task === "B" && a === "B7")))
      for (const seed of rehearse ? REHEARSAL.seeds : SEEDS) runs.push(rehearse ? { task: "smoke", rehearsal: task, arm, seed } : { task, arm, seed })
  return runs
}
export const name = r => `${r.rehearsal ?? r.task}-${r.arm}-${String(r.seed).padStart(2, "0")}`
export const file = (dir, r) => `${dir}${name(r)}.json`
export const crash1 = (dir, r) => `${dir}${name(r)}.crash1.json`

// what is left to run, in the plan's order: a run with a file is done, whatever the file says
export const pending = (runs, dir) => runs.filter(r => !existsSync(file(dir, r)))

// Section 2, rule 6, for one run. `attempt(r, k)` runs attempt k (1 or 2) and gives null, or what went wrong when the process
// did not end cleanly with its file written; `worst(r, error)` gives the record of a run whose process died twice. A run
// whose first attempt crashed before an interruption has its *.crash1.json, so a resume goes straight to its second attempt.
export async function one(r, dir, attempt, worst) {
  if (existsSync(file(dir, r))) return
  if (!existsSync(crash1(dir, r))) {
    const error = await attempt(r, 1)
    if (error === null) return
    if (existsSync(file(dir, r))) renameSync(file(dir, r), crash1(dir, r))
    else put(crash1(dir, r), JSON.stringify({ ...r, crash: { process: error } }) + "\n")
  }
  const error = await attempt(r, 2)
  if (error === null || existsSync(file(dir, r))) return
  put(file(dir, r), JSON.stringify(await worst(r, error)) + "\n")
}

// The state of every planned run: "done", "crashed once" (rerun clean), "crashed twice" (scored at the worst from the
// crash on), or "missing". Nothing is dropped: a missing run is an error.
export function listing(runs, dir) {
  return runs.map(r => {
    if (!existsSync(file(dir, r))) return [name(r), "missing"]
    const again = JSON.parse(readFileSync(file(dir, r), "utf8")).crash
    return [name(r), again ? "crashed twice" : existsSync(crash1(dir, r)) ? "crashed once" : "done"]
  })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rehearse = process.argv.includes("--rehearse")
  if (!rehearse && !process.argv.includes("--go")) throw new Error("this runs experiment 001; give --go once the harness is committed, or --rehearse")
  const given = process.argv.slice(2).find(a => !a.startsWith("--")), dir = rehearse ? (given ? given.replace(/\/?$/, "/") : NOTES) : OUT
  const trials = rehearse ? REHEARSAL.trials : TRIALS
  const forced = rehearse ? { 1: [process.env.REHEARSE_CRASH_ONCE, process.env.REHEARSE_CRASH_TWICE], 2: [process.env.REHEARSE_CRASH_TWICE] } : { 1: [], 2: [] }
  const say = text => console.log((rehearse ? "[rehearsal, smoke task, not evidence] " : "") + text)

  const attempt = (r, k) =>
    new Promise(done => {
      const args = [`${HERE}run.js`, r.arm, r.task, String(r.seed), String(trials), file(dir, r)]
      if (rehearse) args.push(`--rehearsal=${r.rehearsal}`, ...(forced[k].includes(name(r)) ? [`--throw-at=${trials / 2}`] : []))
      else args.push("--experiment")
      const p = spawn("nice", ["-n", "10", process.execPath, ...args], { stdio: ["ignore", "ignore", "pipe"] })
      let err = ""
      p.stderr.on("data", d => (err += d))
      p.on("close", code => done(existsSync(file(dir, r)) && code === 0 ? null : relative(err.slice(-2000)) || `exit ${code}`))
    })
  // the process died twice and left nothing: every trial at the worst value
  const worst = async (r, error) => {
    const { regret, ...kept } = await run(r.arm, r.task, r.seed, {
      trials, experiment: !rehearse, rehearsal: r.rehearsal,
      make: () => { throw new Error(`the process died twice: ${error}`) },
    })
    return kept
  }

  for (const arm of ARMS) {
    const r = await run(arm, "smoke", 900, { trials: 1_000 })
    if (r.crash) throw new Error(`arm ${arm} does not start on the smoke task, so the experiment does not begin:\n${r.crash.error}`)
  }
  mkdirSync(dir, { recursive: true })
  const runs = plan(rehearse), queue = pending(runs, dir), started = Date.now()
  say(`${runs.length - queue.length} of ${runs.length} runs done; ${queue.length} to go, ${AT_ONCE} at a time`)
  let done = 0, total = queue.length
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let r; (r = queue.shift()); ) {
      await one(r, dir, attempt, worst)
      say(`${++done}/${total} ${name(r)}${JSON.parse(readFileSync(file(dir, r), "utf8")).crash ? " CRASHED" : ""}`)
    }
  }))
  const states = listing(runs, dir), count = {}
  for (const [, s] of states) count[s] = (count[s] ?? 0) + 1
  say(`${runs.length} runs in the plan, ${((Date.now() - started) / 1000).toFixed(0)} s this session: ${JSON.stringify(count)}`)
  for (const [n, s] of states) if (s !== "done") say(`  ${n}: ${s}`)
  if (count.missing) throw new Error(`${count.missing} runs are missing`)
}
