import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandMark({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center text-2xl font-extrabold leading-none tracking-[-0.01em] [font-stretch:75%]", className)} aria-label="CareerHub home">
      {compact ? "CH" : "CareerHub"}
    </Link>
  );
}
