import type { Metadata } from "next";
import { getSiteConfig } from "@/lib/store";
import { fetchFederalLottery } from "@/lib/lottery";
import { listRaffleDraws } from "@/lib/raffles";
import { listPaidSupporters } from "@/lib/orders";
import { SorteiosClient } from "@/components/SorteiosClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: `Sorteios (Loteria Federal) | ${config.profile.name}`,
    description: `Sorteios transparentes pela Loteria Federal e ganhadores da comunidade ${config.profile.name}.`,
  };
}

export default async function SorteiosPage() {
  const [config, lottery, draws, supporters] = await Promise.all([
    getSiteConfig(),
    fetchFederalLottery(),
    listRaffleDraws(30),
    listPaidSupporters(500),
  ]);

  return (
    <SorteiosClient
      config={config}
      lottery={lottery}
      draws={draws}
      participantsCount={supporters.length}
    />
  );
}
