import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createTransactionSchema } from "@/lib/validations";
import { toMonthKey } from "@/lib/utils";

function getMonthRange(monthKey: string) {
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) {
    const fallback = toMonthKey(new Date());
    return getMonthRange(fallback);
  }

  const year = Number(match[1]);
  const month = Number(match[2]); // 1..12
  const start = `${year}-${String(month).padStart(2, "0")}-01`;

  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  const end = `${nextYear}-${String(nextMonth).padStart(2, "0")}-01`;

  return { monthKey: `${year}-${String(month).padStart(2, "0")}`, start, end };
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const requestedMonth = searchParams.get("month") ?? toMonthKey(new Date());
  const categoryId = searchParams.get("categoryId");
  const { monthKey, start, end } = getMonthRange(requestedMonth);

  let query = supabase
    .from("transactions")
    .select(
      "id, user_id, amount, merchant, category_id, date, note, source, upi_ref, created_at, category:categories(id, user_id, name, icon, color, monthly_limit, created_at)"
    )
    .eq("user_id", user.id)
    .gte("date", start)
    .lt("date", end)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (categoryId && categoryId !== "all") {
    query = query.eq("category_id", categoryId);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const transactions = (data ?? []).map((tx) => ({
    ...tx,
    amount: Number(tx.amount),
  }));

  const monthlyTotal = transactions.reduce((sum, tx) => sum + tx.amount, 0);

  return NextResponse.json({
    month: monthKey,
    monthlyTotal,
    transactions,
  });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createTransactionSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid transaction data" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("transactions")
    .insert({
      user_id: user.id,
      amount: parsed.data.amount,
      category_id: parsed.data.category_id ?? null,
      merchant: parsed.data.merchant || null,
      note: parsed.data.note || null,
      date: parsed.data.date,
      source: parsed.data.source,
      upi_ref: parsed.data.upi_ref || null,
    })
    .select(
      "id, user_id, amount, merchant, category_id, date, note, source, upi_ref, created_at, category:categories(id, user_id, name, icon, color, monthly_limit, created_at)"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(
    {
      transaction: {
        ...data,
        amount: Number(data.amount),
      },
    },
    { status: 201 }
  );
}
