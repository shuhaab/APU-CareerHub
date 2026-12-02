"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  Bell,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  ClipboardList,
  CircleHelp,
  FileText,
  KeyRound,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { LogoutButton } from "@/components/logout-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { PortalNotification, UserProfile, UserRole } from "@/types";

const roleNavigation = {
  student: [
    { href: "/student", label: "Overview", icon: LayoutDashboard },
    { href: "/student/jobs", label: "Find jobs", icon: Search },
    { href: "/student/applications", label: "My applications", icon: ClipboardList },
    { href: "/student/documents", label: "Documents", icon: FileText },
    { href: "/student/profile", label: "Profile", icon: UserRound },
  ],
  employer: [
    { href: "/employer", label: "Overview", icon: LayoutDashboard },
    { href: "/employer/vacancies", label: "Vacancies", icon: BriefcaseBusiness },
    { href: "/employer/applications", label: "Applications", icon: ClipboardList },
    { href: "/employer/profile", label: "Department profile", icon: Building2 },
  ],
  admin: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: UsersRound },
    { href: "/admin/vacancies", label: "Vacancies", icon: BriefcaseBusiness },
    { href: "/admin/applications", label: "Applications", icon: ClipboardList },
    { href: "/admin/audit-logs", label: "Audit logs", icon: ShieldCheck },
  ],
} satisfies Record<UserRole, { href: string; label: string; icon: typeof LayoutDashboard }[]>;

const roleLabels = { student: "Student portal", employer: "Employer portal", admin: "Admin portal" };

const barButton = "text-sidebar-foreground hover:bg-white/10 hover:text-sidebar-foreground aria-expanded:bg-white/10 aria-expanded:text-sidebar-foreground";
const linkClass = (active: boolean, extra = "") => cn(
  "flex items-center gap-2 whitespace-nowrap px-3 py-2 text-sm transition-colors",
  active ? "bg-canary font-bold text-foreground" : "text-sidebar-foreground/85 hover:bg-white/10 hover:text-sidebar-foreground",
  extra,
);

