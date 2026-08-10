import assert from "node:assert/strict";
import test from "node:test";
import { shiftHours, shiftsOverlap, validateShiftInput } from "../lib/scheduling.ts";

test("validates the domain rules for a shift", () => {
  assert.equal(validateShiftInput({ memberId: 2, dayIndex: 4, startsAt: "09:00", endsAt: "17:30" }), null);
  assert.equal(validateShiftInput({ memberId: 2, dayIndex: 4, startsAt: "17:30", endsAt: "09:00" }), "The end time must be after the start time");
  assert.equal(validateShiftInput({ memberId: 2, dayIndex: 8, startsAt: "09:00", endsAt: "17:30" }), "Choose a valid day");
});

test("detects overlapping shifts but permits adjacent shifts", () => {
  assert.equal(shiftsOverlap({ startsAt: "09:00", endsAt: "17:00" }, { startsAt: "16:30", endsAt: "20:00" }), true);
  assert.equal(shiftsOverlap({ startsAt: "09:00", endsAt: "17:00" }, { startsAt: "17:00", endsAt: "20:00" }), false);
});

test("calculates fractional scheduled hours", () => {
  assert.equal(shiftHours("09:15", "17:45"), 8.5);
});
