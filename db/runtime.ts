import { env } from "cloudflare:workers";

type DbEnv = { DB?: D1Database };

export function getD1(): D1Database {
  const db = (env as DbEnv).DB;
  if (!db) throw new Error("The DB binding is unavailable");
  return db;
}

export async function ensureDatabase(db: D1Database) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS team_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      job_title TEXT NOT NULL,
      initials TEXT NOT NULL,
      color TEXT NOT NULL,
      weekly_target INTEGER NOT NULL DEFAULT 40
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS shifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id INTEGER NOT NULL,
      day_index INTEGER NOT NULL,
      starts_at TEXT NOT NULL,
      ends_at TEXT NOT NULL,
      location TEXT NOT NULL,
      position TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft'
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS time_off_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id INTEGER NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending'
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS audit_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      detail TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_shifts_member_day ON shifts(member_id, day_index)"),
    db.prepare("CREATE INDEX IF NOT EXISTS idx_requests_status ON time_off_requests(status)"),
  ]);

  const count = await db.prepare("SELECT COUNT(*) AS total FROM team_members").first<{ total: number }>();
  if (Number(count?.total ?? 0) > 0) return;

  await db.batch([
    db.prepare("INSERT INTO team_members (name, job_title, initials, color, weekly_target) VALUES (?, ?, ?, ?, ?)").bind("Maya Chen", "Floor lead", "MC", "#c8f169", 40),
    db.prepare("INSERT INTO team_members (name, job_title, initials, color, weekly_target) VALUES (?, ?, ?, ?, ?)").bind("Leo Martin", "Barista", "LM", "#8ed8ff", 32),
    db.prepare("INSERT INTO team_members (name, job_title, initials, color, weekly_target) VALUES (?, ?, ?, ?, ?)").bind("Nora Patel", "Kitchen", "NP", "#ffb68e", 40),
    db.prepare("INSERT INTO team_members (name, job_title, initials, color, weekly_target) VALUES (?, ?, ?, ?, ?)").bind("Theo Brooks", "Server", "TB", "#d7b8ff", 24),
    db.prepare("INSERT INTO team_members (name, job_title, initials, color, weekly_target) VALUES (?, ?, ?, ?, ?)").bind("Iris Morgan", "Server", "IM", "#ffd86e", 32),
    db.prepare("INSERT INTO shifts (member_id, day_index, starts_at, ends_at, location, position, status) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(1, 0, "09:00", "17:00", "Central", "Floor lead", "published"),
    db.prepare("INSERT INTO shifts (member_id, day_index, starts_at, ends_at, location, position, status) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(2, 0, "07:00", "15:00", "Central", "Barista", "published"),
    db.prepare("INSERT INTO shifts (member_id, day_index, starts_at, ends_at, location, position, status) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(3, 1, "10:00", "18:00", "Riverside", "Kitchen", "published"),
    db.prepare("INSERT INTO shifts (member_id, day_index, starts_at, ends_at, location, position, status) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(4, 2, "12:00", "20:00", "Central", "Server", "draft"),
    db.prepare("INSERT INTO shifts (member_id, day_index, starts_at, ends_at, location, position, status) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(5, 3, "08:00", "16:00", "Riverside", "Server", "published"),
    db.prepare("INSERT INTO shifts (member_id, day_index, starts_at, ends_at, location, position, status) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(1, 4, "09:00", "17:00", "Central", "Floor lead", "draft"),
    db.prepare("INSERT INTO shifts (member_id, day_index, starts_at, ends_at, location, position, status) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(2, 5, "08:00", "14:00", "Central", "Barista", "draft"),
    db.prepare("INSERT INTO shifts (member_id, day_index, starts_at, ends_at, location, position, status) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(3, 6, "11:00", "19:00", "Riverside", "Kitchen", "draft"),
    db.prepare("INSERT INTO time_off_requests (member_id, start_date, end_date, reason, status) VALUES (?, ?, ?, ?, ?)").bind(4, "Aug 14", "Aug 15", "Family event", "pending"),
    db.prepare("INSERT INTO time_off_requests (member_id, start_date, end_date, reason, status) VALUES (?, ?, ?, ?, ?)").bind(2, "Aug 19", "Aug 20", "Personal time", "pending"),
    db.prepare("INSERT INTO audit_events (action, detail, created_at) VALUES (?, ?, ?)").bind("Schedule published", "Maya published 5 shifts", "Today, 09:42"),
  ]);
}
