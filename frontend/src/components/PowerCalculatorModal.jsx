import { useMemo, useState } from 'react';
import { X, Zap, Sun, MessageCircle, BatteryCharging, Gauge, Plus, Minus } from 'lucide-react';
import { formatLKR } from '../utils/format';

const APPLIANCE_PRESETS = [
  { id: 'fridge', name: 'Innovex 240L Inverter Fridge', watts: 140, surge: 420, defaultQty: 1, hoursPerDay: 24 },
  { id: 'tv', name: 'Samsung 55" 4K Smart TV', watts: 120, surge: 140, defaultQty: 1, hoursPerDay: 5 },
  { id: 'fan', name: 'KDK High-Velocity Stand Fan', watts: 55, surge: 80, defaultQty: 2, hoursPerDay: 10 },
  { id: 'ac', name: 'LG 12,000 BTU Inverter AC', watts: 1050, surge: 1600, defaultQty: 0, hoursPerDay: 6 },
  { id: 'mixer', name: 'Preethi 750W Mixer Grinder', watts: 750, surge: 1100, defaultQty: 0, hoursPerDay: 0.3 },
  { id: 'lights', name: 'LED Lights & Wi-Fi Router', watts: 65, surge: 80, defaultQty: 1, hoursPerDay: 8 },
  { id: 'cctv', name: 'Dahua 4-Ch CCTV Security Kit', watts: 45, surge: 60, defaultQty: 1, hoursPerDay: 24 },
];

