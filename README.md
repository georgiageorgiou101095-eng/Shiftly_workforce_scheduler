# Shiftly

**A production-minded workforce scheduler for small hospitality teams.** Shiftly turns availability, shift planning, time-off approvals and weekly coverage into one calm workspace.

The application includes a safe demo mode: interactive changes live only in the current browser session and reset on refresh. Server-side writes can be protected with a deployment secret so visitors cannot modify shared seed data.

This is a portfolio project built to demonstrate full-stack product engineering: a responsive React interface, typed server routes, relational persistence, domain validation, migrations and automated tests.

## Product highlights

- Weekly schedule with location filtering and draft/published states
- Shift creation with server-side validation and overlap detection
- Time-off approval workflow with persisted status changes
- Team capacity and weekly-hours analytics
- Audit log for important scheduling actions
- Responsive, keyboard-friendly interface with reduced-motion support
- Real D1/SQLite persistence—no browser storage pretending to be a backend

## Architecture

```mermaid
flowchart LR
  UI[React dashboard] --> API[Typed route handler]
  API --> Rules[Scheduling domain rules]
  API --> D1[(Cloudflare D1 / SQLite)]
  D1 --> Audit[Audit events]
  D1 --> Schedule[Shifts and requests]
```

The app keeps business rules in `lib/scheduling.ts`, request orchestration in `app/api/schedule/route.ts`, schema declarations in `db/schema.ts`, and runtime database initialization in `db/runtime.ts`. This separation keeps the important logic testable and prevents UI code from becoming the source of truth.

## Tech stack

- React 19 + TypeScript
- Next-compatible App Router via vinext
- Cloudflare Workers + D1 (SQLite)
- Drizzle schema and SQL migrations
- Node test runner
- Tailwind CSS pipeline with a custom design system

## Run locally from a GitHub ZIP (Windows)

Requirements: [Node.js 22+](https://nodejs.org/en/download) and VS Code. Git is not required when using **Download ZIP**.

1. On GitHub, select **Code → Download ZIP**.
2. Extract the ZIP to a normal folder. Do not work inside the compressed ZIP preview.
3. In VS Code, select **File → Open Folder** and open the extracted folder that contains `package.json`.
4. Select **Terminal → New Terminal** and run:

```powershell
node -v
npm.cmd install -g pnpm@11.16.0
pnpm.cmd install
pnpm.cmd run dev
```

Open the **Local URL** printed by the terminal, normally `http://localhost:3000`. Keep the terminal open while using the local app; press `Ctrl+C` to stop it.

If `node` is not recognized after installing Node.js, close every VS Code window and reopen VS Code. See [START_HERE.md](START_HERE.md) for the detailed Greek guide.

## Quality checks

```bash
pnpm.cmd run lint
pnpm.cmd test
```

The test suite covers schedule validation, overlap rules, fractional-hour calculations and server-rendered product output.

## API

`GET /api/schedule` returns the current team, shifts, time-off requests and activity log.

`POST /api/schedule` accepts one of four explicit actions:

- `create-shift`
- `publish`
- `approve`
- `decline`

Write operations use prepared statements. Creating a shift validates member/day/time fields and rejects conflicts with HTTP `409`.

## Design decisions

1. **Draft first.** New shifts are drafts so managers can review changes before notifying the team.
2. **The server owns correctness.** Client validation improves UX, but overlap detection and state transitions happen in the API.
3. **Auditable mutations.** Important actions add an audit event in the same batch as the write.
4. **Useful demo data.** The seeded hospitality team makes every workflow understandable within a minute.

## Next production steps

- Add organization-scoped authentication and role-based authorization
- Store working hours in UTC with an IANA timezone per workplace
- Add ETags or version columns for optimistic concurrency
- Add notification delivery through an asynchronous queue
- Expand integration and end-to-end coverage

See [docs/INTERVIEW_GUIDE.md](docs/INTERVIEW_GUIDE.md) for a short project walkthrough and likely interview questions.

## License

MIT
