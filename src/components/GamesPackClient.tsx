"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Gamepad2,
  HeartHandshake,
  Loader2,
  Mail,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { SiteConfig } from "@/data/config";
import { AmbientBackground } from "@/components/AmbientBackground";

interface GamesPackClientProps {
  config: SiteConfig;
}

interface ActivePixOrder {
  orderId: string;
  amount: number;
  qrCode: string;
  qrCodeBase64: string;
  email: string;
}

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function GamesPackClient({ config }: GamesPackClientProps) {
  const pack = config.gamesPack!;
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedPix, setCopiedPix] = useState(false);

  const [pixOrder, setPixOrder] = useState<ActivePixOrder | null>(null);
  const [paidData, setPaidData] = useState<{
    downloadUrl: string;
    emailSent: boolean;
  } | null>(null);
  const [checkingNow, setCheckingNow] = useState(false);

  const checkOrderStatus = async (orderId: string, manual = false) => {
    if (manual) setCheckingNow(true);
    try {
      const res = await fetch(
        `/api/pix/status?orderId=${encodeURIComponent(orderId)}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        status?: string;
        downloadUrl?: string | null;
        emailSent?: boolean;
      };

      if (data.status === "paid" && data.downloadUrl) {
        setPaidData({
          downloadUrl: data.downloadUrl,
          emailSent: Boolean(data.emailSent),
        });
      }
    } catch {
      // Silencioso no polling automático
    } finally {
      if (manual) setCheckingNow(false);
    }
  };

  useEffect(() => {
    if (!pixOrder || paidData) return;

    const interval = setInterval(() => {
      void checkOrderStatus(pixOrder.orderId, false);
    }, 3000);

    return () => clearInterval(interval);
  }, [pixOrder, paidData]);

  const handleCreatePix = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/pix/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as {
        orderId?: string;
        amount?: number;
        qrCode?: string;
        qrCodeBase64?: string;
        error?: string;
      };

      if (!res.ok || !data.orderId || !data.qrCode || !data.qrCodeBase64) {
        setError(data.error || "Não foi possível gerar o Pix agora.");
        return;
      }

      setPixOrder({
        orderId: data.orderId,
        amount: data.amount ?? pack.price,
        qrCode: data.qrCode,
        qrCodeBase64: data.qrCodeBase64,
        email: email.trim(),
      });
    } catch {
      setError("Erro de conexão ao gerar o Pix. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPix = async () => {
    if (!pixOrder) return;
    try {
      await navigator.clipboard.writeText(pixOrder.qrCode);
      setCopiedPix(true);
      setTimeout(() => setCopiedPix(false), 2400);
    } catch {
      // Fallback caso clipboard falhe
    }
  };

  const handleReset = () => {
    setPixOrder(null);
    setPaidData(null);
    setError("");
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[#050507] text-slate-50">
        <AmbientBackground />

        <main className="relative z-10 mx-auto w-full max-w-[560px] px-4 pt-8 pb-14 sm:px-6 sm:pt-12">
          {/* Voltar */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-md transition-colors hover:border-[#00A3FF]/50 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#00A3FF]" />
              <span>Voltar para {config.profile.name}</span>
            </Link>
          </motion.div>

          {/* Cabeçalho Nostálgico */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="mt-6 text-center"
          >
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD600]/40 bg-[#FFD600]/10 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#FFD600] uppercase shadow-[0_0_20px_rgba(255,214,0,0.16)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{pack.badge}</span>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
              <img
                src={config.profile.avatarUrl}
                alt={config.profile.name}
                className="h-6 w-6 rounded-full border border-[#00A3FF]/60 object-cover"
              />
              <span>
                Por <strong className="text-white">{config.profile.name}</strong>
              </span>
            </div>

            <h1 className="font-display mt-3 text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
              {pack.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
              {pack.subtitle}
            </p>
          </motion.section>

          {/* Nota Transparente de Apoio ao Criador */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="mt-6 rounded-2xl border border-[#00A3FF]/25 bg-[#090D16]/80 p-4 backdrop-blur-xl sm:p-5"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#00A3FF]/35 bg-[#00A3FF]/15 text-[#00A3FF]">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div className="text-xs leading-relaxed text-slate-300 sm:text-[13px]">
                <p className="font-semibold text-white">
                  Apoie o produtor para manter o projeto vivo
                </p>
                <p className="mt-1">{pack.supportNote}</p>
              </div>
            </div>
          </motion.section>

          {/* O que você recebe */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="mt-4 rounded-2xl border border-white/[0.09] bg-[#0B0D14]/75 p-4 backdrop-blur-xl sm:p-5"
          >
            <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-300 uppercase">
              <Gamepad2 className="h-4 w-4 text-[#FFD600]" />
              <span>O que está incluso no PDF</span>
            </div>
            <ul className="space-y-2.5">
              {pack.highlights.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs text-slate-200 sm:text-sm"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD600]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.section>

          {/* Card de Apoio + Pix Dinâmico */}
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.24 }}
            className="mt-6 overflow-hidden rounded-2xl p-[1.5px] shadow-[0_0_34px_rgba(255,214,0,0.14)]"
            style={{
              background:
                "linear-gradient(135deg, #FFD600 0%, rgba(0,163,255,0.85) 55%, #FFD600 100%)",
            }}
          >
            <div className="rounded-[14.5px] bg-[#090B11]/95 p-5 backdrop-blur-xl sm:p-6">
              {!pack.enabled ? (
                <div className="py-4 text-center text-sm text-slate-300">
                  Esta página de apoio está temporariamente pausada. Volte em
                  breve!
                </div>
              ) : paidData ? (
                /* ESTADO 3: PAGAMENTO APROVADO */
                <div className="text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-400">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>

                  <h2 className="font-display mt-4 text-xl font-bold text-white">
                    Apoio confirmado! Valeu demais!
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {paidData.emailSent
                      ? `Seu acesso está liberado abaixo e também enviamos uma cópia para ${pixOrder?.email}.`
                      : "Seu Pix foi confirmado na hora! Clique no botão abaixo para baixar o PDF."}
                  </p>

                  <a
                    href={paidData.downloadUrl}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-5 py-3.5 text-sm font-bold text-[#050507] shadow-[0_0_24px_rgba(0,163,255,0.3)] transition-transform hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Baixar PDF Agora</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-4 text-xs text-slate-400 underline-offset-4 hover:text-white hover:underline"
                  >
                    Fazer outro apoio
                  </button>
                </div>
              ) : pixOrder ? (
                /* ESTADO 2: QR CODE PIX DINÂMICO NA TELA */
                <div className="flex flex-col items-center text-center">
                  <div className="flex w-full items-center justify-between border-b border-white/10 pb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFD600]">
                      <QrCode className="h-4 w-4" />
                      Pix Dinâmico Gerado
                    </span>
                    <span className="font-display text-base font-bold text-white">
                      {formatBRL(pixOrder.amount)}
                    </span>
                  </div>

                  {/* QR Code em fundo branco para leitura fácil no app do banco */}
                  <div className="mt-4 rounded-2xl bg-white p-3 shadow-lg">
                    <img
                      src={`data:image/png;base64,${pixOrder.qrCodeBase64}`}
                      alt="QR Code Pix"
                      className="h-48 w-48 object-contain"
                    />
                  </div>

                  <p className="mt-3 text-xs text-slate-300">
                    Escaneie o QR Code no app do seu banco ou copie o código
                    abaixo:
                  </p>

                  {/* Código Copia e Cola */}
                  <div className="mt-3 flex w-full items-center gap-2 rounded-xl border border-white/10 bg-[#050507] p-2">
                    <input
                      type="text"
                      readOnly
                      value={pixOrder.qrCode}
                      aria-label="Código Pix Copia e Cola"
                      className="min-w-0 flex-1 bg-transparent px-2 text-xs text-slate-300 outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCopyPix}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#FFD600] px-3 py-2 text-xs font-bold text-[#050507] transition-opacity hover:opacity-90"
                    >
                      {copiedPix ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copiar Pix</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Status em tempo real */}
                  <div className="mt-4 flex w-full items-center justify-between gap-2 rounded-xl border border-[#00A3FF]/25 bg-[#00A3FF]/10 px-3.5 py-2.5 text-xs text-[#38BDF8]">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Aguardando pagamento... libera na hora!</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void checkOrderStatus(pixOrder.orderId, true)
                      }
                      disabled={checkingNow}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[11px] font-semibold text-white hover:bg-white/20"
                    >
                      <RefreshCw
                        className={`h-3 w-3 ${checkingNow ? "animate-spin" : ""}`}
                      />
                      <span>Verificar</span>
                    </button>
                  </div>

                  <p className="mt-3 text-[11px] text-slate-400">
                    Cópia será enviada para:{" "}
                    <strong className="text-slate-200">{pixOrder.email}</strong>
                  </p>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-3 text-xs text-slate-500 underline-offset-4 hover:text-slate-300 hover:underline"
                  >
                    Trocar e-mail ou gerar outro Pix
                  </button>
                </div>
              ) : (
                /* ESTADO 1: FORMULÁRIO INICIAL (1 CAMPO DE E-MAIL) */
                <form onSubmit={handleCreatePix}>
                  <div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <span className="text-xs font-medium text-slate-400">
                        Apoio único simbólico
                      </span>
                      <div className="font-display text-3xl font-bold text-white">
                        {formatBRL(pack.price)}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Pix Instantâneo
                    </span>
                  </div>

                  <div className="mt-4">
                    <label
                      htmlFor="support-email"
                      className="mb-1.5 block text-xs font-medium text-slate-300"
                    >
                      Seu e-mail (para enviar o PDF de backup)
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="support-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seuemail@gmail.com"
                        className="w-full rounded-xl border border-white/15 bg-[#050507] py-3 pr-3.5 pl-10 text-sm text-white outline-none transition-colors focus:border-[#00A3FF]"
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-5 py-3.5 text-sm font-bold text-[#050507] shadow-[0_0_24px_rgba(255,214,0,0.22)] transition-opacity hover:opacity-95 disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Gerando QR Code Pix...</span>
                      </>
                    ) : (
                      <>
                        <QrCode className="h-4 w-4" />
                        <span>
                          {pack.buttonLabel} ({formatBRL(pack.price)})
                        </span>
                      </>
                    )}
                  </button>

                  <p className="mt-3 text-center text-[11px] text-slate-500">
                    Pagamento via Pix (Mercado Pago). Assim que aprovar, o
                    download abre aqui na tela e chega no seu e-mail.
                  </p>
                </form>
              )}
            </div>
          </motion.section>
        </main>
      </div>
    </MotionConfig>
  );
}
