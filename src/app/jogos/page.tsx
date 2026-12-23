import type { Metadata } from "next";
import { getSiteConfig } from "@/lib/store";
import { GamesPackClient } from "@/components/GamesPackClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: `${config.gamesPack?.title || "Jogos no Navegador"} | ${config.profile.name}`,
    description:
      config.gamesPack?.subtitle ||
      "Apoie o canal e receba o PDF completo com milhares de jogos no navegador.",
  };
}

export default async function JogosPage() {
  const config = await getSiteConfig();
  return <GamesPackClient config={config} />;
}
