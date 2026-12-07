# Design Document: Website Redesign — Arkion / R'Keon Life Sciences

## Overview

The Arkion / R'Keon Life Sciences website is being repositioned from a combined marketing-and-e-commerce site into a pure **marketing hub**. All product sales are delegated to the external Shopify store at `store.arkion.com`. This redesign touches every public-facing page and several shared components: the navigation header, homepage, shop landing page, about page, and careers form. The existing React + Vite + TypeScript + Tailwind CSS v4 codebase is preserved; no routing library or build-system change is required.

The core goals are: (1) remove all "Buy Now" / cart / e-commerce mechanics from the main site, (2) redirect product interest to `store.arkion.com` via clear outbound links, (3) elevate brand storytelling (50-year legacy, quality certifications, vision/mission), and (4) simplify the careers form to capture the fields specified in the meeting notes and email submissions.

---

## Architecture

```mermaid
graph TD
    subgraph Main Site [rkeon.com — Marketing Hub]
        A[App.tsx — Router] --> H[HomePage]
        A --> AB[AboutPage]
        A --> SH[ShopPage — Redesigned]
        A --> Q[QualityPage]
        A --> C[CareersPage — Simplified Form]
        A --> CO[ContactPage]
        A --> HDR[SiteHeader — Renamed Shop]
        A --> FTR[SiteFooter]
    end

    subgraph Removed Components
        CART[CartDrawer — Removed]
        MODAL[ProductDetailModal — Removed]
    end

    subgraph External
        SHOPIFY[store.arkion.com — Shopify]
    end

    SH -->|All CTA links| SHOPIFY
    HDR -->|Shop menu item| SHOPIFY
    H -->|Category cards| SHOPIFY
    CART -.->|Deleted| X[ ]
    MODAL -.->|Deleted| X
```

```mermaid
graph LR
    subgraph HomePage Sections
        HeroLegacy[Hero — 50-Year Legacy]
        MetricsRow[Key Metrics Row]
        QualitySection[Quality & Compliance]
        PatientFirst[Patient First]
        PartnerWithArkin[Partner with Arkin CTA]
        Certificates[Company Certificates Section]
        CategoryCards[Product Category Cards → store.arkion.com]
    end

    subgraph Removed from HomePage
        TherapeuticFocus[Therapeutic Focus Section — Removed]
        FeaturedProducts[Featured Products Grid — Removed]
        CareerCTA[Careers at Arkin CTA → renamed Partner with Arkin]
    end
```

---

## Sequence Diagrams

### User Navigates to Shop

```mermaid
sequenceDiagram
    participant U as User
    participant HDR as SiteHeader
    participant SH as ShopPage
    participant EXT as store.arkion.com

    U->>HDR: Clicks "Shop" nav item
    HDR->>EXT: window.open(SHOPIFY_STORE_URL, '_blank')
    Note over HDR,EXT: Redirects directly — ShopPage no longer default for "Shop" nav

    U->>SH: Navigates to /shop internally
    SH->>U: Renders marketing ShopPage (banners, categories, Why Arkin)
    U->>SH: Clicks any category or CTA
    SH->>EXT: Outbound link to store.arkion.com
```

### User Submits Careers Form

```mermaid
sequenceDiagram
    participant U as User
    participant CP as CareersPage
    participant EMAIL as mailto: handler

    U->>CP: Fills form (Name, Role, City, Experience, Brief, Resume)
    U->>CP: Clicks Submit
    CP->>CP: Validate required fields
    alt Validation passes
        CP->>EMAIL: Construct mailto: href with form data as body
        EMAIL->>U: Opens native email client with pre-filled message
        CP->>U: Shows success confirmation
    else Validation fails
        CP->>U: Inline error message
    end
```

### Category Card Click on Homepage

```mermaid
sequenceDiagram
    participant U as User
    participant HP as HomePage
    participant EXT as store.arkion.com

    U->>HP: Clicks a product category card (e.g. "Caps")
    HP->>EXT: Opens store.arkion.com/collections/{category-handle}
    Note over HP,EXT: All category links open in new tab
```

---

## Components and Interfaces

### 1. SiteHeader (Modified)

**Purpose**: Top navigation bar. The "Shop" menu item now links directly to `store.arkion.com` instead of routing to the internal `/shop` page. Cart icon and cart-related state are removed.

