/**
 * ============================================================================
 * ARQUIVO CENTRAL DE CONFIGURAÇÃO PADRÃO — LINK NA BIO GAMER
 * ============================================================================
 * Estes são os dados iniciais/padrão da página.
 * Você também pode editar, adicionar e remover links direto pelo painel
 * administrativo em `/admin` sem precisar mexer no código!
 * ============================================================================
 */

export type IconName =
  | "youtube"
  | "twitch"
  | "kick"
  | "instagram"
  | "tiktok"
  | "discord"
  | "setup"
  | "twitter"
  | "store"
  | "gamepad"
  | "globe"
  | "mail"
  | "play";

export type AccentColor = "blue" | "yellow";

export type StatusMode = "new_video" | "live" | "online" | "offline";

export type LinkSection = "main" | "games";

export interface SocialItem {
  id: string;
  label: string;
  url: string;
  icon: IconName;
  accent?: AccentColor;
}

export interface FeaturedLink {
  enabled: boolean;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  url: string;
  icon: IconName;
  /** Imagem personalizada opcional no lugar do ícone */
  imageUrl?: string;
  accent: AccentColor;
  meta?: string;
}

export interface LinkItem {
  id: string;
  title: string;
  subtitle?: string;
  url: string;
  icon: IconName;
  /** Imagem personalizada opcional no lugar do ícone padrão */
  imageUrl?: string;
  accent?: AccentColor;
  badge?: string;
  /** Define se aparece nos links principais ou na seção "Jogos da Vez" */
  section?: LinkSection;
}

export interface GamesSectionHeader {
  title: string;
  subtitle: string;
  badge: string;
}

export interface GamesPackConfig {
  enabled: boolean;
  badge: string;
  title: string;
  subtitle: string;
  supportNote: string;
  price: number;
  buttonLabel: string;
  highlights: string[];
  fallbackPdfUrl?: string;
}

export interface SiteConfig {
  metadata: {
    title: string;
    description: string;
  };
  profile: {
    name: string;
    handle: string;
    verified: boolean;
    bio: string;
    avatarUrl: string;
    avatarAlt: string;
    status: {
      enabled: boolean;
      label: string;
      mode: StatusMode;
      url?: string;
    };
  };
  socials: SocialItem[];
  featured: FeaturedLink;
  links: LinkItem[];
  gamesSection?: GamesSectionHeader;
  gamesPack?: GamesPackConfig;
  footer: {
    copyrightName: string;
    tagline: string;
    businessButtonLabel: string;
    businessEmail: string;
    businessSubject: string;
  };
}

export const siteConfig: SiteConfig = {
  metadata: {
    title: "BABAYAGAPG | Links Oficiais",
    description:
      "Links oficiais do canal BABAYAGAPG — YouTube, Discord da comunidade e PB Web.",
  },

  profile: {
    name: "BABAYAGAPG",
    handle: "@babayagapg",
    verified: true,
    bio: "Criador de conteúdo gamer. Vídeos novos no YouTube, comunidade ativa no Discord e projetos no PB Web!",
    avatarUrl: "/avatar.jpg",
    avatarAlt: "Avatar BABAYAGAPG",
    status: {
      enabled: true,
      label: "Novo vídeo no canal",
      mode: "new_video",
      url: "https://www.youtube.com/@babayagapg/videos",
    },
  },

  socials: [
    {
      id: "social-youtube",
      label: "YouTube",
      url: "https://www.youtube.com/@babayagapg/videos",
      icon: "youtube",
      accent: "yellow",
    },
    {
      id: "social-discord",
      label: "Discord",
      url: "https://discord.gg/zJaN9CSdh",
      icon: "discord",
      accent: "blue",
    },
    {
      id: "social-pbweb",
      label: "PB Web",
      url: "https://pbweb.app",
      icon: "globe",
      accent: "yellow",
    },
  ],

  featured: {
    enabled: true,
    badge: "YOUTUBE",
    title: "Confira os Últimos Vídeos no Canal",
    subtitle:
      "Gameplays, novidades e vídeos completos no canal BABAYAGAPG. Se inscreve lá!",
    ctaLabel: "Assistir no YouTube",
    url: "https://www.youtube.com/@babayagapg/videos",
    icon: "play",
    accent: "yellow",
    meta: "@babayagapg • YouTube",
  },

  links: [
    {
      id: "youtube",
      title: "YouTube — BABAYAGAPG",
      subtitle: "Acesse todos os vídeos novos e gameplays do canal",
      url: "https://www.youtube.com/@babayagapg/videos",
      icon: "youtube",
      accent: "yellow",
      badge: "VÍDEOS",
    },
    {
      id: "discord",
      title: "Comunidade no Discord",
      subtitle: "Entre no servidor oficial para jogar junto e trocar ideia",
      url: "https://discord.gg/zJaN9CSdh",
      icon: "discord",
      accent: "blue",
      badge: "DISCORD",
    },
    {
      id: "pbweb",
      title: "PB Web",
      subtitle: "Acesse pbweb.app",
      url: "https://pbweb.app",
      icon: "globe",
      accent: "yellow",
      badge: "SITE",
    },
  ],

  gamesSection: {
    title: "Jogos da Vez",
    subtitle: "Os mais hypados que viralizaram nos vídeos!",
    badge: "HYPADOS",
  },

  gamesPack: {
    enabled: true,
    badge: "Edição PDF com links para apoiar o criador de conteúdo!",
    title: "Milhares de Jogos Clássicos Direto no Navegador",
    subtitle:
      "Todos os jogos nostálgicos antigos que foram portados para rodar direto no navegador, reunidos e organizados em um único PDF.",
    supportNote:
      "Esse valor simbólico de R$ 2,99 não é para ficar rico — serve apenas para apoiar o produtor pelo trabalho de curadoria e manter as próximas atualizações do PDF com novos jogos.",
    price: 2.99,
    buttonLabel: "Apoiar e Pegar o PDF",
    highlights: [
      "Milhares de jogos retrô portados para rodar no navegador",
      "Organizado em um PDF prático para PC e celular",
      "Liberação imediata na tela após o Pix + cópia no e-mail",
      "Apoio direto para manter o canal e novas atualizações",
    ],
  },

  footer: {
    copyrightName: "BABAYAGAPG",
    tagline: "Conteúdo Gamer & Entretenimento",
    businessButtonLabel: "Contato Comercial / Parcerias",
    businessEmail: "contato@babayagapg.com",
    businessSubject: "Proposta Comercial / Parceria — BABAYAGAPG",
  },
};
