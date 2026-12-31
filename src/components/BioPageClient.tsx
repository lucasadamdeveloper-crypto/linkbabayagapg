"use client";

import { motion, MotionConfig, type Variants } from "framer-motion";
import { Flame } from "lucide-react";
import type { SiteConfig } from "@/data/config";
import { AmbientBackground } from "@/components/AmbientBackground";
import { ProfileHeader } from "@/components/ProfileHeader";
import { FeaturedCard } from "@/components/FeaturedCard";
import { GamesPackBanner } from "@/components/GamesPackBanner";
import { LinkCard } from "@/components/LinkCard";
import { Footer } from "@/components/Footer";

interface BioPageClientProps {
  config: SiteConfig;
  initialVisits?: number;
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export function BioPageClient({ config, initialVisits = 0 }: BioPageClientProps) {
  const mainLinks = config.links.filter((l) => l.section !== "games");
  const gamesLinks = config.links.filter((l) => l.section === "games");
  const gamesHeader = config.gamesSection ?? {
    title: "Jogos da Vez",
    subtitle: "Os mais hypados que viralizaram nos vídeos!",
    badge: "HYPADOS",
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[#050507] text-slate-50">
        <AmbientBackground />

        <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[540px] flex-col justify-between px-4 pt-10 pb-8 sm:px-6 sm:pt-14 sm:pb-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full"
          >
            {/* 1. Cabeçalho / Perfil */}
            <ProfileHeader
              profile={config.profile}
              socials={config.socials}
              itemVariants={itemVariants}
            />

            {/* 2. Card de Destaque (Último Vídeo / Link Principal) */}
            <FeaturedCard
              featured={config.featured}
              itemVariants={itemVariants}
            />

            {/* 2.5 Banner Exclusivo: Jogos no Navegador (/jogos) */}
            <GamesPackBanner
              gamesPack={config.gamesPack}
              itemVariants={itemVariants}
            />

            {/* 3. Lista de Links Principais */}
            {mainLinks.length > 0 && (
              <section
                aria-label="Links principais"
                className="mt-5 flex flex-col gap-3.5"
              >
                {mainLinks.map((item, index) => (
                  <LinkCard key={item.id} item={item} index={index} />
                ))}
              </section>
            )}

            {/* 4. Seção: Jogos da Vez (Mais Hypados) */}
            {gamesLinks.length > 0 && (
              <section aria-label={gamesHeader.title} className="mt-8">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45 }}
                  className="mb-3.5"
                >
                  <div className="mb-3 h-px w-full bg-gradient-to-r from-transparent via-[#FFD600]/35 to-transparent" />
                  <div className="flex items-center justify-between gap-2 px-1">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#FFD600]/15 text-[#FFD600] ring-1 ring-[#FFD600]/30">
                          <Flame className="h-3.5 w-3.5 fill-current" />
                        </span>
                        <h2 className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
                          {gamesHeader.title}
                        </h2>
                        {gamesHeader.badge && (
                          <span className="rounded-full bg-[#FFD600]/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#FFD600] uppercase ring-1 ring-[#FFD600]/30">
                            {gamesHeader.badge}
                          </span>
                        )}
                      </div>
                      {gamesHeader.subtitle && (
                        <p className="mt-1 text-xs text-slate-400">
                          {gamesHeader.subtitle}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>

                <div className="flex flex-col gap-3.5">
                  {gamesLinks.map((item, index) => (
                    <LinkCard key={item.id} item={item} index={index} />
                  ))}
                </div>
              </section>
            )}
          </motion.div>

          {/* 5. Rodapé Minimalista */}
          <Footer footer={config.footer} initialVisits={initialVisits} />
        </main>
      </div>
    </MotionConfig>
  );
}