**Interface**:
```typescript
interface SiteHeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

// NAV_ITEMS change: 'shop' entry becomes an external link
type NavItem =
  | { label: string; route: AppRoute; external?: false }
  | { label: string; href: string; external: true };

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', route: 'home' },
  { label: 'About Us', route: 'about' },
  { label: 'Shop', href: COMPANY_INFO.storeUrl, external: true },
  { label: 'Quality & R&D', route: 'quality' },
  { label: 'Careers', route: 'careers' },
];
```

**Responsibilities**:
- Render logo, navigation links, and "Contact Us" CTA
- For the "Shop" item: render an `<a>` targeting `store.arkion.com` with `target="_blank" rel="noopener noreferrer"`
- Remove all cart icon, cart count badge, and CartDrawer-related state

---

### 2. HomePage (Heavily Modified)

**Purpose**: Marketing hero page highlighting the 50-year legacy, quality, and company values. No product listings or "Buy Now" buttons.

**Interface**:
```typescript
interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

interface CategoryCard {
  title: string;        // e.g. "Caps"
  subtitle: string;     // e.g. "Eye drops & specialty caps"
  storeUrl: string;     // e.g. "https://store.arkion.com/collections/caps"
  image?: string;
}
```

**Responsibilities**:
- Section 1 — Hero: Display 50-year legacy headline; remove "Shop All Formulations" button; keep "Our 50-Year Legacy" CTA navigating to `/about`
- Section 2 — Key Metrics: Retain existing `KEY_METRICS` row (1973, 85+, 12+, WHO·GMP)
- Section 3 — **Remove** "Therapeutic Focus" section entirely
- Section 4 — **Remove** "Featured Products" grid entirely
- Section 5 — Quality & Compliance: Retain and visually emphasize (larger heading, prominent checklist)
- Section 6 — Patient First: Retain and visually emphasize
- Section 7 — **Rename** "Career at Arkin" CTA section to "Partner with Arkin"; update button label and copy
- Section 8 — **New** Company Certificates section: Grid of accreditation badges (WHO-GMP, DCGI, Sterile GMP)
- Section 9 — **New** Product Category Cards: Display categories (e.g. "Caps," "Syrup") as clickable cards that open `store.arkion.com` in a new tab

---

### 3. ShopPage (Redesigned)

**Purpose**: Marketing-only shop landing page with banners, category showcase, and "Why Arkin" section. No product catalog, filters, cart, or "Add to Bag" buttons.

**Interface**:
```typescript
interface ShopPageProps {
  onNavigate: (route: AppRoute) => void;
  // initialCategory and TherapeuticCategory props removed
}

interface ShopCategoryBanner {
  title: string;
  description: string;
  image: string;
  storeUrl: string;   // direct link to Shopify collection
}

interface WhyArkinPoint {
  icon: React.ReactNode;
  heading: string;
  body: string;
}
```

**Responsibilities**:
- Remove: entire product catalog, filter controls, search bar, `CartDrawer`, `ProductDetailModal`, cart state, `handleAddToCart`, `handleUpdateQty`, `handleRemoveItem`
- Add: Hero banner with headline and "Shop at store.arkion.com" CTA button (external link)
- Add: Category showcase grid — each card links to the corresponding Shopify collection
- Add: "Why Arkin" section with 3–4 quality/trust points (WHO-GMP, 50-year legacy, DCGI approved, pan-India availability)
- All buttons and links open `store.arkion.com` in a new tab

---

### 4. AboutPage (Modified)

**Purpose**: Company story, vision/mission, and milestones. Contact Headquarters section removed.

**Interface**:
```typescript
interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}
```

**Responsibilities**:
- Increase visual prominence of Vision & Mission cards (larger font, stronger border or background tint)
- Make "Milestones Since 1973" section more prominent: larger year numbers, timeline connector lines, full-width layout on desktop
- **Remove** "Contact Headquarters" button from the bottom CTA row; retain "Visit R'Keon Shop" button, retargeted to `store.arkion.com`

---

### 5. CareersPage (Simplified Form)

**Purpose**: Job interest form capturing essential candidate information and resume, submitted via email.

**Interface**:
```typescript
interface CareersPageProps {} // no props required

interface CareerFormState {
  fullName: string;
  functionRole: string;       // free-text role/function input
  contactNumber: string;
  currentCity: string;
  experience: string;         // e.g. "4 years"
  briefAbout: string;         // textarea
  resume: File | null;        // file input, .pdf/.doc/.docx
}

interface CareerFormErrors {
  fullName?: string;
  functionRole?: string;
  contactNumber?: string;
  currentCity?: string;
  resume?: string;
}
```

