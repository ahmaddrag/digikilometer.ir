import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [ids, setIds] = useState(() => new Set());

  useEffect(() => {
    if (!user) {
      setIds(new Set());
      return;
    }
    api('/account/wishlist')
      .then((rows) => setIds(new Set(rows.map((r) => r.id))))
      .catch(() => {});
  }, [user]);

  const has = useCallback((id) => ids.has(id), [ids]);

  const toggle = useCallback(
    async (productId) => {
      if (!user) return { needsAuth: true };
      const active = ids.has(productId);
      setIds((prev) => {
        const next = new Set(prev);
        if (active) next.delete(productId);
        else next.add(productId);
        return next;
      });
      try {
        if (active) await api(`/account/wishlist/${productId}`, { method: 'DELETE' });
        else await api(`/account/wishlist/${productId}`, { method: 'POST' });
        return { active: !active };
      } catch {
        setIds((prev) => {
          const next = new Set(prev);
          if (active) next.add(productId);
          else next.delete(productId);
          return next;
        });
        return { error: true };
      }
    },
    [ids, user],
  );

  return (
    <WishlistContext.Provider value={{ ids, has, toggle, count: ids.size }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
