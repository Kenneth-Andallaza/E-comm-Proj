import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  async function refreshCart() {
    if (!user || user.role !== 'customer') return null;
    setLoading(true);
    try {
      const { data } = await api.get('/cart');
      setCart(data.cart);
      return data.cart;
    } finally {
      setLoading(false);
    }
  }

  async function addToCart(productId, quantity = 1) {
    const { data } = await api.post('/cart/items', { productId, quantity });
    setCart(data.cart);
    return data.cart;
  }

  async function updateQuantity(productId, quantity) {
    const { data } = await api.put(`/cart/items/${productId}`, { quantity });
    setCart(data.cart);
    return data.cart;
  }

  async function removeFromCart(productId) {
    const { data } = await api.delete(`/cart/items/${productId}`);
    setCart(data.cart);
    return data.cart;
  }

  useEffect(() => {
    if (user?.role === 'customer') {
      refreshCart();
    } else {
      setCart(null);
    }
  }, [user?._id, user?.role]);

  const itemCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const value = useMemo(
    () => ({ cart, loading, itemCount, refreshCart, addToCart, updateQuantity, removeFromCart, setCart }),
    [cart, loading, itemCount]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
