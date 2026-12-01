import { useState, type FormEvent } from "react";
import "./LoginPage.css";

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <path d="M5 15.2 16 6l11 9.2v11a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 26.2v-11Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M12 27v-8h8v8M11 14h.01M21 14h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("Sign-in is ready to connect to your authentication service.");
  };

  return (
    <main className="login-page">
      <section className="login-card" aria-label="Admin sign in">
        <aside className="login-aside">
          <div className="aside-decoration aside-decoration-one" />
          <div className="aside-decoration aside-decoration-two" />
          <a className="brand" href="#home" aria-label="Haven home">
            <BrandMark />
            <span>haven<span className="brand-period">.</span></span>
          </a>

          <div className="aside-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> HOME SERVICES, MADE SIMPLE</span>
            <h1>Good work<br />starts <em>at home.</em></h1>
            <p>Manage your services, support your team, and keep every home running smoothly.</p>
          </div>

          <div className="service-note">
            <span className="service-note-icon" aria-hidden="true">✳</span>
            <div>
              <strong>Everything in its place</strong>
              <span>Your home services, all in one view.</span>
            </div>
          </div>
          <span className="aside-caption">A little more care in every corner.</span>
        </aside>

        <div className="login-content">
          <div className="mobile-brand brand">
            <BrandMark /><span>haven<span className="brand-period">.</span></span>
          </div>
          <div className="login-heading">
            <span className="login-kicker">ADMIN PORTAL</span>
            <h2>Welcome back</h2>
            <p>Sign in to manage your home service operations.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <label className="field-label" htmlFor="email">Work email</label>
            <div className="input-wrap">
              <svg className="input-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <rect x="2.5" y="4" width="15" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <path d="m3.5 5 6.5 5 6.5-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
              <input id="email" name="email" type="email" placeholder="you@company.com" autoComplete="username" required />
            </div>

            <div className="password-label-row">
              <label className="field-label" htmlFor="password">Password</label>
              <a className="text-link" href="mailto:support@haven.example?subject=Password%20reset">Forgot password?</a>
            </div>
            <div className="input-wrap">
              <svg className="input-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <rect x="3.5" y="8.5" width="13" height="9" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <path d="M6.5 8.5V6a3.5 3.5 0 0 1 7 0v2.5M10 12v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input id="password" name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" autoComplete="current-password" required minLength={8} />
              <button className="password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label className="remember-option">
              <input type="checkbox" name="remember" />
              <span className="custom-checkbox" aria-hidden="true" />
              <span>Keep me signed in</span>
            </label>

            <button className="sign-in-button" type="submit">
              Sign in <span aria-hidden="true">→</span>
            </button>
            {message && <p className="form-message" role="status">{message}</p>}
          </form>

          <div className="login-footer">
            <span className="secure-indicator"><span /> Secure admin access</span>
            <span>Need help? <a className="text-link" href="mailto:support@haven.example">Contact support</a></span>
          </div>
        </div>
      </section>
      <footer className="page-footer"><span>© 2026 Haven Home Services</span><span>Thoughtful care, every day.</span></footer>
    </main>
  );
}

export default LoginPage;
