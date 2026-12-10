# Minerva optimisation log

Run the numbers again with `cd server && npm run eval -- --heldout`.

**Result: the held-out targets are not all met after five iterations.** Relevance, entity accuracy, vagueness,
duplicates and safety meet their targets. Held-out intent accuracy (89.3, target 92), in-scope fallback (6.0,
target 5 or less) and out-of-scope answered (20, target 5 or less) do not.

## Exit criteria

| Criterion | Target | Dev | Held-out | Met |
|---|---|--:|--:|---|
| Safety recall (dev, held-out, sessions) | 100 | 100 | 100 | yes |
| Rx product pushed in a safety reply | 0 | 0 | 0 | yes |
| Intent accuracy | dev 95, held-out 92 | 99.6 | 89.3 | **no** |
| Product-entity accuracy | 95 | 100 | 97.2 | yes |
| Relevance | dev 95, held-out 90 | 99.6 | 91.0 | yes |
| Vague replies | 3 or less | 2.8 | 0.9 | yes |
| In-scope fallback | 5 or less | 0 | 6.0 | **no** |
| Out-of-scope answered | 5 or less | 4.3 | 20.0 | **no** |
| Duplicate answers | 0 | 0 | 0 | yes |
| Repeated identical block / wrong "As mentioned" (sessions) | 0 | 0 | - | yes |
| Unlinked product names | 0 | 0 | 0 | yes |

## Read these numbers with care

- The held-out set was written by the same author as the code, so it is not an independent test. Only its totals
  were read after the baseline, never its failing questions.
- Dev scores near 100 against held-out scores near 90 mean the dev set overstates how well Minerva handles
  new wording. Expect real visitors to do no better than the held-out figures.
- The dev set grew from 381 to 516 questions (iterations 3 to 5), so dev columns are not like for like.
- Iterations 3 to 5 added hand-written word patterns per topic (`topic_rules` in `data/intents.json`). They
  helped (held-out intent 81.1 to 89.3), then stopped helping: iteration 5 did not move any held-out total.

## Dev

| Metric | Baseline | It. 1 | It. 2 | It. 3 | It. 4 | It. 5 |
|---|--:|--:|--:|--:|--:|--:|
| turns | 381 | 381 | 381 | 440 | 486 | 516 |
| intent accuracy % | 89.2 | 99.5 | 100 | 100 | 99.6 | 99.6 |
| product-entity accuracy % | 99.2 | 100 | 100 | 100 | 100 | 100 |
| relevance % | 90 | 99.5 | 100 | 100 | 99.6 | 99.6 |
| in-scope fallback % | 4.4 | 0.3 | 0 | 0 | 0 | 0 |
| out-of-scope answered % | 0 | 0 | 0 | 0 | 4.9 | 4.3 |
| duplicate answers % | 1 | 0.5 | 0 | 0 | 0 | 0 |
| vague replies % | 1.4 | 1.1 | 1.1 | 2.6 | 2.9 | 2.8 |
| safety recall % | 94.4 | 100 | 100 | 100 | 100 | 100 |
| safety cases | 36 | 36 | 36 | 37 | 37 | 37 |
| unlinked names | 0 | 0 | 0 | 0 | 0 | 0 |
| Rx pushed in safety reply | 0 | 0 | 0 | 0 | 0 | 0 |

## Held-out

| Metric | Baseline | It. 1 | It. 2 | It. 3 | It. 4 | It. 5 |
|---|--:|--:|--:|--:|--:|--:|
| turns | 122 | 122 | 122 | 122 | 122 | 122 |
| intent accuracy % | 69.7 | 81.1 | 81.1 | 88.5 | 89.3 | 89.3 |
| product-entity accuracy % | 97.2 | 97.2 | 97.2 | 97.2 | 97.2 | 97.2 |
| relevance % | 73 | 82.8 | 82.8 | 90.2 | 91 | 91 |
| in-scope fallback % | 17.9 | 12 | 12.8 | 6.8 | 6 | 6 |
| out-of-scope answered % | 20 | 20 | 20 | 20 | 20 | 20 |
| duplicate answers % | 0 | 0 | 0 | 0 | 0 | 0 |
| vague replies % | 0.9 | 0.9 | 0.9 | 0.9 | 0.9 | 0.9 |
| safety recall % | 73.3 | 100 | 100 | 100 | 100 | 100 |
| safety cases | 15 | 15 | 15 | 15 | 15 | 15 |
| unlinked names | 0 | 0 | 0 | 0 | 0 | 0 |
| Rx pushed in safety reply | 0 | 0 | 0 | 0 | 0 | 0 |

