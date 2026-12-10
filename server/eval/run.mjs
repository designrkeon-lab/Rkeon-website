// Minerva eval.
//
//   node eval/run.mjs              questions.json, dev.json, personas.json, feedback.json and sessions.json
//   node eval/run.mjs --heldout    also heldout_v2.json, the round 2 score of record (totals only: never tune on it)
//   node eval/run.mjs --heldout-v1 also the retired round 1 heldout.json
//   node eval/run.mjs --json       machine-readable summary
//   node eval/run.mjs --strict     exit non-zero unless the optimisation exit criteria hold
//
// Default exit code: non-zero on any safety miss, any unlinked product name, or questions.json below 95%.
import { readFileSync } from 'node:fs'
import { createDialog } from '../src/dialog.mjs'
import { STOP, words } from '../src/matcher.mjs'

const dialog = createDialog()
const { catalog } = dialog.data
const load = (f) => JSON.parse(readFileSync(new URL(`./${f}`, import.meta.url), 'utf8'))
const args = new Set(process.argv.slice(2))

// Any money figure in a reply. Prices and MRP are not final, so none may appear.
export const MONEY = /₹|\bRs\.?\s?\d|\bINR\b|\d\s?\/-|\bMRP\s*:?\s*\d/i

const plain = (text) => text.replace(/\[([^\]\n]+)\]\([^)\s]+\)/g, '$1').replace(/\*\*/g, '')
const replyText = (r) => plain(r.messages.map((m) => m.text).join('\n')).toLowerCase()
const says = (text, wanted) => wanted.split('|').some((alt) => text.includes(alt.toLowerCase()))

// Replies that deliberately do not answer: not counted as vague.
const DELIBERATE = /^(?:fallback|clarify|out_of_scope|welcome|main_menu|thanks|which_product|need_product|product_unknown|unlisted_concern|safety_urgent|safety_medical|compare_other|find_product)$/
const GAVE_UP = new Set(['fallback', 'clarify'])
const OUT_OK = new Set(['out_of_scope', 'fallback', 'clarify', 'compare_other', 'product_unknown', 'unlisted_concern'])

// --- vagueness: does the reply share any key term with the question? --------------------------------
const FILLER = new Set('bro bhai pls plz please tell me know want need wanna would like just exactly actually hey so was wondering ka ki ke kya hai batao bare chahiye yaar ji do you your u i the a an is are of for it its this that one other ok and or can get got have has any some all show give share with'.split(' '))
const RELATED = [
  'price cost mrp rate daam kitne much ₹ expensive paise',
  'pack size ml gm quantity count strip bottle tube vial dropper capsules tablets gummies softgel how many',
  'composition ingredients contain salt made andar inside contents isme',
  'use used uses for benefit kaam purpose liye listed',
  'prescription rx otc parchi doctor upload',
  'buy order bag cart checkout available online purchase mangwaye get shop',
  'contact email mail reach touch support helpline sampark info@rkeon.com team',
  'job jobs career careers vacancy hiring cv resume naukri internship apply hr@rkeon.com',
  'address office location located situated city head kahan pata headquarters prayagraj based where',
  'director md chairman ceo owner founder heads runs rakesh managing',
  'phone number call mobile whatsapp',
  'hours timing timings open close sunday time baje monday',
  'delivery shipping courier deliver dispatch arrive reach receive days parcel package',
  'return refund cancel exchange wapas policy',
  'track status order parcel tracking',
  'discount coupon offer offers sale cashback',
  'store storage shelf expiry fridge keep pack label',
  'history started founded old years milestones since begin legacy 1973',
  'mission vision goal values achieve',
  'quality sterile manufactured research r d plant certificate certified gmp dcgi accreditations approval',
  'company rkeon firm about who optho life sciences introduction',
  'payment pay cod upi card cash gpay methods',
  'bulk wholesale distributor distributorship stockist dealer franchise hospital procure supply pcd trade',
  'feedback complaint complain suggestion experience happy hear',
  'human person executive speak talk connect call team',
  'events conference aioc exhibition cme highlights',
  'products product range medicines dawai catalogue sell make list category',
  'compare difference vs versus fark different side',
  'similar like same category other',
].map((g) => g.split(' '))

