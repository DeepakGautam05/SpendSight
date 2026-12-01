export type TransactionSource = "manual" | "screenshot" | "share";

export interface Category {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  color: string;
  monthly_limit: number | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  amount: number;
  merchant: string | null;
  category_id: string | null;
  date: string; // YYYY-MM-DD
  note: string | null;
  source: TransactionSource;
  upi_ref: string | null;
  created_at: string;
  category?: Category | null;
}

export const DEFAULT_CATEGORIES: Array<{
  name: string;
  icon: string;
  color: string;
  monthly_limit: number | null;
}> = [
  { name: "Food & Chai", icon: "utensils", color: "#F97316", monthly_limit: 5000 },
  { name: "Groceries", icon: "shopping-basket", color: "#10B981", monthly_limit: 4000 },
  { name: "Travel & Metro", icon: "train", color: "#06B6D4", monthly_limit: 3000 },
  { name: "Shopping", icon: "shopping-bag", color: "#EC4899", monthly_limit: 4000 },
  { name: "Bills & Recharge", icon: "zap", color: "#EAB308", monthly_limit: 2500 },
  { name: "Entertainment", icon: "film", color: "#8B5CF6", monthly_limit: 2000 },
  { name: "Health", icon: "heart-pulse", color: "#EF4444", monthly_limit: 2000 },
  { name: "Other", icon: "sparkles", color: "#64748B", monthly_limit: null },
];
