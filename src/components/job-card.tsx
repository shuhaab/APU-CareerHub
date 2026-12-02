import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import type { ApplicationStatus, PublicJob } from "@/types";

const stocks = ["bg-canary", "bg-cyan-stock", "bg-salmon", "bg-lime"];

function daysLeft(deadline: string) {
  // The deadline is a Kuala Lumpur date string; pin the zone so server and browser agree (this card also renders in a client component).
  const end = Date.parse(`${deadline} 23:59:59 GMT+0800`);
  return Number.isNaN(end) ? null : Math.max(0, Math.ceil((end - Date.now()) / 86_400_000));
}

// stockIndex (list position) keeps neighbouring flyers on different paper; the id hash is the fallback.
export function JobCard({ job, compact = false, stockIndex, appliedStatus }: { job: PublicJob; compact?: boolean; stockIndex?: number; appliedStatus?: ApplicationStatus }) {
  const stock = stocks[(stockIndex ?? [...job.id].reduce((sum, char) => sum + char.charCodeAt(0), 0)) % stocks.length];
  const days = daysLeft(job.deadline);
  return (
    <article className={`flex h-full min-w-0 max-w-full flex-col border border-foreground text-foreground ${stock}`}>
      <div className="min-w-0 flex-1 p-4">
        <p className="min-h-5 text-[13px] font-semibold [overflow-wrap:anywhere]">{job.department} · {job.employmentType}</p>
        <h3 className="mt-1 line-clamp-2 min-h-14 break-words text-[26px] leading-[1.1] [overflow-wrap:anywhere]"><Link href={`/jobs/${job.id}`} className="hover:underline">{job.title}</Link></h3>
        {!compact && <p className="mt-2 line-clamp-2 break-words text-sm leading-5 [overflow-wrap:anywhere]">{job.description}</p>}
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[13px]">
          <div className="min-w-0"><dt>Pay</dt><dd className="font-bold [overflow-wrap:anywhere]">{job.compensation}</dd></div>
          <div className="min-w-0"><dt>Hours</dt><dd className="font-bold [overflow-wrap:anywhere]">{job.hoursPerWeek}</dd></div>
          <div className="col-span-2 min-w-0"><dt className="sr-only">Location</dt><dd className="[overflow-wrap:anywhere]">{job.location}</dd></div>
        </dl>
        <p className="mt-3 text-xs font-semibold">Closes {job.deadline}</p>
        {days !== null && <div className="mt-1 h-1.5 bg-foreground/20" aria-hidden="true"><i className="block h-full bg-foreground" style={{ width: `${Math.min(days, 30) / 30 * 100}%` }} /></div>}
      </div>
      <div className="flex min-h-12 border-t-2 border-dashed border-foreground text-[13px] font-semibold">
        {appliedStatus
          ? <span className="flex flex-[1.2] items-center justify-center bg-background"><StatusBadge status={appliedStatus} /></span>
          : <Link href={`/jobs/${job.id}/apply`} className="flex flex-[1.2] items-center justify-center bg-foreground text-sm font-extrabold text-primary-foreground hover:bg-foreground/85">Apply<span className="sr-only">: {job.title}</span></Link>}
        {days !== null && <span className="flex flex-1 items-center justify-center border-l-2 border-dashed border-foreground">{days} {days === 1 ? "day" : "days"} left</span>}
        {job.openings > 0 && <span className="flex flex-1 items-center justify-center border-l-2 border-dashed border-foreground">{job.openings} {job.openings === 1 ? "opening" : "openings"}</span>}
      </div>
    </article>
  );
}
