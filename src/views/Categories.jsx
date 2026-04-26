import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { categoryTree } from "../data/mock.js";
import { useCart } from "../AppProvider.jsx";
import "./Categories.css";

export default function Categories() {
  const cart = useCart();
  const cartCount = cart.items.reduce((s, i) => s + i.quantity, 0);
  const [expanded, setExpanded] = useState(categoryTree[0]?.id || null);

  const rows = useMemo(() => {
    const out = [];
    for (let i = 0; i < categoryTree.length; i += 3) {
      out.push(categoryTree.slice(i, i + 3));
    }
    return out;
  }, []);

  const expandedCategory = categoryTree.find((c) => c.id === expanded);
  const expandedRowIdx = expanded
    ? Math.floor(categoryTree.findIndex((c) => c.id === expanded) / 3)
    : -1;

  function toggle(id) {
    setExpanded((e) => (e === id ? null : id));
  }

  return (
    <div className="cat-page">
      <header className="page-head">
        <h1>Shop By Categories</h1>
        <div className="head-actions">
          <Link to="/products" className="head-icon" aria-label="Search">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
              <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
            </svg>
          </Link>
          <Link to="/cart/bag" className="head-icon" aria-label="Cart">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
              <path d="M6 7h12l-1.4 12.1a2 2 0 01-2 1.9H9.4a2 2 0 01-2-1.9L6 7z" />
              <path d="M9 7V5a3 3 0 016 0v2" />
            </svg>
            {cartCount > 0 && <span className="head-badge">{cartCount}</span>}
          </Link>
        </div>
      </header>

      <div className="grid">
        {rows.map((row, rowIdx) => (
          <React.Fragment key={rowIdx}>
            <div className="row">
              {row.map((cat) => (
                <button
                  key={cat.id}
                  className={`cat-card${expanded === cat.id ? " active" : ""}`}
                  style={{ background: cat.bg }}
                  onClick={() => toggle(cat.id)}
                >
                  <div className="cat-label">{cat.label}</div>
                  <img src={cat.image} alt={cat.label} />
                  {expanded === cat.id && <div className="cat-pointer" />}
                </button>
              ))}
            </div>

            {expandedRowIdx === rowIdx && expandedCategory && (
              <div className="l2-panel">
                <div className="l2-grid">
                  {expandedCategory.subCategories.map((sub, i) => (
                    <Link key={i + sub.label} to={`/collection/${sub.slug}`} className="l2-card">
                      <div className="l2-img"><img src={sub.image} alt={sub.label} /></div>
                      <div className="l2-label">{sub.label}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
