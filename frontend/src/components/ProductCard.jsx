import { ShoppingCart, Star, ShieldCheck, Heart, Scale } from 'lucide-react';
import { formatLKR, getDiscountPercent, getLowestTierPrice } from '../utils/format';

export default function ProductCard({
  product,
  isSaved,
  isCompared,
  onToggleSave,
  onToggleCompare,
  onOpenDetail,
  onAddToCart,
}) {
  const discount = getDiscountPercent(product);
  const lowestTier = getLowestTierPrice(product);
  const hasBulkSavings = lowestTier < product.price;

  return (
    <article className="product-card">
      <div className="product-thumb" onClick={() => onOpenDetail(product)}>
        {discount > 0 && <span className="discount-tag">-{discount}%</span>}

        <span className="verified-badge">
          <ShieldCheck size={12} color="#9C7650" />
          Verified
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
                fill={isSaved ? '#9C7650' : 'none'}
                color={isSaved ? '#9C7650' : '#7C685C'}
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
              MOQ: {product.moq} {product.unit} • Ready to ship
            </div>
          )}
        </div>

        <div className="product-stats-row">
          <span className="rating-pill">
            <Star size={13} fill="#9C7650" color="#9C7650" />
            {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
          <span>{product.soldCount} sold</span>
        </div>

        <div className="product-actions">
          <button
            type="button"
            className="btn-add-cart"
            onClick={() => onAddToCart(product, 1)}
          >
            <ShoppingCart size={15} />
            Add to Cart
          </button>
          <button
            type="button"
            className="btn-quote-icon"
            onClick={() => onOpenDetail(product)}
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}
