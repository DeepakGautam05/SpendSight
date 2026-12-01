import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ensureStarterCategories } from "@/lib/supabase/seed";
import { hasSupabaseEnv } from "@/lib/utils";
import { SetupRequiredBanner } from "@/components/setup-required-banner";
import { AddExpenseView } from "@/components/add/add-expense-view";
import { AppShell } from "@/components/layout/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import type { Category } from "@/lib/types";

function AddSkeleton() {
  return (
    <AppShell>
      <div className="space-y-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-32 w-full rounded-3xl" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    </AppShell>
  );
}

async function AddContent() {
  if (!hasSupabaseEnv()) {
    return <SetupRequiredBanner />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  await ensureStarterCategories(supabase, user.id);

  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  return <AddExpenseView categories={(data ?? []) as Category[]} />;
}

export default function AddPage() {
  return (
    <Suspense fallback={<AddSkeleton />}>
      <AddContent />
    </Suspense>
  );
}
