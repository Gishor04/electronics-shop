import { useState } from 'react';
import {
  X,
  MapPin,
  PhoneCall,
  Clock,
  Navigation,
  MessageCircle,
  Search,
  Building2,
  Wrench,
} from 'lucide-react';

const BRANCHES = [
  {
    id: 'jaffna-hq',
    name: 'YK Plaza Head Showroom & Flagship',
    type: 'Flagship Plaza',
    city: 'Jaffna',
    address: '39, Stanley Road, Jaffna',
    phone: '021 222 3536 / 076 6289 007',
    tel: '+94766289007',
    hours: 'Mon – Sun: 9:00 AM – 8:00 PM',
    services: ['TV & Smart Display Experience Zone', 'Wholesale Dispatch Desk', 'Showroom Pickup'],
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=39+Stanley+Road+Jaffna+Sri+Lanka',
  },
  {
    id: 'chavakachcheri',
    name: 'YK Plaza Chavakachcheri Branch',
    type: 'Regional Showroom',
    city: 'Chavakachcheri',
    address: 'Kandy Road, Chavakachcheri Town, Jaffna',
    phone: '077 6189 007',
    tel: '+94776189007',
    hours: 'Mon – Sun: 9:00 AM – 7:30 PM',
    services: ['Mega Combo Offers', 'Washers & Refrigerators', 'Home Delivery Hub'],
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Chavakachcheri+Jaffna+Sri+Lanka',
  },
  {
    id: 'nelliyadi',
    name: 'YK Plaza Nelliyadi Branch',
    type: 'Regional Showroom',
    city: 'Nelliyadi',
    address: 'Point Pedro Road, Nelliyadi, Jaffna',
    phone: '077 6589 007',
    tel: '+94776589007',
    hours: 'Mon – Sun: 9:00 AM – 7:30 PM',
    services: ['Inverter Appliances', 'Dealer Pickup Point', 'Local Delivery'],
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Nelliyadi+Jaffna+Sri+Lanka',
  },
  {
    id: 'service-center',
    name: 'YK Plaza Warranty & After-Sales Center',
    type: 'Service Center',
    city: 'Jaffna',
    address: '39, Stanley Road (Level 2), Jaffna',
    phone: '021 222 3536 / +94 78 859 0402',
    tel: '+94212223536',
    hours: 'Mon – Sat: 9:30 AM – 6:00 PM',
    services: ['Official Brand Warranty Claim', 'TV Wall-Mount & Washer Setup', 'Technical Care'],
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=39+Stanley+Road+Jaffna+Sri+Lanka',
  },
];

const TYPES = ['All', 'Flagship Plaza', 'Regional Showroom', 'Service Center'];

export default function StoreLocatorModal({ isOpen, onClose }) {
  const [selectedType, setSelectedType] = useState('All');
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const filtered = BRANCHES.filter((b) => {
    const matchType = selectedType === 'All' || b.type === selectedType;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.city.toLowerCase().includes(q) ||
      b.address.toLowerCase().includes(q);
    return matchType && matchQuery;
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        style={{ width: 'min(920px, 100%)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: 'var(--caramel-soft)',
                color: 'var(--caramel)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <MapPin size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 18 }}>YK Plaza Showrooms &amp; Store Locator</h3>
              <span style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                Find our Jaffna branches, pickup points &amp; authorized service desk
              </span>
            </div>
          </div>

          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Filter Controls */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`brand-pill ${selectedType === t ? 'active' : ''}`}
                  onClick={() => setSelectedType(t)}
                >
                  {t}
                </button>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                border: '1.5px solid var(--linen)',
                borderRadius: 999,
                padding: '7px 14px',
                background: 'var(--surface)',
                flex: '1 1 210px',
                minWidth: 0,
              }}
            >
              <Search size={15} color="var(--espresso-muted)" />
              <input
                type="text"
                placeholder="Search town or branch..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontSize: 13,
                  background: 'transparent',
                  color: 'var(--espresso)',
                  width: '100%',
                }}
              />
            </div>
          </div>

          {/* Branches Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))',
              gap: 14,
            }}
          >
            {filtered.map((branch) => (
              <div
                key={branch.id}
                className="panel-card"
                style={{
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '3px 9px',
                      borderRadius: 999,
                      background:
                        branch.type === 'Service Center' ? '#EBF3FF' : 'var(--caramel-soft)',
                      color: branch.type === 'Service Center' ? '#0B1A36' : 'var(--caramel)',
                    }}
                  >
                    {branch.type === 'Service Center' ? (
                      <Wrench size={11} />
                    ) : (
                      <Building2 size={11} />
                    )}
                    {branch.type}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--espresso-muted)' }}>
                    {branch.city}
                  </span>
                </div>

                <h4 style={{ margin: 0, fontSize: 15.5, color: 'var(--espresso)' }}>
                  {branch.name}
                </h4>

                <div
                  style={{
                    display: 'grid',
                    gap: 6,
                    fontSize: 12.5,
                    color: 'var(--espresso-soft)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={14} color="var(--caramel)" /> {branch.address}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <PhoneCall size={14} color="var(--caramel)" /> {branch.phone}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={14} color="var(--caramel)" /> {branch.hours}
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {branch.services.map((srv) => (
                    <span
                      key={srv}
                      style={{
                        fontSize: 11,
                        padding: '3px 8px',
                        borderRadius: 6,
                        background: 'var(--linen-light)',
                        color: 'var(--espresso-soft)',
                      }}
                    >
                      {srv}
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: 6,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))',
                    gap: 8,
                  }}
                >
                  <a
                    href={`tel:${branch.tel}`}
                    className="btn-outline-espresso"
                    style={{ padding: '7px 8px', fontSize: 12, textDecoration: 'none' }}
                  >
                    <PhoneCall size={13} />
                    Call
                  </a>
                  <a
                    href={`https://wa.me/94788590402?text=${encodeURIComponent(
                      `Hi YK Plaza (${branch.city} Branch), I would like to inquire about showroom stock & availability.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                      background: '#16794B',
                      color: '#FFFFFF',
                      borderRadius: 999,
                      padding: '7px 8px',
                      fontSize: 12,
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    <MessageCircle size={13} />
                    WhatsApp
                  </a>
                  <a
                    href={branch.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary-caramel"
                    style={{ padding: '7px 8px', fontSize: 12, textDecoration: 'none' }}
                  >
                    <Navigation size={13} />
                    Map
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