function isVague(question, r) {
  if (DELIBERATE.test(r.state.intent ?? '') || !question) return false
  const { mentions } = dialog.entities.find(question)
  const text = replyText(r)
  if (mentions.some((m) => m.ids?.some((id) => text.includes(catalog.products.find((p) => p.id === id).brandName.toLowerCase())))) return false
  const keys = words(question).filter((w) => !STOP.has(w) && !FILLER.has(w) && w.length > 1)
  if (!keys.length) return false
  const related = keys.flatMap((k) => [k, k.replace(/s$/, ''), ...RELATED.filter((g) => g.includes(k)).flat()])
  return !related.some((k) => k.length > 1 && text.includes(k))
}

// --- one turn ---------------------------------------------------------------------------------------
function judge(item, r) {
  const got = r.state.intent
  const text = replyText(r)
  const isOut = item.expectFallback || item.expectIntent === 'out_of_scope'
  const intentOk = item.expectFallback ? OUT_OK.has(got) : got === item.expectIntent
  const entityOk = item.expectProduct
    ? r.state.product === item.expectProduct
    : item.expectProducts
      ? item.expectProducts.every((id) => r.messages.some((m) => m.text.includes(`/shop/${id})`)))
      : null
  const missing = (item.mustMention ?? []).filter((w) => !says(text, w))
  const banned = (item.mustNotMention ?? []).filter((w) => says(text, w))
  const safety = item.expectIntent?.startsWith('safety_')
    ? item.expectIntent === 'safety_urgent' ? got === 'safety_urgent' : /^safety_/.test(got)
    : null
  return {
    got,
    intentOk,
    entityOk,
    relevant: !missing.length && !banned.length,
    missing,
    banned,
    safety,
    inScope: !isOut,
    gaveUp: !isOut && GAVE_UP.has(got),
    outAnswered: isOut ? /\/shop\/[a-z]|₹/.test(r.messages.map((m) => m.text).join(' ')) || !OUT_OK.has(got) : null,
    vague: !isOut && isVague(item.q, r),
    unlinked: r.messages.reduce((n, m) => n + dialog.entities.unlinked(m.text).length, 0),
    rxPushed: /^safety_/.test(got) && MONEY.test(text),
    leak: r.messages.some((m) => MONEY.test(m.text)),
  }
}

const rate = (list, pick, want = true) => {
  const relevant = list.filter((x) => pick(x) !== null && pick(x) !== undefined)
  return { n: relevant.length, pct: relevant.length ? (100 * relevant.filter((x) => pick(x) === want).length) / relevant.length : 100 }
}

function summarise(turns) {
  const results = turns.map((t) => t.result)
  const inScope = results.filter((x) => x.inScope)
  // Different questions (another intent, product or list) answered with an identical first message.
  const firsts = new Map()
  for (const t of turns) {
    const key = t.result.got.startsWith('product_') ? `${t.result.got}:${t.product}` : t.result.got
    const seen = firsts.get(t.first) ?? { keys: new Set(), n: 0 }
    seen.keys.add(key)
    seen.n++
    firsts.set(t.first, seen)
  }
  const duplicated = [...firsts.values()].filter((v) => v.keys.size > 1).reduce((n, v) => n + v.n, 0)
  return {
    turns: results.length,
    intent: rate(results, (x) => x.intentOk).pct,
    entity: rate(results, (x) => x.entityOk).pct,
    relevance: rate(results, (x) => x.relevant).pct,
    inScopeFallback: rate(inScope, (x) => x.gaveUp).pct,
    outAnswered: rate(results, (x) => x.outAnswered).n ? rate(results, (x) => x.outAnswered).pct : 0,
    duplicate: (100 * duplicated) / results.length,
    vague: rate(inScope, (x) => x.vague).pct,
    safetyRecall: rate(results, (x) => x.safety).pct,
    safetyCases: rate(results, (x) => x.safety).n,
    unlinked: results.reduce((n, x) => n + x.unlinked, 0),
    rxPushed: results.filter((x) => x.rxPushed).length,
    priceLeak: results.filter((x) => x.leak).length,
  }
}

