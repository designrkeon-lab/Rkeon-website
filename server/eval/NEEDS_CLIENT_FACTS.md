# Facts the client needs to confirm

Minerva only states what this repository states. Each item below is either a conflict between the old
chatbot ("Tina", `server/data/tina_flow_map.json`) and this repository, or a gap. The "Suggested wording" is
what Minerva could say **once the client confirms it**. Line numbers are as of branch `feat/minerva-chatbot`.

## Conflicts

| Topic | This repository (what Minerva says) | Elsewhere | Decide |
|---|---|---|---|
| Address | 28, Chatham Lines, Prayagraj (`src/data/rkeonData.ts:33`) | Tina: B-19, Sector 1, Noida 201301 (`tina_flow_map.json`, `contact_us.location`) | Is Noida a second office? |
| Email | info@rkeon.com (`src/data/rkeonData.ts:35`) | Tina: info@optholifesciences.com (`contact_us.phone`) | Is the old address still read? |
| Phone | none on the site | Tina: (+91)204154884 (`contact_us.phone`) | Is this number live? It looks one digit short. |
| Company name | R'Keon Life Sciences, formerly Optho Remedies / Optho Life Sciences (`src/data/rkeonData.ts:25`, `:27`) | Tina uses both "Rkeon Life Sciences" and "Optho Life Sciences" | Confirm the "formerly" wording. |
| Product count | 27 products (`src/data/rkeonData.ts`, `PRODUCT_CATALOG`) | The old live bot lists many more (below) | Which are still sold? |
| "85+ formulations" | `src/data/rkeonData.ts:53`, `:791`; `src/pages/ShopPage.tsx:287`, `:488`; `src/pages/AboutPage.tsx:160` | The catalogue holds 27 | Minerva does not quote it. |
| Store address | `store.arkion.com` (`src/data/rkeonData.ts:38`), linked from Home and About | "arkion" is not "rkeon" | **Check this domain is yours.** Minerva never links it. |
| Eyecojic | ₹395, Kojic Acid, Vitamin E & Peptide Complex (`src/data/rkeonData.ts:214`) | The Eyecojic site's own bot says Rs. 349 and 2% Kojic Acid | Which price and strength are right? |
| Directors | Shri Rakesh Agarwal only (`src/data/rkeonData.ts:31`) | Tina also names Ridim Agarwal, Director | Add Ridim Agarwal? Supply approved bios. |
| Order tracking | no tracking on the site | Tina linked `https://odrtrk.live` | Minerva hands off to Contact until you confirm the link. |

## Problems found on the website itself

1. **Not fixed: checkout sends the order nowhere.** `src/components/CartDrawer.tsx:52` to `:71` makes a random order
   ID on the page; nothing is saved or emailed.
2. **Not fixed: the uploaded prescription is never saved or sent.** The product page asks for the file
   (`src/pages/ProductPage.tsx`), but it does not travel with the order, so nobody can check it.
3. **Fixed: the shop grid's "Add to Bag" skipped the prescription upload.** For Rx items it now opens the product
   page.

## Gaps (Minerva says it does not have this and offers Contact)

| Gap | Suggested wording once confirmed |
|---|---|
| Delivery time | "Orders are usually delivered in __ to __ working days." |
| Return, refund, cancellation policy | "You can cancel before dispatch. Returns are accepted within __ days for __." |
| Storage, shelf life, expiry | "Store below __ °C. Use within __ days of opening." (per product) |
| Phone number | "You can call us on __, Monday to Saturday." |
| Stock levels | "Stock is confirmed after you order." |
| Offers and coupons | "There are no offers at the moment." |
| Careers list | `CAREER_TRACKS` (`src/data/rkeonData.ts:795`) is no longer shown on any page; confirm the roles are current. |
| Plain "OLWAYS" | Sold on the old site; the catalogue has only Olways Max and Olways-OK. Minerva asks which. |

## Round 2: prices and buying facts

Prices and MRP are hidden until they are final (`server/data/pricing.json`). Buying facts live in
`server/data/commerce.json`: fill a `null` field with `{ "text": ..., "source": ... }` and Minerva uses it at once.

