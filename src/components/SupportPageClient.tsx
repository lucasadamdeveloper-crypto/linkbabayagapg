"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Gift,
  HeartHandshake,
  Loader2,
  MessageSquareHeart,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
} from "lucide-react";
import type { SiteConfig } from "@/data/config";
import {
  SUPPORT_TIERS,
  formatPeriodMonthLabel,
  getTierForAmount,
} from "@/lib/tiers";
import { AmbientBackground } from "@/components/AmbientBackground";
import { InstagramBadgeCard } from "@/components/InstagramBadgeCard";
import { TierEmblem } from "@/components/TierEmblem";

interface SupportPageClientProps {
  config: SiteConfig;
}

interface ActivePixOrder {
  orderId: string;
  amount: number;
  qrCode: string;
  qrCodeBase64: string;
  supporterName?: string;
}

const PRESET_AMOUNTS = [2, 5, 10, 20, 50];

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function SupportPageClient({ config }: SupportPageClientProps) {
  const pack = config.gamesPack!;
  const [amountInput, setAmountInput] = useState(
    String(pack.price || 5).replace(".", ",")
  );
  const [supporterName, setSupporterName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedPix, setCopiedPix] = useState(false);

  const [pixOrder, setPixOrder] = useState<ActivePixOrder | null>(null);
  const [paidData, setPaidData] = useState<{
    amount: number;
    supporterName?: string | null;
    ticketCode: string;
    periodMonth?: string;
  } | null>(null);
  const [checkingNow, setCheckingNow] = useState(false);

  const parsedAmount = Number(amountInput.replace(",", "."));
  const isValidAmount =
    Number.isFinite(parsedAmount) && parsedAmount >= 1 && parsedAmount <= 10000;
  const activeTier = getTierForAmount(isValidAmount ? parsedAmount : 1);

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
        amount?: number;
        supporterName?: string | null;
        periodMonth?: string | null;
        ticketCode?: string | null;
      };

      if (data.status === "paid") {
        setPaidData({
          amount: data.amount ?? parsedAmount,
          supporterName: data.supporterName,
          periodMonth: data.periodMonth || undefined,
          ticketCode: data.ticketCode || `${activeTier.tierNumber}#001`,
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

  const handleSelectPreset = (val: number) => {
    setAmountInput(val.toFixed(2).replace(".", ","));
    setError("");
  };

  const handleCreatePix = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isValidAmount) {
      setError("Digite um valor válido a partir de R$ 1,00.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/pix/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parsedAmount,
          supporterName,
          message,
        }),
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
        amount: data.amount ?? parsedAmount,
        qrCode: data.qrCode,
        qrCodeBase64: data.qrCodeBase64,
        supporterName: supporterName.trim() || undefined,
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
          {/* Voltar + Ver Mural */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <Link
              href="/"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-md transition-colors hover:border-[#00A3FF]/50 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#00A3FF]" />
              <span>Voltar para {config.profile.name}</span>
            </Link>

            <Link
              href="/mural"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD600]/35 bg-[#FFD600]/10 px-3.5 py-1.5 text-xs font-semibold text-[#FFD600] backdrop-blur-md transition-colors hover:bg-[#FFD600] hover:text-[#050507]"
            >
              <Trophy className="h-3.5 w-3.5" />
              <span>Ver Mural dos Apoiadores</span>
            </Link>
          </motion.div>

          {/* Cabeçalho */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="mt-6 text-center"
          >
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD600]/40 bg-[#FFD600]/10 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#FFD600] uppercase shadow-[0_0_20px_rgba(255,214,0,0.16)]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>{pack.badge}</span>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
              <img
                src={config.profile.avatarUrl}
                alt={config.profile.name}
                className="h-7 w-7 rounded-full border border-[#00A3FF]/60 object-cover"
              />
              <span>
                Canal <strong className="text-white">{config.profile.name}</strong>
              </span>
            </div>

            <h1 className="font-display mt-3 text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
              {pack.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
              {pack.subtitle}
            </p>
          </motion.section>

          {/* Propósito comunitário: sorteios, rifas e ajuda a jogadores */}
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
                  Para onde vai o seu apoio
                </p>
                <p className="mt-1">{pack.supportNote}</p>
              </div>
            </div>
          </motion.section>

          {/* Benefícios para a comunidade */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="mt-4 rounded-2xl border border-white/[0.09] bg-[#0B0D14]/75 p-4 backdrop-blur-xl sm:p-5"
          >
            <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-300 uppercase">
              <Gift className="h-4 w-4 text-[#FFD600]" />
              <span>Fortalecendo a tropa juntos</span>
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

          {/* Card de Apoio Pix (Qualquer Valor) */}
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
                /* ESTADO 3: APOIO CONFIRMADO */
                <div className="py-2 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.25)]">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>

                  <h2 className="font-display mt-4 text-xl font-bold text-white">
                    Apoio confirmado! Valeu demais, lenda!
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {paidData.supporterName
                      ? `${paidData.supporterName}, seu apoio de `
                      : "Seu apoio de "}
                    <strong className="text-[#FFD600]">
                      {formatBRL(paidData.amount)}
                    </strong>{" "}
                    foi confirmado com o código{" "}
                    <strong className="text-white">{paidData.ticketCode}</strong>{" "}
                    e já está no{" "}
                    <strong className="text-[#FFD600]">Mural dos Apoiadores</strong>!
                  </p>

                  <InstagramBadgeCard
                    creatorName={config.profile.name}
                    supporterName={paidData.supporterName || supporterName}
                    amount={paidData.amount}
                    ticketCode={paidData.ticketCode}
                    periodLabel={
                      paidData.periodMonth
                        ? formatPeriodMonthLabel(paidData.periodMonth)
                        : undefined
                    }
                    message={message}
                  />

                  <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                    <Link
                      href="/mural"
                      prefetch={false}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-5 py-3 text-sm font-bold text-[#050507] transition-opacity hover:opacity-95"
                    >
                      <Trophy className="h-4 w-4" />
                      <span>Ver Mural dos Apoiadores</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-medium text-slate-200 hover:border-[#00A3FF]/50 hover:text-white"
                    >
                      Fazer outro apoio
                    </button>
                  </div>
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
                      <span>Aguardando confirmação do Pix...</span>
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

                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-3 text-xs text-slate-500 underline-offset-4 hover:text-slate-300 hover:underline"
                  >
                    Mudar valor ou gerar outro Pix
                  </button>
                </div>
              ) : (
                /* ESTADO 1: ESCOLHA QUALQUER VALOR + MENSAGEM OPCIONAL */
                <form onSubmit={handleCreatePix}>
                  <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                    <div>
                      <span className="text-xs font-medium text-slate-400">
                        Escolha qualquer valor
                      </span>
                      <div className="font-display text-lg font-bold text-white">
                        Apoie com Pix
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Pix Instantâneo
                    </span>
                  </div>

                  {/* Atalhos de valores rápidos */}
                  <div className="mt-4">
                    <span className="mb-2 block text-xs font-medium text-slate-300">
                      Valores rápidos
                    </span>
                    <div className="grid grid-cols-5 gap-2">
                      {PRESET_AMOUNTS.map((val) => {
                        const isSelected = Math.abs(parsedAmount - val) < 0.01;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => handleSelectPreset(val)}
                            className={`rounded-xl border py-2 text-xs font-bold transition-all ${
                              isSelected
                                ? "border-[#FFD600] bg-[#FFD600] text-[#050507] shadow-[0_0_14px_rgba(255,214,0,0.3)]"
                                : "border-white/15 bg-[#050507] text-slate-200 hover:border-[#00A3FF]/60 hover:text-white"
                            }`}
                          >
                            R$ {val}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Input livre de qualquer valor */}
                  <div className="mt-3.5">
                    <label
                      htmlFor="support-amount"
                      className="mb-1.5 block text-xs font-medium text-slate-300"
                    >
                      Ou digite qualquer valor (mínimo R$ 1,00)
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-bold text-[#FFD600]">
                        R$
                      </span>
                      <input
                        id="support-amount"
                        type="text"
                        inputMode="decimal"
                        required
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        placeholder="5,00"
                        className="font-display w-full rounded-xl border border-white/15 bg-[#050507] py-3 pr-3.5 pl-10 text-base font-bold text-white outline-none transition-colors focus:border-[#FFD600]"
                      />
                    </div>
                  </div>

                  {/* Preview do Selo para Instagram de acordo com o valor */}
                  <div className="mt-3.5 rounded-xl border border-white/10 bg-[#050507]/80 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-300">
                        Você pode ganhar esses selos aqui, de acordo com a sua
                        contribuição:
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${activeTier.badgeClasses}`}
                      >
                        <Sparkles className="h-3 w-3" />
                        Selo {activeTier.name}
                      </span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {SUPPORT_TIERS.map((tier) => {
                        const isActive = activeTier.id === tier.id;
                        return (
                          <div
                            key={tier.id}
                            className={`flex flex-col items-center rounded-lg border px-1.5 py-2 text-center transition-all ${
                              isActive
                                ? `${tier.badgeClasses} scale-[1.03] shadow-sm`
                                : "border-white/10 bg-white/[0.02] text-slate-400"
                            }`}
                          >
                            <TierEmblem tierId={tier.id} className="mb-1 h-5 w-5" />
                            <div className="text-[10px] font-bold uppercase">
                              {tier.tierNumber}# {tier.name}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* @ do usuário e recado opcional */}
                  <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="supporter-name"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Seu @ (para agradecer e entrar no mural)
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#00A3FF]" />
                        <input
                          id="supporter-name"
                          type="text"
                          required
                          maxLength={60}
                          value={supporterName}
                          onChange={(e) => setSupporterName(e.target.value)}
                          placeholder="@seunick"
                          className="w-full rounded-xl border border-white/15 bg-[#050507] py-2.5 pr-3 pl-9 text-xs text-white outline-none transition-colors focus:border-[#00A3FF]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="supporter-message"
                        className="mb-1.5 block text-xs font-medium text-slate-300"
                      >
                        Recado no mural (opcional)
                      </label>
                      <div className="relative">
                        <MessageSquareHeart className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="supporter-message"
                          type="text"
                          maxLength={140}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Tamo junto tropa!"
                          className="w-full rounded-xl border border-white/15 bg-[#050507] py-2.5 pr-3 pl-9 text-xs text-white outline-none transition-colors focus:border-[#00A3FF]"
                        />
                      </div>
                    </div>
                  </div>

                  <p className="mt-2.5 rounded-xl border border-[#FFD600]/20 bg-[#FFD600]/[0.06] px-3 py-2 text-[11px] leading-relaxed text-[#FFD600]/90">
                    Use sempre o mesmo <strong>@</strong>! Assim você acumula
                    apoios no <strong>Mural</strong> para subir de selo e ganha
                    um código novo a cada apoio para o <strong>sorteio do mês</strong>.
                  </p>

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
                          {pack.buttonLabel}
                          {isValidAmount ? ` (${formatBRL(parsedAmount)})` : ""}
                        </span>
                      </>
                    )}
                  </button>

                  <p className="mt-3 text-center text-[11px] text-slate-500">
                    Pix dinâmico direto via Mercado Pago. Qualquer valor fortalece
                    o canal e a comunidade!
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
