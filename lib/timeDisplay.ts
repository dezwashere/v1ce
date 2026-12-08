// Display-only local prototype. Never changes the stored sobriety date.
export type TimeDisplayFormat = "auto" | "days" | "calendar";
export const TIME_DISPLAY_OPTIONS: TimeDisplayFormat[] = ["auto", "days", "calendar"];
export function formatCount(value: number, locale?: string) {
  return new Intl.NumberFormat(locale).format(Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0);
}
function dayDate(date: Date) { return new Date(date.getFullYear(), date.getMonth(), date.getDate()); }
function addMonths(date: Date, months: number) {
  const first = new Date(date.getFullYear(), date.getMonth() + months, 1);
  return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()));
}
export function calendarProgress(start: Date, now: Date) {
  const end = dayDate(now), beginning = dayDate(start);
  if (!Number.isFinite(beginning.getTime()) || end < beginning) return { years: 0, months: 0 };
  let total = (end.getFullYear() - beginning.getFullYear()) * 12 + end.getMonth() - beginning.getMonth();
  if (addMonths(beginning, total) > end) total--;
  return { years: Math.floor(Math.max(0, total) / 12), months: Math.max(0, total) % 12 };
}
export function formatProgress(days: number, format: TimeDisplayFormat = "auto", options: { startDate?: string; now?: Date; compact?: boolean; locale?: string } = {}) {
  const count = Number.isFinite(days) ? Math.max(0, Math.trunc(days)) : 0;
  const now = options.now || new Date();
  const derived = dayDate(now); derived.setDate(derived.getDate() - count);
  const start = options.startDate ? new Date(`${options.startDate}T00:00:00`) : derived;
  const { years, months } = calendarProgress(start, now);
  const n = (value: number) => formatCount(value, options.locale);
  const unit = (value: number, singular: string) => `${n(value)} ${singular}${value === 1 ? "" : "s"}`;
  if (format === "days" || (!years && !months)) return unit(count, "day");
  if (format === "auto") return years ? unit(years, "year") : unit(months, "month");
  return [years ? (options.compact ? `${n(years)}y` : unit(years, "year")) : "", months ? (options.compact ? `${n(months)}m` : unit(months, "month")) : ""].filter(Boolean).join(" ");
}
