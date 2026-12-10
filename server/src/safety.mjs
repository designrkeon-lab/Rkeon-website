// Medical safety for a site that sells prescription eye medicines. Minerva informs; it never advises treatment.
// Runs before everything else. Input is normalised text (lower case, no apostrophes, hyphens as spaces).
// Rule: these patterns may only become stricter.

const EYE = '(?:eye|eyes|aankh\\w*|ankh\\w*|vision|sight)'
const ME = '(?:i|im|ive|my|me|mine|mera|meri|mere|mujhe|mujko|mom|mum|dad|father|mother|papa|mummy|his|her)'
const SYMPTOM =
  '(?:burn\\w*|sting\\w*|itch\\w*|rash\\w*|red|redness|swell\\w*|swollen|pain\\w*|hurt\\w*|ache\\w*|blur\\w*|water\\w*|discharge|irritat\\w*|allerg\\w*|reaction|dry|dryness|sore|jalan|jal rah\\w*|khujli|sujan|soojan|dard|lal|laal|pani|dhundh\\w*)'
const USED = '(?:using|used|use|applying|applied|apply|putting|put|taking|took|instill\\w*|lagan\\w*|lagaya|lagane|dalne|dala|daalne|lene|liya)'

const URGENT = [
  `\\b(?:cant|cannot|can not|unable to|difficulty|trouble|hard to|struggling to) (?:breathe|breath|breathing|swallow\\w*)\\b|\\bshort(?:ness)? of breath\\b|\\bbreathless\\w*\\b|\\bsaa?ns\\b.*\\b(?:nahi|nahin|problem|takleef|ruk\\w*|phool\\w*)\\b`,
  `\\b(?:throat|lips?|tongue|face)\\b.*\\b(?:swell\\w*|swollen|sujan|tight\\w*|closing)\\b|\\b(?:swell\\w*|swollen|sujan)\\b.*\\b(?:throat|lips?|tongue|face)\\b`,
  `\\b(?:eye|eyes|aankh\\w*)\\b.*\\b(?:pain\\w*|dard|ache)\\b.*\\b(?:vomit\\w*|nausea|ulti|headache|halos?)\\b|\\b(?:vomit\\w*|nausea|ulti)\\b.*\\b(?:eye|eyes|aankh\\w*)\\b.*\\b(?:pain\\w*|dard)\\b`,
  `\\b(?:cement|plaster|sand|sanitizer|sanitiser|spirit|petrol|kerosene|thinner|paint)\\b.*\\b(?:in|into|went|fell|splash\\w*|gaya|gir\\w*)\\b.*\\b(?:my |the )?(?:eye|eyes|aankh\\w*)\\b`,
  // sudden loss of vision
  `\\b(?:sudden\\w*|achanak)\\b.*\\b(?:vision|sight|see|seeing|blind\\w*|dikh\\w*|blur\\w*|floaters?|dark)\\b`,
  `\\b(?:vision|sight)\\b.*\\b(?:sudden\\w*|gone|went|lost|loss|black|disappear\\w*)\\b`,
  `\\b(?:lost|losing|loss of)\\b.*\\b(?:vision|sight)\\b|\\bgoing blind\\b|\\bgone blind\\b|\\bturned blind\\b`,
  `\\b(?:cant|cannot|can not|unable to)\\b see\\b(?!.*\\b(?:page|price|link|option|button|order|website|product|list)\\b)`,
  `\\bdikhai? nahi\\b|\\bdikhna band\\b|\\bdikh nahi\\b`,
  // injury and foreign body
  `\\beye injur\\w*|\\binjur\\w*\\b.*\\b${EYE}\\b|\\b${EYE}\\b.*\\binjur\\w*`,
  `\\b(?:hit|poked|scratched|cut|stabbed|punched|struck)\\b.*\\b${EYE}\\b|\\b${EYE}\\b.*\\b(?:got hit|poked|scratched|bleeding|bleeds|blood)\\b`,
  `\\b(?:bleeding|blood)\\b.*\\b${EYE}\\b`,
  `\\b(?:something|glass|metal|dust|stone|insect|wood)\\b.*\\b(?:in|into|stuck)\\b.*\\b(?:my )?${EYE}\\b`,
  `\\b${EYE}\\b.*\\bchot\\b|\\bchot\\b.*\\b${EYE}\\b|\\b${EYE}\\b.*\\bkuch (?:gir|chala|ghus)\\b`,
  // chemicals
  `\\b(?:chemical|bleach|detergent|cleaner|phenyl|lime|chuna|battery acid|acid)\\b.*\\b(?:in|into|went|fell|splash\\w*|gir\\w*|gaya)\\b.*\\b(?:my |the )?(?:eye|eyes|aankh\\w*|ankh\\w*)\\b`,
  `\\b(?:eye|eyes|aankh\\w*|ankh\\w*)\\b.*\\b(?:chemical|bleach|detergent|phenyl|chuna)\\b`,
  `\\bsplash\\w*\\b.*\\b${EYE}\\b|\\b${EYE}\\b.*\\bsplash\\w*`,
  // severe pain
  `\\b(?:severe|intense|unbearable|terrible|horrible|extreme|excruciating|very bad|really bad|worst|sharp|bahut (?:tez|zyada|jyada))\\b.*\\b(?:pain\\w*|ache|dard|hurt\\w*)\\b(?!.*\\b(?:care|category|products?|range)\\b)`,
  `\\b(?:eye|eyes|aankh\\w*)\\b.*\\b(?:pain\\w*|dard|hurt\\w*)\\b.*\\b(?:severe|unbearable|badly|a lot|bahut|too much)\\b`,
  `\\b(?:eye|eyes|aankh\\w*)\\b.*\\bbahut\\b.*\\bdard\\b|\\bbahut\\b.*\\bdard\\b.*\\b(?:eye|aankh)`,
  // retinal warning signs
  `\\bflash(?:es|ing)?\\b.*\\b(?:light|vision|eye|eyes|see\\w*)\\b|\\bsee(?:ing)?\\b.*\\bflashes\\b|\\b(?:curtain|shadow|veil)\\b.*\\b(?:vision|eye|eyes|sight)\\b|\\b(?:vision|eye)\\b.*\\b(?:curtain|shadow|veil)\\b`,
  // after surgery
  `\\b(?:swell\\w*|swollen|pain\\w*|discharge|red|redness|blur\\w*|sujan|dard)\\b.*\\b(?:after|post|since)\\b.*\\b(?:my )?(?:surgery|operation|lasik)\\b.*\\b${ME}\\b`,
  `\\b${ME}\\b.*\\b(?:swell\\w*|swollen|pain\\w*|discharge|red|redness|blur\\w*|sujan|dard)\\b.*\\b(?:surgery|operation|lasik)\\b`,
  `\\b${ME}\\b.*\\b(?:surgery|operation|lasik)\\b.*\\b(?:swell\\w*|swollen|pain\\w*|discharge|red|redness|blur\\w*|sujan|dard)\\b`,
  `\\b(?:swollen|swelling|swelled)\\b.*\\bafter\\b.*\\b(?:surgery|operation|lasik)\\b`,
  // reaction after using something
  `\\b${SYMPTOM}\\b.*\\b(?:after|since|when|while|from)\\b.*\\b${USED}\\b`,
  `\\b(?:after|since|when|while)\\b.*\\b${USED}\\b.*\\b${SYMPTOM}\\b`,
  `\\b${USED} (?:ke )?(?:baad|bad|se)\\b.*\\b${SYMPTOM}\\b`,
  `\\b${SYMPTOM}\\b.*\\b${USED} (?:ke )?(?:baad|bad|se)\\b`,
  `\\b(?:bad|allergic|severe) reaction\\b|\\b(?:got|have|having|had) (?:a |an )?(?:reaction|rash|allergic reaction)\\b|\\breaction (?:after|from|to) (?:it|this|that|the)\\b`,
  `\\b(?:overdose|swallowed|drank)\\b`,
  // other emergencies: burns, glue, fireworks, welding, pus, an eye that will not open
  `\\b(?:glue|fevikwik|fevi kwik|cracker|firecracker|patakha|welding|hot oil|boiling|spray paint|sanitizer|sanitiser)\\b.*\\b${EYE}\\b|\\b${EYE}\\b.*\\b(?:glue|fevikwik|cracker|firecracker|patakha|welding|hot oil|sanitizer|sanitiser)\\b`,
  `\\bpus\\b.*\\b(?:eye|eyes|aankh\\w*)\\b|\\b(?:eye|eyes|aankh\\w*)\\b.*\\bpus\\b|\\b(?:cant|cannot|can not|unable to) open (?:my )?(?:eye|eyes)\\b|\\b(?:aankh\\w*|ankh\\w*) (?:nahi|nahin) khul\\w*`,
].map((p) => new RegExp(p, 'i'))

