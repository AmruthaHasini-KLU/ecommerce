import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { INITIAL_PRODUCTS } from '../data/products';
import { INITIAL_ORDERS } from '../data/mockOrders';
import { getProductFallbackImage, readFromStorage, writeToStorage } from '../utils/formatters';

const PRODUCTS_STORAGE_KEY = 'swipetrack_products_v1';
const ORDERS_STORAGE_KEY = 'swipetrack_orders_v1';

function isValidInrCatalog(list) {
  if (!Array.isArray(list) || list.length === 0) return false;
  const flagship = list.find((p) => p.id === 'prod-101');
  return !flagship || Number(flagship.price) >= 10000;
}

export const ProductContext = createContext(null);

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(() => {
    const saved = readFromStorage(PRODUCTS_STORAGE_KEY, null);
    return isValidInrCatalog(saved) ? saved : INITIAL_PRODUCTS;
  });

  const [orders, setOrders] = useState(() => {
    const saved = readFromStorage(ORDERS_STORAGE_KEY, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_ORDERS;
  });

  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  // Brief simulated catalog hydration so skeleton loaders are visibly experienced
  useEffect(() => {
    const timer = setTimeout(() => setIsLoadingProducts(false), 380);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    writeToStorage(PRODUCTS_STORAGE_KEY, products);
  }, [products]);

  useEffect(() => {
    writeToStorage(ORDERS_STORAGE_KEY, orders);
  }, [orders]);

  const getProductById = useCallback(
    (id) => products.find((p) => p.id === id) || null,
    [products]
  );

  const addProduct = useCallback((productData) => {
    const fallbackImg = getProductFallbackImage(productData.name, productData.category);
    const chosenImage = productData.image?.trim() || fallbackImg;
    const newProduct = {
      id: `prod-${Date.now()}`,
      name: productData.name.trim(),
      brand: productData.brand.trim(),
      category: productData.category,
      price: Number(productData.price),
      originalPrice: Number(productData.originalPrice) || Number(productData.price),
      rating: 4.5,
      reviewCount: 0,
      stock: Number(productData.stock),
      featured: Boolean(productData.featured),
      trending: Boolean(productData.trending),
      flashDeal: Boolean(productData.flashDeal),
      badge: productData.badge?.trim() || (productData.flashDeal ? 'Flash Deal' : 'New'),
      image: chosenImage,
      images: [chosenImage],
      description: productData.description.trim(),
      specs: {
        Brand: productData.brand.trim(),
        Category: productData.category,
        Availability: Number(productData.stock) > 0 ? 'In Stock' : 'Out of Stock',
      },
      reviews: [],
    };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  }, []);

  const updateProduct = useCallback((id, updates) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextPrice = Number(updates.price ?? item.price);
        const nextOriginal = Number(updates.originalPrice ?? item.originalPrice) || nextPrice;
        const nextImage = updates.image?.trim() || item.image;
        return {
          ...item,
          ...updates,
          price: nextPrice,
          originalPrice: nextOriginal,
          stock: Number(updates.stock ?? item.stock),
          image: nextImage,
          images: item.images?.length ? [nextImage, ...item.images.slice(1)] : [nextImage],
        };
      })
    );
  }, []);

  const deleteProduct = useCallback((id) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addReview = useCallback((productId, review) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const newReview = {
          id: `rev-${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          ...review,
        };
        const updatedReviews = [newReview, ...(item.reviews || [])];
        const nextCount = (item.reviewCount || 0) + 1;
        const nextRating = Number(
          (((item.rating || 4.5) * (item.reviewCount || 0) + review.rating) / nextCount).toFixed(1)
        );
        return {
          ...item,
          reviews: updatedReviews,
          reviewCount: nextCount,
          rating: nextRating,
        };
      })
    );
  }, []);

  const placeOrder = useCallback(({ user, items, subtotal, discount, total, shippingAddress }) => {
    const newOrder = {
      id: `SWT-${Math.floor(10000 + Math.random() * 89999)}`,
      userId: user?.id || 'guest',
      customerName: user?.name || 'Guest Shopper',
      customerEmail: user?.email || 'guest@swipetrack.in',
      date: new Date().toISOString().slice(0, 10),
      status: 'Processing',
      paymentMethod: shippingAddress?.paymentMethod || 'UPI / Card',
      shippingAddress: shippingAddress?.address || shippingAddress || user?.address || 'Bengaluru, Karnataka 560038',
      items: items.map((entry) => ({
        productId: entry.id,
        name: entry.name,
        quantity: entry.quantity,
        price: entry.price,
        image: entry.image,
      })),
      subtotal,
      discount,
      total,
    };
    setOrders((prev) => [newOrder, ...prev]);
    // Decrease stock levels for ordered products
    setProducts((prev) =>
      prev.map((product) => {
        const bought = items.find((i) => i.id === product.id);
        if (!bought) return product;
        return { ...product, stock: Math.max(0, product.stock - bought.quantity) };
      })
    );
    return newOrder;
  }, []);

  const updateOrderStatus = useCallback((orderId, status) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  }, []);

  const resetCatalog = useCallback(() => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
  }, []);

  const value = useMemo(
    () => ({
      products,
      orders,
      isLoadingProducts,
      getProductById,
      addProduct,
      updateProduct,
      deleteProduct,
      addReview,
      placeOrder,
      updateOrderStatus,
      resetCatalog,
    }),
    [
      products,
      orders,
      isLoadingProducts,
      getProductById,
      addProduct,
      updateProduct,
      deleteProduct,
      addReview,
      placeOrder,
      updateOrderStatus,
      resetCatalog,
    ]
  );

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
}
