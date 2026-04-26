import React, { useEffect, useMemo, useState } from "react";
import "./MobileFilterSheet.css";

const DIMENSIONS = [
  { id: "category", label: "Category" },
  { id: "brand", label: "Brand" },
  { id: "price", label: "Price" },
  { id: "discount", label: "Discount" },
  { id: "preference", label: "Preference" },
  { id: "concern", label: "Concern" },
  { id: "skin", label: "Skin Type" },
  { id: "formulation", label: "Formulation" },
  { id: "gender", label: "Gender" },
  { id: "ingredient", label: "Ingredient" },
];

export default function MobileFilterSheet({
  show,
  filters,
  setFilters,
  brands = [],
  categoryGroups = [],
  onApply,
  onClose,
}) {
  const [activeDim, setActiveDim] = useState("category");
  const [openGrp, setOpenGrp] = useState(categoryGroups[0]?.title || "");

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = show ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [show]);

  useEffect(() => {
    if (show && !openGrp && categoryGroups.length) {
      setOpenGrp(categoryGroups[0].title);
    }
  }, [show, openGrp, categoryGroups]);

  const counts = useMemo(
    () => ({
      category: filters.categories?.length || 0,
      brand: filters.brands?.length || 0,
      price: filters.priceMax < 5000 ? 1 : 0,
      discount: filters.minDiscount > 0 ? 1 : 0,
    }),
    [filters]
  );
  const totalApplied = Object.values(counts).reduce((s, n) => s + n, 0);

  function update(field, val) {
    setFilters((f) => ({ ...f, [field]: val }));
  }
  function toggleArrField(field, value) {
    setFilters((f) => {
      const arr = f[field] || [];
      return arr.includes(value)
        ? { ...f, [field]: arr.filter((x) => x !== value) }
        : { ...f, [field]: [...arr, value] };
    });
  }
  function clearAll() {
    setFilters((f) => ({
      ...f,
      categories: [],
      brands: [],
      sizes: [],
      departments: [],
      priceMin: 0,
      priceMax: 5000,
      minDiscount: 0,
    }));
  }
  function apply() {
    onApply?.();
    onClose?.();
  }

  if (!show) return null;

  return (
    <div className="mfs-sheet" role="dialog" aria-label="Filters">
      <header className="mfs-head">
        <button className="mfs-back" onClick={onClose} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <h1>Filter</h1>
      </header>

      <div className="mfs-body">
        <ul className="mfs-dims">
          {DIMENSIONS.map((d) => (
            <li
              key={d.id}
              className={`mfs-dim${activeDim === d.id ? " active" : ""}`}
              onClick={() => setActiveDim(d.id)}
            >
              {activeDim === d.id && (
                <span className="mfs-leaf">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="#7FBB42" stroke="#7FBB42">
                    <path d="M5 19c0-7 5-12 14-12-2 7-7 12-14 12z" />
                  </svg>
                </span>
              )}
              <span className="mfs-dim-label">{d.label}</span>
              {counts[d.id] > 0 && <span className="mfs-dim-count">{counts[d.id]}</span>}
            </li>
          ))}
        </ul>

        <div className="mfs-options">
          {activeDim === "category" &&
            categoryGroups.map((grp) => (
              <div key={grp.title} className="mfs-grp">
                <button
                  className="mfs-grp-head"
                  onClick={() => setOpenGrp(openGrp === grp.title ? "" : grp.title)}
                >
                  <span>{grp.title}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
                    <path d={openGrp === grp.title ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
                  </svg>
                </button>
                {openGrp === grp.title && (
                  <div className="mfs-grp-items">
                    {grp.items.map((opt) => (
                      <label key={opt.slug} className="mfs-check">
                        <input
                          type="checkbox"
                          checked={(filters.categories || []).includes(opt.slug)}
                          onChange={() => toggleArrField("categories", opt.slug)}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}

          {activeDim === "brand" &&
            brands.map((b) => (
              <label key={b} className="mfs-check std">
                <input
                  type="checkbox"
                  checked={(filters.brands || []).includes(b)}
                  onChange={() => toggleArrField("brands", b)}
                />
                <span>{b}</span>
              </label>
            ))}

          {activeDim === "price" && (
            <div className="mfs-range-block">
              <div className="mfs-range-row">₹{filters.priceMin} – ₹{filters.priceMax}</div>
              <input
                type="range"
                min={0}
                max={5000}
                step={50}
                value={filters.priceMax}
                onChange={(e) => update("priceMax", Number(e.target.value))}
              />
            </div>
          )}

          {activeDim === "discount" && (
            <div className="mfs-range-block">
              <div className="mfs-range-row">{filters.minDiscount}% or more</div>
              <input
                type="range"
                min={0}
                max={70}
                step={5}
                value={filters.minDiscount}
                onChange={(e) => update("minDiscount", Number(e.target.value))}
              />
            </div>
          )}

          {!["category", "brand", "price", "discount"].includes(activeDim) && (
            <div className="mfs-empty">No options available for this filter yet.</div>
          )}
        </div>
      </div>

      <footer className="mfs-foot">
        <button className="mfs-btn-clear" onClick={clearAll}>Clear All</button>
        <button className="mfs-btn-apply" onClick={apply}>
          Apply{totalApplied > 0 ? ` (${totalApplied})` : ""}
        </button>
      </footer>
    </div>
  );
}
