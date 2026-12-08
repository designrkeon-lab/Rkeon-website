// Product entities, generated from catalogue brand names: finding products in a message, and linking every
// product name in outgoing text. Exact names first, fuzzy only when unambiguous.
import { COMMON, STOP, editDistance, maxEdits, normalize, words } from './matcher.mjs'

const SUFFIX = /\b(?:eye drops|eye ointment|under eye gel|specialty drops|tablets?|capsules?|gummies|solutions?)\b/g
const squash = (s) => words(s).join('')

// "Hydrous / Hydrous Max" -> hydrous, hydrous max; "Eyecojic Under-Eye Gel" -> eyecojic under eye gel, eyecojic.
export function namesOf(product) {
  const out = new Set([normalize(product.brandName).replace(/[^a-z0-9]+/g, ' ').trim()])
  for (const part of product.brandName.split(/[/&]/)) {
    const full = words(part).join(' ')
    const short = full.replace(SUFFIX, '').replace(/\s+/g, ' ').trim()
    for (const n of [full, short]) if (n) out.add(n)
  }
  return [...out]
}

export function buildEntities(catalog, data, tina) {
  const products = catalog.products
  const byId = new Map(products.map((p) => [p.id, p]))
  const keys = new Map() // squashed name -> { kind, ids?, name? }
  const surfaces = [] // { words, id } used for linking

  // Siblings that share a first word ("MightyMox", "CCS", "Olways") form a family: the bare word is ambiguous.
  const stems = new Map()
  for (const p of products) {
    const first = words(p.brandName)[0]
    stems.set(first, [...(stems.get(first) ?? []), p.id])
  }

  for (const p of products) {
    for (const name of [...namesOf(p), ...(data.aliases?.[p.id] ?? [])]) {
      keys.set(squash(name), { kind: 'product', ids: [p.id] })
      surfaces.push({ words: name.split(' '), id: p.id })
    }
  }
  for (const [stemWord, ids] of stems) if (ids.length > 1) keys.set(stemWord, { kind: 'family', ids })

  // Names on the old live site that the catalogue does not have.
  const missing = []
  for (const name of Object.values(tina?.products?.categories ?? {}).flatMap((v) => (Array.isArray(v) ? v.map((x) => x[0]) : []))) {
    const key = squash(name)
    const mapped = data.tina_matches?.[name]
    if (mapped) {
      keys.set(key, { kind: 'product', ids: [mapped] })
      continue
    }
    if (keys.has(key)) continue
    missing.push(name)
    const forms = new Set([key, key.replace(/oint$/, 'ointment'), squash(name.replace(/\b(?:oint|tabs?|ear drops|nasal spray)\b\.?/gi, ''))])
    for (const f of forms) if (f.length > 3 && !keys.has(f)) keys.set(f, { kind: 'missing', name })
  }

  // Ordinary catalogue words (vitamin, floaters, lubricant, molecule names) are never "corrected" into a brand.
  const guard = new Set(['floaters', 'floater', 'vitamin', 'vitamins', 'olive', 'plus', 'ultra', 'gel', 'max'])
  for (const p of products)
    for (const w of words([p.composition, p.concern, p.summary, p.category, p.indications.join(' ')].join(' ')))
      if (!keys.has(w)) guard.add(w)

  // "open" is a brand and an English word: it counts only next to product words, or alone.
  const openIsProduct = (t) =>
    !/\b(?:are|you|we|is it|when|store|shop|office|how (?:to|do i)|to) open\b|\bopen (?:the|a|my|now|today|on|at|till|until|hours?|time)\b/.test(t) &&
    /^open$|\bopen (?:eye )?(?:drops?|solutions?)\b|\bopen\b.*\b(?:price|mrp|composition|pack|ingredients?|rx|prescription|used|uses|opthopin)\b|\b(?:price|mrp|composition|pack|ingredients?|about|of|opthopin)\b.*\bopen\b/.test(t)

  const lengths = [...keys.keys()].filter((k) => k.length >= 5)

  function fuzzy(gram) {
    const max = maxEdits(gram.length)
    if (!max) return null
    let bestD = max + 1
    let hits = []
    for (const k of lengths) {
      if (k[0] !== gram[0]) continue
      const d = editDistance(gram, k, max)
      if (d < bestD) {
        bestD = d
        hits = [keys.get(k)]
      } else if (d === bestD && d <= max) hits.push(keys.get(k))
    }
    if (!hits.length) return null
    const ids = [...new Set(hits.flatMap((h) => h.ids ?? []))]
    if (!ids.length) return { kind: 'missing', name: hits[0].name }
    if (ids.length === 1) return { kind: 'product', ids }
    return { kind: 'family', ids }
  }

  // Returns { mentions: [{ kind, ids, name, at }], rest } where rest is the message without the names.
  function find(text, { knownWords = new Set() } = {}) {
    const toks = words(text)
    const used = new Array(toks.length).fill(false)
    const mentions = []
    const take = (i, n, hit) => {
      for (let j = i; j < i + n; j++) used[j] = true
      mentions.push({ ...hit, at: i })
    }
    for (let i = 0; i < toks.length; i++) {
      for (let n = Math.min(7, toks.length - i); n >= 1; n--) {
        const key = toks.slice(i, i + n).join('')
        const hit = keys.get(key)
        if (!hit) continue
        if (key === 'open' && !openIsProduct(toks.join(' '))) continue
        take(i, n, hit)
        i += n - 1
        break
      }
    }
    const ordinary = (w) => STOP.has(w) || COMMON.has(w) || guard.has(w) || knownWords.has(w)
    for (const n of [2, 1]) {
      for (let i = 0; i + n <= toks.length; i++) {
        const part = toks.slice(i, i + n)
        if (used.slice(i, i + n).some(Boolean) || part.some((w) => STOP.has(w)) || part.every(ordinary)) continue
        if (n === 2 && part.some((w) => knownWords.has(w))) continue
        const hit = fuzzy(part.join(''))
        if (hit) take(i, n, { ...hit, fuzzy: true })
      }
    }
    mentions.sort((a, b) => a.at - b.at)
    return { mentions, rest: toks.filter((_, i) => !used[i]).join(' ') }
  }

  // --- linking ------------------------------------------------------------------------------------------------
  const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const linkable = [...new Map(surfaces.map((s) => [s.words.join(' '), s])).values()]
    // The bare word "open" is only linked where it is plainly the brand (see below).
    .filter((s) => s.words.join(' ') !== 'open')
    .sort((a, b) => b.words.join('').length - a.words.join('').length)
  const pattern = new RegExp(
    `(?<![A-Za-z0-9])(?:${linkable.map((s) => `(${s.words.map(esc).join('[\\s\\-/&]*')})`).join('|')})(?![A-Za-z0-9])`,
    'gi',
  )
  const OPEN = /(?<=\()Open(?=\))|\bOpen(?=\s*&)/g
  const LINK = /\[[^\]\n]*\]\([^)\s]*\)/g

  function linkNames(text, pathOf) {
    const outsideLinks = (source, fn) => {
      let out = ''
      let last = 0
      for (const m of source.matchAll(LINK)) {
        out += fn(source.slice(last, m.index)) + m[0]
        last = m.index + m[0].length
      }
      return out + fn(source.slice(last))
    }
    const named = outsideLinks(String(text), (s) =>
      s.replace(pattern, (match, ...groups) => {
        const i = groups.slice(0, linkable.length).findIndex((g) => g !== undefined)
        return `[${match}](${pathOf(linkable[i].id)})`
      }),
    )
    return outsideLinks(named, (s) => s.replace(OPEN, (m) => `[${m}](${pathOf('open-opthopin')})`))
  }

  // Product-name mentions left outside links (for tests and the eval).
  function unlinked(text) {
    const bare = String(text).replace(LINK, ' ')
    return [...(bare.match(pattern) ?? []), ...(bare.match(OPEN) ?? [])]
  }

  return { byId, find, linkNames, unlinked, missing, families: stems }
}
