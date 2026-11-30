"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  AccentColor,
  IconName,
  LinkItem,
  SiteConfig,
  SocialItem,
  StatusMode,
} from "@/data/config";
import { BrandIcon } from "@/components/Icons";

interface AdminClientProps {
  initialAuthenticated: boolean;
  initialConfig: SiteConfig;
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
}: AdminClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [config, setConfig] = useState<SiteConfig>(initialConfig);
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

  const addLink = () => {
    const newItem: LinkItem = {
      id: `link-${Date.now()}`,
      title: "Novo Link",
      subtitle: "Descrição curta do link",
      url: "https://",
      icon: "globe",
      accent: config.links.length % 2 === 0 ? "yellow" : "blue",
      badge: "",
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
              </p>
            </div>
            <button
              type="button"
              onClick={addLink}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFD600]/45 bg-[#FFD600]/15 px-3.5 py-2 text-xs font-bold text-[#FFD600] transition-colors hover:bg-[#FFD600] hover:text-[#050507]"
            >
              <Plus className="h-4 w-4" />
              <span>Adicionar Novo Link</span>
            </button>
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

                  <div className="grid grid-cols-3 gap-2">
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

        {/* 5. RODAPÉ & CONTATO COMERCIAL */}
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