function Navigation({ role, orientation, onNavigate }: { role: UserRole; orientation: "bar" | "stack"; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className={orientation === "bar" ? "flex items-center gap-1" : "grid gap-1"} aria-label={`${role} navigation`}>
      {roleNavigation[role].map((item) => {
        const active = pathname === item.href || (item.href !== `/${role}` && pathname.startsWith(`${item.href}/`));
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} onClick={onNavigate} className={linkClass(active, orientation === "stack" ? "py-3" : "")}>
            {orientation === "stack" && <item.icon className="size-[18px]" />}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

const notificationIcons = {
  application: ClipboardList,
  vacancy: BriefcaseBusiness,
  employer: Building2,
};

export function AppShell({ role, profile, notifications, children }: { role: UserRole; profile: UserProfile; notifications: PortalNotification[]; children: React.ReactNode }) {
  const initials = profile.fullName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "AP";
  const meta = role === "student" ? profile.studentId : role === "employer" ? profile.department : "System administrator";
  const attentionCount = notifications.filter((notification) => notification.attention).length;
  const [navOpen, setNavOpen] = useState(false);
  const allNotificationsHref = role === "student" ? "/student/applications" : role === "employer" ? "/employer/applications" : "/admin";
  const supportHref = `/${role}/support`;
  const supportActive = usePathname() === supportHref;
  return (
    <div className="min-h-screen min-w-0 bg-background">
      <header className="dark-surface sticky top-0 z-40 flex h-16 items-center gap-2 bg-sidebar px-4 text-sidebar-foreground sm:px-8">
        <BrandMark className="mr-6 lg:mr-10" />
        <div className="hidden lg:block"><Navigation role={role} orientation="bar" /></div>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link href={supportHref} aria-current={supportActive ? "page" : undefined} aria-label="Help & support" className={linkClass(supportActive, "hidden min-h-11 md:flex")}>
            <CircleHelp className="size-[18px]" /> <span className="hidden xl:inline">Help & support</span>
          </Link>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className={cn("relative", barButton)} aria-label={attentionCount ? `Notifications, ${attentionCount} requiring attention` : "Notifications"} />}>
                <Bell className="size-5" />
                {attentionCount > 0 && <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full border-2 border-sidebar bg-canary px-1 text-[11px] font-bold leading-4 text-foreground">{Math.min(attentionCount, 9)}{attentionCount > 9 ? "+" : ""}</span>}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[min(24rem,calc(100vw-2rem))] p-0">
                <div className="flex items-center justify-between border-b border-border px-4 py-3"><div><p className="font-bold text-foreground">Notifications</p><p className="mt-0.5 text-xs text-muted-foreground">Recent portal activity</p></div>{attentionCount > 0 && <span className="bg-canary px-2.5 py-1 text-xs font-semibold text-foreground">{attentionCount} need attention</span>}</div>
                <div className="max-h-[25rem] overflow-y-auto p-1.5">
                  {notifications.map((notification) => {
                    const Icon = notificationIcons[notification.kind];
                    return <DropdownMenuItem key={notification.id} render={<Link href={notification.href} className="items-start px-3 py-3" />}><span className={`mt-0.5 grid size-9 shrink-0 place-items-center ${notification.attention ? "bg-canary text-foreground" : "bg-muted text-foreground"}`}><Icon className="size-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-foreground">{notification.title}</span><span className="mt-1 block truncate text-xs text-muted-foreground">{notification.message}</span><span className="mt-1.5 block text-[11px] text-muted-foreground">{notification.createdAt}</span></span>{notification.attention && <span className="mt-2 size-2 shrink-0 rounded-full bg-pin-red"><span className="sr-only">Needs attention</span></span>}</DropdownMenuItem>;
                  })}
                  {notifications.length === 0 && <div className="px-5 py-10 text-center"><span className="mx-auto grid size-11 place-items-center rounded-full bg-muted text-muted-foreground"><Bell className="size-5" /></span><p className="mt-3 text-sm font-semibold text-foreground">You’re all caught up</p><p className="mt-1 text-xs text-muted-foreground">New portal activity will appear here.</p></div>}
                </div>
                {notifications.length > 0 && <div className="border-t border-border p-2"><Button variant="ghost" size="sm" asChild className="w-full justify-center text-foreground"><Link href={allNotificationsHref}>View related activity</Link></Button></div>}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" className={cn("h-auto gap-3 px-2 py-1.5", barButton)} />}>
                  <Avatar className="size-9">{profile.avatarUrl && <AvatarImage src={profile.avatarUrl} alt={`${profile.fullName}'s profile picture`} />}<AvatarFallback className="bg-sidebar-foreground text-xs font-bold text-sidebar">{initials}</AvatarFallback></Avatar>
                  <span className="sr-only text-left xl:not-sr-only xl:block">
                    <span className="block text-sm font-semibold">{profile.fullName}</span>
                    <span className="block text-xs text-sidebar-foreground/75">{meta}</span>
                  </span>
                  <ChevronDown className="hidden size-4 xl:block" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>My account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {role !== "admin" && <DropdownMenuItem render={<Link href={`/${role}/profile`} />}><UserRound className="size-4" /> Profile</DropdownMenuItem>}
                  <DropdownMenuItem render={<Link href={`/${role}/account`} />}><Settings className="size-4" /> Account settings</DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <LogoutButton menuItem />
              </DropdownMenuContent>
            </DropdownMenu>
          <Sheet open={navOpen} onOpenChange={setNavOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className={cn("lg:hidden", barButton)} aria-label="Open dashboard navigation" />}>
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="dark-surface w-[300px] border-0 bg-sidebar p-0 text-sidebar-foreground">
              <SheetHeader className="sr-only"><SheetTitle>Dashboard navigation</SheetTitle></SheetHeader>
              <div className="flex h-full flex-col px-4 py-5">
                <BrandMark className="px-2" />
                <p className="mx-2 mt-6 mb-3 text-sm font-semibold text-sidebar-foreground/75">{roleLabels[role]}</p>
                <Navigation role={role} orientation="stack" onNavigate={() => setNavOpen(false)} />
                <div className="mt-auto grid gap-1 border-t border-sidebar-border pt-4">
                  <Link href={supportHref} aria-current={supportActive ? "page" : undefined} onClick={() => setNavOpen(false)} className={linkClass(supportActive, "py-3")}><CircleHelp className="size-[18px]" /> Help & support</Link>
                  <LogoutButton />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>
      <main className="mx-auto min-w-0 max-w-[1408px] p-4 sm:p-8">
          {profile.mustChangePassword && (
            <div className="mb-6 flex flex-col justify-between gap-3 border-2 border-foreground bg-canary p-4 text-foreground sm:flex-row sm:items-center">
              <div className="flex items-start gap-3"><KeyRound className="mt-0.5 size-5 shrink-0" /><div><p className="font-bold">Replace your temporary password</p><p className="mt-1 text-sm">Administrator actions remain locked until you choose a private password.</p></div></div>
              <Button asChild><Link href={`/${role}/account?passwordChange=required`}>Change password now</Link></Button>
            </div>
          )}
          {children}
        </main>
    </div>
  );
}

export function DashboardHeading({ eyebrow, title, description, actions }: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div className="min-w-0">
        {eyebrow && <p className="text-sm text-muted-foreground">{eyebrow}</p>}
        <h1 className="mt-1 text-3xl text-foreground sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {actions && <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:shrink-0">{actions}</div>}
    </div>
  );
}
