import type { Metadata } from "next";
import { getSiteConfig } from "@/lib/store";
import { listGroupedMuralSupporters } from "@/lib/orders";
import { formatPeriodMonthLabel, getCurrentPeriodMonth } from "@/lib/tiers";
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
  const currentMonth = getCurrentPeriodMonth();
  const monthLabel = formatPeriodMonthLabel(currentMonth);

  const [config, monthlySupporters, allTimeSupporters] = await Promise.all([
    getSiteConfig(),
    listGroupedMuralSupporters(currentMonth),
    listGroupedMuralSupporters(),
  ]);

  return (
    <MuralClient
      config={config}
      monthLabel={monthLabel}
      monthlySupporters={monthlySupporters}
      allTimeSupporters={allTimeSupporters}
    />
  );
}
