import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, Sparkles, Smartphone } from "lucide-react";
import { supabase } from "../../integrations/supabase/client";
import { usePublicSettings } from "@/components/site/PublicSettingsProvider";
import { AuthCancelButton } from "@/components/auth/AuthCancelButton";

function LoginPage() {
  const { site } = usePublicSettings();
  const navigate = useNavigate();
  const search = useSearch({ from: "/account/login" });
  const redirect = search.redirect || "/";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const digits = identifier.replace(/\D/g, "");
      const email = /^\+?[\d\s()-]{10,}$/.test(identifier.trim())
        ? `mobile_${digits}@wishbhejo.local`
        : identifier.trim();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
      } else {
        // Successful login
        navigate({ to: redirect });
      }
    } catch (err) {
      setError("Network error");
      setLoading(false);
    }
  };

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
            <Sparkles className="w-3 h-3" /> Sign In
          </div>
          <h1 className="mt-3 font-display font-bold text-[28px] text-slate-900 dark:text-slate-50 leading-tight">
            Welcome back
          </h1>
          <p className="mt-1.5 text-[13px] text-slate-500 dark:text-slate-400">
            Sign in to access your wishes, purchases and profile.
          </p>
        </div>

        <form onSubmit={submit} className="mt-7 space-y-4">
          <Field label="Email or mobile number" icon={identifier.replace(/\D/g, "").length >= 10 ? Smartphone : Mail}>
            <input
              type="text"
              disabled={!hydrated}
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com or +91 98765 43210"
              className="w-full h-12 pl-11 pr-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-[#6d4aff] focus:ring-2 focus:ring-purple-100 outline-none text-[14px] text-slate-900 dark:text-white"
            />
          </Field>
          <Field label="Password" icon={Lock}>
            <input
              type={showPw ? "text" : "password"}
              disabled={!hydrated}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-12 pl-11 pr-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-[#6d4aff] focus:ring-2 focus:ring-purple-100 outline-none text-[14px] text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </Field>

          {error && (
            <div className="text-[12.5px] font-medium text-rose-600 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-900/40 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={submit}
            disabled={loading || !hydrated}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-[#6d4aff] via-[#8b5cf6] to-[#ff5fa2] text-white font-semibold text-[14px] shadow-lg shadow-purple-500/25 disabled:opacity-60 hover:opacity-90 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                Sign In <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="text-center text-[13px] text-slate-600 dark:text-slate-400 pt-2">
            New to {site.siteName}?{" "}
            <Link
              to="/account/register"
              search={{ redirect }}
              className="font-semibold text-[#6d4aff] hover:underline"
            >
              Create an account
            </Link>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

const Field = ({ label, icon: Icon, children }) => (
  <div>
    <label className="text-[12px] font-semibold text-slate-700 dark:text-slate-300">{label}</label>
    <div className="mt-1.5 relative">
      <Icon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
      {children}
    </div>
  </div>
);

import { z } from "zod";

export const Route = createFileRoute("/account/login")({
  component: LoginPage,
  validateSearch: (search) =>
    z
      .object({
        redirect: z.string().optional(),
      })
      .parse(search),
});
