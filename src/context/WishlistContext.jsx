import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { readFromStorage, writeToStorage } from '../utils/formatters';

const WISHLIST_STORAGE_KEY = 'swipetrack_wishlist_v1';

export const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlistIds, setWishlistIds] = useState(() =>
    readFromStorage(WISHLIST_STORAGE_KEY, [])
  );

  useEffect(() => {
    writeToStorage(WISHLIST_STORAGE_KEY, wishlistIds);
  }, [wishlistIds]);

  const isInWishlist = useCallback(
    (productId) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback((productId) => {
    let added = false;
    setWishlistIds((prev) => {
      if (prev.includes(productId)) {
        added = false;
        return prev.filter((id) => id !== productId);
      }
      added = true;
      return [productId, ...prev];
    });
    return added;
  }, []);

  const removeFromWishlist = useCallback((productId) => {
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
  }, []);

  const clearWishlist = useCallback(() => {
    setWishlistIds([]);
  }, []);

  const value = useMemo(
    () => ({
      wishlistIds,
      wishlistCount: wishlistIds.length,
      isInWishlist,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
    }),
    [wishlistIds, isInWishlist, toggleWishlist, removeFromWishlist, clearWishlist]
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}
