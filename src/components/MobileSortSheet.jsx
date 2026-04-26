import React, { useEffect } from "react";
import "./MobileSortSheet.css";

const OPTIONS = [
  { value: "latest", label: "Latest Products" },
  { value: "popular", label: "Popularity" },
  { value: "price-asc", label: "Price Low to High" },
  { value: "price-desc", label: "Price High to Low" },
  { value: "discount-asc", label: "Discount Low to High" },
  { value: "discount", label: "Discount High to Low" },
];

export default function MobileSortSheet({ show, value = "popular", onChange, onClose }) {
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = show ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [show]);

  if (!show) return null;

  function select(v) {
    onChange?.(v);
    onClose?.();
  }

  return (
    <div className="mss-sheet" role="dialog" aria-label="Sort options">
      <header className="mss-head">
        <button className="mss-back" onClick={onClose} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <h1>Sort By</h1>
      </header>
      <ul className="mss-options">
        {OPTIONS.map((o) => (
          <li
            key={o.value}
            className={`mss-opt${o.value === value ? " active" : ""}`}
            onClick={() => select(o.value)}
          >
            {o.value === value && (
              <span className="mss-leaf" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#7FBB42" stroke="#7FBB42">
                  <path d="M5 19c0-7 5-12 14-12-2 7-7 12-14 12z" />
                </svg>
              </span>
            )}
            <span className="mss-label">{o.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
