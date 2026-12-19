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
  MessageCircle,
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
  const [quickBookItems, setQuickBookItems] = useState(null);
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

  // Restore session silently in background if token exists (never blocks public storefront)
  useEffect(() => {
    const token = localStorage.getItem('ykp_token');
    if (!token) {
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
      });
  }, []);

  const loadMeta = useCallback(async () => {
    try {
      const [healthRes, catRes, flashRes] = await Promise.all([
        api.getHealth(),
        api.getCategories(),
        api.getProducts({ category: 'Mega Combo Offers', limit: 5 }),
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
        limit: 120,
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

  function handleBookNow(product, quantity = 1) {
    setQuickBookItems([{ product, quantity: Math.max(1, Number(quantity) || 1) }]);
    setCheckoutOpen(true);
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
          onJumpToCatalog={() =>
            catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
          onOpenRfq={() => setRfqState({ open: true, product: null })}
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
                      YK Plaza Mega Combo Offers (Red Mark Specials)
                    </h2>
                    <p className="section-sub">
                      Complete TV, Washing Machine &amp; Fridge home bundles at unbeatable showroom prices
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
                          {off > 0 && <span className="discount-tag">OFFER -{off}%</span>}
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
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBookNow(item, 1);
                            }}
                            style={{
                              width: '100%',
                              marginTop: 8,
                              padding: '7px 10px',
                              borderRadius: 999,
                              border: 'none',
                              background: '#16794B',
                              color: '#FFFFFF',
                              fontWeight: 700,
                              fontSize: 12,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 5,
                            }}
                          >
                            <MessageCircle size={13} />
                            Book Combo
                          </button>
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
                    ? 'All In-Stock TVs, Washing Machines & Refrigerators'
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
                    onBookNow={handleBookNow}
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
                YK PLAZA — Jaffna’s Award-Winning Flagship Store
              </h2>
              <p style={{ color: 'var(--espresso-soft)', fontSize: 14.5, margin: '0 0 16px' }}>
                Recognized as an All-Island Top Dealer by Samsung, Panasonic, Singer &amp; Innovex
                (2025–2026). Every product is backed by genuine showroom stock, official warranty
                cards, and islandwide service across Jaffna, Chavakachcheri &amp; Nelliyadi.
              </p>
              <div style={{ display: 'grid', gap: 6, fontSize: 13.5 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={16} color="var(--caramel)" /> Head Showroom: 39, Stanley Road, Jaffna (021 222 3536)
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <PhoneCall size={16} color="var(--caramel)" /> Jaffna: 076 6289 007 • Chavakachcheri: 077 6189 007 • Nelliyadi: 077 6589 007
                </span>
              </div>
            </div>

            <div className="showroom-photos" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
              <div className="showroom-photo-frame">
                <img src="/images/yk-plaza-storefront.jpg" alt="YK Plaza Jaffna Building" />
              </div>
              <div className="showroom-photo-frame">
                <img src="/images/yk-plaza-awards.jpg" alt="YK Plaza Top Dealer Awards" />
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
                <div className="brand-mark" style={{ width: 42, height: 42 }}>
                  <img src="/images/yk-plaza-logo.jpg" alt="YK Plaza Logo" />
                </div>
                <strong style={{ fontSize: 18, color: '#FFFFFF' }}>YK PLAZA</strong>
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0, opacity: 0.82 }}>
                Direct retail &amp; wholesale showroom stock for LED &amp; 4K Smart TVs,
                Washing Machines, and Inverter Refrigerators across Jaffna, Chavakachcheri &amp;
                Nelliyadi.
              </p>
            </div>

            <div>
              <h4 className="footer-heading">Top Categories</h4>
              <div style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                <span>LED &amp; 4K Smart TVs</span>
                <span>Front &amp; Top-Load Washers</span>
                <span>Inverter Refrigerators</span>
                <span>Mini Bar Fridges</span>
              </div>
            </div>

            <div>
              <h4 className="footer-heading">Buyer Services</h4>
              <div style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                <span>Wholesale Tier Discounts</span>
                <span>Bulk Quote Requests (RFQ)</span>
                <span>Customer &amp; Admin Portals</span>
                <span>Direct WhatsApp Orders (+94 78 859 0402)</span>
              </div>
            </div>

            <div>
              <h4 className="footer-heading">Branches &amp; Contact</h4>
              <div style={{ display: 'grid', gap: 6, fontSize: 13 }}>
                <span>39, Stanley Rd, Jaffna • 021 222 3536</span>
                <span>Jaffna: 076 6289 007</span>
                <span>Chavakachcheri: 077 6189 007</span>
                <span>Nelliyadi: 077 6589 007</span>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} YK Plaza Electronics. All rights reserved.</span>
            <span>Customer &amp; Admin Auth • Direct WhatsApp Ordering (+94 78 859 0402)</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onAddToCart={handleAddToCart}
        onBookNow={handleBookNow}
        onOpenRfq={(p) => setRfqState({ open: true, product: p })}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedCheckout={() => {
          setQuickBookItems(null);
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        key={currentUser?.id || 'guest'}
        isOpen={checkoutOpen}
        onClose={() => {
          setCheckoutOpen(false);
          setQuickBookItems(null);
        }}
        cartItems={quickBookItems && quickBookItems.length > 0 ? quickBookItems : cart}
        isQuickBook={Boolean(quickBookItems && quickBookItems.length > 0)}
        currentUser={currentUser}
        onOrderComplete={(wasQuickBook) => {
          if (!wasQuickBook) {
            setCart([]);
          }
          showToast('Booking saved! Sending details with your name to WhatsApp (+94 78 859 0402).');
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
