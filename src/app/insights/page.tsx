import Link from "next/link";
import { Sparkles, Home } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function InsightsPlaceholderPage() {
  return (
    <AppShell>
      <div className="flex min-h-[70dvh] flex-col items-center justify-center">
        <Card className="w-full space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400">
            <Sparkles className="h-7 w-7" />
          </div>
          <div className="space-y-1.5">
            <span className="inline-flex rounded-full bg-violet-500/15 px-3 py-1 text-[11px] font-semibold text-violet-400">
              Coming in Phase 2 & Phase 5
            </span>
            <h1 className="text-xl font-extrabold tracking-tight">
              Charts, Budgets & AI Insights
            </h1>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              Phase 2 will add category breakdown charts, daily spending trends,
              and budget progress bars. Phase 5 will bring AI &ldquo;where to cut&rdquo;
              suggestions.
            </p>
          </div>
          <Link href="/" className="inline-block">
            <Button size="sm" variant="secondary">
              <Home className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </Card>
      </div>
    </AppShell>
  );
}
