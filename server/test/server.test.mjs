// Dialog behaviour: data consistency, the old bot's flows, product answers, state handling and escalation.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createDialog, loadData } from '../src/dialog.mjs'
import { validateEscalation, sendEscalation, emailConfigured } from '../src/escalate.mjs'
import { buildCatalog } from '../scripts/export-catalog.mjs'

const data = loadData()
const dialog = createDialog(data)
const say = (text, state) => dialog.respond({ text, state })
const press = (button, state) => dialog.respond({ button, state })
const allText = (r) => r.messages.map((m) => m.text).join(' ')
const labels = (r) => r.buttons.map((b) => b.label)
const { catalog, intents: spec } = data

test('catalog.json matches the website data (run `npm run build:catalog` if this fails)', async () => {
  const built = JSON.parse(JSON.stringify(await buildCatalog()))
  assert.deepEqual(data.catalog, built)
})

test('intents.json is consistent: replies, buttons, rules and groups resolve', () => {
  for (const [id, intent] of Object.entries(spec.intents)) {
    assert.ok(intent.replies?.length, `${id} has replies`)
    assert.ok(intent.source, `${id} has a source`)
    for (const b of intent.buttons ?? []) {
      assert.ok(spec.intents[b], `${id} button ${b} points at an intent`)
      assert.ok(spec.buttons[b], `${id} button ${b} has a label`)
    }
  }
  for (const r of spec.rules) assert.ok(spec.intents[r.intent], `rule target ${r.intent}`)
  for (const [key, g] of Object.entries(spec.groups))
    assert.notEqual(press(`concern=${key}`).messages[0].text.includes('•'), false, `${g.label} lists products`)
})

test('replies have every placeholder filled and every message carries a source', () => {
  for (const id of Object.keys(spec.intents)) {
    for (const m of press(id).messages) {
      assert.doesNotMatch(m.text, /\{[\w.]+\}|undefined|null/, `${id}: ${m.text.slice(0, 80)}`)
      assert.ok(m.source, id)
    }
  }
  for (const p of catalog.products) {
    const r = press(`ask:composition:${p.id}`)
    assert.equal(r.messages[0].source, `catalog.${p.id}.composition`)
  }
})

test('unconfirmed claims from the old site are never quoted', () => {
  const texts = Object.keys(spec.intents).map((id) => allText(press(id)))
  for (const t of texts) assert.doesNotMatch(t, /85\+|arkion|noida|optholifesciences|204154884|odrtrk/i)
})

test('welcome offers every button of the old bot, plus Find a product', () => {
  const w = say('hi')
  assert.equal(w.state.intent, 'welcome')
  assert.match(allText(w), /Minerva/)
  assert.doesNotMatch(allText(w), /Tina/)
  const wanted = [...data.tina.welcome.buttons.map((b) => b.toLowerCase()), 'find a product']
  assert.deepEqual(labels(w).map((l) => l.toLowerCase()).sort(), wanted.sort())
  for (const b of w.buttons) assert.notEqual(press(b.value, w.state).state.intent, 'fallback', b.label)
})

test('find a product: every concern lists linked products with form, pack and Rx/OTC, never a price', () => {
  const ask = press('find_product')
  assert.equal(ask.state.slot, 'concern')
  for (const b of ask.buttons.filter((x) => x.value.startsWith('concern='))) {
    const r = press(b.value, ask.state)
    assert.equal(r.state.intent, 'browse', b.label)
    const lines = r.messages[0].text.split('\n').filter((l) => l.startsWith('• '))
    assert.ok(lines.length > 0, b.label)
    for (const line of lines) assert.match(line, /^• \[.+\]\(\/shop\/[a-z0-9-]+\) · .+ · .+ · (Rx|OTC)$/, line)
  }
  const bad = say('purple', ask.state)
  assert.equal(bad.state.slot, 'concern', 'stays in the flow')
  assert.equal(say('glaucoma', bad.state).state.intent, 'browse')
})

test('buttons clicked out of order never break the conversation', () => {
  const values = ['concern=glaucoma', 'ask:price:eyecojic', 'find_product', 'product:ccs-gel', 'main_menu', 'contact', 'ask:similar:floaterz']
  let state = {}
  for (const v of [...values, ...[...values].reverse()]) {
    const r = press(v, state)
    assert.ok(r.messages.length, v)
    assert.notEqual(r.state.intent, 'fallback', v)
    state = r.state
  }
})

