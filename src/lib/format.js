const pkr = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 });

/** 4850 -> "PKR 4,850" */
export const money = (n) => `PKR ${pkr.format(Math.round(Number(n) || 0))}`;

/** Bare number, for places where the PKR label already appears. */
export const amount = (n) => pkr.format(Math.round(Number(n) || 0));

export function discountPercent(price, compareAt) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export const dateLong = (iso) =>
  new Date(iso).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' });

export const dateShort = (iso) =>
  new Date(iso).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' });

export const slugify = (s) =>
  String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const ORDER_STATUS = {
  pending:    { label: 'Pending',    hint: 'We have your order and will confirm it shortly.' },
  confirmed:  { label: 'Confirmed',  hint: 'Your order is confirmed and queued for packing.' },
  processing: { label: 'Processing', hint: 'We are packing your order now.' },
  shipped:    { label: 'Shipped',    hint: 'Your parcel is with the courier.' },
  delivered:  { label: 'Delivered',  hint: 'Delivered. Thank you for shopping with ZARÉNA.' },
  cancelled:  { label: 'Cancelled',  hint: 'This order was cancelled.' },
};

export const STATUS_FLOW = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
