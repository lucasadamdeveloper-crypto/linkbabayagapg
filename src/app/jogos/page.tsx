import type { Metadata } from "next";
import { getSiteConfig } from "@/lib/store";
import { getGamesCatalog } from "@/lib/gamesCatalogStore";
import { JogosCatalogClient } from "@/components/JogosCatalogClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: `Jogos de Navegador | ${config.profile.name}`,
    description: `Todos os jogos clássicos de PS2, PSP, N64, GameCube e PC para jogar direto no navegador — curadoria ${config.profile.name}.`,
  };
}

export default async function JogosPage() {
  const [config, catalog] = await Promise.all([
    getSiteConfig(),
    getGamesCatalog(),
  ]);

  return <JogosCatalogClient config={config} catalog={catalog} />;
}
