"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Palette, User } from "lucide-react";
import type { Category } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { AppShell } from "@/components/layout/app-shell";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { CategoryManager } from "@/components/settings/category-manager";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function SettingsView({
  userEmail,
  initialCategories,
}: {
  userEmail: string;
  initialCategories: Category[];
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <AppShell>
      <div className="space-y-5">
        <header>
          <h1 className="text-xl font-extrabold tracking-tight">Settings</h1>
          <p className="text-xs text-[var(--muted)]">
            Manage your theme, categories, and account
          </p>
        </header>

        {/* Account Card */}
        <Card className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400">
              <User className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Signed in as
              </p>
              <p className="truncate text-sm font-semibold">{userEmail}</p>
            </div>
          </div>

          <Button
            variant="destructive"
            size="sm"
            disabled={signingOut}
            onClick={handleSignOut}
          >
            <LogOut className="h-3.5 w-3.5" />
            {signingOut ? "Signing out..." : "Sign Out"}
          </Button>
        </Card>

        {/* Theme Card */}
        <Card className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Appearance</p>
              <p className="text-xs text-[var(--muted)]">
                Dark theme by default, toggle light mode anytime
              </p>
            </div>
          </div>

          <ThemeToggle />
        </Card>

        {/* Categories */}
        <CategoryManager initialCategories={initialCategories} />
      </div>
    </AppShell>
  );
}
