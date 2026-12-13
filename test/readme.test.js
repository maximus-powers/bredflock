// Every JavaScript sample in README.md runs as written. Each sample after the first continues the ones before it,
// pointing package imports at src/index.js and src/measures.js.

import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8")
const samples = [...readme.matchAll(/```js\n([\s\S]*?)```/g)].map(m => m[1])
const entry = new URL("../src/index.js", import.meta.url).href, measures = new URL("../src/measures.js", import.meta.url).href

async function run(code) {
  const printed = [], log = console.log
  console.log = (...xs) => printed.push(xs)
  try {
    await import("data:text/javascript," + encodeURIComponent(code.replaceAll('from "@maximuspowers/bredflock"', `from "${entry}"`).replaceAll('from "@maximuspowers/bredflock/measures"', `from "${measures}"`).replaceAll('from "bredflock"', `from "${entry}"`).replaceAll('from "bredflock/measures"', `from "${measures}"`)))
  } finally {
    console.log = log
  }
  return printed
}

test("the README has runnable JavaScript sample(s)", () => assert.ok(samples.length >= 1))

samples.forEach((_, i) =>
  test(`README sample ${i + 1} runs`, async () => {
    const printed = await run(samples.slice(0, i + 1).join("\n"))
    assert.ok(printed.length > 0)
  }),
)
