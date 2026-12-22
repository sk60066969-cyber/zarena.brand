// -----------------------------------------------------------------------------
// One data layer, two backends.
//   IS_LIVE  -> Supabase (PostgreSQL + RLS + storage)
//   else     -> the local demo store, so the design runs with no setup
// Every function below returns the same shape either way.
// -----------------------------------------------------------------------------
import { supabase, requireLive } from './supabase';
import { IS_LIVE, DELIVERY_CHARGE, FREE_DELIVERY_OVER } from './config';
import { db, save, uid, nextOrderNumber } from './demoStore';

const PRODUCT_COLS = '*, product_images(id,url,alt,sort_order), categories(id,name,slug)';

const sortProducts = (list, sort) => {
  const out = [...list];
  if (sort === 'price-asc') out.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') out.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') out.sort((a, b) => (b.rating_avg || 0) - (a.rating_avg || 0));
  else if (sort === 'name') out.sort((a, b) => a.title.localeCompare(b.title));
  else out.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  return out;
};

/* ============================ CATALOGUE ============================ */

export async function getCategories() {
  if (!IS_LIVE) return db().categories.filter((c) => c.is_active).sort((a, b) => a.sort_order - b.sort_order);
  const { data, error } = await supabase
    .from('categories').select('*').eq('is_active', true).order('sort_order');
  if (error) throw error;
  return data ?? [];
}

/**
 * filters: { categorySlug, search, sort, minPrice, maxPrice, fabrics[], colours[],
 *            pieces[], inStockOnly, onSaleOnly, limit, featured, luxury, isNew }
 */
export async function getProducts(filters = {}) {
  const {
    categorySlug, search, sort = 'newest', minPrice, maxPrice,
    fabrics = [], colours = [], pieces = [], inStockOnly, onSaleOnly,
    limit, featured, luxury, isNew,
  } = filters;

  if (!IS_LIVE) {
    const d = db();
    let list = d.products.filter((p) => p.is_active);
    if (categorySlug) {
      if (categorySlug === 'new-arrivals') list = list.filter((p) => p.is_new);
      else if (categorySlug === 'sale') list = list.filter((p) => p.compare_at_price > p.price);
      else if (categorySlug === 'luxury-collection') list = list.filter((p) => p.is_luxury);
      else if (categorySlug !== 'unstitched') {
        const cat = d.categories.find((c) => c.slug === categorySlug);
        list = cat ? list.filter((p) => p.category_id === cat.id) : [];
      }
    }
    if (featured) list = list.filter((p) => p.is_featured);
    if (luxury) list = list.filter((p) => p.is_luxury);
    if (isNew) list = list.filter((p) => p.is_new);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((p) =>
        [p.title, p.description, p.fabric, p.colour, p.sku].some((f) => (f || '').toLowerCase().includes(q)));
    }
    if (minPrice != null) list = list.filter((p) => p.price >= minPrice);
    if (maxPrice != null) list = list.filter((p) => p.price <= maxPrice);
    if (fabrics.length) list = list.filter((p) => fabrics.includes(p.fabric));
    if (colours.length) list = list.filter((p) => colours.includes(p.colour));
    if (pieces.length) list = list.filter((p) => pieces.includes(String(p.piece_count)));
    if (inStockOnly) list = list.filter((p) => p.stock > 0);
    if (onSaleOnly) list = list.filter((p) => p.compare_at_price > p.price);
    list = sortProducts(list, sort);
    return limit ? list.slice(0, limit) : list;
  }

  let q = supabase.from('products').select(PRODUCT_COLS).eq('is_active', true);

  if (categorySlug === 'new-arrivals') q = q.eq('is_new', true);
  else if (categorySlug === 'sale') q = q.not('compare_at_price', 'is', null);
  else if (categorySlug === 'luxury-collection') q = q.eq('is_luxury', true);
  else if (categorySlug && categorySlug !== 'unstitched') {
    const cats = await getCategories();
    const cat = cats.find((c) => c.slug === categorySlug);
    if (!cat) return [];
    q = q.eq('category_id', cat.id);
  }

  if (featured) q = q.eq('is_featured', true);
  if (luxury) q = q.eq('is_luxury', true);
  if (isNew) q = q.eq('is_new', true);
  if (search) q = q.or(`title.ilike.%${search}%,description.ilike.%${search}%,sku.ilike.%${search}%`);
  if (minPrice != null) q = q.gte('price', minPrice);
  if (maxPrice != null) q = q.lte('price', maxPrice);
  if (fabrics.length) q = q.in('fabric', fabrics);
  if (colours.length) q = q.in('colour', colours);
  if (pieces.length) q = q.in('piece_count', pieces.map(Number));
  if (inStockOnly) q = q.gt('stock', 0);

  if (sort === 'price-asc') q = q.order('price', { ascending: true });
  else if (sort === 'price-desc') q = q.order('price', { ascending: false });
  else if (sort === 'rating') q = q.order('rating_avg', { ascending: false });
  else if (sort === 'name') q = q.order('title', { ascending: true });
  else q = q.order('created_at', { ascending: false });

  if (limit) q = q.limit(limit);

  const { data, error } = await q;
  if (error) throw error;
  let rows = data ?? [];
  if (onSaleOnly) rows = rows.filter((p) => p.compare_at_price > p.price);
  return rows;
}

