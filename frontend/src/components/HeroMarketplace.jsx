import {
  ChevronRight,
  ShieldCheck,
  Truck,
  Sparkles,
  FileSpreadsheet,
  CreditCard,
  Layers,
  Cpu,
  Flame,
  Speaker,
  Tv,
  Wind,
  Sun,
  Smartphone,
  Utensils,
} from 'lucide-react';

const CATEGORY_ICONS = {
  'Refrigerators & Cooling': Cpu,
  'Kitchen Appliances': Utensils,
  'Gas Stoves & Cookers': Flame,
  'Audio & Speakers': Speaker,
  'Smart TVs & Displays': Tv,
  'Home Comfort & Fans': Wind,
  'Power & Solar Backup': Sun,
  'Mobile & Smart Gadgets': Smartphone,
};

export default function HeroMarketplace({
  categories,
  selectedCategory,
  onSelectCategory,
  onJumpToFlashDeals,
  onOpenRfq,
  paymentMode,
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
                  <Layers size={15} color="#9C7650" />
                  All Categories
                </span>
                <ChevronRight size={14} color="#7C685C" />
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
                      <Icon size={15} color="#9C7650" />
                      <span>{cat.name}</span>
                    </span>
                    <span className="cat-count">{cat.count}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Center Hero Banner */}
          <div className="hero-banner">
            <img
              src="/images/yk-plaza-storefront.jpg"
              alt="YK Plaza Flagship Storefront"
              className="hero-bg-photo"
            />
            <div className="hero-gradient" />
            <div className="hero-content">
              <div>
                <div className="hero-eyebrow">
                  <Sparkles size={14} />
                  YK Plaza Direct Marketplace • Jaffna’s Trusted Electronics Hub
                </div>
                <h1 className="hero-title">
                  Smart Appliances &amp; Electronics — Retail &amp; Wholesale Direct
                </h1>
                <p className="hero-desc">
                  Shop Innovex Inverter Fridges, Preethi Grinders, Rinnai &amp; Orange Gas Cookers,
                  Akita Speakers, 4K TVs &amp; Solar Backup kits with automatic bulk tier discounts.
                </p>

                <div className="hero-cta-row">
                  <button
                    type="button"
                    className="btn-primary-caramel"
                    onClick={onJumpToFlashDeals}
                  >
                    Explore Flash Deals
                    <ChevronRight size={16} />
                  </button>
                  <button type="button" className="btn-secondary-ivory" onClick={onOpenRfq}>
                    <FileSpreadsheet size={16} />
                    Request Wholesale Quote
                  </button>
                </div>
              </div>

              <div className="hero-metrics">
                <div className="hero-metric">
                  <strong>16+ Top Brands</strong>
                  <span>Innovex, Preethi, Rinnai, LG &amp; more</span>
                </div>
                <div className="hero-metric">
                  <strong>Up to 18% Off</strong>
                  <span>Automatic multi-unit bulk tiers</span>
                </div>
                <div className="hero-metric">
                  <strong>Same-Day Dispatch</strong>
                  <span>Jaffna pickup or islandwide delivery</span>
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

            <div className="hub-photo-card">
              <img src="/images/yk-plaza-appliances.jpg" alt="YK Plaza In-Stock Appliances" />
              <div className="hub-photo-caption">
                In-Stock Now • 39 Stanley Road, Jaffna
              </div>
            </div>

            <div className="hub-perks">
              <div className="hub-perk">
                <Truck size={15} color="#9C7650" />
                <span>Free delivery on orders above Rs. 75,000</span>
              </div>
              <div className="hub-perk">
                <CreditCard size={15} color="#9C7650" />
                <span>
                  Payment UI:{' '}
                  <strong>
                    {paymentMode === 'live' ? 'Live Gateway Active' : 'Design Preview Ready'}
                  </strong>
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
