import { Database, KeyRound, Terminal } from "lucide-react";
import { Card } from "@/components/ui/card";

export function SetupRequiredBanner() {
  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-md flex-col justify-center px-4 py-10">
      <Card className="space-y-5 border-violet-500/30">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">
              Connect Supabase to Start
            </h1>
            <p className="text-xs text-[var(--muted)]">
              SpendSight Phase 1 Setup
            </p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[var(--muted)]">
          Your app is running, but <code className="text-violet-400">.env.local</code>{" "}
          does not have your Supabase URL and Anon Key yet.
        </p>

        <ol className="space-y-3 text-sm">
          <li className="flex gap-2.5">
            <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
            <span>
              Copy <code>.env.example</code> to <code>.env.local</code> and paste{" "}
              <code>NEXT_PUBLIC_SUPABASE_URL</code> +{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
            </span>
          </li>
          <li className="flex gap-2.5">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
            <span>
              Run <code>supabase/schema.sql</code> inside your Supabase SQL
              Editor to create tables and Row Level Security rules.
            </span>
          </li>
        </ol>

        <div className="rounded-2xl bg-[var(--muted-surface)] p-3 text-xs text-[var(--muted)]">
          After saving <code>.env.local</code>, restart{" "}
          <code>npm run dev</code> and refresh this page.
        </div>
      </Card>
    </div>
  );
}
