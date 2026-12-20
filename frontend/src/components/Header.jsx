import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  ShieldCheck,
  MapPin,
  FileSpreadsheet,
  Heart,
  Palette,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  MessageCircle,
  User,
  Shield,
  Package,
  LogOut,
  Instagram,
  Facebook,
} from 'lucide-react';

const SUB_TYPE_GROUPS = {
  'LED & 4K Smart TVs': [
    { label: '24" & 32" LED / Smart TVs', q: '32"' },
    { label: '40" & 43" Full HD / 4K TVs', q: '43"' },
    { label: '50" & 55" 4K UHD TVs', q: '55"' },
    { label: '65", 75" & 85" Big Screens', q: '65"' },
    { label: 'Google & Smart TVs', q: 'Smart' },
  ],
  'Washing Machines': [
    { label: 'Front Load Fully Auto', q: 'Front' },
    { label: 'Top Load Fully Auto', q: 'Top' },
    { label: 'Semi Automatic Twin Tub', q: 'Semi' },
    { label: 'Heavy Duty 10kg – 21kg', q: 'kg' },
  ],
  'Refrigerators & Mini Bars': [
    { label: 'Inverter Double Door Fridges', q: 'Double' },
    { label: 'Single Door Fridges', q: 'Single' },
    { label: 'Compact Mini Bar Fridges', q: 'Mini' },
    { label: 'Side-by-Side Flagship', q: 'Side-by-Side' },
  ],
  'Mega Combo Offers': [
    { label: 'MX 32" LED TV 8-in-1 Combo', q: 'MX 32' },
    { label: 'Samsung 32" Smart TV 7-in-1 Combo', q: 'Samsung 32' },
    { label: 'Candy 10.5kg 6-in-1 Laundry Combo', q: 'Candy' },
    { label: 'LMG 9kg 6-in-1 Laundry Combo', q: 'LMG' },
    { label: 'Innovex DDN 240 5-in-1 Home Combo', q: 'DDN 240' },
  ],
};

