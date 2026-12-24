export interface FederalLotteryResult {
  concurso: number;
  data: string;
  local: string;
  premios: string[];
  source: string;
}

interface GuidiResponse {
  numero?: number;
  dataApuracao?: string;
  nomeMunicipioUFSorteio?: string;
  listaDezenas?: string[];
  dezenasSorteadasOrdemSorteio?: string[];
}

interface HerokuResponse {
  concurso?: number;
  data?: string;
  local?: string;
  dezenas?: string[];
  dezenasOrdemSorteio?: string[];
}

function normalizePrizes(list: string[] | undefined): string[] {
  if (!Array.isArray(list)) return [];
  return list
    .slice(0, 5)
    .map((n) => String(n).replace(/\D/g, "").padStart(6, "0"));
}

export async function fetchFederalLottery(
  concurso?: number
): Promise<FederalLotteryResult | null> {
  const pathGuidi = concurso ? String(concurso) : "ultimo";
  const pathHeroku = concurso ? String(concurso) : "latest";

  // 1. Tenta API principal (api.guidi.dev.br)
  try {
    const res = await fetch(
      `https://api.guidi.dev.br/loteria/federal/${pathGuidi}`,
      { next: { revalidate: 600 } }
    );
    if (res.ok) {
      const data = (await res.json()) as GuidiResponse;
      const premios = normalizePrizes(
        data.listaDezenas || data.dezenasSorteadasOrdemSorteio
      );
      if (data.numero && premios.length > 0) {
        return {
          concurso: data.numero,
          data: data.dataApuracao || "",
          local: data.nomeMunicipioUFSorteio || "São Paulo, SP",
          premios,
          source: "Caixa Econômica Federal (via api.guidi.dev.br)",
        };
      }
    }
  } catch {
    // Fallback para segunda API pública
  }

  // 2. Fallback (loteriascaixa-api.herokuapp.com)
  try {
    const res = await fetch(
      `https://loteriascaixa-api.herokuapp.com/api/federal/${pathHeroku}`,
      { next: { revalidate: 600 } }
    );
    if (res.ok) {
      const data = (await res.json()) as HerokuResponse;
      const premios = normalizePrizes(data.dezenas || data.dezenasOrdemSorteio);
      if (data.concurso && premios.length > 0) {
        return {
          concurso: data.concurso,
          data: data.data || "",
          local: data.local || "São Paulo, SP",
          premios,
          source: "Caixa Econômica Federal",
        };
      }
    }
  } catch {
    // Falhou ambas APIs
  }

  return null;
}

export function computeWinningIndex(
  firstPrizeNumber: string,
  totalParticipants: number
): number {
  if (totalParticipants <= 0) return 0;
  const digits = parseInt(firstPrizeNumber.replace(/\D/g, ""), 10);
  if (!Number.isFinite(digits) || digits <= 0) return 0;
  return (digits - 1) % totalParticipants;
}
