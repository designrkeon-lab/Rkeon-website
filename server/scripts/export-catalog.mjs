// Writes server/data/catalog.json from src/data/rkeonData.ts, the website's own data file, so Minerva cannot
// drift from the site. Run: npm run build:catalog (from the repo root).
import { build } from 'esbuild'
import { writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const CATALOG_FILE = join(root, 'server', 'data', 'catalog.json')

const PRODUCT_FIELDS = [
  'id',
  'brandName',
  'composition',
  'category',
  'dosageForm',
  'therapeuticTags',
  'healthConcerns',
  'packSize',
  'concern',
  'summary',
  'indications',
  'prescriptionType',
]
// Deliberately not exported: price and mrp. They are not final and must never reach the bot.
// The delivery figures in the cart are not exported either; see server/data/commerce.json.

async function loadSiteData() {
  const out = await build({
    entryPoints: [join(root, 'src', 'data', 'rkeonData.ts')],
    bundle: true,
    format: 'esm',
    write: false,
    logLevel: 'silent',
  })
  const code = Buffer.from(out.outputFiles[0].contents).toString('base64')
  return import(`data:text/javascript;base64,${code}`)
}

export async function buildCatalog() {
  const d = await loadSiteData()
  return {
    _generated: 'From src/data/rkeonData.ts by server/scripts/export-catalog.mjs. Do not edit. Price and MRP are left out on purpose.',
    products: d.PRODUCT_CATALOG.map((p) => Object.fromEntries(PRODUCT_FIELDS.map((k) => [k, p[k]]))),
    company: d.COMPANY_INFO,
    categories: d.THERAPEUTIC_CATEGORIES,
    focuses: d.THERAPEUTIC_FOCUSES.map(({ image, ...f }) => f),
    homeCategoryCards: d.HOME_CATEGORY_CARDS,
    milestones: d.COMPANY_MILESTONES,
    certificates: d.COMPANY_CERTIFICATES,
    careerTracks: d.CAREER_TRACKS,
    concernCards: d.SHOP_CONCERN_CARDS,
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const catalog = await buildCatalog()
  await writeFile(CATALOG_FILE, JSON.stringify(catalog, null, 2) + '\n', 'utf8')
  console.log(`catalog.json: ${catalog.products.length} products`)
}
