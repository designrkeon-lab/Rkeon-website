// Minerva -> Contact page hand-off (src/lib/contactHandoff.ts).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setContactHandoff, peekContactHandoff, clearContactHandoff, INQUIRY_TYPES } from '../../src/lib/contactHandoff.ts'
import { createDialog, loadData } from '../src/dialog.mjs'

const page = readFileSync(new URL('../../src/pages/ContactPage.tsx', import.meta.url), 'utf8')

test('every handoff category in the data maps to an option of the Contact form', () => {
  const used = Object.values(loadData().intents.intents).flatMap((i) => (i.handoff ? [i.handoff.category] : []))
  for (const c of used) assert.ok(INQUIRY_TYPES[c], c)
  for (const type of Object.values(INQUIRY_TYPES)) assert.ok(page.includes(`<option value="${type}">`), type)
})

test('a Minerva handoff prefills inquiry type and message, and is cleared once used', () => {
  const reply = createDialog().respond({ text: 'my eyes burn after using ccs plus' })
  setContactHandoff(reply.handoff)
  const got = peekContactHandoff()
  assert.equal(got.inquiryType, 'Medical & Prescribing Information')
  assert.equal(got.message, reply.handoff.reason)
  clearContactHandoff()
  assert.equal(peekContactHandoff(), null)
  setContactHandoff(null)
  assert.equal(peekContactHandoff(), null)
})

test('the Contact form sends consent and the honeypot, and shows success only on ok', () => {
  assert.match(page, /sendEscalation\(\{/)
  assert.match(page, /name="website"/)
  assert.match(page, /type="checkbox"/)
  assert.match(page, /if \(result\.ok\) \{\s*setSubmitted\(true\)/)
  assert.equal(page.match(/setSubmitted\(true\)/g).length, 1)
})
