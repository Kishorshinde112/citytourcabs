/** Calendar dates for the business day in India, regardless of the device or server timezone. */
export function indiaDate(offsetDays = 0, now = new Date()): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(now)
      .map((part) => [part.type, part.value])
  );
  const date = new Date(`${parts.year}-${parts.month}-${parts.day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

/** "2026-12-28" becomes "Mon, 28 Dec"; anything that is not a date is returned unchanged. */
export function formatTripDate(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(value.slice(0, 4) !== indiaDate().slice(0, 4) ? { year: 'numeric' as const } : {}),
  }).format(date);
}

export function relativeTripDay(value: string): string {
  if (value === indiaDate()) return 'Today';
  if (value === indiaDate(1)) return 'Tomorrow';
  if (value === indiaDate(-1)) return 'Yesterday';
  return '';
}

export function timeAgo(value?: string | null): string {
  const time = value ? Date.parse(value) : Number.NaN;
  if (Number.isNaN(time)) return '';
  const minutes = Math.max(0, Math.round((Date.now() - time) / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? '1 day ago' : `${days} days ago`;
}
