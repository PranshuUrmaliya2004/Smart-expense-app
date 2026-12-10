import { cn } from "../../lib/utils.js";

export function Card({ className, ...props }) {
  return (
    <section
      className={cn("rounded-2xl border border-slate-200/80 bg-white shadow-sm", className)}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 px-5 pt-5", className)} {...props} />
  );
}

export function CardTitle({ className, ...props }) {
  return (
    <h2 className={cn("text-sm font-bold tracking-tight text-slate-900", className)} {...props} />
  );
}

export function CardDescription({ className, ...props }) {
  return <p className={cn("mt-1 text-xs leading-5 text-slate-500", className)} {...props} />;
}

export function CardContent({ className, ...props }) {
  return <div className={cn("px-5 pb-5 pt-4", className)} {...props} />;
}
