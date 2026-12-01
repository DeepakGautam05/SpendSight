"use client";

import { motion, useReducedMotion } from "motion/react";
import { BottomNav } from "@/components/layout/bottom-nav";

export function AppShell({
  children,
  hideNav = false,
}: {
  children: React.ReactNode;
  hideNav?: boolean;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col">
      <motion.main
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, transform: "translateY(8px)" }
        }
        animate={
          shouldReduceMotion
            ? { opacity: 1 }
            : { opacity: 1, transform: "translateY(0px)" }
        }
        transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
        className={
          hideNav
            ? "flex-1 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-8"
            : "flex-1 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-28"
        }
      >
        {children}
      </motion.main>
      {!hideNav && <BottomNav />}
    </div>
  );
}
