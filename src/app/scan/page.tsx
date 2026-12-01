import Link from "next/link";
import { ScanLine, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ScanPlaceholderPage() {
  return (
    <AppShell>
      <div className="flex min-h-[70dvh] flex-col items-center justify-center">
        <Card className="w-full space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400">
            <ScanLine className="h-7 w-7" />
          </div>
          <div className="space-y-1.5">
            <span className="inline-flex rounded-full bg-violet-500/15 px-3 py-1 text-[11px] font-semibold text-violet-400">
              Coming in Phase 3
            </span>
            <h1 className="text-xl font-extrabold tracking-tight">
              UPI Screenshot Scanner
            </h1>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              Upload or share a GPay, PhonePe, or Paytm screenshot. Vision AI
              will extract the amount, merchant, date, and UPI reference for
              review before saving.
            </p>
          </div>
          <Link href="/add" className="inline-block">
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Use Quick Add for Now
            </Button>
          </Link>
        </Card>
      </div>
    </AppShell>
  );
}
