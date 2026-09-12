"use client";
import {  createFileRoute, useParams, Link } from "@tanstack/react-router";
import {  useServerFn } from "@tanstack/react-start";
import {  getWish, unlockWish, getComments, postComment } from "../lib/wish.functions";
import {  usePublicSettings } from "@/components/site/PublicSettingsProvider";

import {  useEffect, useState, useRef } from "react";

import {  motion, AnimatePresence } from "framer-motion";
import { 
  MailOpen,
  Heart,
  Share2,
  Copy,
  Check,
  ArrowLeft,
  Sparkles,
  Lock,
  Loader2,
  Play,
  Pause,
  Volume2,
  Send,
  MessageCircle,
  X,
  ChevronLeft,
  ChevronRight,
  Mic,
  KeyRound,
  Delete,
  Gift,
  Stars,
  Image as ImageIcon,
  Quote,
} from "lucide-react";

const THEMES = {
  birthday: {
    bg: "from-[#3a1145] via-[#6b1f5e] to-[#c53a80]",
    emoji: "🎂",
    title: "Happy Birthday!",
  },
  anniversary: {
    bg: "from-rose-400 via-pink-500 to-red-500",
    emoji: "💐",
    title: "Happy Anniversary",
  },
  wedding: { bg: "from-amber-200 via-rose-300 to-rose-500", emoji: "💒", title: "Wedding Wishes" },
  love: { bg: "from-pink-500 via-rose-500 to-red-500", emoji: "💗", title: "With Love" },
  baby: { bg: "from-sky-300 via-pink-300 to-rose-400", emoji: "👶", title: "Baby Shower" },
  christmas: {
    bg: "from-emerald-700 via-emerald-800 to-emerald-900",
    emoji: "🎄",
    title: "Merry Christmas",
  },
  diwali: { bg: "from-amber-400 via-orange-500 to-red-600", emoji: "🪔", title: "Happy Diwali" },
  newyear: {
    bg: "from-yellow-500 via-orange-600 to-red-700",
    emoji: "🎆",
    title: "Happy New Year",
  },
  festival: {
    bg: "from-fuchsia-400 via-purple-500 to-indigo-600",
    emoji: "🎉",
    title: "Celebrations!",
  },
  invitation: {
    bg: "from-indigo-400 via-violet-500 to-purple-600",
    emoji: "💌",
    title: "You are Invited",
  },
  friendship: {
    bg: "from-orange-300 via-pink-400 to-rose-500",
    emoji: "💛",
    title: "To My Friend",
  },
  "secret-story": {
    bg: "from-[#0d1024] via-[#301a4b] to-[#7b295c]",
    emoji: "✨",
    title: "A Secret Story",
  },
};

/* -------- Slideshow Overlay -------- */
const Slideshow = ({ photos = [], open, onClose }) => {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (!open) return;
    setIdx(0);
    setPlaying(true);
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIdx((i) => (i + 1) % photos.length);
      if (e.key === "ArrowLeft") setIdx((i) => (i - 1 + photos.length) % photos.length);
      if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, photos.length, onClose]);
  useEffect(() => {
    if (!open || !playing) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % photos.length), 3500);
    return () => clearInterval(t);
  }, [open, playing, photos.length]);
  if (!open) return null;
  const next = () => setIdx((i) => (i + 1) % photos.length);
  const prev = () => setIdx((i) => (i - 1 + photos.length) % photos.length);
  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl grid place-items-center">
      <AnimatePresence mode="wait">
        {photos.length > 0 && (
          <motion.img
            key={idx}
            src={photos[idx]}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-[92vw] max-h-[85vh] rounded-2xl shadow-2xl object-contain"
          />
        )}
      </AnimatePresence>
      {/* controls */}
      <button
        onClick={onClose}
        className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 backdrop-blur border border-white/25 text-white grid place-items-center hover:bg-white/25 transition"
      >
        <X className="w-5 h-5" />
      </button>
      <button
        onClick={prev}
        className="absolute left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 backdrop-blur border border-white/25 text-white grid place-items-center hover:bg-white/25 transition"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={next}
        className="absolute right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 backdrop-blur border border-white/25 text-white grid place-items-center hover:bg-white/25 transition"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-full bg-white/15 backdrop-blur border border-white/25 p-1.5 pl-4 text-white">
        <div className="text-sm font-medium tabular-nums">
          {idx + 1} / {photos.length}
        </div>
        <button
          onClick={() => setPlaying((p) => !p)}
          className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 grid place-items-center"
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>
      </div>
      {/* thumb strip */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-2">
        {photos.map((p, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`w-12 h-12 rounded-lg overflow-hidden transition ring-2 ${i === idx ? "ring-white" : "ring-white/20 opacity-60 hover:opacity-100"}`}
          >
            <img src={p} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
};

/* -------- Narration Player -------- */
const NarrationButton = ({ src }) => {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  useEffect(
    () => () => {
      if (audioRef.current) audioRef.current.pause();
    },
    [],
  );
  if (!src) return null;
  const toggle = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(src);
      audioRef.current.onended = () => setPlaying(false);
    }
    if (audioRef.current.paused) {
      audioRef.current.play();
      setPlaying(true);
    } else {
      audioRef.current.pause();
      setPlaying(false);
    }
  };
  return (
    <button
      onClick={toggle}
      className="mt-4 inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white/15 backdrop-blur border border-white/30 hover:bg-white/25 transition text-sm font-medium"
    >
      {playing ? <Pause className="w-4 h-4" /> : <Mic className="w-4 h-4" />}{" "}
      {playing ? "Pause Narration" : "Listen to this wish"}
    </button>
  );
};

