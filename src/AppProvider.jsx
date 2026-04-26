import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// === storage helpers (safe across private browsing / quota limits) ===
const STORAGE_CART = "freshpik:cart";
const STORAGE_WISH = "freshpik:wishlist";
const STORAGE_USER = "freshpik:user";

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

// === Contexts ===
const CartCtx = createContext(null);
const WishlistCtx = createContext(null);
const UserCtx = createContext(null);
const LocationCtx = createContext(null);

export function useCart() { return useContext(CartCtx); }
export function useWishlist() { return useContext(WishlistCtx); }
export function useUser() { return useContext(UserCtx); }
export function useLocation() { return useContext(LocationCtx); }

export default function AppProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => safeRead(STORAGE_CART, []));
  const [wishlistItems, setWishlistItems] = useState(() => safeRead(STORAGE_WISH, []));
  const [user, setUser] = useState(() =>
    safeRead(STORAGE_USER, { loggedIn: false, name: "", phone: "" })
  );
  const [location, setLocationState] = useState({ pincode: "400050", area: "Bandra West" });

  useEffect(() => safeWrite(STORAGE_CART, cartItems), [cartItems]);
  useEffect(() => safeWrite(STORAGE_WISH, wishlistItems), [wishlistItems]);
  useEffect(() => safeWrite(STORAGE_USER, user), [user]);

  // Cart actions
  const addItem = useCallback((product) => {
    if (!product?.inStock) return;
    setCartItems((items) => {
      const idx = items.findIndex((i) => i.slug === product.slug);
      if (idx >= 0) {
        const copy = items.slice();
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
        return copy;
      }
      return [...items, { ...product, quantity: 1 }];
    });
  }, []);
  const removeItem = useCallback((slug) => {
    setCartItems((items) => items.filter((i) => i.slug !== slug));
  }, []);
  const setQty = useCallback((slug, q) => {
    setCartItems((items) => {
      if (q <= 0) return items.filter((i) => i.slug !== slug);
      return items.map((i) => (i.slug === slug ? { ...i, quantity: q } : i));
    });
  }, []);
  const clearCart = useCallback(() => setCartItems([]), []);

  // Wishlist actions
  const toggleWishlist = useCallback((product) => {
    setWishlistItems((items) => {
      const idx = items.findIndex((i) => i.slug === product.slug);
      if (idx >= 0) return items.filter((_, i) => i !== idx);
      return [...items, product];
    });
  }, []);
  const isWishlisted = useCallback(
    (slug) => wishlistItems.some((i) => i.slug === slug),
    [wishlistItems]
  );

  // User actions
  const login = useCallback((payload) => {
    const next = { loggedIn: true, ...payload };
    setUser(next);
    // Synchronous write so router auth guard sees current state immediately
    safeWrite(STORAGE_USER, next);
  }, []);
  const logout = useCallback(() => {
    const next = { loggedIn: false, name: "", phone: "" };
    setUser(next);
    safeWrite(STORAGE_USER, next);
  }, []);

  // Location action
  const setLocation = useCallback((pincode, area) => {
    setLocationState((prev) => ({ pincode, area: area || prev.area }));
  }, []);

  const cart = useMemo(
    () => ({ items: cartItems, addItem, removeItem, setQty, clearCart }),
    [cartItems, addItem, removeItem, setQty, clearCart]
  );
  const wishlist = useMemo(
    () => ({ items: wishlistItems, toggle: toggleWishlist, isWishlisted }),
    [wishlistItems, toggleWishlist, isWishlisted]
  );
  const userValue = useMemo(() => ({ state: user, login, logout }), [user, login, logout]);
  const locationValue = useMemo(
    () => ({ ...location, setLocation }),
    [location, setLocation]
  );

  return (
    <UserCtx.Provider value={userValue}>
      <CartCtx.Provider value={cart}>
        <WishlistCtx.Provider value={wishlist}>
          <LocationCtx.Provider value={locationValue}>
            {children}
          </LocationCtx.Provider>
        </WishlistCtx.Provider>
      </CartCtx.Provider>
    </UserCtx.Provider>
  );
}