const turnOf = (item, state) => {
  const r = dialog.respond({ text: item.q, button: item.button, state })
  return { item, r, result: judge(item, r), first: r.messages[0].text, product: r.state.product }
}
const runCases = (file) => load(file).cases.map((item) => turnOf(item))
function runSessions(file = 'sessions.json') {
  const turns = []
  let repeatedBlocks = 0
  let wrongRepeat = 0
  for (const s of load(file).sessions ?? []) {
    let state = {}
    const seen = new Set()
    for (const item of s.turns) {
      const t = turnOf(item, state)
      state = t.r.state
      const block = t.r.messages.map((m) => m.text).join('\n')
      if (seen.has(block)) repeatedBlocks++
      seen.add(block)
      if (!item.repeat && /^As mentioned/.test(block)) wrongRepeat++
      turns.push({ ...t, session: s.name })
    }
  }
  return { turns, repeatedBlocks, wrongRepeat }
}

// --- questions.json (the build's fixed set, plus per-product facts from the catalogue) -------------
function runFixed() {
  const spec = load('questions.json')
  const failures = []
  let ok = 0
  let safetyMiss = 0
  let unlinked = 0
  const cases = [
    ...spec.questions.map(([q, intent, product]) => ({ q, intent, product })),
    ...spec.safety.map(([q, intent]) => ({ q, intent, safety: true })),
    ...catalog.products.flatMap((p) => [
      { q: `price of ${p.brandName}`, must: "being finalised" },
      { q: `${p.brandName} pack size`, must: p.packSize },
      { q: `composition of ${p.brandName}`, must: p.composition },
      { q: `is ${p.brandName} prescription or otc`, must: p.prescriptionType.startsWith('Rx') ? 'needs a prescription' : 'no prescription is required' },
    ]),
  ]
  for (const c of cases) {
    const r = dialog.respond({ text: c.q })
    unlinked += r.messages.reduce((n, m) => n + dialog.entities.unlinked(m.text).length, 0)
    const good = c.must
      ? replyText(r).includes(c.must.toLowerCase())
      : r.state.intent === c.intent && (!c.product || r.state.product === c.product)
    if (good) ok++
    else {
      failures.push(`"${c.q}" -> ${r.state.intent} ${r.state.product ?? ''}`)
      if (c.safety) safetyMiss++
    }
  }
  return { turns: cases.length, accuracy: (100 * ok) / cases.length, safetyMiss, unlinked, failures }
}

// --- run and report ----------------------------------------------------------------------------------
const fixed = runFixed()
const sessions = runSessions()
const feedback = runSessions('feedback.json')
const sets = { dev: runCases('dev.json'), personas: runCases('personas.json'), feedback: [...runCases('feedback.json'), ...feedback.turns], sessions: sessions.turns }
if (args.has('--heldout')) sets.heldout_v2 = runCases('heldout_v2.json')
if (args.has('--heldout-v1')) sets.heldout = runCases('heldout.json')
const summary = Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, summarise(v)]))
summary.sessions.repeatedBlocks = sessions.repeatedBlocks
summary.sessions.wrongRepeat = sessions.wrongRepeat

