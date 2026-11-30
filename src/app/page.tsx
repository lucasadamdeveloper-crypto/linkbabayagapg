import { getSiteConfig } from "@/lib/store";
import { BioPageClient } from "@/components/BioPageClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const config = await getSiteConfig();
  return <BioPageClient config={config} />;
}
