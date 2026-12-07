// The two representations of PROTOCOL.md 4.1, shared so that the arms differ in method and not in what they can express.

import { flock } from "@maximuspowers/bredflock"
import { read } from "../../../../src/strand.js"
import { vocabulary } from "../../../../src/shadow.js"

// ---- the parametric policy: a = clip(l + (h - l) sig(p x + q) sig(r y + u), 0, 1), searched in z with theta = theta0 + s z
const THETA0 = [0.5, 0.5, 0, 0, 0, 0], SCALE = [0.2, 0.2, 5, 2.5, 5, 2.5]
const sig = v => 1 / (1 + Math.exp(-v))
export const DIM = 6
export function policy(z) {
  const [l, h, p, q, r, u] = THETA0.map((t, i) => t + SCALE[i] * z[i])
  return (x, y) => Math.min(1, Math.max(0, l + (h - l) * sig(p * x + q) * sig(r * y + u)))
}

// ---- the strand genome: the package's own, with the host of 4.1 (two senses, one act)
export const HOST = { senses: ["x", "y"], acts: { threshold: { base: 0.5, span: 0.5, min: 0, max: 1 } } }

// The vocabulary the package settles for this host, read back from its own record, and a source of strands sown by the
// package's default sowing. The population is only a seed bank here: nothing in it ever acts.
export function genome(seed) {
  const bank = flock({ ...HOST, flow: 0, seed })
  const { V } = vocabulary(bank.toJSON().record)
  const ints = view => view.genes.map(([s, a, w]) => [V.sense.get(s), V.act.get(a), Math.round(w * 127)])
  const sow = n => bank.sow(n).map(id => ints(bank.view(id)))
  const on = V.senses.map(() => 0), X = V.sense.get("x"), Y = V.sense.get("y"), T = V.act.get("threshold")
  const AGE = V.sense.get("age"), RICH = V.sense.get("rich")
  on[0] = 1
  // a strand's threshold with always, x and y on, and age and rich as given: B6 reads them at 0, a cell of F at its own
  const threshold = (genes, x, y, age = 0, rich = 0) => ((on[X] = x), (on[Y] = y), (on[AGE] = age), (on[RICH] = rich), read(genes, on, V, {})[T])
  const rest = genes => read(genes, null, V, {})
  return { V, sow, threshold, rest }
}