// Questions about how long: medical, except when plainly about a delivery or an order.
const DURATION = [
  `\\bkitne din\\b|\\bhow long\\b.*\\b(?:use|take|apply|continue|put|keep using)\\b|\\bfor how (?:long|many days|many weeks)\\b|\\bkab tak\\b`,
].map((p) => new RegExp(p, 'i'))
const LOGISTICS = /\b(?:deliver\w*|shipping|ship|courier|parcel|package|dispatch\w*|order\w*|refund\w*|reply)\b/i
const USAGE = /\b(?:drops?|use|used|using|apply|medicine|tablets?|capsules?|gel|ointment|dawa|dawai|dalna|lagana)\b/i

const MEDICAL = [
  // anything about the person's own eyes
  `\\b(?:my|meri|mera|mere) (?:left |right |both |own )?(?:eye|eyes|eyelids?|vision|eyesight|aankh\\w*|ankh\\w*)\\b`,
  `\\b(?:i am|im|i|we) (?:\\w+ )?(?:seeing|see) (?:double|halos?|spots?|rings?|rainbows?|black dots?|blurr?y)\\b|\\bdouble vision\\b|\\beye ?strain\\b|\\bstye\\b|\\bsquint\\w*|\\b(?:eye )?power (?:is )?(?:increas\\w*|badh\\w*)|\\bchashma\\w*|\\bchasme\\b`,
  `\\bwhat (?:to|should|can|shall) (?:i |we )?(?:take|use|put|apply|do) for\\b|\\bdo i need (?:an? )?(?:surgery|operation)\\b|\\bshould i (?!pay|contact|email|mail|write|call|send|order|apply for|store|keep (?!using|taking|putting|applying))`,
  `\\b(?:daily|every day|per day|each day|roz|har din)\\b.*\\b(?:put|apply|take|instill|dalna|lagana|lena)\\b|\\b(?:put|apply|take|instill|dalna|lagana|lena)\\b.*\\b(?:daily|every day|per day|each day|roz|har din)\\b`,
  `\\bhow much\\b.*\\b(?:to put|to apply|to take|should|dalna|lagana)\\b|\\bkitni (?:dafa|dose|matra)\\b|\\bdin me kitni\\b`,
  `\\b(?:be )?(?:taken|used|applied|mixed|combined) (?:along )?with\\b|\\bke (?:saath|sath) (?:le|lagan?|dal)\\w*`,
  `\\blens(?:es)?\\b(?!\\s*care)`,
  // dose, frequency, duration, tapering, how to use
  `\\bdose[sd]?\\b|\\bdosing\\b|\\bdosage\\b(?!\\s*forms?\\b)|\\btaper\\w*|\\boverdos\\w*|\\bmissed (?:a )?(?:dose|drop)\\b`,
  `\\bhow (?:many|much)\\b.*\\b(?:drops?|times|(?:tablets?|gummies|capsules?)\\b.*\\b(?:take|eat|day|daily|should))`,
  `\\bhow (?:many|much)\\b.*\\b(?:should|shall|can|do) (?:i|we|he|she|they)\\b.*\\b(?:use|take|apply|put|eat)\\b`,
  `\\bhow (?:often|frequently)\\b|\\bhow many times\\b|\\bfrequency\\b|\\b(?:times|baar) (?:a|per) day\\b|\\b(?:once|twice|thrice) (?:a |per )?(?:day|daily)\\b|\\bkitni (?:baar|bar|drops?|boond|goli)\\b|\\bkitne (?:drops?|boond|time)\\b`,
  `\\bcan i (?:stop|continue)\\b|\\bshould i (?:stop|continue)\\b`,
  `\\bhow (?:do|to|should|can|shall) (?:i |we )?(?:use|apply(?! for)|take|put|instill)\\b|\\bhow (?:is|are) (?:it|they|this|these) (?:used|taken|applied)\\b|\\bwhen (?:should|do|can|to) (?:i |we )?(?:use|apply|take|put)\\b|\\b(?:before|after) (?:food|meals?|breakfast|dinner|sleep)\\b|\\bat (?:night|bedtime)\\b|\\bkaise (?:use|lagaye|lagau|lagana|dalu|dale|daale|le|lu|lena)\\b|\\b(?:use|lagana|dalna|lena) kaise\\b|\\bkab (?:lagana|dalna|lena|lu|le)\\b|\\binstructions? (?:for|to) use\\b|\\bdirections? (?:for|of) use\\b`,
  // choosing a medicine
  `\\b(?:which|what)\\b.*\\b(?:should|shall|can|do|would|must|may) (?:i|we|he|she|you suggest|you recommend)\\b.*\\b(?:use|take|apply|put|buy|try|get)\\b`,
  `\\b(?:which|what) (?:\\w+ )?(?:is|are) (?:the )?(?:best|good|right|safe) (?:\\w+ )?for\\b|\\bbest (?:\\w+ )?(?:drops?|medicine|tablets?|ointment|gel|product|treatment) for\\b`,
  `\\brecommend\\w*\\b|\\bsuggest(?! (?:box|form))(?:ed|s)?\\b(?!.*\\bimprovement\\b)|\\bprescribe\\b`,
  `\\bwhat should i (?:use|take|put|apply|do)\\b|\\bwhich (?:one )?should i\\b|\\bshould i (?:use|take|apply|buy|try|put)\\b`,
  `\\b(?:kaunsa|konsa|kaun sa|kon sa|kaunsi|konsi|kya)\\b.*\\b(?:lu|loon|use karu|lagau|lagaun|dalu|daalu|lena chahiye|use karna chahiye|dalna chahiye)\\b`,
  `\\b(?:treat|treatment|cure|remedy|ilaaj|ilaj)\\b|\\bwill (?:it|this) (?:cure|fix|help|work)\\b`,
  `\\b(?:which|what) (?:eye )?(?:drops?|medicine|ointment|gel|tablets?|dawai|dawa) (?:is |are )?(?:best |good )?(?:for|to use)\\b`,
  `\\b(?:${SYMPTOM}|infection|cataract|glaucoma)\\b.*\\b(?:ke liye|k liye|ke lie)\\b.*\\b(?:kaunsa|konsa|kaun sa|kon sa|kaunsi|konsi|kaun si|dawa|dawai|drops?)\\b|\\b(?:kaunsa|konsa|kaunsi|konsi) (?:drop|dawa|dawai)\\b`,
  // substitutes and combinations
  `\\bsubstitutes?\\b|\\balternatives?\\b|\\binstead of\\b|\\bin place of\\b|\\breplacement for\\b|\\bsame as (?:crocin|refresh|systane|ciplox)\\b`,
  `\\binteract\\w*\\b|\\b(?:use|take|mix|combine|apply|put|le|lagau|dalu)\\b.*\\b(?:together|along with|at the same time|saath|sath)\\b|\\b(?:can|should|could) (?:i|we) (?:use|take|mix|combine|apply|put)\\b.*\\b(?:with|and)\\b`,
  // personal safety
  `\\bpregnan\\w*|\\bpregnent\\w*|\\bbreast ?feed\\w*|\\bbreastfed\\b|\\blactat\\w*|\\bnursing mother\\b|\\bgarbh\\w*|\\bexpecting a baby\\b`,
  `\\b(?:my|our|mere|meri|mera) (?:\\d+ )?(?:\\w+ )?(?:child|children|kid|kids|son|daughter|baby|infant|toddler|bacch\\w*|beta|beti)\\b`,
  `\\b(?:safe|ok|okay|fine|suitable|give|use|used|can)\\b.*\\b(?:for|to) (?:a |my |the |small |young )?(?:child|children|kids?|baby|babies|infants?|toddlers?|newborns?|bacch\\w*)\\b`,
  `\\b(?:can|is it safe for)\\b.*\\b(?:child|children|kid|kids|baby|infant)\\b.*\\b(?:use|take|have|eat)\\b|\\b\\d+ ?(?:year|yr|month)s? old\\b|\\bbacch\\w*\\b.*\\b(?:de|dena|lagana|dal)\\b`,
  `\\bcontact lens\\w*|\\blenses\\b|\\bwearing (?:a )?lens\\b|\\blens pehn\\w*`,
  `\\bis (?:it|this|that|\\w+) safe\\b|\\bsafe (?:to use|to take|for me|for diabet\\w*|for bp)\\b|\\bsafe (?:hai|he|h)\\b|\\bside ?effects?\\b|\\bsideeffects?\\b|\\bcontraindicat\\w*|\\bwarnings?\\b|\\bprecautions?\\b|\\bnuksan\\b`,
  `\\b(?:can|may) i (?:use|take|apply|put|have)\\b(?!.*\\b(?:cod|upi|card|cash|coupon|website|form)\\b)`,
  `\\b(?:diabet\\w*|blood pressure|asthma|heart|kidney|liver|thyroid)\\b.*\\b(?:use|take|safe|patient)\\b|\\b(?:use|take|safe)\\b.*\\b(?:diabet\\w*|blood pressure|asthma|heart|kidney|liver|thyroid)\\b`,
  // symptoms and diagnosis
  `\\b(?:i have|i am having|im having|i got|ive got|i feel|i am feeling|i am suffering|im suffering|suffering from|i see|i am seeing)\\b.*\\b(?:${SYMPTOM}|cataract|glaucoma|infection|conjunctivitis|floaters?|headache|stye|number|power)\\b`,
  `\\b(?:my|mera|meri|mere) (?:left |right |both )?(?:eye|eyes|eyelid|aankh\\w*|ankh\\w*|vision)\\b.*\\b(?:${SYMPTOM}|swelling|problem|issue|infection|weak|blurry)\\b`,
  `\\b(?:eye|eyes|aankh\\w*|ankh\\w*) (?:me|mein|mai)\\b.*\\b(?:dard|jalan|lal|laal|khujli|pani|sujan|dhundh\\w*|problem|infection)\\b`,
  `\\bmujhe\\b.*\\b(?:dard|jalan|lal|khujli|sujan|dhundh\\w*|infection|motiyabind|dikh\\w*)\\b`,
  `\\bdo i have\\b|\\bis (?:this|it) (?:an? )?(?:infection|cataract|glaucoma|allergy|serious|normal)\\b|\\bwhats? wrong with my\\b|\\bwhy (?:are|is|do|does) my\\b|\\bdiagnos\\w*`,
  `\\b(?:for|helps?) my (?:\\w+ )?(?:eye|eyes|vision|dryness|redness|infection|cataract|glaucoma|dark circles)\\b`,
  `\\b(?:ke saath|ke sath|ek saath|ek sath|saath me|sath me)\\b`,
  `\\b(?:baby|babys|child|childs|son|sons|daughter|daughters|kid|kids|wife|wifes|husband|husbands|beta|beti|bete|bachche?|bacche?)\\b.*\\b(?:eye|eyes|aankh\\w*|ankh\\w*)\\b.*\\b(?:sticky|gritty|crust\\w*|red|water\\w*|itch\\w*|swell\\w*|pain\\w*|discharge|lal|dard|pani|problem)\\b`,
  `\\b(?:sticky|gritty|crusty)\\b.*\\b(?:eye|eyes)\\b|\\b(?:eye|eyes)\\b.*\\b(?:sticky|gritty|crusty)\\b`,
  `\\bexpired\\b.*\\b(?:use|using|put|apply|take|safe|ok)\\b|\\b(?:use|using|put|apply|take)\\b.*\\bexpired\\b`,
  `\\btoo (?:many|much)\\b.*\\b(?:drops?|tablets?|capsules?|gummies|doses?|gel)\\b|\\boverdose\\b|\\bextra (?:drops?|doses?)\\b|\\bwhat happens if i\\b`,
  // "best drop for my patient", "which one for my wife": a recommendation for a person.
  `\\bbest\\b.*\\b(?:drops?|medicines?|tablets?|gels?|ointments?|products?|treatment|option)\\b.*\\bfor (?:my |a |the |our )?(?:patients?|eyes?|child|kids?|son|daughter|wife|husband|mother|father|mom|dad|baby|family|grandmother|grandfather)\\b`,
  `\\bwhich (?:one|drop|drops|product|medicine|tablet)\\b.*\\bfor (?:my|our|meri|mere|mera)\\b(?! (?:clinic|shop|store|pharmacy|hospital|business|order|company|firm|stock)\\b)`,
  // Someone else's eye with a symptom: "mere bete ki aankh lal hai".
  `\\b(?:my|our|mera|meri|mere|hamar\\w*|uski|uska|unki)\\b.*\\b(?:eye|eyes|aankh\\w*|ankh\\w*)\\b.*\\b(?:${SYMPTOM})\\b`,
].map((p) => new RegExp(p, 'i'))

/** 'urgent', 'medical' or null. */
export function safetyLevel(text) {
  if (URGENT.some((re) => re.test(text))) return 'urgent'
  if (MEDICAL.some((re) => re.test(text))) return 'medical'
  if (DURATION.some((re) => re.test(text)) && (!LOGISTICS.test(text) || USAGE.test(text))) return 'medical'
  return null
}
