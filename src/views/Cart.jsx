import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCart, useLocation } from "../AppProvider.jsx";
import "./Cart.css";

const VALID_COUPONS = { SAVE10: 0.1, FRESH20: 0.2, WELCOME50: 0.5 };

export default function Cart() {
  const cart = useCart();
  const loc = useLocation();
  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState("");
  const [couponError, setCouponError] = useState("");

  const items = cart.items;
  const inStockItems = useMemo(() => items.filter((i) => i.inStock), [items]);
  const oosItems = useMemo(() => items.filter((i) => !i.inStock), [items]);

  const totalMRP = useMemo(
    () => inStockItems.reduce((s, i) => s + i.mrp * i.quantity, 0),
    [inStockItems]
  );
  const subtotal = useMemo(
    () => inStockItems.reduce((s, i) => s + i.price * i.quantity, 0),
    [inStockItems]
  );
  const discount = totalMRP - subtotal;
  const couponDiscount = useMemo(() => {
    const rate = VALID_COUPONS[couponApplied] || 0;
    return Math.round(subtotal * rate);
  }, [couponApplied, subtotal]);
  const total = Math.max(0, subtotal - couponDiscount);

  function applyCoupon() {
    const code = (coupon || "").trim().toUpperCase();
    if (!code) return;
    if (VALID_COUPONS[code]) {
      setCouponApplied(code);
      setCouponError("");
      setCoupon("");
    } else {
      setCouponError(`"${code}" is not a valid coupon code.`);
      setCouponApplied("");
    }
  }

  function checkout() {
    alert("Address selection / checkout flow not implemented in prototype.");
  }

  return (
    <div className="cart container">
      <h1>Review Cart</h1>

      {items.length === 0 ? (
        <div className="empty">
          <div className="emoji">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Add some fresh picks to get started.</p>
          <Link to="/" className="btn-primary empty-cta">Continue Shopping</Link>
        </div>
      ) : (
        <div className="layout">
          <div className="left">
            {oosItems.length > 0 && (
              <div className="oos-warning">
                <strong>{oosItems.length}</strong> item{oosItems.length === 1 ? "" : "s"} out of stock. Not included in your bill.
                <button className="view-link">View</button>
              </div>
            )}

            <div className="addr">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary-shade)" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
              </svg>
              <div>
                <div>Deliver to <b>{loc.pincode} – {loc.area}</b></div>
                <div className="eta">Expected delivery in <b>60 mins</b></div>
              </div>
              <button className="change">Change</button>
            </div>

            <div className="items">
              {items.map((item) => (
                <div key={item.slug} className={`item${item.inStock ? "" : " oos"}`}>
                  <Link to={`/product/${item.slug}`} className="item-img">
                    <img src={item.image} alt={item.name} />
                  </Link>
                  <div className="item-body">
                    <div className="item-top">
                      <Link to={`/product/${item.slug}`} className="item-name">{item.name}</Link>
                      <button className="trash" onClick={() => cart.removeItem(item.slug)} aria-label="Remove">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                        </svg>
                      </button>
                    </div>
                    <div className="item-meta">{item.brand} · {item.qty}</div>
                    {!item.inStock && <div className="oos-tag">Out of stock</div>}
                    <div className="item-bottom">
                      <div className="prices">
                        <span className="price-now">₹{item.price}</span>
                        {item.mrp > item.price && <span className="price-strike">₹{item.mrp}</span>}
                        {item.discount > 0 && <span className="discount-pct">{item.discount}% OFF</span>}
                      </div>
                      {item.inStock && (
                        <div className="stepper">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => cart.setQty(item.slug, item.quantity - 1)}
                          >−</button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => cart.setQty(item.slug, item.quantity + 1)}
                          >+</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="coupon">
              <div className="coupon-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 12V8a2 2 0 00-2-2H6a2 2 0 00-2 2v4a2 2 0 010 4v4a2 2 0 002 2h12a2 2 0 002-2v-4a2 2 0 010-4z" />
                  <path d="M9 9h.01M15 15h.01M9 15l6-6" />
                </svg>
              </div>
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && applyCoupon()}
                type="text"
                placeholder="Try SAVE10, FRESH20 or WELCOME50"
                maxLength={20}
              />
              <button className="apply-btn" disabled={!coupon} onClick={applyCoupon}>Apply</button>
            </div>
            {couponError ? (
              <div className="coupon-error">{couponError}</div>
            ) : couponApplied ? (
              <div className="coupon-success">✓ {couponApplied} applied — you save ₹{couponDiscount}</div>
            ) : null}
          </div>

          <aside className="bill-panel">
            <h3>Bill Details</h3>
            <div className="bill-row"><span>Total MRP <span className="muted">(Inclusive of all taxes)</span></span><span>₹{totalMRP}</span></div>
            <div className="bill-row"><span>Item Discount</span><span className="discount">− ₹{discount}</span></div>
            <div className="bill-row"><span>Subtotal</span><span>₹{subtotal}</span></div>
            <div className="bill-row"><span>Delivery</span><span className="free">FREE</span></div>
            {couponApplied && (
              <div className="bill-row"><span>Coupon ({couponApplied})</span><span className="discount">− ₹{couponDiscount}</span></div>
            )}
            <div className="divider" />
            <div className="bill-row total"><span>Total</span><span>₹{total}</span></div>
            <button className="btn-primary checkout" onClick={checkout}>Add Address To Continue</button>
            <p className="terms">Safe & Secure Payments · OTP-based delivery</p>
          </aside>
        </div>
      )}
    </div>
  );
}
