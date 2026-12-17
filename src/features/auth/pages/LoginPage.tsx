import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { BrandMark } from "../components/BrandMark";
import { useAuth } from "../hooks/useAuth";

function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (status === "authenticated") return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login(email.trim(), password, rememberMe);
      const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
      navigate(destination || "/dashboard", { replace: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign-in failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-page px-5 py-7 text-ink sm:px-6 sm:py-12">
      <section aria-label="Admin sign in" className="grid min-h-[630px] w-full max-w-[1040px] overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-[0_22px_70px_rgba(31,57,45,0.09),0_3px_12px_rgba(31,57,45,0.03)] md:grid-cols-[0.91fr_1.09fr]">
        <aside className="relative hidden min-h-[630px] flex-col overflow-hidden bg-brand px-10 py-9 text-white md:flex">
          <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-[28%] h-[470px] w-[470px] rounded-full border border-white/10 after:absolute after:-right-6 after:top-10 after:h-[390px] after:w-[390px] after:rounded-full after:border after:border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-6 right-[21%] h-24 w-24 rounded-full bg-white/10" />

          <a className="relative z-10 inline-flex w-fit items-center gap-2.5 font-heading text-[1.375rem] font-extrabold tracking-[-0.07em] text-white no-underline" href="#home" aria-label="Haven home">
            <BrandMark />
            <span>haven<span className="text-[#b4d995]">.</span></span>
          </a>

          <div className="relative z-10 my-auto py-16">
            <span className="flex items-center gap-2 text-xs font-bold tracking-[0.13em] text-white/70"><span className="h-[7px] w-[7px] rounded-full bg-[#c3e69c]" /> HOME SERVICES, MADE SIMPLE</span>
            <h1 className="mb-4 mt-6 font-heading text-[clamp(2.5rem,4.2vw,3.45rem)] font-bold leading-[1.08] tracking-[-0.065em]">Good work<br />starts <em className="text-[#c3e69c] not-italic">at home.</em></h1>
            <p className="max-w-[330px] text-base leading-[1.75] text-white/75">Manage your services, support your team, and keep every home running smoothly.</p>
          </div>

          <div className="relative z-10 flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-sm">
            <span aria-hidden="true" className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[10px] bg-[#c3e69c] text-xl text-[#15583f]">✳</span>
            <div className="grid gap-1"><strong className="text-sm font-semibold">Everything in its place</strong><span className="text-xs text-white/70">Your home services, all in one view.</span></div>
          </div>
          <span className="relative z-10 mt-6 text-xs text-white/55">A little more care in every corner.</span>
        </aside>

        <div className="flex flex-col justify-center px-6 py-8 sm:px-10 md:px-[clamp(40px,7vw,88px)] md:py-[68px]">
          <div className="mb-8 inline-flex w-fit items-center gap-2.5 font-heading text-[1.375rem] font-extrabold tracking-[-0.07em] text-brand md:hidden">
            <BrandMark /><span>haven<span className="text-[#b4d995]">.</span></span>
          </div>
          <div className="mb-8">
            <span className="mb-3 block text-xs font-bold tracking-[0.13em] text-brand">ADMIN PORTAL</span>
            <h2 className="mb-2 font-heading text-[1.75rem] font-bold tracking-[-0.055em] sm:text-2xl">Welcome back</h2>
            <p className="text-sm leading-relaxed text-muted">Sign in to manage your home service operations.</p>
          </div>

          <form className="flex flex-col" onSubmit={handleSubmit}>
            <label className="mb-2 block text-sm font-semibold text-[#30443b]" htmlFor="email">Work email</label>
            <div className="relative mb-[22px] flex items-center">
              <svg className="pointer-events-none absolute left-[15px] z-[1] h-[19px] w-[19px] text-[#97a49c]" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2.5" y="4" width="15" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" /><path d="m3.5 5 6.5 5 6.5-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
              <input className="h-[50px] w-full rounded-[9px] border border-border bg-white pl-[46px] pr-4 text-sm text-ink outline-none transition placeholder:text-[#a0aaa4] focus:border-brand focus:ring-[3px] focus:ring-brand/10" id="email" name="email" type="email" placeholder="you@company.com" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </div>

            <div className="flex items-center justify-between">
              <label className="mb-2 block text-sm font-semibold text-[#30443b]" htmlFor="password">Password</label>
              <a className="text-xs font-semibold text-brand hover:text-brand-dark hover:underline" href="mailto:support@haven.example?subject=Password%20reset">Forgot password?</a>
            </div>
            <div className="relative mb-[22px] flex items-center">
              <svg className="pointer-events-none absolute left-[15px] z-[1] h-[19px] w-[19px] text-[#97a49c]" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="3.5" y="8.5" width="13" height="9" rx="2" stroke="currentColor" strokeWidth="1.5" /><path d="M6.5 8.5V6a3.5 3.5 0 0 1 7 0v2.5M10 12v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
              <input className="h-[50px] w-full rounded-[9px] border border-border bg-white pl-[46px] pr-16 text-sm text-ink outline-none transition placeholder:text-[#a0aaa4] focus:border-brand focus:ring-[3px] focus:ring-brand/10" id="password" name="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} />
              <button className="absolute right-3.5 py-1 pl-2 text-xs font-semibold text-[#718078]" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button>
            </div>

            <label className="mb-[25px] flex w-fit cursor-pointer items-center gap-2.5 text-sm text-[#627168]">
              <input className="peer sr-only" type="checkbox" name="remember" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} />
              <span aria-hidden="true" className="grid h-[18px] w-[18px] place-items-center rounded-[5px] border border-[#ccd7cf] bg-white after:h-[5px] after:w-2 after:rotate-[-45deg] after:border-b-2 after:border-l-2 after:border-white after:content-[''] peer-checked:border-brand peer-checked:bg-brand peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-brand/20" />
              <span>Keep me signed in</span>
            </label>

            <button className="flex h-[51px] items-center justify-center gap-3 rounded-[9px] bg-brand text-sm font-bold text-white shadow-[0_5px_12px_rgba(23,107,82,0.16)] transition hover:-translate-y-px hover:bg-brand-dark disabled:cursor-wait disabled:opacity-70" type="submit" disabled={isSubmitting}>{isSubmitting ? "Signing in…" : "Sign in"} {!isSubmitting && <span aria-hidden="true" className="text-lg font-normal">→</span>}</button>
            {error && <p className="mt-3 text-xs text-[#b7443c]" role="alert">{error}</p>}
          </form>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0ed] pt-5 text-xs text-muted max-[380px]:flex-col max-[380px]:items-start">
            <span className="inline-flex items-center gap-[7px]"><span className="h-[7px] w-[7px] rounded-full bg-[#61a97f]" /> Secure admin access</span>
            <span>Need help? <a className="font-semibold text-brand hover:text-brand-dark hover:underline" href="mailto:support@haven.example">Contact support</a></span>
          </div>
        </div>
      </section>
      <footer className="flex w-full max-w-[1040px] justify-between gap-3 px-1 pt-5 text-xs text-[#9aa59e] max-[380px]:text-[0.6875rem]"><span>© 2026 Haven Home Services</span><span>Thoughtful care, every day.</span></footer>
    </main>
  );
}

export default LoginPage;
