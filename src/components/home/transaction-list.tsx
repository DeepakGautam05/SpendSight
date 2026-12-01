"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Trash2, Plus, Check, X } from "lucide-react";
import type { Transaction } from "@/lib/types";
import { formatDateGroupLabel, formatINR } from "@/lib/utils";
import { CategoryIcon } from "@/components/category-icon";
import { LottieAnimation } from "@/components/lottie-animation";
import { Button } from "@/components/ui/button";

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => Promise<void>;
}

export function TransactionList({
  transactions,
  onDelete,
}: TransactionListProps) {
  const shouldReduceMotion = useReducedMotion();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (transactions.length === 0) {
    return (
      <div className="glass-card flex flex-col items-center justify-center rounded-3xl px-6 py-10 text-center">
        <LottieAnimation
          src="/lottie/empty-wallet.json"
          loop
          className="h-24 w-24"
        />
        <h3 className="mt-2 text-base font-bold">No expenses yet</h3>
        <p className="mt-1 max-w-[240px] text-xs leading-relaxed text-[var(--muted)]">
          Tap the + button below to log your first chai, metro ride, or UPI
          payment in 3 taps.
        </p>
        <Link href="/add" className="mt-4">
          <Button size="sm">
            <Plus className="h-4 w-4" />
            Add First Expense
          </Button>
        </Link>
      </div>
    );
  }

  // Group transactions by date (already sorted descending from API)
  const grouped: Array<{ date: string; items: Transaction[] }> = [];
  for (const tx of transactions) {
    const existing = grouped.find((g) => g.date === tx.date);
    if (existing) {
      existing.items.push(tx);
    } else {
      grouped.push({ date: tx.date, items: [tx] });
    }
  }

  async function handleConfirmDelete(id: string) {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  }

  let runningIndex = 0;

  return (
    <div className="space-y-5">
      {grouped.map((group) => {
        const dayTotal = group.items.reduce((sum, item) => sum + item.amount, 0);

        return (
          <section key={group.date} className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
                {formatDateGroupLabel(group.date)}
              </h2>
              <span className="text-xs font-semibold tabular-nums text-[var(--muted)]">
                {formatINR(dayTotal)}
              </span>
            </div>

            <div className="space-y-2">
              {group.items.map((tx) => {
                const idx = runningIndex++;
                const delay = shouldReduceMotion
                  ? 0
                  : Math.min(idx * 0.035, 0.24);
                const categoryColor = tx.category?.color ?? "#8B5CF6";
                const title =
                  tx.merchant?.trim() ||
                  tx.category?.name ||
                  "Uncategorised Expense";
                const subtitle = [
                  tx.merchant ? tx.category?.name : null,
                  tx.note?.trim() || null,
                ]
                  .filter(Boolean)
                  .join(" · ");

                const isConfirming = confirmId === tx.id;
                const isDeleting = deletingId === tx.id;

                return (
                  <motion.div
                    key={tx.id}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, transform: "translateY(8px)" }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, transform: "translateY(0px)" }
                    }
                    transition={{
                      duration: 0.22,
                      delay,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                    className="glass-card hover-lift flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                        style={{
                          backgroundColor: `${categoryColor}20`,
                          color: categoryColor,
                        }}
                      >
                        <CategoryIcon
                          name={tx.category?.icon}
                          className="h-5 w-5"
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {title}
                        </p>
                        <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                          {subtitle ? (
                            <span className="truncate">{subtitle}</span>
                          ) : (
                            <span className="capitalize">{tx.source}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-sm font-bold tabular-nums">
                        {formatINR(tx.amount)}
                      </span>

                      {isConfirming ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleConfirmDelete(tx.id)}
                            aria-label="Confirm delete"
                            className="pressable flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400 cursor-pointer"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmId(null)}
                            aria-label="Cancel delete"
                            className="pressable flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--muted-surface)] text-[var(--muted)] cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmId(tx.id)}
                          aria-label={`Delete ${title}`}
                          className="pressable flex h-8 w-8 items-center justify-center rounded-xl text-[var(--muted)] hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