/* -------- Password Gate -------- */
const PasswordGate = ({ id, theme, onUnlock }) => {
  const { site } = usePublicSettings();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const t = THEMES[theme] || THEMES.birthday;
  const unlockFn = useServerFn(unlockWish);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const d = await unlockFn({ data: { id, password: pw } });
      if (!d.error) onUnlock(d);
      else setErr(d.error || "Incorrect password");
    } catch {
      setErr("Network error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${t.bg} text-white grid place-items-center p-6 relative overflow-hidden`}
    >
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 max-w-sm w-full rounded-3xl bg-white/15 backdrop-blur-xl border border-white/30 p-8 shadow-2xl text-center"
      >
        <div className="mx-auto w-16 h-16 rounded-2xl bg-white/20 backdrop-blur grid place-items-center border border-white/30 mb-4">
          <Lock className="w-7 h-7" />
        </div>
        <h2
          className="font-bold text-2xl"
          style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}
        >
          Private Wish
        </h2>
        <p className="text-sm text-white/80 mt-1">Enter password to unlock this wish</p>
        <input
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          type="password"
          placeholder="Password"
          className="mt-6 w-full h-11 px-4 rounded-full bg-white/20 backdrop-blur border border-white/30 text-white placeholder:text-white/60 outline-none focus:ring-2 focus:ring-white/60"
        />
        {err && (
          <div className="mt-3 text-sm text-rose-100 bg-rose-500/30 rounded-full px-3 py-1.5 inline-block">
            {err}
          </div>
        )}
        <button
          type="submit"
          disabled={busy || !pw}
          className="mt-5 w-full h-11 rounded-full bg-white text-purple-700 font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg disabled:opacity-60 hover:scale-[1.02] transition"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}{" "}
          Unlock Wish
        </button>
        <Link
          to="/"
          className="mt-4 text-xs text-white/70 hover:text-white inline-flex items-center gap-1 justify-center"
        >
          <ArrowLeft className="w-3 h-3" />
          Back to {site.siteName}
        </Link>
      </motion.form>
    </div>
  );
};

