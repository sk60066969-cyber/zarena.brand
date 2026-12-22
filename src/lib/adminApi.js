// -----------------------------------------------------------------------------
// Admin operations. Against Supabase these all run through RLS policies that
// require profiles.is_admin — the browser cannot grant itself that flag.
// -----------------------------------------------------------------------------
import { supabase } from './supabase';
import { IS_LIVE } from './config';
import { db, save, uid } from './demoStore';
import { slugify } from './format';

const PRODUCT_COLS = '*, product_images(id,url,alt,sort_order), categories(id,name,slug)';

/* ---------------------------------- stats --------------------------------- */

export async function getAdminStats() {
  if (!IS_LIVE) {
    const d = db();
    const revenue = d.orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
    return {
      orders: d.orders.length,
      revenue,
      products: d.products.length,
      pending: d.orders.filter((o) => o.status === 'pending').length,
      completed: d.orders.filter((o) => o.status === 'delivered').length,
      lowStock: d.products.filter((p) => p.stock > 0 && p.stock <= 5).length,
      pendingReviews: d.reviews.filter((r) => r.status === 'pending').length,
      recent: d.orders.slice(0, 6),
    };
  }

  const [orders, products, reviews] = await Promise.all([
    supabase.from('orders').select('id,total,status,order_number,customer_name,created_at').order('created_at', { ascending: false }),
    supabase.from('products').select('id,stock'),
    supabase.from('reviews').select('id,status').eq('status', 'pending'),
  ]);
  if (orders.error) throw orders.error;

  const rows = orders.data ?? [];
  return {
    orders: rows.length,
    revenue: rows.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + Number(o.total), 0),
    products: products.data?.length ?? 0,
    pending: rows.filter((o) => o.status === 'pending').length,
    completed: rows.filter((o) => o.status === 'delivered').length,
    lowStock: (products.data ?? []).filter((p) => p.stock > 0 && p.stock <= 5).length,
    pendingReviews: reviews.data?.length ?? 0,
    recent: rows.slice(0, 6),
  };
}

/* --------------------------------- products -------------------------------- */

