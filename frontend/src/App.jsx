import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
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
  LayoutGrid,
  List,
  Truck,
  BadgePercent,
  Headphones,
  Award,
  HelpCircle,
  Send,
} from 'lucide-react';
import Header from './components/Header';
import HeroMarketplace from './components/HeroMarketplace';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import CheckoutModal from './components/CheckoutModal';
import RfqModal from './components/RfqModal';
import AuthModal from './components/AuthModal';
import AdminDashboardModal from './components/AdminDashboardModal';
import MyOrdersModal from './components/MyOrdersModal';
import PowerCalculatorModal from './components/PowerCalculatorModal';
import CompareProfitModal from './components/CompareProfitModal';
import WarrantyVaultModal from './components/WarrantyVaultModal';
import StoreLocatorModal from './components/StoreLocatorModal';
import FloatingWhatsAppWidget from './components/FloatingWhatsAppWidget';
import { api } from './services/api';
import { getDiscountPercent } from './utils/format';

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
  const [minDiscount, setMinDiscount] = useState(0);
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
  const [rfqState, setRfqState] = useState({ open: false, product: null });
  const [powerCalcOpen, setPowerCalcOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [warrantyOpen, setWarrantyOpen] = useState(false);
  const [storeLocatorOpen, setStoreLocatorOpen] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
  const [toast, setToast] = useState('');

  const catalogRef = useRef(null);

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
    setLoading(true);
    setApiError('');
    try {
      const serverSort = ['popular', 'price_asc', 'price_desc', 'rating'].includes(sortBy)
        ? sortBy
        : 'popular';
      const data = await api.getProducts({
        q: appliedSearch,
        category: selectedCategory,
        brand: selectedBrand,
        sort: serverSort,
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

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [appliedSearch, selectedCategory, selectedBrand, showSavedOnly, inStockOnly, minPrice, maxPrice, minDiscount, sortBy]);

  const visibleProducts = useMemo(() => {
    const minP = Number(minPrice) || 0;
    const maxP = Number(maxPrice) || Infinity;

    let list = products.filter((p) => {
      if (showSavedOnly && !savedIds.includes(p._id)) return false;
      if (inStockOnly && !(Number(p.stock) > 0)) return false;
      if (p.price < minP || p.price > maxP) return false;
      if (minDiscount > 0 && getDiscountPercent(p) < minDiscount) return false;
      return true;
    });

    if (sortBy === 'discount_desc') {
      list = [...list].sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
    } else if (sortBy === 'name_asc') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'name_desc') {
      list = [...list].sort((a, b) => b.title.localeCompare(a.title));
    }
    return list;
  }, [products, showSavedOnly, savedIds, inStockOnly, minPrice, maxPrice, minDiscount, sortBy]);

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
    setMinDiscount(0);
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
          setAppliedSearch(searchQuery);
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
        onOpenRfq={() => setRfqState({ open: true, product: null })}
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
                  any item for bulk tiers, specs &amp; instant WhatsApp booking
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
                    <option value="popular">Popularity (Default)</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                    <option value="discount_desc">Best Discount %</option>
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

                {/* Discount Offers */}
                <div>
                  <h4 className="filter-group-title">Offers &amp; Discounts</h4>
                  {[
                    { label: 'All Products', value: 0 },
                    { label: 'Any Discount Offer', value: 1 },
                    { label: '10% Off or More', value: 10 },
                    { label: '15% Off or More', value: 15 },
                  ].map((opt) => (
                    <label key={opt.value} className="filter-check-row">
                      <input
                        type="radio"
                        name="discount-filter"
                        checked={minDiscount === opt.value}
                        onChange={() => setMinDiscount(opt.value)}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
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
                  Visit our Flagship Store at 39, Stanley Road, Jaffna, or our Chavakachcheri and
                  Nelliyadi branches open daily from 9:00 AM.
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
                  <strong style={{ fontSize: 14.5 }}>How do I book via WhatsApp?</strong>
                </div>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--espresso-soft)', lineHeight: 1.55 }}>
                  Click &quot;Book Now&quot; on any TV, Washer, Fridge or Mega Combo, enter your
                  name and phone number, and your booking opens directly in WhatsApp (+94 78 859 0402).
                </p>
              </div>

              <div className="help-faq-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <ShieldCheck size={18} color="var(--caramel)" />
                  <strong style={{ fontSize: 14.5 }}>Are warranties &amp; technicians included?</strong>
                </div>
                <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--espresso-soft)', lineHeight: 1.55 }}>
                  Every product includes official manufacturer warranty cards plus YK Plaza&apos;s
                  Digital Warranty Vault &amp; installation support.
                </p>
                <button
                  type="button"
                  onClick={() => setWarrantyOpen(true)}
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
                  Open Warranty Vault →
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
                <strong style={{ display: 'block', fontSize: 13.5 }}>Islandwide Delivery</strong>
                <span style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                  Free delivery above Rs. 75,000
                </span>
              </div>
            </div>
            <div className="value-prop-card">
              <BadgePercent size={24} color="var(--caramel)" />
              <div>
                <strong style={{ display: 'block', fontSize: 13.5 }}>Best Price Guarantee</strong>
                <span style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                  Red Offer Combos &amp; wholesale tiers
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
                  Dedicated support on +94 78 859 0402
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
                <span>Store Locator &amp; Warranty Vault</span>
                <span>Direct WhatsApp Orders (+94 78 859 0402)</span>
              </div>
            </div>

            <div>
              <h4 className="footer-heading">Branches &amp; Newsletter</h4>
              <div style={{ display: 'grid', gap: 6, fontSize: 13, marginBottom: 12 }}>
                <span>39, Stanley Rd, Jaffna • 021 222 3536</span>
                <span>Jaffna: 076 6289 007 • Nelliyadi: 077 6589 007</span>
                <span>Chavakachcheri: 077 6189 007</span>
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
            <span>© {new Date().getFullYear()} YK Plaza Electronics. All rights reserved.</span>
            <span>Jaffna • Chavakachcheri • Nelliyadi • Direct WhatsApp Booking (+94 78 859 0402)</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onBookNow={handleBookNow}
        onOpenRfq={(p) => setRfqState({ open: true, product: p })}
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

      <WarrantyVaultModal
        key={currentUser?.id || 'public-warranty'}
        isOpen={warrantyOpen}
        onClose={() => setWarrantyOpen(false)}
        products={products}
        currentUser={currentUser}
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
