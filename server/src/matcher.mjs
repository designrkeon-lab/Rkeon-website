// Deterministic text matching for Minerva: normalising, stemming, a small fuzzy matcher and weighted
// keyword-phrase scoring. No model, no network. Ported from the Eyecojic Minerva.

export const STOP = new Set(
  'a an and are as at be but by can do does for from has have how i if in is it its me my of on or our so than that the their then there these they this to us was we what when where which who will with you your tell about please kya hai hain ka ki ke ko se me mein aur ye woh s t'.split(
    ' ',
  ),
)

// Real words the fuzzy matcher must never rewrite into something else.
export const COMMON = new Set(
  'about above after again against always another anyone anything around because before being below better between both cannot could didnt doesnt doing during each either every everyone everything first going great having house these those think thing things three through under until using very wanted where whether which while would should other others their there still since month months money people place point right small sorry start state sweet taste thank thanks today tomorrow water weather white whole women world write wrong years young night light sleep apply happy hello sense shape share sharp sheet shine shirt short shown sight smart smell smile solid sound space speak spend split stand stick store story study style sugar table teach teeth thick touch tough tower track trade train treat trust truth twice upper usual voice waste watch woman worry worth vision visit total toxin cinema database list show give need want find look like drop drops send open close price cost'.split(
    ' ',
  ),
)

// Generic words appear in many questions, brand words say nothing about what is wanted: low weight.
const BRAND = new Set(['rkeon', 'product', 'medicine', 'item', 'thing', 'stuff', 'company'])
const GENERIC = new Set(['use', 'get', 'good', 'best', 'need', 'want', 'much', 'many', 'long', 'day', 'time', 'make', 'bro', 'pl', 'plz', 'pls', 'yaar', 'just', 'actually', 'really', 'ok', 'okay', 'also', 'detail', 'info', 'number', 'order'])

const own = (o, k) => o != null && Object.hasOwn(o, k)

// Lower-cases and cleans typing noise: apostrophes dropped, "ccs+" -> "ccs plus", a hyphen or underscore between
// letters or digits becomes a space, a letter typed three or more times is cut to two.
export function normalize(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/['‘’]/g, '')
    .replace(/(?<=[a-z])\s?\+(?![a-z0-9])/g, ' plus')
    .replace(/(?<=[a-z0-9])[-_](?=[a-z0-9])/g, ' ')
    .replace(/(?<=[a-z])[=*#~^`|\\<>{}]+(?=[a-z])/g, '')
    .replace(/([a-z])\1{2,}/g, '$1$1')
    .replace(/\s+/g, ' ')
    .trim()
}

const STOP_TYPOS = { cn: 'can', aftr: 'after', wth: 'with', wid: 'with', thsi: 'this', tihs: 'this', dis: 'this', dat: 'that', rae: 'are', r: 'are', teh: 'the', hte: 'the', wat: 'what', wht: 'what', waht: 'what', hw: 'how', hwo: 'how', u: 'you', ur: 'your', abt: 'about', wid: 'with', n: 'and', pr: 'price', mny: 'many', mch: 'much' }

export function words(text) {
  return (normalize(text).match(/[a-z0-9]+/g) ?? []).map((t) => (own(STOP_TYPOS, t) ? STOP_TYPOS[t] : t))
}

export function stem(w) {
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3)
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('es')) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1)
  return w
}

export function tokenize(text, synonyms = {}) {
  return words(text)
    .map((t) => (own(synonyms, t) ? synonyms[t] : t))
    .filter((t) => !STOP.has(t))
    .map(stem)
}

// Optimal-string-alignment distance (a transposition counts as one edit), with an early exit above max.
export function editDistance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
      rowMin = Math.min(rowMin, d[i][j])
    }
    if (rowMin > max) return max + 1
  }
  return d[a.length][b.length]
}

export const maxEdits = (len) => (len >= 8 ? 2 : len >= 5 ? 1 : 0)

// A single best vocabulary word within the edit budget (same first letter), or the word itself.
export function fuzzyWord(t, vocab) {
  if (vocab.has(t) || STOP.has(t) || COMMON.has(t) || /\d/.test(t)) return t
  const max = maxEdits(t.length)
  if (!max) return t
  let best = null
  let bestD = max + 1
  let tie = false
  for (const v of vocab) {
    if (v[0] !== t[0] || v.length < 4) continue
    const d = editDistance(t, v, max)
    if (d < bestD) {
      best = v
      bestD = d
      tie = false
    } else if (best && d === bestD && stem(v) !== stem(best)) tie = true
  }
  return best && !tie ? best : t
}

// Normalised text with synonyms applied and typos corrected towards the vocabulary: what the rules read.
export function correct(text, vocab, synonyms = {}) {
  return normalize(text).replace(/[a-z]+/g, (w) => {
    const s = own(STOP_TYPOS, w) ? STOP_TYPOS[w] : own(synonyms, w) ? synonyms[w] : w
    return s !== w ? s : fuzzyWord(w, vocab)
  })
}

export function compileUtterances(intents, synonyms) {
  const out = []
  const df = new Map()
  for (const [id, intent] of Object.entries(intents)) {
    const phrases = [...new Set((intent.utterances ?? []).map((u) => tokenize(u, synonyms).join(' ')))]
      .filter(Boolean)
      .map((p) => p.split(' '))
    if (!phrases.length) continue
    out.push({ id, phrases })
    for (const t of new Set(phrases.flat())) df.set(t, (df.get(t) ?? 0) + 1)
  }
  const n = out.length || 1
  const weight = new Map()
  for (const [t, c] of df) {
    if (BRAND.has(t)) weight.set(t, 0.2)
    else if (GENERIC.has(t)) weight.set(t, 0.6)
    else weight.set(t, 1 + (1.5 * Math.log(n / c)) / Math.log(n))
  }
  out.vocab = new Set(df.keys())
  out.weight = weight
  return out
}

// An intent's score is the weight of the distinct tokens covered by its fully present utterance phrases, plus a
// little for longer phrases. Returns candidates best first.
export function rankIntents(tokens, compiled, preferred) {
  const toks = new Set(tokens)
  const w = (t) => compiled.weight.get(t) ?? 1
  const out = []
  for (const { id, phrases } of compiled) {
    const covered = new Set()
    let longest = 0
    for (const p of phrases)
      if (p.every((t) => toks.has(t))) {
        p.forEach((t) => covered.add(t))
        longest = Math.max(longest, p.length)
      }
    if (!covered.size) continue
    let score = 0
    for (const t of covered) score += w(t)
    out.push({ intent: id, score: score + 0.3 * (longest - 1), tokens: covered })
  }
  return out.sort((a, b) => b.score - a.score || (a.intent === preferred ? -1 : b.intent === preferred ? 1 : 0))
}

// Text that equals a label of the buttons on screen ("products", "price").
export function matchLabel(text, buttons) {
  const t = normalize(text).replace(/[^a-z0-9 ]+/g, '').trim()
  if (!t) return null
  return buttons.find((b) => normalize(b.label).replace(/[^a-z0-9 ]+/g, '').trim() === t) ?? null
}