export default function PowerCalculatorModal({ isOpen, onClose, products, onBookNow }) {
  const [counts, setCounts] = useState(() =>
    Object.fromEntries(APPLIANCE_PRESETS.map((p) => [p.id, p.defaultQty]))
  );
  const [backupHours, setBackupHours] = useState(4);
  const [tariffRate, setTariffRate] = useState(38); // Avg LKR per kWh unit

  const stats = useMemo(() => {
    let runningWatts = 0;
    let peakSurgeWatts = 0;
    let dailyKwh = 0;

    for (const item of APPLIANCE_PRESETS) {
      const qty = counts[item.id] || 0;
      if (qty <= 0) continue;
      runningWatts += item.watts * qty;
      peakSurgeWatts = Math.max(peakSurgeWatts, item.surge);
      dailyKwh += (item.watts * qty * item.hoursPerDay) / 1000;
    }

    const totalWhNeeded = runningWatts * backupHours;
    const batteryKwhNeeded = Number(((totalWhNeeded * 1.2) / 1000).toFixed(2));
    const monthlyKwh = Math.round(dailyKwh * 30);
    const monthlyCost = Math.round(monthlyKwh * tariffRate);

    let tierLabel = 'Light Home Backup (1kW Inverter)';
    let loadPct = Math.min(100, Math.round((runningWatts / 3000) * 100));
    if (runningWatts > 2200) {
      tierLabel = 'Heavy / Commercial Load (5kW Solar Hybrid Recommended)';
    } else if (runningWatts > 800) {
      tierLabel = 'Full Home Backup (3kW MPPT Solar Hybrid + LiFePO4)';
    }

    return {
      runningWatts,
      recommendedSurge: runningWatts + Math.round(peakSurgeWatts * 0.4),
      batteryKwhNeeded,
      monthlyKwh,
      monthlyCost,
      tierLabel,
      loadPct,
    };
  }, [counts, backupHours, tariffRate]);

  if (!isOpen) return null;

  const solarKit = products.find((p) => p.category === 'Power & Solar Backup');

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 940 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sun size={21} color="var(--caramel)" />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>
                YK Smart Home Wattage, Electricity &amp; Solar Backup Planner
              </div>
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                Exclusive YK Plaza Tool — Calculate your exact inverter size &amp; monthly electricity cost before buying
              </div>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll-body">
          <div className="checkout-grid">
            {/* Left: Appliance Selector */}
            <div className="form-card">
              <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>
                1. Choose Your Home / Shop Appliances
              </h3>

              <div style={{ display: 'grid', gap: 10 }}>
                {APPLIANCE_PRESETS.map((item) => {
                  const qty = counts[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        padding: '9px 12px',
                        borderRadius: 10,
                        background: qty > 0 ? 'var(--caramel-soft)' : 'var(--ivory)',
                        border: qty > 0 ? '1px solid var(--caramel)' : '1px solid var(--linen)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>{item.name}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>
                          {item.watts}W running • ~{item.hoursPerDay}h/day
                        </div>
                      </div>
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() =>
                            setCounts((c) => ({ ...c, [item.id]: Math.max(0, (c[item.id] || 0) - 1) }))
                          }
                        >
                          <Minus size={12} />
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setCounts((c) => ({ ...c, [item.id]: (c[item.id] || 0) + 1 }))
                          }
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="form-grid-2" style={{ marginTop: 14 }}>
                <div className="field-group" style={{ marginBottom: 0 }}>
                  <label>Power-Cut Backup Hours Needed: {backupHours}h</label>
                  <input
                    type="range"
                    min="1"
                    max="12"
                    value={backupHours}
                    onChange={(e) => setBackupHours(Number(e.target.value))}
                    style={{ accentColor: 'var(--caramel)' }}
                  />
                </div>
                <div className="field-group" style={{ marginBottom: 0 }}>
                  <label>Electricity Tariff (LKR / kWh)</label>
                  <input
                    type="number"
                    className="field-input"
                    value={tariffRate}
                    onChange={(e) => setTariffRate(Math.max(10, Number(e.target.value) || 38))}
                  />
                </div>
              </div>
            </div>

            {/* Right: Live Results & Recommendation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                className="form-card"
                style={{
                  background: 'var(--hero-bg)',
                  color: '#FFFFFF',
                  borderColor: 'var(--caramel)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <Gauge size={18} color="#F4B956" />
                  <span style={{ fontWeight: 700, fontSize: 14, color: '#F4B956' }}>
                    Live Load &amp; Backup Sizing
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 11.5, opacity: 0.78 }}>Total Running Load</div>
                    <div style={{ fontSize: 24, fontWeight: 800 }}>{stats.runningWatts} W</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11.5, opacity: 0.78 }}>Battery Required ({backupHours}h)</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: '#F4B956' }}>
                      {stats.batteryKwhNeeded} kWh
                    </div>
                  </div>
                </div>

                {/* Capacity Bar */}
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                    <span>3kW Solar Hybrid Utilization</span>
                    <span>{stats.loadPct}%</span>
                  </div>
                  <div style={{ height: 8, borderRadius: 999, background: 'rgba(255,255,255,0.16)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${stats.loadPct}%`,
                        height: '100%',
                        background: stats.loadPct > 85 ? '#F87171' : '#F4B956',
                        transition: 'width 0.25s ease',
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    background: 'rgba(255,255,255,0.09)',
                    borderRadius: 10,
                    padding: '10px 12px',
                    fontSize: 13,
                  }}
                >
                  <strong>Recommended System:</strong> {stats.tierLabel}
                </div>
              </div>

              <div className="form-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <Zap size={17} color="var(--caramel)" />
                  <strong style={{ fontSize: 14 }}>Estimated Monthly Electricity Usage</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 13, color: 'var(--espresso-muted)' }}>
                    ~{stats.monthlyKwh} kWh units / month
                  </span>
                  <strong style={{ fontSize: 20, color: 'var(--espresso)' }}>
                    {formatLKR(stats.monthlyCost)} / mo
                  </strong>
                </div>
              </div>

              {solarKit && (
                <div className="form-card" style={{ borderColor: 'var(--caramel)' }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10 }}>
                    <img
                      src={solarKit.images?.[0]}
                      alt={solarKit.title}
                      style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--caramel)' }}>
                        BEST MATCH IN STOCK
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{solarKit.title}</div>
                      <div style={{ fontWeight: 800, fontSize: 15 }}>{formatLKR(solarKit.price)}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    style={{
                      width: '100%',
                      background: '#16794B',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: 999,
                      padding: '10px 16px',
                      fontSize: 13.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 7,
                    }}
                    onClick={() => {
                      onClose();
                      onBookNow(solarKit, 1);
                    }}
                  >
                    <BatteryCharging size={16} />
                    <MessageCircle size={15} />
                    Book Matched Kit via WhatsApp
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
