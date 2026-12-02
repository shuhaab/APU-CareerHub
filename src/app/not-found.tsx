import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return <main className="grid min-h-screen place-items-center bg-background p-4"><div className="w-full max-w-lg border border-border bg-card p-8 sm:p-12"><BrandMark /><h1 className="mt-10 text-4xl text-foreground">This page is not available.</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">The opportunity may have closed, or the address may be incorrect.</p><Button asChild className="mt-7 h-11 px-5"><Link href="/jobs"><ArrowLeft className="size-4" /> Browse open jobs</Link></Button></div></main>;
}
