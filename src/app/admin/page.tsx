import { isAdminAuthenticated } from "@/lib/auth";
import { getSiteConfig } from "@/lib/store";
import { listRecentOrders } from "@/lib/orders";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const config = await getSiteConfig();

  const recentOrders = authenticated ? await listRecentOrders(20) : [];

  return (
    <AdminClient
      initialAuthenticated={authenticated}
      initialConfig={config}
      initialOrders={recentOrders}
    />
  );
}
