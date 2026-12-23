export interface SendBrevoEmailResult {
  sent: boolean;
  reason?: string;
}

export async function sendPdfDeliveryEmail(params: {
  toEmail: string;
  creatorName: string;
  packTitle: string;
  downloadUrl: string;
}): Promise<SendBrevoEmailResult> {
  const apiKey = process.env.BREVO_API_KEY?.trim().replace(/^["']|["']$/g, "");
  const senderEmail = process.env.BREVO_SENDER_EMAIL
    ?.trim()
    .replace(/^["']|["']$/g, "");
  const senderName =
    process.env.BREVO_SENDER_NAME?.trim() || params.creatorName || "BABAYAGAPG";

  if (!apiKey || !senderEmail) {
    console.warn(
      "Brevo não configurado (BREVO_API_KEY ou BREVO_SENDER_EMAIL ausente). Entrega liberada na tela."
    );
    return {
      sent: false,
      reason: "BREVO_API_KEY ou BREVO_SENDER_EMAIL não configurados.",
    };
  }

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; background-color: #050507; color: #f8fafc; padding: 32px 20px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #0b0d14; border: 1px solid #1e293b; border-radius: 16px; padding: 28px;">
        <div style="display: inline-block; background-color: #ffd600; color: #050507; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; text-transform: uppercase;">
          Apoio Confirmado
        </div>
        <h1 style="font-size: 22px; margin: 16px 0 8px; color: #ffffff;">
          Valeu demais pelo apoio, lenda! 🎮
        </h1>
        <p style="font-size: 14px; line-height: 1.6; color: #cbd5e1; margin: 0 0 18px;">
          Seu Pix foi confirmado e você ajudou diretamente o canal <strong>${params.creatorName}</strong> a continuar trazendo conteúdo e atualizações.
        </p>
        <p style="font-size: 14px; line-height: 1.6; color: #cbd5e1; margin: 0 0 22px;">
          Aqui está o acesso ao seu PDF: <strong>${params.packTitle}</strong>.
        </p>
        <a href="${params.downloadUrl}" style="display: inline-block; background: linear-gradient(90deg, #00a3ff, #ffd600); color: #050507; font-weight: 700; font-size: 14px; text-decoration: none; padding: 14px 24px; border-radius: 12px;">
          Baixar PDF Agora
        </a>
        <p style="font-size: 12px; color: #94a3b8; margin: 20px 0 0; line-height: 1.5;">
          Este link exclusivo é válido por 48 horas. Se o botão não funcionar, copie e cole este endereço no navegador:<br />
          <span style="color: #38bdf8; word-break: break-all;">${params.downloadUrl}</span>
        </p>
      </div>
    </div>
  `;

  const textContent = [
    `Valeu demais pelo apoio ao canal ${params.creatorName}!`,
    `Seu Pix foi confirmado. Baixe o PDF "${params.packTitle}" pelo link exclusivo (válido por 48h):`,
    params.downloadUrl,
  ].join("\n\n");

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: senderName,
        email: senderEmail,
      },
      to: [{ email: params.toEmail }],
      subject: `Seu PDF chegou! — ${params.packTitle}`,
      htmlContent,
      textContent,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Erro ao enviar e-mail pela Brevo:", res.status, errText);
    return {
      sent: false,
      reason: `Erro Brevo (${res.status})`,
    };
  }

  return { sent: true };
}
