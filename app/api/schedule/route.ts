import { ensureDatabase, getD1 } from "../../../db/runtime";
import { validateShiftInput } from "../../../lib/scheduling";
import { env } from "cloudflare:workers";

async function snapshot(db: D1Database) {
  const [members, shifts, requests, activity] = await db.batch([
    db.prepare("SELECT id, name, job_title AS jobTitle, initials, color, weekly_target AS weeklyTarget FROM team_members ORDER BY id"),
    db.prepare("SELECT id, member_id AS memberId, day_index AS dayIndex, starts_at AS startsAt, ends_at AS endsAt, location, position, status FROM shifts ORDER BY day_index, starts_at"),
    db.prepare("SELECT r.id, r.member_id AS memberId, r.start_date AS startDate, r.end_date AS endDate, r.reason, r.status, m.name, m.initials, m.color FROM time_off_requests r JOIN team_members m ON m.id = r.member_id ORDER BY r.id DESC"),
    db.prepare("SELECT id, action, detail, created_at AS createdAt FROM audit_events ORDER BY id DESC LIMIT 6"),
  ]);

  return {
    members: members.results,
    shifts: shifts.results,
    requests: requests.results,
    activity: activity.results,
  };
}

export async function GET() {
  try {
    const db = getD1();
    await ensureDatabase(db);
    return Response.json(await snapshot(db));
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to load schedule" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const writeKey = (env as { DEMO_WRITE_KEY?: string }).DEMO_WRITE_KEY;
    const providedKey = request.headers.get("x-shiftly-demo-key");
    if (!writeKey || providedKey !== writeKey) {
      return Response.json({ error: "Hosted demo writes are disabled. Interactions are isolated in the browser and reset on refresh." }, { status: 403 });
    }
    const db = getD1();
    await ensureDatabase(db);
    const body = await request.json() as { action?: string; requestId?: number; shift?: Record<string, unknown> };

    if (body.action === "publish") {
      const pending = await db.prepare("SELECT COUNT(*) AS total FROM shifts WHERE status = 'draft'").first<{ total: number }>();
      await db.batch([
        db.prepare("UPDATE shifts SET status = 'published' WHERE status = 'draft'"),
        db.prepare("INSERT INTO audit_events (action, detail, created_at) VALUES (?, ?, ?)").bind("Schedule published", `${Number(pending?.total ?? 0)} draft shifts sent to the team`, "Just now"),
      ]);
    } else if (body.action === "approve" || body.action === "decline") {
      const id = Number(body.requestId);
      if (!Number.isInteger(id) || id < 1) return Response.json({ error: "A valid requestId is required" }, { status: 400 });
      const status = body.action === "approve" ? "approved" : "declined";
      await db.batch([
        db.prepare("UPDATE time_off_requests SET status = ? WHERE id = ? AND status = 'pending'").bind(status, id),
        db.prepare("INSERT INTO audit_events (action, detail, created_at) VALUES (?, ?, ?)").bind("Time-off request updated", `Request #${id} was ${status}`, "Just now"),
      ]);
    } else if (body.action === "create-shift") {
      const shift = body.shift ?? {};
      const memberId = Number(shift.memberId);
      const dayIndex = Number(shift.dayIndex);
      const startsAt = String(shift.startsAt ?? "");
      const endsAt = String(shift.endsAt ?? "");
      const validationError = validateShiftInput({ memberId, dayIndex, startsAt, endsAt });
      if (validationError) return Response.json({ error: validationError }, { status: 400 });
      const conflict = await db.prepare("SELECT id FROM shifts WHERE member_id = ? AND day_index = ? AND starts_at < ? AND ends_at > ? LIMIT 1").bind(memberId, dayIndex, endsAt, startsAt).first();
      if (conflict) return Response.json({ error: "This shift overlaps an existing shift for the same team member" }, { status: 409 });
      await db.batch([
        db.prepare("INSERT INTO shifts (member_id, day_index, starts_at, ends_at, location, position, status) VALUES (?, ?, ?, ?, ?, ?, 'draft')").bind(memberId, dayIndex, startsAt, endsAt, String(shift.location ?? "Central"), String(shift.position ?? "Team member")),
        db.prepare("INSERT INTO audit_events (action, detail, created_at) VALUES (?, ?, ?)").bind("Shift created", `${startsAt}–${endsAt} added as draft`, "Just now"),
      ]);
    } else {
      return Response.json({ error: "Unknown action" }, { status: 400 });
    }

    return Response.json(await snapshot(db));
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to update schedule" }, { status: 500 });
  }
}
