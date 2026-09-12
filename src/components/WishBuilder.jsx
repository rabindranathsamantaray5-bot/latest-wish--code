"use client";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { createWish } from "@/lib/wish.functions";
import { getAuthHeaders } from "@/lib/auth-client";
import {
  ArrowRight, Check, Copy, ExternalLink, ImageIcon, Loader2, MessageCircle, Play,
  Mic, Music2, Shield, Sparkles, Volume2, Wand2, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaPicker } from "@/components/MediaPicker";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

/* ---------------- Wish Builder Dialog ---------------- */
const THEME_MAP = {
  "Birthday Celebration": "birthday",
  "Anniversary Wishes": "anniversary",
  "Independence Day": "festivall",
  "Wedding Invitation": "wedding",
  "Christmas Wishes": "christmas",
  "Baby Shower": "baby",
  "New Year 2025": "newyear",
  "Grand Opening": "invitation",
  "Secret Story": "secret-story",
};

const MUSIC_TRACKS = [
  { id: "none", label: "No music", url: "" },
  {
    id: "celebration",
    label: "ðŸŽ‰ Celebration",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
  },
  {
    id: "romantic",
    label: "ðŸ’— Romantic",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  },
  {
    id: "peacefull",
    label: "ðŸŒ¸ Peacefull",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  },
  {
    id: "festive",
    label: "âœ¨ Festive",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  },
  {
    id: "dreamy",
    label: "ðŸŒ™ Dreamy",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
  },
];

