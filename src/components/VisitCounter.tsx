"use client";

import { useEffect, useRef, useState } from "react";
import { Eye } from "lucide-react";

interface VisitCounterProps {
  initialCount: number;
}

const ONE_HOUR_MS = 60 * 60 * 1000;

export function VisitCounter({ initialCount }: VisitCounterProps) {
  const [count, setCount] = useState<number>(initialCount);
  const recordedRef = useRef(false);

  useEffect(() => {
    let active = true;

    if (!recordedRef.current) {
      recordedRef.current = true;
      fetch("/api/visits", { method: "POST" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { count?: number } | null) => {
          if (active && typeof data?.count === "number") {
            setCount(data.count);
          }
        })
        .catch(() => {
          // Mantém o valor inicial em caso de erro de rede
        });
    }

    const timer = window.setInterval(() => {
      fetch("/api/visits")
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { count?: number } | null) => {
          if (active && typeof data?.count === "number") {
            setCount(data.count);
          }
        })
        .catch(() => {
          // Ignora erro transitório no refresh automático
        });
    }, ONE_HOUR_MS);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const formattedCount = new Intl.NumberFormat("pt-BR").format(count);

  return (
    <div className="pt-1.5">
      <span
        title="Contador real de acessos atualizado automaticamente a cada 1 hora"
        className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.02] px-2.5 py-0.5 text-[10px] text-slate-500"
      >
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400/80" />
        <Eye className="h-2.5 w-2.5 text-[#00A3FF]/75" />
        <span className="font-medium tabular-nums text-slate-400">
          {formattedCount}
        </span>
        <span>{count === 1 ? "acesso" : "acessos"}</span>
        <span aria-hidden="true" className="text-slate-700">
          •
        </span>
        <span className="text-slate-600">atualizado a cada 1h</span>
      </span>
    </div>
  );
}
