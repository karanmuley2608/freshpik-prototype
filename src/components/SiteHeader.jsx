import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { mainNav } from "../data/mock.js";
import { useCart, useLocation, useUser, useWishlist } from "../AppProvider.jsx";
import "./SiteHeader.css";

const LOGO_SRC =
  "https://cdn.jiocommerce.io/v2/yellow-queen-0c3fa9/sngprd/wrkr/company/12/applications/64acfb748dfd1e418c698891/application/pictures/free-logo/original/P5fwGWvnK-zIou_VYSb-freshpikjiodrive1.svg";

const MEGA_MENU = {
  "kitchen-pantry": [
    { title: "Baking Needs", items: ["Baking Needs"] },
    { title: "Canned Food", items: ["Canned Fruits", "Canned Vegetables"] },
    { title: "Dressing And Mayonnaise", items: ["Dressing & Mayonnaise"] },
    { title: "Gravy Mixes & Cooking Pastes", items: ["Gravy Mixes & Cooking Pastes"] },
    { title: "Heat & Eat", items: ["Popcorn & Others"] },
    { title: "Instant & Dessert Mixes", items: ["Dessert Mixes", "Instant Mixes"] },
    { title: "Mustard & Vinegar", items: ["Mustard & Vinegar"] },
    { title: "Noodles & Vermicelli", items: ["Instant Noodles"] },
    { title: "Pickles", items: ["Pickles"] },
    { title: "Ready To Fry", items: ["Papad, Fryums & Applams"] },
    { title: "Sauces & Ketchups", items: ["Sauces & Ketchups"] },
    { title: "Soups", items: ["Instant Soups"] },
  ],
  "bakery-and-dairy": [
    { title: "Cheese", items: ["Artisanal Cheese", "Imported Cheese", "Paneer"] },
    { title: "Milk", items: ["Soya Milk", "Almond Milk", "Flavoured Milk", "Tetra Pack Milk"] },
    { title: "Bakery", items: ["Breads", "Cakes", "Pastries"] },
  ],
  staples: [
    { title: "Cooking Oil", items: ["Olive Oil", "Ghee"] },
    { title: "Rice & Grains", items: ["Basmati Rice", "Rice Products"] },
    { title: "Pulses", items: ["Masoor Dal", "Chana Dal"] },
    { title: "Sweeteners & Salts", items: ["Sugar", "Salts"] },
  ],
  beverages: [
    { title: "Juices", items: ["Cold Pressed Juice", "Fruit Based Drinks"] },
    { title: "Coffee & Tea", items: ["Instant Coffee", "Brown Health Drinks"] },
    { title: "Soft Drinks", items: ["Aerated Drinks", "Flavoured Drink"] },
  ],
  "home-and-personal-care": [
    { title: "Hair Care", items: ["Shampoo", "Conditioner", "Serum"] },
    { title: "Skin Care", items: ["Face Wash", "Soaps"] },
    { title: "Laundry", items: ["Washing Powder", "Fabric Pre & Post Wash"] },
    { title: "Oral Care", items: ["Tooth Powders"] },
  ],
  indulgence: [
    { title: "Chocolates", items: ["Chocolates", "Chocolate Spreads"] },
    { title: "Snacks", items: ["Cookies", "Cream Biscuits", "Cakes"] },
    { title: "Sweet & Savoury", items: ["Candies", "Jam"] },
  ],
};

const SUGGESTED_PINCODES = [
  { code: "400050", area: "Bandra West, Mumbai" },
  { code: "400051", area: "Bandra East, Mumbai" },
  { code: "400003", area: "Dhobi Talao, Mumbai" },
  { code: "400070", area: "Kurla, Mumbai" },
  { code: "400099", area: "Andheri East, Mumbai" },
];

const MOBILE_BREAKPOINT = 900;