// Client-side image resize -> base64 JPEG (max 800px, quality 0.75)
const fileToResizedDataURL = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const max = 800;
        let { width, height } = img;
        if (width > height && width > max) {
          height = height * (max / width);
          width = max;
        } else if (height > max) {
          width = width * (max / height);
          height = max;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const WishBuilder = ({ open, onClose, template }) => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(() => {
    const defaultForm = {
      recipient: "", from: "", title: "", message: "", tone: "warm and heartfelt",
      details: "", photos: [], music: "", musicUrl: "", password: "",
      cover: "", eventDate: "", video: "", slug: "", narration: "", voice: "nova"
    };
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("wish_draft_" + (template?.id || ""));
        if (saved) return { ...defaultForm, ...JSON.parse(saved) };
      } catch (e) {}
    }
    return defaultForm;
  });

  useEffect(() => {
    if (form.recipient || form.message || form.photos.length) {
      localStorage.setItem("wish_draft_" + (template?.id || ""), JSON.stringify(form));
    }
  }, [form, template?.id]);

  const clearDraft = () => {
    localStorage.removeItem("wish_draft_" + (template?.id || ""));
  };
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [coverLoading, setCoverLoading] = useState(false);
  const [narrLoading, setNarrLoading] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [publishError, setPublishError] = useState("");
  const [copied, setCopied] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    if (open) {
      setStep(1);
      setResult(null);
      setPublishError("");
      setForm({
        recipient: "",
        from: "",
        title: template?.label || "",
        message: "",
        tone: "warm and heartfelt",
        details: "",
        photos: [],
        music: "",
        musicUrl: "",
        password: "",
        cover: "",
        eventDate: "",
        video: "",
        slug: "",
        narration: "",
        voice: "nova",
      });
    }
  }, [open, template]);

  const upd = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));
  const theme = THEME_MAP[template?.title] || "birthday";
  const occasion = template?.title || "Birthday";
  const isSecretStory = theme === "secret-story";

  const onPickFiles = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 6 - form.photos.length);
    if (!files.length) return;
    setUploading(true);
    try {
      const results = await Promise.all(files.map((f) => fileToResizedDataURL(f)));
      upd("photos", [...form.photos, ...results].slice(0, 6));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };
  const removePhoto = (i) =>
    upd(
      "photos",
      form.photos.filter((_, idx) => idx !== i),
    );

  const onPickCover = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      upd("cover", await fileToResizedDataURL(file));
    } catch {
      toast.error("Could not add this image. Please try another file.");
    }
  };

  const generateCover = async () => {
    setCoverLoading(true);
    try {
      const r = await fetch("/api/wishes/cover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occasion, recipient: form.recipient, theme }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Cover generation failed");
      if (d.image) upd("cover", d.image);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cover generation failed");
    } finally {
      setCoverLoading(false);
    }
  };

  const generateAI = async () => {
    setAiLoading(true);
    try {
      const r = await fetch("/api/wishes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.recipient,
          occasion,
          tone: form.tone,
          from: form.from,
          details: form.details,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Message generation failed");
      if (d.message) upd("message", d.message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Message generation failed");
    } finally {
      setAiLoading(false);
    }
  };

  const generateNarration = async () => {
    if (!form.message?.trim()) return;
    setNarrLoading(true);
    try {
      if (!("speechSynthesis" in window))
        throw new Error("Voice preview is not supported by this browser");
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(form.message);
      const voices = window.speechSynthesis.getVoices();
      utterance.voice = voices.find((voice) => voice.lang.startsWith("en")) || null;
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Voice preview failed");
    } finally {
      setNarrLoading(false);
    }
  };

  const onPickVideo = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Video is too large. Please upload a file under 5MB.");
      return;
    }
    setVideoLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = (ev) => {
        upd("video", ev.target.result);
        setVideoLoading(false);
      };
      reader.onerror = () => setVideoLoading(false);
      reader.readAsDataURL(file);
    } catch {
      setVideoLoading(false);
    }
  };

  const createWishFn = useServerFn(createWish);

  const uploadToStorage = async (dataUrl) => {
    if (!dataUrl || !dataUrl.startsWith("data:")) return dataUrl;
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const ext = blob.type.split("/")[1] || "bin";
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${ext}`;
      const { error } = await supabase.storage.from("wish-media").upload(fileName, blob, { contentType: blob.type });
      if (error) throw error;
      const { data } = supabase.storage.from("wish-media").getPublicUrl(fileName);
      return data.publicUrl;
    } catch (err) {
      console.warn("Storage upload failed, falling back to raw data", err);
      return dataUrl;
    }
  };

  const publish = async () => {
    if (isSecretStory && !/^\d{4,8}$/.test(form.password)) {
      setPublishError("Secret Story needs a 4 to 8 digit PIN before it can be published.");
      return;
    }
    setLoading(true);
    setPublishError("");
    try {
      const musicUrl =
        form.musicUrl.trim() || MUSIC_TRACKS.find((t) => t.id === form.music)?.url || "";
      const d = await createWishFn({
        data: { ...form, music: musicUrl, theme, templateId: template?.id || null },
        headers: await getAuthHeaders(),
      });

      if (d.error) {
        setPublishError(d.error || "Unable to publish. Try again.");
        return;
      }

      if (d.url) {
        const record = {
          id: d.id,
          url: d.url,
          fullUrl: `${window.location.origin}${d.url}`,
          title: form.title || template?.label || "A Wish",
          theme,
          recipient: form.recipient,
          hasPassword: !!form.password,
          createdAt: new Date().toISOString(),
        };
        try {
          const existing = JSON.parse(localStorage.getItem("wc-my-wishes") || "[]");
          localStorage.setItem("wc-my-wishes", JSON.stringify([record, ...existing].slice(0, 30)));
          window.dispatchEvent(new Event("wc-wishes-updated"));
        } catch {}
        setResult(record);
        setStep(4);
      }
    } catch (err) {
      setPublishError(err.message || "Unable to publish. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(result.fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const shareWA = () =>
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`I made a special wish for you! ${result.fullUrl}${form.password ? ` (password: ${form.password})` : ""}`)}`,
      "_blank",
    );

  const previewMusic = (trackId) => {
    upd("music", trackId);
    upd("musicUrl", "");
    const url = MUSIC_TRACKS.find((t) => t.id === trackId)?.url;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (!url) return;
    if (!audioRef.current) audioRef.current = new Audio();
    audioRef.current.src = url;
    audioRef.current.volume = 0.4;
    audioRef.current.play().catch(() => {});
  };
  useEffect(
    () => () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    },
    [],
  );
  useEffect(() => {
    if (!open && audioRef.current) {
      audioRef.current.pause();
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="premium-builder w-[calc(100%-1rem)] max-w-[760px] max-h-[92svh] gap-0 overflow-hidden rounded-[28px] border border-white/80 bg-[#fffdfc] p-0 shadow-[0_35px_110px_-35px_rgba(59,28,88,.5)] sm:w-[calc(100%-2rem)] sm:rounded-[34px]">
        <style>{`.premium-builder input,.premium-builder textarea,.premium-builder select{border-radius:14px!important;border:1px solid #e8e0f0!important;background:#fff!important;color:#261b35!important;box-shadow:0 4px 14px rgba(68,37,88,.055)!important}.premium-builder input::placeholder,.premium-builder textarea::placeholder{color:#a398af!important}.premium-builder input:focus,.premium-builder textarea:focus,.premium-builder select:focus{border-color:#a855f7!important;box-shadow:0 0 0 4px rgba(168,85,247,.12)!important}.premium-builder label{color:#352a45!important;font-weight:700;letter-spacing:.01em}.premium-builder .text-slate-400{color:#8e839b!important}.premium-builder .text-slate-500{color:#746a80!important}.premium-builder .text-slate-700{color:#352a45!important}.premium-builder>button:last-child{top:1.15rem!important;right:1.15rem!important;width:2.5rem!important;height:2.5rem!important;border:1px solid rgba(255,255,255,.9)!important;border-radius:9999px!important;background:rgba(255,255,255,.78)!important;color:#795b86!important;opacity:1!important;box-shadow:0 8px 20px rgba(119,74,139,.16)!important;backdrop-filter:blur(10px);transition:transform .28s cubic-bezier(.2,.8,.2,1),background .28s ease,color .28s ease,box-shadow .28s ease!important}.premium-builder>button:last-child:hover{background:linear-gradient(135deg,#fff1f7,#f3e8ff)!important;color:#c02670!important;box-shadow:0 12px 26px rgba(192,38,112,.24)!important;transform:rotate(90deg) scale(1.08)}.premium-builder>button:last-child:active{transform:rotate(90deg) scale(.93)}.premium-builder>button:last-child:focus-visible{outline:0!important;box-shadow:0 0 0 4px rgba(217,70,139,.22),0 12px 26px rgba(192,38,112,.24)!important}.premium-builder>button:last-child svg{width:1.1rem;height:1.1rem;stroke-width:2.4}@media(max-width:520px){.premium-builder .builder-grid{grid-template-columns:1fr}.premium-builder>button:last-child{top:.8rem!important;right:.8rem!important}}`}</style>
        <div className="relative overflow-hidden border-b border-[#eee4f3] bg-[radial-gradient(circle_at_88%_8%,rgba(255,177,118,.24),transparent_25%),radial-gradient(circle_at_14%_110%,rgba(186,139,255,.2),transparent_40%),linear-gradient(135deg,#fff8fc_0%,#fbf7ff_55%,#fffaf3_100%)] p-5 sm:p-7">
          <div className="absolute -right-12 -top-14 h-40 w-40 rounded-full border-[22px] border-pink-300/25" />
          <div className="flex items-center gap-3">
            <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#6d4aff] via-[#a855f7] to-[#ff5fa2] text-white shadow-[0_12px_25px_-8px_rgba(168,85,247,.7)]">
              <Wand2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="font-display text-[22px] font-bold leading-none tracking-tight text-[#21162e] sm:text-[26px]">
                Create Your Wish
              </DialogTitle>
              <div className="mt-1 text-xs font-medium text-[#806f8f]">
                {occasion} <span className="mx-1 text-pink-400">Â·</span> 3 quick steps
              </div>
            </div>
          </div>
          <div className="relative mt-7 grid grid-cols-3 gap-2 sm:gap-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="relative flex flex-col items-center">
                <div
                  className={
                    step >= n
                      ? "grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#ff5fa2] via-[#b145ff] to-[#6d4aff] text-xs font-extrabold text-white shadow-[0_8px_24px_rgba(192,65,255,.35)] transition-all"
                      : "grid h-10 w-10 place-items-center rounded-full border border-[#e6ddec] bg-white/80 text-xs font-extrabold text-[#8b8097] shadow-sm transition-all"
                  }
                >
                  {step > n || step === 4 ? <Check className="w-4 h-4" /> : n}
                </div>
                <span
                  className={`mt-2.5 text-[10px] font-extrabold uppercase tracking-[.12em] ${step === n || (n === 3 && step >= 3) ? "text-[#783de0]" : "text-[#978ca1]"}`}
                >
                  {n === 1 ? "Details" : n === 2 ? "Message" : "Publish"}
                </span>
                {n < 3 && (
                  <span
                    className={
                      step > n || step === 4
                        ? "absolute left-[calc(50%+25px)] top-5 h-[2px] w-[calc(100%-50px)] bg-gradient-to-r from-[#ff5fa2] to-[#6d4aff]"
                        : "absolute left-[calc(50%+25px)] top-5 h-[2px] w-[calc(100%-50px)] bg-[#e8e1ed]"
                    }
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="max-h-[calc(92svh-178px)] overflow-y-auto bg-[radial-gradient(circle_at_100%_0%,rgba(234,210,255,.34),transparent_25%),linear-gradient(180deg,#fffdfd_0%,#fbf8ff_100%)] p-4 sm:max-h-[calc(92svh-194px)] sm:p-7">
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex items-center gap-3 rounded-2xl border border-[#ede3f2] bg-white/80 px-4 py-3 shadow-sm">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-pink-100 to-violet-100 text-[11px] font-extrabold text-[#9e4d9c]">
                  01
                </span>
                <div>
                  <div className="text-sm font-bold text-[#352a45]">Personalize the moment</div>
                  <div className="text-[11px] text-[#8e839b]">
                    Start with the names and a beautiful cover.
                  </div>
                </div>
              </div>
              <div className="builder-grid grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Recipient name</Label>
                  <Input
                    data-testid="builder-recipient"
                    value={form.recipient}
                    onChange={(e) => upd("recipient", e.target.value)}
                    placeholder="e.g. Riya"
                  />
                </div>
                <div>
                  <Label className="text-xs">From (your name)</Label>
                  <Input
                    data-testid="builder-from"
                    value={form.from}
                    onChange={(e) => upd("from", e.target.value)}
                    placeholder="e.g. Amit"
                  />
                </div>
              </div>
              <div className="builder-grid grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Wish title</Label>
                  <Input
                    data-testid="builder-title"
                    value={form.title}
                    onChange={(e) => upd("title", e.target.value)}
                    placeholder={template?.label || "Happy Birthday!"}
                  />
                </div>
                <div>
                  <Label className="text-xs">Event date (optional)</Label>
                  <Input
                    type="datetime-local"
                    value={form.eventDate}
                    onChange={(e) => upd("eventDate", e.target.value)}
                    className="pr-2"
                  />
                </div>
              </div>

              {/* AI Cover Image */}
              <div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <Label className="text-xs">AI-generated cover artwork (optional)</Label>
                  <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
                    <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-purple-200 bg-white px-2 text-center text-[10px] font-semibold text-[#6d4aff] transition hover:border-purple-400 hover:bg-purple-50 sm:h-8 sm:rounded-full sm:px-3 sm:text-[11px]">
                      <ImageIcon className="h-3.5 w-3.5" /> Add from Gallery
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={onPickCover}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={generateCover}
                      disabled={coverLoading}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#ff5fa2] to-[#ff9f43] px-2 text-center text-[10px] font-semibold text-white disabled:opacity-60 sm:h-8 sm:rounded-full sm:px-3 sm:text-[11px]"
                    >
                      {coverLoading ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Sparkles className="w-3 h-3" />
                      )}{" "}
                      <span className="sm:hidden">Generate AI</span>
                      <span className="hidden sm:inline">
                        {form.cover ? "Regenerate with AI" : "Generate with AI"}
                      </span>
                    </button>
                  </div>
                </div>
                <div className="mt-2 aspect-[16/6] overflow-hidden rounded-2xl border border-[#eadff1] bg-[radial-gradient(circle_at_30%_20%,rgba(244,114,182,.18),transparent_35%),linear-gradient(135deg,#f5ecff,#fff0f5)] shadow-inner relative grid place-items-center">
                  {form.cover ? (
                    <img src={form.cover} alt="cover" className="w-full h-full object-cover" />
                  ) : coverLoading ? (
                    <div className="text-center">
                      <Loader2 className="w-6 h-6 mx-auto animate-spin text-purple-500" />
                      <div className="text-[11px] text-slate-500 mt-1">Painting your coverâ€¦</div>
                    </div>
                  ) : (
                    <div className="text-center text-[11px] text-slate-400 px-4">
                      Generate an AI-styled cover, or add your own image from your device gallery.
                    </div>
                  )}
                </div>
              </div>

              {/* Photo Upload */}
              <div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <Label className="text-xs">Photos (up to 6, optional)</Label>
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    {form.photos.length < 6 && (
                      <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-purple-200 bg-white px-3 text-[11px] font-semibold text-[#6d4aff] transition hover:border-purple-400 hover:bg-purple-50">
                        <ImageIcon className="h-3.5 w-3.5" /> Add from Gallery
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={onPickFiles}
                        />
                      </label>
                    )}
                    <span className="text-[11px] text-slate-400">{form.photos.length}/6</span>
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-6 gap-2">
                  {form.photos.map((p, i) => (
                    <div
                      key={i}
                      className="relative aspect-square overflow-hidden rounded-xl border border-[#eadff1] shadow-lg group"
                    >
                      <img src={p} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => removePhoto(i)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white grid place-items-center opacity-0 group-hover:opacity-100"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {form.photos.length < 6 && (
                    <label className="aspect-square rounded-xl border-2 border-dashed border-[#d9c9e6] bg-white grid place-items-center cursor-pointer hover:border-pink-300 hover:bg-pink-50 transition">
                      {uploading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-slate-400" />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={onPickFiles}
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Video Message */}
              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Video message (optional, up to 5MB)</Label>
                  {form.video && (
                    <button
                      onClick={() => upd("video", "")}
                      className="text-[11px] text-rose-500 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="mt-2">
                  {form.video ? (
                    <video
                      src={form.video}
                      controls
                      className="w-full max-h-48 rounded-xl bg-black"
                    />
                  ) : (
                    <label className="flex h-16 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#d9c9e6] bg-white cursor-pointer hover:border-pink-300 hover:bg-pink-50 transition text-xs text-[#756985]">
                      {videoLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      {videoLoading ? "Uploading videoâ€¦" : "Upload a short video message"}
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={onPickVideo}
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  data-testid="builder-step-1-next"
                  onClick={() => setStep(2)}
                  className="h-10 px-5 rounded-full bg-gradient-to-r from-[#6d4aff] to-[#8b5cf6] text-white font-semibold text-sm inline-flex items-center gap-1.5"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-2xl border border-[#ede3f2] bg-white/80 px-4 py-3 shadow-sm">
                <div className="text-sm font-semibold text-[#352a45]">
                  <span className="mr-2 text-pink-300">02</span> Craft your message
                </div>
                <button
                  onClick={generateAI}
                  disabled={aiLoading}
                  className="h-9 px-4 rounded-full bg-gradient-to-r from-[#ff5fa2] to-[#ff9f43] text-white font-semibold text-xs inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {aiLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}{" "}
                  Generate with AI
                </button>
              </div>
              <div className="builder-grid grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Tone</Label>
                  <select
                    value={form.tone}
                    onChange={(e) => upd("tone", e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option>warm and heartfelt</option>
                    <option>funny and playful</option>
                    <option>formal and respectful</option>
                    <option>romantic</option>
                    <option>poetic</option>
                  </select>
                </div>
                <div>
                  <Label className="text-xs">Personal details (optional)</Label>
                  <Input
                    value={form.details}
                    onChange={(e) => upd("details", e.target.value)}
                    placeholder="hobbies, memories, inside jokes..."
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs">Your message</Label>
                <Textarea
                  data-testid="builder-message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => upd("message", e.target.value)}
                  placeholder="Write your wish, or let AI create a first draft above âœ¨"
                  className="bg-white dark:bg-slate-800"
                />
              </div>
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setStep(1)}
                  className="h-10 px-4 rounded-full text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Back
                </button>
                <button
                  data-testid="builder-step-2-next"
                  onClick={() => setStep(3)}
                  disabled={!form.message}
                  className="h-10 px-5 rounded-full bg-gradient-to-r from-[#6d4aff] to-[#8b5cf6] text-white font-semibold text-sm inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#ede3f2] bg-white/80 px-4 py-3 text-sm font-semibold text-[#352a45] shadow-sm">
                <span className="mr-2 text-pink-300">03</span> Final touches & publish
              </div>

              {/* Music */}
              <div className="rounded-2xl border border-[#eadff1] bg-white/75 p-4 shadow-[0_14px_35px_-28px_rgba(86,45,123,.45)]">
                <Label className="text-xs">Background music</Label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {MUSIC_TRACKS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => previewMusic(t.id)}
                      disabled={Boolean(form.musicUrl.trim()) && t.id !== "none"}
                      className={
                        form.music === t.id
                          ? "h-10 rounded-lg border border-transparent bg-gradient-to-r from-[#6d4aff] to-[#8b5cf6] text-xs font-semibold text-white shadow transition"
                          : "h-10 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition hover:border-purple-300 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      }
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="mt-3">
                  <Label className="text-xs">YouTube or Spotify link (optional)</Label>
                  <Input
                    value={form.musicUrl}
                    onChange={(e) => {
                      upd("musicUrl", e.target.value);
                      if (e.target.value.trim()) upd("music", "none");
                    }}
                    placeholder="Paste a YouTube or Spotify track link"
                    className="mt-1 bg-white dark:bg-slate-800"
                  />
                </div>
                <div className="text-[11px] text-slate-400 mt-1.5">
                  Use one music source at a time. A pasted YouTube/Spotify link turns off the
                  built-in tracks; select â€œNo musicâ€ to switch back.
                </div>
              </div>

              {/* Browser voice preview */}
              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Voice Preview (optional)</Label>
                  <button
                    type="button"
                    onClick={generateNarration}
                    disabled={narrLoading || !form.message}
                    className="h-8 px-3 rounded-full bg-gradient-to-r from-[#ff5fa2] to-[#ff9f43] text-white font-semibold text-[11px] inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    {narrLoading ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Volume2 className="w-3 h-3" />
                    )}{" "}
                    Preview Voice
                  </button>
                </div>
                <div className="builder-grid mt-2 grid grid-cols-2 gap-2">
                  <select
                    value={form.voice}
                    onChange={(e) => upd("voice", e.target.value)}
                    className="h-10 px-3 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value="nova">Nova (warm female)</option>
                    <option value="shimmer">Shimmer (bright female)</option>
                    <option value="alloy">Alloy (neutral)</option>
                    <option value="echo">Echo (male)</option>
                    <option value="fable">Fable (British male)</option>
                    <option value="onyx">Onyx (deep male)</option>
                  </select>
                  {form.narration && (
                    <audio src={form.narration} controls className="h-10 w-full" />
                  )}
                </div>
              </div>

              {/* Custom Vanity Slug */}
              <div>
                <Label className="text-xs">Custom link name (optional)</Label>
                <div className="mt-1 flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden">
                  <span className="pl-3 pr-1 text-[13px] text-slate-400 whitespace-nowrap">
                    /wish/
                  </span>
                  <input
                    value={form.slug}
                    onChange={(e) =>
                      upd("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
                    }
                    maxLength={40}
                    placeholder="riya-birthday"
                    className="flex-1 h-10 bg-transparent outline-none text-sm"
                  />
                </div>
                <div className="text-[11px] text-slate-400 mt-1.5">
                  Get a friendly URL like{" "}
                  <b>
                    {typeof window !== "undefined" ? window.location.host : "wishbhejo"}/wish/
                    {form.slug || "riya-birthday"}
                  </b>
                  . Lowercase, numbers, hyphens.
                </div>
              </div>

              {/* Password */}
              <div>
                <Label className="text-xs">
                  {isSecretStory ? "Secret PIN (required)" : "Password protect (optional)"}
                </Label>
                <div className="mt-1 relative">
                  <Input
                    data-testid="builder-password"
                    value={form.password}
                    onChange={(e) =>
                      upd(
                        "password",
                        isSecretStory
                          ? e.target.value.replace(/\D/g, "").slice(0, 8)
                          : e.target.value,
                      )
                    }
                    inputMode={isSecretStory ? "numeric" : undefined}
                    type={isSecretStory ? "password" : undefined}
                    placeholder={isSecretStory ? "4 to 8 digit PIN" : "Leave empty for public wish"}
                  />
                  <Shield className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
                <div className="text-[11px] text-slate-400 mt-1.5">
                  {isSecretStory
                    ? "Recipients enter this PIN on a cinematic unlock screen. Share it separately."
                    : "Only people with this password can open your wish."}
                </div>
              </div>

              {publishError && (
                <div className="p-2 rounded-md bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 text-xs border border-rose-200 dark:border-rose-800/50">
                  {publishError}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setStep(2)}
                  className="h-10 px-4 rounded-full text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Back
                </button>
                <button
                  data-testid="builder-publish"
                  onClick={publish}
                  disabled={loading}
                  className="h-10 px-5 rounded-full bg-gradient-to-r from-[#6d4aff] to-[#8b5cf6] text-white font-semibold text-sm inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}{" "}
                  Publish Wish
                </button>
              </div>
            </div>
          )}

          {step === 4 && result && (
            <div className="rounded-[24px] border border-emerald-100 bg-[radial-gradient(circle_at_50%_0%,rgba(167,243,208,.55),transparent_42%),linear-gradient(180deg,#f0fdf8,#fff)] px-4 py-7 text-center dark:border-emerald-900/50 dark:from-emerald-950/30 dark:to-slate-950 sm:px-7 sm:py-9">
              <div className="mx-auto grid h-[4.5rem] w-[4.5rem] place-items-center rounded-[1.4rem] bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-[0_16px_35px_-10px_rgba(16,185,129,.55)]">
                <Check className="w-8 h-8 text-white" />
              </div>
              <div className="mt-5 text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-600 dark:text-emerald-300">
                Ready to share
              </div>
              <h3 className="mt-2 font-display font-bold text-3xl text-slate-900 dark:text-slate-100">
                Your wish is live! ðŸŽ‰
              </h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Share this unique link where
              </p>

              <div className="mt-5 flex flex-col sm:flex-row items-center gap-4 justify-center">
                <img
                  alt="QR"
                  className="w-36 h-36 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm bg-white p-1.5"
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=0&data=${encodeURIComponent(result.fullUrl)}`}
                />
                <div className="text-left max-w-xs">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Scan or share the link
                  </div>
                  <div className="mt-2 flex items-center gap-2 p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div className="flex-1 truncate text-xs text-slate-600 dark:text-slate-300 pl-2">
                      {result.fullUrl}
                    </div>
                    <button
                      onClick={copyLink}
                      className="h-7 px-3 rounded-full bg-white dark:bg-slate-700 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  {form.password && (
                    <div className="mt-2 p-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 text-[11px] text-amber-800 dark:text-amber-300 inline-flex items-start gap-1.5">
                      <Shield className="w-3 h-3 mt-0.5 shrink-0" />
                      <span>
                        Password: <b>{form.password}</b> â€” share separately with the recipient.
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-center gap-2 flex-wrap">
                <a
                  href={result.url}
                  target="_blank"
                  rel="noreferrer"
                  className="h-10 px-4 rounded-full bg-gradient-to-r from-[#6d4aff] to-[#8b5cf6] text-white font-semibold text-sm inline-flex items-center gap-1.5"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open Wish
                </a>
                <button
                  onClick={shareWA}
                  className="h-10 px-4 rounded-full bg-emerald-500 text-white font-semibold text-sm inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </button>
                <button
                  onClick={onClose}
                  className="h-10 px-4 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};



export default WishBuilder;






