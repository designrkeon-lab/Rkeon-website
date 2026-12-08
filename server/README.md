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
| `data/catalog.json` | Generated from the website. Never edit it by hand. |
| `src/safety.mjs` | Medical safety patterns. They may only become stricter. |
| `src/entities.mjs` | Product names found and linked. |
| `src/dialog.mjs` | The conversation. Product link target is `PRODUCT_PATH`. |
| `../api/*.mjs` | Vercel functions. |

After changing `src/data/rkeonData.ts` or the delivery figures in `CartDrawer.tsx`, run `npm run build:catalog`
from the repository root. A test fails until you do.

## Production settings

`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `ESCALATION_TO`,
`ALLOWED_ORIGINS`, `TRUST_PROXY`. See `.env.example`. Without SMTP the Contact form says email is not available.
`vercel.json` assumes the site is deployed on Vercel.
