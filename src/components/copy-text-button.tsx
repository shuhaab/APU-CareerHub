"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CopyTextButton({ text }: { text: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Support address copied");
    } catch {
      toast.error("Couldn't copy. Select the address above instead.");
    }
  }

  return (
    <Button type="button" variant="outline" className="h-10 px-4" onClick={copy}>
      <Copy className="size-4" aria-hidden="true" /> Copy address
    </Button>
  );
}
