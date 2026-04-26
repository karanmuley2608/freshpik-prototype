import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../AppProvider.jsx";
import "./Login.css";

const LOGO_SRC =
  "https://cdn.jiocommerce.io/v2/yellow-queen-0c3fa9/sngprd/wrkr/company/12/applications/64acfb748dfd1e418c698891/application/pictures/free-logo/original/P5fwGWvnK-zIou_VYSb-freshpikjiodrive1.svg";
const VALID_OTP = "123456";

export default function Login() {
  const navigate = useNavigate();
  const routerLocation = useLocation();
  const userCtx = useUser();

  const [step, setStep] = useState("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpInput = useRef(null);
  const cooldownTimer = useRef(null);

  function startCooldown() {
    setResendCooldown(30);
    if (cooldownTimer.current) clearInterval(cooldownTimer.current);
    cooldownTimer.current = setInterval(() => {
      setResendCooldown((s) => {
        if (s <= 1) {
          clearInterval(cooldownTimer.current);
          cooldownTimer.current = null;
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  }

  useEffect(() => {
    return () => {
      if (cooldownTimer.current) clearInterval(cooldownTimer.current);
    };
  }, []);

  function sendOtp(e) {
    e?.preventDefault();
    if (phone.length !== 10) return;
    setStep("otp");
    setOtp("");
    setOtpError("");
    startCooldown();
    setTimeout(() => otpInput.current?.focus(), 0);
  }
  function resendOtp() {
    if (resendCooldown > 0) return;
    setOtp("");
    setOtpError("");
    startCooldown();
    setTimeout(() => otpInput.current?.focus(), 0);
  }
  function changeNumber() {
    setStep("phone");
    setOtp("");
    setOtpError("");
    if (cooldownTimer.current) clearInterval(cooldownTimer.current);
    setResendCooldown(0);
  }
  function verifyOtp(e) {
    e?.preventDefault();
    if (otp.length !== 6) return;
    if (otp !== VALID_OTP) {
      setOtpError("Invalid OTP. Hint: try 123456 (mock).");
      return;
    }
    userCtx.login({ name: "", phone });
    const target = routerLocation.state?.redirect || "/profile/details";
    navigate(target);
  }

  return (
    <div className="login container">
      <div className="card">
        <img className="logo" src={LOGO_SRC} alt="Freshpik" />
        <h1>Welcome to Freshpik</h1>
        <p className="lede">Your gourmet grocery, delivered. Sign in to continue.</p>

        {step === "phone" ? (
          <form onSubmit={sendOtp}>
            <label className="field">
              <span className="label">Mobile Number</span>
              <div className="phone">
                <span className="cc">+91</span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Enter your 10-digit number"
                  autoFocus
                />
              </div>
            </label>
            <button className="btn-primary continue" disabled={phone.length !== 10} type="submit">
              Continue
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp}>
            <label className="field">
              <span className="label">Enter OTP sent to +91 {phone}</span>
              <input
                ref={otpInput}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                type="tel"
                inputMode="numeric"
                maxLength={6}
                placeholder="6-digit OTP"
              />
            </label>
            {otpError && <p className="otp-error">{otpError}</p>}
            <button className="btn-primary continue" disabled={otp.length !== 6} type="submit">
              Verify & Continue
            </button>
            <div className="otp-actions">
              <button className="link-btn" type="button" onClick={changeNumber}>← Change number</button>
              <button
                className="link-btn"
                type="button"
                disabled={resendCooldown > 0}
                onClick={resendOtp}
              >
                {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Resend OTP"}
              </button>
            </div>
          </form>
        )}

        <p className="terms">
          By continuing, you agree to our <Link to="/page/terms-and-condition">Terms</Link>{" "}
          and <Link to="/page/privacy-policy">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}
