import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ensureStarterCategories } from "@/lib/supabase/seed";
import { hasSupabaseEnv } from "@/lib/utils";
import { SetupRequiredBanner } from "@/components/setup-required-banner";
import { SettingsView } from "@/components/settings/settings-view";
import { AppShell } from "@/components/layout/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import type { Category } from "@/lib/types";

function SettingsSkeleton() {
  return (
    <AppShell>
      <div className="space-y-4">
        <Skeleton className="h-10 w-36" />
        <Skeleton className="h-20 w-full rounded-3xl" />
        <Skeleton className="h-20 w-full rounded-3xl" />
        <Skeleton className="h-56 w-full rounded-3xl" />
      </div>
    </AppShell>
  );
}

async function SettingsContent() {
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

  return (
    <SettingsView
      userEmail={user.email ?? "Signed in"}
      initialCategories={(data ?? []) as Category[]}
    />
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}