**Responsibilities**:
- **Remove**: role selection dropdown linked to `CAREER_TRACKS`, email field
- **Add**: `functionRole` text field ("Function / Role")
- **Add**: `currentCity` text field ("Current City")
- **Add**: `resume` file input accepting `.pdf`, `.doc`, `.docx`; max 5 MB client-side validation
- **Retain**: `fullName`, `contactNumber`, `experience`, `briefAbout`
- On submit: construct a `mailto:` link to `COMPANY_INFO.hrEmail` with form fields pre-populated in the email body; attach resume note (native mailto cannot attach files, so instruct user to attach manually or use FormData with an email API if available)
- Show success state after mailto opens

---

### 6. CartDrawer (Deleted)

Removed entirely. No cart state anywhere in the application.

---

### 7. ProductDetailModal (Deleted)

Removed entirely. Product detail is no longer surfaced on the main site.

---

## Data Models

### COMPANY_INFO additions

```typescript
// In src/data/rkeonData.ts — add storeUrl with full URL
export const COMPANY_INFO = {
  // ...existing fields...
  storeUrl: 'https://store.arkion.com',   // ensure full HTTPS URL
};
```

### New: HOME_CATEGORY_CARDS

```typescript
// New export in src/data/rkeonData.ts
export const HOME_CATEGORY_CARDS: {
  title: string;
  subtitle: string;
  storeHandle: string;  // Shopify collection handle
}[] = [
  { title: 'Caps',    subtitle: 'Specialty ophthalmic caps',   storeHandle: 'caps'    },
  { title: 'Syrup',   subtitle: 'Oral & ENT syrups',           storeHandle: 'syrup'   },
  { title: 'Tablets', subtitle: 'Nutritional & therapeutic',   storeHandle: 'tablets' },
  { title: 'Eye Drops', subtitle: 'Sterile ophthalmic drops',  storeHandle: 'eye-drops' },
  { title: 'Gummies', subtitle: 'Vision nutrition gummies',    storeHandle: 'gummies' },
  { title: 'Gels',    subtitle: 'Under-eye & topical gels',    storeHandle: 'gels'    },
];
// Each card links to: `${COMPANY_INFO.storeUrl}/collections/${storeHandle}`
```

### New: COMPANY_CERTIFICATES

```typescript
// New export in src/data/rkeonData.ts
export const COMPANY_CERTIFICATES: {
  title: string;
  body: string;
}[] = [
  { title: 'WHO-GMP Certified',         body: 'Manufacturing validated to World Health Organization Good Manufacturing Practice standards.' },
  { title: 'DCGI Approved Formulations', body: 'All formulations approved by the Drugs Controller General of India.' },
  { title: 'Sterile GMP Compliant',     body: 'Cleanroom vial filling under aseptic sterile GMP protocols.' },
];
```

### Updated: CareerFormState

```typescript
// Replaces existing careers form state in CareersPage.tsx
interface CareerFormState {
  fullName: string;        // required
  functionRole: string;    // required — replaces role dropdown
  contactNumber: string;   // required
  currentCity: string;     // required
  experience: string;      // optional
  briefAbout: string;      // optional textarea
  resume: File | null;     // optional file, validated client-side
}
```

**Validation Rules**:
- `fullName`: non-empty string
- `functionRole`: non-empty string
- `contactNumber`: matches `/^[+\d\s\-()]{7,15}$/`
- `currentCity`: non-empty string
- `resume` (if provided): file extension in `['.pdf', '.doc', '.docx']`; size ≤ 5 MB

---

## Algorithmic Pseudocode

### Algorithm: Shop Nav Item Click

```typescript
function handleShopNavClick(item: NavItem, event: React.MouseEvent): void {
  // Precondition: item is a valid nav item
  if (item.external === true) {
    event.preventDefault();
    window.open(item.href, '_blank', 'noopener,noreferrer');
    // Postcondition: external store opens in new tab; internal route unchanged
    return;
  }
  event.preventDefault();
  setMobileMenuOpen(false);
  onNavigate(item.route);
  // Postcondition: internal route updated, mobile menu closed
}
```

**Preconditions**: `item` is well-formed; event is a valid click event
**Postconditions**: External items open in a new tab without changing `currentRoute`; internal items invoke `onNavigate`

---

### Algorithm: Careers Form Submit

