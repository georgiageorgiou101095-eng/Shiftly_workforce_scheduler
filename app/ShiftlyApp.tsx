"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { shiftHours, shiftsOverlap, validateShiftInput } from "../lib/scheduling";

type Member = { id: number; name: string; jobTitle: string; initials: string; color: string; weeklyTarget: number };
type Shift = { id: number; memberId: number; dayIndex: number; startsAt: string; endsAt: string; location: string; position: string; status: "draft" | "published" };
type RequestItem = { id: number; memberId: number; name: string; initials: string; color: string; startDate: string; endDate: string; reason: string; status: "pending" | "approved" | "declined" };
type Activity = { id: number; action: string; detail: string; createdAt: string };
type ScheduleData = { members: Member[]; shifts: Shift[]; requests: RequestItem[]; activity: Activity[] };

const days = [
  { short: "MON", date: "10" }, { short: "TUE", date: "11" }, { short: "WED", date: "12" },
  { short: "THU", date: "13" }, { short: "FRI", date: "14" }, { short: "SAT", date: "15" }, { short: "SUN", date: "16" },
];

const fallback: ScheduleData = {
  members: [
    { id: 1, name: "Maya Chen", jobTitle: "Floor lead", initials: "MC", color: "#c8f169", weeklyTarget: 40 },
    { id: 2, name: "Leo Martin", jobTitle: "Barista", initials: "LM", color: "#8ed8ff", weeklyTarget: 32 },
    { id: 3, name: "Nora Patel", jobTitle: "Kitchen", initials: "NP", color: "#ffb68e", weeklyTarget: 40 },
    { id: 4, name: "Theo Brooks", jobTitle: "Server", initials: "TB", color: "#d7b8ff", weeklyTarget: 24 },
    { id: 5, name: "Iris Morgan", jobTitle: "Server", initials: "IM", color: "#ffd86e", weeklyTarget: 32 },
  ],
  shifts: [
    { id: 1, memberId: 1, dayIndex: 0, startsAt: "09:00", endsAt: "17:00", location: "Central", position: "Floor lead", status: "published" },
    { id: 2, memberId: 2, dayIndex: 0, startsAt: "07:00", endsAt: "15:00", location: "Central", position: "Barista", status: "published" },
    { id: 3, memberId: 3, dayIndex: 1, startsAt: "10:00", endsAt: "18:00", location: "Riverside", position: "Kitchen", status: "published" },
    { id: 4, memberId: 4, dayIndex: 2, startsAt: "12:00", endsAt: "20:00", location: "Central", position: "Server", status: "draft" },
    { id: 5, memberId: 5, dayIndex: 3, startsAt: "08:00", endsAt: "16:00", location: "Riverside", position: "Server", status: "published" },
    { id: 6, memberId: 1, dayIndex: 4, startsAt: "09:00", endsAt: "17:00", location: "Central", position: "Floor lead", status: "draft" },
    { id: 7, memberId: 2, dayIndex: 5, startsAt: "08:00", endsAt: "14:00", location: "Central", position: "Barista", status: "draft" },
    { id: 8, memberId: 3, dayIndex: 6, startsAt: "11:00", endsAt: "19:00", location: "Riverside", position: "Kitchen", status: "draft" },
  ],
  requests: [
    { id: 1, memberId: 4, name: "Theo Brooks", initials: "TB", color: "#d7b8ff", startDate: "Aug 14", endDate: "Aug 15", reason: "Family event", status: "pending" },
    { id: 2, memberId: 2, name: "Leo Martin", initials: "LM", color: "#8ed8ff", startDate: "Aug 19", endDate: "Aug 20", reason: "Personal time", status: "pending" },
  ],
  activity: [{ id: 1, action: "Schedule published", detail: "Maya published 5 shifts", createdAt: "Today, 09:42" }],
};

