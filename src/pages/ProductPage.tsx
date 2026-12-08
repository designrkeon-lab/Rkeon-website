import { useState, useRef } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  ShoppingBag,
  Plus,
  Minus,
  Tag,
  Package,
  FlaskConical,
  ListChecks,
  Star,
  Upload,
  FileText,
  X,
  MessageSquare,
} from 'lucide-react';
import { AppRoute, CartItem, ProductItem } from '../types';
import { PRODUCT_CATALOG } from '../data/rkeonData';
import { ResilientImage } from '../components/ResilientImage';

interface ProductPageProps {
  productId: string;
  onNavigate: (route: AppRoute) => void;
  cartItems: CartItem[];
  onAddToCart: (product: ProductItem, qty: number) => void;
  onOpenCart: () => void;
}

type Tab = 'description' | 'ingredients' | 'indications' | 'reviews';

const SAMPLE_REVIEWS = [
  { name: 'Dr. Priya Sharma', rating: 5, date: 'Nov 2026', comment: 'Excellent product. Patients report immediate relief and the sterile packaging is top quality.' },
  { name: 'Rahul Mehta', rating: 4, date: 'Oct 2026', comment: 'Very effective. Noticed results within a week. Would highly recommend for dry eye management.' },
  { name: 'Anjali Singh', rating: 5, date: 'Sep 2026', comment: 'Prescribed by my ophthalmologist and it has worked wonders. No side effects at all.' },
];

