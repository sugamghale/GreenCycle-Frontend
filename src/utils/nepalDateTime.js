export const NEPAL_TIME_ZONE = "Asia/Kathmandu";

const OFFSET_SUFFIX = /(?:Z|[+-]\d{2}:?\d{2})$/i;

function parseApiDate(value, valueType) {
  if (!value) return null;

  const serialized = String(value).trim();
  if (!serialized) return null;

  // Old API values have no offset. Audit events were stored as UTC, while
  // pickup schedules were entered as Nepal wall-clock times.
  const normalized = OFFSET_SUFFIX.test(serialized)
    ? serialized
    : `${serialized}${valueType === "schedule" ? "+05:45" : "Z"}`;
  const date = new Date(normalized);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatNepalDateTime(
  value,
  options,
  fallback = "—",
  valueType = "event",
) {
  const date = parseApiDate(value, valueType);
  if (!date) return fallback;

  return new Intl.DateTimeFormat("en", {
    timeZone: NEPAL_TIME_ZONE,
    ...options,
  }).format(date);
}

function nepalDateKey(date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: NEPAL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function isNepalToday(value, valueType = "event") {
  const date = parseApiDate(value, valueType);
  return Boolean(date) && nepalDateKey(date) === nepalDateKey(new Date());
}
