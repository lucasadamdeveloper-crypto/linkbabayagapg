import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  getGamesCatalog,
  saveGamesCatalog,
  type GamesCatalogData,
} from "@/lib/gamesCatalogStore";

export async function GET() {
  const catalog = await getGamesCatalog();
  return NextResponse.json({ catalog });
}

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<GamesCatalogData>;
    const catalog = await saveGamesCatalog(body);
    revalidatePath("/jogos");
    revalidatePath("/admin");
    return NextResponse.json({ ok: true, catalog });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "Erro ao salvar catálogo.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
