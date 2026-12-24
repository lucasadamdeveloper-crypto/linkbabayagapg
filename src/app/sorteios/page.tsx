import type { Metadata } from "next";
import { getSiteConfig } from "@/lib/store";
import { fetchFederalLottery } from "@/lib/lottery";
import { listRaffleDraws } from "@/lib/raffles";
import { listMonthlyTickets } from "@/lib/orders";
import { formatPeriodMonthLabel, getCurrentPeriodMonth } from "@/lib/tiers";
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
  const currentMonth = getCurrentPeriodMonth();
  const monthLabel = formatPeriodMonthLabel(currentMonth);

  const [config, lottery, draws, monthlyTickets] = await Promise.all([
    getSiteConfig(),
    fetchFederalLottery(),
    listRaffleDraws(30),
    listMonthlyTickets(currentMonth),
  ]);

  return (
    <SorteiosClient
      config={config}
      monthLabel={monthLabel}
      lottery={lottery}
      draws={draws}
      participantsCount={monthlyTickets.length}
    />
  );
}
