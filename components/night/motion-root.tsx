"use client";

import { MotionConfig } from "motion/react";

/** All of Night Drive's motion respects the visitor's "reduce motion" setting. */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 260, damping: 32 }}>{children}</MotionConfig>;
}
