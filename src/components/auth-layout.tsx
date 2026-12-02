import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-background lg:grid lg:grid-cols-[.9fr_1.1fr]">
      <div className="flex min-h-screen flex-col px-4 py-6 sm:px-10 lg:px-14">
        <BrandMark />
        <div className="mx-auto flex w-full max-w-md flex-1 items-center py-12"><div className="w-full border border-border bg-white p-6 sm:p-8">{children}</div></div>
        <p className="text-center text-xs text-muted-foreground">By continuing, you agree to the portal’s acceptable-use and privacy requirements.</p>
      </div>
      <aside className="dark-surface hidden bg-sidebar p-12 text-sidebar-foreground lg:flex lg:flex-col">
        <div className="ml-auto"><Link href="/jobs" className="text-sm font-medium text-sidebar-foreground/85 hover:text-canary">Browse jobs without signing in <ArrowRight className="ml-1 inline size-4" aria-hidden="true" /></Link></div>
        <div className="my-auto max-w-2xl">
          <h2 className="text-balance text-4xl xl:text-5xl">One place to turn campus time into career experience.</h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-sidebar-foreground/85">A transparent employment experience for APU students, departments, and administrators.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {["Verified on-campus vacancies", "Secure document management", "Clear application timelines", "Role-based access control"].map((item) => (
              <span key={item} className="flex items-center gap-3 text-sm font-medium"><CheckCircle2 className="size-5 text-canary" />{item}</span>
            ))}
          </div>
        </div>
      </aside>
    </main>
  );
}
