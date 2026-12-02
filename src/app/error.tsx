"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <main className="grid min-h-screen place-items-center bg-background p-4"><div className="w-full max-w-lg border border-border bg-card p-8 sm:p-12"><BrandMark /><h1 className="mt-10 text-4xl text-foreground">This page could not load.</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Please try again. If the problem continues, contact support.</p><div className="mt-7 flex flex-wrap gap-3"><Button onClick={retry} className="h-11 px-5"><RotateCcw className="size-4" /> Try again</Button><Button variant="outline" asChild className="h-11 px-5"><Link href="/">Go to home page</Link></Button></div></div></main>;
}
