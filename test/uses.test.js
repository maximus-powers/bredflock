// The five example hosts of examples/uses: each runs, repeats exactly from its seed, and never reaches the sealed part. A
// host reaches the package only by its name, so it gets only the sealed face; its population is frozen and offers the
// documented calls and nothing else; and every view it is given is frozen, so a write to anything but a payload would have
// thrown in these strict modules and stopped the run.

import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const hosts = {
  "a-request-policy": { seed: 43, short: { seconds: 20 } },
  "b-late-verdicts": { seed: 8, short: { events: 1_500 } },
  "c-grid-creatures": { seed: 4, short: { ticks: 200 } },
  "d-slow-judge": { seed: 12, short: { calls: 2_000 } },
  "e-two-islands": { seed: 2, short: { requests: 9_000 } },
  "g-niche-speciation": { seed: 5, short: { steps: 6_000 } },
}
const CALLS = ["ask", "sow", "consult", "census", "inspect", "toJSON", "view", "cells", "cell", "on", "size", "answers", "flow", "getFlow", "setFlow"]
const pops = out => [].concat(out.pop)
const fingerprint = out => JSON.stringify([out.report, pops(out).map(p => p.toJSON())])

for (const [name, { seed, short }] of Object.entries(hosts)) {
  const file = new URL(`../examples/uses/${name}.js`, import.meta.url)

  test(`${name} imports only the package by its name`, () => {
    const imports = [...readFileSync(file, "utf8").matchAll(/^import .* from "(.*)"$/gm)].map(m => m[1])
    assert.deepEqual(imports.filter(m => !m.startsWith("node:")), ["@maximuspowers/bredflock"])
  })

  test(`${name} runs and reports`, async () => {
    const { run } = await import(file)
    const out = run()
    assert.ok(Object.keys(out.report).length > 0)
    for (const pop of pops(out)) {
      assert.ok(Object.isFrozen(pop))
      assert.deepEqual(Object.getOwnPropertyNames(pop).sort(), [...CALLS].sort())
      for (const v of pop.cells()) assert.ok(Object.isFrozen(v))
    }
  })

  test(`${name} repeats exactly from its seed`, async () => {
    const { run } = await import(file)
    const once = fingerprint(run({ seed, ...short }))
    assert.equal(fingerprint(run({ seed, ...short })), once)
    assert.notEqual(fingerprint(run({ seed: seed + 100, ...short })), once)
  })
}
