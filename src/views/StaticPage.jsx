import React, { useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import "./StaticPage.css";

const PAGES = {
  "about-us": {
    title: "About Us",
    body: `
      <p><b>Welcome to FreshPik!</b> Freshpik is a one-of-a-kind <b>experiential gourmet food store</b> designed for customers who enjoy mindful and elevated shopping. It's a place where you can take your time, explore thoughtfully, sip a slow coffee, and make everyday grocery shopping feel anything but ordinary.</p>
      <p>Part of <b>Reliance Retail Limited</b>'s 100+ store premium grocery portfolio, Freshpik offers exotic fruits and vegetables, artisanal breads, fine cheeses, conscious indulgences, healthy choices, a live café experience, curated gift hampers, and concierge services.</p>
      <p>Related premium formats: <b>GoFresh</b> and <b>Fresh Signature</b>, our physical store partners across India.</p>
      <p class="closing"><b>We care about your well being.</b></p>
    `,
  },
  "shipping-policy": {
    title: "Shipping & Delivery Policy",
    body: `
      <ul>
        <li>We partner with third-party logistics providers for safe, timely delivery.</li>
        <li><b>Same-day delivery</b> is available for orders placed before <b>8:00 PM</b>.</li>
        <li>Up to <b>3 delivery attempts</b> if you are unavailable.</li>
        <li>Doorstep delivery is secured by a 6-digit OTP, valid until end of delivery day.</li>
        <li>Real-time tracking via a unique tracking ID.</li>
        <li>Shipping fees may apply and are non-refundable except for defective or incorrect items.</li>
      </ul>
      <p>Customer Support: <a href="mailto:cs@freshpikonline.com">cs@freshpikonline.com</a> · Toll-free <a href="tel:+918068172458">+91 080 6817 2458</a> · 11:00 AM – 8:00 PM</p>
    `,
  },
  "return-policy": {
    title: "Cancellation, Return & Refund Policy",
    body: `
      <ul>
        <li>Cancellation is allowed <b>before order confirmation only</b>; after confirmation, doorstep rejection is possible.</li>
        <li>Returns accepted within <b>24 hours</b> of receipt for: wrong product, quality/freshness issues, physical damage.</li>
        <li>Refunds initiated within <b>1 business day</b> of verification; reflects in account within 7–15 working days.</li>
        <li>No returns for: misuse, wrong product ordered by user, used/altered items, or missing original packaging.</li>
        <li>No cash refunds — all refunds to original payment mode. COD orders refunded to bank account.</li>
      </ul>
    `,
  },
  "privacy-policy": {
    title: "Privacy Policy",
    body: `
      <p>We collect: name, address, phone, email, gender, date of birth, and payment information for order processing, personalization, fraud detection, and legal compliance.</p>
      <p>Your data may be shared with logistics partners, payment gateways, and legal authorities. All transactions are secured via OTP and TLS.</p>
      <p>Users must be <b>18+</b>. Cookies are used for session management; no PII stored in cookies. Opt out via the unsubscribe link in our emails or email <a href="mailto:cs@freshpikonline.com">cs@freshpikonline.com</a>.</p>
      <p>Grievance Officer: <b>D S Rajan</b> — <a href="mailto:grievanceofficer@freshpikonline.com">grievanceofficer@freshpikonline.com</a></p>
      <p>Governing law: India. Jurisdiction: Courts in Mumbai, Maharashtra.</p>
    `,
  },
  "terms-and-condition": {
    title: "Terms & Conditions",
    body: `
      <p>By using Freshpik, you agree to abide by our terms of service. The platform is restricted to users 18 years and above. We do not offer services outside India.</p>
      <p>All product prices are inclusive of applicable taxes (GST, duties, cesses). Compliant with the Information Technology Act, 2000 and applicable data protection laws.</p>
    `,
  },
  "fees-and-payment": {
    title: "Fees & Payment Policy",
    body: `
      <ul>
        <li>Accepted: Net banking, credit/debit cards, third-party credit, prepaid instruments.</li>
        <li>International debit/credit cards <b>not accepted</b>.</li>
        <li>Cash on Delivery (COD): max order value ₹5,000; depends on pincode (currently not offered per FAQ).</li>
        <li>All prices inclusive of applicable taxes.</li>
        <li>Price errors corrected within 24 hours of delivery notification.</li>
      </ul>
    `,
  },
};

const FAQS = [
  {
    title: "Account",
    items: [
      { q: "How do I register?", a: "Registration is OTP-based via your mobile number. No password is required." },
      { q: "Can I change my mobile number?", a: "Mobile number is your unique account identifier and cannot be changed. To use a new number, register a new account." },
      { q: "How do I edit my delivery address?", a: "Go to My Account → Addresses to manage your saved addresses." },
    ],
  },
  {
    title: "Orders",
    items: [
      { q: "How will I know my order is confirmed?", a: "You will receive a confirmation via email and SMS once your order is placed successfully." },
      { q: "Why is my pincode showing as unserviceable?", a: "We currently service select pincodes. Try a different delivery address or check back later as we expand." },
      { q: "Can I customize delivery speed?", a: "Estimated delivery dates shown are the fastest possible; speed cannot currently be customized." },
    ],
  },
  {
    title: "Returns & Refunds",
    items: [
      { q: "How do refunds work?", a: "Refunds are credited to your original payment mode within 7–12 working days." },
      { q: "How do I track my refund?", a: "Track refund status under My Account → Refund Status." },
      { q: "What if I receive a defective item?", a: "Escalate immediately with images via our customer support. Returns must be raised within 24 hours of receipt." },
    ],
  },
  {
    title: "Payments",
    items: [
      { q: "My payment failed but money was deducted.", a: "Contact your bank/card issuer; if the order is not confirmed, the bank will reverse the amount typically within 5–7 working days." },
      { q: "Do you offer Cash on Delivery?", a: "COD is not currently offered." },
    ],
  },
];

export default function StaticPage() {
  const routerLocation = useLocation();
  const { slug } = useParams();
  const [form, setForm] = useState({ name: "", phone: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState("0:0");

  const isContact = routerLocation.pathname === "/contact-us";
  const isFaq = routerLocation.pathname === "/faq";
  const page = useMemo(() => {
    return PAGES[slug] || {
      title: isContact ? "Contact Us" : isFaq ? "Help & FAQs" : "Page",
      body: "<p>Page not found.</p>",
    };
  }, [slug, isContact, isFaq]);

  const isValid =
    form.name.length >= 2 &&
    /^[0-9]{10}$/.test(form.phone) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) &&
    form.subject.length >= 2 &&
    form.message.length >= 5;

  function setField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function submit(e) {
    e.preventDefault();
    if (!isValid) return;
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
    setForm({ name: "", phone: "", email: "", subject: "", message: "" });
  }

  function toggleFaq(key) {
    setOpenFaq((cur) => (cur === key ? "" : key));
  }

  return (
    <div className="static container">
      <h1>{page.title}</h1>

      {isContact ? (
        <div className="block">
          <div className="faq-tip">
            💡 <span>Have you had a look at our <Link to="/faq">FAQ</Link>? We are constantly updating it, so your answer might be there already!</span>
          </div>
          <div className="contact-grid">
            <div className="contact-card">
              <div className="emoji">📞</div>
              <h3>Phone</h3>
              <p><a href="tel:+919137423166">+91 9137423166</a></p>
              <p className="muted">Mon – Sun, 8:00 AM – 8:00 PM</p>
            </div>
            <div className="contact-card">
              <div className="emoji">✉️</div>
              <h3>Email</h3>
              <p><a href="mailto:cs@freshpikonline.com">cs@freshpikonline.com</a></p>
              <p className="muted">Grievance Officer:<br /><a href="mailto:grievanceofficer@freshpikonline.com">grievanceofficer@freshpikonline.com</a></p>
            </div>
            <div className="contact-card">
              <div className="emoji">☎️</div>
              <h3>Toll Free</h3>
              <p><a href="tel:+918068172458">+91 080 6817 2458</a></p>
              <p className="muted">11:00 AM – 8:00 PM</p>
            </div>
          </div>
          <form className="contact-form" onSubmit={submit}>
            <h3>Send us a message</h3>
            <div className="form-row">
              <label>Name <span className="req">*</span>
                <input required type="text" value={form.name} onChange={(e) => setField("name", e.target.value)} />
              </label>
              <label>Phone <span className="req">*</span>
                <div className="phone-input">
                  <span className="cc">🇮🇳 +91</span>
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    value={form.phone}
                    onChange={(e) => setField("phone", e.target.value.replace(/\D/g, ""))}
                  />
                </div>
              </label>
            </div>
            <div className="form-row">
              <label>Email <span className="req">*</span>
                <input required type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} />
              </label>
              <label>Subject <span className="req">*</span>
                <input required type="text" value={form.subject} onChange={(e) => setField("subject", e.target.value)} />
              </label>
            </div>
            <label>Description <span className="req">*</span>
              <textarea
                required
                maxLength={100}
                rows={4}
                value={form.message}
                onChange={(e) => setField("message", e.target.value)}
              />
              <span className={`char-count${form.message.length > 90 ? " warn" : ""}`}>
                {form.message.length}/100
              </span>
            </label>
            <button className="btn-primary" disabled={!isValid}>Submit</button>
            {submitted && (
              <p className="submitted">✓ Thanks! Your message has been received. We'll respond within 24 hours.</p>
            )}
          </form>
        </div>
      ) : isFaq ? (
        <div className="block">
          <p className="lede">Customer service hours: <b>Mon – Sun, 8:00 AM – 8:00 PM</b></p>
          {FAQS.map((cat, ci) => (
            <div key={cat.title} className="faq-cat">
              <h2>{cat.title}</h2>
              {cat.items.map((qa, i) => {
                const key = `${ci}:${i}`;
                const open = openFaq === key;
                return (
                  <div key={i} className={`faq-row${open ? " open" : ""}`}>
                    <button className="faq-q" onClick={() => toggleFaq(key)} aria-expanded={open}>
                      {qa.q}
                      <span className="faq-icon" aria-hidden="true">{open ? "−" : "+"}</span>
                    </button>
                    {open && <div className="faq-a">{qa.a}</div>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ) : (
        <div className="block prose" dangerouslySetInnerHTML={{ __html: page.body }} />
      )}
    </div>
  );
}