export function ShiftlyApp() {
  const [data, setData] = useState<ScheduleData>(fallback);
  const [activeNav, setActiveNav] = useState("Schedule");
  const [location, setLocation] = useState("All locations");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const [form, setForm] = useState({ memberId: "1", dayIndex: "0", startsAt: "09:00", endsAt: "17:00", location: "Central", position: "Floor lead" });

  useEffect(() => {
    fetch("/api/schedule").then((res) => res.ok ? res.json() : Promise.reject()).then(setData).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!toast) return; const timeout = setTimeout(() => setToast(""), 3200); return () => clearTimeout(timeout);
  }, [toast]);

  const visibleShifts = useMemo(() => location === "All locations" ? data.shifts : data.shifts.filter((shift) => shift.location === location), [data.shifts, location]);
  const draftCount = data.shifts.filter((shift) => shift.status === "draft").length;
  const pendingRequests = data.requests.filter((request) => request.status === "pending");
  const totalHours = data.shifts.reduce((sum, shift) => sum + shiftHours(shift.startsAt, shift.endsAt), 0);

  async function mutate(payload: Record<string, unknown>, successMessage: string) {
    setLoading(true);
    try {
      await Promise.resolve();
      const action = String(payload.action ?? "");
      if (action === "publish") {
        const count = data.shifts.filter((shift) => shift.status === "draft").length;
        setData({ ...data, shifts: data.shifts.map((shift) => ({ ...shift, status: "published" })), activity: [{ id: Date.now(), action: "Schedule published", detail: `${count} draft shifts sent to the team`, createdAt: "Just now" }, ...data.activity] });
      } else if (action === "approve" || action === "decline") {
        const requestId = Number(payload.requestId);
        const status = action === "approve" ? "approved" : "declined";
        setData({ ...data, requests: data.requests.map((request) => request.id === requestId ? { ...request, status } : request), activity: [{ id: Date.now(), action: "Time-off request updated", detail: `Request #${requestId} was ${status}`, createdAt: "Just now" }, ...data.activity] });
      } else if (action === "create-shift") {
        const shift = payload.shift as Record<string, unknown>;
        const candidate = { memberId: Number(shift.memberId), dayIndex: Number(shift.dayIndex), startsAt: String(shift.startsAt ?? ""), endsAt: String(shift.endsAt ?? "") };
        const validationError = validateShiftInput(candidate);
        if (validationError) throw new Error(validationError);
        const conflict = data.shifts.some((item) => item.memberId === candidate.memberId && item.dayIndex === candidate.dayIndex && shiftsOverlap(item, candidate));
        if (conflict) throw new Error("This shift overlaps an existing shift for the same team member");
        const nextShift: Shift = { id: Math.max(0, ...data.shifts.map((item) => item.id)) + 1, ...candidate, location: String(shift.location ?? "Central"), position: String(shift.position ?? "Team member"), status: "draft" };
        setData({ ...data, shifts: [...data.shifts, nextShift], activity: [{ id: Date.now(), action: "Shift created", detail: `${candidate.startsAt}–${candidate.endsAt} added as a local demo draft`, createdAt: "Just now" }, ...data.activity] });
      } else {
        throw new Error("Unknown demo action");
      }
      setToast(successMessage); return true;
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Unable to save your change"); return false;
    } finally { setLoading(false); }
  }

  async function createShift(event: FormEvent) {
    event.preventDefault();
    const ok = await mutate({ action: "create-shift", shift: { ...form, memberId: Number(form.memberId), dayIndex: Number(form.dayIndex) } }, "Draft shift created");
    if (ok) setPanelOpen(false);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">s</span><span>shiftly</span></div>
        <nav aria-label="Primary navigation">
          {["Overview", "Schedule", "Team", "Time off"].map((item) => (
            <button key={item} onClick={() => setActiveNav(item)} className={activeNav === item ? "nav-item active" : "nav-item"}>
              <span aria-hidden="true" className="nav-icon">{item === "Overview" ? "⌂" : item === "Schedule" ? "▦" : item === "Team" ? "◉" : "◷"}</span>{item}
              {item === "Time off" && pendingRequests.length > 0 && <span className="nav-badge">{pendingRequests.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item"><span className="nav-icon">?</span>Help center</button>
          <div className="profile"><span className="avatar dark">GG</span><span><strong>Georgia Georgiou</strong><small>Workspace admin</small></span><button aria-label="Open account menu">•••</button></div>
        </div>
      </aside>

      <section className="content">
        <header className="topbar">
          <div><p className="eyebrow">WORKSPACE / WEEK 33</p><div className="title-line"><h1>{activeNav === "Schedule" ? "Team schedule" : activeNav}</h1><span className="demo-pill">PUBLIC DEMO · RESETS ON REFRESH</span></div></div>
          <div className="header-actions"><button className="icon-button" aria-label="Notifications">♢<span className="notification-dot" /></button><button className="primary-button" onClick={() => setPanelOpen(true)}><span>＋</span> Add shift</button></div>
        </header>

        {activeNav === "Schedule" && <>
          <section className="summary-row" aria-label="Schedule summary">
            <div className="metric-card accent"><span className="metric-label">Scheduled hours</span><strong>{totalHours}<small> hrs</small></strong><span className="metric-note positive">↗ 12% from last week</span></div>
            <div className="metric-card"><span className="metric-label">Coverage</span><strong>94<small>%</small></strong><span className="coverage-track"><i style={{ width: "94%" }} /></span></div>
            <div className="metric-card"><span className="metric-label">Open shifts</span><strong>{draftCount}</strong><span className="metric-note">Need attention</span></div>
            <div className="metric-card request-card"><span className="metric-label">Time-off requests</span><strong>{pendingRequests.length}</strong><button onClick={() => setActiveNav("Time off")}>Review requests →</button></div>
          </section>

          <section className="schedule-card">
            <div className="schedule-toolbar">
              <div className="date-controls"><button aria-label="Previous week">←</button><button aria-label="Next week">→</button><div><strong>August 10 – 16, 2026</strong><span>Current week</span></div></div>
              <div className="toolbar-actions"><select aria-label="Filter by location" value={location} onChange={(event) => setLocation(event.target.value)}><option>All locations</option><option>Central</option><option>Riverside</option></select><button className="outline-button" onClick={() => mutate({ action: "publish" }, "Schedule published to the team")} disabled={loading || draftCount === 0}>{loading ? "Saving…" : `Publish ${draftCount || ""} shifts`}</button></div>
            </div>
            <div className="week-grid">
              {days.map((day, index) => <div className={index === 0 ? "day-column today" : "day-column"} key={day.short}>
                <div className="day-heading"><span>{day.short}</span><strong>{day.date}</strong></div>
                <div className="shift-stack">
                  {visibleShifts.filter((shift) => shift.dayIndex === index).map((shift) => {
                    const member = data.members.find((item) => item.id === shift.memberId)!;
                    return <button className={`shift-card ${shift.status}`} key={shift.id} onClick={() => setToast(`${member.name} · ${shift.location}`)}>
                      <span className="shift-time">{shift.startsAt} – {shift.endsAt}</span><strong>{member.name}</strong><small>{shift.position}</small><span className="shift-footer"><i style={{ background: member.color }}>{member.initials}</i>{shift.location}{shift.status === "draft" && <em>Draft</em>}</span>
                    </button>;
                  })}
                  <button className="add-inline" onClick={() => { setForm((current) => ({ ...current, dayIndex: String(index) })); setPanelOpen(true); }}>＋</button>
                </div>
              </div>)}
            </div>
          </section>

          <section className="lower-grid">
            <div className="panel"><div className="panel-heading"><div><p className="eyebrow">TEAM HEALTH</p><h2>Hours by person</h2></div><span className="legend"><i /> Scheduled</span></div>
              <div className="member-hours">{data.members.map((member) => { const memberHours = data.shifts.filter((shift) => shift.memberId === member.id).reduce((sum, shift) => sum + shiftHours(shift.startsAt, shift.endsAt), 0); const percent = Math.min(100, memberHours / member.weeklyTarget * 100); return <div className="hours-row" key={member.id}><span className="avatar" style={{ background: member.color }}>{member.initials}</span><span className="member-name"><strong>{member.name}</strong><small>{member.jobTitle}</small></span><span className="hours-bar"><i style={{ width: `${percent}%` }} /></span><strong className="hours-value">{memberHours} / {member.weeklyTarget}h</strong></div>; })}</div>
            </div>
            <div className="panel"><div className="panel-heading"><div><p className="eyebrow">LIVE LOG</p><h2>Recent activity</h2></div><button>View all</button></div>
              <div className="activity-list">{data.activity.slice(0, 4).map((item) => <div className="activity-item" key={item.id}><span className="activity-icon">✓</span><div><strong>{item.action}</strong><p>{item.detail}</p><small>{item.createdAt}</small></div></div>)}</div>
            </div>
          </section>
        </>}

        {activeNav === "Overview" && <section className="empty-view"><p className="eyebrow">GOOD MORNING, GEORGIA</p><h2>Your team is 94% covered this week.</h2><p>Two time-off requests and {draftCount} draft shifts need your attention.</p><button className="primary-button" onClick={() => setActiveNav("Schedule")}>Open schedule →</button></section>}
        {activeNav === "Team" && <section className="team-view"><div className="section-title"><div><p className="eyebrow">{data.members.length} ACTIVE MEMBERS</p><h2>Your team</h2></div></div><div className="team-cards">{data.members.map((member) => <article className="team-card" key={member.id}><span className="avatar large" style={{ background: member.color }}>{member.initials}</span><h3>{member.name}</h3><p>{member.jobTitle}</p><span>{member.weeklyTarget} hour weekly target</span></article>)}</div></section>}
        {activeNav === "Time off" && <section className="requests-view"><div className="section-title"><div><p className="eyebrow">APPROVAL QUEUE</p><h2>Time-off requests</h2></div></div><div className="requests-list">{data.requests.map((request) => <article className="request-row" key={request.id}><span className="avatar" style={{ background: request.color }}>{request.initials}</span><div className="request-person"><strong>{request.name}</strong><span>{request.reason}</span></div><div><strong>{request.startDate} – {request.endDate}</strong><span className={`status ${request.status}`}>{request.status}</span></div>{request.status === "pending" ? <div className="request-actions"><button onClick={() => mutate({ action: "decline", requestId: request.id }, "Request declined")}>Decline</button><button className="primary-button small" onClick={() => mutate({ action: "approve", requestId: request.id }, "Request approved")}>Approve</button></div> : <span />}</article>)}</div></section>}
      </section>

      {panelOpen && <div className="drawer-backdrop"><aside className="drawer" aria-label="Create a shift"><button className="drawer-close" onClick={() => setPanelOpen(false)} aria-label="Close">×</button><p className="eyebrow">NEW SCHEDULE ITEM</p><h2>Add a shift</h2><p className="drawer-copy">Create a draft first. Shiftly checks for overlapping hours before saving.</p><form onSubmit={createShift}>
        <label>Team member<select value={form.memberId} onChange={(event) => { const member = data.members.find((item) => item.id === Number(event.target.value)); setForm({ ...form, memberId: event.target.value, position: member?.jobTitle ?? form.position }); }}>{data.members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}</select></label>
        <label>Day<select value={form.dayIndex} onChange={(event) => setForm({ ...form, dayIndex: event.target.value })}>{days.map((day, index) => <option key={day.short} value={index}>{day.short}, Aug {day.date}</option>)}</select></label>
        <div className="form-row"><label>Starts<input type="time" required value={form.startsAt} onChange={(event) => setForm({ ...form, startsAt: event.target.value })} /></label><label>Ends<input type="time" required value={form.endsAt} onChange={(event) => setForm({ ...form, endsAt: event.target.value })} /></label></div>
        <label>Location<select value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })}><option>Central</option><option>Riverside</option></select></label>
        <button className="primary-button full" disabled={loading}>{loading ? "Checking availability…" : "Create draft shift"}</button>
      </form></aside></div>}
      {toast && <div className="toast" role="status"><span>✓</span>{toast}</div>}
    </main>
  );
}
