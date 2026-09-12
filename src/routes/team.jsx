import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Github, Heart, Linkedin, Mail, Sparkles, UsersRound } from "lucide-react";
import { ContentSection, PublicPage } from "@/components/site/PublicPage";
import { SITE } from "@/lib/site-config";

const TEAM = [
  {
    name: SITE.founder,
    role: "Founder · Full-stack Developer & Designer",
    initials: "RS",
    accent: "from-violet-600 via-purple-500 to-fuchsia-500",
    glow: "bg-purple-500/35",
    note: "Building the product, brand and little details that make every WishBhejo moment feel personal.",
  },
  {
    name: "Sasmita Ghadai",
    role: "Backend Developer",
    initials: "SG",
    accent: "from-orange-400 via-rose-500 to-pink-600",
    glow: "bg-pink-500/35",
    note: "Creating the reliable, secure systems that make every celebration effortless behind the scenes.",
  },
  {
    name: "Ashisha Patra",
    role: "Frontend Developer",
    initials: "AP",
    accent: "from-sky-500 via-cyan-500 to-emerald-400",
    glow: "bg-cyan-500/35",
    note: "Transforming thoughtful ideas into warm, intuitive experiences that feel great on every screen.",
  },
];

const socialSearch = (network, name) =>
  network === "linkedin"
    ? `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(name)}`
    : `https://github.com/search?q=${encodeURIComponent(name)}&type=users`;

function TeamPage() {
  return (
    <PublicPage
      eyebrow="The people behind the smiles"
      icon={UsersRound}
      title="Meet the hearts behind"
      accent="WishBhejo."
      description="A small team of builders and dreamers creating more meaningful ways to celebrate the people you love."
      ctaTitle="Would you like to build moments with us?"
      ctaText="We are always happy to meet kind, curious people who care about creating meaningful digital experiences."
      ctaHref={`mailto:${SITE.email}?subject=${encodeURIComponent("Hello WishBhejo team")}`}
      ctaLabel="Say hello"
      testId="team-page"
    >
      <ContentSection
        eyebrow="Our crew"
        title="One shared mission: create more smiles."
        description="Meet the people building WishBhejo today—and the growing team that will shape its next chapter. Hover over a profile to see it come alive, then use the social links to connect."
      >
        <div className="grid gap-6 lg:grid-cols-3">
          {TEAM.map((member, index) => (
            <motion.article
              key={member.name}
              initial={{ opacity: 0, y: 42, rotateX: -8 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.65, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -12, rotate: index === 1 ? 0 : index === 0 ? -1 : 1 }}
              className="group relative min-h-[440px] overflow-hidden rounded-[2rem] border border-white/20 bg-slate-950 p-1 shadow-[0_28px_75px_-28px_rgba(76,29,149,.6)]"
            >
              <div
                className={`absolute -left-16 -top-16 h-52 w-52 rounded-full ${member.glow} blur-3xl transition duration-700 group-hover:scale-150`}
              />
              <div
                className={`absolute -bottom-20 -right-16 h-56 w-56 rounded-full ${member.glow} blur-3xl transition duration-700 group-hover:scale-125`}
              />
              <div
                className={`absolute inset-x-0 top-0 h-40 bg-gradient-to-br ${member.accent} opacity-95`}
              />
              <div className="absolute right-5 top-5 h-20 w-20 rounded-full border border-white/30 bg-white/10" />
              <div className="absolute right-10 top-10 h-10 w-10 rounded-full border border-white/30" />
              <div className="relative flex h-full min-h-[432px] flex-col overflow-hidden rounded-[1.8rem] bg-slate-950 px-6 pb-6 pt-24 text-white">
                <div
                  className={`absolute inset-x-0 top-0 h-36 bg-gradient-to-br ${member.accent} opacity-90`}
                />
                <motion.div
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 4 + index * 0.5, repeat: Infinity, ease: "easeInOut" }}
                  className="relative grid h-24 w-24 place-items-center rounded-[1.6rem] border-4 border-slate-950 bg-white p-1 shadow-2xl"
                >
                  <div
                    className={`grid h-full w-full place-items-center rounded-[1.25rem] bg-gradient-to-br ${member.accent} font-display text-2xl font-bold tracking-tight text-white`}
                  >
                    {member.initials}
                  </div>
                </motion.div>
                <div className="relative mt-6">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/75">
                    <span
                      className={`h-1.5 w-1.5 rounded-full bg-gradient-to-r ${member.accent}`}
                    />{" "}
                    Team WishBhejo
                  </div>
                  <h2 className="mt-4 font-display text-3xl font-bold leading-[1.02] tracking-tight">
                    {member.name}
                  </h2>
                  <p className="mt-2 text-sm font-semibold text-purple-200">{member.role}</p>
                  <p className="mt-5 border-t border-white/10 pt-5 text-sm leading-7 text-slate-300">
                    {member.note}
                  </p>
                </div>
                <div className="relative mt-auto flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-xs font-medium text-slate-400">
                    Connect with {member.name.split(" ")[0]}
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={socialSearch("linkedin", member.name)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Find ${member.name} on LinkedIn`}
                      title="LinkedIn"
                      className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/10 text-white transition hover:-translate-y-1 hover:border-white/40 hover:bg-[#0a66c2]"
                    >
                      <Linkedin className="h-4 w-4" />
                    </a>
                    <a
                      href={socialSearch("github", member.name)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Find ${member.name} on GitHub`}
                      title="GitHub"
                      className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/10 text-white transition hover:-translate-y-1 hover:border-white/40 hover:bg-white hover:text-slate-950"
                    >
                      <Github className="h-4 w-4" />
                    </a>
                    <a
                      href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Message for ${member.name}`)}`}
                      aria-label={`Email ${member.name}`}
                      title="Email"
                      className={`grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br ${member.accent} text-white shadow-lg transition hover:-translate-y-1 hover:scale-110`}
                    >
                      <Mail className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </ContentSection>
      <ContentSection
        eyebrow="What brings us together"
        title="Designed with care, built for connection"
      >
        <div className="relative overflow-hidden rounded-[2rem] border border-purple-100 bg-gradient-to-br from-purple-50 via-white to-pink-50 p-7 sm:p-10 dark:border-purple-900/50 dark:from-purple-950/40 dark:via-slate-900 dark:to-pink-950/20">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-purple-300/30 blur-3xl" />
          <div className="relative grid gap-8 md:grid-cols-[1.05fr_.95fr] md:items-center">
            <div>
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#6d4aff] to-[#ff5fa2] text-white shadow-lg shadow-purple-500/30">
                <Heart className="h-5 w-5 fill-current" />
              </div>
              <h3 className="mt-6 font-display text-3xl font-bold tracking-tight">
                Little moments deserve big feeling.
              </h3>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                From a first birthday to a quiet thank-you, we believe a thoughtful message can
                bring people closer. That belief guides our work every day.
              </p>
            </div>
            <div className="grid gap-3">
              {[
                ["Human first", "We design for feelings before features."],
                ["Thoughtful by default", "Simple tools, carefully considered."],
                ["Better together", "Kindness and collaboration shape our work."],
              ].map(([title, detail], index) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, x: 18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex gap-3 rounded-2xl border border-white/70 bg-white/75 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/75"
                >
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#6d4aff]" />
                  <div>
                    <h4 className="text-sm font-bold">{title}</h4>
                    <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                      {detail}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </ContentSection>
    </PublicPage>
  );
}

export const Route = createFileRoute("/team")({ component: TeamPage });
