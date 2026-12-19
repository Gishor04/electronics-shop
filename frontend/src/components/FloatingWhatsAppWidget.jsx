import { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';

const WHATSAPP_NUMBER = '94788590402';

const QUICK_TOPICS = [
  'Check product availability & showroom price',
  'Track my WhatsApp booking / delivery',
  'Request bulk / wholesale dealer pricing',
  'Book warranty or installation technician',
];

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
      style={{
        position: 'fixed',
        right: 14,
        bottom: hasCompareTray ? 76 : 'max(14px, env(safe-area-inset-bottom))',
        zIndex: 85,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 10,
        maxWidth: 'calc(100vw - 24px)',
      }}
    >
      {open && (
        <div
          className="panel-card"
          style={{
            width: 'min(310px, calc(100vw - 24px))',
            padding: 16,
            boxShadow: '0 20px 44px rgba(8, 19, 41, 0.28)',
            borderColor: '#16794B',
          }}
        >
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
                Online Support • +94 78 859 0402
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

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          background: '#16794B',
          color: '#FFFFFF',
          border: '2px solid #FFFFFF',
          borderRadius: 999,
          padding: '11px 18px',
          fontWeight: 700,
          fontSize: 13.5,
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          boxShadow: '0 10px 26px rgba(22, 121, 75, 0.38)',
        }}
      >
        <MessageCircle size={18} />
        <span>Chat with us</span>
      </button>
    </div>
  );
}
