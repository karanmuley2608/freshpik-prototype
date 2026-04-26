import React, { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { collectionTitles, getProduct, products } from "../data/mock.js";
import ProductCard from "../components/ProductCard.jsx";
import { useCart, useLocation, useWishlist } from "../AppProvider.jsx";
import "./PDP.css";

export default function PDP() {
  const { slug } = useParams();
  const cart = useCart();
  const wishlist = useWishlist();
  const loc = useLocation();

  const product = useMemo(() => getProduct(slug), [slug]);
  const productImages = product?.images?.length ? product.images : product ? [product.image] : [];
  const [activeImage, setActiveImage] = useState(0);
  const [showFull, setShowFull] = useState(false);

  useEffect(() => {
    setActiveImage(0);
    setShowFull(false);
  }, [slug]);

  if (!product) {
    return (
      <div className="missing container">
        <h2>Product not found</h2>
        <Link to="/" className="btn-primary">Back home</Link>
      </div>
    );
  }

  const wished = wishlist.isWishlisted(product.slug);
  const inCartQty = cart.items.find((i) => i.slug === product.slug)?.quantity || 0;
  const fullDesc = product.description || "";
  const description = showFull || fullDesc.length <= 220
    ? fullDesc
    : fullDesc.slice(0, 220) + "…";
  const suggestions = products
    .filter((p) => p.slug !== product.slug && p.category === product.category)
    .slice(0, 4);

  function addToCart() {
    if (!product.inStock) return;
    cart.addItem(product);
  }
  function toggleWish() { wishlist.toggle(product); }

  return (
    <div className="pdp container">
      <nav className="crumbs">
        <Link to="/">Home</Link>
        <span>›</span>
        <Link to={`/collection/${product.category}`}>{collectionTitles[product.category] || product.category}</Link>
        <span>›</span>
        <span className="current">{product.name}</span>
      </nav>

      <div className="layout">
        <div className="gallery">
          <div className="thumbs">
            {productImages.map((img, i) => (
              <button
                key={i}
                className={`thumb${activeImage === i ? " active" : ""}`}
                onClick={() => setActiveImage(i)}
              >
                <img src={img} alt={`${product.name} ${i + 1}`} />
              </button>
            ))}
          </div>
          <div className="main-image">
            <img src={productImages[activeImage]} alt={product.name} />
            <button className={`wish${wished ? " active" : ""}`} onClick={toggleWish} aria-label="Wishlist">
              <svg width="22" height="22" viewBox="0 0 24 24" fill={wished ? "var(--color-accent-red)" : "none"} stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="info">
          <Link to={`/products?brand=${encodeURIComponent(product.brand)}`} className="brand-tag">{product.brand}</Link>
          <h1>{product.name}</h1>
          <div className="netqty">Net Weight: {product.qty}</div>
          <div className="prices">
            <span className="big-price">₹{product.price}</span>
            {product.mrp > product.price && <span className="mrp">MRP ₹{product.mrp}</span>}
            {product.discount > 0 && <span className="off">{product.discount}% OFF</span>}
          </div>
          <div className="incl">(Inclusive of all taxes)</div>

          <div className="deliver">
            <div className="dc-row">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary-shade)" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
              </svg>
              <div>
                <div>Delivery to <b>{loc.pincode}</b></div>
                <div className="eta">Expected delivery in <b>60 mins</b></div>
              </div>
              <button className="change-btn">Change</button>
            </div>
          </div>

          <div className="cta-row">
            {inCartQty === 0 ? (
              <div>
                {product.inStock ? (
                  <button className="btn-primary big" onClick={addToCart}>+ Add to Cart</button>
                ) : (
                  <button className="btn-secondary big">Notify Me</button>
                )}
              </div>
            ) : (
              <div className="stepper-big">
                <button type="button" aria-label="Decrease quantity" onClick={() => cart.setQty(product.slug, inCartQty - 1)}>−</button>
                <span aria-live="polite">{inCartQty} in cart</span>
                <button type="button" aria-label="Increase quantity" onClick={() => cart.setQty(product.slug, inCartQty + 1)}>+</button>
              </div>
            )}
            {cart.items.length > 0 && (
              <Link to="/cart/bag" className="btn-secondary big">View Cart</Link>
            )}
          </div>

          <section className="block">
            <h2>About this Product</h2>
            <p>
              {description}
              {!showFull && fullDesc.length > 220 && (
                <button className="more" onClick={() => setShowFull(true)}> Show More</button>
              )}
              {showFull && (
                <button className="more" onClick={() => setShowFull(false)}> Show Less</button>
              )}
            </p>
          </section>

          {product.features?.length > 0 && (
            <section className="block">
              <h2>Key Features</h2>
              <ul className="features">
                {product.features.map((f) => (
                  <li key={f}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary-shade)" strokeWidth="3">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="block">
            <h2>Additional Info</h2>
            <table className="info-table">
              <tbody>
                <tr><td>Brand</td><td>{product.brand}</td></tr>
                {product.foodType !== "non-applicable" && (
                  <tr>
                    <td>Food Type</td>
                    <td>
                      <span className="veg-mark"><span className="dot" /></span>
                      <span style={{ marginLeft: 6 }}>{product.foodType === "veg" ? "Vegetarian" : "Non-Vegetarian"}</span>
                    </td>
                  </tr>
                )}
                <tr><td>Marketed By</td><td>{product.marketedBy}</td></tr>
                <tr><td>Country of Origin</td><td>{product.origin}</td></tr>
                <tr><td>Shelf Life</td><td>{product.shelfLife}</td></tr>
              </tbody>
            </table>
          </section>
        </div>
      </div>

      <div className="mobile-cta-bar">
        <div className="mcta-price">
          <div className="mcta-now">₹{product.price}</div>
          {product.mrp > product.price && <div className="mcta-mrp">₹{product.mrp}</div>}
        </div>
        {inCartQty === 0 ? (
          product.inStock ? (
            <button className="btn-primary mcta-btn" onClick={addToCart}>+ Add to Cart</button>
          ) : (
            <button className="btn-secondary mcta-btn">Notify Me</button>
          )
        ) : (
          <div className="mcta-stepper">
            <button type="button" aria-label="Decrease quantity" onClick={() => cart.setQty(product.slug, inCartQty - 1)}>−</button>
            <span>{inCartQty}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => cart.setQty(product.slug, inCartQty + 1)}>+</button>
          </div>
        )}
      </div>

      {suggestions.length > 0 && (
        <section className="more-section">
          <h2 className="section-title">You Might Also Like</h2>
          <div className="more-grid">
            {suggestions.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
