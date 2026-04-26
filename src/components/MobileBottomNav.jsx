import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useUser } from "../AppProvider.jsx";
import "./MobileBottomNav.css";

export default function MobileBottomNav() {
  const user = useUser().state;
  const { pathname } = useLocation();
  const profileTo = user.loggedIn ? "/profile/details" : "/login";

  const isActive = (predicate) =>
    typeof predicate === "function" ? predicate(pathname) : pathname === predicate;

  const itemClass = (active) => `item${active ? " active" : ""}`;

  return (
    <nav className="mbn">
      <Link to="/" className={itemClass(pathname === "/")}>
        <span className="indicator" />
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M3 9l1.5-4h15L21 9" />
          <path d="M3 9v11a1 1 0 001 1h16a1 1 0 001-1V9" />
          <path d="M3 9h18" />
          <path d="M10 21v-5a2 2 0 014 0v5" />
        </svg>
      </Link>

      <Link to="/categories" className={itemClass(pathname.startsWith("/categories"))}>
        <span className="indicator" />
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      </Link>

      <Link
        to={profileTo}
        className={itemClass(isActive((p) => p.startsWith("/profile") || p === "/login"))}
      >
        <span className="indicator" />
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
        </svg>
      </Link>
    </nav>
  );
}
