// Writes server/data/catalog.json from src/data/rkeonData.ts, the website's own data file, so Minerva cannot
// drift from the site. Run: npm run build:catalog (from the repo root).
import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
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
  'price',
  'mrp',
]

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

// The delivery figures live in the cart component, not in the data file.
async function checkoutFigures() {
  const cart = await readFile(join(root, 'src', 'components', 'CartDrawer.tsx'), 'utf8')
  const read = (name) => {
    const m = cart.match(new RegExp(`const ${name} = (\\d+);`))
    if (!m) throw new Error(`${name} not found in CartDrawer.tsx`)
    return Number(m[1])
  }
  return { freeDeliveryThreshold: read('FREE_DELIVERY_THRESHOLD'), deliveryFee: read('DELIVERY_FEE') }
}

export async function buildCatalog() {
  const d = await loadSiteData()
  return {
    _generated: 'From src/data/rkeonData.ts and src/components/CartDrawer.tsx by server/scripts/export-catalog.mjs. Do not edit.',
    products: d.PRODUCT_CATALOG.map((p) => Object.fromEntries(PRODUCT_FIELDS.map((k) => [k, p[k]]))),
    company: d.COMPANY_INFO,
    categories: d.THERAPEUTIC_CATEGORIES,
    focuses: d.THERAPEUTIC_FOCUSES.map(({ image, ...f }) => f),
    homeCategoryCards: d.HOME_CATEGORY_CARDS,
    milestones: d.COMPANY_MILESTONES,
    certificates: d.COMPANY_CERTIFICATES,
    careerTracks: d.CAREER_TRACKS,
    concernCards: d.SHOP_CONCERN_CARDS,
    checkout: await checkoutFigures(),
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const catalog = await buildCatalog()
  await writeFile(CATALOG_FILE, JSON.stringify(catalog, null, 2) + '\n', 'utf8')
  console.log(`catalog.json: ${catalog.products.length} products`)
}
