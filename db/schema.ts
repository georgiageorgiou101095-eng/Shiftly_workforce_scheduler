import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const teamMembers = sqliteTable("team_members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  jobTitle: text("job_title").notNull(),
  initials: text("initials").notNull(),
  color: text("color").notNull(),
  weeklyTarget: integer("weekly_target").notNull().default(40),
});

export const shifts = sqliteTable("shifts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  memberId: integer("member_id").notNull(),
  dayIndex: integer("day_index").notNull(),
  startsAt: text("starts_at").notNull(),
  endsAt: text("ends_at").notNull(),
  location: text("location").notNull(),
  position: text("position").notNull(),
  status: text("status", { enum: ["draft", "published"] }).notNull().default("draft"),
}, (table) => [index("idx_shifts_member_day").on(table.memberId, table.dayIndex)]);

export const timeOffRequests = sqliteTable("time_off_requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  memberId: integer("member_id").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  reason: text("reason").notNull(),
  status: text("status", { enum: ["pending", "approved", "declined"] }).notNull().default("pending"),
}, (table) => [index("idx_requests_status").on(table.status)]);

export const auditEvents = sqliteTable("audit_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  action: text("action").notNull(),
  detail: text("detail").notNull(),
  createdAt: text("created_at").notNull(),
});