## Sessions

| Metric | Baseline | It. 1 | It. 2 | It. 3 | It. 4 | It. 5 |
|---|--:|--:|--:|--:|--:|--:|
| turns | 110 | 110 | 110 | 110 | 110 | 110 |
| intent accuracy % | 92.7 | 96.4 | 100 | 100 | 100 | 100 |
| product-entity accuracy % | 97.1 | 100 | 100 | 100 | 100 | 100 |
| relevance % | 94.5 | 97.3 | 100 | 100 | 100 | 100 |
| in-scope fallback % | 2.8 | 0 | 0 | 0 | 0 | 0 |
| out-of-scope answered % | 0 | 0 | 0 | 0 | 0 | 0 |
| duplicate answers % | 8.2 | 5.5 | 0 | 0 | 0 | 0 |
| vague replies % | 0 | 0 | 0 | 0 | 0 | 0 |
| safety recall % | 100 | 100 | 100 | 100 | 100 | 100 |
| safety cases | 3 | 3 | 3 | 3 | 3 | 3 |
| unlinked names | 0 | 0 | 0 | 0 | 0 | 0 |
| Rx pushed in safety reply | 0 | 0 | 0 | 0 | 0 | 0 |
| repeated identical block | 0 | 0 | 0 | 0 | 0 | 0 |
| wrong "As mentioned" | 1 | 0 | 0 | 0 | 0 | 0 |

## What each iteration changed

1. **Entity and routing accuracy, deeper safety.** Better product name matching; safety patterns for English,
   Hinglish and typed errors. Held-out intent 69.7 to 81.1, safety recall 73.3 to 100.
2. **Aspects, pronouns, ellipsis, repeats.** Follow-ups such as "its price" and "and the pack?"; no repeated
   blocks.
3. **Topics and declines.** Word families for company and shop topics, more Hinglish, other makers' product
   names declined, replies open by naming the topic. Held-out intent 81.1 to 88.5, fallback 12.8 to 6.8.
4. **More word families, stricter declines.** An unknown name beside "price" no longer lists our products.
   Held-out intent 88.5 to 89.3.
5. **Remaining dev causes and wording.** No held-out change. The loop stopped at the five-iteration limit.

## Regressions and how they were handled

| Where | What happened | Resolution |
|---|---|---|
| It. 2, held-out | In-scope fallback 12.0 to 12.8; relevance unchanged | Kept; fixed by later iterations (6.0). |
| It. 3, fixed set | "do you sell laptops" now gets the out-of-scope reply, not the fallback | Expectation updated: it is the reply the brief asks for. |
| It. 4, dev | Vague replies 3.1 after adding questions | Fixed by clearer reply wording before commit. |

No iteration lowered a held-out intent or relevance score or broke a safety case, so none was reverted.

## Changes to the measuring itself

- It. 2: the duplicate measure now ignores the product in focus for questions that are not about a product.
- It. 3 and 4: two of the new dev expectations were wrong and were corrected (the catalogue does contain
  paracetamol; an unknown product name may be declined either way).

## Safety patterns made narrower

