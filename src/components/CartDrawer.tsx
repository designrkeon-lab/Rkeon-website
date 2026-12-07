import { FormEvent, useState } from 'react';
import { X, Plus, Minus, Trash2, CheckCircle2, ShoppingBag } from 'lucide-react';
import { CartItem } from '../types';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

const FREE_DELIVERY_THRESHOLD = 499;
const DELIVERY_FEE = 49;

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [paymentMode, setPaymentMode] = useState<'cod' | 'online'>('cod');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [orderRef, setOrderRef] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const mrpTotal = items.reduce(
    (sum, item) => sum + item.product.mrp * item.quantity,
    0
  );
  const savings = Math.max(0, mrpTotal - subtotal);
  const shipping = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const grandTotal = subtotal + shipping;
  const hasRxItems = items.some(
    (item) => item.product.prescriptionType === 'Rx · Prescription'
  );

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (
      !customerName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !pincode.trim()
    ) {
      setErrorMsg('Please fill in your name, phone number, delivery address, and PIN code.');
      return;
    }

    if (!/^\d{6}$/.test(pincode.trim())) {
      setErrorMsg('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    const randomOrderId = `RK-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderRef(randomOrderId);
    setStep('confirmed');
    onClearCart();
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setCustomerName('');
      setPhone('');
      setAddress('');
      setPincode('');
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={handleClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white border-l border-[#E7DFE4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E7DFE4] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#7A245E]" />
            <h2 className="text-base font-bold text-[#1D1B1E]">
              {step === 'cart' && `Your Bag (${items.reduce((s, i) => s + i.quantity, 0)})`}
              {step === 'checkout' && 'Delivery & Payment Details'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E7DFE4] text-[#554F56] hover:bg-[#FAF8F9] hover:text-[#1D1B1E] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' ? (
            <div className="rounded-xl border border-[#E7DFE4] bg-[#FAF8F9] p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-[#7A245E]">
                <CheckCircle2 className="h-6 w-6 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-[#A6873E]">
                    Order Reference · {orderRef}
                  </p>
                  <h3 className="text-lg font-bold text-[#1D1B1E]">
                    Thank You, {customerName}
                  </h3>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#554F56]">
                Your R&apos;Keon Life Sciences order has been logged for dispatch verification.{' '}
                {paymentMode === 'cod'
                  ? 'Cash on Delivery (COD) selected upon doorstep arrival.'
                  : 'Prepaid payment link will be verified before dispatch.'}
              </p>
              <div className="border-t border-[#E7DFE4] pt-3 text-xs text-[#554F56] space-y-1">
                <p>Delivery PIN: {pincode}</p>
                <p>Contact: {phone}</p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="w-full rounded-md bg-[#7A245E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#581743] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F1F5] text-[#7A245E]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="mt-4 text-base font-semibold text-[#1D1B1E]">Your bag is empty</p>
              <p className="mt-1.5 text-sm text-[#554F56] max-w-xs">
                Browse R&apos;Keon ophthalmic drops, vision nutrition gummies, and under-eye care
                to add items.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 rounded-md bg-[#7A245E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#581743] cursor-pointer"
              >
                Explore Storefront
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {/* Free Shipping Status */}
              <div className="rounded-lg border border-[#E7DFE4] bg-[#FAF8F9] px-4 py-3 text-xs text-[#554F56]">
                {subtotal >= FREE_DELIVERY_THRESHOLD ? (
                  <span className="font-medium text-[#7A245E]">
                    Complimentary Pan-India delivery unlocked on your order.
                  </span>
                ) : (
                  <span>
                    Add{' '}
                    <strong className="text-[#1D1B1E] tabular-nums">
                      ₹{FREE_DELIVERY_THRESHOLD - subtotal}
                    </strong>{' '}
                    more for free delivery (Standard shipping ₹{DELIVERY_FEE}).
                  </span>
                )}
              </div>

              {hasRxItems && (
                <div className="rounded-lg border border-[#A6873E]/40 bg-[#FBF8F0] px-4 py-2.5 text-xs text-[#554F56]">
                  Your bag includes <strong className="text-[#1D1B1E]">Rx · Prescription</strong>{' '}
                  ophthalmic formulations. Valid physician prescription verification applies prior
                  to dispatch.
                </div>
              )}

              <ul className="divide-y divide-[#E7DFE4]">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="py-4 flex gap-4">
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-[#E7DFE4] bg-[#FAF8F9]">
                      <ResilientImage
                        src={product.image}
                        alt={product.brandName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#1D1B1E] truncate">
                          {product.brandName}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Remove ${product.brandName}`}
                          className="text-[#554F56] hover:text-red-700 cursor-pointer p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#554F56]">{product.packSize}</p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-[#E7DFE4]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1)}
                            aria-label={`Decrease quantity of ${product.brandName}`}
                            className="flex h-7 w-7 items-center justify-center text-[#1D1B1E] hover:bg-[#FAF8F9] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, 1)}
                            aria-label={`Increase quantity of ${product.brandName}`}
                            className="flex h-7 w-7 items-center justify-center text-[#1D1B1E] hover:bg-[#FAF8F9] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="text-sm font-bold text-[#1D1B1E] tabular-nums">
                          ₹{product.price * quantity}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <form id="rkeon-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#1D1B1E]">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Recipient full name"
                  className="mt-1 w-full rounded-md border border-[#E7DFE4] px-3 py-2 text-sm focus:border-[#7A245E] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#1D1B1E]">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1 w-full rounded-md border border-[#E7DFE4] px-3 py-2 text-sm focus:border-[#7A245E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1D1B1E]">PIN Code *</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="211002"
                    className="mt-1 w-full rounded-md border border-[#E7DFE4] px-3 py-2 text-sm tabular-nums focus:border-[#7A245E] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1B1E]">
                  Complete Delivery Address *
                </label>
                <textarea
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Flat No., Street, Landmark, City, State"
                  className="mt-1 w-full rounded-md border border-[#E7DFE4] px-3 py-2 text-sm focus:border-[#7A245E] focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <p className="text-xs font-medium text-[#1D1B1E]">Payment Method</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMode('cod')}
                    className={`rounded-md border px-3 py-2.5 text-xs font-semibold cursor-pointer ${
                      paymentMode === 'cod'
                        ? 'border-[#7A245E] bg-[#F7F1F5] text-[#7A245E]'
                        : 'border-[#E7DFE4] text-[#554F56]'
                    }`}
                  >
                    Cash on Delivery (COD)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMode('online')}
                    className={`rounded-md border px-3 py-2.5 text-xs font-semibold cursor-pointer ${
                      paymentMode === 'online'
                        ? 'border-[#7A245E] bg-[#F7F1F5] text-[#7A245E]'
                        : 'border-[#E7DFE4] text-[#554F56]'
                    }`}
                  >
                    UPI / Card Prepaid
                  </button>
                </div>
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {errorMsg}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="border-t border-[#E7DFE4] bg-[#FAF8F9] px-6 py-4 space-y-3">
            <div className="space-y-1.5 text-xs text-[#554F56]">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-medium text-[#1D1B1E] tabular-nums">₹{subtotal}</span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-[#7A245E]">
                  <span>Direct Store Savings</span>
                  <span className="font-medium tabular-nums">−₹{savings}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery</span>
                <span className="font-medium text-[#1D1B1E] tabular-nums">
                  {shipping === 0 ? 'Free' : `₹${shipping}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E7DFE4] pt-2 text-sm font-bold text-[#1D1B1E]">
                <span>Total Payable</span>
                <span className="tabular-nums">₹{grandTotal}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full rounded-md bg-[#7A245E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#581743] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="rounded-md border border-[#E7DFE4] bg-white px-4 py-2.5 text-xs font-semibold text-[#1D1B1E] hover:bg-[#FAF8F9] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="rkeon-checkout-form"
                  className="flex-1 rounded-md bg-[#7A245E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#581743] transition-colors cursor-pointer"
                >
                  Confirm Order · ₹{grandTotal}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