export default function SiteHeader() {
  const navigate = useNavigate();
  const cart = useCart();
  const wishlist = useWishlist();
  const userCtx = useUser();
  const user = userCtx.state;
  const loc = useLocation();

  const [query, setQuery] = useState("");
  const [hovered, setHovered] = useState(null);
  const [locOpen, setLocOpen] = useState(false);
  const [acctOpen, setAcctOpen] = useState(false);
  const [pincodeInput, setPincodeInput] = useState("");
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= MOBILE_BREAKPOINT : false
  );
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT);
    const onScroll = () => setScrolled(window.scrollY > 100);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const cartCount = useMemo(
    () => cart.items.reduce((s, i) => s + i.quantity, 0),
    [cart.items]
  );
  const wishlistCount = wishlist.items.length;

  function onSearch(e) {
    e?.preventDefault();
    navigate(`/products?q=${encodeURIComponent(query)}`);
  }
  function applyPincode(code, area) {
    if (!code || code.length !== 6) return;
    loc.setLocation(code, area);
    setPincodeInput("");
    setLocOpen(false);
  }
  function signOut() {
    setAcctOpen(false);
    userCtx.logout();
    navigate("/");
  }

  return (
    <>
      {isMobile ? (
        <header className={`mobile-header${scrolled ? " shrunk" : ""}`}>
          <Link to="/" className="mh-logo-block" aria-label="Freshpik home">
            <img className="mh-logo" src={LOGO_SRC} alt="Freshpik" />
          </Link>
          <div className="mh-row">
            <button className="mh-loc" aria-label="Change delivery location" onClick={() => setLocOpen(true)}>
              <span className="mh-pin">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </span>
              <span className="mh-pincode">{loc.pincode}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div className="mh-actions">
              <Link to="/products" className="mh-icon" aria-label="Search">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
                </svg>
              </Link>
              <Link to="/wishlist" className="mh-icon" aria-label="Wishlist">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" />
                </svg>
                {wishlistCount > 0 && <span className="mh-badge">{wishlistCount}</span>}
              </Link>
              <Link to="/cart/bag" className="mh-icon" aria-label="Cart">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
                  <path d="M6 7h12l-1.4 12.1a2 2 0 01-2 1.9H9.4a2 2 0 01-2-1.9L6 7z" />
                  <path d="M9 7V5a3 3 0 016 0v2" />
                </svg>
                {cartCount > 0 && <span className="mh-badge">{cartCount}</span>}
              </Link>
            </div>
          </div>
        </header>
      ) : (
        <header className="site-header">
          <div className="container row top">
            <Link to="/" className="logo" aria-label="Freshpik — home">
              <img src={LOGO_SRC} alt="Freshpik" />
            </Link>

            <button className="loc" onClick={() => setLocOpen(true)} aria-label="Change delivery location">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--brand-orange)" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="loc-pin">{loc.pincode}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            <form className="search" onSubmit={onSearch}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2">
                <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSearch(e)}
                type="search"
                placeholder="Search for bread, juice, vegetables, etc"
                aria-label="Search products"
              />
            </form>

            <div className="actions">
              {user.loggedIn ? (
                <div className="account-wrap" onMouseLeave={() => setAcctOpen(false)}>
                  <button
                    className="action account-btn"
                    aria-label="Account menu"
                    onClick={() => setAcctOpen((o) => !o)}
                    onMouseEnter={() => setAcctOpen(true)}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
                    </svg>
                    <span className="action-label">Hello, {user.name || "Karan"}</span>
                    <svg
                      width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                      style={{ transform: acctOpen ? "rotate(180deg)" : "" }}
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                  {acctOpen && (
                    <div className="acct-dropdown">
                      <Link to="/profile/details" className="acct-item" onClick={() => setAcctOpen(false)}>
                        <span>👤</span> My Profile
                      </Link>
                      <Link to="/profile/orders" className="acct-item" onClick={() => setAcctOpen(false)}>
                        <span>📦</span> My Orders
                      </Link>
                      <Link to="/profile/addresses" className="acct-item" onClick={() => setAcctOpen(false)}>
                        <span>📍</span> Addresses
                      </Link>
                      <Link to="/profile/help" className="acct-item" onClick={() => setAcctOpen(false)}>
                        <span>❓</span> Help & FAQs
                      </Link>
                      <div className="acct-divider" />
                      <button className="acct-item signout" onClick={signOut}>
                        <span>⏻</span> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="action" aria-label="Sign in">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
                  </svg>
                  <span className="action-label">Sign In</span>
                </Link>
              )}
              <Link to="/wishlist" className="action icon-only" aria-label="Wishlist">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" />
                </svg>
                {wishlistCount > 0 && <span className="badge">{wishlistCount}</span>}
              </Link>
              <Link to="/cart/bag" className="action icon-only" aria-label="Cart">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 7h12l-1.4 12.1a2 2 0 01-2 1.9H9.4a2 2 0 01-2-1.9L6 7z" /><path d="M9 7V5a3 3 0 016 0v2" />
                </svg>
                {cartCount > 0 && <span className="badge">{cartCount}</span>}
              </Link>
            </div>
          </div>

          <nav className="catnav">
            <div className="container catnav-inner">
              {mainNav.map((c) => (
                <div
                  key={c.slug}
                  className="catnav-item"
                  onMouseEnter={() => setHovered(c.slug)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <Link to={`/collection/${c.slug}`} className={`catlink${hovered === c.slug ? " active" : ""}`}>
                    {c.label}
                  </Link>
                  {hovered === c.slug && MEGA_MENU[c.slug] && (
                    <div className="mega" onMouseLeave={() => setHovered(null)}>
                      <div className="container mega-grid">
                        {MEGA_MENU[c.slug].map((col) => (
                          <div key={col.title}>
                            <Link to={`/collection/${c.slug}`} className="mega-title">{col.title}</Link>
                            {col.items.map((i) => (
                              <Link
                                key={i}
                                to={`/products?q=${encodeURIComponent(i)}`}
                                className="mega-link"
                              >
                                {i}
                              </Link>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </nav>
        </header>
      )}

      {locOpen && (
        <div className="loc-backdrop" onClick={(e) => e.target === e.currentTarget && setLocOpen(false)}>
          <div className="loc-sheet" role="dialog" aria-label="Change location">
            <div className="loc-sheet-head">
              <h3>Change delivery location</h3>
              <button className="loc-close" onClick={() => setLocOpen(false)} aria-label="Close">✕</button>
            </div>
            <form
              className="loc-form"
              onSubmit={(e) => {
                e.preventDefault();
                applyPincode(pincodeInput);
              }}
            >
              <label>
                <span className="loc-label">Enter your pincode</span>
                <div className="loc-input-wrap">
                  <input
                    value={pincodeInput}
                    onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ""))}
                    type="tel"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="6-digit pincode"
                  />
                  <button type="submit" className="loc-apply" disabled={pincodeInput.length !== 6}>Apply</button>
                </div>
              </label>
            </form>
            <div className="loc-suggested">
              <div className="loc-suggested-label">Popular pincodes</div>
              {SUGGESTED_PINCODES.map((p) => (
                <button
                  key={p.code}
                  className="loc-suggest-btn"
                  onClick={() => applyPincode(p.code, p.area)}
                >
                  <span className="loc-suggest-code">{p.code}</span>
                  <span className="loc-suggest-area">{p.area}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
