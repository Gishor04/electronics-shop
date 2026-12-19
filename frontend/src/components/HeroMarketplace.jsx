import {
  ChevronRight,
  ShieldCheck,
  Truck,
  Sparkles,
  FileSpreadsheet,
  MessageCircle,
  Layers,
  Tv,
  Cpu,
  Snowflake,
  Award,
} from 'lucide-react';

const CATEGORY_ICONS = {
  'Mega Combo Offers': Sparkles,
  'LED & 4K Smart TVs': Tv,
  'Washing Machines': Cpu,
  'Refrigerators & Mini Bars': Snowflake,
};

export default function HeroMarketplace({
  categories,
  selectedCategory,
  onSelectCategory,
  onJumpToFlashDeals,
  onJumpToCatalog,
  onOpenRfq,
}) {
  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-grid">
          {/* Left Category Sidebar (Alibaba Style) */}
          <aside className="panel-card category-sidebar">
            <h2 className="sidebar-heading">Source by Category</h2>
            <div className="cat-list">
              <button
                type="button"
                className={`cat-item-btn ${selectedCategory === 'All' ? 'active' : ''}`}
                onClick={() => onSelectCategory('All')}
              >
                <span className="cat-item-left">
                  <Layers size={15} color="var(--caramel)" />
                  All Categories
                </span>
                <ChevronRight size={14} color="var(--espresso-muted)" />
              </button>

              {categories.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.name] || Cpu;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    className={`cat-item-btn ${selectedCategory === cat.name ? 'active' : ''}`}
                    onClick={() => onSelectCategory(cat.name)}
                  >
                    <span className="cat-item-left">
                      <Icon size={15} color="var(--caramel)" />
                      <span>{cat.name}</span>
                    </span>
                    <span className="cat-count">{cat.count}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Center Hero Banner (YK Plaza Flagship + Alibaba Layout) */}
          <div className="hero-banner">
            <img
              src="/images/yk-plaza-storefront.jpg"
              alt="YK Plaza Flagship Storefront"
              className="hero-bg-photo"
            />
            <div className="hero-gradient" />
            <div className="hero-content">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      overflow: 'hidden',
                      border: '1.5px solid rgba(255,255,255,0.45)',
                      background: '#FFFFFF',
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src="/images/yk-plaza-logo.jpg"
                      alt="YK Plaza"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div className="hero-eyebrow">
                    <Award size={14} />
                    YK Plaza Jaffna • All-Island Top Dealer &amp; Direct Stock
                  </div>
                </div>

                <h1 className="hero-title">
                  TVs, Washing Machines &amp; Refrigerators — Direct Showroom Stock
                </h1>
                <p className="hero-desc">
                  Browse 5 exclusive Red Offer Mega Combos and 100 verified in-stock TVs, Washers
                  &amp; Fridges across Samsung, Innovex, Hisense, LG, Panasonic &amp; Candy. Book
                  any item instantly on WhatsApp with your name.
                </p>

                <div className="hero-cta-row">
                  <button
                    type="button"
                    className="btn-primary-caramel"
                    onClick={onJumpToFlashDeals}
                  >
                    Explore Mega Combo Offers
                    <ChevronRight size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn-secondary-ivory"
                    onClick={onJumpToCatalog}
                  >
                    Browse 105 Products
                  </button>
                </div>
              </div>

              <div className="hero-metrics">
                <div className="hero-metric">
                  <strong>105 Live Items</strong>
                  <span>5 Mega Combos + 100 TVs, Washers &amp; Fridges</span>
                </div>
                <div className="hero-metric">
                  <strong>WhatsApp Booking</strong>
                  <span>Instant confirmation to +94 78 859 0402</span>
                </div>
                <div className="hero-metric">
                  <strong>3 Jaffna Branches</strong>
                  <span>Stanley Rd • Chavakachcheri • Nelliyadi</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Trade Assurance & Buyer Hub */}
          <aside className="panel-card buyer-hub">
            <div>
              <div className="hub-header">
                <div className="hub-icon-box">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>YK Trade Assurance</div>
                  <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                    Verified Showroom Since 2011
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div className="hub-photo-card" style={{ height: 102 }}>
                <img src="/images/yk-plaza-appliances.jpg" alt="YK Plaza Showroom Display" />
                <div className="hub-photo-caption">Stanley Rd Hub</div>
              </div>
              <div className="hub-photo-card" style={{ height: 102 }}>
                <img src="/images/yk-plaza-awards.jpg" alt="YK Plaza Top Dealer Awards" />
                <div className="hub-photo-caption">Top Dealer</div>
              </div>
            </div>

            <div className="hub-perks">
              <div className="hub-perk">
                <Truck size={15} color="var(--caramel)" />
                <span>Free delivery on orders above Rs. 75,000</span>
              </div>
              <div className="hub-perk">
                <MessageCircle size={15} color="#16794B" />
                <span>
                  WhatsApp Desk: <strong>+94 78 859 0402</strong>
                </span>
              </div>
            </div>

            <button type="button" className="btn-outline-espresso" onClick={onOpenRfq}>
              <FileSpreadsheet size={15} />
              Get Custom Dealer Price
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
