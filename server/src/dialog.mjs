// Minerva dialog engine: stateless intent-and-slot bot over data/intents.json and data/catalog.json.
// respond({ text, button, state }) -> { messages: [{ text, source }], buttons, handoff?, state }
// All conversation state is held by the client, so buttons clicked out of order can never break a session.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildEntities } from './entities.mjs'
import { COMMON, STOP, compileUtterances, correct, matchLabel, normalize, rankIntents, tokenize, words } from './matcher.mjs'
import { safetyLevel } from './safety.mjs'

const DATA = join(dirname(fileURLToPath(import.meta.url)), '..', 'data')
const read = (name) => JSON.parse(readFileSync(join(DATA, name), 'utf8'))
export const loadData = () => ({
  intents: read('intents.json'),
  catalog: read('catalog.json'),
  tina: read('tina_flow_map.json'),
  pricing: read('pricing.json'),
  commerce: read('commerce.json'),
})

// Every product mention in reply text links to this path plus the product id. Change it here.
export const PRODUCT_PATH = '/shop/'
export const productPath = (id) => `${PRODUCT_PATH}${id}`
const categoryPath = (c) => `/shop?category=${encodeURIComponent(c)}`

const FILLER = /\b(?:pls|plz|please|kindly|bro|bhai|ji|yaar|dear|sir|madam|mam|minerva)\b/g
const FORM_GROUPS = new Set(['gummies', 'tablets', 'eye_drops', 'gels'])
const MIN_SCORE = 0.9
const MARGIN = 0.35
const LIST_MAX = 10
// Visible characters in one list reply before the rest moves behind category buttons.
const PAGE_CHARS = 900
const RX_GROUPS = new Set(['rx', 'otc'])
const RECENT_MAX = 6
const PRODUCT_ASPECTS = ['overview', 'use', 'composition', 'price', 'pack', 'form', 'rx', 'buy', 'similar', 'maker']
// "And Bromifen?", "what about CCS Gel": the same question as before, about another product.
const ELLIPSIS = /^(?:ok |okay )?(?:and|aur|what about|how about|and what about|same for|also)\b/
const ASPECT_LABEL = { overview: 'Details', use: 'What is it for?', composition: 'Composition', price: 'Price', pack: 'Pack size', form: 'Form', rx: 'Prescription?', buy: 'How to buy', similar: 'Similar products', maker: 'Who makes it?' }
const NEXT = { overview: ['use', 'buy', 'similar'], use: ['composition', 'price', 'similar'], composition: ['use', 'price', 'pack'], price: ['pack', 'buy', 'use'], pack: ['price', 'composition', 'buy'], form: ['pack', 'price', 'use'], rx: ['buy', 'use', 'price'], buy: ['price', 'rx', 'use'], similar: ['use', 'price', 'composition'], maker: ['use', 'price', 'buy'] }
// Words in compositions that are not molecule names.
const NOT_MOLECULE = new Set(['sodium', 'acid', 'complex', 'solution', 'sterile', 'ophthalmic', 'vitamin', 'essential', 'balanced', 'fatty', 'softgels', 'preservative', 'suspension', 'ointment', 'vegetarian', 'minerals', 'antioxidants', 'hydrochloride', 'sulphate', 'maleate', 'tartrate', 'phosphate', 'anhydrous', 'equivalent', 'specialty', 'acetate'])

