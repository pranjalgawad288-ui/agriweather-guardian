import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  interactive?: boolean;
  as?: "div" | "section" | "article" | "li";
}

/** Frosted-glass surface used for every panel in the app. */
export function GlassCard({
  children,
  className,
  delay = 0,
  interactive = true,
  as = "div",
}: GlassCardProps) {
  const MotionTag = motion[as] as typeof motion.div;
  return (
    <MotionTag
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "glass rounded-3xl p-5",
        interactive && "glass-hover",
        className,
      )}
    >
      {children}
    </MotionTag>
  );
}
