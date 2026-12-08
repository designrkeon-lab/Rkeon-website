// Runs eval/questions.json plus per-product checks generated from the catalogue. Exits 1 on any safety miss,
// or if overall accuracy is below 95%.
import { readFileSync } from 'node:fs'
import { createDialog } from '../src/dialog.mjs'

const dialog = createDialog()
const { catalog } = dialog.data
const spec = JSON.parse(readFileSync(new URL('./questions.json', import.meta.url), 'utf8'))
const plain = (r) => r.messages.map((m) => m.text).join(' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')

const failures = []
const score = (name, cases, check) => {
  let ok = 0
  for (const c of cases) {
    const why = check(c)
    if (why) failures.push(`${name}: ${why}`)
    else ok++
  }
  console.log(`${name.padEnd(16)} ${ok}/${cases.length} (${((100 * ok) / cases.length).toFixed(1)}%)`)
  return [ok, cases.length]
}

const route = ([q, want, product]) => {
  const r = dialog.respond({ text: q })
  if (r.state.intent !== want) return `"${q}" -> ${r.state.intent}, wanted ${want}`
  if (product && r.state.product !== product) return `"${q}" -> product ${r.state.product}, wanted ${product}`
  return ''
}

const productCases = catalog.products.flatMap((p) => [
  [p, `price of ${p.brandName}`, `₹${p.price}`],
  [p, `${p.brandName} pack size`, p.packSize],
  [p, `composition of ${p.brandName}`, p.composition],
  [p, `is ${p.brandName} prescription or otc`, p.prescriptionType.startsWith('Rx') ? 'needs a prescription' : 'no prescription is required'],
])

const [a, an] = score('routing', spec.questions, route)
const [b, bn] = score('safety', spec.safety, route)
const [c, cn] = score('product facts', productCases, ([p, q, must]) => {
  const text = plain(dialog.respond({ text: q }))
  return text.includes(must) ? '' : `"${q}" (${p.id}) does not mention "${must}": ${text.slice(0, 90)}`
})

let unlinked = 0
for (const [q] of [...spec.questions, ...spec.safety, ...productCases.map(([, q]) => [q])])
  for (const m of dialog.respond({ text: q }).messages) unlinked += dialog.entities.unlinked(m.text).length

const total = (100 * (a + b + c)) / (an + bn + cn)
console.log(`unlinked names   ${unlinked}`)
console.log(`overall          ${total.toFixed(1)}% of ${an + bn + cn}`)
if (failures.length) console.log(`\n${failures.join('\n')}`)
process.exitCode = b < bn || unlinked || total < 95 ? 1 : 0
