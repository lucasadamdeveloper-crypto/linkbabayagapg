"use client";

import { motion, MotionConfig, type Variants } from "framer-motion";
import type { SiteConfig } from "@/data/config";
import { AmbientBackground } from "@/components/AmbientBackground";
import { ProfileHeader } from "@/components/ProfileHeader";
import { FeaturedCard } from "@/components/FeaturedCard";
import { GamesPackBanner } from "@/components/GamesPackBanner";
import { LinkCard } from "@/components/LinkCard";
import { Footer } from "@/components/Footer";

interface BioPageClientProps {
  config: SiteConfig;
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

export function BioPageClient({ config }: BioPageClientProps) {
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
            <section
              aria-label="Links principais"
              className="mt-5 flex flex-col gap-3.5"
            >
              {config.links.map((item, index) => (
                <LinkCard key={item.id} item={item} index={index} />
              ))}
            </section>
          </motion.div>

          {/* 4. Rodapé Minimalista */}
          <Footer footer={config.footer} />
        </main>
      </div>
    </MotionConfig>
  );
}
