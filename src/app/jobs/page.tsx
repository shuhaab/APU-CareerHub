import type { Metadata } from "next";
import { JobsExplorer } from "@/components/jobs-explorer";
import { PublicHeader } from "@/components/public-header";
import { SiteFooter } from "@/components/site-footer";
import { getPublishedJobs } from "@/lib/data/firestore";

export const metadata: Metadata = { title: "Campus opportunities" };
export const dynamic = "force-dynamic";

export default async function JobsPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const jobs = await getPublishedJobs();
  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main>
        <section className="border-b border-border">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14 lg:px-10">
            <h1 className="text-balance text-5xl leading-[0.95] sm:text-7xl">Find your place on campus.</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">Explore verified part-time, temporary, and project-based opportunities from departments across APU.</p>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8 lg:px-10">
          <JobsExplorer jobs={jobs} initialQuery={typeof q === "string" ? q.slice(0, 100) : ""} />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