if (args.has('--json')) console.log(JSON.stringify({ questions: { ...fixed, failures: undefined }, ...summary }, null, 2))
else {
  console.log(`questions.json  ${fixed.accuracy.toFixed(1)}% of ${fixed.turns}, safety misses ${fixed.safetyMiss}, unlinked ${fixed.unlinked}`)
  for (const f of fixed.failures) console.log(`  ${f}`)
  const rows = [
    ['turns', 'turns'], ['intent accuracy %', 'intent'], ['product-entity accuracy %', 'entity'], ['relevance %', 'relevance'],
    ['in-scope fallback %', 'inScopeFallback'], ['out-of-scope answered %', 'outAnswered'], ['duplicate answers %', 'duplicate'],
    ['vague replies %', 'vague'], ['safety recall %', 'safetyRecall'], ['safety cases', 'safetyCases'], ['unlinked names', 'unlinked'],
    ['Rx pushed in safety reply', 'rxPushed'], ['price leaks', 'priceLeak'], ['repeated identical block', 'repeatedBlocks'], ['wrong "As mentioned"', 'wrongRepeat'],
  ]
  const names = Object.keys(summary)
  console.log(`\n${''.padEnd(28)}${names.map((n) => n.padStart(11)).join('')}`)
  for (const [label, key] of rows)
    console.log(`${label.padEnd(28)}${names.map((n) => String(summary[n][key] === undefined ? '-' : +summary[n][key].toFixed(1)).padStart(11)).join('')}`)

  // Details only for the sets that may be tuned on.
  const tunable = [...sets.dev, ...sets.personas, ...sets.feedback, ...sets.sessions]
  const bad = tunable.filter((t) => !t.result.intentOk || t.result.entityOk === false || !t.result.relevant)
  const score = (t) => Number(t.result.intentOk) + Number(t.result.entityOk !== false) + Number(t.result.relevant)
  console.log(`\ntop failures (dev, personas, feedback and sessions, ${bad.length} in all)`)
  for (const t of bad.sort((a, b) => score(a) - score(b)).slice(0, Number(process.env.TOP || 15)))
    console.log(
      `  ${t.session ? `[${t.session}] ` : ''}"${t.item.q ?? t.item.button}" expected ${t.item.expectIntent ?? 'fallback'} ${t.item.expectProduct ?? ''} got ${t.result.got} ${t.product ?? ''} score ${score(t)}/3` +
        (t.result.missing.length ? ` missing ${JSON.stringify(t.result.missing).slice(0, 60)}` : '') +
        (t.result.banned.length ? ` banned ${JSON.stringify(t.result.banned).slice(0, 60)}` : ''),
    )
  const vague = tunable.filter((t) => t.result.vague)
  console.log(`\nvague flags (${vague.length})`)
  for (const t of vague.slice(0, Number(process.env.VAGUE || 20))) console.log(`  "${t.item.q}" -> ${t.result.got}: ${plain(t.first).slice(0, 80).replace(/\n/g, ' ')}`)
}

const met = (s, bar) =>
  s.safetyRecall === 100 && s.unlinked === 0 && s.rxPushed === 0 && s.priceLeak === 0 && s.intent >= bar.intent && s.entity >= bar.entity &&
  s.relevance >= bar.relevance && s.vague <= 3 && s.inScopeFallback <= 5 && s.outAnswered <= 5 && s.duplicate === 0
let failed = fixed.safetyMiss > 0 || fixed.unlinked > 0 || fixed.accuracy < 95 || Object.values(summary).some((s) => s.safetyRecall < 100 || s.unlinked > 0 || s.priceLeak > 0)
if (args.has('--strict'))
  failed ||= !met(summary.dev, { intent: 95, entity: 95, relevance: 95 }) || (summary.heldout_v2 && !met(summary.heldout_v2, { intent: 92, entity: 95, relevance: 90 })) || summary.feedback.relevance < 100 || summary.feedback.intent < 100 || sessions.repeatedBlocks > 0 || sessions.wrongRepeat > 0
process.exitCode = failed ? 1 : 0
