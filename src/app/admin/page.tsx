import { isAdminAuthenticated } from "@/lib/auth";
import { getSiteConfig } from "@/lib/store";
import { getPdfMetadata, listRecentOrders } from "@/lib/orders";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const config = await getSiteConfig();

  const [pdfMetadata, recentOrders] = authenticated
    ? await Promise.all([getPdfMetadata(), listRecentOrders(20)])
    : [{ exists: false }, []];

  return (
    <AdminClient
      initialAuthenticated={authenticated}
      initialConfig={config}
      initialPdfMetadata={pdfMetadata}
      initialOrders={recentOrders}
    />
  );
}
