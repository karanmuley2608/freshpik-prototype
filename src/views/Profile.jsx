import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useUser } from "../AppProvider.jsx";
import "./Profile.css";

const TABS = [
  { slug: "details", label: "My Profile", sub: "Name, Gender, Contact", icon: "👤" },
  { slug: "orders", label: "My Orders", sub: "Track & Check Order Status", icon: "📦" },
  { slug: "refund", label: "Refund Status", sub: "Track Refund Status", icon: "💸" },
  { slug: "addresses", label: "Addresses", sub: "Manage Saved Addresses", icon: "📍" },
  { slug: "help", label: "Help & FAQs", sub: "Get Help, FAQs", icon: "❓" },
];

export default function Profile() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const userCtx = useUser();
  const user = userCtx.state;
  const currentTab = tab || "details";

  const [form, setForm] = useState(() => ({
    firstName: user.name?.split(" ")[0] || "",
    lastName: user.name?.split(" ").slice(1).join(" ") || "",
    mobile: user.phone || "—",
    email: "",
    gender: "Male",
  }));
  const [errors, setErrors] = useState({ firstName: "", email: "" });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm((f) => ({
      ...f,
      firstName: user.name?.split(" ")[0] || f.firstName,
      lastName: user.name?.split(" ").slice(1).join(" ") || f.lastName,
    }));
  }, [user.name]);

  function setField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const errs = { firstName: "", email: "" };
    let ok = true;
    if (!form.firstName || form.firstName.length < 2) {
      errs.firstName = "Please enter your first name.";
      ok = false;
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = "Enter a valid email address.";
      ok = false;
    }
    setErrors(errs);
    return ok;
  }

  function save(e) {
    e?.preventDefault();
    if (!validate()) {
      setSaved(false);
      return;
    }
    userCtx.login({
      name: `${form.firstName} ${form.lastName}`.trim(),
      phone: user.phone,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  function addAddress() {
    alert("Address book not implemented in prototype — you can add this in a follow-up.");
  }

  function signOut() {
    userCtx.logout();
    navigate("/");
  }

  return (
    <div className="profile container">
      <h1>My Account</h1>
      <div className="layout">
        <aside className="sidebar">
          {TABS.map((t) => (
            <Link
              key={t.slug}
              to={`/profile/${t.slug}`}
              className={`tab${currentTab === t.slug ? " active" : ""}`}
            >
              <span className="ti">{t.icon}</span>
              <div>
                <div className="tl1">{t.label}</div>
                <div className="tl2">{t.sub}</div>
              </div>
            </Link>
          ))}
          <button className="tab signout" onClick={signOut}>
            <span className="ti">⏻</span>
            <div>
              <div className="tl1">Sign Out</div>
              <div className="tl2">Log out of your account</div>
            </div>
          </button>
        </aside>

        <section className="content">
          {currentTab === "details" && (
            <>
              <h2>My Profile</h2>
              <p className="lede">Manage your personal information.</p>
              <form className="form" onSubmit={save}>
                <label>
                  First Name <span className="req">*</span>
                  <input
                    value={form.firstName}
                    onChange={(e) => setField("firstName", e.target.value)}
                    type="text"
                    required
                    maxLength={40}
                  />
                  {errors.firstName && <span className="err">{errors.firstName}</span>}
                </label>
                <label>
                  Last Name
                  <input
                    value={form.lastName}
                    onChange={(e) => setField("lastName", e.target.value)}
                    type="text"
                    maxLength={40}
                  />
                </label>
                <label>
                  Mobile Number
                  <input value={form.mobile} disabled />
                  <span className="hint">Cannot be changed (verified number).</span>
                </label>
                <label>
                  Email ID
                  <input
                    value={form.email}
                    onChange={(e) => setField("email", e.target.value)}
                    type="email"
                  />
                  {errors.email && <span className="err">{errors.email}</span>}
                </label>
                <label>
                  Gender
                  <select value={form.gender} onChange={(e) => setField("gender", e.target.value)}>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </label>
                <button className="btn-primary" type="submit">Update</button>
                {saved && <span className="saved">✓ Profile updated successfully</span>}
              </form>
            </>
          )}

          {currentTab === "orders" && (
            <>
              <h2>My Orders</h2>
              <p className="lede">Track and check the status of your orders.</p>
              <div className="empty-block">
                <div className="emoji">📦</div>
                <p>You have no orders yet.</p>
                <Link to="/" className="btn-primary">Start Shopping</Link>
              </div>
            </>
          )}

          {currentTab === "refund" && (
            <>
              <h2>Refund Status</h2>
              <p className="lede">Track and check the status of your refunds.</p>
              <div className="empty-block">
                <div className="emoji">💸</div>
                <p>No refunds in progress.</p>
                <Link to="/profile/orders" className="btn-primary">View My Orders</Link>
              </div>
            </>
          )}

          {currentTab === "addresses" && (
            <>
              <h2>My Addresses</h2>
              <p className="lede">Manage your saved delivery addresses.</p>
              <div className="empty-block">
                <div className="emoji">📍</div>
                <p>No saved addresses yet.</p>
                <button className="btn-primary" onClick={addAddress}>+ Add New Address</button>
              </div>
            </>
          )}

          {currentTab === "help" && (
            <>
              <h2>Help & FAQs</h2>
              <p className="lede">Find answers or get in touch with us.</p>
              <ul className="links">
                <li><Link to="/faq">Frequently Asked Questions →</Link></li>
                <li><Link to="/contact-us">Contact Us →</Link></li>
                <li><Link to="/page/shipping-policy">Shipping & Delivery Policy →</Link></li>
                <li><Link to="/page/return-policy">Cancellation & Returns →</Link></li>
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
