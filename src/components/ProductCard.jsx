import React from "react";
import { Link } from "react-router-dom";
import { useCart, useWishlist } from "../AppProvider.jsx";
import "./ProductCard.css";

export default function ProductCard({ product }) {
  const cart = useCart();
  const wishlist = useWishlist();
  const wished = wishlist.isWishlisted(product.slug);

  function onAdd(e) {
    e.preventDefault();
    if (!product.inStock) return;
    cart.addItem(product);
  }
  function onWish(e) {
    e.preventDefault();
    wishlist.toggle(product);
  }

  return (
    <div className="pc-card">
      <button
        className={`pc-wish${wished ? " active" : ""}`}
        onClick={onWish}
        aria-label="Add to wishlist"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill={wished ? "var(--color-error)" : "none"} stroke="currentColor" strokeWidth="2">
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" />
        </svg>
      </button>
      {product.promotion ? (
        <span className="pc-promo">Promotion</span>
      ) : product.discount > 0 ? (
        <span className="pc-discount">{product.discount}% OFF</span>
      ) : null}
      <Link to={`/product/${product.slug}`} className="pc-image">
        <img src={product.image} alt={product.name} loading="lazy" />
        {!product.inStock && <div className="pc-oos">Out of stock</div>}
      </Link>
      <div className="pc-body">
        <Link to={`/product/${product.slug}`} className="pc-name">
          {product.name} {product.qty}
        </Link>
        <div className="pc-prices">
          <span className="price-now">₹ {product.price}</span>
          {product.mrp > product.price && <span className="price-strike">₹{product.mrp}</span>}
        </div>
        <div className="pc-cta">
          {product.inStock ? (
            <button className="btn-add" onClick={onAdd}>+ Add</button>
          ) : (
            <button className="btn-notify">Notify Me</button>
          )}
        </div>
      </div>
    </div>
  );
}
