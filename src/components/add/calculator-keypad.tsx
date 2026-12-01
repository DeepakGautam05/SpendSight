"use client";

import { motion, useReducedMotion } from "motion/react";
import { Delete } from "lucide-react";

const KEYS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  ".",
  "0",
  "backspace",
] as const;

interface CalculatorKeypadProps {
  onKey: (key: string) => void;
  onClear: () => void;
}

export function CalculatorKeypad({ onKey, onClear }: CalculatorKeypadProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Amount keypad">
      {KEYS.map((key) => {
        const isBackspace = key === "backspace";

        return (
          <motion.button
            key={key}
            type="button"
            whileTap={
              shouldReduceMotion
                ? undefined
                : { transform: "scale(0.93)" }
            }
            transition={{ type: "spring", stiffness: 520, damping: 28 }}
            onClick={() => onKey(key)}
            onContextMenu={(e) => {
              if (isBackspace) {
                e.preventDefault();
                onClear();
              }
            }}
            aria-label={isBackspace ? "Backspace" : `Digit ${key}`}
            className="glass-card flex h-14 items-center justify-center rounded-2xl text-xl font-bold tracking-tight text-[var(--foreground)] transition-colors hover:bg-[var(--muted-surface)] cursor-pointer select-none"
          >
            {isBackspace ? (
              <Delete className="h-5 w-5 text-[var(--muted)]" />
            ) : (
              key
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
