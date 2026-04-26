import React from "react";
import { Link } from "react-router-dom";
import { useCart, useWishlist } from "../AppProvider.jsx";
import "./FigmaProductCard.css";

export default function FigmaProductCard({ product }) {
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
    <div className="fpc-card">
      <button className={`fpc-wish${wished ? " active" : ""}`} onClick={onWish} aria-label="Wishlist">
        <svg width="14" height="14" viewBox="0 0 24 24" fill={wished ? "#F11A00" : "none"} stroke="currentColor" strokeWidth="2">
          <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" />
        </svg>
      </button>
      {product.discount > 0 && <span className="fpc-discount">{product.discount}% OFF</span>}
      <Link to={`/product/${product.slug}`} className="fpc-image">
        <img src={product.image} alt={product.name} loading="lazy" />
      </Link>
      <div className="fpc-details">
        <Link to={`/product/${product.slug}`} className="fpc-name">{product.name}</Link>
        <div className="fpc-qty">{product.qty}</div>
        <div className="fpc-prices">
          <span className="fpc-price">₹{product.price}</span>
          {product.mrp > product.price && <span className="fpc-mrp">₹{product.mrp}</span>}
        </div>
        {product.inStock ? (
          <button className="fpc-add-btn add-btn" onClick={onAdd}>+ Add</button>
        ) : (
          <button className="fpc-notify-btn">Notify Me</button>
        )}
      </div>
    </div>
  );
}
