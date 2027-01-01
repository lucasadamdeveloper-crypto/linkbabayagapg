"use client";

import { useEffect, useRef, useState } from "react";
import { Eye } from "lucide-react";

interface VisitCounterProps {
  initialCount: number;
}

const ONE_HOUR_MS = 60 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const STORAGE_TS_KEY = "babayaga_visit_ts";
const STORAGE_COUNT_KEY = "babayaga_visit_count";

export function VisitCounter({ initialCount }: VisitCounterProps) {
  const [count, setCount] = useState<number>(initialCount);
  const recordedRef = useRef(false);

  useEffect(() => {
    let active = true;

    if (!recordedRef.current) {
      recordedRef.current = true;

      let shouldRecord = true;
      try {
        const lastTs = Number(window.localStorage.getItem(STORAGE_TS_KEY) || "0");
        const cachedCount = Number(
          window.localStorage.getItem(STORAGE_COUNT_KEY) || "0"
        );
        if (lastTs && Date.now() - lastTs < ONE_DAY_MS) {
          shouldRecord = false;
          if (cachedCount > initialCount) {
            setCount(cachedCount);
          }
        }
      } catch {
        // Ignora indisponibilidade de localStorage
      }

      if (shouldRecord) {
        fetch("/api/visits", { method: "POST" })
          .then((res) => (res.ok ? res.json() : null))
          .then((data: { count?: number } | null) => {
            if (active && typeof data?.count === "number") {
              setCount(data.count);
              try {
                window.localStorage.setItem(STORAGE_TS_KEY, String(Date.now()));
                window.localStorage.setItem(
                  STORAGE_COUNT_KEY,
                  String(data.count)
                );
              } catch {
                // Ignora indisponibilidade de localStorage
              }
            }
          })
          .catch(() => {
            // Mantém o valor inicial em caso de erro de rede
          });
      }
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
  }, [initialCount]);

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