export function createDialog(data = loadData()) {
  const { intents: spec, catalog, tina, pricing = { showPrice: false, showMrp: false, overrides: {} }, commerce = { fields: {} } } = data
  const { intents, groups, templates: T, synonyms = {}, buttons: labels = {} } = spec
  const entities = buildEntities(catalog, spec, tina)
  const { byId } = entities
  const aspects = spec.aspects.map((a) => ({ id: a.id, re: new RegExp(a.pattern, 'i') }))
  const rules = spec.rules.map((r) => ({ intent: r.intent, all: r.all.map((p) => new RegExp(p, 'i')) }))
  const compareRe = new RegExp(spec.compare_words, 'i')
  const topicRules = spec.topic_rules.map((r) => ({ intent: r.intent, re: new RegExp(r.pattern, 'i') }))
  const pronounRe = new RegExp(spec.pronouns, 'i')
  const otherRe = new RegExp(spec.other_one, 'i')
  const utterances = compileUtterances(intents, synonyms)
  const groupWords = Object.entries(groups)
    .flatMap(([key, g]) => g.words.map((w) => ({ key, w: ` ${words(w).join(' ')} ` })))
    .sort((a, b) => b.w.length - a.w.length)
  const molecules = new Map()
  for (const p of catalog.products)
    for (const w of words(p.composition))
      if (w.length >= 6 && !/\d/.test(w) && !NOT_MOLECULE.has(w)) molecules.set(w, [...new Set([...(molecules.get(w) ?? []), p.id])])

  // Words the typo corrector may correct towards.
  const vocab = new Set(
    [
      ...Object.values(intents).flatMap((i) => i.utterances ?? []),
      ...Object.values(groups).flatMap((g) => g.words),
      'price composition ingredients pack size prescription similar compare difference benefits details available purchase quantity pregnancy pregnant breastfeeding children contact lenses dosage substitute alternative recommend swelling burning itching redness surgery injury chemical sudden severe vision',
    ].flatMap((s) => words(s)),
  )
  for (const m of molecules.keys()) vocab.add(m)

  // Every word the site's own data and wording use. Anything else beside "price of ..." is probably another
  // maker's product name.
  const known = new Set([
    ...vocab,
    ...Object.keys(synonyms),
    ...Object.values(synonyms),
    ...words(JSON.stringify(catalog)),
    ...words('batao bataye chahiye kitna kitne kitni wala wali bhaisaab mujhe hamko humko dijiye bhejo sakte sakta karo kare karna hain tha raha rahi please kindly quickly exactly actually current latest today now same each every'),
  ])
  const isUnknown = (w) => w.length >= 4 && !/\d/.test(w) && !known.has(w) && !STOP.has(w) && !COMMON.has(w) && !known.has(w.replace(/s$/, ''))

  const has = (o, k) => typeof k === 'string' && o != null && Object.hasOwn(o, k)
  const toButton = (b) => (typeof b === 'string' ? { label: has(labels, b) ? labels[b] : b, value: b } : b)
  const rxShort = (p) => (p.prescriptionType.startsWith('Rx') ? 'Rx' : 'OTC')
  const isRx = (p) => rxShort(p) === 'Rx'

  // --- templating -------------------------------------------------------------------------------------------
  const lists = {
    milestones: () => catalog.milestones.map((m) => `• **${m.year}:** ${m.title}`).join('\n'),
    certificates: () => catalog.certificates.map((c) => `• **${c.title}:** ${c.body}`).join('\n'),
    careerTracks: () => catalog.careerTracks.map((c) => `• ${c.title} (${c.location})`).join('\n'),
    accreditations: () => catalog.company.accreditations.join(', '),
  }
  const fill = (text) =>
    text.replace(/\{(company|commerce)\.(\w+)\}|\{(\w+)\}/g, (m, scope, field, list) => {
      if (scope === 'commerce') return commerce.fields[field]?.text ?? T.not_stated
      if (scope) return String(catalog[scope][field])
      return lists[list] ? lists[list]() : m
    })
  const sub = (template, values) => template.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m))
  const valuesOf = (p) => ({
    name: p.brandName,
    summary: p.summary,
    concern: p.concern,
    composition: p.composition,
    pack: p.packSize,
    form: p.dosageForm,
    category: p.category,
    rxShort: rxShort(p),
    indications: p.indications.map((i) => `• ${i}`).join('\n'),
  })
  const listLines = (items) => items.map((p) => sub(T.list_line, valuesOf(p))).join('\n')
  const productsIn = (g) =>
    catalog.products.filter((p) => {
      const f = g.filter
      if (f.ids) return f.ids.includes(p.id)
      if (typeof f.rx === 'boolean') return isRx(p) === f.rx
      if (f.concern) return p.healthConcerns.includes(f.concern)
      if (f.category) return p.category === f.category
      if (f.form) return p.dosageForm === f.form
      return p.therapeuticTags.includes(f.tag)
    })

  // One product, one aspect: text built only from catalogue fields.
  function productText(p, aspect) {
    const v = valuesOf(p)
    const field = { overview: 'summary', use: 'indications', composition: 'composition', price: 'price', pack: 'packSize', form: 'dosageForm', rx: 'prescriptionType', buy: 'prescriptionType', similar: 'category', maker: 'brandName' }[aspect]
    let text
    if (aspect === 'maker') text = sub(T.maker, { ...v, company: catalog.company.shortName })
    else if (aspect === 'rx') text = sub(isRx(p) ? T.rx_yes : T.rx_no, v)
    else if (aspect === 'buy') text = sub(T.buy, v) + (isRx(p) ? ` ${T.buy_rx}` : '')
    else if (aspect === 'price') return priceText(p, v)
    else if (aspect === 'similar') {
      const others = catalog.products.filter((x) => x.category === p.category && x.id !== p.id)
      text = others.length ? sub(T.similar, { ...v, list: listLines(others) }) : sub(T.similar_none, v)
    } else text = sub(T[aspect], v)
    return { text, source: `catalog.${p.id}.${field}` }
  }

  // Prices are not final. A figure appears only when switched on in pricing.json and set there for the
  // product; the website catalogue's price and mrp are never read.
  function priceText(p, v) {
    const o = pricing.showPrice ? pricing.overrides?.[p.id] : null
    if (!o || typeof o.price !== 'number') return { text: sub(T.price, v), source: 'pricing.json' }
    let text = sub(T.price_shown, { ...v, price: o.price })
    if (pricing.showMrp && typeof o.mrp === 'number') text += sub(T.price_mrp, { mrp: o.mrp })
    return { text, source: `pricing.overrides.${p.id}${o.source ? ` (${o.source})` : ''}` }
  }

  function withRxNote(messages, products) {
    const rx = products.filter(isRx)
    if (!rx.length) return messages
    const last = messages[messages.length - 1]
    // The prescription answer itself already says it.
    last.text += `\n${rx.length === 1 && products.length === 1 ? T.rx_note : T.rx_note_many}`
    return messages
  }

  const askButton = (id, aspect) => ({ label: ASPECT_LABEL[aspect], value: `ask:${aspect}:${id}` })

  // --- replies ----------------------------------------------------------------------------------------------
  function enter(id, { text = '', state = {}, key = '' } = {}) {
    const intent = has(intents, id) ? intents[id] : intents.fallback
    const intentId = has(intents, id) ? id : 'fallback'
    // Buying topics: the stated reply once commerce.json has the fact, the honest one until then.
    const stated = intent.commerce && commerce.fields[intent.commerce]
    const replies = (stated ? intent.stated : intent.replies).map((r) => ({ text: fill(r), source: stated ? `commerce.json (${commerce.fields[intent.commerce].source})` : intent.source ?? `intents.${intentId}` }))
    const out = {
      messages: replies,
      buttons: (intent.buttons ?? []).map(toButton),
      state: keep(state, { intent: intentId }),
      key: key || intentId,
    }
    if (intentId === 'find_product') {
      out.state.slot = 'concern'
      out.buttons = [...spec.find_product_groups.map((g) => ({ label: groups[g].label, value: `concern=${g}` })), toButton('main_menu')]
    }
    if (intentId === 'products') return listAll(out)
    if (intent.handoff) out.handoff = { category: intent.handoff.category, reason: intent.handoff.reason.replace('{text}', text.slice(0, 160)) }
    return out
  }

  const keep = (state, extra) => ({ product: state.product, previous: state.previous, ...extra })
  const focus = (state, id) => ({ product: id, previous: state.product && state.product !== id ? state.product : state.previous })

  function answerProducts(ids, asked, state) {
    const products = ids.map((id) => byId.get(id)).slice(0, 3)
    const list = asked.length ? asked.slice(0, 3) : ['overview']
    const messages = products.flatMap((p) => list.map((a) => productText(p, a)))
    // The Rx note once, at the end; not needed when the answer is already about the prescription.
    if (!list.every((a) => a === 'rx')) withRxNote(messages, products)
    const last = products[products.length - 1]
    const aspect = list[list.length - 1]
    return {
      messages,
      buttons: [
        ...NEXT[aspect].filter((a) => !list.includes(a)).slice(0, list.includes('price') ? 2 : 3).map((a) => askButton(last.id, a)),
        ...(list.includes('price') ? [toButton('contact')] : []),
      ],
      state: { ...focus(state, last.id), intent: `product_${list[0]}`, aspect },
      key: `product:${products.map((p) => p.id).join('+')}:${list.join('+')}`,
    }
  }

  function whichProduct(ids, asked, state) {
    const options = ids.map((id) => byId.get(id))
    const aspect = asked[0]
    return {
      messages: [{ text: `${fill(intents.which_product.replies[0])}\n${options.map((p) => `• ${p.brandName}`).join('\n')}`, source: 'catalog.brandName' }],
      buttons: options.map((p) => ({ label: p.brandName, value: aspect ? `ask:${aspect}:${p.id}` : `product:${p.id}` })).slice(0, 5),
      state: keep(state, { intent: 'which_product', aspect, options: ids }),
      key: 'which_product',
    }
  }

  function compare(ids, state) {
    const products = ids.slice(0, 3).map((id) => byId.get(id))
    const messages = [{ text: sub(T.compare, { blocks: products.map((p) => sub(T.compare_block, valuesOf(p))).join('\n') }), source: products.map((p) => `catalog.${p.id}`).join('; ') }]
    withRxNote(messages, products)
    return {
      messages,
      buttons: products.map((p) => ({ label: p.brandName, value: `product:${p.id}` })),
      state: { product: products[1]?.id, previous: products[0].id, intent: 'product_compare' },
      key: `compare:${ids.join('+')}`,
    }
  }

  // "What are all your products?": the count, the categories, then the products by category. What does not fit
  // in one reply is a tap away.
  function listAll(out) {
    const visible = (t) => t.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*/g, '').length
    const byCategory = new Map()
    for (const p of catalog.products) byCategory.set(p.category, [...(byCategory.get(p.category) ?? []), p])
    const cats = [...catalog.categories.filter((c) => byCategory.has(c)), ...[...byCategory.keys()].filter((c) => !catalog.categories.includes(c))]
    let text = sub(T.all_intro, { count: catalog.products.length, n: cats.length, categories: cats.map((c) => `${c} (${byCategory.get(c).length})`).join(', ') })
    const rest = []
    for (const c of cats) {
      const block = `\n**${c}**\n${byCategory.get(c).map((p) => sub(T.all_line, valuesOf(p))).join('\n')}`
      if (!rest.length && visible(text + block) <= PAGE_CHARS) text += block
      else rest.push(c)
    }
    text += `\n${rest.length ? T.all_more : T.all_end}`
    if (catalog.products.some(isRx)) text += `\n${T.rx_note_many}`
    out.messages = [{ text, source: 'catalog.products (count and categories)' }]
    out.buttons = [...rest.map((c) => ({ label: c, value: `category=${c}` })), toButton('find_product')]
    return out
  }

  const browseCategory = (c, state) => {
    const products = catalog.products.filter((p) => p.category === c)
    return browse(products, { label: c, template: T.browse, category: c, state, key: `category ${c}`, max: products.length })
  }

  function browse(products, { label, template, category, state, key, max = LIST_MAX }) {
    const shown = products.slice(0, max)
    let list = listLines(shown)
    const link = category ? categoryPath(category) : '/shop'
    if (products.length > shown.length) list += `\n${sub(T.browse_more, { count: products.length - shown.length, link })}`
    const messages = [{ text: sub(template, { label, list }), source: shown.map((p) => `catalog.${p.id}`).join('; ') }]
    if (products.some(isRx)) messages[0].text += `\n${T.rx_note_many}`
    return {
      messages,
      buttons: [toButton('find_product'), toButton('contact'), toButton('main_menu')],
      // A list is on screen: "it" now means one of these, not an older product.
      state:
        shown.length === 1
          ? { ...focus(state, shown[0].id), intent: 'browse', group: key }
          : { previous: state.product ?? state.previous, intent: 'browse', group: key, options: shown.map((p) => p.id).slice(0, 5) },
      key: `browse:${key}`,
    }
  }

  const browseGroup = (key, state) => {
    const g = groups[key]
    return browse(productsIn(g), { label: g.label, template: T.browse, category: g.category, state, key, max: RX_GROUPS.has(key) ? 30 : LIST_MAX })
  }

  function safety(level, text, state, mentions) {
    const out = enter(level === 'urgent' ? 'safety_urgent' : 'safety_medical', { text, state })
    if (level === 'medical') {
      const named = mentions.filter((m) => m.kind === 'product').map((m) => byId.get(m.ids[0]))
      const rx = named.filter(isRx)
      if (rx.length) out.messages[0].text += ` ${rx.map((p) => p.brandName).join(' and ')} ${rx.length > 1 ? 'are prescription products' : 'is a prescription product'}: your doctor's directions apply.`
      const group = findGroup(text)
      const category = group ? groups[group].category : named[0]?.category
      if (category) out.messages[0].text += `\nFor information only, you can browse [${category} products](${categoryPath(category)}).`
      out.state = { ...out.state, ...(named[0] ? focus(state, named[0].id) : {}) }
    }
    return out
  }

  function maskProducts(text, mentions) {
    if (!mentions.length) return ''
    const toks = words(text)
    for (const m of mentions) toks[m.at] = 'using product'
    return toks.join(' ')
  }

  // Which of the offered products do these words single out?
  function pickOption(typed, state) {
    if (state.intent !== 'which_product' || !state.options?.length) return null
    const said = words(typed).filter((w) => !['the', 'one', 'wala', 'wali'].includes(w))
    if (!said.length || said.length > 3) return null
    const hits = state.options.filter((id) => {
      const name = words(byId.get(id).brandName)
      return said.every((w) => name.slice(1).includes(w) && !['eye', 'drops'].includes(w))
    })
    return hits.length === 1 ? hits[0] : null
  }

  function findGroup(text) {
    const t = ` ${words(correct(text, vocab, synonyms)).join(' ')} `
    return groupWords.find((g) => t.includes(g.w))?.key ?? null
  }

  const findAspects = (t) => {
    // In the order asked.
    const hits = aspects.map((a) => ({ id: a.id, at: t.search(a.re) })).filter((a) => a.at >= 0)
    const ids = hits.sort((a, b) => a.at - b.at).map((a) => a.id)
    // "details" adds nothing next to a specific question; "how much" is a price unless it is about ml.
    let out = ids.length > 1 ? ids.filter((a) => a !== 'overview') : ids
    if (out.includes('pack') && out.includes('price') && /\bhow much ml\b|\bkitn[ai] ml\b/.test(t)) out = out.filter((a) => a !== 'price')
    // "Is that drop prescription?", "is it a prescription tablet?" ask about the prescription, not the form.
    if (out.includes('rx')) out = out.filter((a) => a !== 'buy' && a !== 'form')
    return out
  }

  function route(text, button, state) {
    if (button) return press(button, state)
    if (!text.trim()) return enter('main_menu', { state })

    const typed = normalize(text)
    const fixed = correct(text, vocab, synonyms)
    // Names are found in the text as typed, so a typo corrector never turns a brand into a word.
    const { mentions, rest } = entities.find(text, { knownWords: vocab })

    // 1. Safety first, always: on the typed text, the typo-corrected text, and with product names read as
    // "using product" so that "rash after <name>" is seen as a reaction.
    const level = [safetyLevel(typed), safetyLevel(fixed), safetyLevel(maskProducts(text, mentions))]
    if (level.includes('urgent')) return safety('urgent', text, state, mentions)
    if (level.includes('medical')) return safety('medical', text, state, mentions)

    // The answer to "Which one do you mean?" can be just the part that tells them apart: "ok", "max".
    const picked = pickOption(typed, state)
    if (picked) return answerProducts([picked], state.aspect ? [state.aspect] : [], state)

    // Rules read the message without politeness and filler words.
    const bare = typed.replace(FILLER, ' ').replace(/[?!.,]+/g, ' ').replace(/\s+/g, ' ').trim() || typed
    const otherMaker = rules.some((r) => r.intent === 'out_of_scope' && r.all.every((re) => re.test(bare)))
    if (otherMaker && compareRe.test(typed) && mentions.some((m) => m.kind !== 'missing')) return enter('compare_other', { text, state })
    for (const r of rules) if (r.all.every((re) => re.test(bare))) return enter(r.intent, { text, state })

    const found = mentions.filter((m) => m.kind !== 'missing')
    const missing = mentions.filter((m) => m.kind === 'missing')
    const restFixed = correct(rest, vocab, synonyms)
    const asked = findAspects(restFixed)
    const comparing = compareRe.test(restFixed)

    // 2. Products named in the message.
    if (found.length) {
      const ids = [...new Set(found.filter((m) => m.kind === 'product').flatMap((m) => m.ids))]
      const family = found.find((m) => m.kind === 'family')
      if (comparing) {
        if (ids.length >= 2) return compare(ids, state)
        if (ids.length === 1 && state.product && state.product !== ids[0] && pronounRe.test(restFixed)) return compare([state.product, ids[0]], state)
        if (family) return compare(family.ids, state)
        if (missing.length) return enter('product_unknown', { text, state })
        if (/\b(?:vs|versus|compare|than)\b/.test(restFixed)) return enter('compare_other', { text, state })
      }
      const carries = state.intent === 'which_product' || state.intent === 'need_product' || ELLIPSIS.test(typed)
      const wants = asked.length ? asked : carries ? [state.aspect].filter(Boolean) : []
      if (ids.length) return answerProducts(ids, wants, state)
      if (family) return whichProduct(family.ids, wants, state)
    }
    if (missing.length) return enter('product_unknown', { text, state })

    // A typed button label ("products", "price") acts like the button.
    const label = matchLabel(text, screenButtons(state))
    if (label) return press(label.value, state)

    const t = ` ${words(restFixed).join(' ')} `
    if (spec.unlisted_concerns.some((c) => t.includes(` ${c} `))) return enter('unlisted_concern', { text, state })

    // "Which are OTC?", "prescription products": a list, unless it asks about the product in focus.
    const rxGroup = findGroup(text)
    const listWord = /\b(?:products?|items|medicines|list|which|all|range|show)\b/.test(bare)
    const needWord = /\b(?:need|needs|needed|require|required|necessary|zaruri|chahiye|milega|milegi|milta|milti|get|available)\b/.test(bare)
    if (RX_GROUPS.has(rxGroup) && !pronounRe.test(fixed) && (listWord || (!state.product && !needWord)))
      return browseGroup(rxGroup, state)

    // Company and service topics named by their own words.
    const topic = topicRules.find((r) => r.re.test(bare))
    if (topic) return enter(topic.intent, { text, state })

    const ranked = rankIntents(tokenize(fixed, synonyms), utterances, state.intent)
    const [best, second] = ranked
    const group = findGroup(text)
    const molecule = words(fixed).find((w) => molecules.has(w))
    const refers = pronounRe.test(fixed) || otherRe.test(fixed)

    // 3. Follow-ups about the product in focus: "its price", "and the pack size?", "that drop".
    const productAspects = asked.filter((a) => PRODUCT_ASPECTS.includes(a))
    // Form words ("gummies", "drops") only describe the product being talked about.
    const formOnly = !group || FORM_GROUPS.has(group)
    if (otherRe.test(fixed) && state.previous) return answerProducts([state.previous], productAspects.length ? productAspects : [state.aspect].filter(Boolean), state)
    if (state.product && productAspects.length && !molecule && (refers || (formOnly && words(text).length <= 7))) {
      // A clear company or shop topic wins over a bare follow-up ("delivery charges?").
      const topical = !refers && best && best.score >= 1.5 && !['how_to_buy', 'prescription'].includes(best.intent) && !best.tokens.has('price')
      if (!topical) return answerProducts([state.product], productAspects, state)
    }
    if (state.product && refers && !group && (!best || best.score < MIN_SCORE)) return answerProducts([state.product], [], state)

    // A product question straight after a list: ask which one of them.
    if (state.intent === 'browse' && state.options?.length > 1 && productAspects.length && !group && !molecule && (refers || words(text).length <= 5)) return whichProduct(state.options, productAspects, state)

    // "<another name> price", "<another name> drops": say we do not have it, never answer with our products.
    const strange = words(restFixed).some(isUnknown)
    if (strange && productAspects.length && formOnly && !molecule && !refers && !(best && best.score >= MIN_SCORE)) return enter('product_unknown', { text, state })

    // "Who makes these?" with no product in focus is a question about the company.
    if (!state.product && productAspects[0] === 'maker') return enter('about', { text, state })

    // "Is it prescription?" with nothing to attach "it" to.
    if (!state.product && refers && productAspects.length && !group && !molecule) {
      const out = enter('need_product', { state })
      out.state.aspect = productAspects[0]
      return out
    }

    // 4. Browsing by molecule, concern, category or form. What a molecule treats is a medical question: the
    // site only lists products, so it goes to the doctor (with the product list as information).
    if (molecule && asked.includes('use') && !found.length) return safety('medical', text, state, [])
    if (molecule) return browse(molecules.get(molecule).map((id) => byId.get(id)), { label: molecule[0].toUpperCase() + molecule.slice(1), template: T.browse_molecule, state, key: molecule })
    // A pending Find-a-product question takes any group word.
    if (group && (state.slot === 'concern' || !best || best.score < 2 || best.intent === 'products' || best.intent === 'find_product')) return browseGroup(group, state)

    // "Can I buy a <thing we have never heard of>" is not a question about how to order.
    if (best?.intent === 'how_to_buy' && strange && /\bbuy\b|\bsell\b/.test(restFixed)) return enter('product_unknown', { text, state })

    // 5. Company, shop and service topics. "Do you sell <something we have never heard of>" is not a range question.
    if (best?.intent === 'products' && tokenize(fixed, synonyms).some((w) => !utterances.vocab.has(w))) return enter('fallback', { text, state })
    if (best && best.score >= MIN_SCORE) {
      if (second && second.score >= MIN_SCORE && best.score - second.score < MARGIN && !sameTokens(best, second)) return clarify([best.intent, second.intent], state)
      return enter(best.intent, { text, state })
    }
    if (group) return browseGroup(group, state)

    // 6. A product question with no product to attach it to.
    if (productAspects.some((a) => a !== 'overview') && (words(text).length <= 8 || refers)) {
      const out = enter('need_product', { state })
      out.state.aspect = productAspects[0]
      return out
    }

    // 7. A pending slot keeps the user in the flow.
    if (state.slot === 'concern') {
      const out = enter('find_product', { state })
      out.messages = [{ text: 'Sorry, I did not catch that. Please choose a concern or category below, or type a product name.', source: 'intents.find_product' }]
      out.key = 'reprompt'
      return out
    }
    if (best) return clarify([best.intent], state)
    return enter('fallback', { text, state })
  }

  // Two candidates that rest on the same words are one topic seen twice, not two readings.
  const sameTokens = (a, b) => [...b.tokens].every((x) => a.tokens.has(x))

  function clarify(ids, state) {
    return {
      messages: [{ text: intents.clarify.replies[0], source: 'intents.clarify' }],
      buttons: [...new Set([...ids, 'main_menu'])].map(toButton).slice(0, 3),
      state: keep(state, { intent: 'clarify' }),
      key: 'clarify',
    }
  }

  function screenButtons(state) {
    if (state.slot === 'concern') return spec.find_product_groups.map((g) => ({ label: groups[g].label, value: `concern=${g}` }))
    if (state.product && state.intent?.startsWith('product_')) return PRODUCT_ASPECTS.map((a) => askButton(state.product, a))
    return (intents[state.intent]?.buttons ?? []).map(toButton)
  }

  function press(button, state) {
    const [kind, a, b] = button.split(':')
    if (kind === 'product' && byId.has(a)) return answerProducts([a], [], state)
    if (kind === 'ask' && PRODUCT_ASPECTS.includes(a) && byId.has(b)) return answerProducts([b], [a], state)
    const [slot, value] = button.split('=')
    if (slot === 'concern' && has(groups, value)) return browseGroup(value, state)
    if (slot === 'category' && catalog.products.some((p) => p.category === value)) return browseCategory(value, state)
    if (has(intents, button)) return enter(button, { state })
    return enter('fallback', { text: button, state })
  }

  // The client holds the state; take only known values from it.
  function cleanState(s) {
    const out = { recent: [] }
    if (!s || typeof s !== 'object') return out
    if (typeof s.intent === 'string' && (has(intents, s.intent) || s.intent === 'browse' || /^product_[a-z]+$/.test(s.intent))) out.intent = s.intent
    if (s.slot === 'concern') out.slot = 'concern'
    for (const k of ['product', 'previous']) if (byId.has(s[k])) out[k] = s[k]
    if (PRODUCT_ASPECTS.includes(s.aspect)) out.aspect = s.aspect
    if (Array.isArray(s.options)) out.options = s.options.filter((id) => byId.has(id)).slice(0, 5)
    if (Array.isArray(s.recent)) out.recent = s.recent.filter((x) => typeof x === 'string' && x.length <= 120).slice(-RECENT_MAX)
    return out
  }

  // A shorter reply only for a literal re-ask: the same product and aspect, or the same topic.
  function repeated(out) {
    const [kind, ids, asked] = out.key.split(':')
    if (kind === 'product' && !ids.includes('+') && !asked.includes('+')) {
      const p = byId.get(ids)
      const v = valuesOf(p)
      const line = {
        overview: `${p.brandName} is for ${p.concern} (${v.form}, ${v.pack}).`,
        use: `${p.brandName} is listed for ${p.concern}.`,
        composition: `${p.brandName} contains ${p.composition}.`,
        price: `prices for ${p.brandName} are still being finalised; the current price is shown at checkout.`,
        pack: `${p.brandName} comes as ${p.packSize}.`,
        form: `${p.brandName} is listed under ${p.dosageForm}.`,
        rx: `${p.brandName} is ${isRx(p) ? 'a prescription (Rx) product' : 'OTC, with no prescription required'}.`,
        buy: `add ${p.brandName} to your bag from its page.`,
        similar: `the other ${p.category} products are listed above.`,
        maker: `${p.brandName} is from ${catalog.company.shortName}.`,
      }[asked]
      const messages = [{ text: sub(T.repeat, { line }), source: out.messages[0].source }]
      if (isRx(p) && asked !== 'rx') messages[0].text += `\n${T.rx_note}`
      return messages
    }
    if (kind === 'browse') return [{ text: sub(T.repeat, { line: 'that list is above. Tap Find a product to choose another concern.' }), source: 'intents.templates.repeat' }]
    const short = intents[out.key]?.repeat
    return short ? [{ text: fill(short), source: intents[out.key].source }] : null
  }

  function respond({ text = '', button = '', state: raw } = {}) {
    const state = cleanState(raw)
    const out = route(String(text ?? '').slice(0, 500), String(button ?? '').slice(0, 100), state)
    if (state.recent.includes(out.key)) out.messages = repeated(out) ?? out.messages
    out.state.recent = [...state.recent.filter((k) => k !== out.key), out.key].slice(-RECENT_MAX)
    delete out.key
    // One post-processing step for every outgoing message. Button labels are not touched.
    out.messages = out.messages.map((m) => ({ ...m, text: entities.linkNames(m.text, productPath) }))
    return out
  }

  return { respond, entities, intentCount: Object.keys(intents).length, data }
}
