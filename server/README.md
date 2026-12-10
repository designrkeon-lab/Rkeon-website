# Minerva chat server

A deterministic intent-and-slot bot. No language model, no API keys, no network calls apart from SMTP.

## Run locally

In one terminal, from this folder:

```
npm install
npm start
```

In another, from the repository root: `npm run dev`, then open http://localhost:3000. Vite proxies `/api` to port 8787.

## Checks

```
npm test
npm run eval
```

## Where things live

| File | Holds |
|---|---|
| `data/intents.json` | Wording, routing words, buttons, product reply templates. No product facts. |
| `data/catalog.json` | Generated from the website, without price or MRP. Never edit it by hand. |
| `data/pricing.json` | The price switch. Off: Minerva quotes no figures. |
| `src/safety.mjs` | Medical safety patterns. They may only become stricter. |
| `src/entities.mjs` | Product names found and linked. |
| `src/dialog.mjs` | The conversation. Product link target is `PRODUCT_PATH`. |
| `../api/*.mjs` | Vercel functions. |

After changing `src/data/rkeonData.ts`, run `npm run build:catalog` from the repository root. A test fails until
you do.

## Prices and MRP

Prices are not final, so Minerva quotes none. The `price` and `mrp` fields in the website's
`src/data/rkeonData.ts` are deliberately ignored: `npm run build:catalog` leaves them out of `catalog.json`, and a
test fails if a figure appears in any reply. Price questions get an honest "prices are being finalised" reply with
the product link and the Contact option.

To show real prices once they are set on the store:

1. In `data/pricing.json`, add each product under `overrides`, keyed by its id from `catalog.json`:
   `"eyecojic": { "price": 349, "mrp": 399, "source": "store export 2027-01-15" }`.
2. Set `"showPrice": true`. Set `"showMrp": true` as well to show the MRP beside the price.
3. Restart the server and run `npm test`. A product without an override still gets the honest reply.

The leak test in `test/price-leak.test.mjs` expects no figures while the switch is off; after turning it on,
change that test to allow figures from `pricing.json` only.

## Production settings

`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `ESCALATION_TO`,
`ALLOWED_ORIGINS`, `TRUST_PROXY`. See `.env.example`. Without SMTP the Contact form says email is not available.
`vercel.json` assumes the site is deployed on Vercel.
