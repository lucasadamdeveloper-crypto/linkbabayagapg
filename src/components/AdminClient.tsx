"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Gamepad2,
  HeartHandshake,
  Lock,
  LogOut,
  Plus,
  Save,
  Ticket,
  Trash2,
  Trophy,
  Upload,
  X,
} from "lucide-react";
import type {
  AccentColor,
  GamesPackConfig,
  IconName,
  LinkItem,
  LinkSection,
  SiteConfig,
  SocialItem,
  StatusMode,
} from "@/data/config";
import type { FederalLotteryResult } from "@/lib/lottery";
import type { RaffleDrawItem } from "@/lib/raffles";
import type { BrowserGameItem, GameStatus } from "@/data/gamesCatalog";
import type { GamesCatalogData } from "@/lib/gamesCatalogStore";
import { BrandIcon } from "@/components/Icons";

interface RecentOrderItem {
  id: string;
  supporterName: string | null;
  message: string | null;
  email: string;
  amount: number;
  status: string;
  periodMonth: string | null;
  ticketNumber: number | null;
  ticketCode: string | null;
  createdAt: string;
  paidAt: string | null;
}

interface AdminClientProps {
  initialAuthenticated: boolean;
  initialConfig: SiteConfig;
  initialOrders: RecentOrderItem[];
  initialLottery: FederalLotteryResult | null;
  initialDraws: RaffleDrawItem[];
  initialCatalog: GamesCatalogData;
  currentMonth: string;
  currentMonthTicketsCount: number;
}

const ICON_OPTIONS: { value: IconName; label: string }[] = [
  { value: "youtube", label: "YouTube" },
  { value: "discord", label: "Discord" },
  { value: "globe", label: "Site / Web" },
  { value: "twitch", label: "Twitch" },
  { value: "kick", label: "Kick" },
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "twitter", label: "X / Twitter" },
  { value: "gamepad", label: "Game / Controle" },
  { value: "setup", label: "Setup / PC" },
  { value: "store", label: "Loja / Cupons" },
  { value: "play", label: "Play / Vídeo" },
  { value: "mail", label: "E-mail" },
];

const STATUS_MODES: { value: StatusMode; label: string }[] = [
  { value: "new_video", label: "Novo Vídeo (Amarelo)" },
  { value: "live", label: "Ao Vivo (Pulso Intenso)" },
  { value: "online", label: "Online (Azul)" },
  { value: "offline", label: "Discreto (Cinza)" },
];

