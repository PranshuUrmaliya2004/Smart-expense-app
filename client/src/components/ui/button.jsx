import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils.js";

const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-500 text-white shadow-md hover:-translate-y-0.5 hover:brightness-105 hover:shadow-lg",
        outline:
          "border border-slate-200 bg-white/90 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50",
        ghost: "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
        soft: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
      },
      size: {
        default: "h-11 px-4",
        small: "h-9 px-3 text-xs",
        icon: "size-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export function Button({ className, variant, size, type = "button", ...props }) {
  return (
    <button type={type} className={cn(buttonStyles({ variant, size }), className)} {...props} />
  );
}
