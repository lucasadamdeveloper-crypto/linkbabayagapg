"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, ExternalLink, Lock, Mail, X } from "lucide-react";
import type { SiteConfig } from "@/data/config";
import { VisitCounter } from "@/components/VisitCounter";

interface FooterProps {
  footer: SiteConfig["footer"];
  initialVisits?: number;
}

export function Footer({ footer, initialVisits = 0 }: FooterProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const currentYear = new Date().getFullYear();

  const mailtoUrl = `mailto:${footer.businessEmail}?subject=${encodeURIComponent(
    footer.businessSubject
  )}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(footer.businessEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback caso clipboard não esteja disponível
      window.location.href = mailtoUrl;
    }
  };

  return (
    <>
      <motion.footer
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="mt-10 flex flex-col items-center gap-4 border-t border-white/[0.07] pt-7 pb-4 text-center"
      >
        {/* Botão discreto de contato comercial / parcerias */}
        <motion.button
          type="button"
          onClick={() => setModalOpen(true)}
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-300 backdrop-blur-md transition-all duration-200 hover:border-[#00A3FF]/50 hover:bg-[#00A3FF]/10 hover:text-white"
        >
          <Mail className="h-3.5 w-3.5 text-[#00A3FF]" />
          <span>{footer.businessButtonLabel}</span>
        </motion.button>

        {/* Direitos autorais */}
        <div className="space-y-1 text-xs text-slate-500">
          <p>
            © {currentYear}{" "}
            <span className="font-medium text-slate-400">
              {footer.copyrightName}
            </span>{" "}
            • Todos os direitos reservados
          </p>
          {footer.tagline && (
            <p className="text-[11px] text-slate-600">{footer.tagline}</p>
          )}
          <div className="pt-1">
            <Link
              href="/admin"
              prefetch={false}
              className="inline-flex items-center gap-1 text-[11px] text-slate-600 transition-colors hover:text-slate-300"
            >
              <Lock className="h-3 w-3" />
              <span>Gerenciar links</span>
            </Link>
          </div>
          <VisitCounter initialCount={initialVisits} />
        </div>
      </motion.footer>

      {/* Modal discreto de Contato Comercial */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="business-contact-title"
              className="relative w-full max-w-sm rounded-2xl border border-white/15 bg-[#0A0C12] p-6 shadow-[0_0_50px_rgba(0,163,255,0.2)]"
            >
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fechar janela de contato"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#00A3FF]/30 bg-[#00A3FF]/10 text-[#00A3FF]">
                <Mail className="h-5 w-5" />
              </div>

              <h2
                id="business-contact-title"
                className="font-display text-lg font-bold text-white"
              >
                Contato Comercial & Parcerias
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Para patrocínios, ações publicitárias, convites ou parcerias,
                entre em contato pelo e-mail abaixo:
              </p>

              <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5">
                <span className="truncate text-sm font-medium text-slate-200">
                  {footer.businessEmail}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#00A3FF] hover:text-[#050507]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copiar
                    </>
                  )}
                </button>
              </div>

              <a
                href={mailtoUrl}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-4 py-2.5 text-sm font-bold text-[#050507] transition-opacity hover:opacity-95"
              >
                <span>Enviar E-mail Agora</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
