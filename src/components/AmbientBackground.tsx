"use client";

import { motion, useScroll, useTransform } from "framer-motion";

const PARTICLES = [
  { id: 1, x: "12%", y: "14%", size: 2.5, color: "#00A3FF", duration: 6.5, delay: 0 },
  { id: 2, x: "84%", y: "18%", size: 3, color: "#FFD600", duration: 7.2, delay: 0.8 },
  { id: 3, x: "22%", y: "42%", size: 2, color: "#FFD600", duration: 8.0, delay: 1.4 },
  { id: 4, x: "78%", y: "48%", size: 2.5, color: "#00A3FF", duration: 6.8, delay: 0.4 },
  { id: 5, x: "15%", y: "74%", size: 3, color: "#00A3FF", duration: 7.6, delay: 1.9 },
  { id: 6, x: "88%", y: "78%", size: 2, color: "#FFD600", duration: 6.2, delay: 1.1 },
  { id: 7, x: "48%", y: "10%", size: 2, color: "#00A3FF", duration: 9.0, delay: 2.2 },
  { id: 8, x: "62%", y: "88%", size: 2.5, color: "#FFD600", duration: 7.5, delay: 0.6 },
];

export function AmbientBackground() {
  const { scrollY } = useScroll();

  // Parallax sutil nos pontos de luz conforme o usuário rola a página
  const blueGlowY = useTransform(scrollY, [0, 800], [0, 110]);
  const yellowGlowY = useTransform(scrollY, [0, 800], [0, -90]);
  const centerGlowY = useTransform(scrollY, [0, 800], [0, 60]);

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#050507]"
      aria-hidden="true"
    >
      {/* Grade tech/gamer sutil */}
      <div className="gamer-grid absolute inset-0" />

      {/* Ponto de luz azul elétrico (topo esquerdo) com parallax */}
      <motion.div
        style={{ y: blueGlowY }}
        className="absolute -top-28 -left-24 h-[380px] w-[380px] rounded-full bg-[#00A3FF]/18 blur-[120px] sm:h-[480px] sm:w-[480px]"
      />

      {/* Ponto de luz amarelo vibrante (topo direito / meio) com parallax */}
      <motion.div
        style={{ y: yellowGlowY }}
        className="absolute top-[28%] -right-28 h-[340px] w-[340px] rounded-full bg-[#FFD600]/14 blur-[120px] sm:h-[440px] sm:w-[440px]"
      />

      {/* Ponto de luz azul profundo inferior com parallax */}
      <motion.div
        style={{ y: centerGlowY }}
        className="absolute -bottom-32 left-1/2 h-[340px] w-[420px] -translate-x-1/2 rounded-full bg-[#00A3FF]/12 blur-[130px]"
      />

      {/* Partículas discretas flutuantes */}
      {PARTICLES.map((particle) => (
        <motion.span
          key={particle.id}
          initial={{ opacity: 0.15, y: 0 }}
          animate={{
            opacity: [0.15, 0.55, 0.15],
            y: [-8, 8, -8],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            left: particle.x,
            top: particle.y,
            width: particle.size,
            height: particle.size,
            backgroundColor: particle.color,
            boxShadow: `0 0 10px ${particle.color}`,
          }}
          className="absolute rounded-full"
        />
      ))}

      {/* Vinheta sutil nas bordas para profundidade */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,#050507_100%)]" />
    </div>
  );
}
