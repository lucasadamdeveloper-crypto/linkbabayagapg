"use client";

import { useEffect, useState } from "react";
import { Download, Instagram, Share2, Sparkles, Ticket } from "lucide-react";
import { getTierForAmount, type SupportTierId } from "@/lib/tiers";

interface InstagramBadgeCardProps {
  creatorName: string;
  supporterName: string;
  amount: number;
  ticketCode: string;
  periodLabel?: string;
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

function drawUniqueEmblemOnCanvas(
  ctx: CanvasRenderingContext2D,
  tierId: SupportTierId,
  cx: number,
  cy: number,
  grad: CanvasGradient,
  primaryHex: string,
  secondaryHex: string
) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  switch (tierId) {
    case "bronze": {
      // Escudo Forjado
      ctx.beginPath();
      ctx.moveTo(cx, cy - 185);
      ctx.lineTo(cx + 155, cy - 120);
      ctx.lineTo(cx + 155, cy + 20);
      ctx.quadraticCurveTo(cx + 135, cy + 135, cx, cy + 195);
      ctx.quadraticCurveTo(cx - 135, cy + 135, cx - 155, cy + 20);
      ctx.lineTo(cx - 155, cy - 120);
      ctx.closePath();
      ctx.fillStyle = "#170E07";
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = grad;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, cy - 115);
      ctx.lineTo(cx, cy + 120);
      ctx.moveTo(cx - 85, cy - 30);
      ctx.lineTo(cx, cy - 85);
      ctx.lineTo(cx + 85, cy - 30);
      ctx.lineWidth = 10;
      ctx.strokeStyle = secondaryHex;
      ctx.stroke();
      break;
    }

    case "prata": {
      // Asas de Prata + Lâmina Central
      ctx.fillStyle = "#172030";
      ctx.strokeStyle = grad;
      ctx.lineWidth = 8;

      // Asa esquerda
      ctx.beginPath();
      ctx.moveTo(cx - 35, cy - 10);
      ctx.lineTo(cx - 195, cy - 95);
      ctx.lineTo(cx - 155, cy + 35);
      ctx.lineTo(cx - 65, cy + 75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Asa direita
      ctx.beginPath();
      ctx.moveTo(cx + 35, cy - 10);
      ctx.lineTo(cx + 195, cy - 95);
      ctx.lineTo(cx + 155, cy + 35);
      ctx.lineTo(cx + 65, cy + 75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lâmina central
      ctx.beginPath();
      ctx.moveTo(cx, cy - 185);
      ctx.lineTo(cx + 60, cy - 30);
      ctx.lineTo(cx, cy + 190);
      ctx.lineTo(cx - 60, cy - 30);
      ctx.closePath();
      ctx.fillStyle = "#0B111E";
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.stroke();
      break;
    }

    case "ouro": {
      // Coroa Solar
      ctx.beginPath();
      ctx.moveTo(cx - 165, cy + 105);
      ctx.lineTo(cx - 140, cy - 75);
      ctx.lineTo(cx - 60, cy + 10);
      ctx.lineTo(cx, cy - 150);
      ctx.lineTo(cx + 60, cy + 10);
      ctx.lineTo(cx + 140, cy - 75);
      ctx.lineTo(cx + 165, cy + 105);
      ctx.closePath();
      ctx.fillStyle = "#1C1404";
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = grad;
      ctx.stroke();

      drawRoundedRect(ctx, cx - 165, cy + 115, 330, 48, 20);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy + 30, 26, 0, Math.PI * 2);
      ctx.fillStyle = secondaryHex;
      ctx.fill();
      break;
    }

    case "platina": {
      // Estrela Polar com Anéis Orbitais
      ctx.strokeStyle = primaryHex;
      ctx.lineWidth = 7;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.42);
      ctx.beginPath();
      ctx.ellipse(0, 0, 195, 76, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(0.42);
      ctx.beginPath();
      ctx.ellipse(0, 0, 195, 76, 0, 0, Math.PI * 2);
      ctx.strokeStyle = secondaryHex;
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.moveTo(cx, cy - 180);
      ctx.lineTo(cx + 46, cy - 46);
      ctx.lineTo(cx + 180, cy);
      ctx.lineTo(cx + 46, cy + 46);
      ctx.lineTo(cx, cy + 180);
      ctx.lineTo(cx - 46, cy + 46);
      ctx.lineTo(cx - 180, cy);
      ctx.lineTo(cx - 46, cy - 46);
      ctx.closePath();
      ctx.fillStyle = "#061922";
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = grad;
      ctx.stroke();
      break;
    }

    case "esmeralda": {
      // Relíquia Cristalina Sextavada
      ctx.beginPath();
      ctx.moveTo(cx, cy - 190);
      ctx.lineTo(cx + 115, cy - 80);
      ctx.lineTo(cx + 115, cy + 80);
      ctx.lineTo(cx, cy + 190);
      ctx.lineTo(cx - 115, cy + 80);
      ctx.lineTo(cx - 115, cy - 80);
      ctx.closePath();
      ctx.fillStyle = "#041E15";
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = grad;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, cy - 120);
      ctx.lineTo(cx + 62, cy - 50);
      ctx.lineTo(cx + 62, cy + 50);
      ctx.lineTo(cx, cy + 120);
      ctx.lineTo(cx - 62, cy + 50);
      ctx.lineTo(cx - 62, cy - 50);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      break;
    }

