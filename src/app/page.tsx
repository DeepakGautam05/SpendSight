import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ensureStarterCategories } from "@/lib/supabase/seed";
import { hasSupabaseEnv, toMonthKey } from "@/lib/utils";
import { SetupRequiredBanner } from "@/components/setup-required-banner";
import { HomeDashboard } from "@/components/home/home-dashboard";
import { AppShell } from "@/components/layout/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import type { Category, Transaction } from "@/lib/types";

function HomeSkeleton() {
  return (
    <AppShell>
      <div className="space-y-5">
        <Skeleton className="h-10 w-44" />
        <Skeleton className="h-36 w-full rounded-3xl" />
        <div className="flex gap-2">
          <Skeleton className="h-9 w-16 rounded-2xl" />
          <Skeleton className="h-9 w-24 rounded-2xl" />
          <Skeleton className="h-9 w-24 rounded-2xl" />
        </div>
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    </AppShell>
  );
}

async function HomeContent() {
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

  const currentMonth = toMonthKey(new Date());
  const [year, month] = currentMonth.split("-").map(Number);
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  const end = `${nextYear}-${String(nextMonth).padStart(2, "0")}-01`;

  const [{ data: categoriesData }, { data: transactionsData }] =
    await Promise.all([
      supabase
        .from("categories")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true }),
      supabase
        .from("transactions")
        .select(
          "id, user_id, amount, merchant, category_id, date, note, source, upi_ref, created_at, category:categories(id, user_id, name, icon, color, monthly_limit, created_at)"
        )
        .eq("user_id", user.id)
        .gte("date", start)
        .lt("date", end)
        .order("date", { ascending: false })
        .order("created_at", { ascending: false }),
    ]);

  const categories = (categoriesData ?? []) as Category[];
  const transactions = (transactionsData ?? []).map((tx) => ({
    ...tx,
    amount: Number(tx.amount),
  })) as unknown as Transaction[];

  const initialTotal = transactions.reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <HomeDashboard
      initialMonth={currentMonth}
      initialTotal={initialTotal}
      initialTransactions={transactions}
      categories={categories}
      userEmail={user.email ?? "Signed in"}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
