# CareerHub

A campus job board for university students. Departments post part-time and on-campus vacancies, students apply with their documents and follow every step of their application, and administrators approve employers and vacancies before anything goes live.

Built for Asia Pacific University (APU), with student sign-up limited to `.edu` and `.edu.my` email addresses.

## What it does

| Role | Can |
|---|---|
| **Visitor** | Browse open vacancies, search them, read job details |
| **Student** | Register with a university email, build a profile, upload a CV and documents, apply, track status, message the employer about an application |
| **Employer** (department) | Register and wait for approval, post vacancies for review, edit drafts, close vacancies, review applicants, move them through the status steps |
| **Administrator** | Approve employers and vacancies, manage users and other admins, watch all applications, read the audit log; signs in with a second factor |

Application statuses: submitted → under review → shortlisted → interview → offered, with rejection possible at each step and withdrawal available to the student.

## Tech stack

- **Next.js 16** (App Router, Server Actions, Route Handlers) and **React 19**, written in **TypeScript**
- **Tailwind CSS v4** with shadcn/Base UI components and the Archivo typeface
- **Firebase**: Authentication, Cloud Firestore, Cloud Storage, accessed only from the server through the Admin SDK
- **Firebase Emulator Suite** for local runs and the browser test suite (Playwright)

## Run it locally

No Firebase account is needed. Everything runs against local emulators with throwaway data.

**You need:** Node 22 (the exact version is in `.nvmrc`), Java 21 or newer (for the emulators), and the Firebase CLI.

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create `.env.local` in the project root with these emulator-only values:

   ```dotenv
   APP_ORIGIN=http://127.0.0.1:3000
   NEXT_PUBLIC_SUPPORT_EMAIL=support@example.test
   FIREBASE_PROJECT_ID=demo-careerhub
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-careerhub
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=demo-careerhub.appspot.com
   NEXT_PUBLIC_FIREBASE_API_KEY=demo-key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=localhost
   NEXT_PUBLIC_FIREBASE_APP_ID=1:123:web:careerhub
   NEXT_PUBLIC_FIREBASE_EMULATOR=1
   NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:19099
   FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:19099
   FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:19199
   FIRESTORE_EMULATOR_HOST=127.0.0.1:18080
   ```

3. Start the emulators, seed sample data and the app in one command:

   ```bash
   npm run dev:local
   ```

4. Open **http://127.0.0.1:3000** (use `127.0.0.1`, not `localhost`).

### Test accounts

All use the password `CareerHub-Test!123`. They exist only in the local emulators.

| Role | Email |
|---|---|
| Student | `student@example.edu` |
| Employer | `employer@example.test` |
| Administrator | `admin@example.test` |

The administrator is asked for an SMS code; it is printed in the terminal running `npm run dev:local`. Three sample vacancies are also created. Data resets every time the emulators start; press `Ctrl+C` to stop everything.

## Scripts

| Command | Does |
|---|---|
| `npm run dev:local` | Emulators + sample data + dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (`scripts/*.test.mjs`) |
| `npm run test:emulators` | Full browser test suite against the emulators (needs `npx playwright install chromium` once) |

CI runs lint, unit tests, typecheck, build, a secret scan and the emulator suite on every pull request to `main` (`.github/workflows/checks.yml`).

## Project structure

```text
src/
├── app/            # routes: public pages, /student, /employer, /admin, API route handlers, server actions
├── components/     # app components; ui/ holds the base UI kit
├── lib/            # auth and session checks, Firestore data access, file validation, rate limits
└── types/          # shared TypeScript types
scripts/            # unit tests, emulator test suite, local seed script
docs/               # system documentation, design and testing reports, wireframes, diagrams
firestore.rules     # database rules (browser access denied; the server checks every request)
storage.rules       # file storage rules (same model)
```

## Security model

- Browsers never read Firestore or Storage directly. Every request goes through Next.js, which checks the signed-in user's role and their link to the record or file.
- Sessions use an HTTP-only cookie; administrator sessions are shorter and require a second factor.
- Uploads are checked for type, size and content (including PDF and DOCX structure) before they are stored privately.
- Sensitive actions are rate-limited and written to an audit log.
- Students and employers can download their data (JSON; never other people's details) and delete their account from the Account page, after re-entering their password (and typing DELETE to delete). Admins can do both for any student or employer from the Users page, also with an authenticator code; admin accounts are deactivated, not deleted. Every export and deletion is audit-logged.
- Deleting a student removes their sign-in, profile, documents and picture; their applications stay for the employer as "Deleted user" with name, contact details, cover letter and file link removed. Deleting an employer keeps their vacancies as "Deleted employer" (any not already closed or archived are closed) and withdraws submitted-to-offered applications with a note to the student. Deletion is immediate and final; if it stops partway, the Users page shows "Deletion incomplete" and Delete finishes it.

To report a security issue, please contact the maintainer privately rather than opening a public issue.

## Deploying

Deployment is not set up in this repository. Before hosting it for real users, read [docs/v2-release.md](docs/v2-release.md) for the checks, Firebase configuration and rollback steps. `.env.example` lists every setting a real Firebase project needs.

### Support address and email

- `NEXT_PUBLIC_SUPPORT_EMAIL` is the address the support pages and footer show and link to with `mailto:`. It is required at build time.
- Decision and application emails are sent through [Brevo](https://www.brevo.com). Create an account, verify a sender address, then set `BREVO_API_KEY` (a Brevo API key) and `EMAIL_FROM` (the verified sender).
- If `BREVO_API_KEY` or `EMAIL_FROM` is missing, emails are skipped and the action still succeeds. Keep real values in the host's secret store, never in the repository.

## Documentation

- [Product brief](PRODUCT.md) and [design system](DESIGN.md)
- [Complete system documentation](docs/APU_CAREERHUB_COMPLETE_SYSTEM_DOCUMENTATION.md)
- [Architecture, sequence diagrams and database design](docs/APU_CAREERHUB_ARCHITECTURE_SEQUENCE_DATABASE_DESIGN.md)
- [Verification and release runbook](docs/v2-release.md)
