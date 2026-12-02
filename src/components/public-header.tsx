import Link from "next/link";
import { LayoutDashboard, Menu } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { LogoutButton } from "@/components/logout-button";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { getSessionUser, type SessionUser } from "@/lib/auth/server";

const navigation = [
  { href: "/jobs", label: "Find jobs" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#for-employers", label: "For employers" },
  { href: "/#support", label: "Support" },
];

export async function PublicHeader({ sessionUser }: { sessionUser?: SessionUser | null } = {}) {
  const user = sessionUser === undefined ? await getSessionUser() : sessionUser;
  const dashboardHref = user ? `/${user.role}` : null;

  return (
    <header className="dark-surface sticky top-0 z-50 bg-sidebar text-sidebar-foreground">
      <div className="mx-auto flex h-16 max-w-[1408px] items-center justify-between px-4 sm:px-8">
        <BrandMark />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-3 py-2 text-sm text-sidebar-foreground/85 transition-colors hover:bg-white/10 hover:text-sidebar-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 sm:flex">
          {user && dashboardHref ? (
            <>
              <span className="hidden text-sm text-sidebar-foreground/85 xl:inline">Welcome, <strong className="font-semibold text-sidebar-foreground">{user.profile.fullName.split(" ")[0]}</strong></span>
              <LogoutButton compact className="w-auto px-3 py-2 text-sidebar-foreground hover:bg-white/10" />
              <Button asChild className="border-canary bg-canary text-foreground hover:border-white hover:bg-white"><Link href={dashboardHref}><LayoutDashboard className="size-4" /> Dashboard</Link></Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild className="text-sidebar-foreground hover:bg-white/10 hover:text-sidebar-foreground"><Link href="/login">Sign in</Link></Button>
              <Button asChild className="border-canary bg-canary text-foreground hover:border-white hover:bg-white"><Link href="/register">Create account</Link></Button>
            </>
          )}
        </div>
        <Sheet>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="text-sidebar-foreground hover:bg-white/10 hover:text-sidebar-foreground lg:hidden" aria-label="Open navigation menu" />}>
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right" className="dark-surface w-[88%] border-0 bg-sidebar p-6 text-sidebar-foreground">
            <SheetHeader className="p-0 text-left">
              <SheetTitle><BrandMark /></SheetTitle>
            </SheetHeader>
            <nav className="mt-10 flex flex-col gap-1" aria-label="Mobile navigation">
              {navigation.map((item) => (
                <SheetClose render={<Link href={item.href} />} nativeButton={false} key={item.href}>
                  <span className="block px-3 py-3 text-base font-medium hover:bg-white/10">
                    {item.label}
                  </span>
                </SheetClose>
              ))}
            </nav>
            <div className="mt-8 grid gap-3">
              {user && dashboardHref ? <><Button asChild className="border-canary bg-canary text-foreground hover:border-white hover:bg-white"><Link href={dashboardHref}><LayoutDashboard className="size-4" /> Go to dashboard</Link></Button><LogoutButton compact className="justify-center border border-sidebar-border py-2.5 hover:bg-white/10" /></> : <><Button variant="outline" asChild className="border-sidebar-foreground text-sidebar-foreground hover:bg-white/10 hover:text-sidebar-foreground"><Link href="/login">Sign in</Link></Button><Button asChild className="border-canary bg-canary text-foreground hover:border-white hover:bg-white"><Link href="/register">Create account</Link></Button></>}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
