import { useMemo, useState } from 'react';
import {
  Search,
  ShoppingBag,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  RotateCcw,
  ShieldCheck,
  Truck,
  Award,
  Tag,
  ArrowRight,
} from 'lucide-react';
import {
  AppRoute,
  CartItem,
  DosageForm,
  HealthConcern,
  ProductItem,
  TherapeuticCategory,
  TherapeuticTag,
} from '../types';
import {
  BRAND_ASSETS,
  DOSAGE_FORMS,
  PRODUCT_CATALOG,
  THERAPEUTIC_CATEGORIES,
} from '../data/rkeonData';
import { ResilientImage } from '../components/ResilientImage';

interface ShopPageProps {
  initialCategory?: TherapeuticCategory;
  onNavigate: (route: AppRoute) => void;
  onViewProduct: (productId: string) => void;
  cartItems: CartItem[];
  onAddToCart: (product: ProductItem, qty: number) => void;
  onOpenCart: () => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

// ── Sidebar filter data ──────────────────────────────────────────────────────
const FORMULATION_FILTERS: DosageForm[] = [
  'Eye Drops',
  'Gels & Ointments',
  'Tablets & Capsules',
  'Gummies',
];

const THERAPEUTIC_TAGS: TherapeuticTag[] = [
  'Anti Glaucoma',
  'Antiallergic',
  'Antibiotics',
  'Childhood Myopia',
  'Dietary Supplement',
  'Lubricant',
  'Multivitamin',
  'Mydriatic & Cycloplegic',
  'NSAID',
  'Steroid',
  'Under Eye Gel',
];

const HEALTH_CONCERNS: HealthConcern[] = [
  'Cataract',
  'Dry Eye',
  'Eye Redness',
  'Glaucoma',
  'Infection',
];

// ── Helpers ───────────────────────────────────────────────────────────────────
function discountPct(mrp: number, price: number) {
  return mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
}

// ── Accordion section ─────────────────────────────────────────────────────────
function FilterSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#E7DFE4] pb-4 mb-4 last:border-b-0 last:mb-0 last:pb-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-1 text-sm font-semibold text-[#1D1B1E] cursor-pointer"
      >
        {title}
        {open ? (
          <ChevronUp className="h-4 w-4 text-[#554F56]" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[#554F56]" />
        )}
      </button>
      {open && <div className="mt-3 space-y-2">{children}</div>}
    </div>
  );
}

function FilterCheckbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group">
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
          checked
            ? 'bg-[#7A245E] border-[#7A245E]'
            : 'border-[#C8B8C4] group-hover:border-[#7A245E]'
        }`}
        onClick={onChange}
      >
        {checked && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
      </span>
      <span
        className={`text-xs leading-tight ${checked ? 'text-[#7A245E] font-semibold' : 'text-[#554F56]'}`}
        onClick={onChange}
      >
        {label}
      </span>
    </label>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export function ShopPage({ initialCategory = 'All', onNavigate, onViewProduct, cartItems, onAddToCart, onOpenCart }: ShopPageProps) {
  // Filters
  const [selectedCategory, setSelectedCategory] = useState<TherapeuticCategory>(initialCategory);
  const [selectedForms, setSelectedForms] = useState<Set<DosageForm>>(new Set());
  const [selectedTags, setSelectedTags] = useState<Set<TherapeuticTag>>(new Set());
  const [selectedConcerns, setSelectedConcerns] = useState<Set<HealthConcern>>(new Set());
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Mobile sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ── Toggle helpers ────────────────────────────────────────────────────────
  function toggleForm(f: DosageForm) {
    setSelectedForms((prev) => {
      const n = new Set(prev);
      n.has(f) ? n.delete(f) : n.add(f);
      return n;
    });
  }
  function toggleTag(t: TherapeuticTag) {
    setSelectedTags((prev) => {
      const n = new Set(prev);
      n.has(t) ? n.delete(t) : n.add(t);
      return n;
    });
  }
  function toggleConcern(c: HealthConcern) {
    setSelectedConcerns((prev) => {
      const n = new Set(prev);
      n.has(c) ? n.delete(c) : n.add(c);
      return n;
    });
  }

  const activeFilterCount =
    (selectedCategory !== 'All' ? 1 : 0) +
    selectedForms.size +
    selectedTags.size +
    selectedConcerns.size;

  function resetAll() {
    setSelectedCategory('All');
    setSelectedForms(new Set());
    setSelectedTags(new Set());
    setSelectedConcerns(new Set());
    setSortBy('featured');
    setSearchQuery('');
  }

  // ── Filtered & sorted list ────────────────────────────────────────────────
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCT_CATALOG.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedForms.size > 0 && !selectedForms.has(item.dosageForm)) return false;
      if (
        selectedTags.size > 0 &&
        !item.therapeuticTags.some((t) => selectedTags.has(t))
      )
        return false;
      if (
        selectedConcerns.size > 0 &&
        !item.healthConcerns.some((c) => selectedConcerns.has(c))
      )
        return false;
      if (
        q &&
        !item.brandName.toLowerCase().includes(q) &&
        !item.composition.toLowerCase().includes(q) &&
        !item.concern.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q)
      )
        return false;
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'name-asc')
      return [...list].sort((a, b) => a.brandName.localeCompare(b.brandName));
    return [...list].sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
    );
  }, [selectedCategory, selectedForms, selectedTags, selectedConcerns, sortBy, searchQuery]);

  // ── Cart helpers ──────────────────────────────────────────────────────────
  function handleAddToCart(product: ProductItem, quantity = 1) {
    // Rx products need a prescription upload, which lives on the product page.
    if (product.prescriptionType === 'Rx · Prescription') {
      onViewProduct(product.id);
      return;
    }
    onAddToCart(product, quantity);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((cur) => (cur === product.id ? null : cur));
    }, 1200);
  }

  const totalBagCount = cartItems.reduce((s, i) => s + i.quantity, 0);
  const totalBagAmount = cartItems.reduce((s, i) => s + i.product.price * i.quantity, 0);

  // ── Category landing (shown when no category selected) ───────────────────
  const BY_FORMULATION = [
    { label: 'Eye Drops',          subtitle: 'Sterile ophthalmic drops',           category: 'Dry Eye & Lubricants' as TherapeuticCategory },
    { label: 'Gels & Ointments',   subtitle: 'Under-eye gels & ophthalmic ointments', category: 'Under-Eye & Aesthetics' as TherapeuticCategory },
    { label: 'Tablets & Capsules', subtitle: 'Nutritional & therapeutic tablets',  category: 'Ocular Nutrition & Wellness' as TherapeuticCategory },
    { label: 'Gummies',            subtitle: 'Vision nutrition gummies',            category: 'Ocular Nutrition & Wellness' as TherapeuticCategory },
  ];

  const BY_HEALTH_CONCERN = [
    { label: 'Cataract',    subtitle: 'Post-op & surgical recovery',    category: 'Post-Op & Pain Care' as TherapeuticCategory },
    { label: 'Glaucoma',    subtitle: 'IOP control & optic nerve care',  category: 'Glaucoma & Myopia' as TherapeuticCategory },
    { label: 'Infection',   subtitle: 'Antibiotics & antimicrobials',    category: 'Anti-Infectives' as TherapeuticCategory },
    { label: 'Eye Redness', subtitle: 'Antiallergic & decongestant drops', category: 'Anti-Allergic' as TherapeuticCategory },
    { label: 'Dry Eye',     subtitle: 'Lubricants & artificial tears',   category: 'Dry Eye & Lubricants' as TherapeuticCategory },
    { label: 'Under Eye',   subtitle: 'Brightening & periorbital care',  category: 'Under-Eye & Aesthetics' as TherapeuticCategory },
  ];

  const BY_THERAPEUTIC = [
    { label: 'Antibiotic',               category: 'Anti-Infectives' as TherapeuticCategory },
    { label: 'Anti Glaucoma',            category: 'Glaucoma & Myopia' as TherapeuticCategory },
    { label: 'Dietary Supplement',       category: 'Ocular Nutrition & Wellness' as TherapeuticCategory },
    { label: 'Lubricant',                category: 'Dry Eye & Lubricants' as TherapeuticCategory },
    { label: 'Antiallergic',             category: 'Anti-Allergic' as TherapeuticCategory },
    { label: 'Mydriatic & Cycloplegic',  category: 'Glaucoma & Myopia' as TherapeuticCategory },
    { label: 'NSAID',                    category: 'Post-Op & Pain Care' as TherapeuticCategory },
    { label: 'Steroid',                  category: 'Anti-Infectives' as TherapeuticCategory },
    { label: 'Under Eye Gel',            category: 'Under-Eye & Aesthetics' as TherapeuticCategory },
    { label: 'Multivitamin',             category: 'Ocular Nutrition & Wellness' as TherapeuticCategory },
    { label: 'ENT & Oral',               category: 'ENT & Oral Care' as TherapeuticCategory },
  ];

  if (selectedCategory === 'All') {
    return (
      <div className="bg-white min-h-screen">
        {/* Hero */}
        <div className="bg-[#FAF8F9] border-b border-[#E7DFE4]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7">
                <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">
                  R&apos;Keon Shop
                </p>
                <h1 className="mt-2 text-lg sm:text-xl font-semibold text-[#1D1B1E]">
                  Trusted Ophthalmic Formulations
                </h1>
                <p className="mt-3 text-sm text-[#554F56] max-w-lg leading-relaxed">
                  85+ clinically validated ophthalmic, nutrition &amp; ENT formulations backed by
                  50+ years of WHO-GMP manufacturing trust. Select a category to browse products.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  {[
                    { icon: ShieldCheck, text: 'WHO-GMP Certified' },
                    { icon: Tag,         text: 'DCGI Approved' },
                    { icon: Truck,       text: 'Pan-India Delivery' },
                    { icon: Award,       text: '50-Year Heritage' },
                  ].map(({ icon: Icon, text }) => (
                    <span key={text} className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DFE4] bg-white px-3 py-1 text-[11px] font-semibold text-[#1D1B1E]">
                      <Icon className="h-3.5 w-3.5 text-[#7A245E]" />
                      {text}
                    </span>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-[#E7DFE4] bg-white aspect-[16/7]">
                  <ResilientImage
                    src={BRAND_ASSETS.productBottles}
                    alt="R'Keon sterile ophthalmic products"
                    className="h-full w-full object-cover"
                    fallbackLabel="R'Keon Products"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-14">

          {/* By Formulation */}
          <div>
            <div className="mb-6">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">By Formulation</p>
              <h2 className="mt-1 text-lg font-semibold text-[#1D1B1E]">Browse by dosage form</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {BY_FORMULATION.map((tile) => (
                <button
                  key={tile.label}
                  type="button"
                  onClick={() => setSelectedCategory(tile.category)}
                  className="group text-left rounded-2xl border-2 border-[#E7DFE4] bg-white p-6 flex flex-col gap-2 hover:border-[#7A245E] hover:bg-[#F7F1F5] hover:shadow-md transition-all cursor-pointer"
                >
                  <p className="text-base font-bold text-[#1D1B1E] group-hover:text-[#7A245E] transition-colors">
                    {tile.label}
                  </p>
                  <p className="text-xs text-[#554F56]">{tile.subtitle}</p>
                  <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-[#7A245E]">
                    Browse <ArrowRight className="h-3 w-3" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* By Health Concern */}
          <div>
            <div className="mb-6">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">By Health Concern</p>
              <h2 className="mt-1 text-lg font-semibold text-[#1D1B1E]">Find products for your specific need</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {BY_HEALTH_CONCERN.map((tile) => (
                <button
                  key={tile.label}
                  type="button"
                  onClick={() => setSelectedCategory(tile.category)}
                  className="group text-left rounded-2xl border-2 border-[#E7DFE4] bg-white p-5 flex flex-col gap-2 hover:border-[#7A245E] hover:bg-[#F7F1F5] hover:shadow-md transition-all cursor-pointer"
                >
                  <p className="text-sm font-bold text-[#1D1B1E] group-hover:text-[#7A245E] transition-colors">
                    {tile.label}
                  </p>
                  <p className="text-xs text-[#554F56] leading-snug">{tile.subtitle}</p>
                </button>
              ))}
            </div>
          </div>

          {/* By Therapeutic Category */}
          <div>
            <div className="mb-6">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#7A245E]">By Therapeutic Category</p>
              <h2 className="mt-1 text-lg font-semibold text-[#1D1B1E]">Browse by clinical indication</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {BY_THERAPEUTIC.map((tile) => (
                <button
                  key={tile.label}
                  type="button"
                  onClick={() => setSelectedCategory(tile.category)}
                  className="rounded-full border-2 border-[#E7DFE4] bg-white px-5 py-2.5 text-sm font-semibold text-[#1D1B1E] hover:border-[#7A245E] hover:bg-[#F7F1F5] hover:text-[#7A245E] transition-all cursor-pointer"
                >
                  {tile.label}
                </button>
              ))}
            </div>
          </div>

          {/* Trust bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#E7DFE4] pt-10">
            {[
              { Icon: ShieldCheck, title: 'WHO-GMP & DCGI Quality Assured', body: '100% genuine formulations with full batch traceability.' },
              { Icon: Truck,       title: 'Free Pan-India Delivery Over ₹499', body: 'Cash on Delivery and prepaid across all Indian PIN codes.' },
              { Icon: Award,       title: 'Hospital & Clinic Bulk Orders', body: <><button type="button" onClick={() => onNavigate('contact')} className="font-semibold text-[#7A245E] hover:underline cursor-pointer">Contact our trade desk</button> for institutional rates.</> },
            ].map(({ Icon, title, body }) => (
              <div key={title} className="flex items-start gap-3.5">
                <Icon className="h-5 w-5 text-[#7A245E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#1D1B1E]">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#554F56]">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  const SidebarContent = (
    <div className="text-sm">
      {/* Category — By Formulation */}
      <FilterSection title="By Formulation">
        {FORMULATION_FILTERS.map((f) => (
          <FilterCheckbox
            key={f}
            label={f}
            checked={selectedForms.has(f)}
            onChange={() => toggleForm(f)}
          />
        ))}
      </FilterSection>

      {/* Therapeutic Category */}
      <FilterSection title="Therapeutic Category">
        {THERAPEUTIC_CATEGORIES.filter((c) => c !== 'All').map((c) => (
          <FilterCheckbox
            key={c}
            label={c}
            checked={selectedCategory === c}
            onChange={() =>
              setSelectedCategory((prev) => (prev === c ? 'All' : c))
            }
          />
        ))}
      </FilterSection>

      {/* Therapeutic Tags */}
      <FilterSection title="Therapy Type" defaultOpen={false}>
        {THERAPEUTIC_TAGS.map((t) => (
          <FilterCheckbox
            key={t}
            label={t}
            checked={selectedTags.has(t)}
            onChange={() => toggleTag(t)}
          />
        ))}
      </FilterSection>

      {/* By Health Concerns */}
      <FilterSection title="By Health Concern">
        {HEALTH_CONCERNS.map((c) => (
          <FilterCheckbox
            key={c}
            label={c}
            checked={selectedConcerns.has(c)}
            onChange={() => toggleConcern(c)}
          />
        ))}
      </FilterSection>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAll}
          className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#7A245E] hover:underline cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-white min-h-screen">

      <div className="bg-[#FAF8F9] border-b border-[#E7DFE4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-[#7A245E] uppercase tracking-widest">
                Official R&apos;Keon Store · Direct from Manufacturer
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#1D1B1E] text-balance leading-snug">
                Trusted Vision Care &amp;<br className="hidden sm:block" /> Ophthalmic Formulations
              </h1>
              <p className="mt-3 text-sm text-[#554F56] max-w-lg leading-relaxed">
                85+ clinically validated ophthalmic, nutrition &amp; ENT formulations backed by
                50+ years of WHO-GMP manufacturing trust.
              </p>
              {/* Trust badges row */}
              <div className="mt-5 flex flex-wrap gap-3">
                {[
                  { icon: ShieldCheck, text: 'WHO-GMP Certified' },
                  { icon: Tag,         text: 'DCGI Approved' },
                  { icon: Truck,       text: 'Pan-India Delivery' },
                  { icon: Award,       text: '50-Year Heritage' },
                ].map(({ icon: Icon, text }) => (
                  <span
                    key={text}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DFE4] bg-white px-3 py-1 text-[11px] font-semibold text-[#1D1B1E]"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#7A245E]" />
                    {text}
                  </span>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#E7DFE4] bg-white aspect-[16/7]">
                <ResilientImage
                  src={BRAND_ASSETS.productBottles}
                  alt="R'Keon sterile ophthalmic eye drops and specialty formulations"
                  className="h-full w-full object-cover"
                  fallbackLabel="R'Keon Products"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Category pill strip ─────────────────── */}
      <div className="border-b border-[#E7DFE4] bg-white sticky top-[64px] md:top-[80px] z-20 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto py-3 scrollbar-none no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="shrink-0 inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border border-[#E7DFE4] bg-white text-[#554F56] hover:border-[#7A245E] hover:text-[#7A245E]"
            >
              <ArrowRight className="h-3 w-3 rotate-180" />
              All Categories
            </button>
            {THERAPEUTIC_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer border ${
                    active
                      ? 'bg-[#7A245E] border-[#7A245E] text-white'
                      : 'border-[#E7DFE4] bg-white text-[#554F56] hover:border-[#7A245E] hover:text-[#7A245E]'
                  }`}
                >
                  {cat === 'All' ? 'All Products' : cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Main content: sidebar + grid ──────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8 items-start">

          {/* ── LEFT SIDEBAR (desktop) ──────────────────────────────────── */}
          <aside className="hidden lg:block w-56 xl:w-64 shrink-0 sticky top-[136px]">
            <div className="rounded-xl border border-[#E7DFE4] bg-white p-5">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-bold text-[#1D1B1E] flex items-center gap-1.5">
                  <SlidersHorizontal className="h-4 w-4 text-[#7A245E]" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#7A245E] text-[10px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </h2>
              </div>
              {SidebarContent}
            </div>
          </aside>

          {/* ── RIGHT: toolbar + grid ───────────────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#554F56]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products, molecules…"
                  aria-label="Search products"
                  className="w-full rounded-lg border border-[#E7DFE4] bg-white py-2.5 pl-9 pr-4 text-sm text-[#1D1B1E] placeholder:text-[#554F56]/60 focus:border-[#7A245E] focus:outline-none"
                />
              </div>

              {/* Mobile filter toggle */}
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 rounded-lg border border-[#E7DFE4] bg-white px-4 py-2.5 text-xs font-semibold text-[#1D1B1E] cursor-pointer"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#7A245E] text-[9px] text-white font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Result count */}
              <span className="text-xs text-[#554F56] tabular-nums ml-auto">
                {filteredProducts.length} of {PRODUCT_CATALOG.length} products
              </span>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-lg border border-[#E7DFE4] bg-white px-3 py-2.5 text-xs font-medium text-[#1D1B1E] focus:border-[#7A245E] focus:outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="name-asc">Name: A → Z</option>
              </select>

              {/* Cart bag */}
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex items-center gap-2 rounded-lg bg-[#7A245E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#581743] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="tabular-nums">
                  Bag ({totalBagCount}){totalBagAmount > 0 ? ` · ₹${totalBagAmount}` : ''}
                </span>
              </button>
            </div>

            {/* Active filter chips */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap gap-2 mb-5">
                {(selectedCategory as TherapeuticCategory) !== 'All' && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F1F5] border border-[#7A245E]/30 px-3 py-1 text-xs font-semibold text-[#7A245E]">
                    {selectedCategory}
                    <button onClick={() => setSelectedCategory('All')} className="cursor-pointer hover:text-[#581743]">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {[...selectedForms].map((f) => (
                  <span key={f} className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F1F5] border border-[#7A245E]/30 px-3 py-1 text-xs font-semibold text-[#7A245E]">
                    {f}
                    <button onClick={() => toggleForm(f)} className="cursor-pointer hover:text-[#581743]">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {[...selectedTags].map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F1F5] border border-[#7A245E]/30 px-3 py-1 text-xs font-semibold text-[#7A245E]">
                    {t}
                    <button onClick={() => toggleTag(t)} className="cursor-pointer hover:text-[#581743]">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {[...selectedConcerns].map((c) => (
                  <span key={c} className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F1F5] border border-[#7A245E]/30 px-3 py-1 text-xs font-semibold text-[#7A245E]">
                    {c}
                    <button onClick={() => toggleConcern(c)} className="cursor-pointer hover:text-[#581743]">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <button
                  onClick={resetAll}
                  className="text-xs text-[#554F56] underline cursor-pointer hover:text-[#7A245E]"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Product grid */}
            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-[#E7DFE4] bg-[#FAF8F9] p-16 text-center">
                <p className="text-base font-semibold text-[#1D1B1E]">No products match your filters</p>
                <p className="mt-1.5 text-sm text-[#554F56]">Try adjusting or clearing your selections.</p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#7A245E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#581743] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-4 sm:gap-5">
                {filteredProducts.map((product) => {
                  const pct = discountPct(product.mrp, product.price);
                  const isAdded = justAddedId === product.id;

                  return (
                    <article
                      key={product.id}
                      className="group rounded-2xl border border-[#E7DFE4] bg-white overflow-hidden flex flex-col transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 hover:border-[#7A245E]/40"
                    >


                      {/* Product image */}
                      <button
                        type="button"
                        onClick={() => onViewProduct(product.id)}
                        className="block w-full aspect-square overflow-hidden bg-[#FAF8F9] cursor-pointer"
                        aria-label={`View ${product.brandName}`}
                      >
                        <ResilientImage
                          src={product.image}
                          alt={product.brandName}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          fallbackLabel={product.brandName}
                        />
                      </button>

                      {/* Card body */}
                      <div className="flex flex-col flex-1 p-4">
                        {/* Category tag */}
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7A245E] truncate">
                          {product.category}
                        </p>

                        {/* Product name */}
                        <h3 className="mt-1 text-sm font-bold leading-snug text-[#1D1B1E] group-hover:text-[#7A245E] transition-colors line-clamp-2">
                          <button
                            type="button"
                            onClick={() => onViewProduct(product.id)}
                            className="text-left cursor-pointer"
                          >
                            {product.brandName}
                          </button>
                        </h3>

                        {/* Composition */}
                        <p className="mt-1 text-[11px] text-[#A6873E] font-medium line-clamp-1">
                          {product.composition}
                        </p>

                        {/* Pack size */}
                        <p className="mt-0.5 text-[11px] text-[#554F56]">{product.packSize}</p>

                        {/* Spacer */}
                        <div className="flex-1" />

                        {/* Price row */}
                        <div className="mt-3 flex items-baseline gap-1.5 flex-wrap">
                          <span className="text-base font-extrabold text-[#1D1B1E] tabular-nums">
                            ₹{product.price.toFixed(2)}
                          </span>
                          {product.mrp > product.price && (
                            <span className="text-xs text-[#554F56] line-through tabular-nums">
                              ₹{product.mrp.toFixed(2)}
                            </span>
                          )}
                        </div>

                        {/* OTC / Rx badge */}
                        <span
                          className={`mt-1.5 inline-block self-start rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            product.prescriptionType === 'OTC Wellness'
                              ? 'bg-green-50 text-green-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {product.prescriptionType}
                        </span>

                        {/* Action buttons */}
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() => onViewProduct(product.id)}
                            className="flex-1 rounded-lg border border-[#E7DFE4] py-2 text-xs font-semibold text-[#1D1B1E] hover:border-[#7A245E] hover:text-[#7A245E] transition-colors cursor-pointer"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddToCart(product, 1)}
                            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1 ${
                              isAdded
                                ? 'bg-green-600 text-white'
                                : 'bg-[#7A245E] text-white hover:bg-[#581743]'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Added
                              </>
                            ) : (
                              'Add to Bag'
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Trust bar below grid */}
            <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#E7DFE4] pt-10">
              {[
                {
                  Icon: ShieldCheck,
                  title: 'WHO-GMP & DCGI Quality Assured',
                  body: '100% genuine formulations dispatched with full batch traceability.',
                },
                {
                  Icon: Truck,
                  title: 'Free Pan-India Delivery Over ₹499',
                  body: 'Cash on Delivery and prepaid dispatch across all Indian PIN codes.',
                },
                {
                  Icon: Award,
                  title: 'Hospital & Clinic Bulk Orders',
                  body: (
                    <>
                      Institutional stockist rates available.{' '}
                      <button
                        type="button"
                        onClick={() => onNavigate('contact')}
                        className="font-semibold text-[#7A245E] hover:underline cursor-pointer"
                      >
                        Contact trade desk
                      </button>
                      .
                    </>
                  ),
                },
              ].map(({ Icon, title, body }) => (
                <div key={title} className="flex items-start gap-3.5">
                  <Icon className="h-5 w-5 text-[#7A245E] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#1D1B1E]">{title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#554F56]">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobile sidebar drawer ─────────────────────────────────────────── */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative ml-auto w-72 h-full bg-white shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E7DFE4]">
              <span className="text-sm font-bold text-[#1D1B1E] flex items-center gap-1.5">
                <SlidersHorizontal className="h-4 w-4 text-[#7A245E]" />
                Filters
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E7DFE4] text-[#554F56] hover:bg-[#FAF8F9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{SidebarContent}</div>
            <div className="border-t border-[#E7DFE4] px-5 py-4">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="w-full rounded-lg bg-[#7A245E] py-3 text-sm font-semibold text-white hover:bg-[#581743] cursor-pointer"
              >
                Show {filteredProducts.length} Products
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modals ────────────────────────────────────────────────────────── */}
    </div>
  );
}
