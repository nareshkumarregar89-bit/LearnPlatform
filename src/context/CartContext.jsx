import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'learnplatform_cart';

export const CartProvider = ({ children }) => {
  const { showToast } = useToast();

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (e) {
      console.warn('Could not save cart to localStorage', e);
    }
  }, [cartItems]);

  const isItemInCart = (id) => {
    return cartItems.some((item) => item.id === id);
  };

  const addToCart = (item, type = 'note') => {
    if (isItemInCart(item.id)) {
      showToast('This item is already in your cart', 'info');
      return;
    }

    const cartEntry = {
      id: item.id,
      title: item.title,
      price: item.price,
      originalPrice: item.originalPrice || item.price,
      category: item.category,
      type, // 'note' or 'course'
      slug: item.slug,
      coverColor: item.coverColor || 'from-indigo-600 to-blue-700',
      thumbnail: item.thumbnail || null,
      pages: item.pages || null,
      duration: item.duration || null,
      author: item.author?.name || item.instructor?.name || 'Educator',
    };

    setCartItems((prev) => [...prev, cartEntry]);
    showToast(`Added to cart: ${item.title.substring(0, 32)}...`, 'success');
  };

  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
    showToast('Item removed from cart', 'info');
  };

  const clearCart = () => {
    setCartItems([]);
  };

  // Calculations
  const subtotal = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + (item.price || 0), 0);
  }, [cartItems]);

  const discount = 0;
  const total = subtotal;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount: cartItems.length,
        isItemInCart,
        addToCart,
        removeFromCart,
        clearCart,
        appliedCoupon: null,
        subtotal,
        discount,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;
