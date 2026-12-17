export function formatLKR(amount) {
  const num = Number(amount) || 0;
  return `Rs. ${num.toLocaleString('en-LK')}`;
}

export function getTierUnitPrice(product, quantity) {
  if (!product?.priceTiers || product.priceTiers.length === 0) {
    return product?.price || 0;
  }
  let price = product.price;
  for (const tier of product.priceTiers) {
    const minOk = quantity >= tier.minQty;
    const maxOk = tier.maxQty === null || tier.maxQty === undefined || quantity <= tier.maxQty;
    if (minOk && maxOk) {
      price = tier.unitPrice;
    }
  }
  return price;
}

export function getLowestTierPrice(product) {
  if (!product?.priceTiers || product.priceTiers.length === 0) {
    return product?.price || 0;
  }
  return Math.min(...product.priceTiers.map((t) => t.unitPrice));
}

export function getDiscountPercent(product) {
  if (!product?.originalPrice || product.originalPrice <= product.price) return 0;
  return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
}
