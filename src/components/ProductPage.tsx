import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minus,
  Play,
  Plus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  PRODUCTS,
  Product,
  ProductMediaItem,
  formatDT,
} from '../data/products';
import { ProductImage } from './ProductImage';

interface ProductPageProps {
  product: Product;
  onBack: () => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
  onBuyNow: (product: Product, variant: string, quantity: number) => void;
}

type MediaFilter = 'all' | 'image' | 'video';

export function ProductPage({
  product,
  onBack,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: ProductPageProps) {
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setMediaFilter('all');
    setActiveIndex(0);
    setSelectedVariant(product.variants[0]);
    setQuantity(1);
    setJustAdded(false);
    setIsLightboxOpen(false);
  }, [product]);

  const visibleMedia: ProductMediaItem[] = useMemo(() => {
    if (mediaFilter === 'all') return product.gallery;
    return product.gallery.filter((item) => item.type === mediaFilter);
  }, [product.gallery, mediaFilter]);

  const safeIndex = Math.min(activeIndex, Math.max(0, visibleMedia.length - 1));
  const currentMedia = visibleMedia[safeIndex] ?? product.gallery[0];

  useEffect(() => {
    const videoEl = videoRef.current;
    if (currentMedia.type !== 'video' || !videoEl) return;
    videoEl.muted = isVideoMuted;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Browser blocked autoplay; native controls remain ready
      });
    }
  }, [currentMedia.id, currentMedia.type, isVideoMuted]);

  const photoCount = product.gallery.filter((m) => m.type === 'image').length;
  const videoCount = product.gallery.filter((m) => m.type === 'video').length;

  const relatedProducts = useMemo(
    () => PRODUCTS.filter((p) => p.id !== product.id),
    [product.id]
  );

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev <= 0 ? visibleMedia.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev >= visibleMedia.length - 1 ? 0 : prev + 1
    );
  };

  const handleFilterChange = (nextFilter: MediaFilter) => {
    setMediaFilter(nextFilter);
    setActiveIndex(0);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev <= 0 ? visibleMedia.length - 1 : prev - 1
        );
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) =>
          prev >= visibleMedia.length - 1 ? 0 : prev + 1
        );
      } else if (event.key === 'Escape' && isLightboxOpen) {
        setIsLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visibleMedia.length, isLightboxOpen]);

  const handleAdd = () => {
    onAddToCart(product, selectedVariant, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleBuy = () => {
    onBuyNow(product, selectedVariant, quantity);
  };

  return (
    <div className="bg-white">
      {/* Sub-Navigation & Breadcrumb Strip */}
      <div className="bg-[#F4F5F7] border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-13 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[40px] pr-3 text-sm font-medium text-[#0F1115] hover:text-[#2563EB] transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Collection</span>
          </button>

          <nav
            aria-label="Breadcrumb"
            className="hidden sm:flex items-center gap-2 text-xs text-[#525866]"
          >
            <button
              type="button"
              onClick={onBack}
              className="hover:text-[#0F1115] cursor-pointer"
            >
              PulseTech
            </button>
            <span aria-hidden="true">/</span>
            <span>{product.category}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#0F1115] font-medium">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Main Split: Media Gallery (Left) + Contiguous Purchase Module (Right) */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Interactive Multi-Image & HD Video Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Filter product media"
                className="inline-flex items-center p-1 bg-[#F4F5F7] rounded-lg"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mediaFilter === 'all'}
                  onClick={() => handleFilterChange('all')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    mediaFilter === 'all'
                      ? 'bg-white text-[#0F1115] shadow-xs'
                      : 'text-[#525866] hover:text-[#0F1115]'
                  }`}
                >
                  All Media ({product.gallery.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mediaFilter === 'image'}
                  onClick={() => handleFilterChange('image')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    mediaFilter === 'image'
                      ? 'bg-white text-[#0F1115] shadow-xs'
                      : 'text-[#525866] hover:text-[#0F1115]'
                  }`}
                >
                  Photos ({photoCount})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mediaFilter === 'video'}
                  onClick={() => handleFilterChange('video')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    mediaFilter === 'video'
                      ? 'bg-white text-[#0F1115] shadow-xs'
                      : 'text-[#525866] hover:text-[#0F1115]'
                  }`}
                >
                  Video ({videoCount})
                </button>
              </div>

              <p className="font-mono text-xs text-[#525866] tabular-nums">
                0{safeIndex + 1} / 0{visibleMedia.length} · {currentMedia.label}
              </p>
            </div>

            {/* Primary Media Stage */}
            <div
              className={`relative rounded-2xl border border-[#E5E7EB] overflow-hidden group ${
                currentMedia.type === 'video'
                  ? 'bg-[#0B0D12] aspect-video'
                  : 'bg-[#F4F5F7] aspect-[4/3]'
              }`}
            >
              {currentMedia.type === 'video' ? (
                <video
                  ref={videoRef}
                  key={currentMedia.id}
                  src={currentMedia.src}
                  poster={currentMedia.poster}
                  controls
                  autoPlay
                  muted={isVideoMuted}
                  loop
                  playsInline
                  preload="auto"
                  className="w-full h-full object-contain bg-[#0B0D12]"
                />
              ) : (
                <ProductImage
                  src={currentMedia.src}
                  alt={`${product.name} — ${currentMedia.label}`}
                  className={`w-full h-full ${
                    currentMedia.fit === 'contain'
                      ? 'object-contain p-8 bg-white'
                      : 'object-cover'
                  }`}
                />
              )}

              {/* Prev / Next Browse Controls */}
              {visibleMedia.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous photo or video"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/92 hover:bg-white text-[#0F1115] border border-[#E5E7EB] shadow-sm inline-flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next photo or video"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/92 hover:bg-white text-[#0F1115] border border-[#E5E7EB] shadow-sm inline-flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Top-Right Stage Action */}
              {currentMedia.type === 'video' ? (
                <button
                  type="button"
                  onClick={() => setIsVideoMuted((muted) => !muted)}
                  aria-label={
                    isVideoMuted ? 'Unmute product video' : 'Mute product video'
                  }
                  className="absolute top-3.5 right-3.5 h-10 px-3.5 rounded-lg bg-[#0F1115]/82 hover:bg-[#0F1115] text-white border border-white/15 shadow-sm inline-flex items-center gap-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]"
                >
                  {isVideoMuted ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Unmute</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Sound On</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(true)}
                  aria-label="Open fullscreen image viewer"
                  className="absolute top-3.5 right-3.5 h-10 px-3.5 rounded-lg bg-white/92 hover:bg-white text-[#0F1115] border border-[#E5E7EB] shadow-sm inline-flex items-center gap-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]"
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Zoom</span>
                </button>
              )}
            </div>

            <p className="text-xs text-[#525866] leading-relaxed">
              {currentMedia.caption}
            </p>

            {/* 3-Column Thumbnail Filmstrip */}
            <div
              aria-label="Product media thumbnails"
              className="grid grid-cols-3 gap-3.5 pt-1"
            >
              {visibleMedia.map((item, idx) => {
                const isSelected = idx === safeIndex;
                const thumbSrc =
                  item.type === 'video' ? item.poster ?? product.image : item.src;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View ${item.label}`}
                    aria-pressed={isSelected}
                    className={`text-left rounded-xl overflow-hidden bg-white border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                      isSelected
                        ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20'
                        : 'border-[#E5E7EB] hover:border-[#0F1115]/40'
                    }`}
                  >
                    <div className="relative aspect-[4/3] bg-[#F4F5F7] overflow-hidden">
                      <ProductImage
                        src={thumbSrc}
                        alt={item.label}
                        className="w-full h-full object-cover"
                      />
                      {item.type === 'video' && (
                        <div className="absolute inset-0 bg-[#0F1115]/35 flex items-center justify-center">
                          <span className="w-9 h-9 rounded-full bg-white/95 text-[#0F1115] inline-flex items-center justify-center shadow-sm">
                            <Play
                              className="w-4 h-4 fill-current ml-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="px-3 py-2.5 border-t border-[#F1F3F5] flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-medium truncate ${
                          isSelected ? 'text-[#2563EB]' : 'text-[#525866]'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="font-mono text-[10px] text-[#8A92A0] tabular-nums">
                        0{idx + 1}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Sticky Contiguous Purchase Module */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-[#F4F5F7]/65 rounded-2xl border border-[#E5E7EB] p-7 sm:p-8">
            <div className="flex items-center gap-2 text-xs text-[#525866]">
              <span>{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#15803D] font-semibold">
                {product.availability}
              </span>
            </div>

            <h1 className="mt-2.5 font-display text-3xl sm:text-[2rem] font-bold tracking-[-0.03em] text-[#0F1115] leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 pb-6 border-b border-[#E5E7EB] flex items-baseline justify-between gap-4">
              <span className="font-mono text-3xl font-medium text-[#0F1115] tabular-nums">
                {formatDT(product.priceDT)}
              </span>
              <span className="text-xs text-[#525866]">
                Benchmarked · {product.marketSource}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#525866]">
              {product.description}
            </p>

            {/* Key Hardware Summary */}
            <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white border border-[#E5E7EB]">
                <p className="text-[#525866]">Connectivity</p>
                <p className="mt-1 font-semibold text-[#0F1115]">
                  {product.connectivity}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-[#E5E7EB]">
                <p className="text-[#525866]">Battery</p>
                <p className="mt-1 font-semibold text-[#0F1115]">
                  {product.battery}
                </p>
              </div>
            </div>

            {/* Edition / Variant Selector */}
            <div className="mt-6">
              <p className="text-xs font-semibold text-[#0F1115]">
                Select Configuration
              </p>
              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.variants.map((variant) => {
                  const active = selectedVariant === variant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3.5 py-2.5 min-h-[42px] text-xs font-medium rounded-lg border text-left transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'border-[#2563EB] bg-white text-[#1D4ED8] ring-1 ring-[#2563EB]/20'
                          : 'border-[#E5E7EB] bg-white text-[#525866] hover:border-[#0F1115]/35 hover:text-[#0F1115]'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Primary Purchase Actions */}
            <div className="mt-7 space-y-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center justify-between border border-[#E5E7EB] rounded-lg h-12 px-1 bg-white w-32 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#525866] hover:text-[#0F1115] hover:bg-[#F4F5F7] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-sm font-medium tabular-nums text-[#0F1115]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#525866] hover:text-[#0F1115] hover:bg-[#F4F5F7] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className={`flex-1 h-12 px-5 rounded-lg text-sm font-semibold transition-colors duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                    justAdded
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <span className="tabular-nums">
                      Add to Cart · {formatDT(product.priceDT * quantity)}
                    </span>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuy}
                className="w-full h-12 px-5 rounded-lg bg-[#0F1115] text-white text-sm font-semibold hover:bg-[#272B33] transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                Order Now · Cash on Delivery
              </button>
            </div>

            {/* Fulfillment & SKU Details */}
            <dl className="mt-7 pt-5 border-t border-[#E5E7EB] space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#525866]">Tunisia Delivery</dt>
                <dd className="font-medium text-[#0F1115] text-right">
                  24–48h Dispatch · Free over 200 DT
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#525866]">Coverage</dt>
                <dd className="font-medium text-[#0F1115] text-right">
                  {product.warranty}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#525866]">Reference SKU</dt>
                <dd className="font-mono text-[#0F1115] text-right">
                  {product.sku}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      {/* Architectural Technical Specifications Band */}
      <section className="bg-[#F4F5F7] border-t border-[#E5E7EB] py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0F1115]">
              Technical Specifications
            </h2>
            <p className="mt-1.5 text-sm text-[#525866]">
              Verified hardware characteristics and Tunisian market benchmark for {product.name}.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E5EB] overflow-hidden">
            <dl className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 divide-[#E5E7EB]">
              {product.specs.map((spec, idx) => (
                <div
                  key={spec.label}
                  className={`px-6 py-4.5 flex items-center justify-between gap-4 text-sm border-b border-[#E5E7EB] ${
                    idx % 2 === 0 ? 'md:border-r' : ''
                  }`}
                >
                  <dt className="text-[#525866]">{spec.label}</dt>
                  <dd className="font-medium text-[#0F1115] text-right tabular-nums">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Explore Other Products */}
      <section className="bg-white border-t border-[#E5E7EB] py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex items-center justify-between gap-4 mb-8">
            <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#0F1115]">
              More from PulseTech
            </h2>
            <button
              type="button"
              onClick={onBack}
              className="text-sm font-semibold text-[#2563EB] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              View Full Catalog
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedProducts.map((other) => (
              <button
                key={other.id}
                type="button"
                onClick={() => onSelectProduct(other.id)}
                className="group text-left bg-[#F4F5F7]/60 hover:bg-white rounded-2xl border border-[#E5E7EB] p-4 flex items-center gap-5 transition-[transform,box-shadow,background-color] duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
              >
                <div className="w-32 aspect-[4/3] rounded-xl overflow-hidden bg-[#F4F5F7] shrink-0">
                  <ProductImage
                    src={other.image}
                    alt={other.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-[#525866]">
                    {other.category} · Ref. {other.marketSource}
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-[#0F1115] group-hover:text-[#2563EB] transition-colors truncate">
                    {other.name}
                  </p>
                  <p className="mt-1 font-mono text-sm font-medium text-[#0F1115] tabular-nums">
                    {formatDT(other.priceDT)}
                  </p>
                </div>
                <ArrowUpRight
                  className="w-5 h-5 text-[#8A92A0] group-hover:text-[#0F1115] transition-colors shrink-0 mr-2"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Fullscreen Photo Lightbox */}
      {isLightboxOpen && currentMedia.type === 'image' && (
        <div
          className="fixed inset-0 z-50 bg-[#0B0D12]/94 backdrop-blur-sm flex flex-col justify-between p-5 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen product photo viewer"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div className="flex items-center justify-between text-white">
            <p className="text-sm font-medium tabular-nums">
              {product.name} · {currentMedia.label} (0{safeIndex + 1} / 0
              {visibleMedia.length})
            </p>
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Close fullscreen viewer"
              className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center my-4"
            onClick={(e) => e.stopPropagation()}
          >
            <ProductImage
              src={currentMedia.src}
              alt={`${product.name} — ${currentMedia.label}`}
              className="max-h-[78vh] max-w-full rounded-xl object-contain"
            />

            {visibleMedia.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous media"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next media"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          <p className="text-center text-xs text-white/75">
            {currentMedia.caption}
          </p>
        </div>
      )}
    </div>
  );
}
