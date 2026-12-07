import { useEffect, useState } from 'react';
import { X, Plus, Minus, ShieldCheck, ShoppingBag } from 'lucide-react';
import { AppRoute, ProductItem } from '../types';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (product: ProductItem, quantity: number) => void;
  onNavigate: (route: AppRoute) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onNavigate,
}: ProductDetailModalProps) {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const discountPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-white border border-[#E7DFE4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#7A245E] via-[#A6873E] to-[#7A245E]" />

        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <p className="text-xs font-medium text-[#7A245E]">
              {product.category} <span aria-hidden="true">·</span> {product.dosageForm}{' '}
              <span aria-hidden="true">·</span> {product.prescriptionType}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product view"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E7DFE4] text-[#554F56] hover:bg-[#F7F1F5] hover:text-[#1D1B1E] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Left Image Gallery */}
            <div className="md:col-span-5 overflow-hidden rounded-xl border border-[#E7DFE4] bg-[#FAF8F9] aspect-[4/3]">
              <ResilientImage
                src={product.image}
                alt={product.brandName}
                className="h-full w-full object-cover"
                fallbackLabel={product.brandName}
              />
            </div>

            {/* Right Contiguous Purchase Module */}
            <div className="md:col-span-7 space-y-4">
              <div>
                <h2
                  id="product-modal-title"
                  className="text-2xl font-bold tracking-tight text-[#1D1B1E]"
                >
                  {product.brandName}
                </h2>
                <p className="mt-1 text-xs font-medium text-[#A6873E]">
                  {product.composition}
                </p>
                <p className="mt-1 text-xs text-[#554F56]">
                  Pack: {product.packSize} <span aria-hidden="true">·</span> Focus: {product.concern}
                </p>
              </div>

              <div className="flex items-baseline gap-3 border-y border-[#E7DFE4] py-3">
                <span className="text-2xl font-bold text-[#1D1B1E] tabular-nums">
                  ₹{product.price}
                </span>
                {product.mrp > product.price && (
                  <>
                    <span className="text-sm text-[#554F56] line-through tabular-nums">
                      MRP ₹{product.mrp}
                    </span>
                    <span className="text-xs font-semibold text-[#7A245E] tabular-nums">
                      Save {discountPct}%
                    </span>
                  </>
                )}
              </div>

              <p className="text-sm leading-relaxed text-[#554F56]">{product.summary}</p>

              {/* Quantity & Add to Bag */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="inline-flex items-center rounded-md border border-[#E7DFE4] bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-10 w-10 items-center justify-center text-[#1D1B1E] hover:bg-[#FAF8F9] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="flex h-10 w-10 items-center justify-center text-[#1D1B1E] hover:bg-[#FAF8F9] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, qty);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-[#7A245E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#581743] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Bag · ₹{product.price * qty}
                </button>
              </div>
            </div>
          </div>

          {/* Indications & Clinical Safety */}
          <div className="mt-6 pt-6 border-t border-[#E7DFE4] grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-7">
              <h3 className="text-sm font-semibold text-[#1D1B1E]">Key Indications</h3>
              <ul className="mt-2 space-y-1.5">
                {product.indications.map((indication) => (
                  <li
                    key={indication}
                    className="flex items-start gap-2.5 text-sm text-[#554F56]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A6873E]"
                    />
                    <span>{indication}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-5 rounded-lg bg-[#FAF8F9] border border-[#E7DFE4] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1B1E]">
                <ShieldCheck className="h-4 w-4 text-[#7A245E]" />
                <span>WHO-GMP Quality Assured</span>
              </div>
              <p className="text-xs leading-relaxed text-[#554F56]">
                {product.prescriptionType === 'Rx · Prescription'
                  ? 'Prescription ophthalmic medicine. Dispensed subject to valid practitioner prescription.'
                  : 'OTC specialty eye wellness formulation ready for direct doorstep dispatch.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('contact');
                }}
                className="text-xs font-semibold text-[#7A245E] hover:underline cursor-pointer"
              >
                Bulk / Hospital Supply Inquiry &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
