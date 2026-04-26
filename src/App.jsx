import React, { Suspense, lazy } from "react";
import { Route, Routes, Navigate, useLocation as useRouterLocation } from "react-router-dom";
import AppProvider, { useUser } from "./AppProvider.jsx";
import SiteHeader from "./components/SiteHeader.jsx";
import MobileBottomNav from "./components/MobileBottomNav.jsx";
import "./App.css";

const Home = lazy(() => import("./views/Home.jsx"));
const Login = lazy(() => import("./views/Login.jsx"));
const PLP = lazy(() => import("./views/PLP.jsx"));
const PDP = lazy(() => import("./views/PDP.jsx"));
const Cart = lazy(() => import("./views/Cart.jsx"));
const Categories = lazy(() => import("./views/Categories.jsx"));
const Wishlist = lazy(() => import("./views/Wishlist.jsx"));
const Profile = lazy(() => import("./views/Profile.jsx"));
const StaticPage = lazy(() => import("./views/StaticPage.jsx"));

function RequireAuth({ children }) {
  const user = useUser().state;
  const loc = useRouterLocation();
  if (!user.loggedIn) {
    return <Navigate to="/login" state={{ redirect: loc.pathname + loc.search }} replace />;
  }
  return children;
}

function ScrollToTop() {
  const { pathname } = useRouterLocation();
  React.useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <ScrollToTop />
      <div className="app-frame">
        <SiteHeader />
        <main className="main">
          <Suspense fallback={<div className="route-fallback">Loading…</div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/products" element={<PLP />} />
              <Route path="/collection/:slug" element={<PLP />} />
              <Route path="/product/:slug" element={<PDP />} />
              <Route path="/cart/bag" element={<Cart />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route
                path="/profile/:tab?"
                element={
                  <RequireAuth>
                    <Profile />
                  </RequireAuth>
                }
              />
              <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
              <Route path="/page/:slug" element={<StaticPage />} />
              <Route path="/contact-us" element={<StaticPage />} />
              <Route path="/faq" element={<StaticPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
        <MobileBottomNav />
      </div>
    </AppProvider>
  );
}