export async function getProductBySlug(slug) {
  if (!IS_LIVE) {
    const d = db();
    const prod = d.products.find((p) => p.slug === slug && p.is_active);
    if (!prod) return null;
    return { ...prod, categories: d.categories.find((c) => c.id === prod.category_id) || null };
  }
  const { data, error } = await supabase
    .from('products').select(PRODUCT_COLS).eq('slug', slug).eq('is_active', true).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getRelatedProducts(product, limit = 4) {
  if (!product) return [];
  const all = await getProducts({ sort: 'newest' });
  const sameCat = all.filter((p) => p.id !== product.id && p.category_id === product.category_id);
  const rest = all.filter((p) => p.id !== product.id && p.category_id !== product.category_id);
  return [...sameCat, ...rest].slice(0, limit);
}

/** Distinct fabrics / colours / price bounds, for the collection filter rail. */
export async function getFilterFacets() {
  const all = await getProducts({ sort: 'name' });
  const prices = all.map((p) => Number(p.price)).filter(Number.isFinite);
  return {
    fabrics: [...new Set(all.map((p) => p.fabric).filter(Boolean))].sort(),
    colours: [...new Set(all.map((p) => p.colour).filter(Boolean))].sort(),
    pieces: [...new Set(all.map((p) => String(p.piece_count)))].sort(),
    minPrice: prices.length ? Math.floor(Math.min(...prices) / 500) * 500 : 0,
    maxPrice: prices.length ? Math.ceil(Math.max(...prices) / 500) * 500 : 50000,
  };
}

/* ============================ COUPONS & ORDERS ============================ */

export async function validateCoupon(code, subtotal) {
  if (!code?.trim()) return { valid: false, discount: 0, message: 'Enter a coupon code.' };

  if (!IS_LIVE) {
    const c = db().coupons.find((x) => x.code.toUpperCase() === code.trim().toUpperCase() && x.is_active);
    if (!c) return { valid: false, discount: 0, message: 'That coupon code was not recognised.' };
    if (c.max_uses != null && c.used_count >= c.max_uses)
      return { valid: false, discount: 0, message: 'That coupon has reached its usage limit.' };
    if (subtotal < c.min_order)
      return { valid: false, discount: 0, message: `This coupon needs a minimum order of PKR ${c.min_order.toLocaleString()}.` };
    const discount = Math.min(c.type === 'percent' ? Math.round((subtotal * c.value) / 100) : c.value, subtotal);
    return { valid: true, discount, message: 'Coupon applied.' };
  }

  const { data, error } = await supabase.rpc('validate_coupon', { p_code: code.trim(), p_subtotal: subtotal });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return row ?? { valid: false, discount: 0, message: 'That coupon code was not recognised.' };
}

export function deliveryFor(payable) {
  return payable >= FREE_DELIVERY_OVER ? 0 : DELIVERY_CHARGE;
}

export async function createOrder({ customer_name, phone, address, city, notes, items, coupon_code }) {
  if (!IS_LIVE) {
    const d = db();
    let subtotal = 0;
    const lines = items.map((it) => {
      const prod = d.products.find((p) => p.id === it.product_id);
      if (!prod) throw new Error('One of the items is no longer available.');
      if (prod.stock < it.quantity) throw new Error(`Only ${prod.stock} left of "${prod.title}".`);
      subtotal += prod.price * it.quantity;
      return { id: uid(), product_id: prod.id, title: prod.title, sku: prod.sku,
               image_url: prod.product_images?.[0]?.url || null,
               unit_price: prod.price, quantity: it.quantity, line_total: prod.price * it.quantity };
    });

    const { valid, discount } = coupon_code ? await validateCoupon(coupon_code, subtotal) : { valid: false, discount: 0 };
    const disc = valid ? discount : 0;
    const delivery = deliveryFor(subtotal - disc);

    const order = {
      id: uid(), order_number: nextOrderNumber(), user_id: d.session?.id ?? null,
      customer_name, phone, address, city, notes: notes || null,
      subtotal, delivery_charge: delivery, discount: disc,
      total: subtotal - disc + delivery, coupon_code: disc > 0 ? coupon_code.toUpperCase() : null,
      payment_method: 'cod', status: 'pending', tracking_note: null,
      created_at: new Date().toISOString(), order_items: lines,
    };
    lines.forEach((l) => { const p = d.products.find((x) => x.id === l.product_id); if (p) p.stock -= l.quantity; });
    if (disc > 0) { const c = d.coupons.find((x) => x.code.toUpperCase() === coupon_code.toUpperCase()); if (c) c.used_count++; }
    d.orders.unshift(order);
    save();
    return order;
  }

  const { data, error } = await requireLive().rpc('create_order', {
    p_customer_name: customer_name, p_phone: phone, p_address: address, p_city: city,
    p_items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
    p_coupon_code: coupon_code || null, p_notes: notes || null,
  });
  if (error) throw error;
  return Array.isArray(data) ? data[0] : data;
}

export async function getMyOrders() {
  if (!IS_LIVE) {
    const d = db();
    return d.session ? d.orders.filter((o) => o.user_id === d.session.id) : [];
  }
  const { data, error } = await supabase
    .from('orders').select('*, order_items(*)').order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getOrderById(id) {
  if (!IS_LIVE) return db().orders.find((o) => o.id === id || o.order_number === id) ?? null;
  const { data, error } = await supabase
    .from('orders').select('*, order_items(*)').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function trackOrder(orderNumber, phone) {
  const digits = (s) => String(s || '').replace(/\D/g, '');
  if (!IS_LIVE) {
    const o = db().orders.find(
      (x) => x.order_number.toUpperCase() === orderNumber.trim().toUpperCase() &&
             digits(x.phone) === digits(phone));
    return o ?? null;
  }
  const { data, error } = await supabase.rpc('track_order', {
    p_order_number: orderNumber.trim(), p_phone: phone.trim(),
  });
  if (error) throw error;
  const order = Array.isArray(data) ? data[0] : data;
  if (!order) return null;
  const { data: items } = await supabase.from('order_items').select('*').eq('order_id', order.id);
  return { ...order, order_items: items ?? [] };
}

/* ============================ REVIEWS ============================ */

export async function getProductReviews(productId) {
  if (!IS_LIVE) return db().reviews.filter((r) => r.product_id === productId && r.status === 'approved');
  const { data, error } = await supabase
    .from('reviews').select('*').eq('product_id', productId).eq('status', 'approved')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getMyReview(productId, userId) {
  if (!userId) return null;
  if (!IS_LIVE) return db().reviews.find((r) => r.product_id === productId && r.user_id === userId) ?? null;
  const { data, error } = await supabase
    .from('reviews').select('*').eq('product_id', productId).eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function submitReview({ product_id, user_id, author_name, rating, title, body, imageFile }) {
  if (!IS_LIVE) {
    const d = db();
    const review = { id: uid(), product_id, user_id, author_name, rating, title, body,
      image_url: imageFile ? URL.createObjectURL(imageFile) : null,
      is_verified: d.orders.some((o) => o.user_id === user_id &&
        ['shipped', 'delivered'].includes(o.status) && o.order_items.some((i) => i.product_id === product_id)),
      status: 'pending', created_at: new Date().toISOString() };
    d.reviews.unshift(review);
    save();
    return review;
  }

  let image_url = null;
  if (imageFile) {
    const path = `${user_id}/${Date.now()}-${imageFile.name.replace(/[^\w.-]/g, '_')}`;
    const { error: upErr } = await supabase.storage.from('review-images').upload(path, imageFile, { upsert: false });
    if (upErr) throw upErr;
    image_url = supabase.storage.from('review-images').getPublicUrl(path).data.publicUrl;
  }

  const { data, error } = await supabase.from('reviews')
    .insert({ product_id, user_id, author_name, rating, title, body, image_url, status: 'pending' })
    .select().single();
  if (error) throw error;
  return data;
}

/* ============================ WISHLIST ============================ */

export async function getWishlist(userId) {
  if (!userId) return [];
  if (!IS_LIVE) {
    const d = db();
    return d.wishlist.filter((w) => w.user_id === userId)
      .map((w) => ({ ...w, products: d.products.find((p) => p.id === w.product_id) }))
      .filter((w) => w.products);
  }
  const { data, error } = await supabase
    .from('wishlists').select(`id, product_id, products(${PRODUCT_COLS})`).eq('user_id', userId);
  if (error) throw error;
  return data ?? [];
}

export async function toggleWishlist(userId, productId) {
  if (!IS_LIVE) {
    const d = db();
    const i = d.wishlist.findIndex((w) => w.user_id === userId && w.product_id === productId);
    if (i >= 0) d.wishlist.splice(i, 1);
    else d.wishlist.push({ id: uid(), user_id: userId, product_id: productId });
    save();
    return i < 0;
  }
  const { data: existing } = await supabase
    .from('wishlists').select('id').eq('user_id', userId).eq('product_id', productId).maybeSingle();
  if (existing) {
    const { error } = await supabase.from('wishlists').delete().eq('id', existing.id);
    if (error) throw error;
    return false;
  }
  const { error } = await supabase.from('wishlists').insert({ user_id: userId, product_id: productId });
  if (error) throw error;
  return true;
}
