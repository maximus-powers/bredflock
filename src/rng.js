// The seeded random source (interface.md, Seeds). Every draw in the package goes through one of these, so the same seed,
// options and calls give the same run. sfc32, its four words filled by splitmix32 from the seed's two halves.

export function source(seed) {
  // both halves of the seed, so that every whole-number seed the interface accepts has its own stream
  const low = seed >>> 0, high = Math.floor(seed / 2 ** 32) >>> 0
  let s = low ^ Math.imul(high, 0x85ebca6b)
  const mix = () => {
    s = (s + 0x9e3779b9) | 0
    let z = Math.imul(s ^ (s >>> 16), 0x21f0aaad)
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97)
    return (z ^ (z >>> 15)) >>> 0
  }
  let a = mix(), b = mix(), c = mix(), d = mix()

  // uniform in [0, 1)
  const next = () => {
    const t = (((a + b) | 0) + d) | 0
    d = (d + 1) | 0
    a = b ^ (b >>> 9)
    b = (c + (c << 3)) | 0
    c = (c << 21) | (c >>> 11)
    c = (c + t) | 0
    return (t >>> 0) / 4294967296
  }
  for (let i = 0; i < 12; i++) next()

  return {
    next,
    // Box-Muller as the origin draws it: the log first, then the angle
    gauss: () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next()),
    // rounds by chance, so that a slip smaller than one unit still moves a gene
    near: x => Math.floor(x + next()),
    state: () => [a, b, c, d],
    set: w => ([a, b, c, d] = w),
  }
}