export async function adminListProducts() {
  if (!IS_LIVE) {
    const d = db();
    return [...d.products]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map((p) => ({ ...p, categories: d.categories.find((c) => c.id === p.category_id) || null }));
  }
  const { data, error } = await supabase.from('products').select(PRODUCT_COLS).order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function adminGetProduct(id) {
  if (!IS_LIVE) return db().products.find((p) => p.id === id) ?? null;
  const { data, error } = await supabase.from('products').select(PRODUCT_COLS).eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function adminSaveProduct(values, id) {
  const payload = {
    sku: values.sku.trim(),
    title: values.title.trim(),
    slug: values.slug?.trim() || slugify(values.title),
    description: values.description || null,
    fabric: values.fabric || null,
    components: values.components || null,
    piece_count: Number(values.piece_count) || 3,
    colour: values.colour || null,
    category_id: values.category_id || null,
    price: Number(values.price) || 0,
    compare_at_price: values.compare_at_price ? Number(values.compare_at_price) : null,
    stock: Number(values.stock) || 0,
    is_active: !!values.is_active,
    is_new: !!values.is_new,
    is_featured: !!values.is_featured,
    is_luxury: !!values.is_luxury,
  };

  if (!IS_LIVE) {
    const d = db();
    if (id) {
      const i = d.products.findIndex((p) => p.id === id);
      if (i < 0) throw new Error('Product not found.');
      d.products[i] = { ...d.products[i], ...payload };
      save();
      return d.products[i];
    }
    const created = { ...payload, id: uid(), rating_avg: 0, rating_count: 0,
      created_at: new Date().toISOString(), product_images: [] };
    d.products.unshift(created);
    save();
    return created;
  }

  const q = id
    ? supabase.from('products').update(payload).eq('id', id).select().single()
    : supabase.from('products').insert(payload).select().single();
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function adminDeleteProduct(id) {
  if (!IS_LIVE) {
    const d = db();
    d.products = d.products.filter((p) => p.id !== id);
    save();
    return;
  }
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}

/** Uploads to the public `product-images` bucket and records the row. */
export async function adminAddProductImage(productId, file, sortOrder = 0, alt = '') {
  if (!IS_LIVE) {
    const d = db();
    const p = d.products.find((x) => x.id === productId);
    if (!p) throw new Error('Product not found.');
    p.product_images = [...(p.product_images || []),
      { id: uid(), url: URL.createObjectURL(file), alt, sort_order: sortOrder }];
    save();
    return p.product_images.at(-1);
  }
  const path = `${productId}/${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`;
  const { error: upErr } = await supabase.storage.from('product-images').upload(path, file);
  if (upErr) throw upErr;
  const url = supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
  const { data, error } = await supabase.from('product_images')
    .insert({ product_id: productId, url, alt, sort_order: sortOrder }).select().single();
  if (error) throw error;
  return data;
}

export async function adminDeleteProductImage(productId, imageId) {
  if (!IS_LIVE) {
    const p = db().products.find((x) => x.id === productId);
    if (p) p.product_images = (p.product_images || []).filter((i) => i.id !== imageId);
    save();
    return;
  }
  const { error } = await supabase.from('product_images').delete().eq('id', imageId);
  if (error) throw error;
}

/* -------------------------------- categories ------------------------------- */

export async function adminListCategories() {
  if (!IS_LIVE) return [...db().categories].sort((a, b) => a.sort_order - b.sort_order);
  const { data, error } = await supabase.from('categories').select('*').order('sort_order');
  if (error) throw error;
  return data ?? [];
}

export async function adminSaveCategory(values, id) {
  const payload = {
    name: values.name.trim(),
    slug: values.slug?.trim() || slugify(values.name),
    description: values.description || null,
    sort_order: Number(values.sort_order) || 0,
    is_active: !!values.is_active,
  };
  if (!IS_LIVE) {
    const d = db();
    if (id) {
      const i = d.categories.findIndex((c) => c.id === id);
      d.categories[i] = { ...d.categories[i], ...payload };
    } else {
      d.categories.push({ ...payload, id: uid() });
    }
    save();
    return payload;
  }
  const q = id
    ? supabase.from('categories').update(payload).eq('id', id).select().single()
    : supabase.from('categories').insert(payload).select().single();
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function adminDeleteCategory(id) {
  if (!IS_LIVE) {
    const d = db();
    d.categories = d.categories.filter((c) => c.id !== id);
    save();
    return;
  }
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}

/* ---------------------------------- orders --------------------------------- */

export async function adminListOrders(status) {
  if (!IS_LIVE) {
    const d = db();
    return status ? d.orders.filter((o) => o.status === status) : d.orders;
  }
  let q = supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false });
  if (status) q = q.eq('status', status);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function adminUpdateOrder(id, patch) {
  if (!IS_LIVE) {
    const o = db().orders.find((x) => x.id === id);
    if (o) Object.assign(o, patch);
    save();
    return o;
  }
  const { data, error } = await supabase.from('orders').update(patch).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

/* --------------------------------- reviews --------------------------------- */

export async function adminListReviews(status) {
  if (!IS_LIVE) {
    const d = db();
    const rows = status ? d.reviews.filter((r) => r.status === status) : d.reviews;
    return rows.map((r) => ({ ...r, products: d.products.find((p) => p.id === r.product_id) || null }));
  }
  let q = supabase.from('reviews').select('*, products(id,title,slug)').order('created_at', { ascending: false });
  if (status) q = q.eq('status', status);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function adminSetReviewStatus(id, status) {
  if (!IS_LIVE) {
    const r = db().reviews.find((x) => x.id === id);
    if (r) r.status = status;
    save();
    return r;
  }
  const { data, error } = await supabase.from('reviews').update({ status }).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

/* --------------------------------- coupons --------------------------------- */

export async function adminListCoupons() {
  if (!IS_LIVE) return db().coupons;
  const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function adminSaveCoupon(values, id) {
  const payload = {
    code: values.code.trim().toUpperCase(),
    type: values.type,
    value: Number(values.value) || 0,
    min_order: Number(values.min_order) || 0,
    max_uses: values.max_uses ? Number(values.max_uses) : null,
    expires_at: values.expires_at || null,
    is_active: !!values.is_active,
  };
  if (!IS_LIVE) {
    const d = db();
    if (id) {
      const i = d.coupons.findIndex((c) => c.id === id);
      d.coupons[i] = { ...d.coupons[i], ...payload };
    } else {
      d.coupons.unshift({ ...payload, id: uid(), used_count: 0 });
    }
    save();
    return payload;
  }
  const q = id
    ? supabase.from('coupons').update(payload).eq('id', id).select().single()
    : supabase.from('coupons').insert(payload).select().single();
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function adminDeleteCoupon(id) {
  if (!IS_LIVE) {
    const d = db();
    d.coupons = d.coupons.filter((c) => c.id !== id);
    save();
    return;
  }
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) throw error;
}
