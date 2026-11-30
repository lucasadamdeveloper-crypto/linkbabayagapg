"use client";

import { motion, type Variants } from "framer-motion";
import { BadgeCheck, Radio, Sparkles } from "lucide-react";
import type { SiteConfig, StatusMode } from "@/data/config";
import { BrandIcon } from "@/components/Icons";

interface ProfileHeaderProps {
  profile: SiteConfig["profile"];
  socials: SiteConfig["socials"];
  itemVariants: Variants;
}

function getStatusStyles(mode: StatusMode) {
  switch (mode) {
    case "live":
      return {
        wrapper:
          "border-[#FFD600]/45 bg-[#FFD600]/10 text-[#FFD600] shadow-[0_0_20px_rgba(255,214,0,0.18)]",
        dot: "bg-[#FFD600]",
        ping: "bg-[#FFD600]",
        pulse: true,
      };
    case "new_video":
      return {
        wrapper:
          "border-[#FFD600]/35 bg-[#FFD600]/[0.08] text-[#FFD600] shadow-[0_0_16px_rgba(255,214,0,0.12)]",
        dot: "bg-[#FFD600]",
        ping: "bg-[#FFD600]",
        pulse: true,
      };
    case "online":
      return {
        wrapper:
          "border-[#00A3FF]/40 bg-[#00A3FF]/10 text-[#38BDF8] shadow-[0_0_16px_rgba(0,163,255,0.14)]",
        dot: "bg-[#00A3FF]",
        ping: "bg-[#00A3FF]",
        pulse: true,
      };
    case "offline":
    default:
      return {
        wrapper: "border-white/10 bg-white/[0.04] text-slate-300",
        dot: "bg-slate-400",
        ping: "bg-slate-400",
        pulse: false,
      };
  }
}

export function ProfileHeader({
  profile,
  socials,
  itemVariants,
}: ProfileHeaderProps) {
  const statusStyles = getStatusStyles(profile.status.mode);

  const StatusContent = (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium tracking-wide backdrop-blur-md transition-all duration-300 ${statusStyles.wrapper}`}
    >
      <span className="relative flex h-2 w-2">
        {statusStyles.pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${statusStyles.ping}`}
          />
        )}
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${statusStyles.dot}`}
        />
      </span>
      {profile.status.mode === "live" ? (
        <Radio className="h-3.5 w-3.5" />
      ) : (
        <Sparkles className="h-3.5 w-3.5" />
      )}
      <span>{profile.status.label}</span>
    </span>
  );

  return (
    <header className="flex flex-col items-center text-center">
      {/* Avatar circular com borda animada em degradê azul e amarelo */}
      <motion.div variants={itemVariants} className="relative mb-5">
        {/* Glow suave atrás do avatar */}
        <div
          className="absolute -inset-2 rounded-full opacity-60 blur-lg"
          style={{
            background:
              "linear-gradient(135deg, rgba(0,163,255,0.55), rgba(255,214,0,0.45))",
          }}
        />

        {/* Anel giratório em degradê azul e amarelo */}
        <div className="relative h-28 w-28 rounded-full p-[3px] sm:h-32 sm:w-32">
          <div
            className="animate-spin-slow absolute inset-0 rounded-full"
            style={{
              background:
                "conic-gradient(from 0deg, #00A3FF, #FFD600, #00A3FF, #FFD600, #00A3FF)",
            }}
          />
          <div className="relative h-full w-full overflow-hidden rounded-full border-[3px] border-[#050507] bg-[#0B0D14]">
            <img
              src={profile.avatarUrl}
              alt={profile.avatarAlt}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </motion.div>

      {/* Nome / Nick do Criador + Verificado */}
      <motion.div
        variants={itemVariants}
        className="flex items-center justify-center gap-1.5"
      >
        <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {profile.name}
        </h1>
        {profile.verified && (
          <span
            title="Perfil Oficial"
            className="inline-flex items-center justify-center text-[#00A3FF] drop-shadow-[0_0_8px_rgba(0,163,255,0.6)]"
          >
            <BadgeCheck className="h-5 w-5 sm:h-6 sm:w-6" />
          </span>
        )}
      </motion.div>

      {/* Handle */}
      {profile.handle && (
        <motion.p
          variants={itemVariants}
          className="mt-1 text-xs font-medium tracking-wider text-[#00A3FF]/90 uppercase sm:text-sm"
        >
          {profile.handle}
        </motion.p>
      )}

      {/* Subtítulo / Bio curta */}
      <motion.p
        variants={itemVariants}
        className="mt-3 max-w-md text-sm leading-relaxed text-slate-300 sm:text-[15px]"
      >
        {profile.bio}
      </motion.p>

      {/* Badge discreta de status (Novo vídeo / Ao vivo) */}
      {profile.status.enabled && (
        <motion.div variants={itemVariants} className="mt-4">
          {profile.status.url ? (
            <motion.a
              href={profile.status.url}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="inline-block"
            >
              {StatusContent}
            </motion.a>
          ) : (
            StatusContent
          )}
        </motion.div>
      )}

      {/* Ícones rápidos das redes sociais logo abaixo da bio */}
      {socials.length > 0 && (
        <motion.nav
          variants={itemVariants}
          aria-label="Redes sociais"
          className="mt-5 flex flex-wrap items-center justify-center gap-2.5"
        >
          {socials.map((social) => {
            const isYellow = social.accent === "yellow";
            return (
              <motion.a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                title={social.label}
                whileHover={{ y: -3, scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className={`group relative flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 backdrop-blur-md transition-colors duration-200 ${
                  isYellow
                    ? "hover:border-[#FFD600]/60 hover:bg-[#FFD600]/10 hover:text-[#FFD600] hover:shadow-[0_0_18px_rgba(255,214,0,0.25)]"
                    : "hover:border-[#00A3FF]/60 hover:bg-[#00A3FF]/10 hover:text-[#00A3FF] hover:shadow-[0_0_18px_rgba(0,163,255,0.25)]"
                }`}
              >
                <BrandIcon
                  name={social.icon}
                  className="h-5 w-5 transition-transform duration-200 group-hover:scale-110"
                />
              </motion.a>
            );
          })}
        </motion.nav>
      )}
    </header>
  );
}
