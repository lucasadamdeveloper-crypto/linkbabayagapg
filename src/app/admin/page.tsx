import { isAdminAuthenticated } from "@/lib/auth";
import { getSiteConfig } from "@/lib/store";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [authenticated, config] = await Promise.all([
    isAdminAuthenticated(),
    getSiteConfig(),
  ]);

  return (
    <AdminClient
      initialAuthenticated={authenticated}
      initialConfig={config}
    />
  );
}
