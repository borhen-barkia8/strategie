import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Play, Search } from 'lucide-react';
import {
  CartItem,
  OrderRecord,
  PRODUCTS,
  Product,
  ProductCategory,
  formatDT,
} from './data/products';
import { Header } from './components/Header';
import { ProductImage } from './components/ProductImage';
import { ProductPage } from './components/ProductPage';
import { CartDrawer } from './components/CartDrawer';
import { Logo } from './components/Logo';

const CART_STORAGE_KEY = 'pulsetech_cart_v1';
const ORDERS_STORAGE_KEY = 'pulsetech_orders_v1';

type CategoryFilter = 'All' | ProductCategory;

const CATEGORY_FILTERS: CategoryFilter[] = ['All', 'Gaming', 'Wearables', 'Audio'];

function parseProductIdFromHash(): string | null {
  const hash = window.location.hash;
  if (hash.startsWith('#/product/')) {
    const id = hash.slice('#/product/'.length);
    return PRODUCTS.some((p) => p.id === id) ? id : null;
  }
  return null;
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [activeProductId, setActiveProductId] = useState<string | null>(() =>
    parseProductIdFromHash()
  );
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroProductId, setHeroProductId] = useState<string>(PRODUCTS[0].id);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      const nextId = parseProductIdFromHash();
      setActiveProductId(nextId);
      if (nextId) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const openProductPage = useCallback((productId: string) => {
    setActiveProductId(productId);
    const targetHash = `#/product/${productId}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateHome = useCallback((sectionId?: string) => {
    setActiveProductId(null);
    if (window.location.hash.startsWith('#/product/')) {
      window.history.pushState(
        null,
        '',
        sectionId && sectionId !== 'top' ? `#${sectionId}` : '#'
      );
    }
    window.requestAnimationFrame(() => {
      if (sectionId && sectionId !== 'top') {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }, []);

  const activeProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === activeProductId) ?? null,
    [activeProductId]
  );

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const heroProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === heroProductId) ?? PRODUCTS[0],
    [heroProductId]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory =
        activeCategory === 'All' || product.category === activeCategory;
      const matchesQuery =
        query === '' ||
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.shortTagline.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  const handleAddToCart = (
    product: Product,
    variant: string = product.variants[0],
    quantity: number = 1
  ) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.variant === variant
      );
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { productId: product.id, variant, quantity }];
    });

    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((current) => (current === product.id ? null : current));
    }, 1100);
  };

  const handleBuyNow = (
    product: Product,
    variant: string,
    quantity: number
  ) => {
    handleAddToCart(product, variant, quantity);
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (
    productId: string,
    variant: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variant === variant
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variant === variant)
      )
    );
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-[#0F1115]">
      <Header
        cartCount={totalCartItems}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateHome={navigateHome}
      />

      <main className="flex-1">
        {activeProduct ? (
          <ProductPage
            product={activeProduct}
            onBack={() => navigateHome('products')}
            onSelectProduct={openProductPage}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
          />
        ) : (
          <>
            {/* Section 1: Flagship Obsidian Hardware Hero */}
            <section className="bg-[#0E1015] text-white border-b border-white/10">
              <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                  {/* Left: Editorial Copy & Proof Metrics */}
                  <div className="lg:col-span-5 flex flex-col justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#60A5FA] tracking-[0.01em]">
                        PulseTech Tunisia · Curated Hardware
                      </p>

                      <h1
                        className="mt-4 font-display font-bold tracking-[-0.03em] text-white leading-[1.06]"
                        style={{
                          fontSize: 'clamp(2.4rem, 4.2vw, 3.65rem)',
                          textWrap: 'balance',
                        }}
                      >
                        Precision everyday tech, priced transparently in DT.
                      </h1>

                      <p className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#A3ABB8] max-w-lg tracking-[0.005em]">
                        Three benchmarked devices across gaming, wearables, and wireless audio—paired with studio galleries, HD showcase videos, and nationwide Cash on Delivery.
                      </p>

                      <div className="mt-8 flex flex-wrap items-center gap-5">
                        <a
                          href="#products"
                          className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
                        >
                          <span>Explore Collection</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </a>

                        <a
                          href="#compare"
                          className="inline-flex items-center gap-1.5 py-2 min-h-[44px] text-sm font-medium text-white/85 hover:text-white hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
                        >
                          <span>Compare Specifications</span>
                        </a>
                      </div>
                    </div>

                    {/* Clean Architectural Proof Baseline */}
                    <dl className="mt-12 pt-7 border-t border-white/10 grid grid-cols-3 gap-4">
                      <div>
                        <dt className="text-xs text-[#8E97A8]">Verified Models</dt>
                        <dd className="mt-1 font-mono text-lg font-medium text-white tabular-nums">
                          03
                        </dd>
                      </div>
                      <div className="border-l border-white/10 pl-4">
                        <dt className="text-xs text-[#8E97A8]">COD Coverage</dt>
                        <dd className="mt-1 font-mono text-lg font-medium text-white tabular-nums">
                          24 Gov.
                        </dd>
                      </div>
                      <div className="border-l border-white/10 pl-4">
                        <dt className="text-xs text-[#8E97A8]">Free Shipping</dt>
                        <dd className="mt-1 font-mono text-lg font-medium text-white tabular-nums">
                          200 DT+
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Right: Interactive Flagship Spotlight Stage */}
                  <div className="lg:col-span-7 flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => openProductPage(heroProduct.id)}
                      aria-label={`Inspect ${heroProduct.name} gallery and video`}
                      className="relative flex-1 min-h-[300px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-white/12 bg-[#161922] group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
                    >
                      <ProductImage
                        src={heroProduct.image}
                        alt={heroProduct.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#0B0D12]/90 via-[#0B0D12]/25 to-transparent"
                        aria-hidden="true"
                      />

                      <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div>
                          <p className="text-xs text-white/75 tracking-[0.01em]">
                            {heroProduct.category} · Ref. {heroProduct.marketSource}
                          </p>
                          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-white">
                            {heroProduct.name}
                          </h2>
                          <p className="mt-1 text-sm text-white/80 max-w-md">
                            {heroProduct.shortTagline}
                          </p>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <span className="font-mono text-xl sm:text-2xl font-medium text-white tabular-nums">
                            {formatDT(heroProduct.priceDT)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#93C5FD] group-hover:text-white transition-colors whitespace-nowrap">
                            <span>View Photos &amp; Video</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Architectural 3-Model Switcher Bar */}
                    <div
                      role="tablist"
                      aria-label="Spotlight products"
                      className="grid grid-cols-3 gap-2"
                    >
                      {PRODUCTS.map((item, idx) => {
                        const isActive = item.id === heroProduct.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setHeroProductId(item.id)}
                            className={`px-4 py-3 rounded-xl border text-left transition-colors duration-150 cursor-pointer ${
                              isActive
                                ? 'bg-white/10 border-white/25 text-white'
                                : 'bg-white/[0.03] border-white/8 text-[#8E97A8] hover:bg-white/[0.06] hover:text-white'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] opacity-70 tabular-nums">
                                0{idx + 1}
                              </span>
                              <span className="font-mono text-xs tabular-nums">
                                {formatDT(item.priceDT)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs sm:text-sm font-semibold truncate">
                              {item.brand}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Featured Product Catalog */}
            <section
              id="products"
              className="bg-white py-20 lg:py-24"
            >
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E5E7EB] mb-10">
                  <div>
                    <p className="text-xs font-semibold text-[#2563EB]">
                      01. Hardware Catalog
                    </p>
                    <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#0F1115]">
                      Featured Collection
                    </h2>
                    <p className="mt-2 text-sm text-[#525866] max-w-xl">
                      Select any device to open its dedicated product page with studio photography, lifestyle views, and HD video.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <div className="relative">
                      <Search
                        className="w-4 h-4 text-[#525866] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search devices..."
                        aria-label="Search products"
                        className="w-full sm:w-56 h-10 pl-10 pr-3.5 rounded-lg bg-[#F4F5F7] border border-transparent text-sm text-[#0F1115] placeholder:text-[#525866] focus:bg-white focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 transition-colors"
                      />
                    </div>

                    <div
                      role="tablist"
                      aria-label="Filter products by category"
                      className="inline-flex items-center p-1 bg-[#F4F5F7] rounded-lg overflow-x-auto"
                    >
                      {CATEGORY_FILTERS.map((category) => {
                        const active = activeCategory === category;
                        return (
                          <button
                            key={category}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setActiveCategory(category)}
                            className={`px-3.5 py-1.5 min-h-[32px] text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? 'bg-white text-[#0F1115] shadow-xs'
                                : 'text-[#525866] hover:text-[#0F1115]'
                            }`}
                          >
                            {category}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="bg-[#F4F5F7] rounded-2xl py-16 px-6 text-center">
                    <p className="font-display text-lg font-semibold text-[#0F1115]">
                      No matching devices found
                    </p>
                    <p className="mt-1.5 text-sm text-[#525866]">
                      Clear your search or filter to view the full PulseTech lineup.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCategory('All');
                        setSearchQuery('');
                      }}
                      className="mt-6 px-5 py-2.5 rounded-lg bg-[#0F1115] text-white text-xs font-semibold hover:bg-[#2563EB] transition-colors cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredProducts.map((product, index) => {
                      const isAdded = recentlyAddedId === product.id;
                      const photoTotal = product.gallery.filter(
                        (m) => m.type === 'image'
                      ).length;
                      return (
                        <article
                          key={product.id}
                          className="group bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden flex flex-col transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:border-[#D0D5DD]"
                        >
                          <button
                            type="button"
                            onClick={() => openProductPage(product.id)}
                            aria-label={`Open ${product.name} page`}
                            className="relative w-full aspect-[4/3] bg-[#F4F5F7] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2563EB]"
                          >
                            <ProductImage
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-0"
                            />
                            <ProductImage
                              src={product.hoverImage}
                              alt={`${product.name} lifestyle preview`}
                              className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                            />
                          </button>

                          <div className="p-7 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between gap-2 text-xs text-[#525866]">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[#8A92A0] tabular-nums">
                                    0{index + 1}
                                  </span>
                                  <span>{product.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#15803D] font-medium">
                                    {product.availability}
                                  </span>
                                </div>
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Play className="w-3 h-3" aria-hidden="true" />
                                  <span>{photoTotal} photos + video</span>
                                </span>
                              </div>

                              <h3 className="mt-2.5 font-display text-xl font-bold tracking-[-0.02em] text-[#0F1115]">
                                <button
                                  type="button"
                                  onClick={() => openProductPage(product.id)}
                                  className="text-left hover:text-[#2563EB] transition-colors cursor-pointer"
                                >
                                  {product.name}
                                </button>
                              </h3>

                              <p className="mt-1.5 text-sm text-[#525866] leading-relaxed">
                                {product.shortTagline}
                              </p>

                              <p className="mt-3 text-xs text-[#6B7280]">
                                {product.connectivity} · {product.battery}
                              </p>
                            </div>

                            <div className="mt-7 pt-5 border-t border-[#F1F3F5] flex items-end justify-between gap-3">
                              <div>
                                <p className="font-mono text-xl font-medium text-[#0F1115] tabular-nums leading-none">
                                  {formatDT(product.priceDT)}
                                </p>
                                <p className="mt-1.5 text-xs text-[#525866]">
                                  Ref. {product.marketSource}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openProductPage(product.id)}
                                  className="px-3 py-2 min-h-[40px] rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#0F1115] hover:border-[#0F1115] transition-colors duration-150 whitespace-nowrap cursor-pointer"
                                >
                                  Inspect
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleAddToCart(product)}
                                  className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors duration-150 inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                                    isAdded
                                      ? 'bg-[#15803D] text-white'
                                      : 'bg-[#0F1115] text-white hover:bg-[#2563EB]'
                                  }`}
                                >
                                  {isAdded ? (
                                    <>
                                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Added</span>
                                    </>
                                  ) : (
                                    <span>Add to Cart</span>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Section 3: Architectural Comparison Matrix & Delivery Terms */}
            <section
              id="compare"
              className="bg-[#F4F5F7] border-t border-[#E5E7EB] py-20 lg:py-24"
            >
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <div className="mb-10 max-w-2xl">
                  <p className="text-xs font-semibold text-[#2563EB]">
                    02. Market Benchmark
                  </p>
                  <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#0F1115]">
                    Tunisia Reference Comparison
                  </h2>
                  <p className="mt-2 text-sm text-[#525866]">
                    Side-by-side breakdown of specifications, battery endurance, and local Tunisian retailer reference pricing.
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-[#E2E5EB] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-[#E5E7EB] bg-[#FAFAFB] text-xs font-semibold text-[#525866]">
                          <th className="py-4 px-6 whitespace-nowrap">Device</th>
                          <th className="py-4 px-5 whitespace-nowrap">Category</th>
                          <th className="py-4 px-5 whitespace-nowrap">Key Highlight</th>
                          <th className="py-4 px-5 whitespace-nowrap">Connectivity</th>
                          <th className="py-4 px-5 whitespace-nowrap">Retailer Ref.</th>
                          <th className="py-4 px-5 text-right whitespace-nowrap">
                            Price
                          </th>
                          <th className="py-4 px-6 text-right whitespace-nowrap">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E7EB]">
                        {PRODUCTS.map((product) => (
                          <tr
                            key={product.id}
                            className="hover:bg-[#F8F9FB] transition-colors"
                          >
                            <td className="py-4 px-6 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openProductPage(product.id)}
                                className="inline-flex items-center gap-3.5 text-left group cursor-pointer"
                              >
                                <div className="w-12 h-9 rounded-md overflow-hidden bg-[#F4F5F7] border border-[#E5E7EB] shrink-0">
                                  <ProductImage
                                    src={product.image}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <span className="font-display font-semibold text-[#0F1115] group-hover:text-[#2563EB] transition-colors">
                                  {product.name}
                                </span>
                              </button>
                            </td>
                            <td className="py-4 px-5 text-[#525866] whitespace-nowrap">
                              {product.category}
                            </td>
                            <td className="py-4 px-5 text-[#525866] whitespace-nowrap">
                              {product.keyFeature}
                            </td>
                            <td className="py-4 px-5 text-[#525866] whitespace-nowrap">
                              {product.connectivity}
                            </td>
                            <td className="py-4 px-5 text-[#525866] whitespace-nowrap">
                              {product.marketSource}
                            </td>
                            <td className="py-4 px-5 text-right font-mono font-medium text-[#0F1115] tabular-nums whitespace-nowrap">
                              {formatDT(product.priceDT)}
                            </td>
                            <td className="py-4 px-6 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-4">
                                <button
                                  type="button"
                                  onClick={() => openProductPage(product.id)}
                                  className="text-xs font-semibold text-[#0F1115] hover:text-[#2563EB] transition-colors cursor-pointer"
                                >
                                  View Page
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleAddToCart(product)}
                                  className="text-xs font-semibold text-[#2563EB] hover:underline underline-offset-4 cursor-pointer"
                                >
                                  Add
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Delivery & Warranty Guarantee Strip */}
                <div
                  id="delivery"
                  className="mt-16 pt-14 border-t border-[#E2E5EB] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E2E5EB]"
                >
                  <div className="pb-8 md:pb-0 md:pr-8">
                    <p className="font-mono text-xs text-[#2563EB]">01</p>
                    <h3 className="mt-2 font-display text-lg font-bold text-[#0F1115]">
                      Cash on Delivery
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525866]">
                      No card required online. Verify your order at delivery and pay directly in Tunisian Dinars across all 24 governorates.
                    </p>
                  </div>

                  <div className="py-8 md:py-0 md:px-8">
                    <p className="font-mono text-xs text-[#2563EB]">02</p>
                    <h3 className="mt-2 font-display text-lg font-bold text-[#0F1115]">
                      24–48h Nationwide Dispatch
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525866]">
                      Complimentary courier shipping on orders of 200 DT or above. Orders below 200 DT ship for a flat 7 DT rate from Tunis.
                    </p>
                  </div>

                  <div className="pt-8 md:pt-0 md:pl-8">
                    <p className="font-mono text-xs text-[#2563EB]">03</p>
                    <h3 className="mt-2 font-display text-lg font-bold text-[#0F1115]">
                      1-Year Local Warranty
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#525866]">
                      Every White Shark, Mibro, and INKAX device is backed by a 12-month local hardware warranty and responsive Tunis support.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Section 4: Flagship Obsidian Footer */}
      <footer
        id="contact"
        className="bg-[#0E1015] text-white border-t border-white/10"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            <div className="md:col-span-5">
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  navigateHome('top');
                }}
                aria-label="PulseTech — home"
                className="inline-flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60A5FA]"
              >
                <Logo tone="light" markClassName="h-8 w-8" wordmarkClassName="text-xl" />
              </a>
              <p className="mt-3 text-sm text-[#8E97A8] max-w-sm leading-relaxed">
                Curated everyday consumer electronics benchmarked for Tunisia, with transparent DT pricing and Cash on Delivery.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="text-xs font-semibold text-white/90">Storefront</p>
              <ul className="space-y-2 text-[#8E97A8]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateHome('products')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Featured Collection
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateHome('compare')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Tunisia Comparison
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateHome('delivery')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Delivery &amp; Warranty
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-sm">
              <p className="text-xs font-semibold text-white/90">
                Customer Support
              </p>
              <ul className="space-y-2 text-[#8E97A8]">
                <li>
                  <a
                    href="mailto:contact@pulsetech.tn"
                    className="hover:text-white transition-colors"
                  >
                    contact@pulsetech.tn
                  </a>
                </li>
                <li>
                  <a
                    href="tel:+21671000000"
                    className="font-mono text-xs tabular-nums hover:text-white transition-colors"
                  >
                    +216 71 000 000
                  </a>
                </li>
                <li className="text-xs text-[#6B7280]">
                  Tunis, Tunisia · Mon–Sat 09:00–18:00
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B7280]">
            <span>© 2026 PulseTech. All rights reserved.</span>
            <span>Priced in Tunisian Dinars (DT)</span>
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        orders={orders}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
