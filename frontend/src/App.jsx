import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Zap,
  ShieldCheck,
  MapPin,
  PhoneCall,
  CheckCircle2,
  PackageCheck,
  SlidersHorizontal,
  Sun,
  Scale,
  QrCode,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import Header from './components/Header';
import HeroMarketplace from './components/HeroMarketplace';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import RfqModal from './components/RfqModal';
import AuthModal from './components/AuthModal';
import AdminDashboardModal from './components/AdminDashboardModal';
import MyOrdersModal from './components/MyOrdersModal';
import LoginGate from './components/LoginGate';
import PowerCalculatorModal from './components/PowerCalculatorModal';
import CompareProfitModal from './components/CompareProfitModal';
import WarrantyVaultModal from './components/WarrantyVaultModal';
import { api } from './services/api';
import { formatLKR, getDiscountPercent, getTierUnitPrice } from './utils/format';

export default function App() {
  const [products, setProducts] = useState([]);
  const [flashDeals, setFlashDeals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [paymentMode, setPaymentMode] = useState('design_preview');

  // Theme ('vibrant' | 'midnight' | 'espresso')
  const [theme, setTheme] = useState(() => localStorage.getItem('ykp_theme') || 'vibrant');

  // Auth
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() => Boolean(localStorage.getItem('ykp_token')));
  const [authModal, setAuthModal] = useState({ open: false, portal: 'customer' });
  const [adminOpen, setAdminOpen] = useState(false);
  const [myOrdersOpen, setMyOrdersOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // Cart & Saved (persisted)
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ykp_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ykp_saved') || '[]');
    } catch {
      return [];
    }
  });

  // Modals / Drawers
  const [detailProduct, setDetailProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [rfqState, setRfqState] = useState({ open: false, product: null });
  const [powerCalcOpen, setPowerCalcOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [warrantyOpen, setWarrantyOpen] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
  const [toast, setToast] = useState('');

  const flashRef = useRef(null);
  const catalogRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ykp_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('ykp_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('ykp_saved', JSON.stringify(savedIds));
  }, [savedIds]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3200);
  }

  // Restore session if token exists
  useEffect(() => {
    const token = localStorage.getItem('ykp_token');
    if (!token) {
      setAuthChecking(false);
      return;
    }
    api
      .getMe()
      .then((res) => {
        setCurrentUser(res.user);
        if (res.user?.role === 'admin') {
          setAdminOpen(true);
        }
      })
      .catch(() => {
        localStorage.removeItem('ykp_token');
        setCurrentUser(null);
      })
      .finally(() => setAuthChecking(false));
  }, []);

  const loadMeta = useCallback(async () => {
    try {
      const [healthRes, catRes, flashRes] = await Promise.all([
        api.getHealth(),
        api.getCategories(),
        api.getProducts({ flashDeal: 'true', limit: 5 }),
      ]);
      setPaymentMode(healthRes?.paymentGateway?.mode || 'design_preview');
      setCategories(catRes.categories || []);
      setFlashDeals(flashRes.products || []);
    } catch (err) {
      setApiError(err.message || 'Unable to connect to YK Plaza server.');
    }
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const data = await api.getProducts({
        q: appliedSearch,
        category: selectedCategory,
        brand: selectedBrand,
        sort: sortBy,
        limit: 50,
      });
      setProducts(data.products || []);
      if (data.brands?.length) {
        setBrands(data.brands);
      }
    } catch (err) {
      setApiError(err.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [appliedSearch, selectedCategory, selectedBrand, sortBy]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  // Live search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedSearch(searchQuery);
    }, 260);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const visibleProducts = useMemo(() => {
    if (!showSavedOnly) return products;
    return products.filter((p) => savedIds.includes(p._id));
  }, [products, showSavedOnly, savedIds]);

  const cartSummary = useMemo(() => {
    let count = 0;
    let total = 0;
    for (const item of cart) {
      count += item.quantity;
      total += getTierUnitPrice(item.product, item.quantity) * item.quantity;
    }
    return { count, total };
  }, [cart]);

  function handleAddToCart(product, qty = 1) {
    setCart((prev) => {
      const existing = prev.find((i) => i.product._id === product._id);
      if (existing) {
        return prev.map((i) =>
          i.product._id === product._id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    showToast(`Added ${qty} × ${product.brand} to cart`);
  }

  function handleUpdateQty(productId, nextQty) {
    if (nextQty <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.product._id === productId ? { ...i, quantity: nextQty } : i))
    );
  }

  function handleRemoveItem(productId) {
    setCart((prev) => prev.filter((i) => i.product._id !== productId));
  }

  function handleToggleSave(productId) {
    setSavedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }

  function handleToggleCompare(productId) {
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 3) {
        showToast('You can compare up to 3 products at once');
        return prev;
      }
      return [...prev, productId];
    });
  }

  function handleSelectCategory(cat) {
    setSelectedCategory(cat);
    setShowSavedOnly(false);
    if (cat !== 'All' && catalogRef.current) {
      catalogRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleLogout() {
    localStorage.removeItem('ykp_token');
    setCurrentUser(null);
    setAdminOpen(false);
    setMyOrdersOpen(false);
    showToast('Signed out');
  }

  if (authChecking) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: 'var(--ivory)',
          color: 'var(--espresso)',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div className="brand-mark" style={{ margin: '0 auto 12px' }}>
            YK
          </div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Loading YK Plaza Electronics...</div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <LoginGate
        theme={theme}
        onChangeTheme={setTheme}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          showToast(`Welcome, ${user.name} (${user.role})`);
          if (user.role === 'admin') {
            setAdminOpen(true);
          }
        }}
      />
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => {
          setAppliedSearch(searchQuery);
          catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        categories={categories}
        cartCount={cartSummary.count}
        cartTotal={cartSummary.total}
        savedCount={savedIds.length}
        showSavedOnly={showSavedOnly}
        onToggleSavedOnly={() => setShowSavedOnly((s) => !s)}
        onOpenCart={() => setCartOpen(true)}
        onOpenRfq={() => setRfqState({ open: true, product: null })}
        currentUser={currentUser}
        onOpenAuth={(portal) => setAuthModal({ open: true, portal })}
        onLogout={handleLogout}
        onOpenMyOrders={() => setMyOrdersOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        theme={theme}
        onChangeTheme={setTheme}
      />

      <main style={{ flex: 1 }}>
        <HeroMarketplace
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
          onJumpToFlashDeals={() =>
            flashRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
          onOpenRfq={() => setRfqState({ open: true, product: null })}
          paymentMode={paymentMode}
        />

        {/* YK Plaza Exclusive Smart Tools (Unique Differentiators) */}
        <section className="unique-tools-section">
          <div className="container">
            <div className="unique-tools-grid">
              <button
                type="button"
                className="unique-tool-card"
                onClick={() => setPowerCalcOpen(true)}
              >
                <div className="unique-tool-icon">
                  <Sun size={22} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--caramel)', textTransform: 'uppercase' }}>
                    Exclusive Tool
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 14.5, color: 'var(--espresso)' }}>
                    Solar &amp; Electricity Bill Planner
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                    Match inverter kW &amp; estimate monthly bill
                  </div>
                </div>
                <ArrowRight size={16} color="var(--espresso-muted)" />
              </button>

              <button
                type="button"
                className="unique-tool-card"
                onClick={() => setCompareOpen(true)}
              >
                <div className="unique-tool-icon">
                  <Scale size={22} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--caramel)', textTransform: 'uppercase' }}>
                    Dealer Advantage
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 14.5, color: 'var(--espresso)' }}>
                    Spec Compare &amp; Profit Simulator
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                    Compare 3 items + calculate reseller profit
                  </div>
                </div>
                <ArrowRight size={16} color="var(--espresso-muted)" />
              </button>

              <button
                type="button"
                className="unique-tool-card"
                onClick={() => setWarrantyOpen(true)}
              >
                <div className="unique-tool-icon">
                  <QrCode size={22} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--caramel)', textTransform: 'uppercase' }}>
                    Paperless Care
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 14.5, color: 'var(--espresso)' }}>
                    Digital Warranty &amp; Service Vault
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                    Verify E-Warranty QR &amp; book technicians
                  </div>
                </div>
                <ArrowRight size={16} color="var(--espresso-muted)" />
              </button>
            </div>
          </div>
        </section>

        {/* Flash Deals Strip */}
        {flashDeals.length > 0 && (
          <section className="flash-section" ref={flashRef}>
            <div className="container">
              <div className="flash-wrapper">
                <div className="section-header" style={{ marginBottom: 14 }}>
                  <div>
                    <h2
                      className="section-title"
                      style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                    >
                      <Zap size={22} color="var(--caramel)" fill="var(--caramel)" />
                      Flash Deals &amp; Hot Showroom Picks
                    </h2>
                    <p className="section-sub">
                      Direct showroom markdowns + bulk wholesale pricing tiers
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-outline-espresso"
                    style={{ width: 'auto', padding: '7px 16px' }}
                    onClick={() => {
                      setSelectedCategory('All');
                      setSelectedBrand('All');
                      catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    View Full Catalog
                  </button>
                </div>

                <div className="flash-grid">
                  {flashDeals.map((item) => {
                    const off = getDiscountPercent(item);
                    return (
                      <div
                        key={item._id}
                        className="flash-card"
                        onClick={() => setDetailProduct(item)}
                      >
                        <div className="flash-img-box">
                          {off > 0 && <span className="discount-tag">-{off}%</span>}
                          <img src={item.images?.[0]} alt={item.title} />
                        </div>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--caramel)' }}>
                          {item.brand}
                        </div>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 13,
                            lineHeight: 1.3,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            minHeight: 34,
                          }}
                        >
                          {item.title}
                        </div>
                        <div style={{ marginTop: 'auto' }}>
                          <div style={{ fontSize: 15.5, fontWeight: 800 }}>
                            {formatLKR(item.price)}
                          </div>
                          {item.originalPrice > item.price && (
                            <div
                              style={{
                                fontSize: 11.5,
                                color: 'var(--espresso-muted)',
                                textDecoration: 'line-through',
                              }}
                            >
                              {formatLKR(item.originalPrice)}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Main Product Marketplace Catalog */}
        <section className="catalog-section" ref={catalogRef}>
          <div className="container">
            <div className="section-header">
              <div>
                <h2 className="section-title">
                  {showSavedOnly
                    ? 'Your Saved Electronics'
                    : selectedCategory === 'All'
                    ? 'All Electronics & Home Appliances'
                    : selectedCategory}
                </h2>
                <p className="section-sub">
                  Showing {visibleProducts.length} verified product(s) • Click any item for bulk
                  tier pricing &amp; specs
                </p>
              </div>
            </div>

            {/* Filter & Sort Toolbar */}
            <div className="filter-toolbar">
              <div className="brand-pills">
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: 'var(--espresso-muted)',
                    marginRight: 4,
                  }}
                >
                  <SlidersHorizontal size={14} /> Brands:
                </span>
                <button
                  type="button"
                  className={`brand-pill ${selectedBrand === 'All' ? 'active' : ''}`}
                  onClick={() => setSelectedBrand('All')}
                >
                  All
                </button>
                {brands.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    className={`brand-pill ${selectedBrand === brand ? 'active' : ''}`}
                    onClick={() => setSelectedBrand(brand)}
                  >
                    {brand}
                  </button>
                ))}
              </div>

              <div className="sort-controls">
                <label
                  htmlFor="sort-select"
                  style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--espresso-muted)' }}
                >
                  Sort by:
                </label>
                <select
                  id="sort-select"
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="popular">Most Popular</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {apiError && (
              <div
                className="panel-card"
                style={{
                  padding: 20,
                  marginBottom: 18,
                  borderColor: 'var(--danger)',
                  color: 'var(--danger)',
                }}
              >
                {apiError}
              </div>
            )}

            {loading ? (
              <div className="product-grid">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <div
                    key={n}
                    className="panel-card"
                    style={{ height: 370, background: 'var(--linen-light)', opacity: 0.7 }}
                  />
                ))}
              </div>
            ) : visibleProducts.length === 0 ? (
              <div className="panel-card" style={{ padding: 48, textAlign: 'center' }}>
                <PackageCheck size={42} color="var(--caramel)" style={{ margin: '0 auto 10px' }} />
                <h3 style={{ margin: '0 0 6px' }}>No matching electronics found</h3>
                <p style={{ margin: '0 0 16px', color: 'var(--espresso-muted)', fontSize: 14 }}>
                  Try clearing your search or switching back to All Categories.
                </p>
                <button
                  type="button"
                  className="btn-primary-caramel"
                  onClick={() => {
                    setSearchQuery('');
                    setAppliedSearch('');
                    setSelectedCategory('All');
                    setSelectedBrand('All');
                    setShowSavedOnly(false);
                  }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    isSaved={savedIds.includes(product._id)}
                    isCompared={compareIds.includes(product._id)}
                    onToggleSave={handleToggleSave}
                    onToggleCompare={handleToggleCompare}
                    onOpenDetail={(p) => setDetailProduct(p)}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Authentic Storefront Trust Showcase */}
        <section className="showroom-section">
          <div className="container showroom-grid">
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  color: 'var(--caramel)',
                  marginBottom: 8,
                }}
              >
                <ShieldCheck size={15} /> Visit Our Physical Showroom
              </span>
              <h2
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: 28,
                  margin: '0 0 10px',
                }}
              >
                YK PLAZA — 39, Stanley Road, Jaffna
              </h2>
              <p style={{ color: 'var(--espresso-soft)', fontSize: 14.5, margin: '0 0 16px' }}>
                Every product listed on our online marketplace is backed by real showroom stock,
                manufacturer warranty cards, and dedicated after-sales service. Shop online or
                inspect appliances in person.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 13.5 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={16} color="var(--caramel)" /> 39, Stanley Road, Jaffna
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <PhoneCall size={16} color="var(--caramel)" /> 021 222 3536
                </span>
              </div>
            </div>

            <div className="showroom-photos">
              <div className="showroom-photo-frame">
                <img src="/images/yk-plaza-storefront.jpg" alt="YK Plaza Jaffna Building" />
              </div>
              <div className="showroom-photo-frame">
                <img src="/images/yk-plaza-appliances.jpg" alt="YK Plaza Appliances Display" />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div className="brand-mark" style={{ width: 38, height: 38, fontSize: 16 }}>
                  YK
                </div>
                <strong style={{ fontSize: 18, color: '#FFFFFF' }}>YK PLAZA</strong>
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0, opacity: 0.82 }}>
                Direct retail &amp; B2B wholesale electronics marketplace for refrigerators, gas
                cookers, kitchen grinders, audio systems, smart TVs, and solar backup kits.
              </p>
            </div>

            <div>
              <h4 className="footer-heading">Top Categories</h4>
              <div style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                <span>Refrigerators &amp; Cooling</span>
                <span>Kitchen Appliances</span>
                <span>Gas Stoves &amp; Cookers</span>
                <span>Audio &amp; Party Speakers</span>
              </div>
            </div>

            <div>
              <h4 className="footer-heading">Buyer Services</h4>
              <div style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                <span>Wholesale Tier Discounts</span>
                <span>Bulk Quote Requests (RFQ)</span>
                <span>Customer &amp; Admin Portals</span>
                <span>Payment API Ready Architecture</span>
              </div>
            </div>

            <div>
              <h4 className="footer-heading">Showroom Contact</h4>
              <div style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                <span>39, Stanley Road, Jaffna</span>
                <span>Tel: 021 222 3536</span>
                <span>Mon–Sat: 9:00 AM – 8:00 PM</span>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} YK Plaza Electronics. All rights reserved.</span>
            <span>Customer &amp; Admin Auth • Payment Gateway UI Design Ready</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onAddToCart={handleAddToCart}
        onOpenRfq={(p) => setRfqState({ open: true, product: p })}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        key={currentUser?.id || 'guest'}
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cartItems={cart}
        paymentMode={paymentMode}
        currentUser={currentUser}
        onOrderComplete={() => {
          setCart([]);
          showToast('Order saved! Receipt ready.');
        }}
      />

      <RfqModal
        key={rfqState.product?._id || 'generic-rfq'}
        isOpen={rfqState.open}
        onClose={() => setRfqState({ open: false, product: null })}
        initialProduct={rfqState.product}
      />

      <AuthModal
        key={authModal.portal}
        isOpen={authModal.open}
        initialPortal={authModal.portal}
        onClose={() => setAuthModal({ open: false, portal: 'customer' })}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          showToast(`Welcome, ${user.name} (${user.role})`);
          if (user.role === 'admin') {
            setAdminOpen(true);
          }
        }}
      />

      <AdminDashboardModal
        isOpen={adminOpen && currentUser?.role === 'admin'}
        onClose={() => setAdminOpen(false)}
        products={products}
        onProductsChanged={() => {
          loadCatalog();
          loadMeta();
        }}
      />

      <MyOrdersModal
        isOpen={myOrdersOpen}
        onClose={() => setMyOrdersOpen(false)}
        user={currentUser}
      />

      <PowerCalculatorModal
        isOpen={powerCalcOpen}
        onClose={() => setPowerCalcOpen(false)}
        products={products}
        onAddToCart={handleAddToCart}
      />

      <CompareProfitModal
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        products={products}
        compareIds={compareIds}
        onAddCompare={(id) => handleToggleCompare(id)}
        onRemoveCompare={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
        onAddToCart={handleAddToCart}
      />

      <WarrantyVaultModal
        key={currentUser?.id || 'warranty'}
        isOpen={warrantyOpen}
        onClose={() => setWarrantyOpen(false)}
        products={products}
        currentUser={currentUser}
      />

      {compareIds.length > 0 && (
        <div className="compare-tray">
          <Sparkles size={16} color="#F4B956" />
          <span style={{ fontSize: 13, fontWeight: 700 }}>
            {compareIds.length} item(s) selected to compare
          </span>
          <button
            type="button"
            className="btn-primary-caramel"
            style={{ padding: '6px 14px', fontSize: 12.5 }}
            onClick={() => setCompareOpen(true)}
          >
            Compare &amp; Profit
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(255,255,255,0.75)',
              cursor: 'pointer',
              fontSize: 12,
            }}
          >
            Clear
          </button>
        </div>
      )}

      {toast && (
        <div className="toast-banner">
          <CheckCircle2 size={17} color="#F4B956" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
