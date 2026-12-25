import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { readFromStorage, writeToStorage } from '../utils/formatters';

const CART_STORAGE_KEY = 'kartora_cart_v3';

const COUPONS = {
  FESTIVE10: { code: 'FESTIVE10', type: 'percent', value: 10, label: '10% off subtotal' },
  KARTORA20: { code: 'KARTORA20', type: 'percent', value: 20, label: '20% off (orders ₹5,000+)', minSpend: 5000 },
  WELCOME500: { code: 'WELCOME500', type: 'flat', value: 500, label: '₹500 off (orders ₹2,500+)', minSpend: 2500 },
};

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readFromStorage(CART_STORAGE_KEY, []));
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  useEffect(() => {
    writeToStorage(CART_STORAGE_KEY, items);
  }, [items]);

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product || product.stock <= 0) return false;
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock || 99, existing.quantity + quantity);
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          brand: product.brand,
          category: product.category,
          price: product.price,
          originalPrice: product.originalPrice || product.price,
          image: product.image,
          stock: product.stock || 20,
          quantity: Math.min(product.stock || 99, Math.max(1, quantity)),
        },
      ];
    });
    return true;
  }, []);

  const updateQuantity = useCallback((productId, nextQty) => {
    setItems((prev) => {
      if (nextQty <= 0) {
        return prev.filter((item) => item.id !== productId);
      }
      return prev.map((item) =>
        item.id === productId
          ? { ...item, quantity: Math.min(item.stock || 99, nextQty) }
          : item
      );
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCoupon(null);
  }, []);

  const applyCoupon = useCallback((rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase();
    const coupon = COUPONS[code];
    if (!coupon) {
      return { success: false, message: 'Invalid coupon code. Try FESTIVE10, KARTORA20, or WELCOME500.' };
    }
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (coupon.minSpend && subtotal < coupon.minSpend) {
      return {
        success: false,
        message: `${code} requires a minimum order of ₹${coupon.minSpend.toLocaleString('en-IN')}.`,
      };
    }
    setAppliedCoupon(coupon);
    return { success: true, message: `Coupon ${code} applied: ${coupon.label}.` };
  }, [items]);

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  // Memoized totals avoid recalculations unless items or coupon change
  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const mrpTotal = items.reduce(
      (sum, item) => sum + (item.originalPrice || item.price) * item.quantity,
      0
    );
    const productSavings = Math.max(0, mrpTotal - subtotal);

    let couponDiscount = 0;
    if (appliedCoupon && (!appliedCoupon.minSpend || subtotal >= appliedCoupon.minSpend)) {
      couponDiscount =
        appliedCoupon.type === 'percent'
          ? Math.round((subtotal * appliedCoupon.value) / 100)
          : Math.min(subtotal, appliedCoupon.value);
    }

    const shipping = subtotal === 0 || subtotal >= 499 ? 0 : 49;
    const total = Math.max(0, subtotal - couponDiscount + shipping);

    return {
      itemCount,
      subtotal,
      mrpTotal,
      productSavings,
      couponDiscount,
      shipping,
      total,
    };
  }, [items, appliedCoupon]);

  const value = useMemo(
    () => ({
      items,
      appliedCoupon,
      availableCoupons: Object.values(COUPONS),
      ...summary,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      applyCoupon,
      removeCoupon,
    }),
    [
      items,
      appliedCoupon,
      summary,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      applyCoupon,
      removeCoupon,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
