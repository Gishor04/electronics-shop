import { useState } from 'react';
import {
  Search,
  ShoppingCart,
  ShieldCheck,
  MapPin,
  FileSpreadsheet,
  Heart,
  User,
  Shield,
  LogOut,
  Package,
  Palette,
  Zap,
  ChevronDown,
  Tag,
} from 'lucide-react';
import { formatLKR } from '../utils/format';

const QUICK_BRANDS = [
  'Samsung',
  'Innovex',
  'Hisense',
  'Panasonic',
  'LG',
  'Abans',
  'Singer',
  'Candy',
  'Orel',
  'Konka',
  'LMG',
  'MX',
];

export default function Header({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  selectedCategory,
  onSelectCategory,
  onSelectBrand,
  categories,
  cartCount,
  cartTotal,
  savedCount,
  showSavedOnly,
  onToggleSavedOnly,
  onOpenCart,
  onOpenRfq,
  onOpenBranches,
  onJumpToHappyHours,
  currentUser,
  onOpenAuth,
  onLogout,
  onOpenMyOrders,
  onOpenAdmin,
  theme,
  onChangeTheme,
}) {
  const [brandsOpen, setBrandsOpen] = useState(false);

  return (
    <>
      {/* Top Utility & Branches Bar (Singhagiri Style) */}
      <div className="top-bar">
        <div className="container top-bar-inner">
          <div className="top-bar-left" style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <span className="top-bar-pill">
              <MapPin size={13} className="top-bar-accent" />
              <strong>Hotline:</strong> 021 222 3536 • WhatsApp: +94 78 859 0402
            </span>
            <button
              type="button"
              onClick={onOpenBranches}
              style={{
                background: 'none',
                border: 'none',
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: 0,
              }}
            >
              <MapPin size={12} className="top-bar-accent" />
              Branches &amp; Store Locator
            </button>
          </div>

          <div className="top-bar-right">
            <button
              type="button"
              onClick={onOpenRfq}
              style={{
                background: 'none',
                border: 'none',
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: 0,
              }}
            >
              <ShieldCheck size={13} className="top-bar-accent" />
              Corporate &amp; Wholesale Orders
            </button>

            <div className="theme-switcher" title="Switch Store Colour Theme">
              <Palette size={12} color="#F4B956" style={{ marginLeft: 4 }} />
              {[
                { id: 'vibrant', label: 'YK Signature' },
                { id: 'midnight', label: 'Midnight Gold' },
                { id: 'espresso', label: 'Ivory Espresso' },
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

      {/* Main Sticky Header */}
      <header className="main-header">
        <div className="container">
          <div className="header-inner">
            <button
              type="button"
              className="brand-logo"
              onClick={() => {
                onSelectCategory('All');
                onSelectBrand('All');
                onSearchChange('');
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
              }}
            >
              <select
                className="search-cat-select"
                value={selectedCategory}
                onChange={(e) => onSelectCategory(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="All">Shop By Category</option>
                {categories.map((cat) => (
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
                  placeholder="Search Samsung TVs, Innovex Fridges, LG Washers, Hisense..."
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
                <span>RFQ</span>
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
                {savedCount > 0 && <span className="badge-count">{savedCount}</span>}
              </button>

              {/* Auth Buttons: Customer & Admin */}
              {!currentUser ? (
                <>
                  <button
                    type="button"
                    className="header-btn"
                    onClick={() => onOpenAuth('customer')}
                  >
                    <User size={15} />
                    <span>Log In</span>
                  </button>
                  <button
                    type="button"
                    className="header-btn admin-pill-btn"
                    onClick={() => onOpenAuth('admin')}
                  >
                    <Shield size={15} />
                    <span>Admin</span>
                  </button>
                </>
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
                    <button
                      type="button"
                      className="header-btn"
                      onClick={onOpenMyOrders}
                    >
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

              <button type="button" className="header-btn cart-trigger-btn" onClick={onOpenCart}>
                <ShoppingCart size={16} />
                <span>{cartCount > 0 ? formatLKR(cartTotal) : 'Cart'}</span>
                <span className="badge-count">{cartCount}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Singhagiri-Inspired Primary Category & Brands Navigation Bar */}
        <div className="sub-nav" style={{ position: 'relative' }}>
          <div className="container sub-nav-inner" style={{ alignItems: 'center' }}>
            <button
              type="button"
              className={`sub-nav-chip ${selectedCategory === 'All' ? 'active' : ''}`}
              onClick={() => {
                onSelectCategory('All');
                setBrandsOpen(false);
              }}
            >
              All Categories
            </button>

            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                className={`sub-nav-chip ${selectedCategory === cat.name ? 'active' : ''}`}
                onClick={() => {
                  onSelectCategory(cat.name);
                  setBrandsOpen(false);
                }}
              >
                {cat.name}
              </button>
            ))}

            <button
              type="button"
              className={`sub-nav-chip ${brandsOpen ? 'active' : ''}`}
              onClick={() => setBrandsOpen((o) => !o)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <Tag size={12} />
              Brands
              <ChevronDown size={13} />
            </button>

            <button
              type="button"
              className="sub-nav-chip"
              onClick={onJumpToHappyHours}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                color: '#D91921',
                fontWeight: 700,
              }}
            >
              <Zap size={12} fill="#D91921" />
              Happy Hours &amp; Combos
            </button>

            <button
              type="button"
              className="sub-nav-chip"
              onClick={onOpenBranches}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <MapPin size={12} />
              Branches
            </button>
          </div>

          {brandsOpen && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: '100%',
                background: 'var(--surface)',
                borderBottom: '2px solid var(--caramel)',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 60,
                padding: '14px 0',
              }}
            >
              <div className="container">
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'var(--espresso-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: 10,
                  }}
                >
                  Filter Showroom Stock by Brand
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {QUICK_BRANDS.map((brand) => (
                    <button
                      key={brand}
                      type="button"
                      className="brand-pill"
                      onClick={() => {
                        onSelectBrand(brand);
                        setBrandsOpen(false);
                      }}
                    >
                      {brand}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="brand-pill"
                    onClick={() => {
                      onSelectBrand('All');
                      setBrandsOpen(false);
                    }}
                  >
                    Show All Brands
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