export function AdminClient({
  initialAuthenticated,
  initialConfig,
  initialOrders,
  initialLottery,
  initialDraws,
  initialCatalog,
  currentMonth,
  currentMonthTicketsCount,
}: AdminClientProps) {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [config, setConfig] = useState<SiteConfig>(initialConfig);
  const [catalog, setCatalog] = useState<GamesCatalogData>(initialCatalog);
  const [showCatalogList, setShowCatalogList] = useState(false);
  const [savingCatalog, setSavingCatalog] = useState(false);
  const [catalogMessage, setCatalogMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [newGameTitle, setNewGameTitle] = useState("");
  const [newGameConsole, setNewGameConsole] = useState("PS2");
  const [newGameTags, setNewGameTags] = useState("");
  const [newGameStatus, setNewGameStatus] = useState<GameStatus>("Jogável");
  const [newGameUrl, setNewGameUrl] = useState("");
  const [newGameCover, setNewGameCover] = useState("/avatar.jpg");
  const [newGameNotes, setNewGameNotes] = useState("");
  const [draws, setDraws] = useState<RaffleDrawItem[]>(initialDraws);
  const [raffleTitle, setRaffleTitle] = useState("");
  const [rafflePrize, setRafflePrize] = useState("");
  const [rafflePeriodMonth, setRafflePeriodMonth] = useState(currentMonth);
  const [raffleConcurso, setRaffleConcurso] = useState("");
  const [runningDraw, setRunningDraw] = useState(false);
  const [raffleMessage, setRaffleMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setLoginError(data.error || "Senha incorreta.");
      } else {
        setAuthenticated(true);
        setPassword("");
        router.refresh();
      }
    } catch {
      setLoginError("Erro de conexão ao tentar entrar.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const updatedMetadata: SiteConfig = {
        ...config,
        metadata: {
          ...config.metadata,
          title: `${config.profile.name} | Links Oficiais`,
        },
      };

      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedMetadata),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        config?: SiteConfig;
        error?: string;
      };
      if (!res.ok) {
        setSaveMessage({
          type: "error",
          text: data.error || "Erro ao salvar alterações.",
        });
      } else {
        if (data.config) setConfig(data.config);
        setSaveMessage({
          type: "success",
          text: "Alterações salvas e publicadas no site!",
        });
        setTimeout(() => setSaveMessage(null), 4000);
      }
    } catch {
      setSaveMessage({
        type: "error",
        text: "Erro de rede ao salvar alterações.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRunRaffle = async () => {
    setRaffleMessage(null);
    if (!raffleTitle.trim() || !rafflePrize.trim()) {
      setRaffleMessage({
        type: "error",
        text: "Preencha o nome do sorteio e o prêmio.",
      });
      return;
    }

    setRunningDraw(true);
    try {
      const res = await fetch("/api/admin/raffles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: raffleTitle,
          prize: rafflePrize,
          periodMonth: rafflePeriodMonth.trim() || currentMonth,
          concurso: raffleConcurso.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        draw?: RaffleDrawItem;
        error?: string;
      };
      if (!res.ok || !data.draw) {
        setRaffleMessage({
          type: "error",
          text: data.error || "Falha ao realizar sorteio.",
        });
      } else {
        setDraws((prev) => [data.draw!, ...prev]);
        setRaffleTitle("");
        setRafflePrize("");
        setRaffleConcurso("");
        setRaffleMessage({
          type: "success",
          text: `Sorteio realizado! Ganhador: ${data.draw.winnerName} (${data.draw.winnerTicketCode}) pelo Concurso ${data.draw.concurso}!`,
        });
      }
    } catch {
      setRaffleMessage({
        type: "error",
        text: "Erro de conexão ao realizar sorteio.",
      });
    } finally {
      setRunningDraw(false);
    }
  };

  const handleDeleteDraw = async (id: string) => {
    const res = await fetch(`/api/admin/raffles?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setDraws((prev) => prev.filter((d) => d.id !== id));
    }
  };

  const persistCatalog = async (nextCatalog: GamesCatalogData) => {
    setSavingCatalog(true);
    setCatalogMessage(null);
    try {
      const res = await fetch("/api/admin/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextCatalog),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        catalog?: GamesCatalogData;
        error?: string;
      };
      if (!res.ok || !data.catalog) {
        setCatalogMessage({
          type: "error",
          text: data.error || "Erro ao salvar catálogo de jogos.",
        });
      } else {
        setCatalog(data.catalog);
        setCatalogMessage({
          type: "success",
          text: `Catálogo atualizado (${data.catalog.games.length} jogos em /jogos)!`,
        });
      }
    } catch {
      setCatalogMessage({
        type: "error",
        text: "Erro de conexão ao salvar catálogo.",
      });
    } finally {
      setSavingCatalog(false);
    }
  };

  const handleAddCatalogGame = async () => {
    if (!newGameTitle.trim() || !newGameUrl.trim()) {
      setCatalogMessage({
        type: "error",
        text: "Preencha pelo menos o nome do jogo e o link.",
      });
      return;
    }

    const item: BrowserGameItem = {
      id: `game-${Date.now()}`,
      title: newGameTitle.trim(),
      console: newGameConsole.trim() || "Navegador",
      tags: newGameTags
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      status: newGameStatus,
      url: newGameUrl.trim(),
      cover: newGameCover.trim() || "/avatar.jpg",
      notes: newGameNotes.trim() || undefined,
    };

    const nextCatalog: GamesCatalogData = {
      ...catalog,
      games: [...catalog.games, item],
    };

    await persistCatalog(nextCatalog);
    setNewGameTitle("");
    setNewGameTags("");
    setNewGameUrl("");
    setNewGameNotes("");
  };

  const handleRemoveCatalogGame = async (id: string) => {
    const nextCatalog: GamesCatalogData = {
      ...catalog,
      games: catalog.games.filter((g) => g.id !== id),
    };
    await persistCatalog(nextCatalog);
  };

  const processImageFile = (
    file: File,
    size: number,
    preserveAlpha: boolean,
    onDone: (dataUrl: string) => void
  ) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Crop central quadrado mantendo proporção
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const mimeType = preserveAlpha ? "image/webp" : "image/jpeg";
        const dataUrl = canvas.toDataURL(mimeType, 0.88);
        onDone(dataUrl);
      };
      if (typeof reader.result === "string") {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processImageFile(file, 360, false, (dataUrl) => {
      setConfig((prev) => ({
        ...prev,
        profile: { ...prev.profile, avatarUrl: dataUrl },
      }));
    });
  };

  const handleLinkImageUpload = (
    index: number,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processImageFile(file, 144, true, (dataUrl) => {
      updateLink(index, { imageUrl: dataUrl });
    });
  };

  const updateGamesPack = (patch: Partial<GamesPackConfig>) => {
    setConfig((prev) => ({
      ...prev,
      gamesPack: {
        enabled: prev.gamesPack?.enabled ?? true,
        badge: prev.gamesPack?.badge ?? "Apoie o Babayaga",
        title: prev.gamesPack?.title ?? "Fortaleça o Babayaga e a Comunidade",
        subtitle: prev.gamesPack?.subtitle ?? "",
        supportNote: prev.gamesPack?.supportNote ?? "",
        price: prev.gamesPack?.price ?? 5,
        buttonLabel: prev.gamesPack?.buttonLabel ?? "Apoiar com Pix",
        highlights: prev.gamesPack?.highlights ?? [],
        ...patch,
      },
    }));
  };

  const addLink = (section: LinkSection = "main") => {
    const isGame = section === "games";
    const newItem: LinkItem = {
      id: `link-${Date.now()}`,
      title: isGame ? "Novo Jogo Hypado" : "Novo Link",
      subtitle: isGame ? "Jogo que viralizou no canal" : "Descrição curta do link",
      url: "https://",
      icon: isGame ? "gamepad" : "globe",
      accent: config.links.length % 2 === 0 ? "yellow" : "blue",
      badge: isGame ? "JOGOS WEB" : "",
      section,
    };
    setConfig((prev) => ({
      ...prev,
      links: [...prev.links, newItem],
    }));
  };

  const updateLink = (index: number, patch: Partial<LinkItem>) => {
    setConfig((prev) => {
      const next = [...prev.links];
      next[index] = { ...next[index], ...patch };
      return { ...prev, links: next };
    });
  };

  const moveLink = (index: number, direction: -1 | 1) => {
    setConfig((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.links.length) return prev;
      const next = [...prev.links];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, links: next };
    });
  };

  const removeLink = (index: number) => {
    setConfig((prev) => ({
      ...prev,
      links: prev.links.filter((_, i) => i !== index),
    }));
  };

  const addSocial = () => {
    const newSocial: SocialItem = {
      id: `social-${Date.now()}`,
      label: "Nova Rede",
      url: "https://",
      icon: "globe",
      accent: "blue",
    };
    setConfig((prev) => ({
      ...prev,
      socials: [...prev.socials, newSocial],
    }));
  };

  const updateSocial = (index: number, patch: Partial<SocialItem>) => {
    setConfig((prev) => {
      const next = [...prev.socials];
      next[index] = { ...next[index], ...patch };
      return { ...prev, socials: next };
    });
  };

  const removeSocial = (index: number) => {
    setConfig((prev) => ({
      ...prev,
      socials: prev.socials.filter((_, i) => i !== index),
    }));
  };

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050507] px-4 text-slate-50">
        <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0B0D14]/90 p-6 shadow-[0_0_50px_rgba(0,163,255,0.12)] backdrop-blur-xl">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#00A3FF]/35 bg-[#00A3FF]/10 text-[#00A3FF]">
            <Lock className="h-6 w-6" />
          </div>

          <h1 className="font-display text-xl font-bold text-white">
            Painel do Criador
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Digite sua senha de administrador para adicionar, editar ou remover
            links do site.
          </p>

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Senha de acesso
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full rounded-xl border border-white/15 bg-[#050507] px-3.5 py-2.5 pr-10 text-sm text-white outline-none transition-colors focus:border-[#00A3FF]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 hover:text-white"
                  aria-label="Mostrar senha"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-4 py-2.5 text-sm font-bold text-[#050507] transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              {loggingIn ? "Entrando..." : "Entrar no Painel"}
            </button>
          </form>

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="text-xs text-slate-400 underline-offset-4 hover:text-white hover:underline"
            >
              ← Voltar para a página inicial
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050507] pb-16 text-slate-100">
      {/* Barra superior fixa */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050507]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div>
            <h1 className="font-display text-lg font-bold text-white">
              Painel {config.profile.name}
            </h1>
            <p className="text-[11px] text-slate-400">
              Edite seus links e clique em Salvar para atualizar o site na hora
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#00A3FF]/50 hover:text-white"
            >
              <span>Ver Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-4 py-2 text-xs font-bold text-[#050507] transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? "Salvando..." : "Salvar e Publicar"}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="Sair do painel"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-400 transition-colors hover:border-red-400/40 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-6 max-w-3xl space-y-6 px-4 sm:px-6">
        {saveMessage && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
              saveMessage.type === "success"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-red-500/40 bg-red-500/10 text-red-300"
            }`}
          >
            {saveMessage.type === "success" && <Check className="h-4 w-4" />}
            <span>{saveMessage.text}</span>
          </div>
        )}

        {/* 1. LINKS PRINCIPAIS */}
        <section className="rounded-2xl border border-white/10 bg-[#0B0D14]/80 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Links Principais
              </h2>
              <p className="text-xs text-slate-400">
                Adicione, edite, reordene ou remova os botões da sua página.
                Links em <strong>Jogos da Vez</strong> ou com{" "}
                <strong>#jogos</strong> na tag exibem um pop-up de apoio antes
                de abrir o destino.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => addLink("main")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#00A3FF]/45 bg-[#00A3FF]/15 px-3 py-2 text-xs font-bold text-[#00A3FF] transition-colors hover:bg-[#00A3FF] hover:text-[#050507]"
              >
                <Plus className="h-4 w-4" />
                <span>Adicionar Link</span>
              </button>
              <button
                type="button"
                onClick={() => addLink("games")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFD600]/45 bg-[#FFD600]/15 px-3 py-2 text-xs font-bold text-[#FFD600] transition-colors hover:bg-[#FFD600] hover:text-[#050507]"
              >
                <Plus className="h-4 w-4" />
                <span>Adicionar Jogo da Vez</span>
              </button>
            </div>
          </div>

          {/* Título e subtítulo da seção Jogos da Vez */}
          <div className="mt-4 rounded-xl border border-[#FFD600]/20 bg-[#050507]/60 p-3.5">
            <p className="mb-2 text-[11px] font-semibold text-[#FFD600]">
              Cabeçalho da seção &quot;Jogos da Vez&quot; (aparece acima dos jogos marcados abaixo)
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={config.gamesSection?.title ?? "Jogos da Vez"}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    gamesSection: {
                      title: e.target.value,
                      subtitle:
                        prev.gamesSection?.subtitle ??
                        "Os mais hypados que viralizaram nos vídeos!",
                      badge: prev.gamesSection?.badge ?? "HYPADOS",
                    },
                  }))
                }
                placeholder="Jogos da Vez"
                className="rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-1.5 text-xs text-white outline-none focus:border-[#FFD600]"
              />
              <input
                type="text"
                value={
                  config.gamesSection?.subtitle ??
                  "Os mais hypados que viralizaram nos vídeos!"
                }
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    gamesSection: {
                      title: prev.gamesSection?.title ?? "Jogos da Vez",
                      subtitle: e.target.value,
                      badge: prev.gamesSection?.badge ?? "HYPADOS",
                    },
                  }))
                }
                placeholder="Subtítulo da seção"
                className="rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-1.5 text-xs text-white outline-none focus:border-[#FFD600]"
              />
              <input
                type="text"
                value={config.gamesSection?.badge ?? "HYPADOS"}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    gamesSection: {
                      title: prev.gamesSection?.title ?? "Jogos da Vez",
                      subtitle:
                        prev.gamesSection?.subtitle ??
                        "Os mais hypados que viralizaram nos vídeos!",
                      badge: e.target.value,
                    },
                  }))
                }
                placeholder="Badge (ex: HYPADOS)"
                className="rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-1.5 text-xs text-white outline-none focus:border-[#FFD600]"
              />
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {config.links.map((link, idx) => (
              <div
                key={link.id}
                className="rounded-xl border border-white/10 bg-[#050507]/80 p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border ${
                        link.accent === "yellow"
                          ? "border-[#FFD600]/40 bg-[#FFD600]/10 text-[#FFD600]"
                          : "border-[#00A3FF]/40 bg-[#00A3FF]/10 text-[#00A3FF]"
                      }`}
                    >
                      {link.imageUrl ? (
                        <img
                          src={link.imageUrl}
                          alt={link.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <BrandIcon name={link.icon} className="h-4 w-4" />
                      )}
                    </span>
                    <span className="text-xs font-semibold text-slate-300">
                      Link #{idx + 1}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                        link.section === "games"
                          ? "bg-[#FFD600]/15 text-[#FFD600]"
                          : "bg-white/10 text-slate-300"
                      }`}
                    >
                      {link.section === "games" ? "Jogos da Vez" : "Principal"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveLink(idx, -1)}
                      disabled={idx === 0}
                      title="Subir"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLink(idx, 1)}
                      disabled={idx === config.links.length - 1}
                      title="Descer"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLink(idx)}
                      title="Excluir link"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/25 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Título do botão
                    </label>
                    <input
                      type="text"
                      value={link.title}
                      onChange={(e) =>
                        updateLink(idx, { title: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-2 text-sm text-white outline-none focus:border-[#00A3FF]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      URL / Endereço
                    </label>
                    <input
                      type="text"
                      value={link.url}
                      onChange={(e) => updateLink(idx, { url: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-2 text-sm text-white outline-none focus:border-[#00A3FF]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Subtítulo curto (opcional)
                    </label>
                    <input
                      type="text"
                      value={link.subtitle || ""}
                      onChange={(e) =>
                        updateLink(idx, { subtitle: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-2 text-sm text-white outline-none focus:border-[#00A3FF]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">
                        Seção
                      </label>
                      <select
                        value={link.section || "main"}
                        onChange={(e) =>
                          updateLink(idx, {
                            section: e.target.value as LinkSection,
                          })
                        }
                        className="w-full rounded-lg border border-white/15 bg-[#0B0D14] px-2 py-2 text-xs text-white outline-none focus:border-[#FFD600]"
                      >
                        <option value="main">Links Principais</option>
                        <option value="games">Jogos da Vez</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">
                        Ícone
                      </label>
                      <select
                        value={link.icon}
                        onChange={(e) =>
                          updateLink(idx, { icon: e.target.value as IconName })
                        }
                        className="w-full rounded-lg border border-white/15 bg-[#0B0D14] px-2 py-2 text-xs text-white outline-none focus:border-[#00A3FF]"
                      >
                        {ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">
                        Cor Neon
                      </label>
                      <select
                        value={link.accent || "blue"}
                        onChange={(e) =>
                          updateLink(idx, {
                            accent: e.target.value as AccentColor,
                          })
                        }
                        className="w-full rounded-lg border border-white/15 bg-[#0B0D14] px-2 py-2 text-xs text-white outline-none focus:border-[#00A3FF]"
                      >
                        <option value="blue">Azul</option>
                        <option value="yellow">Amarelo</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] text-slate-400">
                        Tag (opcional)
                      </label>
                      <input
                        type="text"
                        value={link.badge || ""}
                        onChange={(e) =>
                          updateLink(idx, { badge: e.target.value })
                        }
                        placeholder="NOVO"
                        className="w-full rounded-lg border border-white/15 bg-[#0B0D14] px-2.5 py-2 text-xs text-white outline-none focus:border-[#00A3FF]"
                      />
                    </div>
                  </div>

                  {/* Imagem personalizada no lugar do ícone */}
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Imagem personalizada no botão (opcional — substitui o ícone)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-2 text-xs font-medium text-white transition-colors hover:border-[#00A3FF]">
                        <Upload className="h-3.5 w-3.5 text-[#00A3FF]" />
                        <span>Enviar imagem</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleLinkImageUpload(idx, e)}
                          className="hidden"
                        />
                      </label>

                      <input
                        type="text"
                        value={
                          link.imageUrl?.startsWith("data:")
                            ? "Imagem enviada do dispositivo"
                            : link.imageUrl || ""
                        }
                        readOnly={Boolean(link.imageUrl?.startsWith("data:"))}
                        onChange={(e) =>
                          updateLink(idx, { imageUrl: e.target.value })
                        }
                        placeholder="Ou cole a URL de uma imagem (https://...)"
                        className="min-w-[180px] flex-1 rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-2 text-xs text-slate-200 outline-none focus:border-[#00A3FF]"
                      />

                      {link.imageUrl && (
                        <button
                          type="button"
                          onClick={() => updateLink(idx, { imageUrl: undefined })}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-2 text-xs text-slate-300 transition-colors hover:border-red-400/50 hover:text-red-300"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Usar ícone</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. PERFIL & STATUS */}
        <section className="rounded-2xl border border-white/10 bg-[#0B0D14]/80 p-5">
          <h2 className="font-display text-base font-bold text-white">
            Perfil, Avatar & Status
          </h2>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <img
              src={config.profile.avatarUrl}
              alt="Preview do avatar"
              className="h-20 w-20 rounded-full border-2 border-[#00A3FF] object-cover"
            />
            <div className="flex-1 space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-white hover:border-[#00A3FF]">
                <Upload className="h-3.5 w-3.5 text-[#00A3FF]" />
                <span>Enviar nova foto do dispositivo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={config.profile.avatarUrl}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, avatarUrl: e.target.value },
                  }))
                }
                placeholder="/avatar.jpg ou URL da imagem"
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-xs text-slate-300 outline-none focus:border-[#00A3FF]"
              />
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Nome / Nick
              </label>
              <input
                type="text"
                value={config.profile.name}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, name: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#00A3FF]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                @Handle
              </label>
              <input
                type="text"
                value={config.profile.handle}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, handle: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#00A3FF]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] text-slate-400">
                Bio / Subtítulo
              </label>
              <textarea
                rows={2}
                value={config.profile.bio}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, bio: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#00A3FF]"
              />
            </div>
          </div>

          {/* Status Badge */}
          <div className="mt-4 rounded-xl border border-white/10 bg-[#050507]/70 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">
                Badge de Status (ex: Ao vivo / Novo vídeo)
              </span>
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={config.profile.status.enabled}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      profile: {
                        ...prev.profile,
                        status: {
                          ...prev.profile.status,
                          enabled: e.target.checked,
                        },
                      },
                    }))
                  }
                  className="accent-[#00A3FF]"
                />
                Exibir
              </label>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={config.profile.status.label}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    profile: {
                      ...prev.profile,
                      status: {
                        ...prev.profile.status,
                        label: e.target.value,
                      },
                    },
                  }))
                }
                placeholder="Novo vídeo no canal"
                className="rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-2 text-xs text-white outline-none focus:border-[#00A3FF]"
              />
              <select
                value={config.profile.status.mode}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    profile: {
                      ...prev.profile,
                      status: {
                        ...prev.profile.status,
                        mode: e.target.value as StatusMode,
                      },
                    },
                  }))
                }
                className="rounded-lg border border-white/15 bg-[#0B0D14] px-2.5 py-2 text-xs text-white outline-none focus:border-[#00A3FF]"
              >
                {STATUS_MODES.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={config.profile.status.url || ""}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    profile: {
                      ...prev.profile,
                      status: { ...prev.profile.status, url: e.target.value },
                    },
                  }))
                }
                placeholder="Link ao clicar (opcional)"
                className="rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-2 text-xs text-white outline-none focus:border-[#00A3FF]"
              />
            </div>
          </div>
        </section>

        {/* 3. CARD DE DESTAQUE */}
        <section className="rounded-2xl border border-white/10 bg-[#0B0D14]/80 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Card de Destaque (Topo)
              </h2>
              <p className="text-xs text-slate-400">
                Link principal maior destacado acima dos demais botões.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={config.featured.enabled}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    featured: { ...prev.featured, enabled: e.target.checked },
                  }))
                }
                className="accent-[#FFD600]"
              />
              Ativado
            </label>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={config.featured.badge}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  featured: { ...prev.featured, badge: e.target.value },
                }))
              }
              placeholder="Badge (ex: YOUTUBE)"
              className="rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600]"
            />
            <input
              type="text"
              value={config.featured.ctaLabel}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  featured: { ...prev.featured, ctaLabel: e.target.value },
                }))
              }
              placeholder="Texto do botão"
              className="rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600]"
            />
            <input
              type="text"
              value={config.featured.title}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  featured: { ...prev.featured, title: e.target.value },
                }))
              }
              placeholder="Título do destaque"
              className="rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600] sm:col-span-2"
            />
            <input
              type="text"
              value={config.featured.subtitle}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  featured: { ...prev.featured, subtitle: e.target.value },
                }))
              }
              placeholder="Subtítulo"
              className="rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600] sm:col-span-2"
            />
            <input
              type="text"
              value={config.featured.url}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  featured: { ...prev.featured, url: e.target.value },
                }))
              }
              placeholder="URL de destino"
              className="rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600]"
            />
            <select
              value={config.featured.accent}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  featured: {
                    ...prev.featured,
                    accent: e.target.value as AccentColor,
                  },
                }))
              }
              className="rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600]"
            >
              <option value="yellow">Destaque Amarelo</option>
              <option value="blue">Destaque Azul</option>
            </select>
          </div>
        </section>

        {/* 4. ÍCONES SOCIAIS RÁPIDOS */}
        <section className="rounded-2xl border border-white/10 bg-[#0B0D14]/80 p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Ícones Rápidos (Abaixo da Bio)
              </h2>
              <p className="text-xs text-slate-400">
                Botões compactos logo abaixo do seu perfil.
              </p>
            </div>
            <button
              type="button"
              onClick={addSocial}
              className="inline-flex items-center gap-1 rounded-xl border border-[#00A3FF]/45 bg-[#00A3FF]/15 px-3 py-1.5 text-xs font-bold text-[#00A3FF] hover:bg-[#00A3FF] hover:text-[#050507]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Adicionar</span>
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {config.socials.map((soc, idx) => (
              <div
                key={soc.id}
                className="grid grid-cols-1 gap-2 rounded-xl border border-white/10 bg-[#050507]/80 p-3 sm:grid-cols-[120px_1fr_110px_90px_36px]"
              >
                <input
                  type="text"
                  value={soc.label}
                  onChange={(e) =>
                    updateSocial(idx, { label: e.target.value })
                  }
                  placeholder="Nome"
                  className="rounded-lg border border-white/15 bg-[#0B0D14] px-2.5 py-1.5 text-xs text-white outline-none"
                />
                <input
                  type="text"
                  value={soc.url}
                  onChange={(e) => updateSocial(idx, { url: e.target.value })}
                  placeholder="https://..."
                  className="rounded-lg border border-white/15 bg-[#0B0D14] px-2.5 py-1.5 text-xs text-white outline-none"
                />
                <select
                  value={soc.icon}
                  onChange={(e) =>
                    updateSocial(idx, { icon: e.target.value as IconName })
                  }
                  className="rounded-lg border border-white/15 bg-[#0B0D14] px-2 py-1.5 text-xs text-white outline-none"
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <select
                  value={soc.accent || "blue"}
                  onChange={(e) =>
                    updateSocial(idx, {
                      accent: e.target.value as AccentColor,
                    })
                  }
                  className="rounded-lg border border-white/15 bg-[#0B0D14] px-2 py-1.5 text-xs text-white outline-none"
                >
                  <option value="blue">Azul</option>
                  <option value="yellow">Amarelo</option>
                </select>
                <button
                  type="button"
                  onClick={() => removeSocial(idx)}
                  aria-label="Remover ícone social"
                  className="flex h-8 w-full items-center justify-center rounded-lg border border-red-500/25 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 5. PÁGINA DE APOIO (/apoie) */}
        <section className="rounded-2xl border border-[#FFD600]/25 bg-[#0B0D14]/85 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#FFD600]/35 bg-[#FFD600]/10 text-[#FFD600]">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-white">
                  Página de Apoio (/apoie)
                </h2>
                <p className="text-xs text-slate-400">
                  Personalize o banner e a página do Pix de qualquer valor (sorteios, rifas e comunidade).
                </p>
              </div>
            </div>

            <Link
              href="/apoie"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#FFD600]/50 hover:text-white"
            >
              <span>Abrir /apoie</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Configurações da página /apoie */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#050507] px-3 py-2 sm:col-span-2">
              <span className="text-xs font-medium text-slate-300">
                Banner e página /apoie ativados
              </span>
              <input
                type="checkbox"
                checked={config.gamesPack?.enabled ?? true}
                onChange={(e) =>
                  updateGamesPack({ enabled: e.target.checked })
                }
                className="accent-[#FFD600]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Selo no topo
              </label>
              <input
                type="text"
                value={config.gamesPack?.badge ?? ""}
                onChange={(e) => updateGamesPack({ badge: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Valor sugerido inicial (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                value={config.gamesPack?.price ?? 5}
                onChange={(e) =>
                  updateGamesPack({ price: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] text-slate-400">
                Título principal
              </label>
              <input
                type="text"
                value={config.gamesPack?.title ?? ""}
                onChange={(e) => updateGamesPack({ title: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] text-slate-400">
                Subtítulo
              </label>
              <textarea
                rows={2}
                value={config.gamesPack?.subtitle ?? ""}
                onChange={(e) => updateGamesPack({ subtitle: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] text-slate-400">
                Texto explicando para onde vai o apoio
              </label>
              <textarea
                rows={2}
                value={config.gamesPack?.supportNote ?? ""}
                onChange={(e) =>
                  updateGamesPack({ supportNote: e.target.value })
                }
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] text-slate-400">
                Texto do botão Pix
              </label>
              <input
                type="text"
                value={config.gamesPack?.buttonLabel ?? ""}
                onChange={(e) =>
                  updateGamesPack({ buttonLabel: e.target.value })
                }
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] text-slate-400">
                Destinos do apoio (1 por linha)
              </label>
              <textarea
                rows={4}
                value={(config.gamesPack?.highlights ?? []).join("\n")}
                onChange={(e) =>
                  updateGamesPack({
                    highlights: e.target.value.split("\n"),
                  })
                }
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#FFD600]"
              />
            </div>
          </div>

          {/* Últimos Apoios Pix */}
          {initialOrders.length > 0 && (
            <div className="mt-5 border-t border-white/10 pt-4">
              <h3 className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                Últimos Apoios Pix ({initialOrders.length})
              </h3>
              <div className="mt-2.5 space-y-2">
                {initialOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#050507]/80 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-slate-200">
                          {ord.supporterName || "Apoiador da Tropa"}
                        </span>
                        {ord.ticketCode && (
                          <span className="rounded bg-[#FFD600]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#FFD600]">
                            {ord.ticketCode}
                          </span>
                        )}
                      </div>
                      {ord.message && (
                        <p className="truncate text-[11px] text-slate-400">
                          &ldquo;{ord.message}&rdquo;
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-slate-200">
                        R$ {ord.amount.toFixed(2).replace(".", ",")}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                          ord.status === "paid"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {ord.status === "paid" ? "Pago" : ord.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 6. SORTEIOS & LOTERIA FEDERAL (/sorteios) */}
        <section className="rounded-2xl border border-[#00A3FF]/30 bg-[#0B0D14]/85 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#00A3FF]/35 bg-[#00A3FF]/10 text-[#00A3FF]">
                <Ticket className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-white">
                  Sorteios pela Loteria Federal (/sorteios)
                </h2>
                <p className="text-xs text-slate-400">
                  {initialLottery
                    ? `Último Concurso ${initialLottery.concurso} (${initialLottery.data}) • 1º Prêmio: ${initialLottery.premios[0]} • ${currentMonthTicketsCount} código(s) em ${currentMonth}`
                    : `Consulte automaticamente a Loteria Federal para sortear os códigos (${currentMonthTicketsCount} em ${currentMonth}).`}
                </p>
              </div>
            </div>

            <Link
              href="/sorteios"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#00A3FF]/50 hover:text-white"
            >
              <span>Abrir /sorteios</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Nome do Sorteio
              </label>
              <input
                type="text"
                value={raffleTitle}
                onChange={(e) => setRaffleTitle(e.target.value)}
                placeholder="Ex: Sorteio da Tropa #01"
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#00A3FF]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Prêmio
              </label>
              <input
                type="text"
                value={rafflePrize}
                onChange={(e) => setRafflePrize(e.target.value)}
                placeholder="Ex: Gift Card R$ 50"
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#00A3FF]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Mês dos participantes
              </label>
              <input
                type="month"
                value={rafflePeriodMonth}
                onChange={(e) => setRafflePeriodMonth(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#00A3FF]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Concurso (vazio = último)
              </label>
              <input
                type="number"
                value={raffleConcurso}
                onChange={(e) => setRaffleConcurso(e.target.value)}
                placeholder={
                  initialLottery ? String(initialLottery.concurso) : "Último"
                }
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#00A3FF]"
              />
            </div>
          </div>

          {raffleMessage && (
            <p
              className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
                raffleMessage.type === "success"
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-red-500/40 bg-red-500/10 text-red-300"
              }`}
            >
              {raffleMessage.text}
            </p>
          )}

          <button
            type="button"
            onClick={() => void handleRunRaffle()}
            disabled={runningDraw}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-4 py-2.5 text-xs font-bold text-[#050507] transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            <Trophy className="h-4 w-4" />
            <span>
              {runningDraw
                ? "Consultando Loteria Federal..."
                : "Sortear Agora com a Loteria Federal"}
            </span>
          </button>

          {draws.length > 0 && (
            <div className="mt-5 border-t border-white/10 pt-4">
              <h3 className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                Sorteios Realizados ({draws.length})
              </h3>
              <div className="mt-2.5 space-y-2">
                {draws.map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#050507]/80 px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-white">
                        {d.title}
                      </span>{" "}
                      <span className="text-[#FFD600]">({d.prize})</span>
                      <p className="text-[11px] text-slate-400">
                        Ganhador: <strong className="text-white">{d.winnerName}</strong>{" "}
                        • Código <strong>{d.winnerTicketCode}</strong> • Concurso{" "}
                        {d.concurso}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteDraw(d.id)}
                      title="Excluir sorteio"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/25 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 7. CATÁLOGO JOGOS DE NAVEGADOR (/jogos) */}
        <section className="rounded-2xl border border-purple-400/30 bg-[#0B0D14]/85 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-400/35 bg-purple-500/15 text-purple-300">
                <Gamepad2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-white">
                  Catálogo Jogos de Navegador (/jogos)
                </h2>
                <p className="text-xs text-slate-400">
                  {catalog.games.length} jogos cadastrados • Adicione ou remova
                  jogos da aba estilo Notion
                </p>
              </div>
            </div>

            <Link
              href="/jogos"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-purple-400/50 hover:text-white"
            >
              <span>Abrir /jogos</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Adicionar novo jogo */}
          <div className="mt-4 rounded-xl border border-white/10 bg-[#050507]/80 p-4">
            <h3 className="text-xs font-bold text-purple-200 uppercase">
              + Adicionar novo jogo ao catálogo
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={newGameTitle}
                onChange={(e) => setNewGameTitle(e.target.value)}
                placeholder="Nome do jogo (ex: Silent Hill 2)"
                className="rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-2 text-sm text-white outline-none focus:border-purple-400"
              />
              <input
                type="text"
                value={newGameUrl}
                onChange={(e) => setNewGameUrl(e.target.value)}
                placeholder="Link do jogo (https://...)"
                className="rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-2 text-sm text-white outline-none focus:border-purple-400"
              />
              <input
                type="text"
                value={newGameConsole}
                onChange={(e) => setNewGameConsole(e.target.value)}
                placeholder="Console (PS2, PSP, PC, N64...)"
                className="rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-2 text-xs text-white outline-none focus:border-purple-400"
              />
              <input
                type="text"
                value={newGameTags}
                onChange={(e) => setNewGameTags(e.target.value)}
                placeholder="Tags separadas por vírgula (ação, corrida)"
                className="rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-2 text-xs text-white outline-none focus:border-purple-400"
              />
              <select
                value={newGameStatus}
                onChange={(e) => setNewGameStatus(e.target.value as GameStatus)}
                className="rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-2 text-xs text-white outline-none focus:border-purple-400"
              >
                <option value="Jogável">Jogável</option>
                <option value="Em desenvolvimento">Em desenvolvimento</option>
              </select>
              <div className="flex items-center gap-2">
                <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-2 text-xs text-white hover:border-purple-400">
                  <Upload className="h-3.5 w-3.5 text-purple-300" />
                  <span>Capa</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        processImageFile(f, 320, false, (url) =>
                          setNewGameCover(url)
                        );
                      }
                    }}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={
                    newGameCover.startsWith("data:")
                      ? "Imagem enviada"
                      : newGameCover
                  }
                  readOnly={newGameCover.startsWith("data:")}
                  onChange={(e) => setNewGameCover(e.target.value)}
                  placeholder="URL da capa"
                  className="min-w-0 flex-1 rounded-lg border border-white/15 bg-[#0B0D14] px-2.5 py-2 text-xs text-slate-300 outline-none"
                />
              </div>
              <input
                type="text"
                value={newGameNotes}
                onChange={(e) => setNewGameNotes(e.target.value)}
                placeholder="Observações opcionais (ex: Precisa de cadastro, sem pular cutscene)"
                className="rounded-lg border border-white/15 bg-[#0B0D14] px-3 py-2 text-xs text-white outline-none focus:border-purple-400 sm:col-span-2"
              />
            </div>

            {catalogMessage && (
              <p
                className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
                  catalogMessage.type === "success"
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border-red-500/40 bg-red-500/10 text-red-300"
                }`}
              >
                {catalogMessage.text}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => void handleAddCatalogGame()}
                disabled={savingCatalog}
                className="inline-flex items-center gap-1.5 rounded-xl bg-purple-400 px-4 py-2 text-xs font-bold text-[#050507] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {savingCatalog ? "Salvando..." : "Adicionar Jogo em /jogos"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowCatalogList((v) => !v)}
                className="text-xs font-semibold text-purple-300 hover:underline"
              >
                {showCatalogList
                  ? "Ocultar lista de jogos"
                  : `Gerenciar ${catalog.games.length} jogos existentes`}
              </button>
            </div>
          </div>

          {showCatalogList && (
            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
              {catalog.games.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#050507]/80 px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <img
                      src={g.cover}
                      alt={g.title}
                      className="h-9 w-7 shrink-0 rounded object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">
                        {g.title}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {g.console} • {g.status}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemoveCatalogGame(g.id)}
                    title="Remover jogo"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-red-500/25 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 8. RODAPÉ & CONTATO COMERCIAL */}
        <section className="rounded-2xl border border-white/10 bg-[#0B0D14]/80 p-5">
          <h2 className="font-display text-base font-bold text-white">
            Rodapé & Contato Comercial
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                Nome nos direitos autorais
              </label>
              <input
                type="text"
                value={config.footer.copyrightName}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    footer: { ...prev.footer, copyrightName: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#00A3FF]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">
                E-mail comercial / parcerias
              </label>
              <input
                type="email"
                value={config.footer.businessEmail}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    footer: { ...prev.footer, businessEmail: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-white/15 bg-[#050507] px-3 py-2 text-sm text-white outline-none focus:border-[#00A3FF]"
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
