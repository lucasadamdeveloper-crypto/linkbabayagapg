import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { savePdfFile } from "@/lib/orders";

const MAX_SERVERLESS_PDF_BYTES = 4 * 1024 * 1024; // 4 MB (limite seguro na Vercel)

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Nenhum arquivo PDF enviado." },
        { status: 400 }
      );
    }

    const isPdfName = file.name.toLowerCase().endsWith(".pdf");
    if (file.type !== "application/pdf" && !isPdfName) {
      return NextResponse.json(
        { error: "Envie apenas um arquivo no formato .pdf." },
        { status: 400 }
      );
    }

    if (file.size > MAX_SERVERLESS_PDF_BYTES) {
      return NextResponse.json(
        {
          error:
            "O PDF passa de 4 MB (limite de upload direto da Vercel). Use o campo 'Link externo privado do PDF' logo abaixo.",
        },
        { status: 413 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const metadata = await savePdfFile({
      filename: file.name,
      buffer,
    });

    return NextResponse.json({ ok: true, metadata });
  } catch (error) {
    console.error("Erro ao salvar PDF:", error);
    return NextResponse.json(
      { error: "Falha ao salvar PDF no banco de dados." },
      { status: 500 }
    );
  }
}
