import type { Metadata } from "next";
import { getSiteConfig } from "@/lib/store";
import { listPaidSupporters } from "@/lib/orders";
import { MuralClient } from "@/components/MuralClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: `Mural dos Apoiadores | ${config.profile.name}`,
    description: `Veja quem fortalece o canal ${config.profile.name} e a nossa comunidade.`,
  };
}

export default async function MuralPage() {
  const [config, supporters] = await Promise.all([
    getSiteConfig(),
    listPaidSupporters(60),
  ]);

  return <MuralClient config={config} supporters={supporters} />;
}