    case "diamante":
    default: {
      // Prisma Supremo com auréola pontilhada
      ctx.setLineDash([16, 16]);
      ctx.beginPath();
      ctx.arc(cx, cy, 200, 0, Math.PI * 2);
      ctx.lineWidth = 6;
      ctx.strokeStyle = grad;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.moveTo(cx - 105, cy - 125);
      ctx.lineTo(cx + 105, cy - 125);
      ctx.lineTo(cx + 175, cy - 25);
      ctx.lineTo(cx, cy + 175);
      ctx.lineTo(cx - 175, cy - 25);
      ctx.closePath();
      ctx.fillStyle = "#070E1F";
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = grad;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx - 175, cy - 25);
      ctx.lineTo(cx + 175, cy - 25);
      ctx.moveTo(cx - 105, cy - 125);
      ctx.lineTo(cx - 52, cy - 25);
      ctx.lineTo(cx, cy + 175);
      ctx.lineTo(cx + 52, cy - 25);
      ctx.lineTo(cx + 105, cy - 125);
      ctx.lineWidth = 6;
      ctx.strokeStyle = secondaryHex;
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

export function InstagramBadgeCard({
  creatorName,
  supporterName,
  amount,
  ticketCode,
  periodLabel,
  message,
}: InstagramBadgeCardProps) {
  const tier = getTierForAmount(amount);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [sharing, setSharing] = useState(false);

  const formattedAmount = amount.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  const displayNick = supporterName.trim() || "Apoiador da Tropa";

  useEffect(() => {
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

    // 4. Moldura externa do card (Stories)
    const cardGrad = ctx.createLinearGradient(90, 140, W - 90, H - 140);
    cardGrad.addColorStop(0, tier.primaryHex);
    cardGrad.addColorStop(0.5, tier.secondaryHex);
    cardGrad.addColorStop(1, tier.primaryHex);

    drawRoundedRect(ctx, 84, 140, W - 168, H - 280, 48);
    ctx.fillStyle = "rgba(11, 13, 20, 0.94)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = cardGrad;
    ctx.stroke();

    // 5. Pill superior + Código sequencial exclusivo (ex: 1#001)
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    drawRoundedRect(ctx, W / 2 - 260, 210, 520, 66, 33);
    ctx.fill();
    ctx.fillStyle = "#E2E8F0";
    ctx.font = "700 28px sans-serif";
    ctx.fillText(`APOIADOR OFICIAL • ${creatorName}`, W / 2, 253);

    // Código do Sorteio / Ticket em destaque
    drawRoundedRect(ctx, W / 2 - 190, 300, 380, 74, 37);
    ctx.fillStyle = cardGrad;
    ctx.fill();
    ctx.fillStyle = "#050507";
    ctx.font = "900 42px sans-serif";
    ctx.fillText(`CÓDIGO ${ticketCode}`, W / 2, 351);

    // 6. Emblema único do nível
    const cx = W / 2;
    const cy = 625;
    const emblemGrad = ctx.createLinearGradient(
      cx - 170,
      cy - 180,
      cx + 170,
      cy + 180
    );
    emblemGrad.addColorStop(0, tier.secondaryHex);
    emblemGrad.addColorStop(0.5, tier.primaryHex);
    emblemGrad.addColorStop(1, tier.secondaryHex);

    drawUniqueEmblemOnCanvas(
      ctx,
      tier.id,
      cx,
      cy,
      emblemGrad,
      tier.primaryHex,
      tier.secondaryHex
    );

    // 7. Nome do Selo
    ctx.fillStyle = tier.secondaryHex;
    ctx.font = "800 68px sans-serif";
    ctx.fillText(`SELO ${tier.name.toUpperCase()}`, W / 2, 930);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 32px sans-serif";
    ctx.fillText(tier.tagline, W / 2, 986);

    // 8. @ do Apoiador + Valor
    drawRoundedRect(ctx, 140, 1055, W - 280, 215, 32);
    ctx.fillStyle = "rgba(5, 5, 7, 0.88)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 54px sans-serif";
    ctx.fillText(displayNick, W / 2, 1145);

    ctx.fillStyle = tier.secondaryHex;
    ctx.font = "700 40px sans-serif";
    ctx.fillText(`Apoiou com ${formattedAmount}`, W / 2, 1218);

    // 9. Recado
    ctx.fillStyle = "#CBD5E1";
    ctx.font = "500 32px sans-serif";
    const quoteText = message?.trim()
      ? `"${message.trim()}"`
      : "Fortalecendo sorteios, rifas e jogadores da comunidade!";
    const lines = wrapText(ctx, quoteText, W - 260);
    lines.forEach((line, i) => {
      ctx.fillText(line, W / 2, 1365 + i * 48);
    });

    // 10. Selo Mural + Sorteios
    drawRoundedRect(ctx, W / 2 - 300, 1545, 600, 74, 37);
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fill();
    ctx.strokeStyle = cardGrad;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 26px sans-serif";
    const footerBannerText = periodLabel
      ? `SORTEIO ${periodLabel.toUpperCase()} • NO MURAL`
      : "NO MURAL E CONCORRENDO AOS SORTEIOS";
    ctx.fillText(footerBannerText, W / 2, 1592);

    ctx.fillStyle = "#64748B";
    ctx.font = "600 26px sans-serif";
    ctx.fillText("linkbabayagapg.vercel.app", W / 2, 1705);

    setImageUrl(canvas.toDataURL("image/png"));
  }, [creatorName, displayNick, amount, formattedAmount, ticketCode, periodLabel, message, tier]);

  const fileName = `selo-${tier.id}-${ticketCode.replace("#", "-")}.png`;

  const handleDownload = () => {
    if (!imageUrl) return;
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = fileName;
    link.click();
  };

  const handleShareInstagramStories = async () => {
    if (!imageUrl) return;
    setSharing(true);
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      const file = new File([blob], fileName, { type: "image/png" });

      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        await navigator.share({
          files: [file],
          title: `Selo ${tier.name} ${ticketCode} — ${creatorName}`,
          text: `Apoiei o ${creatorName} com o código ${ticketCode} (Selo ${tier.name})!`,
        });
      } else {
        handleDownload();
      }
    } catch {
      // Usuário cancelou ou fallback para download
    } finally {
      setSharing(false);
    }
  };

  return (
    <div
      className={`mt-5 rounded-2xl border bg-[#050507]/85 p-4 text-center ${tier.borderClasses}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
          <Sparkles className="h-3.5 w-3.5 text-[#FFD600]" />
          <span>Selo {tier.name}</span>
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-extrabold ${tier.badgeClasses}`}
        >
          <Ticket className="h-3.5 w-3.5" />
          <span>Código {ticketCode}</span>
        </span>
      </div>

      {/* Preview do Selo gerado (Stories 9:16) */}
      {imageUrl && (
        <div className="mx-auto w-44 overflow-hidden rounded-2xl border border-white/15 shadow-[0_0_28px_rgba(0,0,0,0.6)] sm:w-48">
          <img
            src={imageUrl}
            alt={`Selo ${tier.name} ${ticketCode} de ${displayNick}`}
            className="h-auto w-full object-cover"
          />
        </div>
      )}

      <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
        Seu número da sorte é{" "}
        <strong className="text-white">{ticketCode}</strong>! Compartilhe seu
        selo exclusivo nos <strong className="text-slate-200">Stories</strong>.
      </p>

      <div className="mt-3 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => void handleShareInstagramStories()}
          disabled={sharing}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00A3FF] via-[#A855F7] to-[#FFD600] px-4 py-3 text-xs font-bold text-[#050507] transition-opacity hover:opacity-95"
        >
          <Instagram className="h-4 w-4" />
          <span>
            {sharing
              ? "Abrindo compartilhamento..."
              : "Compartilhar nos Stories do Instagram"}
          </span>
          <Share2 className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={handleDownload}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-[11px] font-semibold text-slate-200 transition-colors hover:border-[#FFD600]/60 hover:text-white"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Baixar Imagem (PNG)</span>
        </button>
      </div>
    </div>
  );
}
