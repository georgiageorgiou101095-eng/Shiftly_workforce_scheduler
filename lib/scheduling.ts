export type ShiftInput = {
  memberId: number;
  dayIndex: number;
  startsAt: string;
  endsAt: string;
};

const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

export function validateShiftInput(input: ShiftInput): string | null {
  if (!Number.isInteger(input.memberId) || input.memberId < 1) return "Choose a valid team member";
  if (!Number.isInteger(input.dayIndex) || input.dayIndex < 0 || input.dayIndex > 6) return "Choose a valid day";
  if (!timePattern.test(input.startsAt) || !timePattern.test(input.endsAt)) return "Use a valid 24-hour time";
  if (input.startsAt >= input.endsAt) return "The end time must be after the start time";
  return null;
}

export function shiftsOverlap(first: Pick<ShiftInput, "startsAt" | "endsAt">, second: Pick<ShiftInput, "startsAt" | "endsAt">) {
  return first.startsAt < second.endsAt && first.endsAt > second.startsAt;
}

export function shiftHours(startsAt: string, endsAt: string) {
  const [startHour, startMinute] = startsAt.split(":").map(Number);
  const [endHour, endMinute] = endsAt.split(":").map(Number);
  return (endHour * 60 + endMinute - startHour * 60 - startMinute) / 60;
}
