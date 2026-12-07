// The check of cma.js before B7 or the floors use it: sphere, ellipsoid (condition 10^6) and Rosenbrock in 6 and 10
// dimensions, 20 seeds each, counting the evaluations until the best value is at most 1e-8 (at most 10^5). Prints the
// median over the seeds that reached it and how many did. `node cma-check.js`

import { cma } from "./arms/cma.js"

export const FUNCTIONS = {
  sphere: { f: x => x.reduce((s, v) => s + v * v, 0), x0: 1, sigma0: 1 },
  ellipsoid: { f: x => x.reduce((s, v, i) => s + 10 ** ((6 * i) / (x.length - 1)) * v * v, 0), x0: 1, sigma0: 1 },
  rosenbrock: {
    f: x => x.slice(0, -1).reduce((s, v, i) => s + 100 * (x[i + 1] - v * v) ** 2 + (1 - v) ** 2, 0),
    x0: 0,
    sigma0: 0.5,
  },
}

export function evaluations(name, n, seed, target = 1e-8, most = 1e5) {
  const { f, x0, sigma0 } = FUNCTIONS[name], es = cma(new Array(n).fill(x0), sigma0, seed)
  for (let used = 0; used < most && !es.stop; ) {
    const xs = es.ask(), fs = xs.map(f)
    for (const v of fs) if ((used++, v <= target)) return used
    es.tell(xs, fs)
  }
  return null
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const median = a => (a.sort((p, q) => p - q), a.length ? (a[(a.length - 1) >> 1] + a[a.length >> 1]) / 2 : null)
  for (const name of Object.keys(FUNCTIONS))
    for (const n of [6, 10]) {
      const runs = Array.from({ length: 20 }, (_, i) => evaluations(name, n, 901 + i)), ok = runs.filter(v => v !== null)
      console.log(`${name.padEnd(10)} n=${String(n).padEnd(2)} reached ${ok.length}/20  median ${median(ok)}  range ${Math.min(...ok)}-${Math.max(...ok)}`)
    }
}
