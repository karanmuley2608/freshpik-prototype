import React from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { useWishlist } from "../AppProvider.jsx";
import "./Wishlist.css";

export default function Wishlist() {
  const wishlist = useWishlist();
  const items = wishlist.items;

  return (
    <div className="wishlist container">
      <h1>My Wishlist</h1>
      {items.length === 0 ? (
        <div className="empty">
          <div className="emoji">♡</div>
          <h2>Your wishlist is empty</h2>
          <p>Simply tap ♡ on any product to save it for later.</p>
          <Link to="/" className="btn-primary empty-cta">Continue Shopping</Link>
        </div>
      ) : (
        <div className="grid">
          {items.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      )}
    </div>
  );
}
