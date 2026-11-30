import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSiteConfig, saveSiteConfig } from "@/lib/store";
import type { SiteConfig } from "@/data/config";

export async function GET() {
  const config = await getSiteConfig();
  return NextResponse.json({ config });
}

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: "Não autorizado. Faça login no painel." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as Partial<SiteConfig>;
    const { config, storage } = await saveSiteConfig(body);
    revalidatePath("/");
    revalidatePath("/admin");
    return NextResponse.json({ ok: true, config, storage });
  } catch (error) {
    console.error("Erro ao salvar configuração:", error);
    return NextResponse.json(
      { error: "Falha ao salvar alterações no banco de dados." },
      { status: 500 }
    );
  }
}
