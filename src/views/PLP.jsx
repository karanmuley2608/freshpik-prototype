import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  allBrands,
  collectionTitles,
  getProductsByCollection,
  products,
  searchProducts,
} from "../data/mock.js";
import ProductCard from "../components/ProductCard.jsx";
import MobilePLPCard from "../components/MobilePLPCard.jsx";
import MobileSortSheet from "../components/MobileSortSheet.jsx";
import MobileFilterSheet from "../components/MobileFilterSheet.jsx";
import "./PLP.css";

const departmentOptions = [
  { slug: "food-beverage", label: "Food & Beverage" },
  { slug: "beauty-personal-care", label: "Beauty & Personal Care" },
  { slug: "home-living", label: "Home & Living" },
  { slug: "baby-care-kids-essentials", label: "Baby Care & Kids Essentials" },
  { slug: "d2cfashion", label: "D2C Fashion" },
  { slug: "toys-games", label: "Toys & Games" },
];

const CATEGORY_TO_DEPARTMENT = {
  "bakery-and-dairy": "food-beverage",
  staples: "food-beverage",
  beverages: "food-beverage",
  "kitchen-pantry": "food-beverage",
  indulgence: "food-beverage",
  "snacks-and-packaged-food": "food-beverage",
  "dry-fruits-and-nuts": "food-beverage",
  chocolates: "food-beverage",
  "dry-grocery": "food-beverage",
  "party-snacks": "food-beverage",
  "baked-and-healthy-snacks": "food-beverage",
  munchies: "food-beverage",
  "home-and-personal-care": "beauty-personal-care",
  "mens-grooming": "beauty-personal-care",
};

const filterCategoryGroups = [
  {
    title: "Fruits",
    items: [
      { slug: "indian-fruits", label: "Indian Fruits" },
      { slug: "chinese-fruits", label: "Chinese Fruits" },
      { slug: "japanese-fruits", label: "Japanese Fruits" },
      { slug: "american-fruits", label: "American Fruits" },
    ],
  },
  { title: "Vegetables", items: [{ slug: "vegetables", label: "All Vegetables" }] },
  { title: "Sweets", items: [{ slug: "indulgence", label: "All Sweets" }] },
  { title: "Grocery", items: [{ slug: "dry-grocery", label: "All Grocery" }] },
  { title: "Foodgrains, Oil & Masalas", items: [{ slug: "staples", label: "All Staples" }] },
  { title: "Bakery, Cakes & Dairy", items: [{ slug: "bakery-and-dairy", label: "All Bakery & Dairy" }] },
  { title: "Snacks & Branded Foods", items: [{ slug: "snacks-and-packaged-food", label: "All Snacks" }] },
  { title: "Frozen Food", items: [{ slug: "munchies", label: "All Frozen" }] },
  { title: "Cleaning & Household", items: [{ slug: "home-and-personal-care", label: "All Cleaning" }] },
  { title: "Kitchen, Garden & Pets", items: [{ slug: "kitchen-pantry", label: "All Kitchen" }] },
  { title: "Eggs, Meat & Fish", items: [{ slug: "snacks-and-packaged-food", label: "All Meat & Fish" }] },
  { title: "World Food", items: [{ slug: "indulgence", label: "All World Food" }] },
];

const SORT_LABELS = {
  popular: "Popularity",
  latest: "Latest Products",
  "price-asc": "Price Low to High",
  "price-desc": "Price High to Low",
  "discount-asc": "Discount Low to High",
  discount: "Discount High to Low",
};

const chips = [
  { value: "all", label: "All" },
  { value: "fresh", label: "Fresh Picks" },
  { value: "imported", label: "Imported" },
  { value: "organic", label: "Organic" },
  { value: "premium", label: "Premium" },
  { value: "new", label: "New Arrivals" },
];

const sizeOptions = [...new Set(products.map((p) => p.qty))].sort();
const categoryOptions = Object.entries(collectionTitles).map(([slug, label]) => ({ slug, label }));

