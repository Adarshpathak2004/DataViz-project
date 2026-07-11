import { cn } from "@/utils/cn";

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cn("rounded-xl border border-border bg-card shadow-card", className)}
      {...props}
    >
      {children}
    </div>
  );
}