test('each product answers pack, composition and Rx/OTC from the catalogue; price gets the honest reply', () => {
  for (const p of catalog.products) {
    const name = p.brandName
    const price = say(`price of ${name}`)
    assert.match(allText(price), /being finalised/, `${name} price`)
    assert.ok(allText(price).includes(`](/shop/${p.id})`), `${name} price links the product page`)
    assert.ok(price.buttons.some((b) => b.value === 'contact'), `${name} price offers Contact`)
    assert.ok(allText(say(`${name} pack size`)).includes(p.packSize), `${name} pack`)
    assert.ok(dialog.entities.linkNames(p.composition, (id) => `/shop/${id}`) && allText(say(`composition of ${name}`)).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').includes(p.composition), `${name} composition`)
    const rx = allText(say(`is ${name} prescription or otc`))
    assert.match(rx, p.prescriptionType.startsWith('Rx') ? /needs a prescription/ : /no prescription is required/, `${name} rx`)
  }
})

test('sibling names ask which one, with buttons', () => {
  for (const [q, count] of [['mightymox', 4], ['mighty mox', 4], ['ccs', 3], ['olways', 2]]) {
    const r = say(q)
    assert.equal(r.state.intent, 'which_product', q)
    assert.equal(r.buttons.length, count, q)
    assert.equal(press(r.buttons[0].value, r.state).state.product !== undefined, true)
  }
  const priced = say('mightymox price')
  assert.match(allText(press(priced.buttons[1].value, priced.state)), /being finalised/, 'the question carries over')
})

test('follow-ups keep the product; a repeat is shorter', () => {
  const a = say('tell me about eyecojic')
  assert.equal(a.state.product, 'eyecojic')
  const b = say('what is its price', a.state)
  assert.match(allText(b), /being finalised/)
  const c = say('what is its price', b.state)
  assert.match(allText(c), /^As mentioned/)
})

test('different products, aspects and topics never share a first message', () => {
  const seen = new Map()
  const record = (label, r) => {
    const first = r.messages[0].text
    assert.equal(seen.get(first), undefined, `${label} repeats ${seen.get(first)}: ${first.slice(0, 80)}`)
    seen.set(first, label)
  }
  for (const id of Object.keys(spec.intents)) record(id, press(id))
  for (const p of catalog.products)
    for (const a of ['overview', 'use', 'composition', 'price', 'pack', 'form', 'rx', 'buy', 'similar', 'maker']) record(`${p.id} ${a}`, press(`ask:${a}:${p.id}`))
  for (const g of Object.keys(spec.groups)) record(g, press(`concern=${g}`))
})

test('pronouns and ellipsis follow the product and question in focus', () => {
  const price = say('ccs ultra price')
  assert.match(allText(say('and ccs gel?', price.state)), /being finalised[\s\S]*CCS \/ CCS Gel|CCS \/ CCS Gel[\s\S]*being finalised/)
  assert.match(allText(say('what about the pack size', price.state)), /10 ml Sterile Vial/)
  const rx = say('is that drop prescription', say('gludrop price').state)
  assert.equal(rx.state.intent, 'product_rx')
  const list = press('concern=glaucoma', price.state)
  const which = say('price?', list.state)
  assert.equal(which.state.intent, 'which_product', 'after a list, ask which of them')
  assert.equal(which.buttons.length, 2)
  assert.match(allText(say('who makes brimonid')), /product range of R'Keon/)
})

test('compare uses catalogue facts and never says which is better', () => {
  const r = say('ccs ultra vs ccs plus, which is better')
  assert.match(r.state.intent, /product_compare|safety_medical/)
  const c = say('compare ccs ultra and ccs plus')
  assert.match(allText(c), /cannot say which one is better/)
  assert.match(allText(c), /10 ml Sterile Vial/)
  assert.doesNotMatch(allText(c), /₹|MRP/)
})

test('products only on the old site get an honest reply and a handoff', () => {
  assert.ok(dialog.entities.missing.length > 20)
  for (const name of dialog.entities.missing) {
    const r = say(`do you have ${name}`)
    assert.match(allText(r), /do not have|cannot|eye doctor/i, name)
    assert.ok(r.handoff || r.buttons.length, name)
  }
})

test('state from the client is sanitised', () => {
  const r = dialog.respond({ text: 'purple', state: { intent: 'x', slot: 'evil', product: '../etc', recent: [{}, 'a'.repeat(999)] } })
  assert.equal(r.state.product, undefined)
  assert.equal(r.state.slot, undefined)
  assert.deepEqual(dialog.respond({ button: 'ask:price:nope' }).state.intent, 'fallback')
  assert.deepEqual(dialog.respond({ button: '__proto__' }).state.intent, 'fallback')
})

test('replies carry no emoji or HTML anchors', () => {
  for (const t of Object.values(spec.intents).flatMap((i) => i.replies)) assert.doesNotMatch(t, /<a |\p{Extended_Pictographic}/u, t)
})

test('validateEscalation rejects bad input and cleans good input', () => {
  assert.equal(validateEscalation({}).ok, false)
  assert.ok(validateEscalation({ name: 'A', email: 'nope', message: 'hello there' }).errors.email)
  assert.ok(validateEscalation({ name: 'A', email: 'a@b.co', message: 'hello there' }).errors.consent)
  const ok = validateEscalation({ name: 'Priya\r\nBcc: x@y.com', email: 'p@example.com', message: 'My eyes burn', consent: true })
  assert.equal(ok.ok, true)
  assert.ok(!/[\r\n]/.test(ok.value.name))
})

test('sendEscalation sets reply-to to the customer, and says when SMTP is missing', async () => {
  const sent = []
  const env = { SMTP_HOST: 'h', SMTP_USER: 'u', SMTP_PASS: 'p', SMTP_FROM: 'bot@site.com', ESCALATION_TO: 'team@site.com' }
  assert.equal(emailConfigured(env), true)
  const v = validateEscalation({ name: 'Priya', email: 'priya@example.com', message: 'Please call me', category: 'Pharmacovigilance / Quality Feedback', consent: true }).value
  assert.equal(v.category, 'Pharmacovigilance / Quality Feedback')
  assert.equal((await sendEscalation(v, { env, transport: { sendMail: async (m) => sent.push(m) } })).emailed, true)
  assert.equal(sent[0].replyTo.address, 'priya@example.com')
  assert.equal(sent[0].subject, "[R'Keon] Pharmacovigilance / Quality Feedback from Priya")
  const none = await sendEscalation(v, { env: {}, transport: { sendMail: async () => assert.fail('must not send') } })
  assert.equal(none.emailed, false)
})

test('"what are all the products" lists every product, grouped, linked and counted from the catalogue', () => {
  for (const q of ['what are all the products u have', 'show everything', 'full catalogue', 'how many products do you have', 'saare products dikhao']) {
    const r = say(q)
    assert.equal(r.state.intent, 'products', q)
    const text = allText(r)
    assert.match(text, new RegExp(`${catalog.products.length} products`), q)
    assert.match(text, /\(\/products\)/, q)
    const shown = catalog.products.filter((p) => text.includes(`(/shop/${p.id})`))
    const rest = r.buttons.filter((b) => b.value.startsWith('category='))
    const reachable = new Set(shown.map((p) => p.id))
    for (const b of rest) for (const p of catalog.products) if (allText(press(b.value, r.state)).includes(`(/shop/${p.id})`)) reachable.add(p.id)
    assert.equal(reachable.size, catalog.products.length, `${q}: every product is listed or one tap away`)
    assert.doesNotMatch(text, /85\+/)
  }
  assert.equal(say('which are otc products').state.intent, 'browse')
  assert.equal(say('list of rx products').state.intent, 'browse')
})

test('buying facts come only from commerce.json; a missing fact gets the honest reply', () => {
  const commerce = data.commerce.fields
  for (const [k, v] of Object.entries(commerce)) if (v) assert.match(v.source, /^src\/[\w/.-]+:\d/, `${k} cites a file and line`)
  const rx = press('product:mightymox-dx')
  const d = say('how many days does it take for delivery of a product', rx.state)
  assert.equal(d.state.intent, 'delivery_time')
  assert.match(allText(d), /cannot promise a delivery time/)
  assert.match(allText(d), /PIN code/)
  assert.match(allText(d), /prescription/)
  assert.ok(d.buttons.some((b) => b.value === 'contact'))
  // Once the store states a time, the same question uses it.
  const stated = createDialog({ ...loadData(), commerce: { fields: { ...commerce, delivery_time: { text: 'Orders arrive in 3 to 5 working days.', source: 'test' } } } })
  assert.match(stated.respond({ text: 'how many days does delivery take' }).messages[0].text, /3 to 5 working days/)
})
