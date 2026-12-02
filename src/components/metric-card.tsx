import type { LucideIcon } from "lucide-react";

export function MetricCard({ label, value, change, icon: Icon }: {
  label: string;
  value: string;
  change: string;
  icon: LucideIcon;
  accent?: "navy" | "pink" | "teal";
}) {
  return (
    <div className="border border-border bg-card p-5">
      <div className="flex items-start justify-between">
        <span className="text-sm font-semibold text-muted-foreground">{label}</span>
        <Icon className="size-4 text-foreground" aria-hidden="true" />
      </div>
      <div className="mt-4 text-5xl font-extrabold leading-none tracking-[-0.01em] text-foreground [font-stretch:75%]">{value}</div>
      <p className="mt-2 text-xs font-medium text-muted-foreground">{change}</p>
    </div>
  );
}
