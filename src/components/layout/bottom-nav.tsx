"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Plus, ScanLine, Sparkles, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/scan", label: "Scan", icon: ScanLine },
  { href: "/add", label: "Add", icon: Plus, isCenter: true },
  { href: "/insights", label: "Insights", icon: Sparkles },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="glass-card flex items-center justify-around rounded-3xl px-2 py-2 shadow-2xl shadow-black/25">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          if (item.isCenter) {
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label="Add expense"
                className={cn(
                  "pressable -mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-violet-700 text-white shadow-lg shadow-violet-600/40 ring-4 ring-[var(--background)]",
                  isActive && "ring-violet-400/50"
                )}
              >
                <Icon className="h-6 w-6 stroke-[2.5]" />
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "pressable flex min-w-[56px] flex-col items-center gap-1 rounded-2xl px-2 py-1.5 text-[11px] font-medium transition-colors duration-150",
                isActive
                  ? "text-violet-500 dark:text-violet-400"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              )}
            >
              <Icon
                className={cn("h-5 w-5", isActive && "stroke-[2.25]")}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
