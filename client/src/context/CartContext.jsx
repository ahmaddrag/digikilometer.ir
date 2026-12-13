import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const STORAGE_KEY = 'dk_cart_v1';

function readCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState(readCart);
  const syncedUser = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // Merge the guest cart into the account once per signed-in user.
  useEffect(() => {
    if (!user) {
      syncedUser.current = null;
      return;
    }
    if (syncedUser.current === user.id) return;
    syncedUser.current = user.id;
    const local = readCart();
    if (!local.length) return;
    api('/cart/merge', {
      method: 'POST',
      body: { items: local.map((i) => ({ product_id: i.product_id, quantity: i.quantity })) },
    }).catch(() => {});
  }, [user]);

  const add = useCallback((product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === product.id);
      const stock = Number(product.stock ?? 99);
      if (existing) {
        return prev.map((i) =>
          i.product_id === product.id
            ? { ...i, quantity: Math.min(i.quantity + quantity, Math.max(stock, 1), 10) }
            : i,
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          final_price: product.final_price ?? product.discount_price ?? product.price,
          image: product.image,
          stock,
          quantity: Math.min(quantity, 10),
        },
      ];
    });
    if (user) {
      api('/cart', { method: 'POST', body: { product_id: product.id, quantity } }).catch(() => {});
    }
  }, [user]);

  const remove = useCallback(
    (productId) => {
      setItems((prev) => prev.filter((i) => i.product_id !== productId));
      if (user) api(`/cart/${productId}`, { method: 'DELETE' }).catch(() => {});
    },
    [user],
  );

  const setQuantity = useCallback(
    (productId, quantity) => {
      if (quantity <= 0) {
        remove(productId);
        return;
      }
      setItems((prev) =>
        prev.map((i) =>
          i.product_id === productId
            ? { ...i, quantity: Math.min(quantity, Math.max(Number(i.stock) || 10, 1), 10) }
            : i,
        ),
      );
      if (user) {
        api(`/cart/${productId}`, { method: 'PATCH', body: { quantity } }).catch(() => {});
      }
    },
    [user, remove],
  );

  const clear = useCallback(() => {
    setItems([]);
    if (user) {
      api('/cart', { method: 'DELETE' }).catch(() => {});
    }
  }, [user]);

  const count = items.reduce((sum, i) => sum + Number(i.quantity || 0), 0);
  const subtotal = items.reduce((sum, i) => sum + Number(i.price || 0) * i.quantity, 0);
  const payable = items.reduce(
    (sum, i) => sum + Number(i.final_price || i.price || 0) * i.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{ items, add, remove, setQuantity, clear, count, subtotal, payable, discount: subtotal - payable }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
