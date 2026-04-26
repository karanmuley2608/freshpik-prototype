import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { useCart, useWishlist } from "../AppProvider.jsx";
import "./MobilePLPCard.css";

export default function MobilePLPCard({ product }) {
  const cart = useCart();
  const wishlist = useWishlist();
  const wished = wishlist.isWishlisted(product.slug);
  const inCart = useMemo(() => {
    const i = cart.items.find((x) => x.slug === product.slug);
    return i ? i.quantity : 0;
  }, [cart.items, product.slug]);

  function onAdd(e) {
    e.preventDefault();
    if (!product.inStock) return;
    cart.addItem(product);
  }
  function inc() { if (!product.inStock) return; cart.setQty(product.slug, inCart + 1); }
  function dec() { cart.setQty(product.slug, inCart - 1); }
  function onWish(e) {
    e.preventDefault();
    wishlist.toggle(product);
  }

  return (
    <div className={`mplp-card${product.inStock ? "" : " oos"}`}>
      <button className={`mplp-wish${wished ? " active" : ""}`} onClick={onWish} aria-label="Add to wishlist">
        <svg width="20" height="20" viewBox="0 0 24 24" fill={wished ? "#F11A00" : "none"} stroke="currentColor" strokeWidth="2">
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" />
        </svg>
      </button>
      <Link to={`/product/${product.slug}`} className="mplp-image">
        {product.discount > 0 && product.inStock && (
          <span className="mplp-discount">{product.discount}% OFF</span>
        )}
        <img src={product.image} alt={product.name} loading="lazy" />
        {!product.inStock && (
          <div className="mplp-oos"><span>Out of stock</span></div>
        )}
      </Link>
      <div className="mplp-body">
        <Link to={`/product/${product.slug}`} className="mplp-name">{product.name}</Link>
        <div className="mplp-bottom">
          <div className="mplp-pricing">
            <div className="mplp-qty">Qty: {product.qty}</div>
            <div className="mplp-price-row">
              <span className="mplp-price">₹ {product.price}</span>
              {product.mrp > product.price && <span className="mplp-mrp">₹{product.mrp}</span>}
              {product.discount > 0 && <span className="mplp-off">{product.discount}% OFF</span>}
            </div>
          </div>
          <div className="mplp-cta">
            {inCart > 0 ? (
              <div className="mplp-counter">
                <button onClick={dec} aria-label="Decrease">−</button>
                <span>{inCart}</span>
                <button onClick={inc} aria-label="Increase">+</button>
              </div>
            ) : product.inStock ? (
              <button className="mplp-add-btn add-btn" onClick={onAdd}>+ Add</button>
            ) : (
              <button className="mplp-notify-btn">Notify Me</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