export function ProductPage({
  productId,
  onNavigate,
  cartItems,
  onAddToCart,
  onOpenCart,
}: ProductPageProps) {
  const product = PRODUCT_CATALOG.find((p) => p.id === productId);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<Tab>('description');
  const [addedFlash, setAddedFlash] = useState(false);

  // Rx prescription upload state
  const [rxFile, setRxFile] = useState<File | null>(null);
  const [rxError, setRxError] = useState('');
  const rxRef = useRef<HTMLInputElement>(null);

  // Review form state
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewName, setReviewName] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviews, setReviews] = useState(SAMPLE_REVIEWS);

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-lg font-semibold text-[#1D1B1E]">Product not found.</p>
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="inline-flex items-center gap-2 rounded-md bg-[#7A245E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#581743] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shop
        </button>
      </div>
    );
  }

  const discountPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const inCart = cartItems.find((i) => i.product.id === product.id);
  const totalBagCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  function handleAdd() {
    if (!product) return;
    if (product.prescriptionType === 'Rx · Prescription' && !rxFile) {
      setRxError('Please upload a valid prescription before adding to bag.');
      return;
    }
    setRxError('');
    onAddToCart(product, qty);
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1500);
  }

  function handleRxUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!['.pdf', '.jpg', '.jpeg', '.png'].includes(ext)) {
      setRxError('Please upload a PDF or image of your prescription.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setRxError('File must be under 5 MB.');
      return;
    }
    setRxFile(file);
    setRxError('');
  }

  function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewRating || !reviewName.trim() || !reviewComment.trim()) return;
    setReviews((prev) => [
      { name: reviewName, rating: reviewRating, date: 'Dec 2026', comment: reviewComment },
      ...prev,
    ]);
    setReviewSubmitted(true);
    setReviewRating(0);
    setReviewName('');
    setReviewComment('');
  }

  // Related products — same category, excluding current
  const related = PRODUCT_CATALOG.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'description', label: 'Product Description', icon: <FlaskConical className="h-4 w-4" /> },
    { key: 'ingredients', label: 'Key Ingredients', icon: <ListChecks className="h-4 w-4" /> },
    { key: 'indications', label: 'Use & Benefits', icon: <CheckCircle2 className="h-4 w-4" /> },
    { key: 'reviews', label: `Reviews (${reviews.length})`, icon: <MessageSquare className="h-4 w-4" /> },
  ];

  return (
    <div className="bg-white min-h-screen overflow-x-hidden">
      {/* Breadcrumb */}
      <div className="border-b border-[#E7DFE4] bg-[#FAF8F9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <nav className="flex items-center gap-2 text-xs text-[#554F56]">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#7A245E] cursor-pointer transition-colors"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="hover:text-[#7A245E] cursor-pointer transition-colors"
            >
              Shop
            </button>
            <span>/</span>
            <span className="text-[#1D1B1E] font-medium truncate max-w-[180px]">
              {product.brandName}
            </span>
          </nav>

          {/* Cart badge */}
          {totalBagCount > 0 && (
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 rounded-lg bg-[#7A245E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#581743] transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Bag ({totalBagCount})
            </button>
          )}
        </div>
      </div>

      {/* Main product section */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">

          {/* LEFT: Product image */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-[#E7DFE4] bg-[#FAF8F9] aspect-square lg:sticky lg:top-28">
              <ResilientImage
                src={product.image}
                alt={product.brandName}
                className="h-full w-full object-cover"
                fallbackLabel={product.brandName}
              />
            </div>
          </div>

          {/* RIGHT: Product info */}
          <div className="lg:col-span-7 flex flex-col gap-6">

            {/* Category + prescription badge */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-[#7A245E] px-3.5 py-1 text-[11px] font-bold text-white uppercase tracking-widest">
                {product.category}
              </span>
              <span
                className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold ${
                  product.prescriptionType === 'OTC Wellness'
                    ? 'bg-green-50 text-green-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {product.prescriptionType}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#E7DFE4] bg-white px-3 py-1 text-[11px] font-medium text-[#554F56]">
                <Package className="h-3 w-3" />
                {product.dosageForm}
              </span>
            </div>

            {/* Name */}
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#1D1B1E] leading-snug">
                {product.brandName}
              </h1>
              <p className="mt-2 text-sm font-medium text-[#A6873E]">
                {product.composition}
              </p>
            </div>

            {/* Price */}
            <div className="flex flex-wrap items-baseline gap-3 py-4 border-y border-[#E7DFE4]">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#1D1B1E] tabular-nums">
                ₹{product.price.toFixed(2)}
              </span>
              {product.mrp > product.price && (
                <>
                  <span className="text-base text-[#554F56] line-through tabular-nums">
                    MRP ₹{product.mrp.toFixed(2)}
                  </span>
                  {discountPct >= 10 && (
                    <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-700">
                      Save {discountPct}%
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Pack size + concern */}
            <div className="flex flex-wrap gap-4 text-sm text-[#554F56]">
              <div className="flex items-center gap-1.5">
                <Tag className="h-4 w-4 text-[#7A245E] shrink-0" />
                <span><strong className="text-[#1D1B1E]">Pack:</strong> {product.packSize}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#7A245E] shrink-0" />
                <span><strong className="text-[#1D1B1E]">Focus:</strong> {product.concern}</span>
              </div>
            </div>

            {/* Summary */}
            <p className="text-base leading-relaxed text-[#554F56]">{product.summary}</p>

            {/* Rx Prescription Upload — mandatory for Rx products */}
            {product.prescriptionType === 'Rx · Prescription' && (
              <div className={`rounded-xl border-2 p-4 ${rxFile ? 'border-green-400 bg-green-50' : 'border-amber-300 bg-amber-50'}`}>
                <div className="flex items-start gap-3">
                  <FileText className={`h-5 w-5 shrink-0 mt-0.5 ${rxFile ? 'text-green-600' : 'text-amber-600'}`} />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#1D1B1E]">
                      Prescription Required
                    </p>
                    <p className="mt-0.5 text-xs text-[#554F56]">
                      This is an Rx medicine. Please upload a valid doctor's prescription (PDF or image, max 5 MB) to add to bag.
                    </p>
                    {rxFile ? (
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-xs font-semibold text-green-700">{rxFile.name}</span>
                        <button
                          type="button"
                          onClick={() => { setRxFile(null); if (rxRef.current) rxRef.current.value = ''; }}
                          className="text-xs text-[#554F56] hover:text-red-600 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <label className="mt-2 inline-flex items-center gap-1.5 cursor-pointer rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 transition-colors">
                        <Upload className="h-3.5 w-3.5" />
                        Upload Prescription
                        <input
                          ref={rxRef}
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handleRxUpload}
                          className="sr-only"
                        />
                      </label>
                    )}
                    {rxError && <p className="mt-1 text-xs font-medium text-red-700">{rxError}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Quantity + Add to Bag */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-4">
              <div className="inline-flex items-center rounded-xl border border-[#E7DFE4] bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-12 w-12 items-center justify-center text-[#1D1B1E] hover:bg-[#FAF8F9] transition-colors cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-base font-bold tabular-nums text-[#1D1B1E]">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-12 w-12 items-center justify-center text-[#1D1B1E] hover:bg-[#FAF8F9] transition-colors cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`flex-1 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  addedFlash
                    ? 'bg-green-600 text-white'
                    : 'bg-[#7A245E] text-white hover:bg-[#581743]'
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                {addedFlash
                  ? 'Added to Bag!'
                  : `Add to Bag · ₹${(product.price * qty).toFixed(2)}`}
              </button>
            </div>

            {inCart && (
              <p className="text-xs text-[#554F56]">
                Already in bag: {inCart.quantity} unit{inCart.quantity > 1 ? 's' : ''}.{' '}
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="font-semibold text-[#7A245E] hover:underline cursor-pointer"
                >
                  View bag
                </button>
              </p>
            )}

            {/* WHO-GMP note */}
            <div className="rounded-xl border border-[#E7DFE4] bg-[#FAF8F9] p-4 flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-[#7A245E] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#1D1B1E]">WHO-GMP Quality Assured</p>
                <p className="mt-1 text-xs leading-relaxed text-[#554F56]">
                  {product.prescriptionType === 'Rx · Prescription'
                    ? 'Prescription ophthalmic medicine. Please consult your ophthalmologist before use.'
                    : 'OTC specialty eye wellness formulation. No prescription required.'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="mt-1.5 text-xs font-semibold text-[#7A245E] hover:underline cursor-pointer"
                >
                  Bulk / Hospital Supply Inquiry
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs section */}
        <div className="mt-14">
          {/* Tab nav */}
          <div className="flex border-b border-[#E7DFE4] overflow-x-auto scrollbar-none gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer border-b-2 -mb-px ${
                  activeTab === tab.key
                    ? 'border-[#7A245E] text-[#7A245E]'
                    : 'border-transparent text-[#554F56] hover:text-[#1D1B1E]'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="mt-8 max-w-3xl">
            {activeTab === 'description' && (
              <div className="space-y-4">
                <p className="text-base leading-relaxed text-[#554F56]">{product.summary}</p>
                <p className="text-sm leading-relaxed text-[#554F56]">
                  <strong className="text-[#1D1B1E]">Dosage Form:</strong> {product.dosageForm}
                </p>
                <p className="text-sm leading-relaxed text-[#554F56]">
                  <strong className="text-[#1D1B1E]">Pack Size:</strong> {product.packSize}
                </p>
                <p className="text-sm leading-relaxed text-[#554F56]">
                  <strong className="text-[#1D1B1E]">Therapeutic Focus:</strong> {product.concern}
                </p>
              </div>
            )}

            {activeTab === 'ingredients' && (
              <div>
                <p className="text-sm font-medium text-[#554F56] mb-4">
                  <strong className="text-[#1D1B1E]">Salt Composition:</strong>{' '}
                  {product.composition}
                </p>
                <ul className="space-y-3">
                  {product.composition.split(/,|&|\+/).map((ingredient, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-[#554F56]">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#7A245E]" />
                      <span className="font-medium text-[#1D1B1E]">{ingredient.trim()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === 'indications' && (
              <ul className="space-y-4">
                {product.indications.map((indication, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#A6873E] shrink-0 mt-0.5" />
                    <span className="text-sm leading-relaxed text-[#554F56]">{indication}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-8">
                {/* Average rating */}
                <div className="flex items-center gap-4 p-5 rounded-xl bg-[#FAF8F9] border border-[#E7DFE4]">
                  <div className="text-center">
                    <p className="text-5xl font-extrabold text-[#1D1B1E]">
                      {(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)}
                    </p>
                    <div className="flex items-center gap-0.5 mt-1 justify-center">
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} className={`h-4 w-4 ${s <= Math.round(reviews.reduce((a,r) => a+r.rating,0)/reviews.length) ? 'fill-[#A6873E] text-[#A6873E]' : 'text-[#E7DFE4]'}`} />
                      ))}
                    </div>
                    <p className="text-xs text-[#554F56] mt-1">{reviews.length} reviews</p>
                  </div>
                </div>

                {/* Review list */}
                <div className="space-y-4">
                  {reviews.map((r, i) => (
                    <div key={i} className="rounded-xl border border-[#E7DFE4] bg-white p-5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[#1D1B1E]">{r.name}</p>
                        <p className="text-xs text-[#554F56]">{r.date}</p>
                      </div>
                      <div className="flex items-center gap-0.5 mt-1">
                        {[1,2,3,4,5].map((s) => (
                          <Star key={s} className={`h-3.5 w-3.5 ${s <= r.rating ? 'fill-[#A6873E] text-[#A6873E]' : 'text-[#E7DFE4]'}`} />
                        ))}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#554F56]">{r.comment}</p>
                    </div>
                  ))}
                </div>

                {/* Write a review */}
                <div className="rounded-xl border border-[#E7DFE4] bg-[#FAF8F9] p-6">
                  <h3 className="text-base font-bold text-[#1D1B1E] mb-4">Write a Review</h3>
                  {reviewSubmitted ? (
                    <p className="text-sm text-green-700 font-semibold">Thank you! Your review has been submitted.</p>
                  ) : (
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      {/* Star picker */}
                      <div>
                        <p className="text-xs font-semibold text-[#1D1B1E] mb-1.5">Your Rating *</p>
                        <div className="flex items-center gap-1">
                          {[1,2,3,4,5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setReviewRating(s)}
                              onMouseEnter={() => setReviewHover(s)}
                              onMouseLeave={() => setReviewHover(0)}
                              className="cursor-pointer"
                            >
                              <Star className={`h-6 w-6 transition-colors ${s <= (reviewHover || reviewRating) ? 'fill-[#A6873E] text-[#A6873E]' : 'text-[#E7DFE4]'}`} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#1D1B1E] mb-1.5">Your Name *</label>
                        <input
                          type="text"
                          value={reviewName}
                          onChange={(e) => setReviewName(e.target.value)}
                          placeholder="Your name"
                          className="w-full rounded-lg border border-[#E7DFE4] bg-white px-3.5 py-2.5 text-sm text-[#1D1B1E] focus:border-[#7A245E] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#1D1B1E] mb-1.5">Your Review *</label>
                        <textarea
                          rows={3}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share your experience with this product..."
                          className="w-full rounded-lg border border-[#E7DFE4] bg-white px-3.5 py-2.5 text-sm text-[#1D1B1E] focus:border-[#7A245E] focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#7A245E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#581743] transition-colors cursor-pointer"
                      >
                        Submit Review
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div className="mt-16 border-t border-[#E7DFE4] pt-12">
            <h2 className="text-2xl font-bold text-[#1D1B1E] mb-6">Related Products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    onNavigate('product');
                    // We navigate with the product id via a custom event
                    window.dispatchEvent(new CustomEvent('rkeon:product', { detail: p.id }));
                  }}
                  className="group text-left rounded-2xl border border-[#E7DFE4] bg-white overflow-hidden hover:border-[#7A245E]/40 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="aspect-square overflow-hidden bg-[#FAF8F9]">
                    <ResilientImage
                      src={p.image}
                      alt={p.brandName}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      fallbackLabel={p.brandName}
                    />
                  </div>
                  <div className="p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7A245E] truncate">
                      {p.category}
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#1D1B1E] line-clamp-2 group-hover:text-[#7A245E] transition-colors">
                      {p.brandName}
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-[#1D1B1E] tabular-nums">
                      ₹{p.price.toFixed(2)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
