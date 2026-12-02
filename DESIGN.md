---
name: CareerHub
description: On-campus employment portal for students, departments and administrators, built as a campus noticeboard.
colors:
  photocopy-ink: "#111111"
  felt-green: "#1F2B26"
  canary-stock: "#F6E04B"
  cyan-stock: "#7FD3E6"
  salmon-stock: "#F59E86"
  lime-stock: "#B9E07A"
  pin-red: "#D7362B"
  pin-amber: "#E8A317"
  pin-grey: "#77766E"
  tear-red: "#B52A20"
  concrete-ground: "#ECEBE6"
  panel-paper: "#F7F6F2"
  sheet-white: "#FFFFFF"
  wash: "#E4E3DC"
  keyline: "#B9B8B0"
  field-edge: "#6E6D65"
  track: "#CFCDC4"
  graphite: "#4A4A45"
  chalk: "#F4F3EE"
  felt-keyline: "#4A5A52"
typography:
  display:
    fontFamily: "Archivo Variable, Avenir Next, Segoe UI, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 75"
  headline:
    fontFamily: "Archivo Variable, Avenir Next, Segoe UI, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 75"
  flyer-title:
    fontFamily: "Archivo Variable, Avenir Next, Segoe UI, sans-serif"
    fontSize: "26px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 75"
  title:
    fontFamily: "Archivo Variable, Avenir Next, Segoe UI, sans-serif"
    fontSize: "22px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 75"
  body:
    fontFamily: "Archivo Variable, Avenir Next, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  meta:
    fontFamily: "Archivo Variable, Avenir Next, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Archivo Variable, Avenir Next, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
rounded:
  none: "0px"
  pin: "9999px"
spacing:
  hairline: "4px"
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "32px"
  top-bar: "64px"
components:
  button-primary:
    backgroundColor: "{colors.photocopy-ink}"
    textColor: "{colors.sheet-white}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 10px"
    height: "32px"
  button-primary-hover:
    backgroundColor: "rgba(17, 17, 17, 0.85)"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.photocopy-ink}"
    rounded: "{rounded.none}"
    padding: "0 10px"
    height: "32px"
  button-outline-hover:
    backgroundColor: "{colors.wash}"
  button-destructive:
    backgroundColor: "transparent"
    textColor: "{colors.tear-red}"
    rounded: "{rounded.none}"
    height: "32px"
  button-destructive-hover:
    backgroundColor: "{colors.tear-red}"
    textColor: "{colors.sheet-white}"
  button-on-felt:
    backgroundColor: "{colors.canary-stock}"
    textColor: "{colors.photocopy-ink}"
    rounded: "{rounded.none}"
    height: "44px"
  button-on-felt-hover:
    backgroundColor: "{colors.sheet-white}"
  input:
    backgroundColor: "{colors.sheet-white}"
    textColor: "{colors.photocopy-ink}"
    rounded: "{rounded.none}"
    padding: "4px 10px"
    height: "44px"
  panel:
    backgroundColor: "{colors.panel-paper}"
    textColor: "{colors.photocopy-ink}"
    rounded: "{rounded.none}"
    padding: "16px"
  top-bar:
    backgroundColor: "{colors.felt-green}"
    textColor: "{colors.chalk}"
    height: "64px"
  nav-tab-active:
    backgroundColor: "{colors.canary-stock}"
    textColor: "{colors.photocopy-ink}"
    padding: "8px 12px"
  flyer:
    backgroundColor: "{colors.canary-stock}"
    textColor: "{colors.photocopy-ink}"
    rounded: "{rounded.none}"
    padding: "16px"
  flyer-tab-apply:
    backgroundColor: "{colors.photocopy-ink}"
    textColor: "{colors.sheet-white}"
    height: "48px"
  flyer-tab-torn:
    backgroundColor: "{colors.concrete-ground}"
    textColor: "{colors.photocopy-ink}"
    height: "48px"
---

# Design System: CareerHub

## Overview

**Creative North Star: "The Campus Noticeboard"**

CareerHub is a corridor noticeboard rendered as software. The ground is pale concrete, the working surfaces are near-white panels held by 1px keylines, and the only loud colour belongs to paper: vacancies are coloured flyers pinned to the board, and applying means tearing off a tab from a dashed strip at the flyer's foot. Above it all runs a felt-green bar, the board's frame, carrying the brand, the role's pages, and the current page as a canary tab.

Everything is square, flat and photocopied: ink-black buttons, outlined secondaries, condensed Archivo headings at 75% width and weight 800, plain Archivo body text. Depth is never simulated; hierarchy comes from ink weight (1px keyline versus 2px ink border), from paper colour, and from the felt frame. Status is a push-pin dot with a word beside it, never a coloured pill. The system refuses the category default of a white SaaS sidebar app with grey stat cards and blue badges.