export default function PLP() {
  const { slug } = useParams();
  const routerLocation = useLocation();
  const params = new URLSearchParams(routerLocation.search);
  const q = params.get("q");
  const brandQuery = params.get("brand");
  const categoryQuery = params.get("category");

  const [sort, setSort] = useState("popular");
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [activeChip, setActiveChip] = useState("all");
  const [visibleCount, setVisibleCount] = useState(12);

  const [filters, setFilters] = useState({
    departments: [],
    categories: [],
    sizes: [],
    brands: [],
    priceMin: 0,
    priceMax: 5000,
    minDiscount: 0,
  });
  const [search, setSearch] = useState({ categories: "", sizes: "", brands: "" });
  const [expand, setExpand] = useState({ categories: false, sizes: false, brands: false });

  const baseList = useMemo(() => {
    if (slug) return getProductsByCollection(slug);
    if (q) return searchProducts(q);
    if (brandQuery)
      return products.filter((p) => p.brand.toLowerCase() === decodeURIComponent(brandQuery).toLowerCase());
    if (categoryQuery) return products.filter((p) => p.category === categoryQuery);
    return products;
  }, [slug, q, brandQuery, categoryQuery]);

  const chipPredicate = (p) => {
    switch (activeChip) {
      case "all": return true;
      case "fresh": return p.shelfLife && /day|week|3|7|15/.test(p.shelfLife);
      case "imported": return /^Imported/.test(p.origin || "");
      case "organic": return /organic/i.test(p.brand) || /organic/i.test(p.name);
      case "premium": return p.price >= 300;
      case "new": return ["McVitie's", "Nourish Organics", "Gullon", "Sunfeast"].includes(p.brand);
      default: return true;
    }
  };

  const filtered = useMemo(() => {
    let list = baseList.filter(chipPredicate);
    if (filters.departments.length)
      list = list.filter((p) => filters.departments.includes(CATEGORY_TO_DEPARTMENT[p.category]));
    if (filters.categories.length) list = list.filter((p) => filters.categories.includes(p.category));
    if (filters.sizes.length) list = list.filter((p) => filters.sizes.includes(p.qty));
    if (filters.brands.length) list = list.filter((p) => filters.brands.includes(p.brand));
    list = list.filter((p) => p.price >= filters.priceMin && p.price <= filters.priceMax);
    if (filters.minDiscount > 0) list = list.filter((p) => p.discount >= filters.minDiscount);
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "latest") list = [...list].reverse();
    if (sort === "discount") list = [...list].sort((a, b) => b.discount - a.discount);
    if (sort === "discount-asc") list = [...list].sort((a, b) => a.discount - b.discount);
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseList, filters, sort, activeChip]);

  useEffect(() => setVisibleCount(12), [baseList, filters, sort, activeChip]);

  const visible = filtered.slice(0, visibleCount);
  const visibleCategoriesList = useMemo(() => {
    const f = categoryOptions.filter((c) => c.label.toLowerCase().includes(search.categories.toLowerCase()));
    return expand.categories ? f : f.slice(0, 8);
  }, [search.categories, expand.categories]);
  const visibleSizes = useMemo(() => {
    const f = sizeOptions.filter((s) => s.toLowerCase().includes(search.sizes.toLowerCase()));
    return expand.sizes ? f : f.slice(0, 8);
  }, [search.sizes, expand.sizes]);
  const visibleBrands = useMemo(() => {
    const f = allBrands.filter((b) => b.toLowerCase().includes(search.brands.toLowerCase()));
    return expand.brands ? f : f.slice(0, 8);
  }, [search.brands, expand.brands]);

  const pageTitle = slug
    ? collectionTitles[slug] || "Products"
    : q
    ? `Search: "${q}"`
    : brandQuery
    ? `Brand: ${decodeURIComponent(brandQuery)}`
    : "All Products";

  const activeChips = useMemo(() => {
    const chips = [];
    filters.departments.forEach((s) => {
      const d = departmentOptions.find((o) => o.slug === s);
      chips.push({ key: "departments", value: s, label: d?.label || s });
    });
    filters.categories.forEach((s) => {
      const c = categoryOptions.find((o) => o.slug === s);
      chips.push({ key: "categories", value: s, label: c?.label || s });
    });
    filters.sizes.forEach((s) => chips.push({ key: "sizes", value: s, label: s }));
    filters.brands.forEach((b) => chips.push({ key: "brands", value: b, label: b }));
    if (filters.minDiscount > 0) chips.push({ key: "minDiscount", value: 0, label: `${filters.minDiscount}%+ off` });
    if (filters.priceMax < 5000) chips.push({ key: "priceMax", value: 5000, label: `Under ₹${filters.priceMax}` });
    return chips;
  }, [filters]);
  const activeFilterCount = activeChips.length;

  function clearAll() {
    setFilters({
      departments: [],
      categories: [],
      sizes: [],
      brands: [],
      priceMin: 0,
      priceMax: 5000,
      minDiscount: 0,
    });
  }

  function removeChip(c) {
    setFilters((f) => {
      if (Array.isArray(f[c.key])) {
        return { ...f, [c.key]: f[c.key].filter((v) => v !== c.value) };
      }
      return { ...f, [c.key]: c.value };
    });
  }

  function toggleArrField(field, value) {
    setFilters((f) => {
      const arr = f[field] || [];
      return arr.includes(value)
        ? { ...f, [field]: arr.filter((x) => x !== value) }
        : { ...f, [field]: [...arr, value] };
    });
  }

  return (
    <div className="plp">
      {/* Mobile header */}
      <header className="m-page-head">
        <button className="m-back" onClick={() => window.history.back()} aria-label="Back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <h1>{pageTitle}</h1>
        <Link to="/products" className="m-search" aria-label="Search">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
            <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
          </svg>
        </Link>
      </header>

      <div className="m-fs-bar">
        <button className="m-fs-btn" onClick={() => setFilterOpen(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
            <path d="M4 7h16M6 12h12M9 17h6" />
          </svg>
          <div className="m-fs-text">
            <div className="m-fs-l1">Filters</div>
            <div className="m-fs-l2">{activeFilterCount > 0 ? `${activeFilterCount} Filters Applied` : "No Filters Applied"}</div>
          </div>
        </button>
        <div className="m-fs-divider" />
        <button className="m-fs-btn" onClick={() => setSortOpen(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#141414" strokeWidth="2">
            <path d="M7 4v16M3 8l4-4 4 4M17 20V4M21 16l-4 4-4-4" />
          </svg>
          <div className="m-fs-text">
            <div className="m-fs-l1">Sort</div>
            <div className="m-fs-l2">{SORT_LABELS[sort]}</div>
          </div>
        </button>
      </div>

      <MobileSortSheet
        show={sortOpen}
        value={sort}
        onChange={setSort}
        onClose={() => setSortOpen(false)}
      />
      <MobileFilterSheet
        show={filterOpen}
        filters={filters}
        setFilters={setFilters}
        brands={allBrands}
        categoryGroups={filterCategoryGroups}
        onApply={() => setFilterOpen(false)}
        onClose={() => setFilterOpen(false)}
      />

      <div className="m-chip-row">
        {chips.map((c) => (
          <button
            key={c.value}
            className={`m-chip${activeChip === c.value ? " active" : ""}`}
            onClick={() => setActiveChip(c.value)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="container">
        <nav className="crumbs hide-mobile">
          <Link to="/">Home</Link>
          <span>›</span>
          <span className="current">{pageTitle}</span>
        </nav>

        <div className="page-head hide-mobile">
          <h1>
            {pageTitle} <span className="count">({filtered.length} items)</span>
          </h1>
          <div className="sort">
            <span className="sort-label">Sort by:</span>
            <div className="sort-select">
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="popular">Popularity</option>
                <option value="latest">Latest Products</option>
                <option value="price-asc">Price — Low to High</option>
                <option value="price-desc">Price — High to Low</option>
                <option value="discount">Highest Discount</option>
              </select>
            </div>
          </div>
        </div>

        <div className="layout">
          <aside className={`filters${filterOpen ? " open" : ""}`}>
            <div className="filter-head">
              <h3>Filters</h3>
              <button className="clear" onClick={clearAll} disabled={activeFilterCount === 0}>Clear All</button>
              <button className="mobile-close" onClick={() => setFilterOpen(false)} aria-label="Close filters">✕</button>
            </div>

            <FilterGroup title="Department" total={departmentOptions.length}>
              {departmentOptions.map((d) => (
                <label key={d.slug} className="check">
                  <input
                    type="checkbox"
                    checked={filters.departments.includes(d.slug)}
                    onChange={() => toggleArrField("departments", d.slug)}
                  />
                  <span>{d.label}</span>
                </label>
              ))}
            </FilterGroup>

            <FilterGroup title="Category" total={categoryOptions.length}>
              <FilterSearch
                value={search.categories}
                onChange={(v) => setSearch((s) => ({ ...s, categories: v }))}
              />
              {visibleCategoriesList.map((c) => (
                <label key={c.slug} className="check">
                  <input
                    type="checkbox"
                    checked={filters.categories.includes(c.slug)}
                    onChange={() => toggleArrField("categories", c.slug)}
                  />
                  <span>{c.label}</span>
                </label>
              ))}
              {categoryOptions.length > 8 && !expand.categories && (
                <button className="more" onClick={() => setExpand((e) => ({ ...e, categories: true }))}>
                  + {categoryOptions.length - 8} more
                </button>
              )}
            </FilterGroup>

            <FilterGroup title="Size" total={sizeOptions.length}>
              <FilterSearch value={search.sizes} onChange={(v) => setSearch((s) => ({ ...s, sizes: v }))} />
              {visibleSizes.map((s) => (
                <label key={s} className="check">
                  <input
                    type="checkbox"
                    checked={filters.sizes.includes(s)}
                    onChange={() => toggleArrField("sizes", s)}
                  />
                  <span>{s}</span>
                </label>
              ))}
              {sizeOptions.length > 8 && !expand.sizes && (
                <button className="more" onClick={() => setExpand((e) => ({ ...e, sizes: true }))}>
                  + {sizeOptions.length - 8} more
                </button>
              )}
            </FilterGroup>

            <FilterGroup title="Brand" total={allBrands.length}>
              <FilterSearch value={search.brands} onChange={(v) => setSearch((s) => ({ ...s, brands: v }))} />
              {visibleBrands.map((b) => (
                <label key={b} className="check">
                  <input
                    type="checkbox"
                    checked={filters.brands.includes(b)}
                    onChange={() => toggleArrField("brands", b)}
                  />
                  <span>{b}</span>
                </label>
              ))}
              {allBrands.length > 8 && !expand.brands && (
                <button className="more" onClick={() => setExpand((e) => ({ ...e, brands: true }))}>
                  + {allBrands.length - 8} more
                </button>
              )}
            </FilterGroup>

            <FilterGroup title="Price">
              <div className="range">₹{filters.priceMin} – ₹{filters.priceMax}</div>
              <input
                type="range"
                min={0}
                max={5000}
                step={50}
                value={filters.priceMax}
                onChange={(e) => setFilters((f) => ({ ...f, priceMax: Number(e.target.value) }))}
              />
            </FilterGroup>

            <FilterGroup title="Discount">
              <div className="range">{filters.minDiscount}% or more</div>
              <input
                type="range"
                min={0}
                max={70}
                step={5}
                value={filters.minDiscount}
                onChange={(e) => setFilters((f) => ({ ...f, minDiscount: Number(e.target.value) }))}
              />
            </FilterGroup>

            {filterOpen && (
              <button className="apply-mobile btn-primary" onClick={() => setFilterOpen(false)}>
                Show {filtered.length} Result{filtered.length === 1 ? "" : "s"}
              </button>
            )}
          </aside>

          <section className="results">
            {activeChips.length > 0 && (
              <div className="chip-row">
                {activeChips.map((c) => (
                  <span key={c.key + c.value} className="active-chip">
                    {c.label}
                    <button onClick={() => removeChip(c)} aria-label="Remove">✕</button>
                  </span>
                ))}
                <button className="clear-chips" onClick={clearAll}>Clear All</button>
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="empty">
                <div className="empty-emoji">🛍️</div>
                <h3>No products match your filters</h3>
                {activeChips.length > 0 ? (
                  <p>Active filters: <strong>{activeChips.map((c) => c.label).join(", ")}</strong></p>
                ) : (
                  <p>Try adjusting your filter selection.</p>
                )}
                <button className="btn-secondary clear-empty-btn" onClick={clearAll}>Clear filters</button>
              </div>
            ) : (
              <>
                <div className="grid hide-mobile">
                  {visible.map((p) => <ProductCard key={p.slug} product={p} />)}
                </div>
                <div className="m-list">
                  {visible.map((p) => <MobilePLPCard key={p.slug} product={p} />)}
                </div>
              </>
            )}

            {visible.length < filtered.length ? (
              <div className="load-more">
                <button className="btn-secondary" onClick={() => setVisibleCount((v) => v + 12)}>
                  Load more ({filtered.length - visible.length} remaining)
                </button>
              </div>
            ) : filtered.length > 0 ? (
              <div className="end-of-list">You've reached the end of this collection ✓</div>
            ) : null}
          </section>
        </div>
      </div>

      {filterOpen && (
        <div className="filter-backdrop" onClick={() => setFilterOpen(false)} />
      )}
    </div>
  );
}

function FilterGroup({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`filter-group${open ? " open" : ""}`}>
      <button className="fg-head" onClick={() => setOpen((o) => !o)}>
        <span className="fg-title">{title}</span>
        <span className="fg-arrow" style={{ transform: open ? "rotate(180deg)" : "" }}>▾</span>
      </button>
      {open && <div className="fg-body">{children}</div>}
    </div>
  );
}

function FilterSearch({ value, onChange }) {
  return (
    <div className="fg-search">
      <input
        type="search"
        placeholder="Search..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
