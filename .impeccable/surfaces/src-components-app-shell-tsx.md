---
version: 1
slug: "src-components-app-shell-tsx"
primary_target: "src/components/app-shell.tsx"
related_targets: ["src/app/page.tsx","src/components/job-card.tsx","src/components/auth-layout.tsx"]
---

Scope: every CareerHub surface (public home, jobs, auth, student/employer/admin portals). Visitor mode: operate for portals and auth; the public home keeps operate's shell with persuade-level clarity. Audience: students, department employers, administrators, equally, phone and desktop. Constraint: every route, role and flow unchanged; WCAG 2.2 AA.

## Direction contract

THESIS: The campus noticeboard: vacancies are coloured flyers pinned to a board, and applying is tearing off a tab. Refuses the category default of a white SaaS sidebar app with grey stat cards and blue badges.

OWN-WORLD: Felt-green top bar #1F2B26, pale concrete ground #ECEBE6, near-white panels #F7F6F2/#FFFFFF with 1px #B9B8B0 keylines and square corners, photocopy ink #111. Paper stocks canary #F6E04B, cyan #7FD3E6, salmon #F59E86 (plus lime #B9E07A) appear only on vacancy flyers and the active nav item. Status is a push-pin dot: action-needed red #D7362B, in progress amber, waiting grey, ended hollow. Archivo throughout, headings at 75% width, weight 800. Black square buttons, outline secondary.

STORY: A student sees where every application stands and the next step, then finds a flyer and tears off Apply. A department sees applicants by status and acts. An admin clears approval queues and audits. Nobody wonders what happens next.

FIRST VIEWPORT: 64px felt-green top bar (brand left, role pages centre, current page as a canary tab, help/sign-out/avatar right; a menu button on phones). Below: date line, a large condensed greeting and the role's primary black action at right; the role's work list (applications with pins, next step outlined in ink) beside a documents/profile panel; then flyers for open vacancies.

FORM: Noticeboard, candidate 7 of 7 on the ordered list, with the top bar adopted from the Departures Board at the owner's request. seed:3aed049c78a0db29. Signature move: the vacancy flyer ending in a dashed tear-off strip (Apply, days left, openings left); applied vacancies show the missing tab. Raised: fixed card slots (department, pay, hours, deadline); limits shown (openings left, documents n of 20); deadline bar length equals time left; destructive actions outlined and set apart.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
