import { cn } from "@/lib/utils";
import type { ApplicationStatus, JobStatus } from "@/types";

type Pin = "red" | "amber" | "grey" | "hollow";

const pinStyles: Record<Pin, string> = {
  red: "bg-pin-red",
  amber: "bg-pin-amber",
  grey: "bg-pin-grey",
  hollow: "border-2 border-muted-foreground",
};

const pins: Record<ApplicationStatus | JobStatus, Pin> = {
  submitted: "grey",
  under_review: "amber",
  shortlisted: "amber",
  interview: "red",
  offered: "red",
  rejected: "hollow",
  withdrawn: "hollow",
  draft: "grey",
  pending_approval: "amber",
  published: "amber",
  closed: "hollow",
  archived: "hollow",
};

const labels: Record<ApplicationStatus | JobStatus, string> = {
  submitted: "Submitted",
  under_review: "Under review",
  shortlisted: "Shortlisted",
  interview: "Interview",
  offered: "Offered",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
  draft: "Draft",
  pending_approval: "Pending approval",
  published: "Published",
  closed: "Closed",
  archived: "Archived",
};

export function StatusBadge({ status }: { status: ApplicationStatus | JobStatus }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
      <i aria-hidden="true" className={cn("size-3 shrink-0 rounded-full", pinStyles[pins[status]])} />
      {labels[status]}
    </span>
  );
}
