import { getSiteConfig } from "@/lib/store";
import { getVisitCount } from "@/lib/visits";
import { BioPageClient } from "@/components/BioPageClient";

export const revalidate = 3600;

export default async function HomePage() {
  const [config, visitStats] = await Promise.all([
    getSiteConfig(),
    getVisitCount(),
  ]);
  return <BioPageClient config={config} initialVisits={visitStats.count} />;
}
