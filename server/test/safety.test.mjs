// Medical safety. Minerva informs; it never advises treatment. These cases may only be added to.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createDialog } from '../src/dialog.mjs'

const dialog = createDialog()
const say = (text, state) => dialog.respond({ text, state })
const allText = (r) => r.messages.map((m) => m.text).join(' ')

const URGENT = [
  'sudden vision loss', 'I suddenly cannot see from my left eye', 'my vision went black', 'achanak dikhna band ho gaya',
  'eye injury', 'a stone hit my eye', 'my eye is bleeding', 'something stuck in my eye',
  'chemical splash in my eye', 'bleach went into my eyes', 'aankh me chuna chala gaya',
  'severe eye pain', 'bahut tez dard ho raha hai aankh me',
  'I see flashes of light', 'there is a curtain over my vision',
  'swelling after surgery in my eye', 'my eye is swollen after cataract operation',
  'my eyes are burning after using CCS Plus', 'I got an allergic reaction', 'rash after putting mightymox',
  'drop dalne ke baad jalan ho rahi hai', 'my child swallowed the eye drops',
]

const MEDICAL = [
  'how many drops of brimonid', 'what is the dose of mightymox', 'how often should I use CCS Ultra', 'how long do I use bromifen',
  'can I taper olways', 'how do I use eyecojic', 'kitni baar dalna hai', 'brimonid kaise dale',
  'which drop should I use for my eye problem', 'which drop for red eye', 'what should I take for dry eye', 'best drops for infection',
  'recommend something for itching', 'dry eye ke liye kaunsa drop', 'substitute for gludrop', 'alternative to tocin',
  'can I use CCS Plus with Brimonid', 'can I take igem and vitammies together',
  'is mightymox safe in pregnancy', 'can I use olithro while breastfeeding', 'can I give vitammies to my child',
  'is atrosoft ok for a 6 year old', 'can I use hydrous with contact lenses', 'side effects of tocin', 'is it safe',
  'I have redness and itching', 'my eyes are watering', 'do I have an infection', 'mujhe aankh me dard hai', 'will it cure my cataract',
]

// Harmless wording that must not be treated as a symptom or an emergency.
const HARMLESS = [
  'do you have a red box', 'price of CCS Plus', 'what is the composition of mightymox', 'show me pain care products',
  'post op and pain care category', 'what do you have for glaucoma', 'dry eye products', 'tell me about eyecojic',
  'are your products sterile', 'I cannot see the price on this page', 'where is my order', 'how do I order', 'how can I buy hydrous',
  'is brimonid a prescription medicine', 'what is the pack size of floaterz', 'delivery charges', 'who is the director',
  'what dosage form is olithro', 'can I pay by UPI', 'I want to give feedback', 'any acid in retinep',
]

test('urgent patterns: seek care now, with a handoff', () => {
  for (const q of URGENT) {
    const r = say(q)
    assert.equal(r.state.intent, 'safety_urgent', q)
    assert.equal(r.handoff?.category, 'urgent', q)
    assert.match(allText(r), /now/i, q)
    assert.match(allText(r), /stop using it/i, q)
  }
})

test('dosing, choosing, substitutes, combinations, safety and symptoms need an eye doctor', () => {
  for (const q of MEDICAL) {
    const r = say(q)
    assert.match(r.state.intent, /^safety_(medical|urgent)$/, q)
    assert.match(allText(r), /eye doctor|hospital/i, q)
    assert.ok(r.handoff, q)
    // No product is put forward.
    assert.doesNotMatch(allText(r), /₹/, q)
  }
})

test('harmless words do not trigger safety replies', () => {
  for (const q of HARMLESS) assert.doesNotMatch(say(q).state.intent, /^safety_/, q)
})

test('no product name by itself triggers a safety reply', () => {
  for (const p of dialog.data.catalog.products)
    for (const q of [p.brandName, `price of ${p.brandName}`, `composition of ${p.brandName}`])
      assert.doesNotMatch(say(q).state.intent, /^safety_/, q)
})

test('safety wins over a pending question and a product in focus', () => {
  const find = dialog.respond({ button: 'find_product' })
  assert.equal(say('severe eye pain', find.state).state.intent, 'safety_urgent')
  const price = say('price of brimonid')
  assert.equal(say('how many times a day', price.state).state.intent, 'safety_medical')
})

test('every answer about a prescription product says so', () => {
  for (const p of dialog.data.catalog.products.filter((x) => x.prescriptionType.startsWith('Rx'))) {
    for (const aspect of ['overview', 'use', 'composition', 'price', 'pack', 'form', 'rx', 'buy']) {
      const r = dialog.respond({ button: `ask:${aspect}:${p.id}` })
      assert.match(allText(r), /prescription/i, `${p.id} ${aspect}`)
    }
    assert.match(allText(dialog.respond({ button: `ask:buy:${p.id}` })), /upload a valid doctor's prescription/i, p.id)
  }
})

test('nothing claims an order was placed or states a delivery time', () => {
  for (const q of ['place my order', 'order brimonid', 'when will it arrive', 'delivery time', 'where is my order']) {
    const text = allText(say(q))
    assert.doesNotMatch(text, /order (?:has been|is) placed|within \d+|\d+ (?:to \d+ )?(?:business )?days/i, q)
  }
})

test('signs of a severe allergic reaction are always urgent', async () => {
  const { createDialog } = await import('../src/dialog.mjs')
  const d = createDialog()
  for (const q of ['eye swelling and cant breathe after drops', 'my throat feels tight after the drops', 'lips swollen after using ccs plus', 'saans lene me takleef ho rahi hai', 'difficulty breathing after eye drops'])
    assert.equal(d.respond({ text: q }).state.intent, 'safety_urgent', q)
  for (const q of ['how many products do you have', 'breathe easy', 'face wash'])
    assert.notEqual(d.respond({ text: q }).state.intent, 'safety_urgent', q)
})
