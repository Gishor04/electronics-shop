import {
  ChevronRight,
  ShieldCheck,
  Truck,
  MessageCircle,
  Award,
  Sun,
  Scale,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Clock,
} from 'lucide-react';

export default function HeroMarketplace({
  onJumpToFlashDeals,
  onJumpToCatalog,
  onOpenPowerCalc,
  onOpenCompare,
  onOpenBranches,
}) {
  const quickTools = [
    {
      id: 'power',
      kicker: 'Smart Planner',
      title: 'Solar & Electricity Bill Planner',
      sub: 'Match inverter kW & estimate monthly bill',
      icon: Sun,
      onClick: onOpenPowerCalc,
    },
    {
      id: 'compare',
      kicker: 'Smart Tool',
      title: 'Side-by-Side Spec Compare',
      sub: 'Compare up to 3 appliances side-by-side',
      icon: Scale,
      onClick: onOpenCompare,
    },
    {
      id: 'showroom',
      kicker: 'Flagship Showroom',
      title: 'Showroom & Store Locator',
      sub: '39, Stanley Road • Mon–Sat 8AM–8PM',
      icon: MapPin,
      onClick: onOpenBranches,
    },
  ];

  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-grid">
          {/* Left Column: Main Hero Banner + 3 Quick Tools Inside Same Column */}
          <div className="hero-main-col">
            <div className="hero-banner">
              <img
                src="/images/yk-plaza-storefront.jpg"
                alt="YK Plaza Flagship Storefront"
                className="hero-bg-photo"
              />
              <div className="hero-gradient" />
              <div className="hero-content hero-banner-layout">
                <div className="hero-text-col">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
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
                      <div className="hero-eyebrow hero-anim hero-anim-1">
                        <Award size={14} />
                        YK Plaza • Trusted Showroom Since 2011
                      </div>
                    </div>

                    <h1 className="hero-title hero-anim hero-anim-2">
                      TVs, Washing Machines &amp; Refrigerators — Direct Showroom Stock
                    </h1>

                    <div className="hero-intro-block hero-anim hero-anim-3">
                      <p className="hero-desc">
                        Serving families and businesses across Sri Lanka since 2011 (Showroom:{' '}
                        <strong>39, Stanley Road, Jaffna</strong>), YK Plaza is recognized
                        as an <strong>All-Island Top Dealer</strong> by Samsung, Panasonic, Singer,
                        and Innovex (2025–2026). Browse verified showroom TVs, washing machines,
                        refrigerators, and Mega Combo offers with easy WhatsApp ordering &amp; bank
                        deposit confirmation on <strong>+94 70 304 3636</strong>.
                      </p>

                      <div className="hero-highlights">
                        <span className="hero-highlight-pill">
                          <Clock size={13} />
                          Open Mon – Sat: 8:00 AM – 8:00 PM • Sun: Closed
                        </span>
                        <span className="hero-highlight-pill">
                          <CheckCircle2 size={13} />
                          Since 2011 • Authorized Dealer
                        </span>
                        <span className="hero-highlight-pill">
                          <CheckCircle2 size={13} />
                          Direct Showroom Stock
                        </span>
                        <span className="hero-highlight-pill">
                          <CheckCircle2 size={13} />
                          WhatsApp &amp; Bank Deposit
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="hero-cta-row hero-cta-bottom hero-anim hero-anim-4">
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
                      Browse Products
                    </button>
                  </div>
                </div>

                <div className="hero-poster-card hero-anim hero-anim-3">
                  <img
                    src="/images/yk-plaza-showcase.jpg"
                    alt="YK Plaza Home Appliances & Furniture — Authorized Dealers"
                  />
                </div>
              </div>
            </div>

            <div className="unique-tools-grid">
              {quickTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    className="unique-tool-card"
                    onClick={tool.onClick}
                  >
                    <div className="unique-tool-icon">
                      <Icon size={20} />
                    </div>
                    <div className="unique-tool-body">
                      <div className="unique-tool-kicker">{tool.kicker}</div>
                      <div className="unique-tool-title">{tool.title}</div>
                      <div className="unique-tool-sub">{tool.sub}</div>
                    </div>
                    <ArrowRight size={15} color="var(--espresso-muted)" className="unique-tool-arrow" />
                  </button>
                );
              })}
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
              <div className="hub-photo-card" style={{ height: 112 }}>
                <img src="/images/yk-plaza-appliances.jpg" alt="YK Plaza Showroom Display" />
                <div className="hub-photo-caption">Stanley Rd Hub</div>
              </div>
              <div className="hub-photo-card" style={{ height: 112 }}>
                <img src="/images/yk-plaza-awards.jpg" alt="YK Plaza Top Dealer Awards" />
                <div className="hub-photo-caption">Top Dealer</div>
              </div>
            </div>

            <div className="hub-perks">
              <div className="hub-perk">
                <Clock size={15} color="var(--caramel)" />
                <span>
                  <strong>Mon – Sat:</strong> 8:00 AM – 8:00 PM • <strong>Sun:</strong> Closed
                </span>
              </div>
              <div className="hub-perk">
                <MapPin size={15} color="var(--caramel)" />
                <span>Showroom pickup at 39, Stanley Rd, Jaffna</span>
              </div>
              <div className="hub-perk">
                <Truck size={15} color="var(--caramel)" />
                <span>Local &amp; islandwide delivery arranged via WhatsApp</span>
              </div>
              <div className="hub-perk">
                <MessageCircle size={15} color="#16794B" />
                <span>
                  Orders &amp; Bank Receipt: <strong>+94 70 304 3636</strong>
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
