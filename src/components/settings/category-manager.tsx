"use client";

import { useState } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import type { Category } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import {
  CATEGORY_ICON_OPTIONS,
  CategoryIcon,
} from "@/components/category-icon";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const COLOR_SWATCHES = [
  "#8B5CF6",
  "#F97316",
  "#10B981",
  "#06B6D4",
  "#EC4899",
  "#EAB308",
  "#EF4444",
  "#64748B",
];

export function CategoryManager({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("utensils");
  const [color, setColor] = useState("#8B5CF6");
  const [monthlyLimit, setMonthlyLimit] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Enter a category name.");
      return;
    }

    const parsedLimit =
      monthlyLimit.trim() !== "" ? Number(monthlyLimit.trim()) : null;
    if (parsedLimit !== null && (Number.isNaN(parsedLimit) || parsedLimit <= 0)) {
      setError("Monthly limit must be greater than ₹0.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          icon,
          color,
          monthly_limit: parsedLimit,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to add category");
      }

      setCategories((prev) => [...prev, json.category]);
      setName("");
      setMonthlyLimit("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add category");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteCategory(id: string) {
    setDeletingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error ?? "Failed to delete category");
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete category");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <CardHeader className="mb-0">
          <CardTitle>Add Category</CardTitle>
        </CardHeader>

        <form onSubmit={handleAddCategory} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name (e.g. College Canteen)"
              maxLength={32}
            />
            <Input
              type="number"
              inputMode="decimal"
              value={monthlyLimit}
              onChange={(e) => setMonthlyLimit(e.target.value)}
              placeholder="Monthly limit ₹ (optional)"
              min="1"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              Icon
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_ICON_OPTIONS.map((iconKey) => {
                const selected = icon === iconKey;
                return (
                  <button
                    key={iconKey}
                    type="button"
                    onClick={() => setIcon(iconKey)}
                    aria-label={`Icon ${iconKey}`}
                    className={`pressable flex h-9 w-9 items-center justify-center rounded-xl transition-colors cursor-pointer ${
                      selected
                        ? "bg-violet-600 text-white"
                        : "bg-[var(--muted-surface)] text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    <CategoryIcon name={iconKey} className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              Color
            </span>
            <div className="flex flex-wrap gap-2">
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  aria-label={`Color ${swatch}`}
                  className={`pressable h-7 w-7 rounded-full cursor-pointer ${
                    color === swatch
                      ? "ring-2 ring-white ring-offset-2 ring-offset-[var(--background)]"
                      : ""
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-400"
            >
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Adding...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Add Category
              </>
            )}
          </Button>
        </form>
      </Card>

      <Card className="space-y-3">
        <CardHeader className="mb-0">
          <CardTitle>Your Categories ({categories.length})</CardTitle>
        </CardHeader>

        {categories.length === 0 ? (
          <p className="py-4 text-center text-xs text-[var(--muted)]">
            No categories yet. Add one above!
          </p>
        ) : (
          <div className="divide-y divide-[var(--card-border)]">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `${cat.color}20`,
                      color: cat.color,
                    }}
                  >
                    <CategoryIcon name={cat.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{cat.name}</p>
                    <p className="text-[11px] text-[var(--muted)]">
                      {cat.monthly_limit
                        ? `Limit: ${formatINR(Number(cat.monthly_limit))}/mo`
                        : "No monthly limit"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={deletingId === cat.id}
                  onClick={() => handleDeleteCategory(cat.id)}
                  aria-label={`Delete ${cat.name}`}
                  className="pressable flex h-8 w-8 items-center justify-center rounded-xl text-[var(--muted)] hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                >
                  {deletingId === cat.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
