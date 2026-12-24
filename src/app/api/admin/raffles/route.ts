import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteRaffleDraw, runAndSaveRaffleDraw } from "@/lib/raffles";

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      prize?: string;
      periodMonth?: string;
      concurso?: number | string;
    };

    const title = (body?.title || "").trim();
    const prize = (body?.prize || "").trim();
    const periodMonth = (body?.periodMonth || "").trim() || undefined;
    const concursoNum = body?.concurso ? Number(body.concurso) : undefined;

    if (!title || !prize) {
      return NextResponse.json(
        { error: "Preencha o nome do sorteio e o prêmio." },
        { status: 400 }
      );
    }

    const draw = await runAndSaveRaffleDraw({
      title,
      prize,
      periodMonth,
      concurso:
        concursoNum && Number.isFinite(concursoNum) ? concursoNum : undefined,
    });

    revalidatePath("/sorteios");
    revalidatePath("/admin");
    return NextResponse.json({ ok: true, draw });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "Erro ao realizar sorteio.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = (searchParams.get("id") || "").trim();
    if (!id) {
      return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
    }

    await deleteRaffleDraw(id);
    revalidatePath("/sorteios");
    revalidatePath("/admin");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Erro ao remover sorteio." },
      { status: 500 }
    );
  }
}