/* -------- Secret Story: cinematic PIN gate -------- */
const SecretStoryGate = ({ id, onUnlock }) => {
  const { site } = usePublicSettings();
  const [stage, setStage] = useState("cover");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const unlockFn = useServerFn(unlockWish);
  const maxDigits = 8;

  const unlock = async (value = pin) => {
    if (!value || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await unlockFn({ data: { id, password: value } });
      if (result.error) {
        setError("Hmm, not quite. Think of the little detail only you both know.");
        setPin("");
        return;
      }
      setStage("unlocked");
      window.setTimeout(() => onUnlock(result), 1250);
    } catch {
      setError("We could not check that code. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const addDigit = (digit) => {
    if (stage !== "pin" || busy || pin.length >= maxDigits) return;
    const next = `${pin}${digit}`;
    setPin(next);
  };

  useEffect(() => {
    const onKey = (event) => {
      if (stage !== "pin" || busy) return;
      if (/^\d$/.test(event.key)) addDigit(event.key);
      if (event.key === "Backspace") setPin((current) => current.slice(0, -1));
      if (event.key === "Escape") setPin("");
      if (event.key === "Enter") unlock();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, busy, pin]);

  return (
    <main className="relative isolate min-h-[100svh] overflow-hidden bg-[#090a1b] px-5 py-6 text-white">
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_14%_18%,rgba(254,143,196,.26),transparent_25%),radial-gradient(circle_at_82%_20%,rgba(136,109,255,.28),transparent_30%),linear-gradient(145deg,#090a1b_0%,#21112f_52%,#100f27_100%)]" />
      <div className="absolute -left-20 top-[30%] -z-10 h-72 w-72 rounded-full bg-pink-500/20 blur-3xl" />
      <div className="absolute -right-20 top-[5%] -z-10 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl" />
      {Array.from({ length: 18 }).map((_, index) => (
        <span
          key={index}
          className="absolute -z-10 h-1 w-1 rounded-full bg-white/70 animate-pulse"
          style={{
            left: `${(index * 29) % 96}%`,
            top: `${8 + ((index * 47) % 82)}%`,
            animationDelay: `${index * 0.18}s`,
          }}
        />
      ))}

      <div className="mx-auto flex min-h-[calc(100svh-3rem)] max-w-md flex-col justify-between py-4">
        <Link
          to="/"
          className="inline-flex w-fit items-center gap-2 text-xs font-semibold tracking-wide text-white/65 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" /> {site.siteName}
        </Link>
        <AnimatePresence mode="wait">
          {stage === "cover" && (
            <motion.section
              key="cover"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.7 }}
              className="text-center"
            >
              <motion.div
                animate={{ y: [0, -10, 0], rotate: [0, 2, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="mx-auto grid h-24 w-24 place-items-center rounded-[2rem] border border-white/30 bg-gradient-to-br from-white/30 to-white/5 shadow-[0_20px_70px_-15px_rgba(240,137,192,.75)] backdrop-blur-xl"
              >
                <Gift className="h-10 w-10 text-pink-100" />
              </motion.div>
              <div className="mt-10 text-[11px] font-bold uppercase tracking-[0.28em] text-pink-200/80">
                A private moment awaits
              </div>
              <h1 className="mt-5 font-display text-5xl font-bold leading-[.96] tracking-tight sm:text-6xl">
                A little something
                <br />
                <span className="bg-gradient-to-r from-pink-300 via-white to-violet-300 bg-clip-text text-transparent">
                  made just for you.
                </span>
              </h1>
              <p className="mx-auto mt-6 max-w-sm text-sm leading-7 text-white/70">
                Take a breath, find a quiet corner, and open this story when you are ready.
              </p>
              <button
                onClick={() => setStage("pin")}
                className="group mt-10 inline-flex h-14 items-center gap-3 rounded-full bg-white px-7 text-sm font-extrabold text-[#31133f] shadow-[0_14px_45px_-12px_rgba(255,255,255,.55)] transition hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Open your surprise{" "}
                <Sparkles className="h-4 w-4 text-[#d63e91] transition group-hover:rotate-12" />
              </button>
              <p className="mt-5 text-xs text-white/45">Made with love · tap to begin</p>
            </motion.section>
          )}
          {stage === "pin" && (
            <motion.section
              key="pin"
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="rounded-[2rem] border border-white/15 bg-white/[0.08] p-6 text-center shadow-2xl backdrop-blur-2xl sm:p-8"
            >
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-pink-400 to-violet-500 shadow-lg">
                <KeyRound className="h-6 w-6" />
              </div>
              <h1 className="mt-6 font-display text-3xl font-bold">
                Something special
                <br />
                is waiting.
              </h1>
              <p className="mt-3 text-sm leading-6 text-white/65">
                Enter the secret code to unlock your story.
              </p>
              <div
                className={`mt-8 flex justify-center gap-3 ${error ? "animate-[shake_.38s_ease-in-out]" : ""}`}
                aria-label={`${pin.length} digits entered`}
              >
                {Array.from({ length: 8 }).map((_, index) => (
                  <span
                    key={index}
                    className={`h-3 w-3 rounded-full border border-white/50 transition ${pin[index] ? "scale-110 bg-pink-300 shadow-[0_0_16px_rgba(249,168,212,.9)]" : "bg-white/10"}`}
                  />
                ))}
              </div>
              <p className="mt-4 min-h-5 text-xs text-pink-200">
                {error || "Hint: a date, a place, or a little shared secret"}
              </p>
              <div className="mx-auto mt-7 grid max-w-[270px] grid-cols-3 gap-3">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
                  <button
                    key={number}
                    onClick={() => addDigit(number)}
                    className="grid h-14 place-items-center rounded-2xl border border-white/10 bg-white/10 text-lg font-bold transition hover:bg-white/25 active:scale-95"
                  >
                    {number}
                  </button>
                ))}
                <button
                  onClick={() => setPin("")}
                  className="grid h-14 place-items-center rounded-2xl text-xs font-bold text-white/55 transition hover:bg-white/10"
                >
                  Clear
                </button>
                <button
                  onClick={() => addDigit(0)}
                  className="grid h-14 place-items-center rounded-2xl border border-white/10 bg-white/10 text-lg font-bold transition hover:bg-white/25 active:scale-95"
                >
                  0
                </button>
                <button
                  onClick={() => setPin((current) => current.slice(0, -1))}
                  aria-label="Remove last digit"
                  className="grid h-14 place-items-center rounded-2xl text-white/70 transition hover:bg-white/10"
                >
                  <Delete className="h-5 w-5" />
                </button>
              </div>
              <button
                onClick={() => unlock()}
                disabled={busy || !pin}
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-xs font-bold text-[#31133f] transition hover:scale-105 disabled:opacity-50"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}{" "}
                Unlock story
              </button>
            </motion.section>
          )}
          {stage === "unlocked" && (
            <motion.section
              key="unlocked"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <motion.div
                animate={{ scale: [1, 1.22, 1], rotate: [0, -10, 0] }}
                transition={{ duration: 1.1, ease: "easeInOut" }}
                className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-pink-300 to-violet-400 shadow-[0_0_90px_rgba(244,114,182,.85)]"
              >
                <Stars className="h-11 w-11" />
              </motion.div>
              <h1 className="mt-8 font-display text-5xl font-bold">
                You found it <span className="text-pink-300">♥</span>
              </h1>
              <p className="mt-4 text-sm text-white/70">Opening your special story…</p>
            </motion.section>
          )}
        </AnimatePresence>
        <p className="text-center text-[11px] text-white/35">
          Protected with care · {site.siteName}
        </p>
      </div>
    </main>
  );
};

const SecretStoryPage = ({ wish }) => {
  const { site } = usePublicSettings();
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [opened, setOpened] = useState(false);
  const memories = (wish.photos || []).slice(0, 6);
  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#fffaf7] text-[#241421]">
      <section className="relative isolate min-h-[92svh] overflow-hidden bg-[#140d26] px-5 pb-16 pt-[max(1.5rem,env(safe-area-inset-top))] text-white">
        <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_18%_15%,rgba(244,114,182,.33),transparent_28%),radial-gradient(circle_at_80%_30%,rgba(167,139,250,.28),transparent_28%),linear-gradient(145deg,#130c25,#2a123a_55%,#101a30)]" />
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-white/70 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> {site.siteName}
          </Link>
          <button
            onClick={copyLink}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 text-xs font-bold backdrop-blur transition hover:bg-white/20"
          >
            {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
            {copied ? "Copied" : "Share"}
          </button>
        </div>
        <div className="mx-auto flex min-h-[74svh] max-w-4xl flex-col justify-end pb-8 pt-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[11px] font-extrabold uppercase tracking-[.28em] text-pink-200"
          >
            A story for {wish.recipient || "someone special"}
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-5 font-display text-[clamp(3.4rem,10vw,7rem)] font-bold leading-[.9] tracking-[-.05em]"
          >
            {wish.title || "Every beautiful story has a beginning."}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22 }}
            className="mx-auto mt-7 max-w-2xl text-base leading-8 text-white/70"
          >
            {wish.message || "A collection of little moments, made with all my heart."}
          </motion.p>
          <motion.div
            animate={{ y: [0, 7, 0] }}
            transition={{ duration: 2.4, repeat: Infinity }}
            className="mx-auto mt-12 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10"
          >
            <ArrowLeft className="h-4 w-4 -rotate-90" />
          </motion.div>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-5 py-20 sm:py-28">
        <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr] md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-[#a64d72]">
              <Stars className="h-4 w-4" /> Chapter one
            </div>
            <h2 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
              The moments
              <br />
              <i className="font-medium text-[#c65d86]">we keep.</i>
            </h2>
            <p className="mt-6 max-w-md text-sm leading-7 text-[#725c69]">
              A few memories that deserve to be revisited, again and again.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {memories.length ? (
              memories.slice(0, 4).map((photo, index) => (
                <motion.button
                  key={photo}
                  onClick={() => setGalleryOpen(true)}
                  whileHover={{ y: -5 }}
                  className={`overflow-hidden rounded-[1.5rem] bg-[#eadde0] shadow-lg ${index === 0 ? "col-span-2 aspect-[16/9]" : "aspect-square"}`}
                >
                  <img
                    src={photo}
                    alt={`Memory ${index + 1}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </motion.button>
              ))
            ) : (
              <div className="col-span-2 grid aspect-[16/9] place-items-center rounded-[1.5rem] border border-dashed border-[#d8bec8] bg-[#fff3f4] text-center text-sm text-[#8b6a78]">
                <ImageIcon className="mb-2 h-6 w-6" />
                <span>Add photos to reveal your memories here.</span>
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="bg-[#2a1633] px-5 py-20 text-white sm:py-28">
        <div className="mx-auto max-w-3xl">
          <div className="text-center text-xs font-bold uppercase tracking-[.2em] text-pink-200">
            Our timeline
          </div>
          <div className="relative mt-12 space-y-10 before:absolute before:bottom-0 before:left-[7px] before:top-1 before:w-px before:bg-white/20">
            {[
              wish.eventDate
                ? new Date(wish.eventDate).toLocaleDateString(undefined, {
                    month: "short",
                    year: "numeric",
                  })
                : "A beautiful day",
              "Today",
              "Always",
            ].map((date, index) => (
              <motion.div
                key={date}
                initial={{ opacity: 0, x: -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative pl-10"
              >
                <span className="absolute left-0 top-1 h-4 w-4 rounded-full border-4 border-[#2a1633] bg-pink-300" />
                <div className="text-xs font-bold uppercase tracking-[.16em] text-pink-200">
                  {date}
                </div>
                <p className="mt-2 font-display text-2xl font-bold">
                  {index === 0
                    ? "The page where this story began."
                    : index === 1
                      ? "Another memory, held close."
                      : "Still writing the next chapter."}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-5 py-20 sm:py-28">
        <div className="rounded-[2rem] border border-[#ead8d3] bg-[#fffdfb] p-8 shadow-[0_25px_80px_-45px_rgba(81,35,58,.45)] sm:p-14">
          <Quote className="h-9 w-9 text-[#e99bb7]" />
          <p className="mt-7 font-display text-3xl font-medium leading-[1.35] text-[#382033] sm:text-4xl">
            {wish.details ||
              "To the person who makes ordinary days feel extraordinary—thank you for being part of my story."}
          </p>
          <div className="mt-10 border-t border-[#f0e1df] pt-6 text-sm font-bold text-[#a64d72]">
            With all my love, {wish.from || "someone who cares"}
          </div>
        </div>
      </section>
      {wish.video && (
        <section className="bg-[#f5e8e7] px-5 py-16">
          <div className="mx-auto max-w-4xl overflow-hidden rounded-[2rem] bg-[#1b1020] shadow-2xl">
            <video
              src={wish.video}
              controls
              playsInline
              poster={wish.cover || undefined}
              className="aspect-video w-full"
            />
          </div>
        </section>
      )}
      <section className="relative overflow-hidden bg-[#1a102b] px-5 py-24 text-center text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(244,114,182,.25),transparent_42%)]" />
        <div className="relative mx-auto max-w-2xl">
          <Heart className="mx-auto h-8 w-8 fill-pink-300 text-pink-300" />
          <h2 className="mt-6 font-display text-5xl font-bold leading-none sm:text-6xl">
            And this is only
            <br />
            <span className="text-pink-300">one chapter.</span>
          </h2>
          <p className="mt-7 text-sm leading-7 text-white/70">
            Thank you for being part of my story.
          </p>
          <p className="mt-4 text-xs font-bold uppercase tracking-[.18em] text-white/50">
            Made with love · {site.siteName}
          </p>
        </div>
      </section>
      <MusicPlayer url={wish.music} />
      <Slideshow photos={memories} open={galleryOpen} onClose={() => setGalleryOpen(false)} />
    </main>
  );
};

const getExternalMusic = (url) => {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace("www.", "");
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id
        ? {
            type: "youtube",
            embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&loop=1&playlist=${id}&playsinline=1`,
            open: url,
          }
        : null;
    }
    if (host.endsWith("youtube.com")) {
      const id =
        parsed.searchParams.get("v") || parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1];
      return id
        ? {
            type: "youtube",
            embed: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&loop=1&playlist=${id}&playsinline=1`,
            open: url,
          }
        : null;
    }
    if (host.endsWith("spotify.com")) {
      const match = parsed.pathname.match(/\/(track|album|playlist|episode)\/([^/?]+)/);
      return match
        ? {
            type: "spotify",
            embed: `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`,
            open: url,
          }
        : null;
    }
  } catch {}
  return null;
};

/* -------- Music Player -------- */
const MusicPlayer = ({ url, autoplay = true }) => {
  const audioRef = useRef(null);
  const external = getExternalMusic(url);
  useEffect(() => {
    if (!url || external) return;
    const a = new Audio(url);
    a.loop = true;
    a.volume = 0.35;
    audioRef.current = a;
    if (autoplay) {
      a.play().catch(() => {});
    }
    return () => {
      a.pause();
      audioRef.current = null;
    };
  }, [url]);
  if (!url) return null;
  if (external) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-px -top-px h-px w-px overflow-hidden opacity-0"
      >
        <iframe
          title={external.type === "spotify" ? "Spotify music player" : "YouTube music player"}
          src={external.embed}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          tabIndex={-1}
          className="h-px w-px border-0"
        />
      </div>
    );
  }
  return null;
};

/* -------- Countdown Timer -------- */
const Countdown = ({ date }) => {
  const [rem, setRem] = useState(null);
  useEffect(() => {
    if (!date) return;
    const target = new Date(date).getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setRem({ d: 0, h: 0, m: 0, s: 0, done: true });
        return;
      }
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setRem({ d, h, m, s, done: false });
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [date]);
  if (!rem) return null;
  const Cell = ({ v, l }) => (
    <div className="flex flex-col items-center">
      <div
        className="min-w-[70px] px-3 h-16 rounded-2xl bg-white/15 backdrop-blur-xl border border-white/30 grid place-items-center font-bold text-3xl tabular-nums"
        style={{ fontFamily: "Georgia,serif" }}
      >
        {String(v).padStart(2, "0")}
      </div>
      <div className="text-[11px] uppercase tracking-wide mt-1.5 opacity-80">{l}</div>
    </div>
  );
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 }}
      className="mt-6"
    >
      <div className="text-center text-sm text-white/80 mb-3">
        {rem.done ? "🎉 The moment is here!" : "Counting down to the big moment"}
      </div>
      <div className="flex items-center justify-center gap-2 sm:gap-3">
        <Cell v={rem.d} l="Days" />
        <Cell v={rem.h} l="Hours" />
        <Cell v={rem.m} l="Mins" />
        <Cell v={rem.s} l="Secs" />
      </div>
    </motion.div>
  );
};

/* -------- Guest Book -------- */
const QUICK_REACTIONS = ["❤️", "🎉", "🌟", "😊", "🥳", "🙏", "🔥", "😍"];
const GuestBook = ({ id, unlockToken }) => {
  const { features, ready: settingsReady } = usePublicSettings();
  const commentsEnabled = !settingsReady || features.commentsEnabled;
  const [comments, setComments] = useState([]);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [postError, setPostError] = useState("");
  const getCommentsFn = useServerFn(getComments);
  const postCommentFn = useServerFn(postComment);
  const load = async () => {
    try {
      const d = await getCommentsFn({ data: { id, unlockToken } });
      setComments(d.comments || []);
    } catch {}
  };
  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [id, unlockToken]);

  const post = async ({ reaction, message }) => {
    if (!commentsEnabled) {
      setPostError("Public comments are currently disabled by the administrator.");
      return;
    }
    setBusy(true);
    setPostError("");
    try {
      const d = await postCommentFn({
        data: {
          id,
          name: name || "Guest",
          message: message ?? msg,
          reaction: reaction || "",
          unlockToken,
        },
      });
      if (d.error) throw new Error(d.error);
      if (d.comment) {
        setComments((prev) => [...prev, d.comment]);
        if (!reaction) setMsg("");
      }
    } catch (error) {
      setPostError(error instanceof Error ? error.message : "Could not post your message");
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="mt-8 rounded-[28px] bg-white/10 backdrop-blur-xl border border-white/30 p-6 shadow-2xl"
    >
      <div
        className="flex items-center gap-2 text-lg font-bold"
        style={{ fontFamily: "Georgia,serif", fontStyle: "italic" }}
      >
        <MessageCircle className="w-5 h-5" /> Guest Book
      </div>
      {!commentsEnabled && (
        <div
          className="mt-3 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white"
          data-testid="comments-disabled"
        >
          New comments and reactions are currently disabled.
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {QUICK_REACTIONS.map((r) => (
          <button
            key={r}
            onClick={() => post({ reaction: r })}
            disabled={busy || !commentsEnabled}
            className="w-10 h-10 rounded-full bg-white/20 backdrop-blur border border-white/30 hover:bg-white/30 transition text-xl grid place-items-center"
          >
            {r}
          </button>
        ))}
      </div>
      {postError && (
        <div className="mt-3 rounded-xl bg-rose-500/20 px-3 py-2 text-sm text-white">
          {postError}
        </div>
      )}
      <div className="mt-4 flex flex-col sm:flex-row gap-2">
        <input
          value={name}
          disabled={!commentsEnabled}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="sm:w-40 h-10 px-3 rounded-full bg-white/20 backdrop-blur border border-white/30 text-white placeholder:text-white/60 outline-none focus:ring-2 focus:ring-white/40 text-sm"
        />
        <input
          value={msg}
          disabled={!commentsEnabled}
          onChange={(e) => setMsg(e.target.value)}
          placeholder="Leave a heartfelt note…"
          maxLength={400}
          onKeyDown={(e) => {
            if (e.key === "Enter" && msg.trim()) post({});
          }}
          className="flex-1 h-10 px-4 rounded-full bg-white/20 backdrop-blur border border-white/30 text-white placeholder:text-white/60 outline-none focus:ring-2 focus:ring-white/40 text-sm"
        />
        <button
          onClick={() => msg.trim() && post({})}
          disabled={busy || !msg.trim() || !commentsEnabled}
          className="h-10 px-4 rounded-full bg-white text-purple-700 font-semibold text-sm inline-flex items-center gap-1.5 disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          Post
        </button>
      </div>

      <div className="mt-5 space-y-2 max-h-64 overflow-y-auto pr-1">
        {comments.length === 0 ? (
          <div className="text-center text-white/70 text-sm py-4">
            Be the first to leave a note ✨
          </div>
        ) : (
          comments
            .slice()
            .reverse()
            .map((c) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-start gap-3 p-3 rounded-2xl bg-white/10 border border-white/20"
              >
                <div className="w-9 h-9 shrink-0 rounded-full bg-gradient-to-br from-white/30 to-white/10 border border-white/30 grid place-items-center font-bold text-sm">
                  {(c.name || "G").charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-sm truncate">{c.name || "Guest"}</div>
                    <div className="text-[10px] text-white/60">
                      {new Date(c.createdAt).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                  {c.message && (
                    <div className="text-sm text-white/95 mt-0.5 whitespace-pre-wrap break-words">
                      {c.message}
                    </div>
                  )}
                  {c.reaction && <div className="text-2xl mt-0.5">{c.reaction}</div>}
                </div>
              </motion.div>
            ))
        )}
      </div>
    </motion.div>
  );
};

/* -------- Wish Page -------- */
function WishPage() {
  const { site } = usePublicSettings();
  const [w, setW] = useState(null);
  const [err, setErr] = useState("");
  const [needsPw, setNeedsPw] = useState(false);
  const [lockedTheme, setLockedTheme] = useState("birthday");
  const [copied, setCopied] = useState(false);
  const [opened, setOpened] = useState(false);
  const [slideOpen, setSlideOpen] = useState(false);

  const getWishFn = useServerFn(getWish);

  // Extract ID from URL for TanStack Router
  const params = useParams({ from: "/wish/$id" });
  const wishId =
    w?.id ||
    params.id ||
    (typeof window !== "undefined" ? window.location.pathname.split("/").pop() : "");

  useEffect(() => {
    async function load() {
      console.log("Wish Viewer - Manually extracted ID:", wishId);

      if (!wishId || wishId === "wish") {
        setErr("Wish ID is missing");
        return;
      }

      try {
        const response = await fetch("/api/public/wish", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id: wishId }),
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`HTTP error! status: ${response.status} - ${errText}`);
        }

        const d = await response.json();
        console.log("Wish fetch result:", d);

        if (d.error) {
          setErr(d.error);
        } else if (d.protected) {
          setLockedTheme(d.theme || "birthday");
          setNeedsPw(true);
        } else {
          setW(d);
        }
      } catch (e) {
        console.error("Wish fetch crash detailed:", e);
        setErr("Failed to load: " + (e.message || "Unknown error"));
      }
    }
    load();
  }, [wishId]);

  // Use id for sub-components

  if (err)
    return (
      <div className="min-h-screen grid place-items-center bg-slate-50 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
        <div className="text-center p-8 bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700">
          <h1 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Oops!</h1>
          <div className="text-sm text-slate-600 dark:text-slate-400 mb-6 max-w-xs mx-auto">
            {typeof err === "string" ? err : JSON.stringify(err)}
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 h-10 px-6 rounded-full bg-purple-600 text-white font-semibold text-sm hover:bg-purple-700 transition shadow-lg shadow-purple-200 dark:shadow-none"
          >
            <ArrowLeft className="w-4 h-4" /> Back home
          </Link>
        </div>
      </div>
    );

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (needsPw && !w)
    return lockedTheme === "secret-story" ? (
      <SecretStoryGate
        id={wishId}
        onUnlock={(d) => {
          setW(d);
          setNeedsPw(false);
        }}
      />
    ) : (
      <PasswordGate
        id={wishId}
        theme={lockedTheme}
        onUnlock={(d) => {
          setW(d);
          setNeedsPw(false);
        }}
      />
    );
  if (!w)
    return (
      <div className="min-h-screen grid place-items-center bg-slate-50 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
        Loading…
      </div>
    );

  if (w.theme === "secret-story") return <SecretStoryPage wish={w} />;

  const t = THEMES[w.theme] || THEMES.birthday;
  const isFuture =
    w.eventDate && new Date(w.eventDate).getTime() > Date.now() - 24 * 60 * 60 * 1000;

  if (!opened) {
    return (
      <div className={`min-h-[100svh] bg-gradient-to-br ${t.bg} grid place-items-center relative overflow-hidden`}>
        <motion.div 
          initial={{ scale: 0.9, y: 20, opacity: 0 }} 
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: "spring" }}
          className="relative z-10 flex flex-col items-center cursor-pointer group"
          onClick={() => setOpened(true)}
        >
          <div className="w-32 h-32 md:w-40 md:h-40 bg-white/20 backdrop-blur-xl border-2 border-white/40 rounded-3xl shadow-2xl flex items-center justify-center transition-transform group-hover:scale-105 group-hover:-rotate-3">
             <MailOpen className="w-12 h-12 md:w-16 md:h-16 text-white" strokeWidth={1.5} />
          </div>
          <div className="mt-8 text-center text-white">
            <h2 className="text-2xl font-serif font-bold tracking-wide mb-2">A special wish for you</h2>
            <p className="opacity-80 text-sm tracking-widest uppercase">Tap to open</p>
          </div>
        </motion.div>
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 20 }).map((_, i) => (
            <span key={i} className="absolute rounded-full bg-white/40" style={{ width: 4+(i%4)*2, height: 4+(i%4)*2, left: `${(i*13)%100}%`, top: `${(i*17)%100}%`, animation: `floaty ${5+(i%5)}s ease-in-out infinite` }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${t.bg} text-white relative overflow-hidden`}
      style={{ backgroundAttachment: "fixed" }}
    >
      {Array.from({ length: 40 }).map((_, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white/70"
          style={{
            width: 4 + (i % 3) * 3,
            height: 4 + (i % 3) * 3,
            left: `${(i * 37) % 100}%`,
            top: `${(i * 53) % 100}%`,
            opacity: 0.4 + (i % 4) * 0.15,
            animation: `floaty ${4 + (i % 5)}s ease-in-out infinite`,
            animationDelay: `${i * 0.1}s`,
          }}
        />
      ))}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />

      <div className="relative z-10 max-w-2xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-white/80 hover:text-white text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> {site.siteName}
          </Link>
          <button
            onClick={copyLink}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-white/20 backdrop-blur border border-white/30 text-sm font-medium hover:bg-white/30 transition"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" /> Copied!
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" /> Share
              </>
            )}
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mt-8 rounded-[36px] bg-white/10 backdrop-blur-xl border border-white/30 shadow-2xl overflow-hidden"
        >
          {w.cover && (
            <motion.div
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="relative w-full aspect-[16/8] overflow-hidden"
            >
              <img src={w.cover} alt="cover" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </motion.div>
          )}
          <div className="p-8 text-center">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, type: "spring" }}
              className="text-[80px] leading-none mb-4"
            >
              {t.emoji}
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-[42px] font-bold leading-tight"
              style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}
            >
              {w.title || t.title}
            </motion.h1>
            {w.recipient && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-2 inline-flex items-center gap-1.5 text-lg font-semibold"
              >
                <Heart className="w-4 h-4 fill-pink-200 text-pink-200" /> {w.recipient}
              </motion.div>
            )}

            {isFuture && <Countdown date={w.eventDate} />}

            {w.video && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="mt-6 rounded-2xl overflow-hidden ring-2 ring-white/40 shadow-lg"
              >
                <video
                  src={w.video}
                  controls
                  playsInline
                  className="w-full max-h-[420px] bg-black"
                />
              </motion.div>
            )}

            {w.photos?.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mt-6"
              >
                <div
                  className={`grid gap-2 ${w.photos.length === 1 ? "grid-cols-1" : w.photos.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}
                >
                  {w.photos.slice(0, 6).map((p, i) => (
                    <motion.button
                      key={i}
                      whileHover={{ scale: 1.03 }}
                      onClick={() => setSlideOpen(true)}
                      className="aspect-square rounded-xl overflow-hidden ring-2 ring-white/40 shadow-lg relative group"
                    >
                      <img src={p} alt="" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition grid place-items-center opacity-0 group-hover:opacity-100">
                        <Play className="w-6 h-6 text-white" />
                      </div>
                    </motion.button>
                  ))}
                </div>
                <button
                  onClick={() => setSlideOpen(true)}
                  className="mt-3 inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-white/15 backdrop-blur border border-white/30 hover:bg-white/25 text-xs font-medium"
                >
                  <Play className="w-3.5 h-3.5" /> Play Slideshow
                </button>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="mt-6"
            >
              <p className="text-white/95 leading-relaxed text-[16px] whitespace-pre-wrap">
                {w.message || "Wishing you all the happiness in the world!"}
              </p>
              {w.details && (
                <p className="mt-4 text-white/80 text-sm leading-relaxed border-t border-white/10 pt-4">
                  {w.details}
                </p>
              )}
            </motion.div>

            <NarrationButton src={w.narration} />

            {w.from && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="mt-6 text-white/80 italic"
              >
                — with love, {w.from}
              </motion.div>
            )}
          </div>
        </motion.div>

        <GuestBook id={wishId} unlockToken={w.unlockToken} />

        <div className="mt-8 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 h-11 rounded-full bg-white text-purple-700 font-semibold text-sm shadow-lg hover:scale-105 transition"
          >
            <Sparkles className="w-4 h-4" /> Create Your Own Wish
          </Link>
          <div className="mt-3 text-white/60 text-xs">
            Powered by {site.siteName} · Viewed {w.views || 1} times
          </div>
        </div>
      </div>

      <MusicPlayer url={w.music} />
      <Slideshow photos={w.photos || []} open={slideOpen} onClose={() => setSlideOpen(false)} />
    </div>
  );
}

import {  z } from "zod";

export const Route = createFileRoute("/wish/$id")({
  component: WishPage,
});






