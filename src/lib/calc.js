// Money maths lives here so every template and the editor agree.
// All amounts are handled in integer cents to avoid floating-point drift.

const toCents = (n) => Math.round((Number(n) || 0) * 100);
const fromCents = (c) => c / 100;

export function lineTotal(item) {
  return fromCents(Math.round(toCents(item.price) * (Number(item.qty) || 0)));
}

export function calcInvoice({ items = [], taxRate = 0, discount = 0, discountType = 'percent', shipping = 0 }) {
  const subtotalC = items.reduce((sum, it) => sum + toCents(lineTotal(it)), 0);

  const discountC =
    discountType === 'percent'
      ? Math.round(subtotalC * ((Number(discount) || 0) / 100))
      : Math.min(toCents(discount), subtotalC);

  const taxableC = subtotalC - discountC;
  const taxC = Math.round(taxableC * ((Number(taxRate) || 0) / 100));
  const shippingC = toCents(shipping);
  const totalC = taxableC + taxC + shippingC;

  return {
    subtotal: fromCents(subtotalC),
    discount: fromCents(discountC),
    tax: fromCents(taxC),
    shipping: fromCents(shippingC),
    total: fromCents(totalC),
  };
}

export function formatMoney(amount, currency = 'USD', locale) {
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
  } catch {
    return `${currency} ${Number(amount).toFixed(2)}`;
  }
}
