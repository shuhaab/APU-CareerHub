import { Mail, Phone, Save, ShieldCheck, UserRound } from "lucide-react";
import { updateAccountSettingsAction } from "@/app/actions/profile";
import { DashboardHeading } from "@/components/app-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AccountDataSettings } from "@/components/account-data-settings";
import { PasswordSettings } from "@/components/password-settings";
import type { UserProfile } from "@/types";

const roleLabels = {
  student: "Student",
  employer: "Employer",
  admin: "Administrator",
};

export function AccountSettings({ profile }: { profile: UserProfile }) {
  const initials = profile.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "AP";
  const formKey = JSON.stringify([profile.fullName, profile.phone]);

  return (
    <div className="space-y-7">
      <DashboardHeading
        title="Account settings"
        description="Manage the basic information associated with your APU CareerHub account."
      />

      {profile.mustChangePassword && (
        <div className="flex items-start gap-3 border-2 border-destructive bg-card p-5 text-foreground">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-destructive" />
          <div><p className="font-bold">Password change required</p><p className="mt-1 text-sm leading-6 text-muted-foreground">This account was created with a temporary password. Replace it below before using administrator actions.</p></div>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[300px_1fr]">
        <aside className="h-fit border border-border bg-card p-6 text-center">
          <Avatar className="mx-auto size-20">
            {profile.avatarUrl && <AvatarImage src={profile.avatarUrl} alt={`${profile.fullName}'s profile picture`} />}
            <AvatarFallback className="bg-muted text-xl font-bold text-foreground">{initials}</AvatarFallback>
          </Avatar>
          <h2 className="mt-4 font-bold text-foreground">{profile.fullName}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{roleLabels[profile.role]}</p>
          <div className="mt-6 flex items-start gap-3 border border-border bg-muted p-4 text-left">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-foreground" />
            <div>
              <p className="text-sm font-semibold text-foreground">Secured by Firebase</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">Your sign-in credentials are managed securely through Firebase Authentication.</p>
            </div>
          </div>
        </aside>

        <div className="space-y-6">
          <form
            key={formKey}
            action={updateAccountSettingsAction}
            className="border border-border bg-card p-6 sm:p-8"
          >
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center border border-border bg-muted text-foreground"><UserRound className="size-5" /></span>
            <div>
              <h2 className="font-bold text-foreground">Account information</h2>
              <p className="text-sm text-muted-foreground">Changes are saved to your account immediately.</p>
            </div>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="account-name">Full name</Label>
              <div className="relative">
                <UserRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="account-name" name="fullName" required defaultValue={profile.fullName} className="h-10 pl-9" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="account-email">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="account-email" type="email" value={profile.email} readOnly className="h-10 bg-muted pl-9" />
              </div>
              <p className="text-xs text-muted-foreground">Your login email cannot be changed here.</p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="account-phone">Phone number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="account-phone" name="phone" defaultValue={profile.phone} placeholder="Add a contact number" className="h-10 pl-9" />
              </div>
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="account-role">Account role</Label>
              <Input id="account-role" value={roleLabels[profile.role]} readOnly className="h-10 bg-muted" />
              <p className="text-xs text-muted-foreground">Role changes require administrator approval.</p>
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <Button type="submit" className="h-10 px-4"><Save className="size-4" /> Save changes</Button>
          </div>
          </form>
          <PasswordSettings admin={profile.role === "admin"} required={profile.mustChangePassword} />
          {profile.role !== "admin" && <AccountDataSettings role={profile.role} />}
        </div>
      </div>
    </div>
  );
}
