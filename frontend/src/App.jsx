import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ShieldCheck,
  MapPin,
  PhoneCall,
  CheckCircle2,
  PackageCheck,
  SlidersHorizontal,
  Sparkles,
  MessageCircle,
  LayoutGrid,
  List,
  Truck,
  BadgePercent,
  Headphones,
  Award,
  HelpCircle,
  Send,
  Instagram,
  Facebook,
} from 'lucide-react';
import Header from './components/Header';
import HeroMarketplace from './components/HeroMarketplace';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import CheckoutModal from './components/CheckoutModal';
import AuthModal from './components/AuthModal';
import AdminDashboardModal from './components/AdminDashboardModal';
import MyOrdersModal from './components/MyOrdersModal';
import PowerCalculatorModal from './components/PowerCalculatorModal';
import CompareProfitModal from './components/CompareProfitModal';
import StoreLocatorModal from './components/StoreLocatorModal';
import FloatingWhatsAppWidget from './components/FloatingWhatsAppWidget';
import { api } from './services/api';

export default function App() {
  const [products, setProducts] = useState([]);
  const [menuProducts, setMenuProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  // Theme ('vibrant' | 'midnight')
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('ykp_theme');
    return saved === 'midnight' ? 'midnight' : 'vibrant';
  });

  // Auth (unified login: Admin unlocks silently only for admin account; new customers can sign up)
  const [currentUser, setCurrentUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [myOrdersOpen, setMyOrdersOpen] = useState(false);

  // Filters (Alibaba + Singhagiri Retail Filters)
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(24);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showAllCatalog, setShowAllCatalog] = useState(false);

  // Saved Wishlist (persisted)
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ykp_saved') || '[]');
    } catch {
      return [];
    }
  });

  // Modals
  const [detailProduct, setDetailProduct] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [quickBookItems, setQuickBookItems] = useState(null);
  const [powerCalcOpen, setPowerCalcOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [storeLocatorOpen, setStoreLocatorOpen] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
  const [toast, setToast] = useState('');

  const catalogRef = useRef(null);
  const catalogReqRef = useRef(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ykp_theme', theme);
  }, [theme]);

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
    if (!token) return;
    api
      .getMe()
      .then((res) => {
        setCurrentUser(res.user);
      })
      .catch(() => {
        localStorage.removeItem('ykp_token');
        setCurrentUser(null);
      });
  }, []);

  const loadMeta = useCallback(async () => {
    try {
      const [catRes, allRes] = await Promise.all([
        api.getCategories(),
        api.getProducts({ limit: 120 }),
      ]);
      setCategories(catRes.categories || []);
      setMenuProducts(allRes.products || []);
    } catch (err) {
      setApiError(err.message || 'Unable to connect to YK Plaza server.');
    }
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  const loadCatalog = useCallback(async () => {
    const reqId = ++catalogReqRef.current;
    setLoading(true);
    setApiError('');
    try {
      const serverSort = ['popular', 'price_asc', 'price_desc', 'rating'].includes(sortBy)
        ? sortBy
        : 'popular';
      let data = await api.getProducts({
        q: appliedSearch,
        category: selectedCategory,
        brand: selectedBrand,
        sort: serverSort,
        limit: 150,
      });

      if (reqId !== catalogReqRef.current) return;

      if (appliedSearch.trim() && selectedCategory !== 'All' && !(data.products || []).length) {
        const allData = await api.getProducts({
          q: appliedSearch,
          category: 'All',
          brand: selectedBrand,
          sort: serverSort,
          limit: 150,
        });
        if (reqId !== catalogReqRef.current) return;
        if ((allData.products || []).length > 0) {
          data = allData;
          setSelectedCategory('All');
          showToast(`Showing matches across All Categories for "${appliedSearch.trim()}"`);
        }
      }

      setProducts(data.products || []);
      if (data.brands?.length) {
        setBrands(data.brands);
      }
    } catch (err) {
      if (reqId !== catalogReqRef.current) return;
      setApiError(err.message || 'Failed to load products.');
    } finally {
      if (reqId === catalogReqRef.current) {
        setLoading(false);
      }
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

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [appliedSearch, selectedCategory, selectedBrand, showSavedOnly, inStockOnly, minPrice, maxPrice, sortBy]);

  const visibleProducts = useMemo(() => {
    const minP = Number(minPrice) || 0;
    const maxP = Number(maxPrice) || Infinity;

    let list = products.filter((p) => {
      if (showSavedOnly && !savedIds.includes(p._id)) return false;
      if (inStockOnly && !(Number(p.stock) > 0)) return false;
      if (p.price < minP || p.price > maxP) return false;
      return true;
    });

    if (sortBy === 'name_asc') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'name_desc') {
      list = [...list].sort((a, b) => b.title.localeCompare(a.title));
    }
    return list;
  }, [products, showSavedOnly, savedIds, inStockOnly, minPrice, maxPrice, sortBy]);

  const totalPages =
    perPage === 'all' ? 1 : Math.max(1, Math.ceil(visibleProducts.length / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = useMemo(() => {
    if (perPage === 'all') return visibleProducts;
    const start = (safePage - 1) * perPage;
    return visibleProducts.slice(start, start + perPage);
  }, [visibleProducts, perPage, safePage]);

  const hasActiveSelection =
    showAllCatalog ||
    selectedCategory !== 'All' ||
    selectedBrand !== 'All' ||
    Boolean(appliedSearch.trim()) ||
    showSavedOnly;

  function clearAllFilters() {
    setSearchQuery('');
    setAppliedSearch('');
    setSelectedCategory('All');
    setSelectedBrand('All');
    setShowSavedOnly(false);
    setInStockOnly(false);
    setMinPrice('');
    setMaxPrice('');
    setSortBy('popular');
    setCurrentPage(1);
    setShowAllCatalog(false);
  }

  function handleBookNow(product, quantity = 1) {
    setQuickBookItems([{ product, quantity: Math.max(1, Number(quantity) || 1) }]);
    setCheckoutOpen(true);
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
          const clean = searchQuery.trim();
          setAppliedSearch(clean);
          setShowSavedOnly(false);
          if (clean && typeof window !== 'undefined' && window.innerWidth <= 640 && selectedCategory !== 'All') {
            setSelectedCategory('All');
          }
          catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        onSelectBrand={(brand) => {
          setSelectedBrand(brand);
          setShowSavedOnly(false);
          catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        onQuickFilter={({ category, brand, q }) => {
          setSelectedCategory(category || 'All');
          setSelectedBrand(brand || 'All');
          setSearchQuery(q || '');
          setAppliedSearch(q || '');
          setShowSavedOnly(false);
          catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        categories={categories}
        brands={brands}
        menuProducts={menuProducts}
        savedCount={savedIds.length}
        showSavedOnly={showSavedOnly}
        onToggleSavedOnly={() => setShowSavedOnly((s) => !s)}
        onOpenProduct={(p) => setDetailProduct(p)}
        onBookProduct={handleBookNow}
        onOpenBranches={() => setStoreLocatorOpen(true)}
        currentUser={currentUser}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
        onOpenMyOrders={() => setMyOrdersOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        theme={theme}
        onChangeTheme={setTheme}
      />

      <main style={{ flex: 1 }}>
        <HeroMarketplace
          onJumpToFlashDeals={() => handleSelectCategory('Mega Combo Offers')}
          onJumpToCatalog={() => {
            setShowAllCatalog(true);
            catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          onOpenPowerCalc={() => setPowerCalcOpen(true)}
          onOpenCompare={() => setCompareOpen(true)}
          onOpenBranches={() => setStoreLocatorOpen(true)}
        />

        {/* Main Product Marketplace Catalog (Shown Once Category / Brand / Search Selected From Header) */}
        <div ref={catalogRef}>
        {hasActiveSelection && (
          <section className="catalog-section">
            <div className="container">
            <div className="section-header">
              <div>
                <h2 className="section-title">
                  {showSavedOnly
                    ? 'Your Saved Wishlist Electronics'
                    : selectedCategory === 'All'
                    ? 'All In-Stock TVs, Washing Machines & Refrigerators'
                    : selectedCategory}
                </h2>
                <p className="section-sub">
                  Showing {paginatedProducts.length} of {visibleProducts.length} product(s) • Click
                  any item for specs &amp; instant WhatsApp booking
                  {appliedSearch.trim() && selectedCategory !== 'All' && (
                    <>
                      {' '}
                      •{' '}
                      <button
                        type="button"
                        onClick={() => setSelectedCategory('All')}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color: 'var(--caramel)',
                          fontWeight: 700,
                          cursor: 'pointer',
                          textDecoration: 'underline',
                          fontSize: 'inherit',
                        }}
                      >
                        Search All Categories →
                      </button>
                    </>
                  )}
                </p>
              </div>

              {/* Sort + Grid / List View Switcher + Mobile Filter Toggle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`mobile-filter-toggle-btn ${mobileFiltersOpen ? 'active' : ''}`}
                  onClick={() => setMobileFiltersOpen((o) => !o)}
                >
                  <SlidersHorizontal size={14} />
                  {mobileFiltersOpen ? 'Hide Filters' : 'Filters'}
                </button>

                <div className="view-toggle-group" role="group" aria-label="View mode">
                  <button
                    type="button"
                    className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                    onClick={() => setViewMode('grid')}
                    title="Grid View"
                  >
                    <LayoutGrid size={14} />
                    Grid
                  </button>
                  <button
                    type="button"
                    className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                    onClick={() => setViewMode('list')}
                    title="List View"
                  >
                    <List size={14} />
                    List
                  </button>
                </div>

                <div className="sort-controls">
                  <label
                    htmlFor="sort-select"
                    style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--espresso-muted)' }}
                  >
                    Sort:
                  </label>
                  <select
                    id="sort-select"
                    className="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="popular">Default Order</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="name_asc">Alphabetically A – Z</option>
                    <option value="name_desc">Alphabetically Z – A</option>
                  </select>
                </div>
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

            <div className="catalog-layout-grid">
              {/* Left Filter Sidebar (Singhagiri Style — collapsible on mobile) */}
              <aside className={`filter-sidebar ${mobileFiltersOpen ? 'mobile-open' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <SlidersHorizontal size={15} color="var(--caramel)" />
                    Filter Products
                  </strong>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--caramel)',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Clear All
                  </button>
                </div>

                {/* Availability */}
                <div>
                  <h4 className="filter-group-title">Availability</h4>
                  <label className="filter-check-row">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                    />
                    <span>Exclude Out of Stock</span>
                  </label>
                </div>

                {/* Price Range */}
                <div>
                  <h4 className="filter-group-title">Price Range (LKR)</h4>
                  <div className="price-range-inputs">
                    <input
                      type="number"
                      min="0"
                      placeholder="Min Rs."
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="Max Rs."
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                    />
                  </div>
                </div>
              </aside>

              {/* Right Catalog Listing */}
              <div>
                {loading ? (
                  <div className="product-grid">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <div
                        key={n}
                        className="panel-card"
                        style={{ height: 370, background: 'var(--linen-light)', opacity: 0.7 }}
                      />
                    ))}
                  </div>
                ) : paginatedProducts.length === 0 ? (
                  <div className="panel-card" style={{ padding: 48, textAlign: 'center' }}>
                    <PackageCheck size={42} color="var(--caramel)" style={{ margin: '0 auto 10px' }} />
                    <h3 style={{ margin: '0 0 6px' }}>No matching electronics found</h3>
                    <p style={{ margin: '0 0 16px', color: 'var(--espresso-muted)', fontSize: 14 }}>
                      Try adjusting your price range, stock toggle, or category filters.
                    </p>
                    <button
                      type="button"
                      className="btn-primary-caramel"
                      onClick={clearAllFilters}
                    >
                      Clear All Filters
                    </button>
                  </div>
                ) : (
                  <>
                    <div
                      className={viewMode === 'grid' ? 'product-grid' : ''}
                      style={
                        viewMode === 'list'
                          ? { display: 'flex', flexDirection: 'column', gap: 12 }
                          : undefined
                      }
                    >
                      {paginatedProducts.map((product) => (
                        <ProductCard
                          key={product._id}
                          product={product}
                          viewMode={viewMode}
                          isSaved={savedIds.includes(product._id)}
                          isCompared={compareIds.includes(product._id)}
                          onToggleSave={handleToggleSave}
                          onToggleCompare={handleToggleCompare}
                          onOpenDetail={(p) => setDetailProduct(p)}
                          onBookNow={handleBookNow}
                        />
                      ))}
                    </div>

                    {/* Pagination Controls (Singhagiri Style) */}
                    {visibleProducts.length > 0 && (
                      <div className="pagination-bar">
                        <div style={{ fontSize: 13, color: 'var(--espresso-soft)', fontWeight: 600 }}>
                          Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> (
                          {visibleProducts.length} items)
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pg) => (
                            <button
                              key={pg}
                              type="button"
                              className={`page-btn ${safePage === pg ? 'active' : ''}`}
                              onClick={() => {
                                setCurrentPage(pg);
                                catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }}
                            >
                              {pg}
                            </button>
                          ))}
                          <button
                            type="button"
                            className={`page-btn ${perPage === 'all' ? 'active' : ''}`}
                            onClick={() => setPerPage((p) => (p === 'all' ? 24 : 'all'))}
                          >
                            {perPage === 'all' ? 'Paginate (24)' : 'Show All'}
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
        )}
        </div>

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
                YK PLAZA — Award-Winning Appliances Showroom
              </h2>
              <p style={{ color: 'var(--espresso-soft)', fontSize: 14.5, margin: '0 0 16px' }}>
                Recognized as an All-Island Top Dealer by Samsung, Panasonic, Singer &amp; Innovex
                (2025–2026). Every product features genuine showroom stock with showroom pickup or
                local &amp; islandwide delivery arranged via WhatsApp.
              </p>
              <div style={{ display: 'grid', gap: 8, fontSize: 13.5 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <MapPin size={16} color="var(--caramel)" style={{ flexShrink: 0, marginTop: 3 }} />
                  <span>Showroom: 39, Stanley Road, Jaffna</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <PhoneCall size={16} color="var(--caramel)" style={{ flexShrink: 0, marginTop: 3 }} />
                  <span style={{ whiteSpace: 'nowrap' }}>Call &amp; WhatsApp: +94 70 304 3636</span>
                </div>
              </div>
            </div>

            <div className="showroom-photos">
              <div className="showroom-photo-frame">
                <img src="/images/yk-plaza-storefront.jpg" alt="YK Plaza Flagship Building" />
              </div>
              <div className="showroom-photo-frame">
                <img src="/images/yk-plaza-awards.jpg" alt="YK Plaza Dealer Convention Award Plaques" />
              </div>
              <div className="showroom-photo-frame">
                <img src="/images/yk-plaza-trophies.jpg" alt="YK Plaza Top Dealer Trophies & Awards" />
              </div>
              <div className="showroom-photo-frame">
                <img src="/images/yk-plaza-appliances.jpg" alt="YK Plaza Appliances Display" />
              </div>
            </div>
          </div>
        </section>

        {/* Shopping Help FAQ Section (Singhagiri Style) */}
        <section className="help-faq-section">
          <div className="container">
            <h2 className="section-title" style={{ marginBottom: 14, fontSize: 22 }}>
              Shopping Help &amp; Customer Guide
            </h2>
            <div className="help-faq-grid">
              <div className="help-faq-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <HelpCircle size={18} color="var(--caramel)" />
                  <strong style={{ fontSize: 14.5 }}>Where can I visit a YK Plaza showroom?</strong>
                </div>
                <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--espresso-soft)', lineHeight: 1.55 }}>
                  Visit our Flagship Showroom at 39, Stanley Road, Jaffna — open Mon – Sat, 8:00 AM – 8:00 PM (Sunday Closed).
                </p>
                <button
                  type="button"
                  onClick={() => setStoreLocatorOpen(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--caramel)',
                    fontWeight: 700,
                    fontSize: 12.5,
                    padding: 0,
                    cursor: 'pointer',
                  }}
                >
                  Open Store Locator →
                </button>
              </div>

              <div className="help-faq-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <MessageCircle size={18} color="#16794B" />
                  <strong style={{ fontSize: 14.5 }}>How do I pay &amp; receive my order?</strong>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--espresso-soft)', lineHeight: 1.55 }}>
                  Send your booking via WhatsApp (+94 70 304 3636), deposit into our bank account,
                  and share the receipt on WhatsApp for showroom pickup or home delivery.
                </p>
              </div>

              <div className="help-faq-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <ShieldCheck size={18} color="var(--caramel)" />
                  <strong style={{ fontSize: 14.5 }}>Can I compare models side-by-side?</strong>
                </div>
                <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--espresso-soft)', lineHeight: 1.55 }}>
                  Yes — select up to 3 appliances or open our Side-by-Side Spec Comparator to check
                  prices, stock, and specifications together.
                </p>
                <button
                  type="button"
                  onClick={() => setCompareOpen(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--caramel)',
                    fontWeight: 700,
                    fontSize: 12.5,
                    padding: 0,
                    cursor: 'pointer',
                  }}
                >
                  Open Spec Comparator →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Service Value Props Bar (Singhagiri 4-Column Bar) */}
        <section className="value-props-bar">
          <div className="container value-props-grid">
            <div className="value-prop-card">
              <Truck size={24} color="var(--caramel)" />
              <div>
                <strong style={{ display: 'block', fontSize: 13.5 }}>Showroom Pickup &amp; Delivery</strong>
                <span style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                  Showroom pickup or local transport arranged
                </span>
              </div>
            </div>
            <div className="value-prop-card">
              <BadgePercent size={24} color="var(--caramel)" />
              <div>
                <strong style={{ display: 'block', fontSize: 13.5 }}>Mega Combo Offers</strong>
                <span style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                  Red Offer bundles at direct showroom prices
                </span>
              </div>
            </div>
            <div className="value-prop-card">
              <Award size={24} color="var(--caramel)" />
              <div>
                <strong style={{ display: 'block', fontSize: 13.5 }}>Authorized Top Dealer</strong>
                <span style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                  Samsung, Panasonic, Innovex &amp; LG
                </span>
              </div>
            </div>
            <div className="value-prop-card">
              <Headphones size={24} color="#16794B" />
              <div>
                <strong style={{ display: 'block', fontSize: 13.5 }}>After-Sales &amp; WhatsApp</strong>
                <span style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                  Dedicated support on +94 70 304 3636
                </span>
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
                Direct retail showroom stock for LED &amp; 4K Smart TVs, Washing Machines,
                and Refrigerators at our flagship showroom.
              </p>
              <div className="footer-social-row">
                <a
                  href="https://www.instagram.com/ykplazajaffna?cnvx=MTV5c2x1dDFyenE2YQ=="
                  target="_blank"
                  rel="noreferrer"
                  className="footer-social-link instagram"
                  aria-label="Follow YK Plaza on Instagram"
                >
                  <Instagram size={15} />
                  <span>Instagram</span>
                </a>
                <a
                  href="https://www.facebook.com/share/19BoeuY74n/?mibextid=wwXIfr"
                  target="_blank"
                  rel="noreferrer"
                  className="footer-social-link facebook"
                  aria-label="Follow YK Plaza on Facebook"
                >
                  <Facebook size={15} />
                  <span>Facebook</span>
                </a>
                <a
                  href="https://www.tiktok.com/@ykplazaa?_r=1&_t=ZS-9CPLHyoZcCv"
                  target="_blank"
                  rel="noreferrer"
                  className="footer-social-link tiktok"
                  aria-label="Follow YK Plaza on TikTok"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3Z" />
                  </svg>
                  <span>TikTok</span>
                </a>
              </div>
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
                <span>Direct Showroom Stock</span>
                <span>Side-by-Side Spec Compare</span>
                <span>Showroom Pickup &amp; Delivery</span>
                <span>Bank Deposit + WhatsApp (+94 70 304 3636)</span>
              </div>
            </div>

            <div>
              <h4 className="footer-heading">Showroom Contact &amp; Newsletter</h4>
              <div style={{ display: 'grid', gap: 6, fontSize: 13, marginBottom: 12 }}>
                <span>39, Stanley Road, Jaffna</span>
                <span>Call &amp; WhatsApp: +94 70 304 3636</span>
                <span>Mon – Sat: 8:00 AM – 8:00 PM • Sun: Closed</span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newsletterEmail.trim()) {
                    showToast(`Subscribed ${newsletterEmail.trim()} for Happy Hours & Combo alerts!`);
                    setNewsletterEmail('');
                  }
                }}
                style={{ display: 'flex', gap: 6 }}
              >
                <input
                  type="email"
                  required
                  placeholder="Enter email for Red Offers..."
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  style={{
                    flex: 1,
                    borderRadius: 999,
                    border: '1px solid rgba(255,255,255,0.28)',
                    background: 'rgba(255,255,255,0.1)',
                    color: '#FFFFFF',
                    padding: '7px 12px',
                    fontSize: 12,
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  className="btn-primary-caramel"
                  style={{ padding: '7px 12px', fontSize: 12 }}
                >
                  <Send size={12} />
                </button>
              </form>
            </div>
          </div>

          <div className="footer-bottom">
            <div className="footer-bottom-legal">
              <span>© 2027 YK Plaza Electronics. All rights reserved.</span>
              <span>39, Stanley Road, Jaffna • Direct WhatsApp Booking (+94 70 304 3636)</span>
            </div>
            <div className="footer-company-badge" aria-label="Developed by PIRA AI AURA">
              <img
                src="/images/pira-ai-aura-logo.jpg"
                alt="PIRA AI AURA — Creative. Intelligent. Impactful."
                className="footer-company-logo"
              />
              <div className="footer-company-text">
                <span className="footer-company-kicker">Crafted & Powered by</span>
                <strong>PIRA AI AURA</strong>
                <span className="footer-company-tagline">Creative. Intelligent. Impactful.</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onBookNow={handleBookNow}
      />

      <CheckoutModal
        key={currentUser?.id || 'guest-whatsapp-booking'}
        isOpen={checkoutOpen}
        onClose={() => {
          setCheckoutOpen(false);
          setQuickBookItems(null);
        }}
        cartItems={quickBookItems || []}
        isQuickBook
        currentUser={currentUser}
        onOrderComplete={() => {
          showToast('Booking saved! Sending details with your name to WhatsApp (+94 70 304 3636).');
        }}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          showToast(`Welcome, ${user.name}!`);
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
        onBookNow={handleBookNow}
      />

      <CompareProfitModal
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        products={products}
        compareIds={compareIds}
        onAddCompare={(id) => handleToggleCompare(id)}
        onRemoveCompare={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
        onBookNow={handleBookNow}
      />

      <StoreLocatorModal
        isOpen={storeLocatorOpen}
        onClose={() => setStoreLocatorOpen(false)}
      />

      <FloatingWhatsAppWidget
        currentUser={currentUser}
        hasCompareTray={compareIds.length > 0}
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
            Compare Specs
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
