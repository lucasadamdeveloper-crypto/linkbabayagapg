"use client";

import { useEffect, useState } from "react";
import { Download, Instagram, Share2, Sparkles } from "lucide-react";
import { getTierForAmount } from "@/lib/tiers";

interface InstagramBadgeCardProps {
  creatorName: string;
  supporterName: string;
  amount: number;
  message?: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

export function InstagramBadgeCard({
  creatorName,
  supporterName,
  amount,
  message,
}: InstagramBadgeCardProps) {
  const tier = getTierForAmount(amount);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [sharing, setSharing] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);

  const formattedAmount = amount.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  const displayNick = supporterName.trim() || "Apoiador da Tropa";

  useEffect(() => {
    setCanShareFiles(
      typeof navigator !== "undefined" && typeof navigator.share === "function"
    );

    const W = 1080;
    const H = 1920;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 1. Fundo escuro profundo
    ctx.fillStyle = "#050507";
    ctx.fillRect(0, 0, W, H);

    // 2. Grade tech sutil
    ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
    ctx.lineWidth = 2;
    for (let x = 0; x <= W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // 3. Brilhos radiais nas cores do nível
    const topGlow = ctx.createRadialGradient(W / 2, 540, 40, W / 2, 540, 560);
    topGlow.addColorStop(0, tier.glowRgba);
    topGlow.addColorStop(1, "rgba(5, 5, 7, 0)");
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, W, H);

    const bottomGlow = ctx.createRadialGradient(
      W / 2,
      1520,
      30,
      W / 2,
      1520,
      460
    );
    bottomGlow.addColorStop(0, "rgba(0, 163, 255, 0.18)");
    bottomGlow.addColorStop(1, "rgba(5, 5, 7, 0)");
    ctx.fillStyle = bottomGlow;
    ctx.fillRect(0, 900, W, 1020);

    // 4. Moldura externa do card (para Stories)
    const cardGrad = ctx.createLinearGradient(90, 140, W - 90, H - 140);
    cardGrad.addColorStop(0, tier.primaryHex);
    cardGrad.addColorStop(0.5, tier.secondaryHex);
    cardGrad.addColorStop(1, tier.primaryHex);

    drawRoundedRect(ctx, 84, 150, W - 168, H - 300, 48);
    ctx.fillStyle = "rgba(11, 13, 20, 0.92)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = cardGrad;
    ctx.stroke();

    // 5. Pill superior (Canal)
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    drawRoundedRect(ctx, W / 2 - 250, 240, 500, 68, 34);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#E2E8F0";
    ctx.font = "700 28px sans-serif";
    ctx.fillText(`APOIADOR OFICIAL • ${creatorName}`, W / 2, 284);

    // 6. Emblema / Escudo Central do Selo
    const cx = W / 2;
    const cy = 620;

    // Halo externo
    const halo = ctx.createRadialGradient(cx, cy, 40, cx, cy, 240);
    halo.addColorStop(0, tier.glowRgba);
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 240, 0, Math.PI * 2);
    ctx.fill();

    // Hexágono / Escudo metálico
    const shieldGrad = ctx.createLinearGradient(
      cx - 160,
      cy - 180,
      cx + 160,
      cy + 180
    );
    shieldGrad.addColorStop(0, tier.secondaryHex);
    shieldGrad.addColorStop(0.5, tier.primaryHex);
    shieldGrad.addColorStop(1, tier.secondaryHex);

    ctx.beginPath();
    ctx.moveTo(cx, cy - 190);
    ctx.lineTo(cx + 165, cy - 115);
    ctx.lineTo(cx + 145, cy + 75);
    ctx.lineTo(cx, cy + 195);
    ctx.lineTo(cx - 145, cy + 75);
    ctx.lineTo(cx - 165, cy - 115);
    ctx.closePath();
    ctx.fillStyle = "#080B12";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = shieldGrad;
    ctx.stroke();

    // Diamante / Estrela interior
    ctx.beginPath();
    ctx.moveTo(cx, cy - 95);
    ctx.lineTo(cx + 85, cy - 10);
    ctx.lineTo(cx, cy + 95);
    ctx.lineTo(cx - 85, cy - 10);
    ctx.closePath();
    ctx.fillStyle = shieldGrad;
    ctx.fill();

    // Facetas internas para efeito gema
    ctx.beginPath();
    ctx.moveTo(cx, cy - 95);
    ctx.lineTo(cx + 35, cy - 10);
    ctx.lineTo(cx, cy + 95);
    ctx.lineTo(cx - 35, cy - 10);
    ctx.closePath();
    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    ctx.fill();

    // 7. Nome do Selo (BRONZE / PRATA / OURO / PLATINA / ESMERALDA / DIAMANTE)
    ctx.fillStyle = tier.secondaryHex;
    ctx.font = "800 68px sans-serif";
    ctx.fillText(`SELO ${tier.name.toUpperCase()}`, W / 2, 930);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 34px sans-serif";
    ctx.fillText(tier.tagline, W / 2, 988);

    // 8. @ do Apoiador + Valor
    drawRoundedRect(ctx, 150, 1055, W - 300, 210, 32);
    ctx.fillStyle = "rgba(5, 5, 7, 0.85)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 54px sans-serif";
    ctx.fillText(displayNick, W / 2, 1145);

    ctx.fillStyle = tier.secondaryHex;
    ctx.font = "700 40px sans-serif";
    ctx.fillText(`Apoiou com ${formattedAmount}`, W / 2, 1215);

    // 9. Recado (se houver) ou frase da comunidade
    ctx.fillStyle = "#CBD5E1";
    ctx.font = "500 32px sans-serif";
    const quoteText = message?.trim()
      ? `"${message.trim()}"`
      : "Fortalecendo sorteios, rifas e jogadores da comunidade!";
    const lines = wrapText(ctx, quoteText, W - 260);
    lines.forEach((line, i) => {
      ctx.fillText(line, W / 2, 1365 + i * 48);
    });

    // 10. Selo inferior / Mural
    drawRoundedRect(ctx, W / 2 - 280, 1545, 560, 74, 37);
    ctx.fillStyle = shieldGrad;
    ctx.fill();

    ctx.fillStyle = "#050507";
    ctx.font = "800 28px sans-serif";
    ctx.fillText("PRESENTE NO MURAL DOS APOIADORES", W / 2, 1592);

    ctx.fillStyle = "#64748B";
    ctx.font = "600 26px sans-serif";
    ctx.fillText("linkbabayagapg.vercel.app/apoie", W / 2, 1700);

    setImageUrl(canvas.toDataURL("image/png"));
  }, [creatorName, displayNick, amount, formattedAmount, message, tier]);

  const fileName = `selo-${tier.id}-${displayNick
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "") || "babayagapg"}.png`;

  const handleDownload = () => {
    if (!imageUrl) return;
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = fileName;
    link.click();
  };

  const handleShare = async () => {
    if (!imageUrl) return;
    setSharing(true);
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      const file = new File([blob], fileName, { type: "image/png" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Selo ${tier.name} — ${creatorName}`,
          text: `Acabei de apoiar o ${creatorName} e desbloqueei o Selo ${tier.name}!`,
        });
      } else {
        handleDownload();
      }
    } catch {
      // Usuário cancelou o compartilhamento ou navegador não suporta
    } finally {
      setSharing(false);
    }
  };

  return (
    <div
      className={`mt-5 rounded-2xl border bg-[#050507]/85 p-4 text-center ${tier.borderClasses}`}
    >
      <div className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold tracking-wider uppercase mb-3 text-white border-white/15 bg-white/5">
        <Sparkles className="h-3.5 w-3.5 text-[#FFD600]" />
        <span>Selo {tier.name} Desbloqueado para Instagram!</span>
      </div>

      {/* Preview do Selo gerado (formato Stories 9:16 compacto) */}
      {imageUrl && (
        <div className="mx-auto w-44 overflow-hidden rounded-2xl border border-white/15 shadow-[0_0_28px_rgba(0,0,0,0.6)] sm:w-48">
          <img
            src={imageUrl}
            alt={`Selo ${tier.name} de ${displayNick}`}
            className="h-auto w-full object-cover"
          />
        </div>
      )}

      <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
        Poste nos seus <strong className="text-slate-200">Stories do Instagram</strong>{" "}
        e marque o canal!
      </p>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={handleDownload}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-4 py-2.5 text-xs font-bold text-[#050507] transition-opacity hover:opacity-95"
        >
          <Download className="h-4 w-4" />
          <span>Baixar Selo (Stories)</span>
        </button>

        {canShareFiles && (
          <button
            type="button"
            onClick={() => void handleShare()}
            disabled={sharing}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#FFD600]/60"
          >
            <Instagram className="h-4 w-4 text-[#FFD600]" />
            <span>{sharing ? "Abrindo..." : "Postar / Compartilhar"}</span>
            <Share2 className="h-3.5 w-3.5 opacity-70" />
          </button>
        )}
      </div>
    </div>
  );
}