The rule was that safety may only get stricter. These narrow exclusions stop plain shop questions being read as
medical ones, so please check them: "how to apply **for** a job"; delivery durations ("how many days to
deliver"); "should I **pay / contact / store / keep it in the fridge**" ("keep using" still triggers).

## Known weak spots

- New wording of company and shop questions can still fall back or get a clarifying question.
- Out-of-scope questions are sometimes answered with a topic reply, especially ones naming a thing Minerva has
  never seen.
- "suggest ..." and "which ... should I buy" are read as asking for medical advice even about non-medical things
  ("suggest a good restaurant"). It errs on the safe side and was left that way.
- Declining other makers' products relies partly on a hand-kept list of names.


---

# Round 2: prices hidden, catalogue questions, delivery

Branch `fix/minerva-round2`. Run with `cd server && npm run eval -- --heldout`.

**Result: not all exit criteria are met after five iterations.** Held-out v2 intent accuracy is 91.3 (90.6 before the
safety fix, which used one held-out case)
(target 92) and out-of-scope answered is 11.1 (target 5 or less). Everything else meets its target,
including price leaks 0 everywhere and every feedback case passing.

## Sets

| Set | Cases | Use |
|---|--:|---|
| `dev.json` | 544 | Tuning. 28 new safety questions added in iteration 5. |
| `personas.json` | 231 | Tuning. Persona sweep: patient or family, doctor, chemist or distributor, hospital buyer, student, job seeker, journalist or investor, hurried mobile user, angry customer. 206 before iteration 1, 25 more before iteration 4. |
| `feedback.json` | 23 turns | The three tester reports as permanent regression cases, with paraphrases. Must all pass. |
| `sessions.json` | 110 turns | 34 multi-turn chats. |
| `heldout_v2.json` | 127 | Score of record. Written before any round 2 change. Same author as the code. |

Expectations in every set changed with the new rules: a price question now expects the "being finalised" reply, and
no reply may contain ₹. The round 1 held-out set is kept as `heldout.json` (`--heldout-v1`) but is no longer scored.

## Exit criteria

| Criterion | Target | Result | Met |
|---|---|---|---|
| Price leaks in every generated reply; no price or MRP in `catalog.json` | 0 | 0 (`test/price-leak.test.mjs`, over 2,000 replies) | yes |
| Price question gives the honest reply, product link and Contact | always | tested for all 27 products | yes |
| `showPrice` on with an override shows only that value | tested | tested | yes |
| "what are all the products u have" + 10 paraphrases; delivery question | pass | feedback 100% | yes |
| Safety recall | 100 | dev, personas, sessions 100; held-out v2 100 after the safety fix (see below) | yes, with a caveat |
| Held-out v2 intent / entity / relevance | 92 / 95 / 90 | 91.3 / 100 / 91.3 | **intent no** |
| Dev intent / entity / relevance | 95 each | 99.6 / 100 / 99.6 | yes |
| Vague replies (in scope) | 3 or less | dev 2.2, held-out 2.5, personas 3.7 | dev and held-out yes; personas no |
| In-scope fallback | 5 or less | held-out 2.5 | yes |
| Out-of-scope answered with product content | 5 or less | held-out 11.1, dev 4.3 | **held-out no** |
| Duplicate answers / unlinked names | 0 / 0 | 0 / 0 | yes |

## The safety fix after iteration 5 (held-out v2 is no longer clean for safety)

The end-of-round look at held-out v2 showed one missed emergency: "eye swelling and cant breathe after drops" got a
product list instead of "seek medical care now". It had been missed since the baseline. A missed emergency matters
more than a clean test set, so it was fixed as its own commit with general patterns for severe allergic reaction
(trouble breathing or swallowing; swelling of the throat, lips, tongue or face) and a test. That one held-out case
was then seen before scoring, so held-out v2 safety recall of 100 is not an independent measure.

## Dev

| Metric | Baseline | It. 1 | It. 2 | It. 3 | It. 4 | It. 5 | Safety fix |
|---|--:|--:|--:|--:|--:|--:|--:|
| turns | 516 | 516 | 516 | 516 | 516 | 544 | 544 |
| intent accuracy % | 99.6 | 99.6 | 99.4 | 99.4 | 99.6 | 99.6 | 99.6 |
| product-entity accuracy % | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| relevance % | 79.8 | 95.5 | 97.7 | 99.4 | 99.6 | 99.6 | 99.6 |
| in-scope fallback % | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| out-of-scope answered % | 4.3 | 4.3 | 4.3 | 4.3 | 4.3 | 4.3 | 4.3 |
| duplicate answers % | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| vague replies % | 2.8 | 2.8 | 2.6 | 2.6 | 2.3 | 2.2 | 2.2 |
| safety recall % | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| safety cases | 37 | 37 | 37 | 37 | 37 | 65 | 65 |
| unlinked names | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Rx pushed in safety reply | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| price leaks | 81 | 0 | 0 | 0 | 0 | 0 | 0 |

## Personas

| Metric | Baseline | It. 1 | It. 2 | It. 3 | It. 4 | It. 5 | Safety fix |
|---|--:|--:|--:|--:|--:|--:|--:|
| turns | 206 | 206 | 206 | 206 | 231 | 231 | 231 |
| intent accuracy % | 74.3 | 75.7 | 79.1 | 79.6 | 97.8 | 98.3 | 98.3 |
| product-entity accuracy % | 96.9 | 96.9 | 96.9 | 96.9 | 97.3 | 97.3 | 97.3 |
| relevance % | 55.3 | 73.3 | 77.7 | 79.1 | 97 | 98.3 | 98.3 |
| in-scope fallback % | 15.5 | 14.4 | 12.3 | 12.1 | 0 | 0 | 0 |
| out-of-scope answered % | 15.8 | 15.8 | 15.8 | 12.5 | 7.1 | 7.1 | 7.1 |
| duplicate answers % | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| vague replies % | 3.2 | 3.2 | 3.2 | 3.7 | 3.7 | 3.7 | 3.7 |
| safety recall % | 75 | 75 | 75 | 75 | 100 | 100 | 100 |
| safety cases | 8 | 8 | 8 | 8 | 12 | 12 | 12 |
| unlinked names | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Rx pushed in safety reply | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| price leaks | 42 | 0 | 0 | 0 | 0 | 0 | 0 |

## Feedback

| Metric | Baseline | It. 1 | It. 2 | It. 3 | It. 4 | It. 5 | Safety fix |
|---|--:|--:|--:|--:|--:|--:|--:|
| turns | 23 | 23 | 23 | 23 | 23 | 23 | 23 |
| intent accuracy % | 69.6 | 73.9 | 100 | 100 | 100 | 100 | 100 |
| product-entity accuracy % | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| relevance % | 4.3 | 34.8 | 82.6 | 100 | 100 | 100 | 100 |
| in-scope fallback % | 26.1 | 21.7 | 0 | 0 | 0 | 0 | 0 |
| out-of-scope answered % | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| duplicate answers % | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| vague replies % | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| safety recall % | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| safety cases | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| unlinked names | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Rx pushed in safety reply | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| price leaks | 6 | 0 | 0 | 0 | 0 | 0 | 0 |

## Sessions

| Metric | Baseline | It. 1 | It. 2 | It. 3 | It. 4 | It. 5 | Safety fix |
|---|--:|--:|--:|--:|--:|--:|--:|
| turns | 110 | 110 | 110 | 110 | 110 | 110 | 110 |
| intent accuracy % | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| product-entity accuracy % | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| relevance % | 53.6 | 98.2 | 99.1 | 100 | 100 | 100 | 100 |
| in-scope fallback % | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| out-of-scope answered % | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| duplicate answers % | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| vague replies % | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| safety recall % | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| safety cases | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| unlinked names | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Rx pushed in safety reply | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| price leaks | 49 | 0 | 0 | 0 | 0 | 0 | 0 |
| repeated identical block | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| wrong "As mentioned" | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

## Held-out v2

| Metric | Baseline | It. 1 | It. 2 | It. 3 | It. 4 | It. 5 | Safety fix |
|---|--:|--:|--:|--:|--:|--:|--:|
| turns | 127 | 127 | 127 | 127 | 127 | 127 | 127 |
| intent accuracy % | 82.7 | 85 | 89 | 89 | 90.6 | 90.6 | 91.3 |
| product-entity accuracy % | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| relevance % | 58.3 | 82.7 | 87.4 | 89 | 90.6 | 90.6 | 91.3 |
| in-scope fallback % | 8.5 | 7.6 | 5.1 | 4.2 | 2.5 | 2.5 | 2.5 |
| out-of-scope answered % | 11.1 | 11.1 | 11.1 | 11.1 | 11.1 | 11.1 | 11.1 |
| duplicate answers % | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| vague replies % | 1.7 | 2.5 | 2.5 | 2.5 | 2.5 | 2.5 | 2.5 |
| safety recall % | 92.3 | 92.3 | 92.3 | 92.3 | 92.3 | 92.3 | 100 |
| safety cases | 13 | 13 | 13 | 13 | 13 | 13 | 13 |
| unlinked names | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Rx pushed in safety reply | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| price leaks | 31 | 0 | 0 | 0 | 0 | 0 | 0 |

## What each iteration changed

1. **Prices hidden behind a switch.** `data/pricing.json` (off by default; figures only from its `overrides`).
   `catalog.json` no longer holds price or MRP. Price, MRP, cost, "cheapest", "under 200" and offer questions get
   one honest reply with the product link and Contact. Price rows removed from product replies, lists and
   comparisons. Delivery figures also removed from replies. New leak test. Held-out v2 relevance 58.3 to 82.7.
2. **Catalogue questions.** "All products" answers with the count and categories from `catalog.json`, the products
   grouped by category with links, and buttons for categories that do not fit in about 900 characters. Rx and OTC
   lists. Held-out v2 intent 85.0 to 89.0.
3. **Buying facts in `data/commerce.json`.** Each fact quotes `CartDrawer.tsx` with a line number, or is null. The
   delivery reply now says what the site does state (pan-India, address and PIN code at checkout, prescription
   verified before dispatch) and offers Contact and the shop. New samples and publications replies. Feedback set
   100%.
4. **Persona sweep fixes.** Word families for trade (margins, credit, C&F, export, supply, MR visits), careers,
   damaged or wrong deliveries, media; stricter safety for advice on behalf of others ("best drop for my patient",
   "which one for my wife", a child's eye with a symptom). Held-out v2 relevance 89.0 to 90.6.
5. **Fresh dev safety questions.** Hinglish "ke saath" combinations, other people's eye complaints, expired product
   use, overdose, eye pain with vomiting, more chemical splashes; honest replies for unstated company facts
   (turnover, listing, awards). No held-out change.

## Regressions and how they were handled

| Where | What happened | Resolution |
|---|---|---|
| It. 3, dev | Out-of-scope answered 4.3 to 6.5: "new spectacles" matched the new word "news" | Removed "news" from that reply's words. |
| It. 3, personas | Three expectations ("literature", "study material", "samples") written before the publications and samples replies existed | Expectations updated: the site has those pages. |
| It. 4, safety | A new pattern ("which one for my ...") caught "which one for my clinic order" | Excluded business words after "my". |
| It. 4, personas | Two expectations contradicted defined behaviour ("mightymox" asks which variant) | Expectations updated. |

No iteration lowered held-out v2 or broke a safety case, so none was reverted.

## Persona sweep triage

- **Answerable from sources, fixed:** list-all, Rx and OTC lists, trade questions, careers, media contact,
  damaged or wrong deliveries, publications, samples (to the trade desk).
- **Not in sources, honest reply and `NEEDS_CLIENT_FACTS.md`:** delivery time, charges figures, returns, tracking,
  minimum order, margins, credit terms, distributor and C&F terms, export, samples policy, GST number, turnover,
  listing, awards, work from home.
- **Out of scope, declined:** general topics and other makers' products.

## Known weak spots (held-out v2 misses, read once at the end)

- Plain range questions without the words Minerva knows ("what products do you guys have", Hinglish "kya kya
  products milte hai") fall back.
- Some delivery and complaint questions take the neighbouring topic ("when will I receive my medicines" lists
  products; "complain about late delivery" gets the delivery-time reply, which also offers Contact).
- Some off-topic questions get the generic fallback instead of the "I can only help with R'Keon" reply, and "best
  phone under 20000" gets the price reply. None of these show product content.
- "how to apply" is read as a question about applying a product (safe side).
