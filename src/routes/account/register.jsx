import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Loader2, Sparkles, Smartphone, ShieldCheck, ChevronDown } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import { usePublicSettings } from "@/components/site/PublicSettingsProvider";
import { AuthCancelButton } from "@/components/auth/AuthCancelButton";
import { registerWithMobile } from "@/lib/auth-supabase.functions";

function RegisterPage() {
  const search = useSearch({ from: "/account/register" });
  const navigate = useNavigate();
  const redirect = search.redirect || "/";
  const { site, features, ready: settingsReady } = usePublicSettings();

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [method, setMethod] = useState("email");
  const [countryCode, setCountryCode] = useState("+91");
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!features.registrationEnabled) {
      setError("New account registration is currently disabled by the administrator.");
      return;
    }
    // Supabase has one browser session for both the customer and admin areas.
    // Do not let a public signup replace an authenticated admin's session.
    const {
      data: { session: existingSession },
    } = await supabase.auth.getSession();
    if (existingSession) {
      setError("You are already signed in. Please log out before creating another account.");
      return;
    }
    if (!/^[\p{L}][\p{L}\s.'-]{1,59}$/u.test(form.name.trim())) {
      setError("Enter a valid full name using letters only.");
      return;
    }
    if (!form.password || (method === "email" ? !form.email.trim() : form.phone.length !== 10)) {
      setError(method === "email" ? "Please complete your name, email and password." : "Enter a valid mobile number and password.");
      return;
    }
    setOtpStep(true);
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    if (otp !== "1234") {
      setError("Incorrect demo OTP. Please enter 1234.");
      return;
    }
    setLoading(true);
    try {
      const phoneDigits = form.phone;
      if (method === "mobile") {
        await registerWithMobile({
          data: { name: form.name.trim(), phone: phoneDigits, countryCode, password: form.password },
        });
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: `mobile_${phoneDigits}@wishbhejo.local`,
          password: form.password,
        });
        if (signInError) throw signInError;
        navigate({ to: redirect, replace: true });
        return;
      }

      const { data, error: authError } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: { data: { full_name: form.name } },
      });

      if (authError) {
        setError(
          authError.message.includes("rate limit")
            ? "Too many signup emails were requested. Please wait a few minutes and try again."
            : authError.message,
        );
      } else {
        if (data.session) {
          navigate({ to: redirect, replace: true });
        } else {
          setSuccess("Account created. Check your email and confirm the link before signing in.");
        }
      }
    } catch (err) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  const inp =
    "w-full h-12 pl-11 pr-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-[#6d4aff] focus:ring-2 focus:ring-purple-100 outline-none text-[14px] text-slate-900 dark:text-white transition-all";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-transparent px-4 py-10">

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-[440px] rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-white dark:border-slate-800 shadow-2xl p-8"
      >
        <AuthCancelButton />
        <Link to="/" className="inline-flex">
          <img src="/wishbhejo-logo.webp" alt={site.siteName} className="h-14 w-[200px] object-contain" />
        </Link>

        <div className="mt-8">
          <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-900/30 text-[#6d4aff]">
            <Sparkles className="w-3 h-3" /> Get Started
          </div>
          <h1 className="mt-3 font-display font-bold text-[28px] text-slate-900 dark:text-slate-50 leading-tight">
            Create your account
          </h1>
          <p className="mt-1.5 text-[13px] text-slate-500 dark:text-slate-400">
            Save your wishes, unlock premium templates, and manage everything in one place.
          </p>
        </div>

        <form onSubmit={otpStep ? verifyOtp : submit} className="mt-7 space-y-4">
          {settingsReady && !features.registrationEnabled && (
            <div
              className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800"
              data-testid="registration-disabled"
            >
              New registrations are currently disabled. Existing users can still sign in.
            </div>
          )}
          {!otpStep && <>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100/80 p-1 dark:bg-slate-800">
            {[["email", "Email", Mail], ["mobile", "Mobile", Smartphone]].map(([value, label, Icon]) => (
              <button key={value} type="button" onClick={() => { setMethod(value); setError(""); }} className={`h-9 rounded-lg text-xs font-bold transition inline-flex items-center justify-center gap-1.5 ${method === value ? "bg-white text-[#6d4aff] shadow-sm dark:bg-slate-700" : "text-slate-500 dark:text-slate-400"}`}>
                <Icon className="h-3.5 w-3.5" /> {label}
              </button>
            ))}
          </div>
          <F label="Full name" icon={User}>
            <input
              required
              disabled={!hydrated}
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value.replace(/[^\p{L}\s.'-]/gu, "").slice(0, 60) })
              }
              placeholder="Priya Sharma"
              maxLength={60}
              autoComplete="name"
              className={inp}
            />
          </F>
          {method === "email" ? (
            <F label="Email" icon={Mail}>
              <input type="email" disabled={!hydrated} required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className={inp} />
            </F>
          ) : (
            <F label="Mobile number">
              <div className="flex h-12 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 shadow-sm transition focus-within:border-[#6d4aff] focus-within:bg-white focus-within:ring-4 focus-within:ring-purple-100 dark:border-slate-700 dark:bg-slate-800 dark:focus-within:bg-slate-800 dark:focus-within:ring-purple-900/40">
                <div className="relative w-[112px] shrink-0 border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    aria-label="Country code"
                    className="h-full w-full appearance-none bg-transparent px-3 pr-7 text-xs font-bold text-slate-700 outline-none dark:text-slate-200"
                  >
                    <option value="+91">IN +91</option>
                    <option value="+1">US +1</option>
                    <option value="+44">UK +44</option>
                    <option value="+971">AE +971</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
                <input
                  type="tel"
                  disabled={!hydrated}
                  required
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  autoComplete="tel-national"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
                  placeholder="10-digit mobile number"
                  className="min-w-0 flex-1 bg-transparent px-3 text-[14px] text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">Enter a 10-digit mobile number.</p>
            </F>
          )}
          <F label="Password" icon={Lock}>
            <input
              type={showPw ? "text" : "password"}
              disabled={!hydrated}
              required
              minLength={6}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters"
              className={`${inp} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </F>
          </>}

          {otpStep && (
            <div className="rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50 to-pink-50 p-5 text-center dark:border-purple-900/50 dark:from-purple-950/30 dark:to-slate-900">
              <div className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#6d4aff] to-[#ff5fa2] text-white shadow-lg shadow-purple-500/30"><ShieldCheck className="h-5 w-5" /></div>
              <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">Verify your account</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">Enter the 4-digit code sent to your {method === "email" ? "email" : "mobile number"}.</p>
              <input autoFocus inputMode="numeric" maxLength={4} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="• • • •" className="mt-4 h-14 w-full rounded-xl border border-purple-200 bg-white text-center text-xl font-bold tracking-[0.6em] text-[#6d4aff] outline-none focus:ring-4 focus:ring-purple-200 dark:bg-slate-800 dark:border-purple-900" />
              <p className="mt-3 text-[11px] font-semibold text-purple-600 dark:text-purple-300">Demo code: 1234</p>
              <button type="button" onClick={() => { setOtpStep(false); setOtp(""); setError(""); }} className="mt-3 text-xs font-semibold text-slate-500 hover:text-[#6d4aff]">Change details</button>
            </div>
          )}

          {error && (
            <div className="text-[12.5px] font-medium text-rose-600 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-900/40 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
          {success && (
            <div
              role="status"
              className="text-[12.5px] font-medium text-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-900/40 rounded-lg px-3 py-2"
            >
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={
              loading ||
              Boolean(success) ||
              !hydrated ||
              !settingsReady ||
              !features.registrationEnabled
            }
            className="w-full h-12 rounded-xl bg-gradient-to-r from-[#6d4aff] via-[#8b5cf6] to-[#ff5fa2] text-white font-semibold text-[14px] shadow-lg shadow-purple-500/25 disabled:opacity-60 hover:opacity-90 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                {otpStep ? "Verify & Create Account" : "Create Account"} <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="text-center text-[13px] text-slate-600 dark:text-slate-400 pt-2">
            Already have an account?{" "}
            <Link
              to="/account/login"
              search={{ redirect }}
              className="font-semibold text-[#6d4aff] hover:underline"
            >
              Sign in
            </Link>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

const F = ({ label, icon: Icon, children }) => (
  <div>
    <label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">{label}</label>
    <div className="mt-1.5 relative">
      {Icon && <Icon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />}
      {children}
    </div>
  </div>
);

import { z } from "zod";

export const Route = createFileRoute("/account/register")({
  component: RegisterPage,
  validateSearch: (search) =>
    z
      .object({
        redirect: z.string().optional(),
      })
      .parse(search),
});
