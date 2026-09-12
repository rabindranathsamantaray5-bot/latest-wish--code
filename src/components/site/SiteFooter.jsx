"use client";
import { Heart, Send, Facebook, Instagram, MessageCircle, Twitter, Youtube } from "lucide-react";
import { SITE, FOOTER_NAV } from "@/lib/site-config";
import { usePublicSettings } from "@/components/site/PublicSettingsProvider";

const SOCIALS = [
  { key: "facebook", i: Facebook, c: "bg-blue-500", label: "Facebook" },
  {
    key: "instagram",
    i: Instagram,
    c: "bg-gradient-to-tr from-fuchsia-500 via-red-500 to-yellow-500",
    label: "Instagram",
  },
  { key: "whatsapp", i: MessageCircle, c: "bg-emerald-500", label: "WhatsApp" },
  { key: "twitter", i: Twitter, c: "bg-sky-500", label: "X (Twitter)" },
  { key: "youtube", i: Youtube, c: "bg-red-500", label: "YouTube" },
];

export function SiteFooter() {
  const { site } = usePublicSettings();
  return (
    <footer data-testid="site-footer" className="relative pt-16 sm:pt-20 pb-8 mt-10 overflow-hidden border-t border-purple-200/40 dark:border-slate-800 bg-transparent">
      {/* Ambient background glows for the footer */}
      <div className="absolute -left-[20%] -top-[20%] w-[50%] h-[50%] rounded-full bg-gradient-to-br from-fuchsia-200/40 to-transparent blur-[100px] pointer-events-none dark:from-fuchsia-900/20" />
      <div className="absolute -right-[20%] -bottom-[20%] w-[50%] h-[50%] rounded-full bg-gradient-to-tl from-blue-200/40 to-transparent blur-[100px] pointer-events-none dark:from-blue-900/20" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none opacity-40 dark:opacity-100" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-12 gap-10 sm:gap-12">
          <div className="col-span-2 lg:col-span-4 pr-0 lg:pr-10">
            <a href="/" className="inline-flex hover:opacity-90 transition-opacity" aria-label={`${site.siteName} home`}>
              <img src="/wishbhejo-logo.webp" alt={site.siteName} className="h-14 w-[200px] object-contain drop-shadow-sm" />
            </a>
            <p className="mt-5 text-[13.5px] text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
              Create beautiful digital wish websites for any occasion in minutes. Celebrate moments,
              share happiness with the people you love.
            </p>
            <div className="mt-8 flex items-center gap-3">
              {SOCIALS.map((s) => {
                const url = SITE.social[s.key];
                const Icon = s.i;
                // Vibrant glossy style for socials
                const base = `relative w-10 h-10 rounded-full flex items-center justify-center text-white overflow-hidden transition-all duration-300 shadow-[0_4px_10px_rgba(0,0,0,0.08)]`;
                const hover = `hover:-translate-y-1.5 hover:shadow-[0_8px_16px_rgba(0,0,0,0.15)]`;
                
                const content = (
                  <>
                    <span className={`absolute inset-0 ${s.c} opacity-90`} />
                    <span className="absolute inset-0 bg-gradient-to-tr from-black/10 to-transparent" />
                    <Icon className="w-[18px] h-[18px] relative z-10" />
                  </>
                );

                return url ? (
                  <a
                    key={s.key}
                    href={url}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={`${site.siteName} on ${s.label}`}
                    className={`${base} ${hover}`}
                  >
                    {content}
                  </a>
                ) : (
                  <span
                    key={s.key}
                    aria-label={`${s.label} — coming soon`}
                    title={`${s.label} — coming soon`}
                    className={`${base} opacity-60 hover:opacity-80 cursor-default`}
                  >
                    {content}
                  </span>
                );
              })}
            </div>
          </div>

          {/* 4 columns: 3 from FOOTER_NAV + 1 Get in touch */}
          <div className="col-span-2 lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_NAV.map((col) => (
              <div key={col.title}>
                <h5 className="font-display font-bold text-slate-900 dark:text-slate-100 text-[15px] tracking-wide">
                  {col.title}
                </h5>
                <ul className="mt-4 space-y-3">
                  {col.items.map((it) => (
                    <li key={it.label}>
                      <a
                        href={it.href}
                        className="text-[13px] font-medium text-slate-600 dark:text-slate-400 hover:text-[#ff5fa2] dark:hover:text-[#ff9f43] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5fa2] rounded"
                      >
                        {it.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <h5 className="font-display font-bold text-slate-900 dark:text-slate-100 text-[15px] tracking-wide">
                Get in touch
              </h5>
              <div className="mt-4 space-y-3">
                <a
                  href={`mailto:${site.supportEmail}`}
                  className="block text-[13px] font-medium text-slate-600 dark:text-slate-400 hover:text-[#00B9F6] transition-colors"
                >
                  {site.supportEmail}
                </a>
                <a
                  href={`tel:${SITE.phoneHref}`}
                  className="block text-[13px] font-medium text-slate-600 dark:text-slate-400 hover:text-[#00B9F6] transition-colors"
                >
                  {SITE.phone}
                </a>
                <a
                  href="/contact"
                  className="mt-4 inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-gradient-to-r from-[#6d4aff] to-[#ff5fa2] text-white text-[13px] font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
                >
                  Contact Us <Send className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-[12px] font-medium text-slate-500 dark:text-slate-500">
            © {new Date().getFullYear()} {site.siteName}. All rights reserved.
          </div>
          <div className="text-[12px] font-medium text-slate-500 dark:text-slate-500 inline-flex items-center gap-1.5 bg-white/50 dark:bg-slate-900/50 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800">
            Made By RNS, With <Heart className="w-3.5 h-3.5 fill-[#ff5fa2] text-[#ff5fa2] animate-pulse" /> In India
          </div>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;

