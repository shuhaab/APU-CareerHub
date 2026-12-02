"use client";

import { useId, useState, type FormEvent } from "react";
import { signOut } from "firebase/auth";
import { Download, LoaderCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteAccountAction } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { reauthenticate } from "@/lib/firebase/reauth";

type Props = {
  action: "download" | "delete";
  role: "student" | "employer";
  /** Set by an administrator acting on someone else's account. */
  target?: { userId: string; name: string };
  /** Administrators also give an authenticator code. */
  needsCode?: boolean;
  triggerLabel?: string;
  triggerClassName?: string;
};

export function DataActionDialog({ action, role, target, needsCode = false, triggerLabel, triggerClassName }: Props) {
  const router = useRouter();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState("");
  const del = action === "delete";
  const whose = target ? `${target.name}'s` : "your";
  const title = del ? (target ? `Delete ${target.name}'s account` : "Delete my account") : (target ? `Download ${target.name}'s data` : "Download my data");
  const label = triggerLabel ?? title;
  const ready = !del || confirm === "DELETE";

  function onOpenChange(next: boolean) {
    if (busy) return;
    setOpen(next);
    setError("");
    setConfirm("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    let token: string;
    try {
      token = await reauthenticate(String(data.get("password") ?? ""), needsCode ? String(data.get("otp") ?? "") : null);
    } catch {
      setError(needsCode ? "That password or authenticator code was not accepted. Check both and try again." : "That password was not accepted. Check it and try again.");
      setBusy(false);
      return;
    }
    try {
      if (del) {
        const form = new FormData();
        form.set("reauthToken", token);
        form.set("confirm", confirm);
        if (target) form.set("userId", target.userId);
        const result = await deleteAccountAction(form);
        if (!result.ok) { setError(result.error ?? "The account could not be deleted."); return; }
        if (!target) {
          await signOut(getFirebaseAuth()).catch(() => undefined);
          toast.success("Your account was deleted.");
          router.replace("/");
          return;
        }
        toast.success(`${target.name}'s account was deleted.`);
        setOpen(false);
        router.refresh();
      } else {
        const response = await fetch("/api/account/export", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reauthToken: token, ...(target ? { userId: target.userId } : {}) }),
        });
        if (!response.ok) {
          const body = await response.json().catch(() => null) as { error?: string } | null;
          setError(body?.error ?? "The data could not be downloaded.");
          return;
        }
        const url = URL.createObjectURL(await response.blob());
        const link = document.createElement("a");
        link.href = url;
        link.download = `careerhub-data-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success(target ? `${target.name}'s data was downloaded.` : "Your data was downloaded.");
        setOpen(false);
      }
    } catch {
      setError(del ? "The account could not be deleted. Please try again." : "The data could not be downloaded. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const Icon = del ? Trash2 : Download;
  return (
    <>
      <Button type="button" variant={del ? "destructive" : "outline"} size={target ? "sm" : "lg"} className={triggerClassName} onClick={() => setOpen(true)}>
        <Icon className="size-4" /> {label}
      </Button>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-lg">
          <form onSubmit={submit} className="grid gap-5">
            <DialogHeader>
              <DialogTitle className="text-xl text-foreground">{title}</DialogTitle>
              <DialogDescription className="leading-6">
                {del
                  ? "This cannot be undone."
                  : `You get a JSON file with ${whose} profile, documents, applications and messages.`}
              </DialogDescription>
            </DialogHeader>

            {del && (
              <div className="grid gap-3 text-sm leading-6">
                <p><strong>Removed:</strong> {whose} sign-in, profile, documents, profile picture, and the text of {target ? "their" : "your"} messages.</p>
                <p><strong>Kept:</strong> {role === "student"
                  ? `${whose} applications, shown to employers as “Deleted user”.`
                  : `${whose} vacancies, closed and shown as “Deleted employer”.`}</p>
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor={`${id}-password`}>Current password</Label>
              <Input id={`${id}-password`} name="password" type="password" autoComplete="current-password" required aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} />
            </div>
            {needsCode && (
              <div className="grid gap-2">
                <Label htmlFor={`${id}-otp`}>Authenticator code</Label>
                <Input id={`${id}-otp`} name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} />
              </div>
            )}
            {del && (
              <div className="grid gap-2">
                <Label htmlFor={`${id}-confirm`}>Type DELETE to confirm</Label>
                <Input id={`${id}-confirm`} autoComplete="off" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
              </div>
            )}

            {error && <p id={`${id}-error`} role="alert" className="text-sm text-destructive">{error}</p>}

            <DialogFooter className="-mx-4 -mb-4 items-center sm:justify-between">
              {del && !ready ? <p id={`${id}-why`} className="text-xs text-muted-foreground">The button turns on when you type DELETE in capitals.</p> : <span />}
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <Button type="button" variant="outline" size="lg" onClick={() => onOpenChange(false)} disabled={busy}>Cancel</Button>
                <Button type="submit" variant={del ? "destructive" : "default"} size="lg" disabled={busy || !ready} aria-describedby={del && !ready ? `${id}-why` : undefined}>
                  {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Icon className="size-4" />}
                  {busy ? "Working…" : label}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function AccountDataSettings({ role }: { role: "student" | "employer" }) {
  return (
    <section aria-labelledby="your-data-heading" className="border border-border bg-card p-6 sm:p-8">
      <h2 id="your-data-heading" className="text-lg text-foreground">Your data</h2>
      <div className="mt-5 grid gap-4">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-sm leading-6 text-muted-foreground">Get a copy of your profile, documents, applications and messages.</p>
          <DataActionDialog action="download" role={role} triggerLabel="Download my data" />
        </div>
        <Separator />
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-sm leading-6 text-muted-foreground">Permanently remove your account. This cannot be undone.</p>
          <DataActionDialog action="delete" role={role} triggerLabel="Delete my account" />
        </div>
      </div>
    </section>
  );
}
