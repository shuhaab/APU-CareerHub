import Link from "next/link";
import { ArrowRight, CheckCircle2, Search } from "lucide-react";
import { JobCard } from "@/components/job-card";
import { PublicHeader } from "@/components/public-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getPublishedJobs } from "@/lib/data/firestore";
import { getSessionUser } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

const steps = [
  { pin: "bg-pin-grey", title: "Explore campus roles", description: "Search verified opportunities from APU departments and approved campus employers." },
  { pin: "bg-pin-amber", title: "Apply with confidence", description: "Submit your application and supporting documents through one secure process." },
  { pin: "bg-pin-red", title: "Follow every update", description: "Track reviews, shortlisting, interviews, and final decisions from your dashboard." },
];

export default async function Home() {
  const [jobs, user] = await Promise.all([getPublishedJobs(6), getSessionUser()]);
  const dashboardHref = user ? `/${user.role}` : null;
  const featuredJobs = [...jobs.filter((job) => job.featured), ...jobs.filter((job) => !job.featured)].slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader sessionUser={user} />

      <main>
        <section className="border-b border-border">
          <div className="mx-auto w-full min-w-0 max-w-7xl px-4 pb-8 pt-8 sm:px-8 sm:pt-10 lg:px-10">
            <div className="grid min-w-0 gap-8">
              <div className="min-w-0">
                <h1 className="max-w-3xl text-balance text-5xl leading-[0.95] sm:text-7xl lg:text-[4.5rem]">The campus job board for APU students.</h1>
                <p className="mt-5 max-w-xl text-lg leading-7 text-muted-foreground">Part-time, temporary and project-based roles posted by APU departments and approved campus employers. Register with your .edu or .edu.my email to apply.</p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Button asChild className="h-11 px-6 text-base"><Link href="/jobs">Browse jobs <ArrowRight className="size-4" /></Link></Button>
                  {dashboardHref
                    ? <Button asChild variant="outline" className="h-11 px-6 text-base"><Link href={dashboardHref}>Go to dashboard</Link></Button>
                    : null}
                </div>
              </div>
            </div>

            <div className="mt-10 border border-border bg-track/40 p-4 sm:p-6">
              <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
                <h2 className="text-3xl sm:text-4xl">Open on the board now · {jobs.length}</h2>
                <form action="/jobs" className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-end sm:gap-2">
                  <label htmlFor="home-job-search" className="text-sm font-bold sm:sr-only">Search job title or department</label>
                  <div className="relative min-w-0 sm:w-72">
                    <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <Input id="home-job-search" name="q" placeholder="Job title, department, or skill" className="h-11 bg-white pl-10" />
                  </div>
                  <Button type="submit" className="h-11 px-5">Search <ArrowRight className="size-4" /></Button>
                  <Button variant="outline" asChild className="h-11 w-fit"><Link href="/jobs">View all jobs</Link></Button>
                </form>
              </div>
              <div className="mt-5 grid min-w-0 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {featuredJobs.map((job, index) => (
                  <div key={job.id} className="relative min-w-0 pt-2">
                    <span className="absolute left-1/2 top-0 z-10 size-4 -translate-x-1/2 rounded-full border-2 border-foreground bg-card" aria-hidden="true" />
                    <JobCard job={job} stockIndex={index} />
                  </div>
                ))}
                {featuredJobs.length === 0 && <p className="col-span-full border border-dashed border-input bg-card px-6 py-12 text-center text-sm text-muted-foreground">No published opportunities are available yet.</p>}
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
            <h2 className="max-w-2xl text-balance text-3xl sm:text-5xl">From discovery to decision, all in one place.</h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">A clear process gives every student confidence about what happens next.</p>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step.title} className="border border-border bg-card p-6">
                  <span className="flex items-center gap-3 text-lg font-extrabold" aria-hidden="true"><i className={`size-3 rounded-full ${step.pin}`} />{index + 1}</span>
                  <h3 className="mt-4 text-2xl">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="for-employers" className="dark-surface bg-felt py-16 text-sidebar-foreground sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
            <h2 className="max-w-2xl text-balance text-3xl sm:text-5xl">Find capable students without losing time to scattered forms.</h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-sidebar-foreground/85">Create structured vacancies, review complete applications, and move candidates through a transparent process.</p>
            <ul className="mt-8 grid max-w-2xl gap-4 sm:grid-cols-2">
              {["One applicant pipeline", "Secure document review", "Consistent status updates", "Department-level ownership"].map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm font-semibold"><CheckCircle2 className="size-5 shrink-0 text-canary" aria-hidden="true" />{item}</li>
              ))}
            </ul>
            <Button asChild className="mt-9 h-11 border-canary bg-canary px-6 text-foreground hover:border-white hover:bg-white"><Link href={dashboardHref ?? "/register"}>{dashboardHref ? "Go to dashboard" : "Request employer access"} <ArrowRight className="size-4" /></Link></Button>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-8">
            <div className="border border-border bg-card px-6 py-12 text-center sm:px-12 sm:py-16">
              <h2 className="mx-auto max-w-2xl text-balance text-3xl sm:text-5xl">Build experience before you leave campus.</h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-muted-foreground">Create your profile once, then use it to discover and manage verified opportunities across APU.</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button asChild className="h-11 px-6"><Link href={dashboardHref ?? "/register"}>{dashboardHref ? "Go to dashboard" : "Create student account"} <ArrowRight className="size-4" /></Link></Button>
                <Button asChild variant="outline" className="h-11 px-6"><Link href="/jobs">Browse open roles</Link></Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter sessionUser={user} />
    </div>
  );
}
