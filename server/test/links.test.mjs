// Links in replies: every product name is linked, and every internal link is a real route and a real product.
// Routes are read from src/App.tsx, products from data/catalog.json.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createDialog, loadData } from '../src/dialog.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const data = loadData()
const dialog = createDialog(data)
const { catalog, intents: spec } = data

const MARKUP = /\[([^\]\n]+)\]\(([^)\s]+)\)/g
const app = readFileSync(join(root, 'src', 'App.tsx'), 'utf8')
const routes = [...app.match(/const PATH_TO_ROUTE[\s\S]*?\n};/)[0].matchAll(/'(\/[^']*)':/g)].map((m) => m[1])
const ids = new Set(catalog.products.map((p) => p.id))

// Every reply the engine can build: each topic, each group, each product aspect, comparisons and safety notes.
function everyReply() {
  const out = []
  const add = (label, r) => out.push(...r.messages.map((m) => ({ label, text: m.text })))
  for (const id of Object.keys(spec.intents)) add(id, dialog.respond({ button: id }))
  for (const g of Object.keys(spec.groups)) add(g, dialog.respond({ button: `concern=${g}` }))
  for (const p of catalog.products) {
    for (const a of ['overview', 'use', 'composition', 'price', 'pack', 'form', 'rx', 'buy', 'similar']) {
      const first = dialog.respond({ button: `ask:${a}:${p.id}` })
      add(`${p.id} ${a}`, first)
      add(`${p.id} ${a} again`, dialog.respond({ button: `ask:${a}:${p.id}`, state: first.state }))
    }
    add(`${p.id} medical`, dialog.respond({ text: `side effects of ${p.brandName}` }))
    add(`${p.id} compare`, dialog.respond({ text: `compare ${p.brandName} and eyecojic` }))
  }
  add('family', dialog.respond({ text: 'mightymox' }))
  return out
}
const replies = everyReply()

test('App.tsx routes were found, and product deep links are handled', () => {
  for (const r of ['/shop', '/contact', '/about', '/minerva', '/products', '/quality']) assert.ok(routes.includes(r), r)
  assert.match(app, /shop\\\/\(\[a-z0-9-\]\+\)/)
})

test('no reply names a product without linking it', () => {
  for (const { label, text } of replies) assert.deepEqual(dialog.entities.unlinked(text), [], `${label}: ${text.slice(0, 120)}`)
})

test('every product name written into a template is linked to that product', () => {
  for (const p of catalog.products) {
    const text = dialog.entities.linkNames(`About ${p.brandName}.`, (id) => `/shop/${id}`)
    assert.ok(text.includes(`](/shop/${p.id})`), `${p.brandName}: ${text}`)
    assert.equal(dialog.entities.linkNames(text, (id) => `/shop/${id}`), text, 'never inside a link')
  }
})

test('every link has a readable label and a real internal target', () => {
  let count = 0
  for (const { label, text } of replies) {
    for (const [, name, target] of text.matchAll(MARKUP)) {
      count++
      assert.doesNotMatch(name, /^\/|https?:|www\./i, `${label}: "${name}"`)
      assert.match(target, /^\/(?!\/)/, `${label}: ${target}`)
      const [path, query] = target.split('?')
      const product = path.match(/^\/shop\/([a-z0-9-]+)$/)?.[1]
      if (product) assert.ok(ids.has(product), `${label}: unknown product ${product}`)
      else assert.ok(routes.includes(path), `${label}: ${target} is not a route`)
      if (query) assert.ok(catalog.categories.includes(new URLSearchParams(query).get('category')), `${label}: ${query}`)
    }
    assert.doesNotMatch(text.replace(MARKUP, ' '), /\]\(|\]\s+\(/, `${label}: malformed link`)
  }
  assert.ok(count > 500)
})

test('button labels carry no link markup', () => {
  for (const id of Object.keys(spec.intents))
    for (const b of dialog.respond({ button: id }).buttons) assert.doesNotMatch(b.label, /\]\(/)
  for (const b of dialog.respond({ text: 'mightymox' }).buttons) assert.doesNotMatch(b.label, /\]\(/)
})

test('bullet lines are well formed', () => {
  for (const { label, text } of replies)
    for (const line of text.split('\n')) {
      assert.ok(!line.startsWith('- '), label)
      if (line.startsWith('•')) assert.match(line, /^• \S/, label)
    }
})
