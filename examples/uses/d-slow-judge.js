// Use (d) of docs/use-cases.md: prompts and a slow judge. A prompt's text is the payload. The genes set how it is used (a
// temperature) and how a child's text is mixed from its parents' (`mix`, an act read at the birth). A slow, noisy judge
// scores each output, three at a time, and a cell's weight is the mean of its last five scores. Nothing is ever lost: bad
// prompts starve. Each of two meeting prompts judges the other by how unlike their texts are. A judge that times out is not
// the prompt's fault, and that call counts for nothing. The model and the judge are made up: a text is a list of words, and
// the judge rewards the words of a hidden brief and a temperature near 0.4. It is not evidence that the method works.
import { fileURLToPath } from "node:url"
import { flock } from "@maximuspowers/bredflock"

export function run({ seed = 11, calls = 6_000 } = {}) {
  let s = seed
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  const words = ("be brief cite sources plain words one paragraph main claim no jargon numbers exact dates keep order " +
    "quote names avoid hype list risks end with question use bullets formal tone").split(" ")
  const brief = new Set(["brief", "cite", "plain", "claim", "exact", "risks"])
  const text = n => Array.from({ length: n }, () => words[Math.floor(rand() * words.length)])
  const unlike = (x, y) => {                                           // one less the Jaccard index of their words
    const X = new Set(x), Y = new Set(y), both = [...X].filter(w => Y.has(w)).length
    return 1 - both / (X.size + Y.size - both || 1)
  }
  const judge = (t, temperature) => {
    const hit = [...brief].filter(w => t.includes(w)).length / brief.size
    return Math.min(1, Math.max(0, hit * (1 - Math.abs(temperature - 0.4)) - t.length / 200 + 0.1 * (rand() - 0.5)))
  }

  const pop = flock({
    senses: { docLen: [0, 20_000], novel: [0, 1] }, appeal: "novel",
    acts: { temperature: { base: 0.7, span: 0.3, min: 0, max: 1.5 }, mix: { base: 0.5, span: 0.4, min: 0, max: 1 } },
    flow: 5, purse: 40, seed,
    meet: (a, b) => { const d = unlike(a.payload.text, b.payload.text); return [{ novel: d }, { novel: d }] },
    birth: ({ a, b }) => {
      const x = a.payload.text, y = b.payload.text, cut = Math.round(a.acts.mix * x.length)
      const t = [...x.slice(0, cut), ...y.slice(Math.round(a.acts.mix * y.length))]
      if (rand() < 0.3) t[Math.floor(rand() * t.length)] = words[Math.floor(rand() * words.length)]   // the host's own rewrite
      return { text: t, scores: [], tokens: 0 }
    },
    reward: { weight: c => { const x = c.payload.scores.slice(-5); return x.length ? x.reduce((u, v) => u + v) / x.length : 0.5 } },
    tariff: { act: c => 0.2 + c.payload.tokens / 4_000, child: ({ child }) => 1 + child.payload.text.length / 10 },
  })
  const seeds = () => pop.sow(24, { energy: 4, payload: () => ({ text: text(4 + Math.floor(rand() * 8)), scores: [], tokens: 0 }) })
  seeds()

  const judging = [], scores = []
  for (let t = 0, done = 0; done < calls; t++) {
    while (judging.length < 3) {                                       // three calls at a time
      const cell = pop.ask()
      if (!cell) break
      const p = pop.view(cell.id).payload, docLen = 1_000 + Math.floor(rand() * 19_000)
      const { temperature } = cell.act({ docLen })
      p.tokens = 40 * p.text.length + docLen / 10
      judging.push({ cell, p, temperature, due: t + 1 + Math.floor(rand() * 10) })
    }
    for (let i = judging.length - 1; i >= 0; i--) {
      const j = judging[i]
      if (j.due > t) continue
      judging.splice(i, 1), done++
      if (rand() < 0.05) { j.cell.home({ place: {} }); continue }       // the judge timed out: counts for nothing
      const score = judge(j.p.text, j.temperature)
      j.p.scores.push(score), scores.push(score), j.cell.home()
    }
    if (pop.size === 0) seeds()                                         // the host's call, counted
  }

  const fifth = scores.length / 5, mean = xs => +(xs.reduce((u, v) => u + v, 0) / xs.length).toFixed(3)
  const eldest = [...pop.cells()].sort((u, v) => v.answers - u.answers).slice(0, 3)
  const { living, births, starved, sowings } = pop.census()
  return {
    pop,
    report: {
      "judged calls": scores.length, "mean score, first and last fifth": [mean(scores.slice(0, fifth)), mean(scores.slice(-fifth))],
      living, births, starved, sowings,
      "the eldest prompts": eldest.map(v => `${v.payload.text.join(" ")} (t ${v.acts({ docLen: 5_000 }).temperature.toFixed(2)})`),
    },
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(run().report)
