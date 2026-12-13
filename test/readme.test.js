// Every relative file link in README.md resolves, and any JavaScript sample in README.md runs as written.

import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"

const root = new URL("../", import.meta.url)
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8")
const links = [...readme.matchAll(/\]\((?!https?:\/\/|#)([^)]+)\)/g)].map(m => m[1])
const samples = [...readme.matchAll(/```js\n([\s\S]*?)```/g)].map(m => m[1])
const entry = new URL("../src/index.js", import.meta.url).href, measures = new URL("../src/measures.js", import.meta.url).href

async function run(code) {
  const printed = [], log = console.log
  console.log = (...xs) => printed.push(xs)
  try {
    await import("data:text/javascript," + encodeURIComponent(code.replaceAll('from "evolutionary-flock"', `from "${entry}"`).replaceAll('from "evolutionary-flock/measures"', `from "${measures}"`).replaceAll('from "evolutionary-flock"', `from "${entry}"`).replaceAll('from "evolutionary-flock/measures"', `from "${measures}"`)))
  } finally {
    console.log = log
  }
  return printed
}

test("every relative link in README.md resolves", () => {
  assert.ok(links.length >= 4)
  for (const rel of links) assert.ok(existsSync(new URL(rel, root)), `missing ${rel}`)
})

samples.forEach((_, i) =>
  test(`README sample ${i + 1} runs`, async () => {
    const printed = await run(samples.slice(0, i + 1).join("\n"))
    assert.ok(printed.length > 0)
  }),
)
