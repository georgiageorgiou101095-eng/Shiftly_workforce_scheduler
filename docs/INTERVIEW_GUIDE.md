# Shiftly interview guide

## The 60-second pitch

“Shiftly is a workforce scheduling tool for small hospitality teams. I chose it because the domain looks simple but has real engineering constraints: overlapping shifts, draft versus published state, time-off approvals, capacity metrics and an audit trail. The frontend is React and TypeScript, while a Cloudflare Worker API persists relational data in D1/SQLite. I separated domain rules from the route handler so they can be tested without the database.”

## Five-minute walkthrough

1. Start on **Schedule** and explain the weekly coverage summary.
2. Filter to one location to show derived client state.
3. Add a valid draft shift and explain that the public demo isolates changes in the browser so recruiter traffic cannot corrupt shared data.
4. Attempt an overlapping shift to demonstrate the same domain rule used by the protected API.
5. Publish drafts, then approve a time-off request and show the activity log.
6. Open the tests and explain why pure domain rules are tested separately from rendered output.

## Questions to expect

### Why D1/SQLite?

The data is relational, benefits from indexed queries, and must survive sessions. D1 keeps the deployment lightweight while preserving familiar SQL semantics. For much larger write volume, PostgreSQL would be a natural alternative.

### How do you prevent race conditions?

The demo performs conflict detection before insertion. A production system should additionally use a transaction or serialized write strategy and an optimistic version field so two managers cannot publish stale schedules.

### Why not put all validation in the form?

Client checks are bypassable. The API is the trust boundary and returns meaningful status codes. Shared pure functions keep core rules testable and reusable.

### What would you change for multiple companies?

Add `organization_id` to every tenant-owned table, derive the active organization from authenticated membership, enforce authorization in every query, and add composite indexes beginning with `organization_id`.

### How would you handle time zones?

Store instants in UTC, keep the workplace’s IANA timezone such as `Europe/Athens`, and convert only at display/input boundaries. Recurring local schedules need explicit daylight-saving tests.

## Honest limitations

- The public portfolio demo uses a fixed Georgia Georgiou admin persona; production authorization is listed as a next step.
- Public interactions reset on refresh, while protected server writes remain available behind a deployment secret.
- Runtime schema initialization makes the hosted demo self-starting, while migrations remain the deploy-time source of truth.
- Notifications are represented by publish state and audit events, not external email/SMS delivery.

Calling these out is a strength: it shows the difference between a focused portfolio scope and a production rollout.
