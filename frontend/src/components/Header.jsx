import {
  Search,
  ShoppingCart,
  ShieldCheck,
  PhoneCall,
  MapPin,
  FileSpreadsheet,
  Heart,
  User,
  Shield,
  LogOut,
  Package,
  Palette,
} from 'lucide-react';
import { formatLKR } from '../utils/format';

export default function Header({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  selectedCategory,
  onSelectCategory,
  categories,
  cartCount,
  cartTotal,
  savedCount,
  showSavedOnly,
  onToggleSavedOnly,
  onOpenCart,
  onOpenRfq,
  currentUser,
  onOpenAuth,
  onLogout,
  onOpenMyOrders,
  onOpenAdmin,
  theme,
  onChangeTheme,
}) {
  return (
    <>
      {/* Top Trade & Showroom Bar */}
      <div className="top-bar">
        <div className="container top-bar-inner">
          <div className="top-bar-left">
            <span className="top-bar-pill">
              <MapPin size={13} className="top-bar-accent" />
              <strong>YK Plaza Showroom:</strong> 39, Stanley Road, Jaffna
            </span>
            <span className="top-bar-pill">
              <PhoneCall size={13} className="top-bar-accent" />
              Hotline: 021 222 3536
            </span>
          </div>
          <div className="top-bar-right">
            <span className="top-bar-pill">
              <ShieldCheck size={14} className="top-bar-accent" />
              Trade Assurance &amp; Warranty
            </span>

            <div className="theme-switcher" title="Switch Store Colour Theme">
              <Palette size={12} color="#F4B956" style={{ marginLeft: 4 }} />
              {[
                { id: 'vibrant', label: 'Vibrant Tech' },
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
                onSearchChange('');
              }}
            >
              <div className="brand-mark">YK</div>
              <div>
                <div className="brand-title">YK PLAZA</div>
                <div className="brand-sub">Electronics Hub</div>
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
                <option value="All">All Categories</option>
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
                  placeholder="Search Refrigerators, Gas Stoves, Mixers, Smart TVs..."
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
                    <span>Login</span>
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

        {/* Category Quick Strip */}
        <div className="sub-nav">
          <div className="container sub-nav-inner">
            <button
              type="button"
              className={`sub-nav-chip ${selectedCategory === 'All' ? 'active' : ''}`}
              onClick={() => onSelectCategory('All')}
            >
              All Electronics
            </button>
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                className={`sub-nav-chip ${selectedCategory === cat.name ? 'active' : ''}`}
                onClick={() => onSelectCategory(cat.name)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </header>
    </>
  );
}
