import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  ShieldCheck,
  MapPin,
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
    { label: 'Innovex Fridge 5-in-1 Home Combo', q: 'Fridge 5-in-1' },
    { label: 'Innovex 7kg Washer 6-in-1 Combo', q: '7kg Washing Machine 6-in-1' },
    { label: 'Intex & Akita 10-in-1 Kitchen Combo', q: 'Kitchen' },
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
  onOpenBranches,
  onOpenProduct,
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
  const [searchFocused, setSearchFocused] = useState(false);
  const navRef = useRef(null);
  const searchInputRef = useRef(null);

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
        setSearchFocused(false);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const liveMatches = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (trimmed.length < 2) return null;
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    if (!tokens.length) return null;

    const allMatchedProducts = menuProducts.filter((p) => {
      const hay = [
        p.title,
        p.brand,
        p.category,
        p.subCategory,
        p.description,
        p.sku,
        ...(p.tags || []),
        ...(p.highlights || []),
        ...(p.specs || []).flatMap((s) => [s?.label, s?.value]),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return tokens.every((tok) => hay.includes(tok));
    });

    const inCatProducts =
      selectedCategory !== 'All'
        ? allMatchedProducts.filter((p) => p.category === selectedCategory)
        : allMatchedProducts;

    const useGlobalFallback = selectedCategory !== 'All' && inCatProducts.length === 0;
    const displayProducts = (useGlobalFallback ? allMatchedProducts : inCatProducts).slice(0, 6);

    const matchedCategories = categoryEntries.filter((c) =>
      tokens.every((tok) => c.name.toLowerCase().includes(tok))
    );
    const matchedBrands = allBrandEntries.filter((b) =>
      tokens.every((tok) => b.brand.toLowerCase().includes(tok))
    );

    return {
      totalInCategory: inCatProducts.length,
      totalAll: allMatchedProducts.length,
      useGlobalFallback,
      products: displayProducts,
      categories: matchedCategories.slice(0, 3),
      brands: matchedBrands.slice(0, 5),
    };
  }, [searchQuery, menuProducts, selectedCategory, categoryEntries, allBrandEntries]);

  function openProductsInPage(category = 'All', brand = 'All', q = '') {
    if (onQuickFilter) {
      onQuickFilter({ category, brand, q });
    } else {
      onSelectCategory(category);
      if (brand !== 'All') onSelectBrand(brand);
    }
    setOpenMenu(null);
    setSearchFocused(false);
  }

  return (
    <>
      {/* Top Utility Bar — All Items Grouped Left */}
      <div className="top-bar">
        <div className="container top-bar-inner">
          <div className="top-bar-left">
            <span className="top-bar-pill">
              <MapPin size={13} className="top-bar-accent" />
              <strong>Call &amp; WhatsApp:</strong> +94 70 304 3636
            </span>

            <button type="button" className="top-bar-link-btn" onClick={onOpenBranches}>
              <MapPin size={12} className="top-bar-accent" />
              Showroom &amp; Store Locator
            </button>
          </div>

          <div className="top-bar-right">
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
                <div className="brand-sub">Home Appliances &amp; Electronics</div>
              </div>
            </button>

            <div className="search-wrap-anchor">
              <form
                className="search-shell"
                onSubmit={(e) => {
                  e.preventDefault();
                  searchInputRef.current?.blur();
                  setSearchFocused(false);
                  setOpenMenu(null);
                  onSearchSubmit();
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
                    ref={searchInputRef}
                    type="text"
                    className="search-input"
                    placeholder="Search TV, Washing Machine, Refrigerator, Mega Combo, Samsung, LG..."
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      onSearchChange(e.target.value);
                      setSearchFocused(true);
                    }}
                    aria-label="Search electronics catalog"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="search-clear-btn"
                      aria-label="Clear search"
                      onClick={() => {
                        onSearchChange('');
                        searchInputRef.current?.focus();
                      }}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <button type="submit" className="search-submit-btn">
                  <Search size={15} />
                  Search
                </button>
              </form>

              {searchFocused && liveMatches && (
                <div className="search-live-dropdown" role="listbox" aria-label="Live search suggestions">
                  {(liveMatches.categories.length > 0 || liveMatches.brands.length > 0) && (
                    <div className="search-live-chips">
                      {liveMatches.categories.map((c) => (
                        <button
                          key={`cat-${c.name}`}
                          type="button"
                          className="search-live-chip category"
                          onClick={() => openProductsInPage(c.name, 'All', '')}
                        >
                          Category: {c.name} ({c.count})
                        </button>
                      ))}
                      {liveMatches.brands.map((b) => (
                        <button
                          key={`brand-${b.brand}`}
                          type="button"
                          className="search-live-chip brand"
                          onClick={() => openProductsInPage('All', b.brand, '')}
                        >
                          Brand: {b.brand} ({b.count})
                        </button>
                      ))}
                    </div>
                  )}

                  {liveMatches.useGlobalFallback && liveMatches.totalAll > 0 && (
                    <div className="search-live-notice">
                      No matches inside {selectedCategory} — showing store-wide matches:
                    </div>
                  )}

                  {liveMatches.products.length > 0 ? (
                    <>
                      <div className="search-live-list">
                        {liveMatches.products.map((p) => (
                          <button
                            key={p._id || p.sku}
                            type="button"
                            className="search-live-item"
                            onClick={() => {
                              setSearchFocused(false);
                              setOpenMenu(null);
                              if (onOpenProduct) {
                                onOpenProduct(p);
                              } else {
                                openProductsInPage('All', 'All', p.title);
                              }
                            }}
                          >
                            <img
                              src={p.images?.[0] || '/images/products/smart-tv.jpg'}
                              alt={p.title}
                              className="search-live-thumb"
                            />
                            <div className="search-live-meta">
                              <span className="search-live-title">{p.title}</span>
                              <span className="search-live-sub">
                                {p.brand} • {p.category}
                              </span>
                            </div>
                            <span className="search-live-price">
                              Rs. {Number(p.price).toLocaleString()}
                            </span>
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="search-live-footer-btn"
                        onClick={() => {
                          if (liveMatches.useGlobalFallback) {
                            openProductsInPage('All', 'All', searchQuery.trim());
                          } else {
                            setSearchFocused(false);
                            onSearchSubmit();
                          }
                        }}
                      >
                        <Search size={13} />
                        View all{' '}
                        {liveMatches.useGlobalFallback
                          ? liveMatches.totalAll
                          : liveMatches.totalInCategory}{' '}
                        matching product(s) →
                      </button>
                    </>
                  ) : (
                    <div className="search-live-empty">
                      No matching products found for “{searchQuery.trim()}”. Try another model,
                      category, or brand.
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="header-actions">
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
                href={`https://wa.me/94703043636?text=${encodeURIComponent(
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