export default function Header({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  selectedCategory,
  onSelectCategory,
  onSelectBrand,
  onQuickFilter,
  categories = [],
  brands = [],
  menuProducts = [],
  savedCount,
  showSavedOnly,
  onToggleSavedOnly,
  onOpenRfq,
  onOpenBranches,
  currentUser,
  onOpenAuth,
  onLogout,
  onOpenMyOrders,
  onOpenAdmin,
  theme,
  onChangeTheme,
}) {
  const [openMenu, setOpenMenu] = useState(null); // 'categories' | 'brands' | null
  const [hoveredCat, setHoveredCat] = useState('');
  const navRef = useRef(null);

  const categoryEntries = useMemo(() => {
    const map = new Map();
    for (const c of categories) {
      map.set(c.name, { name: c.name, count: c.count, brandCounts: new Map(), totalItems: 0 });
    }
    for (const p of menuProducts) {
      if (!map.has(p.category)) {
        map.set(p.category, { name: p.category, count: 0, brandCounts: new Map(), totalItems: 0 });
      }
      const entry = map.get(p.category);
      entry.totalItems += 1;
      entry.brandCounts.set(p.brand, (entry.brandCounts.get(p.brand) || 0) + 1);
    }
    return Array.from(map.values()).map((entry) => ({
      name: entry.name,
      count: entry.totalItems || entry.count,
      brands: Array.from(entry.brandCounts.entries())
        .map(([brand, count]) => ({ brand, count }))
        .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand)),
    }));
  }, [categories, menuProducts]);

  const effectiveCat =
    categoryEntries.find((c) => c.name === hoveredCat)?.name ||
    categoryEntries[0]?.name ||
    '';
  const activeCategoryObj = categoryEntries.find((c) => c.name === effectiveCat) || null;
  const activeSubTypes = SUB_TYPE_GROUPS[effectiveCat] || [];

  const allBrandEntries = useMemo(() => {
    const map = new Map();
    for (const b of brands) {
      map.set(b, { brand: b, count: 0 });
    }
    for (const p of menuProducts) {
      if (!map.has(p.brand)) {
        map.set(p.brand, { brand: p.brand, count: 0 });
      }
      map.get(p.brand).count += 1;
    }
    return Array.from(map.values()).sort(
      (a, b) => b.count - a.count || a.brand.localeCompare(b.brand)
    );
  }, [brands, menuProducts]);

  useEffect(() => {
    function handleOutside(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') setOpenMenu(null);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  function openProductsInPage(category = 'All', brand = 'All', q = '') {
    if (onQuickFilter) {
      onQuickFilter({ category, brand, q });
    } else {
      onSelectCategory(category);
      if (brand !== 'All') onSelectBrand(brand);
    }
    setOpenMenu(null);
  }

  return (
    <>
      {/* Top Utility Bar — All Items Grouped Left */}
      <div className="top-bar">
        <div className="container top-bar-inner">
          <div className="top-bar-left">
            <span className="top-bar-pill">
              <MapPin size={13} className="top-bar-accent" />
              <strong>Hotline:</strong> 021 222 3536 • WhatsApp: +94 78 859 0402
            </span>

            <button type="button" className="top-bar-link-btn" onClick={onOpenRfq}>
              <ShieldCheck size={13} className="top-bar-accent" />
              Corporate &amp; Wholesale Orders
            </button>

            <button type="button" className="top-bar-link-btn" onClick={onOpenBranches}>
              <MapPin size={12} className="top-bar-accent" />
              Branches &amp; Store Locator
            </button>
          </div>

          <div className="top-bar-right">
            <div className="top-bar-social">
              <a
                href="https://www.instagram.com/ykplazajaffna?cnvx=MTV5c2x1dDFyenE2YQ=="
                target="_blank"
                rel="noreferrer"
                className="top-bar-social-link instagram"
                aria-label="YK Plaza Jaffna on Instagram"
                title="Follow us on Instagram"
              >
                <Instagram size={13} />
                <span>Instagram</span>
              </a>
              <a
                href="https://www.facebook.com/share/r/1DpbshhTYj/?mibextid=wwXIfr"
                target="_blank"
                rel="noreferrer"
                className="top-bar-social-link facebook"
                aria-label="YK Plaza on Facebook"
                title="Follow us on Facebook"
              >
                <Facebook size={13} />
                <span>Facebook</span>
              </a>
            </div>

            <div className="theme-switcher" title="Switch Store Colour Theme">
              <Palette size={12} color="#F4B956" style={{ marginLeft: 4 }} />
              {[
                { id: 'vibrant', label: 'YK Signature' },
                { id: 'midnight', label: 'Midnight Gold' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`theme-dot-btn ${theme === t.id ? 'active' : ''}`}
                  onClick={() => onChangeTheme(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Full-Width Header */}
      <header className="main-header" ref={navRef}>
        <div className="container">
          <div className="header-inner">
            <button
              type="button"
              className="brand-logo"
              onClick={() => {
                onSelectCategory('All');
                onSelectBrand('All');
                onSearchChange('');
                setOpenMenu(null);
              }}
            >
              <div className="brand-mark">
                <img src="/images/yk-plaza-logo.jpg" alt="YK Plaza Logo" />
              </div>
              <div>
                <div className="brand-title">YK PLAZA</div>
                <div className="brand-sub">Jaffna’s #1 Electronics</div>
              </div>
            </button>

            <form
              className="search-shell"
              onSubmit={(e) => {
                e.preventDefault();
                onSearchSubmit();
                setOpenMenu(null);
              }}
            >
              <select
                className="search-cat-select"
                value={selectedCategory}
                onChange={(e) => onSelectCategory(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="All">All Categories</option>
                {categoryEntries.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <div className="search-input-wrap">
                <Search size={17} color="var(--espresso-muted)" />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search Samsung, Innovex, Hisense, Candy, LMG, MX..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
              </div>

              <button type="submit" className="search-submit-btn">
                <Search size={15} />
                Search
              </button>
            </form>

            <div className="header-actions">
              <button type="button" className="header-btn" onClick={onOpenRfq}>
                <FileSpreadsheet size={15} />
                <span>Bulk Quote</span>
              </button>

              <button
                type="button"
                className="header-btn"
                title="Saved Wishlist"
                onClick={onToggleSavedOnly}
                style={
                  showSavedOnly
                    ? { background: 'var(--caramel-soft)', borderColor: 'var(--caramel)' }
                    : undefined
                }
              >
                <Heart
                  size={15}
                  fill={showSavedOnly ? 'var(--caramel)' : 'none'}
                  color={showSavedOnly ? 'var(--caramel)' : 'currentColor'}
                />
                <span>Saved</span>
                {savedCount > 0 && <span className="badge-count">{savedCount}</span>}
              </button>

              {!currentUser ? (
                <button type="button" className="header-btn" onClick={onOpenAuth}>
                  <User size={15} />
                  <span>Log In</span>
                </button>
              ) : (
                <>
                  {currentUser.role === 'admin' ? (
                    <button
                      type="button"
                      className="header-btn admin-pill-btn"
                      onClick={onOpenAdmin}
                    >
                      <Shield size={15} />
                      <span>Admin Panel</span>
                    </button>
                  ) : (
                    <button type="button" className="header-btn" onClick={onOpenMyOrders}>
                      <Package size={15} />
                      <span>{currentUser.name.split(' ')[0]}’s Orders</span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="header-btn"
                    onClick={onLogout}
                    title="Sign Out"
                  >
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </>
              )}

              <a
                href={`https://wa.me/94788590402?text=${encodeURIComponent(
                  'Hi YK Plaza Electronics, I would like to inquire about showroom products & offers.'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="header-btn"
                style={{
                  background: '#16794B',
                  color: '#FFFFFF',
                  borderColor: '#16794B',
                  textDecoration: 'none',
                }}
              >
                <MessageCircle size={15} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Full-Width Singhagiri-Style Blue Navigation Bar */}
        <div
          className="singha-nav-bar"
          onMouseLeave={() => setOpenMenu(null)}
        >
          <div className="container singha-nav-inner">
            <button
              type="button"
              className={`singha-nav-item ${openMenu === 'categories' ? 'active' : ''}`}
              onMouseEnter={() => setOpenMenu('categories')}
              onClick={() => setOpenMenu((m) => (m === 'categories' ? null : 'categories'))}
            >
              <span>ALL CATEGORIES</span>
              {openMenu === 'categories' ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            <button
              type="button"
              className={`singha-nav-item ${openMenu === 'brands' ? 'active' : ''}`}
              onMouseEnter={() => setOpenMenu('brands')}
              onClick={() => setOpenMenu((m) => (m === 'brands' ? null : 'brands'))}
            >
              <span>BRANDS</span>
              {openMenu === 'brands' ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {categoryEntries.map((cat) => (
              <button
                key={cat.name}
                type="button"
                className={`singha-nav-item ${selectedCategory === cat.name ? 'active' : ''}`}
                onClick={() => openProductsInPage(cat.name, 'All', '')}
              >
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          {/* Clean Singhagiri-Style Category & Sub-Link Dropdown (Products Load Below on Page) */}
          {openMenu === 'categories' && (
            <div className="singha-dropdown-wrap">
              <div className="container">
                <div className="singha-dropdown-box">
                  {/* Left: Your 4 Real Categories */}
                  <div className="singha-cat-list">
                    {categoryEntries.map((cat) => {
                      const isActive = effectiveCat === cat.name;
                      return (
                        <button
                          key={cat.name}
                          type="button"
                          className={`singha-cat-row ${isActive ? 'active' : ''}`}
                          onMouseEnter={() => setHoveredCat(cat.name)}
                          onClick={() => openProductsInPage(cat.name, 'All', '')}
                        >
                          <span
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 8,
                            }}
                          >
                            <span>{cat.name}</span>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                fontSize: 11.5,
                                opacity: 0.78,
                              }}
                            >
                              ({cat.count})
                              <ChevronRight size={13} />
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Right: Clean Sub-Links & Brands Only (Clicking Any Item Opens Products Below on Page) */}
                  <div className="singha-sub-panel">
                    {activeCategoryObj && (
                      <div className="singha-sub-columns singha-sub-columns-2">
                        {/* Column 1: Category Overview & Sizes/Types */}
                        <div className="singha-sub-group">
                          <button
                            type="button"
                            className="singha-sub-heading-btn"
                            onClick={() => openProductsInPage(activeCategoryObj.name, 'All', '')}
                          >
                            All {activeCategoryObj.name} ({activeCategoryObj.count})
                          </button>
                          <div className="singha-sub-links">
                            {activeSubTypes.map((sub) => (
                              <button
                                key={sub.label}
                                type="button"
                                className="singha-sub-link"
                                onClick={() =>
                                  openProductsInPage(activeCategoryObj.name, 'All', sub.q)
                                }
                              >
                                {sub.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Column 2: Brands Inside This Category */}
                        <div className="singha-sub-group">
                          <div className="singha-sub-heading-btn" style={{ cursor: 'default' }}>
                            Brands in {activeCategoryObj.name}
                          </div>
                          <div className="singha-sub-links singha-sub-brand-grid">
                            {activeCategoryObj.brands.map((b) => (
                              <button
                                key={b.brand}
                                type="button"
                                className="singha-sub-link"
                                onClick={() =>
                                  openProductsInPage(activeCategoryObj.name, b.brand, '')
                                }
                              >
                                {b.brand} ({b.count})
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Clean Brands Dropdown (Clicking Any Brand Opens Products Below on Page) */}
          {openMenu === 'brands' && (
            <div className="singha-dropdown-wrap">
              <div className="container">
                <div className="singha-brands-box">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 12,
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <strong style={{ fontSize: 14, color: '#0B1A36' }}>
                      Select a Brand to View Products Below
                    </strong>
                    <button
                      type="button"
                      className="brand-pill active"
                      onClick={() => openProductsInPage('All', 'All', '')}
                    >
                      View All Brands
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {allBrandEntries.map((entry) => (
                      <button
                        key={entry.brand}
                        type="button"
                        className="brand-logo-tile"
                        onClick={() => openProductsInPage('All', entry.brand, '')}
                      >
                        {entry.brand} ({entry.count})
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
