import { ShoppingCart, Star, ShieldCheck, Heart, Scale, MessageCircle } from 'lucide-react';
import { formatLKR, getDiscountPercent, getLowestTierPrice } from '../utils/format';

export default function ProductCard({
  product,
  viewMode = 'grid',
  isSaved,
  isCompared,
  onToggleSave,
  onToggleCompare,
  onOpenDetail,
  onAddToCart,
  onBookNow,
}) {
  const discount = getDiscountPercent(product);
  const lowestTier = getLowestTierPrice(product);
  const hasBulkSavings = lowestTier < product.price;
  const inStock = Number(product.stock) > 0;

  if (viewMode === 'list') {
    return (
      <article className="panel-card product-list-card">
        <div
          className="product-thumb"
          style={{ height: 150, borderRadius: 12, border: '1px solid var(--linen)' }}
          onClick={() => onOpenDetail(product)}
        >
          {discount > 0 && <span className="discount-tag">SAVE {discount}%</span>}
          <img
            src={product.images?.[0] || '/images/products/refrigerator.jpg'}
            alt={product.title}
            loading="lazy"
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="brand-label">{product.brand}</span>
            <span style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>
              SKU: {product.sku}
            </span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: inStock ? '#E7F7EE' : '#FEE2E2',
                color: inStock ? '#16794B' : '#B91C1C',
              }}
            >
              {inStock ? `${product.stock} In Stock` : 'Check Showroom'}
            </span>
          </div>

          <h3
            className="product-title"
            style={{ minHeight: 'auto', fontSize: 16 }}
            onClick={() => onOpenDetail(product)}
          >
            {product.title}
          </h3>

          <div className="product-stats-row" style={{ justifyContent: 'flex-start', gap: 16 }}>
            <span className="rating-pill">
              <Star size={13} fill="#D91921" color="#D91921" />
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
            <span>{product.soldCount} sold</span>
            <span>{product.warranty}</span>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 2 }}>
            <button
              type="button"
              onClick={() => onToggleCompare(product._id)}
              className="brand-pill"
              style={
                isCompared
                  ? { background: 'var(--caramel-soft)', borderColor: 'var(--caramel)' }
                  : { padding: '4px 10px', fontSize: 11.5 }
              }
            >
              <Scale size={12} style={{ display: 'inline', marginRight: 4 }} />
              {isCompared ? 'Compared' : 'Compare'}
            </button>
            <button
              type="button"
              onClick={() => onToggleSave(product._id)}
              className="brand-pill"
              style={{ padding: '4px 10px', fontSize: 11.5 }}
            >
              <Heart
                size={12}
                fill={isSaved ? '#D91921' : 'none'}
                color={isSaved ? '#D91921' : 'currentColor'}
                style={{ display: 'inline', marginRight: 4 }}
              />
              {isSaved ? 'Saved' : 'Wishlist'}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="product-price-block">
            <div className="price-main-row">
              <span className="price-now">{formatLKR(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="price-old">{formatLKR(product.originalPrice)}</span>
              )}
            </div>
            {hasBulkSavings && (
              <div className="tier-hint">Bulk from {formatLKR(lowestTier)}</div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onBookNow(product, 1)}
            style={{
              background: '#16794B',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 999,
              padding: '9px 12px',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <MessageCircle size={14} />
            Book Now (WhatsApp)
          </button>

          <button
            type="button"
            className="btn-add-cart"
            style={{ padding: '8px 12px', fontSize: 12.5 }}
            onClick={() => onAddToCart(product, 1)}
          >
            <ShoppingCart size={14} />
            Add to Cart
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="product-card">
      <div className="product-thumb" onClick={() => onOpenDetail(product)}>
        {discount > 0 && <span className="discount-tag">SAVE {discount}%</span>}

        <span className="verified-badge">
          <ShieldCheck size={12} color={inStock ? '#16794B' : 'var(--caramel)'} />
          {inStock ? `In Stock (${product.stock})` : 'Pre-Order'}
        </span>

        <img
          src={product.images?.[0] || '/images/products/refrigerator.jpg'}
          alt={product.title}
          loading="lazy"
        />
      </div>

      <div className="product-body">
        <div className="product-meta-top">
          <span className="brand-label">{product.brand}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              onClick={() => onToggleCompare(product._id)}
              title={isCompared ? 'Remove from comparison' : 'Compare specs & wholesale profit'}
              style={{
                background: isCompared ? 'var(--caramel-soft)' : 'none',
                border: isCompared ? '1px solid var(--caramel)' : '1px solid transparent',
                borderRadius: 999,
                padding: '2px 7px',
                fontSize: 11,
                fontWeight: 600,
                color: isCompared ? 'var(--caramel)' : 'var(--espresso-muted)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Scale size={12} />
              {isCompared ? 'Added' : 'Compare'}
            </button>
            <button
              type="button"
              onClick={() => onToggleSave(product._id)}
              aria-label={isSaved ? 'Remove from saved' : 'Save product'}
              style={{
                background: 'none',
                border: 'none',
                padding: 2,
                cursor: 'pointer',
                display: 'inline-flex',
              }}
            >
              <Heart
                size={16}
                fill={isSaved ? '#D91921' : 'none'}
                color={isSaved ? '#D91921' : '#526075'}
              />
            </button>
          </div>
        </div>

        <h3 className="product-title" onClick={() => onOpenDetail(product)}>
          {product.title}
        </h3>

        <div className="product-price-block">
          <div className="price-main-row">
            <span className="price-now">{formatLKR(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="price-old">{formatLKR(product.originalPrice)}</span>
            )}
          </div>
          {hasBulkSavings ? (
            <div className="tier-hint">
              Bulk from {formatLKR(lowestTier)} / {product.unit} • MOQ {product.moq}
            </div>
          ) : (
            <div className="tier-hint">
              MOQ: {product.moq} {product.unit} • Official Warranty
            </div>
          )}
        </div>

        <div className="product-stats-row">
          <span className="rating-pill">
            <Star size={13} fill="#D91921" color="#D91921" />
            {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
          <span>{product.soldCount} sold</span>
        </div>

        <div className="product-actions" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <button
            type="button"
            className="btn-add-cart"
            style={{ padding: '9px 10px', fontSize: 12.5 }}
            onClick={() => onAddToCart(product, 1)}
          >
            <ShoppingCart size={14} />
            Add Cart
          </button>
          <button
            type="button"
            onClick={() => onBookNow(product, 1)}
            style={{
              background: '#16794B',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 999,
              padding: '9px 10px',
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
            }}
          >
            <MessageCircle size={14} />
            Book Now
          </button>
        </div>
      </div>
    </article>
  );
}
