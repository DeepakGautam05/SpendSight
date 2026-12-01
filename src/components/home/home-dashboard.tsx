"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw, Wallet } from "lucide-react";
import type { Category, Transaction } from "@/lib/types";
import { formatMonthLabel } from "@/lib/utils";
import { AppShell } from "@/components/layout/app-shell";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { MonthlyHeroCard } from "@/components/home/monthly-hero-card";
import { TransactionList } from "@/components/home/transaction-list";
import { CategoryIcon } from "@/components/category-icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

interface HomeDashboardProps {
  initialMonth: string;
  initialTotal: number;
  initialTransactions: Transaction[];
  categories: Category[];
  userEmail: string;
}

function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split("-").map(Number);
  const date = new Date(y, m - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function HomeDashboard({
  initialMonth,
  initialTotal,
  initialTransactions,
  categories,
  userEmail,
}: HomeDashboardProps) {
  const [month, setMonth] = useState(initialMonth);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [transactions, setTransactions] =
    useState<Transaction[]>(initialTransactions);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchMonthData(nextMonth: string, nextCategory: string) {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ month: nextMonth });
      if (nextCategory !== "all") {
        params.set("categoryId", nextCategory);
      }
      const res = await fetch(`/api/transactions?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to load transactions");
      }
      setTransactions(json.transactions ?? []);
      setTotal(json.monthlyTotal ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function handleMonthChange(delta: number) {
    const next = shiftMonth(month, delta);
    setMonth(next);
    fetchMonthData(next, selectedCategory);
  }

  function handleCategoryChange(catId: string) {
    setSelectedCategory(catId);
    fetchMonthData(month, catId);
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setError(json.error ?? "Failed to delete transaction");
      return;
    }
    setTransactions((prev) => {
      const next = prev.filter((t) => t.id !== id);
      setTotal(next.reduce((sum, t) => sum + t.amount, 0));
      return next;
    });
  }

  const activeCategoryName =
    selectedCategory === "all"
      ? null
      : categories.find((c) => c.id === selectedCategory)?.name ?? null;

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-violet-700 text-white shadow-lg shadow-violet-600/25">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight">
                SpendSight
              </h1>
              <p className="max-w-[180px] truncate text-[11px] text-[var(--muted)]">
                {userEmail}
              </p>
            </div>
          </div>

          <ThemeToggle />
        </header>

        {/* Month Switcher */}
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => handleMonthChange(-1)}
            aria-label="Previous month"
            className="pressable glass-card flex h-9 w-9 items-center justify-center rounded-xl cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <span className="text-sm font-bold tracking-tight">
            {formatMonthLabel(month)}
          </span>

          <button
            type="button"
            onClick={() => handleMonthChange(1)}
            aria-label="Next month"
            className="pressable glass-card flex h-9 w-9 items-center justify-center rounded-xl cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Hero Monthly Total */}
        <MonthlyHeroCard
          total={total}
          transactionCount={transactions.length}
          monthLabel={formatMonthLabel(month)}
          filterName={activeCategoryName}
        />

        {/* Category Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => handleCategoryChange("all")}
            className={`pressable shrink-0 rounded-2xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "bg-violet-600 text-white shadow-md shadow-violet-600/25"
                : "glass-card text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            All
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`pressable flex shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-violet-600 text-white shadow-md shadow-violet-600/25"
                    : "glass-card text-[var(--muted)] hover:text-[var(--foreground)]"
                }`}
              >
                <CategoryIcon
                  name={cat.icon}
                  className="h-3.5 w-3.5"
                  style={{ color: active ? "#ffffff" : cat.color }}
                />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Error State */}
        {error && (
          <div className="glass-card flex items-center justify-between gap-3 rounded-2xl border-rose-500/30 p-3.5 text-xs text-rose-400">
            <span>{error}</span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => fetchMonthData(month, selectedCategory)}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          </div>
        )}

        {/* Loading / List */}
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : (
          <TransactionList
            transactions={transactions}
            onDelete={handleDelete}
          />
        )}
      </div>
    </AppShell>
  );
}
