"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { Calendar, Loader2, RotateCcw } from "lucide-react";
import type { Category } from "@/lib/types";
import { formatINR, toDateInputValue } from "@/lib/utils";
import { AppShell } from "@/components/layout/app-shell";
import { CalculatorKeypad } from "@/components/add/calculator-keypad";
import { CategoryIcon } from "@/components/category-icon";
import { LottieAnimation } from "@/components/lottie-animation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const QUICK_AMOUNTS = [50, 100, 500];

export function AddExpenseView({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [rawAmount, setRawAmount] = useState("0");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    categories[0]?.id ?? null
  );
  const [note, setNote] = useState("");
  const [date, setDate] = useState(() => toDateInputValue(new Date()));
  const [saving, setSaving] = useState(false);
  const [savedAmount, setSavedAmount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const numericAmount = Number(rawAmount) || 0;

  const handleKey = useCallback((key: string) => {
    setError(null);
    setRawAmount((prev) => {
      if (key === "backspace") {
        if (prev.length <= 1) return "0";
        return prev.slice(0, -1);
      }
      if (key === ".") {
        if (prev.includes(".")) return prev;
        return `${prev}.`;
      }
      if (prev.includes(".")) {
        const [, decimals] = prev.split(".");
        if (decimals.length >= 2) return prev;
      }
      if (prev.replace(".", "").length >= 7) return prev;
      if (prev === "0") return key;
      return `${prev}${key}`;
    });
  }, []);

  const handleQuickAdd = (delta: number) => {
    setError(null);
    const next = Math.min(numericAmount + delta, 9999999);
    setRawAmount(String(next));
  };

  const handleSave = useCallback(async () => {
    if (saving || numericAmount <= 0) {
      if (numericAmount <= 0) setError("Tap an amount greater than ₹0");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: numericAmount,
          category_id: selectedCategoryId,
          note: note.trim() || null,
          date,
          source: "manual",
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to save expense");
      }

      setSavedAmount(numericAmount);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save expense");
    } finally {
      setSaving(false);
    }
  }, [saving, numericAmount, selectedCategoryId, note, date]);

  // Desktop keyboard support when not typing inside a text field
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA")
      ) {
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        handleKey(e.key);
      } else if (e.key === ".") {
        handleKey(".");
      } else if (e.key === "Backspace") {
        handleKey("backspace");
      } else if (e.key === "Escape") {
        setRawAmount("0");
      } else if (e.key === "Enter" && !savedAmount) {
        handleSave();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleKey, handleSave, savedAmount]);

  if (savedAmount !== null) {
    return (
      <AppShell>
        <div className="flex min-h-[70dvh] flex-col items-center justify-center text-center">
          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: "scale(0.95)" }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, transform: "scale(1)" }
            }
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            className="glass-card w-full space-y-5 rounded-3xl p-8"
          >
            <div className="mx-auto flex justify-center">
              <LottieAnimation
                src="/lottie/checkmark.json"
                loop={false}
                className="h-24 w-24"
              />
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
                Expense Saved
              </p>
              <h2 className="text-3xl font-extrabold tabular-nums">
                {formatINR(savedAmount)}
              </h2>
              <p className="text-xs text-[var(--muted)]">
                {categories.find((c) => c.id === selectedCategoryId)?.name ??
                  "Uncategorised"}
                {note.trim() ? ` · ${note.trim()}` : ""}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setSavedAmount(null);
                  setRawAmount("0");
                  setNote("");
                }}
              >
                Add Another
              </Button>
              <Button
                onClick={() => {
                  router.push("/");
                  router.refresh();
                }}
              >
                View Home
              </Button>
            </div>
          </motion.div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-4">
        {/* Top bar */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-extrabold tracking-tight">
              Quick Add
            </h1>
            <p className="text-xs text-[var(--muted)]">
              Amount · Category · Save in 3 taps
            </p>
          </div>

          <label className="pressable glass-card inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold cursor-pointer">
            <Calendar className="h-3.5 w-3.5 text-violet-400" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Expense date"
              className="bg-transparent text-xs font-semibold outline-none cursor-pointer"
            />
          </label>
        </header>

        {/* Amount Readout Card */}
        <div className="glass-card relative overflow-hidden rounded-3xl px-5 py-5 text-center">
          <div className="flex items-center justify-center gap-1">
            <span className="text-2xl font-bold text-violet-400">₹</span>
            <span className="text-5xl font-extrabold tracking-tight tabular-nums">
              {rawAmount}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-center gap-2">
            {QUICK_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => handleQuickAdd(amt)}
                className="pressable rounded-xl bg-[var(--muted-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:bg-violet-500/20 cursor-pointer"
              >
                +₹{amt}
              </button>
            ))}
            {rawAmount !== "0" && (
              <button
                type="button"
                onClick={() => setRawAmount("0")}
                aria-label="Reset amount"
                className="pressable inline-flex items-center gap-1 rounded-xl bg-[var(--muted-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category Chips */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Category
            </span>
            {categories.length === 0 && (
              <span className="text-xs text-[var(--muted)]">
                Add categories in Settings
              </span>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => {
              const selected = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`pressable flex shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selected
                      ? "bg-violet-600 text-white shadow-md shadow-violet-600/30"
                      : "glass-card text-[var(--foreground)]"
                  }`}
                >
                  <CategoryIcon
                    name={cat.icon}
                    className="h-3.5 w-3.5"
                    style={{ color: selected ? "#ffffff" : cat.color }}
                  />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Note */}
        <Input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note (e.g. Chai at Tapri, Metro)"
          enterKeyHint="done"
          maxLength={160}
          className="h-11 rounded-2xl text-sm"
        />

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-400"
          >
            {error}
          </div>
        )}

        {/* Calculator Keypad */}
        <CalculatorKeypad
          onKey={handleKey}
          onClear={() => setRawAmount("0")}
        />

        {/* Save Button */}
        <Button
          size="lg"
          className="w-full"
          disabled={saving || numericAmount <= 0}
          onClick={handleSave}
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>Save {numericAmount > 0 ? formatINR(numericAmount) : "Expense"}</>
          )}
        </Button>
      </div>
    </AppShell>
  );
}