```typescript
function handleCareersSubmit(
  state: CareerFormState,
  hrEmail: string
): { success: boolean; errors: CareerFormErrors } {
  // Step 1: Validate required fields
  const errors: CareerFormErrors = {};

  if (!state.fullName.trim())     errors.fullName     = 'Full name is required.';
  if (!state.functionRole.trim()) errors.functionRole = 'Function / Role is required.';
  if (!state.contactNumber.trim() || !/^[+\d\s\-()]{7,15}$/.test(state.contactNumber.trim()))
                                  errors.contactNumber = 'Enter a valid contact number.';
  if (!state.currentCity.trim())  errors.currentCity  = 'Current city is required.';

  // Step 2: Validate optional resume
  if (state.resume !== null) {
    const allowedExts = ['.pdf', '.doc', '.docx'];
    const ext = state.resume.name.slice(state.resume.name.lastIndexOf('.')).toLowerCase();
    if (!allowedExts.includes(ext)) errors.resume = 'Please upload a PDF or Word document.';
    if (state.resume.size > 5 * 1024 * 1024) errors.resume = 'Resume must be under 5 MB.';
  }

  if (Object.keys(errors).length > 0) return { success: false, errors };

  // Step 3: Construct mailto body
  const body = [
    `Full Name: ${state.fullName}`,
    `Function / Role: ${state.functionRole}`,
    `Contact Number: ${state.contactNumber}`,
    `Current City: ${state.currentCity}`,
    `Experience: ${state.experience || 'Not provided'}`,
    `About: ${state.briefAbout || 'Not provided'}`,
    state.resume ? `Resume: Please see attached file — ${state.resume.name}` : '',
  ].filter(Boolean).join('\n');

  const subject = encodeURIComponent(`Career Application — ${state.functionRole} — ${state.fullName}`);
  const mailtoHref = `mailto:${hrEmail}?subject=${subject}&body=${encodeURIComponent(body)}`;

  // Step 4: Open mailto (opens native email client)
  window.location.href = mailtoHref;

  // Postcondition: Native email client opens; form state considered submitted
  return { success: true, errors: {} };
}
```

**Preconditions**: `state` is defined; `hrEmail` is a valid email string
**Postconditions**:
- If errors: returns `{ success: false, errors }` with at least one field populated
- If valid: opens `mailto:` link; returns `{ success: true, errors: {} }`
- No side effects on form state (caller is responsible for resetting state)

**Loop Invariants**: N/A (no loops; linear validation)

---

### Algorithm: Category Card External Link

```typescript
function buildStoreCollectionUrl(
  baseStoreUrl: string,
  storeHandle: string
): string {
  // Precondition: baseStoreUrl is a valid HTTPS URL; storeHandle is a non-empty slug
  const normalizedBase = baseStoreUrl.replace(/\/$/, '');
  return `${normalizedBase}/collections/${storeHandle}`;
  // Postcondition: returns a fully-qualified Shopify collection URL
}
```

**Preconditions**: `baseStoreUrl` starts with `https://`; `storeHandle` is a URL-safe slug
**Postconditions**: Result is a valid URL of the form `https://store.arkion.com/collections/{handle}`

---

## Key Functions with Formal Specifications

### `SiteHeader` — `renderNavItem(item: NavItem)`

```typescript
function renderNavItem(item: NavItem, currentRoute: AppRoute): JSX.Element
```

**Preconditions**:
- `item` is a well-typed `NavItem` (either internal with `route` or external with `href`)
- `currentRoute` is a valid `AppRoute`

**Postconditions**:
- If `item.external === true`: renders `<a href={item.href} target="_blank" rel="noopener noreferrer">`; active indicator never shown
- If `item.external !== true`: renders internal anchor; active indicator shown when `currentRoute === item.route`
- No mutations to `currentRoute` during render

---

### `CareersPage` — `handleFileChange(e: React.ChangeEvent<HTMLInputElement>)`

```typescript
function handleFileChange(e: React.ChangeEvent<HTMLInputElement>): void
```

**Preconditions**: `e.target.files` may be null or contain 0–N files

**Postconditions**:
- If a file is selected: `resume` state is set to `e.target.files[0]`; file extension and size are validated immediately; error shown inline if invalid
- If no file is selected: `resume` state is set to `null`; no error shown

---

### `HomePage` — `renderCertificateGrid(certs: typeof COMPANY_CERTIFICATES)`

```typescript
function renderCertificateGrid(
  certs: { title: string; body: string }[]
): JSX.Element
```

**Preconditions**: `certs` is a non-empty array

