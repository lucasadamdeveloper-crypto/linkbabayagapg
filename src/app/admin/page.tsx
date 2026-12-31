import { isAdminAuthenticated } from "@/lib/auth";
import { getSiteConfig } from "@/lib/store";
import { listMonthlyTickets, listRecentOrders } from "@/lib/orders";
import { fetchFederalLottery } from "@/lib/lottery";
import { listRaffleDraws } from "@/lib/raffles";
import { getGamesCatalog } from "@/lib/gamesCatalogStore";
import { getCurrentPeriodMonth } from "@/lib/tiers";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const config = await getSiteConfig();
  const currentMonth = getCurrentPeriodMonth();

  const [recentOrders, lottery, draws, currentMonthTickets, catalog] =
    authenticated
      ? await Promise.all([
          listRecentOrders(25),
          fetchFederalLottery(),
          listRaffleDraws(20),
          listMonthlyTickets(currentMonth),
          getGamesCatalog(),
        ])
      : [[], null, [], [], { games: [], sites: [] }];

  return (
    <AdminClient
      initialAuthenticated={authenticated}
      initialConfig={config}
      initialOrders={recentOrders}
      initialLottery={lottery}
      initialDraws={draws}
      initialCatalog={catalog}
      currentMonth={currentMonth}
      currentMonthTicketsCount={currentMonthTickets.length}
    />
  );
}