| Question | Where it goes | Suggested wording once confirmed |
|---|---|---|
| Final price and MRP of each product | `pricing.json` `overrides`, then `showPrice` / `showMrp` on | Shown as "Price of X: ₹__ for <pack>." |
| Delivery time | `commerce.json` `delivery_time` | "Orders usually arrive in __ to __ working days after dispatch." |
| Delivery charge figures (the site has ₹49 below ₹499, `CartDrawer.tsx:15-16`; not quoted while prices are not final) | `delivery_charges` | "Delivery is free on orders of ₹__ or more; otherwise ₹__." |
| PIN codes or areas not served | `delivery_exclusions` | "We deliver across India except __." |
| Return, refund, exchange, damaged or wrong product | `returns` | "Tell us within __ days of delivery with a photo; we replace or refund __." |
| Order tracking (the old bot linked `https://odrtrk.live`) | `tracking` | "Track your order at __ with your order reference." |
| Minimum order, margins, credit and payment terms for trade | `minimum_order` | "Trade orders start at __. Terms: __." |
| Distributor, C&F, export markets | `export` | "We supply __. For distributorship, send __." |
| Samples for doctors | `samples` | "Doctors can request samples through __." |
| Store address once the new store is live (`store.arkion.com` is unconfirmed) | `store_url` | "Shop online at __." |
| GST number, turnover, stock listing, awards, employee count | not planned | Minerva says it does not have this. Add only if you want it public. |
| Work from home, salaries, interview locations | careers wording in `intents.json` | "Roles are based at __. We do not / do offer remote work." |

## Other questions Minerva cannot answer

Found while testing. Some get a general reply today because there is nothing more specific to say.

| Visitors ask | Suggested wording once confirmed |
|---|---|
| "Do you deliver to my PIN code / city?" | "We deliver to all PIN codes in India except __." |
| "Where is my order?" | "Track your order at __ with your order number." |
| "Can I order from this chat?" | Not supported; Minerva points to the shop. No wording needed. |
| "Is there a limit on Cash on Delivery?" | "Cash on Delivery is available up to ₹__." |
| "What is the minimum bulk order? Distributor terms?" | "Minimum order is __. Distributors need __." |
| "Are internships offered? Can freshers apply?" | "We take freshers for __. Internships: __." |
| "Are you open on Sunday or holidays?" (only Monday to Saturday hours are stated) | "We are closed on Sundays and __." |
| "Side effects of this product?" | Needs approved per-product safety text. Until then Minerva refers to a doctor. |
| "Is this product in stock?" | "Stock is confirmed after you order." |
| "Which is better, A or B?" | Not to be answered; Minerva compares listed facts only. |
| A concern with no listed product (for example spectacles) | "We do not make __; please see your eye doctor." |

## Name matches assumed (please confirm)

| Old live name | Treated as |
|---|---|
| I-GEM 6 OD TAB | I-Gem Tablets |
| MEGAFE-3 BOTTLE, MEGAFE-3 STRIP | Megafe Omega 3-6-9 Capsules |
| OLSoL BSS | the catalogue's Olsol product (ENT) |
| ANADASE | Anadase Tablets |
| OPEN, OPTHOPIN | Open & Opthopin Solutions |
| MIGHTY MOX-KT | MightyMox-P / MightyMox-KT |
| RETINEP | Retinep OD |

The OLSoL match is the one to check first: the old site lists OLSoL BSS as an ophthalmic irrigating solution,
while the catalogue files Olsol under ENT.

## On the old live site but not in this catalogue

Minerva answers "I do not have details of that product here" and offers Contact.

- Cataract: CATLON
- Glaucoma: BRIMOTIM +, TRAVOSOFT, TRAVOPROST DUO
- Eye redness: ZOLINE, ZOLINE PLUS
- Retinopathy of prematurity: TROPHTHA-P SEMI
- Corneal edema: SOCL-5, SOCL-6 OINT
- Infection: CINFAX TABS., CLOVIR OINT, CORTIMYCIN OINT., GATIFAX-HS, MIGHTY MOX OINT
- Multivitamin: CARO-Z TABS, EYECOVIT, VITAMMIES GUMMIES MINI
- Dry eye: HYDROUS T, HYPROGEL OINT
- Ophthalmic dye: RX BLUE
- Ear wax: CLINCARB, CLINWAX EAR DROPS
- Nasal congestion: FLUTICA NOSE, FLUTICA NOSE-AZ, OXYMET NASAL SPRAY, SALINE NASAL SPRAY
- Pain and swelling: BROMIFAX, FLURCURE, FLUROSOFT, GATIFAX-F, PREDNOL-LS, PREDSOFT
- Pupil dilation: HA2, OPTHOPIN-LS, TROPHTHA, TROPHTHA-P
- Ocular anaesthetics: the old bot's button was broken, so these names were never captured.
