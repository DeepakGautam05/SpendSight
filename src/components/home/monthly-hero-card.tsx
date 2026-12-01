"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { animate, useReducedMotion } from "motion/react";
import { Plus, IndianRupee } from "lucide-react";
import { formatINR } from "@/lib/utils";

interface MonthlyHeroCardProps {
  total: number;
  transactionCount: number;
  monthLabel: string;
  filterName?: string | null;
}

export function MonthlyHeroCard({
  total,
  transactionCount,
  monthLabel,
  filterName,
}: MonthlyHeroCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(total);
  const previousValueRef = useRef(0);

  useEffect(() => {
    if (shouldReduceMotion) {
      previousValueRef.current = total;
      return;
    }

    const from = previousValueRef.current;
    const controls = animate(from, total, {
      duration: 0.35,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (latest) => {
        setDisplayValue(latest);
      },
      onComplete: () => {
        previousValueRef.current = total;
      },
    });

    return () => {
      controls.stop();
      previousValueRef.current = total;
    };
  }, [total, shouldReduceMotion]);

  const shownValue = shouldReduceMotion ? total : displayValue;

  return (
    <div className="glass-card relative overflow-hidden rounded-3xl p-6 shadow-xl shadow-violet-950/10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-violet-600/20 blur-2xl"
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            <IndianRupee className="h-3.5 w-3.5 text-violet-400" />
            <span>
              {filterName ? `${filterName} · ${monthLabel}` : `Total Spent · ${monthLabel}`}
            </span>
          </div>

          <div className="text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">
            {formatINR(Math.round(shownValue * 100) / 100)}
          </div>

          <p className="text-xs text-[var(--muted)]">
            {transactionCount === 0
              ? "No transactions recorded yet"
              : `${transactionCount} ${
                  transactionCount === 1 ? "transaction" : "transactions"
                }`}
          </p>
        </div>

        <Link
          href="/add"
          className="pressable inline-flex h-10 shrink-0 items-center gap-1.5 rounded-2xl bg-violet-600 px-3.5 text-xs font-semibold text-white shadow-md shadow-violet-600/30"
        >
          <Plus className="h-4 w-4" />
          Quick Add
        </Link>
      </div>
    </div>
  );
}
