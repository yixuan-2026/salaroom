"use client";

import { forwardRef, ButtonHTMLAttributes } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    const base =
      "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30";

    const variants = {
      primary:
        "bg-primary text-white hover:shadow-button active:scale-[0.98]",
      secondary:
        "bg-white text-text-primary border border-border hover:bg-gray-50 active:scale-[0.98]",
      ghost:
        "bg-transparent text-text-secondary hover:text-text-primary hover:bg-gray-100",
      danger:
        "bg-danger text-white hover:bg-danger/90 active:scale-[0.98]",
    };

    const sizes = {
      sm: "h-9 px-4 text-sm rounded-btn",
      md: "h-11 px-6 text-sm rounded-btn",
      lg: "h-13 px-8 text-base rounded-btn",
    };

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={cn(base, variants[variant], sizes[size], className)}
        {...(props as any)}
      >
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
export { Button };
export type { ButtonProps };
