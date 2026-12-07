// B1, uniform random: the floor.

import { source } from "../../../../../src/rng.js"

export default function B1({ seed }) {
  const r = source(seed)
  return { act: () => [r.next(), null], answer() {}, report: () => ({}) }
}
