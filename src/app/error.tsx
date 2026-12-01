"use client";

import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <main className="grid min-h-screen place-items-center bg-background p-5"><div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-[0_20px_60px_rgba(35,52,92,0.08)] sm:p-12"><div className="flex justify-center"><BrandMark /></div><span className="mx-auto mt-10 grid size-16 place-items-center rounded-2xl bg-rose-50 text-primary"><TriangleAlert className="size-7" /></span><p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-primary">Something went wrong</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">This page could not load.</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Please try again. If the problem continues, contact support.</p><div className="mt-7 flex flex-wrap justify-center gap-2"><Button onClick={retry} className="bg-primary text-primary-foreground"><RotateCcw className="size-4" /> Try again</Button><Button variant="outline" asChild><Link href="/">Go to home page</Link></Button></div></div></main>;
}
