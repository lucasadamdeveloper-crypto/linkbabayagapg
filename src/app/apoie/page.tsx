import type { Metadata } from "next";
import { getSiteConfig } from "@/lib/store";
import { SupportPageClient } from "@/components/SupportPageClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: `${config.gamesPack?.title || "Apoie o Babayaga"} | ${config.profile.name}`,
    description:
      config.gamesPack?.subtitle ||
      "Apoie o Babayaga com qualquer valor para sorteios, rifas e crescimento da comunidade.",
  };
}

export default async function ApoiePage() {
  const config = await getSiteConfig();
  return <SupportPageClient config={config} />;
}
