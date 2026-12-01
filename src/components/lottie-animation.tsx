"use client";

import { LottieLight } from "lottie-react";
import { useReducedMotion } from "motion/react";

interface LottieAnimationProps {
  src: string;
  loop?: boolean;
  className?: string;
}

/**
 * Renders a lightweight Lottie JSON animation from /public/lottie/
 * while respecting the user's reduced-motion preference.
 */
export function LottieAnimation({
  src,
  loop = false,
  className = "h-20 w-20",
}: LottieAnimationProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <LottieLight
      src={src}
      loop={shouldReduceMotion ? false : loop}
      autoplay={!shouldReduceMotion}
      className={className}
    />
  );
}