**Postconditions**:
- Renders a responsive grid (1 col mobile, 3 col desktop) of certificate cards
- Each card displays `title` as heading and `body` as paragraph
- No external links; purely presentational

---

## Example Usage

### Opening the Shopify store from the header

```typescript
// SiteHeader.tsx — revised nav item rendering
{NAV_ITEMS.map((item) => {
  if ('external' in item && item.external) {
    return (
      <a
        key={item.label}
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className="relative py-2 whitespace-nowrap text-[#554F56] hover:text-[#1D1B1E]"
      >
        {item.label}
      </a>
    );
  }
  const isActive = currentRoute === item.route;
  return (
    <a
      key={item.route}
      href={ROUTE_PATHS[item.route]}
      onClick={(e) => { e.preventDefault(); handleLinkClick(item.route); }}
      className={`relative py-2 whitespace-nowrap ${isActive ? 'text-[#7A245E] font-semibold' : 'text-[#554F56] hover:text-[#1D1B1E]'}`}
    >
      {item.label}
      {isActive && <span aria-hidden="true" className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#A6873E]" />}
    </a>
  );
})}
```

### Homepage category card linking to Shopify

```typescript
// HomePage.tsx — new category cards section
{HOME_CATEGORY_CARDS.map((card) => (
  <a
    key={card.storeHandle}
    href={buildStoreCollectionUrl(COMPANY_INFO.storeUrl, card.storeHandle)}
    target="_blank"
    rel="noopener noreferrer"
    className="rounded-xl border border-[#E7DFE4] bg-white p-5 hover:border-[#7A245E]/50 hover:shadow-sm transition-all"
  >
    <p className="text-base font-bold text-[#1D1B1E]">{card.title}</p>
    <p className="mt-1 text-xs text-[#554F56]">{card.subtitle}</p>
    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#7A245E]">
      Shop Now <ArrowRight className="h-3.5 w-3.5" />
    </span>
  </a>
))}
```

### Careers form file input

```typescript
// CareersPage.tsx — resume file field
<div>
  <label htmlFor="career-resume" className="block text-xs font-medium text-[#1D1B1E]">
    Attach Resume <span className="text-[#554F56] font-normal">(PDF or Word, max 5 MB)</span>
  </label>
  <input
    id="career-resume"
    type="file"
    accept=".pdf,.doc,.docx"
    onChange={handleFileChange}
    className="mt-1.5 w-full text-sm text-[#554F56] file:mr-4 file:rounded-md file:border file:border-[#E7DFE4] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[#1D1B1E] hover:file:border-[#7A245E]"
  />
  {errors.resume && <p className="mt-1 text-xs text-red-700">{errors.resume}</p>}
</div>
```

---

## Correctness Properties

1. **No internal product cart**: For all pages in the redesigned site, there must be zero instances of `CartDrawer`, `addToCart`, or cart state (`cartItems`). All shopping actions route to `store.arkion.com`.

2. **Shop nav externalizes**: For every render of `SiteHeader`, the "Shop" nav item must have `target="_blank"` pointing to `store.arkion.com`; it must never trigger `onNavigate('shop')`.

3. **Category cards link correctly**: For every `HomeCategoryCard` rendered, the computed `href` must equal `https://store.arkion.com/collections/{storeHandle}`, where `storeHandle` is a non-empty slug.

4. **Careers form required fields**: The form submit handler must return `success: false` with a non-empty `errors` object whenever any of `fullName`, `functionRole`, `contactNumber`, or `currentCity` is empty or whitespace-only.

5. **Resume file validation**: If a file is attached with an extension outside `['.pdf', '.doc', '.docx']` or with a size > 5 MB, `errors.resume` must be set and form submission must be blocked.

6. **Removed sections absent**: `HomePage` must contain no reference to `THERAPEUTIC_FOCUSES`, `PRODUCT_CATALOG`, or `featuredProducts`. `AboutPage` must render no "Contact Headquarters" button. `ShopPage` must render no `filteredProducts`, `cartItems`, or `ProductDetailModal`.

7. **Heading hierarchy**: On every redesigned page, `h1` font-size must exceed `h2` font-size, which must exceed `h3` font-size, as enforced by Tailwind class ordering (`text-3xl`+ for h1, `text-2xl` for h2, `text-base`/`text-lg` for h3).

---

## Error Handling

### External Link Failures

**Condition**: `store.arkion.com` is unreachable or returns an error page.
**Response**: The main site has no dependency on the Shopify store being available. All links open a new tab; the main site remains fully functional.
**Recovery**: Not applicable — the main site is stateless with respect to the Shopify store.

