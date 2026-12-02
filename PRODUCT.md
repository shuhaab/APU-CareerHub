# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three roles, weighted equally, on phones and desktops alike:

- **Students** find on-campus jobs, apply with private documents, and follow each application's status and conversation.
- **Employers** are university departments and units (for example a library or a faculty office). They publish vacancies, which an administrator approves, and they review applicants.
- **Administrators** (student services staff) approve employer accounts and vacancies, oversee applications, and read the audit log. They sign in with MFA.

## Product Purpose

One trusted place for a university's on-campus employment: students see open roles and where each application stands, departments hire without email chains, and administrators keep the process fair and auditable. Success is a student going from finding a role to a decision without leaving the portal, and an administrator able to account for every approval.

## Positioning

A closed, campus-scoped job market: only verified students (education email domains) and approved departments take part, every vacancy is reviewed before it is published, and the application, its documents, its status history and its conversation stay in one record.

## Operating Context

- Students browse between classes on phones and apply from laptops; they upload CVs and supporting documents (PDF or DOCX, up to 5 MB, at most 20 kept).
- Departments review applicants at desks, move applications through statuses, and message the applicant on the application.
- Administrators work through approval queues and the audit log.
- Public visitors can browse published vacancies without signing in.

## Capabilities and Constraints

- Every existing route, role and workflow is kept in a redesign; any proposal to change a feature or flow is put to the owner first.
- Stack: Next.js 16 App Router, Tailwind CSS, shadcn/ui-style components, Firebase Auth, Firestore and Storage.
- Today the product serves one university (APU). The owner intends to offer it to other universities, so the identity must not depend on one institution. Multi-university support is not built yet.
- Undecided: the product's new name (CareerHub is the working name).

## Brand Commitments

- The owner is free to reinvent the identity. No university's logo or colours are binding.
- The partner university's name appears as the institution the portal serves, not as the product's brand.

## Evidence on Hand

- No testimonials, usage figures, partner universities or press exist. Do not invent any.
- Demonstration content (vacancies, departments, applicants) may be authored for samples, labelled as sample data.

## Product Principles

1. Status is never a mystery: every application shows where it stands and what happens next.
2. Trust is visible: approvals, verification and privacy are shown where they matter, not claimed.
3. Every role is a first-class user; no portal is an afterthought.
4. Institution-neutral: any university can recognise the portal as its own.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast, keyboard operation, visible focus and screen-reader labelling across all three portals.