Density is operational. Lists are tight (8px between rows), sections breathe (32px), and every role, student, department or administrator, gets the same frame and the same vocabulary on a phone as on a desk.

**Key Characteristics:**
- Felt-green top bar, concrete ground, near-white panels with 1px keylines.
- Square corners everywhere; round only for pins, avatars and step markers.
- Paper stocks (canary, cyan, salmon, lime) live on flyers; canary alone also marks "you are here" and "needs you".
- Push-pin status vocabulary: red, amber, grey, hollow, ink.
- No shadows. Emphasis is a 2px ink outline.
- Archivo throughout; headings condensed to 75% width at weight 800.

## Colors

A photocopy palette: near-black ink on concrete and paper, one felt-green frame, and four bright paper stocks that are rationed to flyers.

### Primary
- **Photocopy Ink** (#111111): all body and heading text on light surfaces, the primary button fill, the Apply tear-off tab, 2px emphasis borders, the focus ring on light surfaces, deadline-bar fill and progress fill. White on ink is 18.88:1.

### Secondary
- **Felt Green** (#1F2B26): the board frame. Top bar, mobile navigation sheet, footer, the employer band on the public home, and the auth aside. Text on felt is Chalk.

### Tertiary (paper stocks)
- **Canary Stock** (#F6E04B): flyer paper; the active navigation tab; the primary action on felt surfaces; attention flags (notification count, "need attention" chip, required-action banner); text selection; the focus ring on felt.
- **Cyan Stock** (#7FD3E6), **Salmon Stock** (#F59E86), **Lime Stock** (#B9E07A): flyer paper only. Neighbouring flyers take successive stocks so no two adjacent flyers share paper.

### Status
- **Pin Red** (#D7362B): action needed (interview, offered, items awaiting an administrator).
- **Pin Amber** (#E8A317): in progress (under review, shortlisted, pending approval, published).
- **Pin Grey** (#77766E): waiting (submitted, draft).
- **Hollow** (2px Graphite ring, no fill): ended (rejected, withdrawn, closed, archived).
- **Ink pin** (Photocopy Ink fill): active or complete, where a record is live rather than in a workflow (an active account).
- **Tear Red** (#B52A20): destructive actions and action-needed text. It is the readable red: 5.85:1 on panel, 5.30:1 on concrete. Pin Red is for dots, not words (4.36:1 on panel fails small text).

### Neutral
- **Concrete Ground** (#ECEBE6): page background; the torn-tab slot on an applied flyer.
- **Panel Paper** (#F7F6F2): cards, panels, metric tiles, step cards.
- **Sheet White** (#FFFFFF): inputs, popovers, the auth form sheet, and the next-step application row.
- **Wash** (#E4E3DC): hover fill for outline and ghost controls, muted surfaces.
- **Keyline** (#B9B8B0): the 1px border on every panel, table row and divider. Decorative (1.67:1 on ground); never the only boundary of a control.
- **Field Edge** (#6E6D65): input borders, 5.2:1 on white, so fields meet the 3:1 non-text floor.
- **Track** (#CFCDC4): empty part of progress bars.
- **Graphite** (#4A4A45): secondary text; 7.47:1 on ground, 8.24:1 on panel.
- **Chalk** (#F4F3EE): text on felt, 13.2:1. Dimmed nav text is Chalk at 85% (9.94:1); meta lines at 75% (8.08:1).
- **Felt Keyline** (#4A5A52): dividers inside felt surfaces.

### Verified contrast pairs
Ink on ground 15.82, on panel 17.46, on canary 14.10, on cyan 11.12, on salmon 9.10, on lime 12.59, on track 11.85; canary on felt 10.95; Graphite on wash 6.93. Non-text: Pin Red on ground 3.95, Pin Grey on ground 3.82; Pin Amber on ground is 1.82 and on panel 2.01, which is why the pin never stands alone.

### Named Rules
**The Paper Ration Rule.** Cyan, salmon and lime appear only as flyer paper. Canary may also mark the current place (active nav tab), what needs the user (attention flags), and the single primary action on a felt surface. Nothing else gets a stock colour.

**The Pin Never Speaks Alone Rule.** A status pin is always followed by its word (Submitted, Under review, Interview). Colour carries the category; the label carries the meaning. Amber in particular is too light to stand on its own.

**The Readable Red Rule.** Words in red use Tear Red (#B52A20); Pin Red (#D7362B) is reserved for dots.

## Typography

**Display Font:** Archivo Variable at 75% width (fallback Avenir Next, Segoe UI, sans-serif)
**Body Font:** Archivo Variable at normal width (same fallbacks)
**Label/Mono Font:** none distinct; mono (SFMono-Regular, Consolas) is available but not a design voice.

**Character:** One family doing two jobs. Condensed heavy headings read like a hand-set poster headline pinned to the board; the same face at normal width and weight 400 keeps forms and tables calm.

### Hierarchy
- **Display** (800, 48px on phones to 72px from 640px up, line-height 0.95, 75% width): the public home and jobs page hero only. Vacancy detail titles use 36px to 60px at 0.98.
- **Headline** (800, 30px on phones, 36px from 640px; 75% width): dashboard page titles (the greeting), and section headlines on public pages (30px to 48px).
- **Flyer title** (800, 26px, line-height 1.1, two-line clamp): vacancy name on a flyer.
- **Title** (800, 22px): section headings inside portals ("Your applications"); panel headings drop to 18px.
- **Body** (400, 14px, line-height 1.5 to 1.7): default UI text; long descriptions at 16 to 18px with 65 to 75 character measure.
- **Meta** (400 or 600, 13px): department line, pay and hours on flyers, next-step and applied-on lines.
- **Label** (600, 12px): status labels, captions, field hints. Labels are sentence case; no uppercase tracking.

### Named Rules
**The Condensed Headline Rule.** Every h1 to h6, the brand mark and big metric numbers are Archivo at 75% width, weight 800, tracking -0.01em. Body text is never condensed.

**The Sentence Case Rule.** No uppercase kickers or tracked eyebrows. The line above a page title is a plain date-and-context line in Graphite at 14px.

## Layout

A 4px base grid (Tailwind's spacing scale). Pages sit on the concrete ground under a sticky 64px felt bar. Portal content is centred in a 1408px container with 16px gutters on phones and 32px from 640px; public pages use a 1280px container (40px gutters from 1024px).

Rhythm: 8px between list rows, 16px inside panels and flyers (20px in metric tiles, 24px in step cards and the auth sheet up to 32px), 24px between grid items, 32px between dashboard sections, 64 to 80px between public-page bands.

The dashboard first viewport: date line, condensed greeting, and the role's primary black action aligned right; below it the work list beside a 320px documents/profile panel (stacks under 1280px); then a row of flyers (1, 2, then 3 columns at 768px and 1280px).

Breakpoints: 640px (gutters and headline step up), 768px (touch-size floor relaxes from 44px to the compact control size; flyers go two-up), 1024px (top-bar navigation appears, menu button hides; auth gets its felt aside), 1280px (help label and user name show in the bar; side panel docks).

**The Touch Floor Rule.** Below 768px every button, input and nav link is at least 44px tall and wide. Above it, controls may be compact (32px buttons) but keep 24px minimum targets.

## Elevation & Depth

Flat. There are no shadows anywhere in the system. Depth comes from three things only: the felt-green frame against the concrete ground, a panel's 1px keyline, and, for the one item that needs attention, a 2px ink outline on a white sheet. Overlays (menus, dialogs, the mobile sheet) separate by surface colour and keyline, not by blur or shadow.

### Named Rules
**The Ink Outline Rule.** Emphasis is a 2px Photocopy Ink border, never a shadow or a glow. Use it once per list: the next-step application row, the first item in an approval queue, the required-action banner.

## Shapes

Square corners throughout (radius 0px): buttons, inputs, panels, flyers, menus, sheets, badges. The only round forms are physical objects on the board: status pins (12px dots), the board pin above featured flyers (16px hollow ring), avatars, timeline step markers and the notification count. Borders are 1px Keyline for structure, 2px ink for emphasis and for button outlines, and 2px dashed ink for the tear-off strip.

**The Square Board Rule.** If it is a surface or a control, its corners are square. If it is round, it is a pin or a person.

## Components

### Buttons
Square, ink-heavy, decisive.
- **Shape:** square (0px), 2px border always present so all variants align.
- **Primary:** Photocopy Ink fill, white bold 14px text, 32px tall with 10px side padding on desktop; hero and form CTAs grow to 44px with 24px padding.
- **Hover / Focus / Active:** fill lightens to 85% ink; focus is a 3px ink outline at 2px offset (canary on felt surfaces); active presses down 1px.
- **Outline (secondary):** transparent with a 2px ink border and ink text; hover fills with Wash.
- **Ghost:** no border; Wash on hover. Used for "View all" links and bar icons.
- **On felt:** canary fill and border with ink text; hover turns white. This is the one primary per felt surface (Create account, Dashboard, Request employer access).
- **Destructive:** see the destructive-action rule below.

### Status pin
- **Style:** a 12px dot (red, amber, grey fills; hollow is a 2px Graphite ring; ink is solid ink), 8px gap, then a 12px semibold ink label. No pill, no background.
- **Mapping:** interview and offered are red; under review, shortlisted, pending approval and published are amber; submitted and draft are grey; rejected, withdrawn, closed and archived are hollow.

### Cards / Panels
- **Corner Style:** square.
- **Background:** Panel Paper; Sheet White for the single next-step row.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 1px Keyline; 2px ink when it is the thing to act on.
- **Internal Padding:** 16px (panels, list rows), 20px (metric tiles), 24px (step cards).

### Vacancy flyer (signature)
The vacancy as a pinned flyer.
- **Paper:** one of four stocks, cycled by list position; 1px ink border; ink text on every stock.
- **Fixed slots, in order:** department and job type (13px semibold), title (26px condensed, two lines reserved), optional two-line description, a Pay / Hours pair in bold with location below, "Closes" date, then a 6px deadline bar whose ink length equals days left out of 30 on a 20%-ink track.
- **Tear-off strip:** a 48px row under a 2px dashed ink rule, split by 2px dashed verticals into tabs: Apply (ink fill, white extra-bold text, 1.2 share), days left, openings left.
- **Applied state (torn tab):** the Apply tab is gone. Its slot shows the concrete ground with the application's status pin in it, so the flyer reads as one whose tab has been taken.
- **Board pin:** on the public home board, a 16px hollow ink ring sits centred on the flyer's top edge.

### Inputs / Fields
- **Style:** Sheet White fill, 1px Field Edge border, square, 44px tall on phones (32px compact on desktop, 44px in forms), 10px side padding; leading icons sit 14px in.
- **Focus:** border turns ink and the 3px ink focus outline shows.
- **Error / Disabled:** error border is Tear Red; disabled fills with Wash at 50% opacity.

### Navigation
- **Top bar:** 64px felt-green, sticky. Brand mark (condensed 24px, 800) at left; the role's pages as text links in Chalk at 85%, hover adds a 10% white wash; the current page is a canary tab with bold ink text. Right side: help and support, notifications (canary count badge), the account menu with avatar.
- **Mobile sheet:** below 1024px a menu button opens a 300px felt sheet from the right: brand, role label, stacked links with 18px icons and 12px vertical padding (current page still a canary tab), then help and sign out under a Felt Keyline divider.
- **Public header:** same felt bar with Find jobs, How it works, For employers, Support; ghost Sign in and canary Create account.

### Destructive actions
- **Style:** transparent fill, 2px Tear Red border and Tear Red text; fills red with white text only on hover. Icon-only deletes keep the red outline and carry an accessible name.
- **Placement:** set apart from neighbouring actions by at least 8px (12px in approval rows), or in menus by a bordered red item after a gap.

**The Torn Tab Rule.** Applying is tearing a tab: an applied vacancy keeps its flyer and loses the Apply tab, replaced by the application's pin. Never show a disabled Apply button.

**The Set-Apart Destructive Rule.** Destructive actions are outlined, never filled at rest, and never sit flush against a safe action.

## Do's and Don'ts

### Do:
- **Do** frame every surface with the 64px felt-green bar (#1F2B26) and set content on concrete (#ECEBE6) with Panel Paper (#F7F6F2) panels and 1px Keyline (#B9B8B0) borders.
- **Do** set headings in Archivo at 75% width, weight 800, tracking -0.01em, and body text in Archivo at normal width.
- **Do** show status as a push-pin dot followed by its word, using the red / amber / grey / hollow / ink mapping.
- **Do** give every vacancy the flyer: stock paper, fixed slots, deadline bar, dashed tear-off strip with Apply, days left and openings left.
- **Do** mark the one item that needs the user with a 2px ink outline on white, and the current page with a canary tab.
- **Do** show limits as numbers (documents n of 20, openings left, days left).
- **Do** keep destructive actions outlined in Tear Red (#B52A20) and set apart.

### Don't:
- **Don't** build a white SaaS sidebar app with grey stat cards and blue badges.
- **Don't** round corners on surfaces or controls; radius is for pins and people only.
- **Don't** add shadows, glows or blur for depth.
- **Don't** use cyan, salmon or lime outside flyers, or canary outside flyers, the current tab, attention flags and the felt-surface primary action.
- **Don't** put status in coloured pills, or let a pin stand without its label.
- **Don't** set red words in Pin Red (#D7362B); use Tear Red.
- **Don't** add uppercase kickers or tracked eyebrows above headings.
- **Don't** fill a destructive button at rest or place it flush beside a safe action.
