import { isAdminAuthenticated } from "@/lib/auth";
import { getSiteConfig } from "@/lib/store";
import { listRecentOrders } from "@/lib/orders";
import { fetchFederalLottery } from "@/lib/lottery";
import { listRaffleDraws } from "@/lib/raffles";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const config = await getSiteConfig();

  const [recentOrders, lottery, draws] = authenticated
    ? await Promise.all([
        listRecentOrders(25),
        fetchFederalLottery(),
        listRaffleDraws(20),
      ])
    : [[], null, []];

  return (
    <AdminClient
      initialAuthenticated={authenticated}
      initialConfig={config}
      initialOrders={recentOrders}
      initialLottery={lottery}
      initialDraws={draws}
    />
  );
}
