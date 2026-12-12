import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  CartItem,
  FREE_SHIPPING_THRESHOLD_DT,
  OrderRecord,
  PRODUCTS,
  STANDARD_SHIPPING_DT,
  TUNISIA_GOVERNORATES,
  formatDT,
} from '../data/products';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  orders: OrderRecord[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onPlaceOrder: (order: OrderRecord) => void;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmed' | 'history';

export function CartDrawer({
  isOpen,
  items,
  orders,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState('Tunis');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && step === 'confirmed' && !latestOrder) {
      setStep('cart');
    }
  }, [isOpen, step, latestOrder]);

  if (!isOpen) return null;

  const detailedItems = items
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product) return null;
      return { ...item, product };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotalDT = detailedItems.reduce(
    (sum, item) => sum + item.product.priceDT * item.quantity,
    0
  );
  const shippingDT =
    subtotalDT === 0 || subtotalDT >= FREE_SHIPPING_THRESHOLD_DT
      ? 0
      : STANDARD_SHIPPING_DT;
  const totalDT = subtotalDT + shippingDT;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_DT - subtotalDT
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotalDT / FREE_SHIPPING_THRESHOLD_DT) * 100)
  );

  const handleCheckoutSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleanedPhone = phone.replace(/\s+/g, '');
    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (cleanedPhone.length < 8) {
      setFormError('Please enter a valid 8-digit Tunisian phone number.');
      return;
    }
    if (address.trim().length < 5) {
      setFormError('Please provide your street delivery address.');
      return;
    }
    if (postalCode.trim().length < 4) {
      setFormError('Please enter a 4-digit postal code.');
      return;
    }

    setFormError('');
    const orderNumber = `PT-${1040 + orders.length + 1}`;
    const newOrder: OrderRecord = {
      orderNumber,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      customerName: customerName.trim(),
      phone: phone.trim(),
      governorate,
      address: address.trim(),
      postalCode: postalCode.trim(),
      items: detailedItems.map((entry) => ({
        productId: entry.product.id,
        name: entry.product.name,
        variant: entry.variant,
        quantity: entry.quantity,
        unitPriceDT: entry.product.priceDT,
      })),
      subtotalDT,
      shippingDT,
      totalDT,
    };

    onPlaceOrder(newOrder);
    setLatestOrder(newOrder);
    setCustomerName('');
    setPhone('');
    setAddress('');
    setPostalCode('');
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F1115]/50 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#E5E7EB]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 h-16 border-b border-[#E5E7EB] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {step !== 'cart' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
                className="w-9 h-9 -ml-2 inline-flex items-center justify-center rounded-lg text-[#525866] hover:text-[#0F1115] hover:bg-[#F4F5F7] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[#0F1115] truncate">
              {step === 'cart' && 'Shopping Bag'}
              {step === 'checkout' && 'Cash on Delivery'}
              {step === 'confirmed' && 'Order Confirmed'}
              {step === 'history' && 'Order History'}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {step === 'cart' && orders.length > 0 && (
              <button
                type="button"
                onClick={() => setStep('history')}
                className="text-xs font-semibold text-[#2563EB] hover:underline whitespace-nowrap cursor-pointer px-2 py-1"
              >
                Orders ({orders.length})
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#525866] hover:text-[#0F1115] hover:bg-[#F4F5F7] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'cart' && (
            <>
              {detailedItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-12 h-12 rounded-xl bg-[#F4F5F7] flex items-center justify-center text-[#525866] mb-4">
                    <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <p className="font-display text-base font-semibold text-[#0F1115]">
                    Your shopping bag is empty
                  </p>
                  <p className="mt-1.5 text-sm text-[#525866] max-w-xs leading-relaxed">
                    Select any device from the PulseTech collection to order with Cash on Delivery.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-5 py-2.5 rounded-lg bg-[#0F1115] text-white text-sm font-medium hover:bg-[#2563EB] transition-colors cursor-pointer"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Shipping Threshold Progress */}
                  <div className="p-4 rounded-xl bg-[#F4F5F7] space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      {remainingForFreeShipping === 0 ? (
                        <span className="font-semibold text-[#15803D]">
                          Complimentary Tunisia delivery unlocked
                        </span>
                      ) : (
                        <span className="text-[#525866] tabular-nums">
                          Add{' '}
                          <strong className="text-[#0F1115]">
                            {formatDT(remainingForFreeShipping)}
                          </strong>{' '}
                          for complimentary shipping
                        </span>
                      )}
                      <span className="font-mono text-[11px] text-[#525866] tabular-nums">
                        {freeShippingProgress}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#E2E5EB] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          remainingForFreeShipping === 0
                            ? 'bg-[#15803D]'
                            : 'bg-[#2563EB]'
                        }`}
                        style={{ width: `${freeShippingProgress}%` }}
                      />
                    </div>
                  </div>

                  <ul className="divide-y divide-[#E5E7EB]">
                    {detailedItems.map((entry) => (
                      <li
                        key={`${entry.product.id}-${entry.variant}`}
                        className="py-5 first:pt-0 flex gap-4"
                      >
                        <div className="w-22 h-17 rounded-lg bg-[#F4F5F7] border border-[#E5E7EB] overflow-hidden flex items-center justify-center shrink-0">
                          <ProductImage
                            src={entry.product.image}
                            alt={entry.product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-display text-sm font-semibold text-[#0F1115] truncate">
                                {entry.product.name}
                              </p>
                              <p className="mt-0.5 text-xs text-[#525866] truncate">
                                {entry.variant}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                onRemoveItem(entry.product.id, entry.variant)
                              }
                              aria-label={`Remove ${entry.product.name}`}
                              className="p-1 text-[#525866] hover:text-[#DC2626] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="mt-3.5 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#E5E7EB] rounded-lg bg-white">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(
                                    entry.product.id,
                                    entry.variant,
                                    -1
                                  )
                                }
                                aria-label="Decrease item quantity"
                                className="w-8 h-8 inline-flex items-center justify-center text-[#525866] hover:text-[#0F1115] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-7 text-center text-xs font-mono font-medium tabular-nums text-[#0F1115]">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(
                                    entry.product.id,
                                    entry.variant,
                                    1
                                  )
                                }
                                aria-label="Increase item quantity"
                                className="w-8 h-8 inline-flex items-center justify-center text-[#525866] hover:text-[#0F1115] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <span className="font-mono text-sm font-medium text-[#0F1115] tabular-nums">
                              {formatDT(entry.product.priceDT * entry.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form
              id="cod-checkout-form"
              onSubmit={handleCheckoutSubmit}
              className="space-y-4"
            >
              <div className="p-4 rounded-xl bg-[#F4F5F7] text-xs text-[#525866] leading-relaxed">
                Payment upon delivery:{' '}
                <strong className="text-[#0F1115]">
                  Cash on Delivery (COD)
                </strong>
                . Settle{' '}
                <strong className="font-mono text-[#0F1115] tabular-nums">
                  {formatDT(totalDT)}
                </strong>{' '}
                directly with the courier upon inspection.
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]"
                >
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="cod-name"
                  className="block text-xs font-semibold text-[#0F1115] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="cod-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Amine Ben Ali"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5E7EB] text-sm text-[#0F1115] bg-white focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="cod-phone"
                  className="block text-xs font-semibold text-[#0F1115] mb-1.5"
                >
                  Phone Number (Tunisia)
                </label>
                <input
                  id="cod-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+216 20 123 456"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E5E7EB] text-sm text-[#0F1115] bg-white tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="cod-gov"
                    className="block text-xs font-semibold text-[#0F1115] mb-1.5"
                  >
                    Governorate
                  </label>
                  <select
                    id="cod-gov"
                    value={governorate}
                    onChange={(e) => setGovernorate(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-[#E5E7EB] text-sm text-[#0F1115] bg-white focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                  >
                    {TUNISIA_GOVERNORATES.map((gov) => (
                      <option key={gov} value={gov}>
                        {gov}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="cod-postal"
                    className="block text-xs font-semibold text-[#0F1115] mb-1.5"
                  >
                    Postal Code
                  </label>
                  <input
                    id="cod-postal"
                    type="text"
                    required
                    maxLength={4}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="1000"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#E5E7EB] text-sm text-[#0F1115] bg-white tabular-nums focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cod-address"
                  className="block text-xs font-semibold text-[#0F1115] mb-1.5"
                >
                  Street Address
                </label>
                <textarea
                  id="cod-address"
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, building, apartment or landmark"
                  className="w-full p-3.5 rounded-lg border border-[#E5E7EB] text-sm text-[#0F1115] bg-white resize-none focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>
            </form>
          )}

          {step === 'confirmed' && latestOrder && (
            <div className="space-y-5">
              <div className="p-5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display text-base font-bold text-[#14532D]">
                      Order #{latestOrder.orderNumber} Confirmed
                    </p>
                    <p className="mt-1 text-xs text-[#166534] leading-relaxed">
                      Preparing dispatch to {latestOrder.governorate}. Our courier will contact {latestOrder.phone} prior to arrival.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] p-5 space-y-3 text-xs">
                <div className="flex justify-between text-[#525866]">
                  <span>Recipient</span>
                  <span className="font-medium text-[#0F1115]">
                    {latestOrder.customerName}
                  </span>
                </div>
                <div className="flex justify-between text-[#525866]">
                  <span>Destination</span>
                  <span className="font-medium text-[#0F1115] text-right max-w-[200px]">
                    {latestOrder.address}, {latestOrder.governorate}{' '}
                    {latestOrder.postalCode}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#E5E7EB] space-y-2">
                  {latestOrder.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variant}`}
                      className="flex justify-between gap-2"
                    >
                      <span className="text-[#525866]">
                        {item.quantity}x {item.name}
                      </span>
                      <span className="font-mono font-medium text-[#0F1115] tabular-nums">
                        {formatDT(item.unitPriceDT * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-3 border-t border-[#E5E7EB] flex justify-between text-sm font-bold text-[#0F1115]">
                  <span>Total Due on Delivery</span>
                  <span className="font-mono tabular-nums">
                    {formatDT(latestOrder.totalDT)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep('cart');
                  onClose();
                }}
                className="w-full h-11 rounded-lg bg-[#0F1115] text-white text-sm font-semibold hover:bg-[#2563EB] transition-colors cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          )}

          {step === 'history' && (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.orderNumber}
                  className="p-4 rounded-xl border border-[#E5E7EB] bg-[#F4F5F7] space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-[#0F1115]">
                      #{order.orderNumber}
                    </span>
                    <span className="text-[#525866]">{order.createdAt}</span>
                  </div>
                  <p className="text-[#525866]">
                    {order.customerName} · {order.governorate}
                  </p>
                  <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between">
                    <span className="text-[#15803D] font-semibold">
                      Confirmed · Cash on Delivery
                    </span>
                    <span className="font-mono font-semibold text-[#0F1115] tabular-nums">
                      {formatDT(order.totalDT)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {(step === 'cart' || step === 'checkout') && detailedItems.length > 0 && (
          <div className="px-6 py-5 border-t border-[#E5E7EB] bg-[#F4F5F7] space-y-4 shrink-0">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#525866]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#0F1115]">
                  {formatDT(subtotalDT)}
                </span>
              </div>
              <div className="flex justify-between text-[#525866]">
                <span>Tunisia Courier</span>
                <span className="font-mono tabular-nums text-[#0F1115]">
                  {shippingDT === 0 ? 'Free' : formatDT(shippingDT)}
                </span>
              </div>
              <div className="pt-2.5 border-t border-[#E5E7EB] flex justify-between font-bold text-[#0F1115]">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatDT(totalDT)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full h-11 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors duration-150 cursor-pointer"
              >
                Proceed to Cash on Delivery
              </button>
            ) : (
              <button
                type="submit"
                form="cod-checkout-form"
                className="w-full h-11 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors duration-150 cursor-pointer"
              >
                Confirm Order · {formatDT(totalDT)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
