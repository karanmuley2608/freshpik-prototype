import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  heroBanners,
  shopByCategory,
  shopByCategoryMobile,
  trendingProducts,
  featuredBrands,
  freshpikSpecials,
  healthAndDigestive,
} from "../data/mock.js";
import FigmaProductCard from "../components/FigmaProductCard.jsx";
import "./Home.css";

const MOBILE_BP = 700;

export default function Home() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= MOBILE_BP : false
  );
  const heroRail = useRef(null);
  const trendingRail = useRef(null);
  const specialsRail = useRef(null);
  const healthRail = useRef(null);
  const refs = { heroRail, trendingRail, specialsRail, healthRail };

  const autoplayPaused = useRef(false);
  const autoplayTimer = useRef(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= MOBILE_BP);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  function scrollHero(idx) {
    if (!heroRail.current) return;
    const slideW = heroRail.current.firstElementChild?.offsetWidth || 312;
    heroRail.current.scrollTo({
      left: idx * (slideW + 16),
      behavior: "smooth",
    });
  }

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer.current = setInterval(() => {
      if (autoplayPaused.current) return;
      setActiveSlide((s) => {
        const next = (s + 1) % heroBanners.length;
        scrollHero(next);
        return next;
      });
    }, 5000);
  }
  function stopAutoplay() {
    if (autoplayTimer.current) {
      clearInterval(autoplayTimer.current);
      autoplayTimer.current = null;
    }
  }

  useEffect(() => {
    startAutoplay();
    return stopAutoplay;
  }, []);

  function nextSlide() {
    setActiveSlide((s) => {
      const next = (s + 1) % heroBanners.length;
      scrollHero(next);
      return next;
    });
    startAutoplay();
  }
  function prevSlide() {
    setActiveSlide((s) => {
      const next = (s - 1 + heroBanners.length) % heroBanners.length;
      scrollHero(next);
      return next;
    });
    startAutoplay();
  }

  function scrollRail(name, dir) {
    const el = refs[name].current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  }

  const visibleCategories = isMobile ? shopByCategoryMobile : shopByCategory;

  return (
    <div className="home">
      {/* HERO */}
      <section className="hero">
        <div className="hero-rail" ref={heroRail}>
          {heroBanners.map((b) => (
            <article key={b.id} className="hero-slide" style={{ background: b.bg }}>
              <img src={b.image} alt={b.headline} />
              {b.overlay && <div className="hero-overlay" />}
              {b.overlay ? (
                <div className="hero-text-overlay">
                  <h2>{b.headline}</h2>
                  <p>{b.subhead}</p>
                </div>
              ) : (
                <div className="hero-text-card">
                  <h2>{b.headline}</h2>
                  <p>{b.subhead}</p>
                  <Link to={b.href} className="hero-cta">{b.cta} →</Link>
                </div>
              )}
            </article>
          ))}
        </div>
        <button
          className="hero-arrow left"
          onClick={prevSlide}
          onMouseEnter={() => (autoplayPaused.current = true)}
          onMouseLeave={() => (autoplayPaused.current = false)}
          aria-hidden={isMobile}
          tabIndex={isMobile ? -1 : 0}
          aria-label="Previous slide"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <button
          className="hero-arrow right"
          onClick={nextSlide}
          onMouseEnter={() => (autoplayPaused.current = true)}
          onMouseLeave={() => (autoplayPaused.current = false)}
          aria-hidden={isMobile}
          tabIndex={isMobile ? -1 : 0}
          aria-label="Next slide"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 6l6 6-6 6" /></svg>
        </button>
        <div className="dot-row">
          {heroBanners.map((b, i) => (
            <span key={b.id} className={`dot${i === activeSlide ? " active" : ""}`} />
          ))}
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="section">
        <div className="section-head">
          <h3 className="title">Shop By Category</h3>
          <Link to="/products" className="view-all">View all</Link>
        </div>
        <div className="cat-grid">
          {visibleCategories.map((c) => (
            <Link key={c.label + c.slug} to={`/collection/${c.slug}`} className="cat-tile">
              <div className="cat-circle"><img src={c.image} alt={c.label} /></div>
              <div className="cat-name">{c.label}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* TRENDING (pink band) */}
      <section className="band trending">
        <div className="band-inner">
          <div className="band-head">
            <div className="title-copy">
              <h3 className="title">Trending Products</h3>
              <p className="sub">Check out these products..</p>
            </div>
          </div>
          <div className="prod-rail-wrap">
            <button className="rail-arrow left desktop-only" onClick={() => scrollRail("trendingRail", -1)} aria-label="Scroll left">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 18l-6-6 6-6" /></svg>
            </button>
            <div className="prod-rail" ref={trendingRail}>
              {trendingProducts.map((p) => (
                <div key={p.slug} className="rail-item"><FigmaProductCard product={p} /></div>
              ))}
            </div>
            <button className="rail-arrow right desktop-only" onClick={() => scrollRail("trendingRail", 1)} aria-label="Scroll right">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
        </div>
      </section>

      {/* HEALTHY AND BAKED SNACKS */}
      <section className="section">
        <Link to="/collection/baked-and-healthy-snacks" className="hb-banner">
          <div className="hb-text">
            <h3>Healthy and Baked Snacks</h3>
            <p>A wide range of tea cakes and<br />cookies now available at Freshpik</p>
          </div>
          <div className="hb-img">
            <img src="https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=1400" alt="Healthy snacks" />
          </div>
        </Link>
      </section>

      {/* FRESHPIK SPECIALS */}
      <section className="section">
        <h3 className="title">Freshpik Specials</h3>
        <div className="specials-rail-wrap">
          <div className="specials-rail" ref={specialsRail}>
            {freshpikSpecials.map((s) => (
              <Link
                key={s.id}
                to={s.href}
                className="special-card"
                style={{ background: s.bg, color: s.textColor }}
              >
                <img src={s.image} alt={s.title} />
                <div className="special-overlay" />
                <div className="special-text">
                  <div className="special-title" style={{ color: s.accent }}>{s.title}</div>
                  <div className="special-divider" style={{ background: s.accent }} />
                  <p>Glass of Happiness</p>
                  <span className="explore" style={{ color: s.accent }}>Explore →</span>
                </div>
              </Link>
            ))}
          </div>
          <button className="rail-arrow right desktop-only" onClick={() => scrollRail("specialsRail", 1)} aria-label="Scroll right">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        </div>
      </section>

      {/* HEALTH AND DIGESTIVE (lavender) */}
      <section className="band lavender">
        <div className="lavender-inner">
          <div className="lavender-title">
            <h3>Trending Products</h3>
            <p>Check out these products..</p>
          </div>
          <div className="lavender-rail-wrap">
            <div className="lavender-rail" ref={healthRail}>
              {healthAndDigestive.map((p) => (
                <div key={p.slug} className="rail-item"><FigmaProductCard product={p} /></div>
              ))}
            </div>
            <button className="rail-arrow right desktop-only" onClick={() => scrollRail("healthRail", 1)} aria-label="Scroll right">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </div>
        </div>
      </section>

      {/* FEATURED BRANDS */}
      <section className="section featured-brands">
        <h3 className="title">Featured Brands</h3>
        <div className="brand-grid">
          {featuredBrands.map((b) => (
            <Link
              key={b.name}
              to={`/products?brand=${encodeURIComponent(b.name)}`}
              className="brand-card"
              style={{ background: b.bg, color: b.textColor }}
            >
              <div className="brand-stamp">{b.name}</div>
              <div className="brand-tagline">{b.tagline}</div>
              <img src={b.image} alt={b.name} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
