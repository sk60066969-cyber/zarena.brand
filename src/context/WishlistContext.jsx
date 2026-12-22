import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { getWishlist, toggleWishlist } from '../lib/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);
export const useWishlist = () => useContext(WishlistContext);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) return setRows([]);
    try { setRows(await getWishlist(user.id)); } catch { setRows([]); }
  }, [user]);

  useEffect(() => { refresh(); }, [refresh]);

  const ids = useMemo(() => new Set(rows.map((r) => r.product_id)), [rows]);
  const has = useCallback((id) => ids.has(id), [ids]);

  const toggle = useCallback(async (productId) => {
    if (!user) return { needsAuth: true };
    setBusy(true);
    try {
      const added = await toggleWishlist(user.id, productId);
      await refresh();
      return { added };
    } finally { setBusy(false); }
  }, [user, refresh]);

  const value = useMemo(() => ({ rows, has, toggle, refresh, busy, count: rows.length }),
    [rows, has, toggle, refresh, busy]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
