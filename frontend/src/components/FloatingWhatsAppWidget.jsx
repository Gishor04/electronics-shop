import { useState } from 'react';
import { MessageCircle, X, Send, Instagram, Facebook } from 'lucide-react';

const WHATSAPP_NUMBER = '94703043636';

const QUICK_TOPICS = [
  'Check product availability & showroom price',
  'Confirm WhatsApp order & bank deposit receipt',
  'Arrange Jaffna local delivery / showroom pickup',
  'Product specifications or stock inquiry',
];

function TikTokIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3Z" />
    </svg>
  );
}

export default function FloatingWhatsAppWidget({ currentUser, hasCompareTray }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(currentUser?.name || '');
  const [topic, setTopic] = useState(QUICK_TOPICS[0]);

  function openWhatsAppChat() {
    const senderName = name.trim() || currentUser?.name || 'Website Visitor';
    const text = [
      `*YK PLAZA ELECTRONICS — CUSTOMER INQUIRY*`,
      `*Customer Name:* ${senderName}`,
      `*Topic:* ${topic}`,
      '',
      'Please assist me with details.',
    ].join('\n');
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return (
    <div
      className="wa-float-wrap"
      style={{
        bottom: hasCompareTray ? 76 : undefined,
      }}
    >
      {open && (
        <div className="panel-card wa-float-panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: 14.5, color: '#16794B' }}>
                YK Plaza WhatsApp Desk
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>
                Online Support • +94 70 304 3636
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                border: 'none',
                background: 'var(--linen-light)',
                borderRadius: '50%',
                width: 28,
                height: 28,
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={15} />
            </button>
          </div>

          <div className="form-field" style={{ marginBottom: 10 }}>
            <label style={{ fontSize: 12 }}>Your Name (shown in WhatsApp)</label>
            <input
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="form-field" style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12 }}>How can we help?</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              style={{
                border: '1.5px solid var(--linen)',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 10px',
                fontSize: 12.5,
                background: 'var(--ivory)',
                color: 'var(--espresso)',
              }}
            >
              {QUICK_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={openWhatsAppChat}
            style={{
              width: '100%',
              background: '#16794B',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 999,
              padding: '10px 14px',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
            }}
          >
            <Send size={14} />
            Chat on WhatsApp
          </button>
        </div>
      )}

      {!open && (
        <div className="social-float-stack" role="region" aria-label="YK Plaza Social Links">
          <a
            href="https://www.instagram.com/ykplazajaffna?cnvx=MTV5c2x1dDFyenE2YQ=="
            target="_blank"
            rel="noreferrer"
            className="social-float-btn instagram social-pop-item"
            style={{ animationDelay: '0.12s' }}
            aria-label="Follow YK Plaza Jaffna on Instagram"
            title="Instagram"
          >
            <Instagram size={18} />
            <span className="wa-float-label">Instagram</span>
          </a>
          <a
            href="https://www.facebook.com/share/r/1DpbshhTYj/?mibextid=wwXIfr"
            target="_blank"
            rel="noreferrer"
            className="social-float-btn facebook social-pop-item"
            style={{ animationDelay: '0.06s' }}
            aria-label="Follow YK Plaza on Facebook"
            title="Facebook"
          >
            <Facebook size={18} />
            <span className="wa-float-label">Facebook</span>
          </a>
          <a
            href="https://www.tiktok.com/@ykplazaa?_r=1&_t=ZS-9CPLHyoZcCv"
            target="_blank"
            rel="noreferrer"
            className="social-float-btn tiktok social-pop-item"
            style={{ animationDelay: '0s' }}
            aria-label="Follow YK Plaza on TikTok"
            title="TikTok"
          >
            <TikTokIcon size={17} />
            <span className="wa-float-label">TikTok</span>
          </a>
        </div>
      )}

      <button
        type="button"
        className="wa-float-btn"
        aria-label="Chat with us on WhatsApp"
        onClick={() => setOpen((o) => !o)}
      >
        <MessageCircle size={20} />
        <span className="wa-float-label">Chat with us</span>
      </button>
    </div>
  );
}
