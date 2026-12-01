import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_CATEGORIES } from "@/lib/types";

/**
 * Ensures a newly signed-in user always has starter Indian UPI categories,
 * even if the Postgres auth trigger wasn't active when they registered.
 */
export async function ensureStarterCategories(
  supabase: SupabaseClient,
  userId: string
) {
  const { count, error } = await supabase
    .from("categories")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (error || (count !== null && count > 0)) {
    return;
  }

  const rows = DEFAULT_CATEGORIES.map((category) => ({
    ...category,
    user_id: userId,
  }));

  await supabase
    .from("categories")
    .upsert(rows, { onConflict: "user_id,name", ignoreDuplicates: true });
}
