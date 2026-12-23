import { NextResponse } from "next/server";
import { getSiteConfig } from "@/lib/store";
import { consumeDownloadToken, getPdfFileBinary } from "@/lib/orders";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = (searchParams.get("token") || "").trim();

    if (!token) {
      return new NextResponse("Link de download inválido.", { status: 400 });
    }

    const check = await consumeDownloadToken(token);
    if (!check.valid) {
      return new NextResponse(check.reason || "Acesso não autorizado.", {
        status: 403,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    }

    const file = await getPdfFileBinary();
    if (file) {
      const body = new Uint8Array(file.data);
      return new NextResponse(body, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${file.filename}"`,
          "Content-Length": String(file.data.length),
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    }

    const config = await getSiteConfig();
    if (config.gamesPack?.fallbackPdfUrl) {
      return NextResponse.redirect(config.gamesPack.fallbackPdfUrl, {
        status: 302,
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      });
    }

    return new NextResponse(
      "Pagamento confirmado! O criador ainda está finalizando o upload do arquivo PDF no painel. Entre em contato pelo e-mail de suporte ou Discord.",
      {
        status: 404,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
  } catch (error) {
    console.error("Erro no download do PDF:", error);
    return new NextResponse("Erro ao processar download.", { status: 500 });
  }
}
