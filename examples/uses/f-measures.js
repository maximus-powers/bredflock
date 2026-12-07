// The measures on a made-up world where the answer is known. Each cell has two acts, heat and hue. The world selects on
// heat and on nothing else: a cell is lost with a chance that grows with how far its heat is from a target, and the target
// moves from 0.25 to 0.75 and back every 5,000 answers. Hue does nothing. Every cell that comes home is paid alike, every
// meeting agrees (the appeal is a sense the world holds at one), and an act costs the same whatever the strand, so no law
// of the package selects on either act. The Price selection term for heat should leave the shadows' band; the one for hue
// should leave it only as often as chance and hitchhiking on strands with heat allow. With `neutral`, a cell is lost with
// the same chance whatever it does, nothing selects, and every figure should sit inside its band about nine windows in ten.
//
//   node examples/uses/f-measures.js            one run: how often each act's selection term left the band
//   node examples/uses/f-measures.js neutral    five runs of 200 windows with nothing selected: how often each figure
//                                               stayed inside its band
import { fileURLToPath } from "node:url"
import { flock } from "@maximuspowers/bredflock"
import { measures } from "@maximuspowers/bredflock/measures"

export function run({ seed = 1, answers = 60_000, window = 1_000, neutral = false } = {}) {
  let s = seed
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  const span = { base: 0.5, span: 0.5, min: 0, max: 1 }
  const pop = flock({
    senses: ["mood"], appeal: "mood", meet: () => [{ mood: 1 }, { mood: 1 }],
    acts: { heat: span, hue: span }, flow: 120, purse: 30, seed,
    tariff: { act: () => 1 },
  })
  const m = measures(pop, { traits: { heat: "heat", hue: "hue" }, seed })
  const genes = () => [["always", "heat", 2 * rand() - 1], ["always", "hue", 2 * rand() - 1], ["always", "choosy", -rand()]]
  pop.sow(60, { genes })
  m.close()                                       // the first window holds only the sowing

  const windows = []
  for (let t = 0; t < answers; t++) {
    const target = Math.floor(t / 5_000) % 2 ? 0.75 : 0.25
    const cell = pop.ask() ?? (pop.sow(60, { genes }), pop.ask())
    const { heat } = cell.act()
    if (rand() < (neutral ? 0.03 : 0.15 * Math.abs(heat - target))) cell.lost()
    else cell.home({ reward: 1 })
    if ((t + 1) % window === 0) windows.push(m.close())
  }

  // for each figure, in how many windows it had a band, and in how many its value lay inside
  const inside = {}
  const count = (name, x) => {
    if (x.value === null || x.lo === null) return
    const c = (inside[name] ??= [0, 0])
    c[1]++
    c[0] += x.value >= x.lo && x.value <= x.hi
  }
  for (const w of windows) {
    for (const [name, z] of Object.entries(w.traits)) for (const k of ["mean", "sd", "selection", "transmission", "aligned"]) count(`${name} ${k}`, z[k])
    for (const k of ["takeover", "change", "novelty", "ecology", "complexity", "teams"]) count(k, w[k])
  }
  const outside = name => inside[`${name} selection`][1] - inside[`${name} selection`][0]
  return {
    pop, windows, inside,
    report: {
      windows: windows.length,
      heatOutside: outside("heat"), heatCounted: inside["heat selection"][1],
      hueOutside: outside("hue"), hueCounted: inside["hue selection"][1],
      living: pop.size,
    },
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === "neutral") {
    const all = {}
    for (const seed of [1, 2, 3, 4, 5])
      for (const [k, [a, n]] of Object.entries(run({ seed, answers: 200_000, neutral: true }).inside)) (all[k] ??= [0, 0]), (all[k][0] += a), (all[k][1] += n)
    for (const [k, [a, n]] of Object.entries(all)) console.log(`${k.padEnd(20)} inside in ${a} of ${n} windows (${(a / n).toFixed(3)})`)
  } else {
    const { report: r } = run()
    console.log(`selection on heat outside the shadows' band in ${r.heatOutside} of ${r.heatCounted} windows`)
    console.log(`selection on hue outside the shadows' band in ${r.hueOutside} of ${r.hueCounted} windows (chance alone: about 1 in 10)`)
  }
}
