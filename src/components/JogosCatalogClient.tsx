"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Gamepad2,
  Globe,
  HeartHandshake,
  LayoutGrid,
  List,
  Search,
  ShieldAlert,
  Terminal,
  Ticket,
  Trophy,
  X,
} from "lucide-react";
import type { SiteConfig } from "@/data/config";
import type { BrowserGameItem } from "@/data/gamesCatalog";
import type { GamesCatalogData } from "@/lib/gamesCatalogStore";
import { AmbientBackground } from "@/components/AmbientBackground";
import { GameCover } from "@/components/GameCover";

interface JogosCatalogClientProps {
  config: SiteConfig;
  catalog: GamesCatalogData;
}

export function JogosCatalogClient({
  config,
  catalog,
}: JogosCatalogClientProps) {
  const [search, setSearch] = useState("");
  const [selectedConsole, setSelectedConsole] = useState<string>("Todos");
  const [selectedTag, setSelectedTag] = useState<string>("Todas");
  const [viewMode, setViewMode] = useState<"gallery" | "list">("gallery");
  const [showSites, setShowSites] = useState(false);
  const [activeGame, setActiveGame] = useState<BrowserGameItem | null>(null);
  const [activeSite, setActiveSite] = useState<{
    name: string;
    description: string;
    url: string;
  } | null>(null);

  const consoles = useMemo(() => {
    const set = new Set<string>();
    catalog.games.forEach((g) => {
      if (g.console) set.add(g.console);
    });
    return ["Todos", ...Array.from(set)];
  }, [catalog.games]);

  const tags = useMemo(() => {
    const set = new Set<string>();
    catalog.games.forEach((g) => {
      g.tags.forEach((t) => set.add(t));
    });
    return ["Todas", ...Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"))];
  }, [catalog.games]);

  const filteredGames = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.games.filter((game) => {
      const matchesSearch =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.console.toLowerCase().includes(q) ||
        game.tags.some((t) => t.toLowerCase().includes(q));
      const matchesConsole =
        selectedConsole === "Todos" || game.console === selectedConsole;
      const matchesTag =
        selectedTag === "Todas" || game.tags.includes(selectedTag);
      return matchesSearch && matchesConsole && matchesTag;
    });
  }, [catalog.games, search, selectedConsole, selectedTag]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[#050507] text-slate-50">
        <AmbientBackground />

        <main className="relative z-10 mx-auto w-full max-w-5xl px-4 pt-8 pb-16 sm:px-6 sm:pt-10">
          {/* Topo de Navegação */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-md transition-colors hover:border-[#00A3FF]/50 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#00A3FF]" />
              <span>Voltar para {config.profile.name}</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/mural"
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD600]/35 bg-[#FFD600]/10 px-3 py-1.5 text-xs font-semibold text-[#FFD600] transition-colors hover:bg-[#FFD600] hover:text-[#050507]"
              >
                <Trophy className="h-3.5 w-3.5" />
                <span>Mural</span>
              </Link>
              <Link
                href="/sorteios"
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#00A3FF]/40 bg-[#00A3FF]/10 px-3 py-1.5 text-xs font-semibold text-[#38BDF8] transition-colors hover:bg-[#00A3FF]/20"
              >
                <Ticket className="h-3.5 w-3.5" />
                <span>Sorteios</span>
              </Link>
              <Link
                href="/apoie"
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#00A3FF] to-[#FFD600] px-3.5 py-1.5 text-xs font-bold text-[#050507] transition-opacity hover:opacity-95"
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>Apoiar</span>
              </Link>
            </div>
          </div>

          {/* Título Estilo Notion */}
          <motion.header
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-6"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#00A3FF]/40 bg-[#00A3FF]/10 text-2xl shadow-[0_0_24px_rgba(0,163,255,0.2)]">
                🎮
              </span>
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Jogos de navegador
                </h1>
                <p className="text-xs text-slate-400">
                  Catálogo {config.profile.name} • {catalog.games.length} jogos
                  ordenados de A → Z
                </p>
              </div>
            </div>
          </motion.header>

          {/* Callouts estilo Notion */}
          <section className="mt-6 grid gap-3 sm:grid-cols-2">
            {/* Callout Boas-vindas (Azul) */}
            <div className="rounded-2xl border border-[#00A3FF]/30 bg-[#0A1322]/75 p-4 backdrop-blur-xl">
              <div className="flex items-start gap-3">
                <span className="text-lg">👋</span>
                <div className="space-y-2">
                  <p className="text-xs leading-relaxed text-slate-200 sm:text-[13px]">
                    É só clicar e jogar direto no navegador sem instalar nada.
                  </p>
                  <p className="text-xs font-bold leading-relaxed text-[#FF4D4D] sm:text-[13px]">
                    Atenção: a qualquer momento o jogo pode ficar indisponível.
                  </p>
                </div>
              </div>
            </div>

            {/* Callout USE ADBLOCK (Vermelho/Alerta) */}
            <div className="rounded-2xl border border-red-500/35 bg-red-950/25 p-4 backdrop-blur-xl">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                <p className="text-xs leading-relaxed text-red-100/90 sm:text-[13px]">
                  <strong className="text-red-300">USE ADBLOCK →</strong> É
                  altamente recomendado ter um bloqueador de anúncios ativo no
                  navegador. Os sites externos costumam exibir vários anúncios.
                </p>
              </div>
            </div>
          </section>

          {/* Callout Roxo: Melhores Sites / Fontes */}
          <section className="mt-3 rounded-2xl border border-purple-500/30 bg-purple-950/20 p-4 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setShowSites((s) => !s)}
              className="flex w-full items-center justify-between gap-3 text-left"
            >
              <div className="flex items-center gap-2.5">
                <Globe className="h-5 w-5 shrink-0 text-purple-300" />
                <div>
                  <span className="text-xs font-bold text-purple-200 sm:text-sm">
                    MELHORES SITES → Fontes de jogos no navegador (
                    {catalog.sites.length})
                  </span>
                  <p className="text-[11px] text-purple-200/70">
                    Clique para ver os melhores sites para garimpar mais jogos
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-purple-300 transition-transform ${
                  showSites ? "rotate-180" : ""
                }`}
              />
            </button>

            {showSites && (
              <div className="mt-3 grid gap-2.5 border-t border-purple-500/20 pt-3 sm:grid-cols-2 lg:grid-cols-3">
                {catalog.sites.map((site) => (
                  <button
                    key={site.id}
                    type="button"
                    onClick={() =>
                      setActiveSite({
                        name: site.name,
                        description: site.description,
                        url: site.url,
                      })
                    }
                    className="group flex items-start justify-between gap-2 rounded-xl border border-white/10 bg-[#070910]/85 p-3 text-left transition-colors hover:border-purple-400/50"
                  >
                    <div className="min-w-0">
                      <p className="font-display truncate text-xs font-bold text-white group-hover:text-purple-300">
                        {site.name}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">
                        {site.description}
                      </p>
                    </div>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-purple-300" />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Barra de Busca, Filtros e Galeria / Lista */}
          <section className="mt-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-[#FFD600]" />
                <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                  🕹️ Todos os jogos ({filteredGames.length})
                </h2>
              </div>

              {/* Alternar Galeria / Lista igual Notion */}
              <div className="inline-flex rounded-xl border border-white/10 bg-[#0B0D14] p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("gallery")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    viewMode === "gallery"
                      ? "bg-[#00A3FF] text-[#050507]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Galeria</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    viewMode === "list"
                      ? "bg-[#00A3FF] text-[#050507]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  <span>Lista</span>
                </button>
              </div>
            </div>

            {/* Busca + Filtros */}
            <div className="mt-4 space-y-3 rounded-2xl border border-white/10 bg-[#0B0D14]/80 p-4 backdrop-blur-xl">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar jogo pelo nome, console ou gênero..."
                  className="w-full rounded-xl border border-white/15 bg-[#050507] py-2.5 pr-4 pl-10 text-sm text-white outline-none transition-colors focus:border-[#00A3FF]"
                />
              </div>

              {/* Filtro de Consoles */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-semibold text-slate-400">
                  Console:
                </span>
                {consoles.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedConsole(c)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      selectedConsole === c
                        ? "border-[#00A3FF] bg-[#00A3FF]/20 text-[#38BDF8]"
                        : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Filtro de Tags */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-[11px] font-semibold text-slate-400">
                  Gênero:
                </span>
                {tags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTag(t)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold capitalize transition-colors ${
                      selectedTag === t
                        ? "border-[#FFD600] bg-[#FFD600]/20 text-[#FFD600]"
                        : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Grade de Jogos (Galeria) ou Tabela (Lista) */}
            {filteredGames.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-white/10 bg-[#0B0D14]/80 p-8 text-center text-sm text-slate-400">
                Nenhum jogo encontrado com esses filtros.
              </div>
            ) : viewMode === "gallery" ? (
              <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
                {filteredGames.map((game) => {
                  const isPlayable = game.status === "Jogável";
                  return (
                    <motion.button
                      key={game.id}
                      type="button"
                      onClick={() => setActiveGame(game)}
                      whileHover={{ y: -4, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D14]/85 text-left backdrop-blur-xl transition-all duration-200 hover:border-[#00A3FF]/60 hover:shadow-[0_10px_30px_-8px_rgba(0,163,255,0.3)]"
                    >
                      {/* Capa */}
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#050507]">
                        <GameCover
                          src={game.cover}
                          alt={game.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D14] via-transparent to-black/25" />

                        {/* Console no topo esquerdo */}
                        <span className="absolute top-2.5 left-2.5 rounded-md border border-white/15 bg-black/75 px-2 py-0.5 text-[10px] font-bold text-slate-100 backdrop-blur-md">
                          {game.console}
                        </span>

                        {/* Status no topo direito */}
                        <span
                          className={`absolute top-2.5 right-2.5 rounded-md px-2 py-0.5 text-[10px] font-bold backdrop-blur-md ${
                            isPlayable
                              ? "border border-emerald-400/40 bg-emerald-950/80 text-emerald-300"
                              : "border border-amber-400/40 bg-amber-950/80 text-amber-300"
                          }`}
                        >
                          {isPlayable ? "Jogável" : "Em dev"}
                        </span>
                      </div>

                      {/* Infos do card */}
                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <div>
                          <h3 className="font-display line-clamp-2 text-sm font-bold text-white transition-colors group-hover:text-[#FFD600]">
                            {game.title}
                          </h3>
                          {game.tags.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {game.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-slate-300 capitalize"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-2.5 text-[11px] font-semibold text-[#38BDF8]">
                          <span>Jogar no navegador</span>
                          <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            ) : (
              /* Modo Lista estilo Notion */
              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D14]/85 backdrop-blur-xl">
                <div className="divide-y divide-white/[0.07]">
                  {filteredGames.map((game) => {
                    const isPlayable = game.status === "Jogável";
                    return (
                      <button
                        key={game.id}
                        type="button"
                        onClick={() => setActiveGame(game)}
                        className="group flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.04]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <GameCover
                            src={game.cover}
                            alt={game.title}
                            className="h-12 w-10 shrink-0 rounded-lg border border-white/10 object-cover"
                          />
                          <div className="min-w-0">
                            <h3 className="font-display truncate text-sm font-bold text-white group-hover:text-[#FFD600]">
                              {game.title}
                            </h3>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200">
                                {game.console}
                              </span>
                              {game.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="text-[11px] text-slate-400 capitalize"
                                >
                                  • {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2.5">
                          <span
                            className={`hidden rounded-md px-2 py-0.5 text-[10px] font-bold sm:inline-block ${
                              isPlayable
                                ? "bg-emerald-500/15 text-emerald-300"
                                : "bg-amber-500/15 text-amber-300"
                            }`}
                          >
                            {game.status}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg border border-[#00A3FF]/40 bg-[#00A3FF]/10 px-2.5 py-1.5 text-xs font-bold text-[#38BDF8] group-hover:bg-[#00A3FF] group-hover:text-[#050507]">
                            <span>Jogar</span>
                            <ExternalLink className="h-3 w-3" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </main>

        {/* Modal Obrigatório (Aviso Link Externo + AdBlock + CMD + Apoio + Compreendo) */}
        <AnimatePresence>
          {(activeGame || activeSite) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setActiveGame(null);
                setActiveSite(null);
              }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 14 }}
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-amber-400/40 bg-[#090B12] shadow-[0_0_55px_rgba(255,214,0,0.18)]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveGame(null);
                    setActiveSite(null);
                  }}
                  aria-label="Fechar janela"
                  className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-slate-200 backdrop-blur-md hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>

                {activeGame ? (
                  <div className="flex items-center gap-4 border-b border-white/10 bg-[#050507]/70 p-4">
                    <GameCover
                      src={activeGame.cover}
                      alt={activeGame.title}
                      className="h-24 w-20 shrink-0 rounded-xl border border-white/15 object-cover"
                    />
                    <div className="min-w-0 pr-6">
                      <span className="mb-1.5 inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300 uppercase">
                        <ShieldAlert className="h-3 w-3" />
                        <span>Link Externo de Terceiro</span>
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-[#00A3FF]/15 px-2 py-0.5 text-[10px] font-bold text-[#38BDF8]">
                          {activeGame.console}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            activeGame.status === "Jogável"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {activeGame.status}
                        </span>
                      </div>
                      <h3 className="font-display mt-1 text-base font-bold text-white sm:text-lg">
                        {activeGame.title}
                      </h3>
                    </div>
                  </div>
                ) : (
                  activeSite && (
                    <div className="border-b border-white/10 bg-[#050507]/70 p-4 pr-12">
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 uppercase">
                        <ShieldAlert className="h-3 w-3" />
                        <span>Aviso • Link Externo de Terceiro</span>
                      </span>
                      <h3 className="font-display mt-2 text-lg font-bold text-white">
                        {activeSite.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        {activeSite.description}
                      </p>
                    </div>
                  )
                )}

                <div className="space-y-3 p-4 sm:p-5">
                  {activeGame && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] px-3 py-2.5 text-xs font-medium text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>
                        Todos os jogos da lista já foram testados e aprovados.
                      </span>
                    </div>
                  )}

                  {/* Aviso de Link Externo */}
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#00A3FF]/30 bg-[#00A3FF]/[0.07] p-3">
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                    <p className="text-[11.5px] leading-relaxed text-slate-200">
                      <strong className="text-[#38BDF8]">
                        Site externo de terceiro:
                      </strong>{" "}
                      este link direciona para o{" "}
                      <strong className="text-white">
                        site do criador / hospedagem do jogo
                      </strong>{" "}
                      (não pertence ao {config.profile.name}). Como esta página
                      é apenas uma lista que reúne esses links e{" "}
                      <strong className="text-white">
                        não temos controle sobre os sites de terceiros
                      </strong>
                      , qualquer jogo pode sair do ar ou ficar indisponível a
                      qualquer momento.
                    </p>
                  </div>

                  {/* Alerta AdBlock */}
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/[0.08] p-3">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <p className="text-[11.5px] leading-relaxed text-amber-100/95">
                      <strong className="text-amber-300">
                        Use AdBlock (igual site de filme grátis):
                      </strong>{" "}
                      o jogo não tem vírus, mas o site externo pode abrir{" "}
                      <strong>pop-ups e novas abas de anúncios</strong>. Instale
                      um bloqueador de anúncios antes de jogar.
                    </p>
                  </div>

                  {/* Alerta Golpe CMD */}
                  <div className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/35 p-3">
                    <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                    <p className="text-[11.5px] leading-relaxed text-red-100/95">
                      <strong className="text-red-300">
                        NUNCA cole códigos no CMD / Executar (Win+R):
                      </strong>{" "}
                      se algum anúncio pedir para copiar comando no Windows,
                      rodar código no CMD ou baixar arquivo estranho,{" "}
                      <strong>feche a aba na hora!</strong> Jogo de navegador
                      não pede isso.
                    </p>
                  </div>

                  {/* Convite para apoiar */}
                  <div className="rounded-xl border border-[#FFD600]/25 bg-[#FFD600]/[0.06] px-3 py-2.5 text-[11.5px] leading-relaxed text-slate-300">
                    Curtiu ter os jogos organizados aqui? Apoie o{" "}
                    <strong className="text-[#FFD600]">
                      {config.profile.name}
                    </strong>{" "}
                    com qualquer valor para entrar no{" "}
                    <strong className="text-white">Mural</strong> e concorrer
                    aos <strong className="text-white">Sorteios</strong>!
                  </div>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <a
                      href={activeGame?.url ?? activeSite?.url ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        setActiveGame(null);
                        setActiveSite(null);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00A3FF] to-[#38BDF8] px-4 py-3 text-sm font-bold text-[#050507] shadow-[0_0_22px_rgba(0,163,255,0.28)] transition-opacity hover:opacity-95"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Compreendo e quero jogar</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>

                    <Link
                      href="/apoie"
                      prefetch={false}
                      onClick={() => {
                        setActiveGame(null);
                        setActiveSite(null);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#FFD600]/40 bg-[#FFD600]/10 px-4 py-2.5 text-xs font-bold text-[#FFD600] transition-colors hover:bg-[#FFD600] hover:text-[#050507]"
                    >
                      <HeartHandshake className="h-4 w-4" />
                      <span>Apoiar com Pix (Qualquer Valor)</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