### Careers Form — Email Client Not Available

**Condition**: User's device has no default email client configured; `mailto:` link fails silently.
**Response**: After the submit attempt, display the HR email address (`hr@rkeon.com`) visibly in the success state with a "Copy email address" fallback.
**Recovery**: User can manually compose an email using the displayed address.

### Resume File Too Large or Wrong Format

**Condition**: User selects a file with an unsupported extension or exceeding 5 MB.
**Response**: Inline validation error displayed immediately below the file input; form submit button disabled until resolved.
**Recovery**: User clears the file input and selects a valid file.

### Missing Required Form Fields

**Condition**: User submits the careers form with one or more required fields empty.
**Response**: Specific per-field error messages shown inline; form does not trigger `mailto:`.
**Recovery**: User fills in the highlighted fields and resubmits.

---

## Testing Strategy

### Unit Testing Approach

Each modified component should be tested in isolation:

- `SiteHeader`: Confirm "Shop" nav item renders as an `<a>` with `target="_blank"` and `href` containing `store.arkion.com`; confirm no cart state or CartDrawer import
- `HomePage`: Confirm `THERAPEUTIC_FOCUSES` and `PRODUCT_CATALOG` are not referenced; confirm `HOME_CATEGORY_CARDS` renders with correct external hrefs; confirm certificates section renders
- `ShopPage`: Confirm no `filteredProducts`, no `CartDrawer`, no `ProductDetailModal`; confirm all CTAs are external links
- `AboutPage`: Confirm "Contact Headquarters" button is absent; confirm Vision/Mission cards render
- `CareersPage`: Unit test `handleCareersSubmit` with valid and invalid inputs; test file validation logic

### Property-Based Testing Approach

**Property Test Library**: fast-check

Properties to verify:
- For any non-empty `storeHandle` string, `buildStoreCollectionUrl` always returns a string starting with `https://store.arkion.com/collections/`
- For any `CareerFormState` where `fullName`, `functionRole`, `contactNumber`, or `currentCity` is empty/whitespace, `handleCareersSubmit` always returns `success: false`
- For any valid `CareerFormState` (all required fields non-empty, valid phone, valid or null resume), `handleCareersSubmit` always returns `success: true`
- For any file with extension not in `['.pdf', '.doc', '.docx']`, the resume validator always returns an error string

### Integration Testing Approach

- Render the full `App` and verify clicking the "Shop" nav item does not change `currentRoute`
- Render `CareersPage` and verify the form submit with valid inputs calls `window.location.href` with a `mailto:` URI containing all form fields
- Verify no component tree in the redesigned app imports `CartDrawer` or `ProductDetailModal`

---

## Performance Considerations

- Removing `CartDrawer`, `ProductDetailModal`, and the full `PRODUCT_CATALOG` render from `ShopPage` significantly reduces the initial JS payload and DOM node count for the shop page.
- `HOME_CATEGORY_CARDS` and `COMPANY_CERTIFICATES` are small static arrays; no memoization is needed.
- External links to `store.arkion.com` are plain `<a>` tags; no async requests are made from the main site.
- The careers form uses `window.location.href = mailtoHref` which is synchronous and requires no network call.

---

## Security Considerations

- All external links to `store.arkion.com` must use `rel="noopener noreferrer"` to prevent tab-napping.
- The `mailto:` body must have all user-supplied values passed through `encodeURIComponent` to prevent header injection.
- Resume file validation is client-side only. If a backend email API is added in future, server-side MIME type validation must be enforced separately.
- No API keys, tokens, or environment variables are introduced by this redesign.

---

## Dependencies

| Dependency | Version | Role |
|---|---|---|
| React | Existing | UI rendering |
| TypeScript | Existing | Type safety |
| Tailwind CSS v4 | Existing | Styling |
| Vite | Existing | Build tool |
| lucide-react | Existing | Icons |
| fast-check | To install (dev) | Property-based tests |

**Files to Delete**:
- `src/components/CartDrawer.tsx`
- `src/components/ProductDetailModal.tsx`

**Files to Modify**:
- `src/components/SiteHeader.tsx`
- `src/pages/HomePage.tsx`
- `src/pages/ShopPage.tsx`
- `src/pages/AboutPage.tsx`
- `src/pages/CareersPage.tsx`
- `src/data/rkeonData.ts`
- `src/App.tsx`
- `src/types.ts`
