import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const KEY = 'zarena.cart.v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
  }, [items]);

  const add = useCallback((product, quantity = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.product_id === product.id);
      const cap = product.stock ?? 99;
      if (found) {
        return prev.map((i) => i.product_id === product.id
          ? { ...i, quantity: Math.min(cap, i.quantity + quantity) } : i);
      }
      return [...prev, {
        product_id: product.id,
        slug: product.slug,
        title: product.title,
        sku: product.sku,
        price: Number(product.price),
        stock: cap,
        image: product.product_images?.[0]?.url || null,
        quantity: Math.min(cap, quantity),
      }];
    });
    setOpen(true);
  }, []);

  const setQuantity = useCallback((productId, quantity) => {
    setItems((prev) => prev.map((i) => i.product_id === productId
      ? { ...i, quantity: Math.max(1, Math.min(i.stock ?? 99, quantity)) } : i));
  }, []);

  const remove = useCallback((productId) => {
    setItems((prev) => prev.filter((i) => i.product_id !== productId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const subtotal = useMemo(() => items.reduce((s, i) => s + i.price * i.quantity, 0), [items]);
  const count = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);

  const value = useMemo(() => ({
    items, subtotal, count, add, setQuantity, remove, clear, open, setOpen,
  }), [items, subtotal, count, add, setQuantity, remove, clear, open]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
