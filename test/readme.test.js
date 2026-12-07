// Every JavaScript sample in README.md runs as written. Each sample after the first continues the ones before it, as the
// README says, so each is run together with those before it. The package name is pointed at src/index.js, since a module
// read from text cannot resolve the package by its name; so is bredflock/measures.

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

test("the README has its four samples", () => assert.equal(samples.length, 4))

samples.forEach((_, i) =>
  test(`README sample ${i + 1} runs`, async () => {
    const printed = await run(samples.slice(0, i + 1).join("\n"))
    assert.ok(printed.length > 0)
    if (i === 0) {
      const [advice] = printed[0]
      assert.ok(Math.abs(advice.heat - 0.30) < 0.015, `the README says about 0.30, the run gave ${advice.heat}`)
    }
  }),
)
