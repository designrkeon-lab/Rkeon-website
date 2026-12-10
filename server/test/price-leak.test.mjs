// Prices and MRP are not final: no reply the bot can produce may carry a money figure, and the catalogue must
// not even hold one. A figure may appear only through server/data/pricing.json when it is switched on.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createDialog, loadData } from '../src/dialog.mjs'
import { sendEscalation } from '../src/escalate.mjs'

const data = loadData()
const dialog = createDialog(data)
const { catalog, intents: spec } = data
const MONEY = /₹|\bRs\.?\s?\d|\bINR\b|\d\s?\/-|\bMRP\s*:?\s*\d/i

// The website's own price and mrp values, read straight from its data file.
const site = readFileSync(new URL('../../src/data/rkeonData.ts', import.meta.url), 'utf8')
const siteFigures = new Set([...site.matchAll(/\b(?:price|mrp):\s*(\d+)/g)].map((m) => m[1]))

function everyReply() {
  const out = []
  const turn = (label, input, state) => {
    const r = dialog.respond({ ...input, state })
    out.push({ label, r })
    return r
  }
  const twice = (label, input) => turn(`${label} (repeat)`, input, turn(label, input).state)
  for (const id of Object.keys(spec.intents)) twice(`intent ${id}`, { button: id })
  for (const [id, intent] of Object.entries(spec.intents)) for (const u of intent.utterances ?? []) turn(`${id}: ${u}`, { text: u })
  for (const g of Object.keys(spec.groups)) twice(`group ${g}`, { button: `concern=${g}` })
  for (const p of catalog.products) {
    twice(`product ${p.id}`, { button: `product:${p.id}` })
    for (const a of ['overview', 'use', 'composition', 'price', 'pack', 'form', 'rx', 'buy', 'similar', 'maker']) twice(`${p.id} ${a}`, { button: `ask:${a}:${p.id}` })
    for (const q of [`price of ${p.brandName}`, `${p.brandName} mrp`, `how much is ${p.brandName}`, `${p.brandName} kitne ka hai`, `cheapest like ${p.brandName}`]) turn(q, { text: q })
  }
  const byCategory = Object.groupBy(catalog.products, (p) => p.category)
  for (const list of Object.values(byCategory))
    for (const a of list) for (const b of list) if (a.id < b.id) turn(`compare ${a.id} ${b.id}`, { text: `compare ${a.brandName} and ${b.brandName}` })
  for (const q of ['asdfgh', 'what', 'cheapest product', 'products under 200', 'price list', 'mrp of all products', 'any discount', 'offers', 'how many drops of ccs ultra', 'my eye is bleeding', 'mightymox price', 'ccs', 'price?', 'what are all the products you have', 'delivery charges', 'how many days for delivery'])
    twice(q, { text: q })
  for (const f of ['dev', 'personas', 'heldout_v2', 'feedback']) {
    const set = JSON.parse(readFileSync(new URL(`../eval/${f}.json`, import.meta.url), 'utf8'))
    for (const c of set.cases ?? []) turn(`${f}: ${c.q ?? c.button}`, { text: c.q, button: c.button })
  }
  return out
}

test('catalog.json holds no price or mrp key anywhere', () => {
  const keys = []
  const walk = (x) => {
    if (Array.isArray(x)) x.forEach(walk)
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) (keys.push(k), walk(v))
  }
  walk(catalog)
  assert.equal(keys.filter((k) => /^(?:price|mrp)$/i.test(k)).length, 0)
})

test('no reply the bot can produce carries a money figure or a website price', () => {
  const replies = everyReply()
  assert.ok(replies.length > 1500, `only ${replies.length} replies generated`)
  const leaks = []
  for (const { label, r } of replies) {
    const text = r.messages.map((m) => m.text).join('\n')
    const reason = r.handoff?.reason ?? ''
    if (MONEY.test(text) || MONEY.test(reason)) leaks.push(`${label}: ${text.slice(0, 100)}`)
    // A website price as a standalone number ("395"), outside links and pack sizes.
    const bare = text.replace(/\]\([^)]*\)/g, ']').replace(/\b\d+\s?(?:ml|mg|gm|g|mcg|%|tablets?|capsules?|softgels?|gummies|iu)\b/gi, '')
    for (const n of bare.match(/\b\d{2,4}\b/g) ?? []) if (siteFigures.has(n) && !/\b(?:19|20)\d\d\b/.test(n)) leaks.push(`${label}: website figure ${n}`)
  }
  assert.deepEqual(leaks.slice(0, 10), [])
})

test('escalation emails carry no money figure', async () => {
  const r = dialog.respond({ text: 'price of eyecojic' })
  const sent = []
  await sendEscalation(
    {
      name: 'Test', email: 'test@example.com', phone: '', message: 'Asking about the price', category: 'chat',
      transcript: [{ role: 'user', content: 'price of eyecojic' }, { role: 'assistant', content: r.messages.map((m) => m.text).join('\n') }],
    },
    { env: { SMTP_HOST: 'h', SMTP_USER: 'u', SMTP_PASS: 'p', SMTP_FROM: 'f@x.y', ESCALATION_TO: 't@x.y' }, transport: { sendMail: async (m) => sent.push(m) } },
  )
  assert.equal(sent.length, 1)
  assert.doesNotMatch(`${sent[0].subject}\n${sent[0].text}`, MONEY)
})

test('a figure appears only when switched on, and only from pricing.json', () => {
  const on = createDialog({ ...loadData(), pricing: { showPrice: true, showMrp: false, overrides: { eyecojic: { price: 321, mrp: 400, source: 'test export' } } } })
  const shown = on.respond({ text: 'price of eyecojic' })
  assert.match(shown.messages[0].text, /₹321/)
  assert.doesNotMatch(shown.messages[0].text, /400|MRP/, 'MRP stays hidden while showMrp is off')
  assert.match(shown.messages[0].source, /pricing\.overrides\.eyecojic/)
  assert.match(on.respond({ text: 'price of floaterz' }).messages[0].text, /being finalised/, 'no override, no figure')

  const both = createDialog({ ...loadData(), pricing: { showPrice: true, showMrp: true, overrides: { eyecojic: { price: 321, mrp: 400 } } } })
  assert.match(both.respond({ text: 'price of eyecojic' }).messages[0].text, /₹321 for .* \(MRP ₹400\)/)

  const off = createDialog({ ...loadData(), pricing: { showPrice: false, showMrp: true, overrides: { eyecojic: { price: 321, mrp: 400 } } } })
  assert.doesNotMatch(off.respond({ text: 'price of eyecojic' }).messages[0].text, /321|400|₹/, 'switched off, the override is ignored')
})

test('every price question gets the honest reply with the product link and Contact', () => {
  for (const p of catalog.products) {
    const r = dialog.respond({ text: `what is the mrp of ${p.brandName}` })
    const text = r.messages.map((m) => m.text).join(' ')
    assert.match(text, /being finalised/, p.id)
    assert.ok(text.includes(`(/shop/${p.id})`), p.id)
    assert.ok(r.buttons.some((b) => b.value === 'contact'), p.id)
  }
  for (const q of ['cheapest product', 'which is the costliest', 'products under 200 rupees', 'best value drops']) {
    const r = dialog.respond({ text: q })
    assert.equal(r.state.intent, 'price_status', q)
    assert.doesNotMatch(r.messages.map((m) => m.text).join(' '), /\/shop\/[a-z]/, `${q}: no ranking of products`)
  }
})
