import { useState } from "react";
import "./Login.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validatePassword = (password) => ({
  length: password.length >= 8,
  uppercase: /[A-Z]/.test(password),
  number: /[0-9]/.test(password),
});

export default function Login({ onLogin }) {
  const [screen, setScreen] = useState("landing");
  const [authTab, setAuthTab] = useState("login");
  const [selectedMood, setSelectedMood] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [resetPasswords, setResetPasswords] = useState({ new: "", confirm: "" });
  const [resetToken, setResetToken] = useState(""); // real app lo URL params lo vastundi

  const moods = [
    { emoji: "😊", label: "Happy" },
    { emoji: "😔", label: "Sad" },
    { emoji: "😰", label: "Anxious" },
    { emoji: "😴", label: "Tired" },
    { emoji: "😌", label: "Calm" },
    { emoji: "😤", label: "Stressed" },
  ];

  const features = [
    { icon: "🧠", title: "Mental Health Tracking", desc: "Log moods, track patterns, get AI-powered insights." },
    { icon: "💪", title: "Physical Health Module", desc: "Monitor vitals, activity, and physical scores." },
    { icon: "💬", title: "Chat Support", desc: "Talk to our AI wellness assistant anytime." },
    { icon: "🎮", title: "Mini Calm Games", desc: "Breathing exercises and calming mini-games." },
    { icon: "📊", title: "Analytics Dashboard", desc: "Charts showing your wellness journey over time." },
    { icon: "🔒", title: "Private & Secure", desc: "Your data is encrypted and never shared." },
  ];

  const reset = () => {
    setLoading(false);
    setSuccess(false);
    setErrors({});
  };

  // ── FORM VALIDATION ──────────────────────────────────
  const validateLoginForm = () => {
    const newErrors = {};
    if (!formData.email) newErrors.email = "Email required";
    else if (!validateEmail(formData.email)) newErrors.email = "Valid email enter cheyyi";
    if (!formData.password) newErrors.password = "Password required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateRegisterForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name required";
    if (!formData.email) newErrors.email = "Email required";
    else if (!validateEmail(formData.email)) newErrors.email = "Valid email enter cheyyi";
    if (!formData.password) newErrors.password = "Password required";
    else {
      const rules = validatePassword(formData.password);
      if (!rules.length) newErrors.password = "Min 8 characters undali";
      else if (!rules.uppercase) newErrors.password = "Oka uppercase letter undali";
      else if (!rules.number) newErrors.password = "Oka number undali";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateResetForm = () => {
    const newErrors = {};
    const rules = validatePassword(resetPasswords.new);
    if (!resetPasswords.new) newErrors.newPass = "New password enter cheyyi";
    else if (!rules.length) newErrors.newPass = "Min 8 characters undali";
    else if (!rules.uppercase) newErrors.newPass = "Oka uppercase letter undali";
    else if (!rules.number) newErrors.newPass = "Oka number undali";
    if (!resetPasswords.confirm) newErrors.confirmPass = "Password confirm cheyyi";
    else if (resetPasswords.new !== resetPasswords.confirm) newErrors.confirmPass = "Passwords match avvaledhu";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── GUEST submit ─────────────────────────────────────
  const handleGuestSubmit = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        if (onLogin) onLogin({ name: "Guest", email: "", mood: null, isGuest: true });
      }, 600);
    }, 1000);
  };

  // ── AUTH submit ──────────────────────────────────────
  const handleSubmit = async () => {
    const isValid = authTab === "login" ? validateLoginForm() : validateRegisterForm();
    if (!isValid) return;

    setLoading(true);
    try {
      const endpoint = authTab === "login" ? "login" : "register";
      const body =
        authTab === "login"
          ? { email: formData.email, password: formData.password }
          : { name: formData.name, email: formData.email, password: formData.password };

      const res = await fetch(`${API}/api/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        // Server error messages ni field errors ga show cheyyi
        setErrors({ submit: data.message || "Something went wrong. Try again." });
        setLoading(false);
        return;
      }

      // Token securely store cheyyi (httpOnly cookies best practice, localStorage fallback)
      localStorage.setItem("token", data.token);

      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        if (onLogin) {
          onLogin({
            name: data.user.name,
            email: data.user.email,
            mood: selectedMood,
            isGuest: false,
          });
        }
      }, 600);
    } catch (err) {
      // Network errors handle cheyyi
      if (err.name === "TypeError" && err.message.includes("fetch")) {
        setErrors({ submit: "Server ki connect avvaledhu. Backend running undaa check cheyyi." });
      } else {
        setErrors({ submit: "Unexpected error. Konchum wait chesi try cheyyi." });
      }
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    // Backend Google OAuth endpoint ki redirect cheyyi
    window.location.href = `${API}/api/auth/google`;
  };

  const handleForgot = async () => {
    if (!forgotEmail) {
      setErrors({ forgotEmail: "Email enter cheyyi" });
      return;
    }
    if (!validateEmail(forgotEmail)) {
      setErrors({ forgotEmail: "Valid email enter cheyyi" });
      return;
    }

    setLoading(true);
    setErrors({});
    try {
      const res = await fetch(`${API}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrors({ forgotEmail: data.message || "Email send cheyyaledhu" });
        setLoading(false);
        return;
      }
      setLoading(false);
      setOtpSent(true);
    } catch {
      setErrors({ forgotEmail: "Server ki connect avvaledhu." });
      setLoading(false);
    }
  };

  // ── RESET PASSWORD ────────────────────────────────────
  const handleReset = async () => {
    if (!validateResetForm()) return;

    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: resetToken, // URL params lo vasthe ikkade pass cheyyi
          password: resetPasswords.new,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors({ submit: data.message || "Password reset cheyyaledhu" });
        setLoading(false);
        return;
      }

      setLoading(false);
      setSuccess(true);
    } catch {
      setErrors({ submit: "Server ki connect avvaledhu." });
      setLoading(false);
    }
  };

  // ── REUSABLE ERROR MESSAGE ────────────────────────────
  const ErrorMsg = ({ field }) =>
    errors[field] ? <p className="field-error">{errors[field]}</p> : null;

  // ════════════════════════════════════════════════════
  // ── LANDING ──────────────────────────────────────────
  // ════════════════════════════════════════════════════
  if (screen === "landing")
    return (
      <div className="landing">
        <nav className="navbar">
          <div className="nav-brand">
            <div className="nav-logo">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2.5" />
                <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2.5" />
              </svg>
            </div>
            <span className="nav-title">ZenTrack</span>
          </div>
          <div className="nav-links">
            <button className="btn-ghost" onClick={() => { reset(); setScreen("guest"); }}>
              Try as Guest
            </button>
            <button className="btn-outline" onClick={() => { reset(); setAuthTab("login"); setScreen("auth"); }}>
              Sign In
            </button>
            <button className="btn-solid" onClick={() => { reset(); setAuthTab("register"); setScreen("auth"); }}>
              Get Started
            </button>
          </div>
        </nav>

        <section className="hero">
          <div className="hero-badge">🌿 Your Wellness Companion</div>
          <h1 className="hero-title">
            Track. Reflect.<br />
            <span className="hero-accent">Heal.</span>
          </h1>
          <p className="hero-desc">
            ZenTrack is a complete mental & physical wellness platform — helping you understand your
            patterns, manage stress, and build healthier habits every day.
          </p>
          <div className="hero-buttons">
            <button className="btn-solid btn-lg" onClick={() => { reset(); setAuthTab("register"); setScreen("auth"); }}>
              Start Free Today
            </button>
            <button className="btn-outline btn-lg" onClick={() => { reset(); setScreen("guest"); }}>
              👀 Preview Dashboard
            </button>
          </div>
          <div className="hero-stats">
            {[["10k+", "Active Users"], ["98%", "Satisfaction"], ["6", "Modules"], ["Free", "Always"]].map(
              ([n, l]) => (
                <div className="stat-item" key={l}>
                  <span className="stat-number">{n}</span>
                  <span className="stat-label">{l}</span>
                </div>
              )
            )}
          </div>
        </section>

        <section className="features-section">
          <p className="section-tag">What's inside</p>
          <h2 className="section-title">Everything you need for wellness</h2>
          <div className="features-grid">
            {features.map((f) => (
              <div className="feature-card" key={f.title}>
                <span className="feature-icon">{f.icon}</span>
                <h3 className="feature-name">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="steps-section">
          <p className="section-tag">How it works</p>
          <h2 className="section-title">Simple. Private. Effective.</h2>
          <div className="steps-grid">
            {[
              { n: "01", t: "Create your account", d: "Register in seconds — no credit card needed." },
              { n: "02", t: "Log your wellness", d: "Track mood, health inputs and chat with AI support." },
              { n: "03", t: "Get insights", d: "View analytics and AI feedback on your patterns." },
              { n: "04", t: "Feel better", d: "Use calm games and guided activities to de-stress." },
            ].map((s) => (
              <div className="step-item" key={s.n}>
                <span className="step-number">{s.n}</span>
                <h4 className="step-title">{s.t}</h4>
                <p className="step-desc">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="cta-section">
          <h2 className="cta-title">Ready to start your wellness journey?</h2>
          <p className="cta-desc">Join thousands who track their mental & physical health with ZenTrack.</p>
          <button
            className="btn-solid btn-lg btn-white"
            onClick={() => { reset(); setAuthTab("register"); setScreen("auth"); }}
          >
            Create Free Account
          </button>
        </section>

        <footer className="footer">
          <span>© 2025 ZenTrack. All rights reserved.</span>
          <div className="footer-links">
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Contact</a>
          </div>
        </footer>
      </div>
    );

  // ════════════════════════════════════════════════════
  // ── GUEST ────────────────────────────────────────────
  // ════════════════════════════════════════════════════
  if (screen === "guest")
    return (
      <div className="auth-page">
        <div className="login-box">
          <button className="back-link" onClick={() => setScreen("landing")}>← Back</button>
          <div className="box-icon">👀</div>
          <h2 className="box-title">Preview Mode</h2>
          <p className="box-desc">Explore ZenTrack without an account. Your data won't be saved.</p>
          <div className="guest-list">
            {["View Dashboard", "See Mood Charts", "Try Calm Game", "Explore Chat UI"].map((f) => (
              <div className="guest-item" key={f}>
                <span className="check-icon">✓</span>{f}
              </div>
            ))}
          </div>
          <button className="submit-btn" onClick={handleGuestSubmit} disabled={loading || success}>
            {success ? "✓ Entering Preview..." : loading ? "Loading..." : "Continue as Guest"}
          </button>
          <p className="switch-text">
            Want full access?{" "}
            <button onClick={() => { reset(); setAuthTab("register"); setScreen("auth"); }}>Sign up free</button>
          </p>
        </div>
      </div>
    );

  // ════════════════════════════════════════════════════
  // ── FORGOT PASSWORD ───────────────────────────────────
  // ════════════════════════════════════════════════════
  if (screen === "forgot")
    return (
      <div className="auth-page">
        <div className="login-box">
          <button className="back-link" onClick={() => { setOtpSent(false); reset(); setScreen("auth"); }}>
            ← Back to Login
          </button>
          <div className="box-icon">🔑</div>
          <h2 className="box-title">Forgot Password?</h2>
          <p className="box-desc">Enter your email — we'll send a reset link instantly.</p>

          {!otpSent ? (
            <>
              <div className="field-group">
                <label className="field-label">Email Address</label>
                <input
                  type="email"
                  className={`input-field ${errors.forgotEmail ? "input-error" : ""}`}
                  placeholder="you@example.com"
                  value={forgotEmail}
                  onChange={(e) => { setForgotEmail(e.target.value); setErrors({}); }}
                />
                <ErrorMsg field="forgotEmail" />
              </div>
              <button className="submit-btn" onClick={handleForgot} disabled={loading}>
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </>
          ) : (
            <div className="success-box">
              <div className="success-emoji">📬</div>
              <p className="success-text">
                Reset link sent to <strong>{forgotEmail}</strong>
              </p>
              <p className="success-hint">Check your inbox and follow the instructions.</p>
              <button
                className="submit-btn"
                onClick={() => { reset(); setScreen("reset"); }}
              >
                I got the link → Reset Password
              </button>
            </div>
          )}

          <p className="switch-text">
            Remembered it?{" "}
            <button onClick={() => { setOtpSent(false); reset(); setScreen("auth"); }}>Back to login</button>
          </p>
        </div>
      </div>
    );

  // ════════════════════════════════════════════════════
  // ── RESET PASSWORD ────────────────────────────────────
  // ════════════════════════════════════════════════════
  if (screen === "reset")
    return (
      <div className="auth-page">
        <div className="login-box">
          <button className="back-link" onClick={() => { reset(); setScreen("forgot"); }}>← Back</button>
          <div className="box-icon">🔒</div>
          <h2 className="box-title">Reset Password</h2>
          <p className="box-desc">Choose a new strong password for your account.</p>

          <div className="field-group">
            <label className="field-label">New Password</label>
            <input
              type="password"
              className={`input-field ${errors.newPass ? "input-error" : ""}`}
              placeholder="Min. 8 characters"
              value={resetPasswords.new}
              onChange={(e) => { setResetPasswords({ ...resetPasswords, new: e.target.value }); setErrors({}); }}
            />
            <ErrorMsg field="newPass" />
          </div>

          <div className="field-group">
            <label className="field-label">Confirm Password</label>
            <input
              type="password"
              className={`input-field ${errors.confirmPass ? "input-error" : ""}`}
              placeholder="Repeat your password"
              value={resetPasswords.confirm}
              onChange={(e) => { setResetPasswords({ ...resetPasswords, confirm: e.target.value }); setErrors({}); }}
            />
            <ErrorMsg field="confirmPass" />
          </div>

          {/* Live password rules indicator */}
          <div className="password-rules">
            {[
              { rule: "At least 8 characters", check: resetPasswords.new.length >= 8 },
              { rule: "One uppercase letter", check: /[A-Z]/.test(resetPasswords.new) },
              { rule: "One number", check: /[0-9]/.test(resetPasswords.new) },
            ].map((r) => (
              <div className={`rule-item ${r.check ? "rule-pass" : ""}`} key={r.rule}>
                <span>{r.check ? "✓" : "○"}</span>{r.rule}
              </div>
            ))}
          </div>

          {errors.submit && <p className="field-error error-center">{errors.submit}</p>}

          <button className="submit-btn" onClick={handleReset} disabled={loading || success}>
            {success ? "✓ Password Reset!" : loading ? "Resetting..." : "Reset Password"}
          </button>

          {success && (
            <p className="switch-text" style={{ marginTop: 12 }}>
              <button onClick={() => { reset(); setOtpSent(false); setResetPasswords({ new: "", confirm: "" }); setScreen("auth"); }}>
                → Go to Login
              </button>
            </p>
          )}
        </div>
      </div>
    );


  return (
    <div className="auth-page">
      <div className="login-box">
        <button className="back-link" onClick={() => { reset(); setScreen("landing"); }}>← Back to Home</button>

        <div className="brand-row">
          <div className="brand-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M8 14s1.5 2 4 2 4-2 4-2" />
              <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2.5" />
              <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2.5" />
            </svg>
          </div>
          <span className="brand-name">ZenTrack</span>
        </div>

        <h2 className="box-title">{authTab === "login" ? "Welcome back" : "Create account"}</h2>
        <p className="box-desc">
          {authTab === "login" ? "Sign in to your wellness journey" : "Start tracking your wellness today"}
        </p>

        <div className="tab-row">
          {["login", "register"].map((t) => (
            <button
              key={t}
              className={`tab-btn ${authTab === t ? "tab-active" : ""}`}
              onClick={() => { setAuthTab(t); reset(); setFormData({ name: "", email: "", password: "" }); }}
            >
              {t === "login" ? "Sign In" : "Register"}
            </button>
          ))}
        </div>

        {/* ── GLOBAL SUBMIT ERROR ── */}
        {errors.submit && <p className="field-error error-center">{errors.submit}</p>}

        {/* ══════ LOGIN FORM ══════ */}
        {authTab === "login" && (
          <>
            <div className="field-group">
              <label className="field-label">Email</label>
              <input
                type="email"
                className={`input-field ${errors.email ? "input-error" : ""}`}
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => { setFormData({ ...formData, email: e.target.value }); setErrors({}); }}
              />
              <ErrorMsg field="email" />
            </div>

            <div className="field-group">
              <label className="field-label">Password</label>
              <input
                type="password"
                className={`input-field ${errors.password ? "input-error" : ""}`}
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => { setFormData({ ...formData, password: e.target.value }); setErrors({}); }}
              />
              <ErrorMsg field="password" />
            </div>

            <div className="forgot-row">
              <button
                className="forgot-btn"
                onClick={() => { reset(); setOtpSent(false); setScreen("forgot"); }}
              >
                Forgot password?
              </button>
            </div>

            <button className="submit-btn" onClick={handleSubmit} disabled={loading || success}>
              {success ? "✓ Welcome back!" : loading ? "Signing in..." : "Sign In"}
            </button>

            <div className="or-divider">or</div>

            {/* Google Sign In — real OAuth redirect */}
            <button className="google-btn" onClick={handleGoogleSignIn}>
              <svg width="16" height="16" viewBox="0 0 48 48">
                <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4.5 24 4.5 12.7 4.5 3.5 13.7 3.5 25S12.7 45.5 24 45.5c10.5 0 19.5-8 19.5-19.5 0-1.4-.1-2.7-.4-4z" />
                <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.1 6.5 29.3 4.5 24 4.5c-7.7 0-14.4 4.4-17.7 10.2z" />
                <path fill="#4CAF50" d="M24 45.5c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.3 37 26.8 38 24 38c-5.2 0-9.6-3.5-11.2-8.2l-6.5 5C9.8 41.1 16.5 45.5 24 45.5z" />
                <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.8l6.2 5.2c3.6-3.3 5.8-8.2 5.8-13.5 0-1.4-.1-2.7-.4-4z" />
              </svg>
              Continue with Google
            </button>

            <p className="switch-text">
              No account?{" "}
              <button onClick={() => { setAuthTab("register"); reset(); setFormData({ name: "", email: "", password: "" }); }}>
                Register free
              </button>
            </p>
          </>
        )}

        {/* ══════ REGISTER FORM ══════ */}
        {authTab === "register" && (
          <>
            <div className="field-group">
              <label className="field-label">Full Name</label>
              <input
                type="text"
                className={`input-field ${errors.name ? "input-error" : ""}`}
                placeholder="Your name"
                value={formData.name}
                onChange={(e) => { setFormData({ ...formData, name: e.target.value }); setErrors({}); }}
              />
              <ErrorMsg field="name" />
            </div>

            <div className="field-group">
              <label className="field-label">Email</label>
              <input
                type="email"
                className={`input-field ${errors.email ? "input-error" : ""}`}
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => { setFormData({ ...formData, email: e.target.value }); setErrors({}); }}
              />
              <ErrorMsg field="email" />
            </div>

            <div className="field-group">
              <label className="field-label">Password</label>
              <input
                type="password"
                className={`input-field ${errors.password ? "input-error" : ""}`}
                placeholder="Create a strong password"
                value={formData.password}
                onChange={(e) => { setFormData({ ...formData, password: e.target.value }); setErrors({}); }}
              />
              <ErrorMsg field="password" />
              {/* Live password strength */}
              {formData.password && (
                <div className="password-rules">
                  {[
                    { rule: "8+ characters", check: formData.password.length >= 8 },
                    { rule: "Uppercase letter", check: /[A-Z]/.test(formData.password) },
                    { rule: "Number", check: /[0-9]/.test(formData.password) },
                  ].map((r) => (
                    <div className={`rule-item ${r.check ? "rule-pass" : ""}`} key={r.rule}>
                      <span>{r.check ? "✓" : "○"}</span>{r.rule}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <span className="mood-title">How are you feeling today?</span>
            <div className="mood-grid">
              {moods.map((m) => (
                <button
                  key={m.label}
                  className={`mood-chip ${selectedMood === m.label ? "mood-selected" : ""}`}
                  onClick={() => setSelectedMood(m.label)}
                >
                  {m.emoji} {m.label}
                </button>
              ))}
            </div>

            <button className="submit-btn" onClick={handleSubmit} disabled={loading || success}>
              {success ? "✓ Account Created!" : loading ? "Creating..." : "Create Account"}
            </button>

            <p className="switch-text">
              Have an account?{" "}
              <button onClick={() => { setAuthTab("login"); reset(); setFormData({ name: "", email: "", password: "" }); }}>
                Sign in
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}