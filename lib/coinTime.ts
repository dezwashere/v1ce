// The in-app coin uses full calendar anniversaries in the device's local time.
export function coinTime(days: number, startDate?: string, now = new Date()) {
  const count = Number.isFinite(days) ? Math.max(0, Math.floor(days)) : 0;
  const start = startDate ? new Date(`${startDate}T00:00:00`) : new Date(now);
  if (!startDate) start.setDate(start.getDate() - count);
  const first = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let months = 0;
  if (Number.isFinite(first.getTime()) && first <= today) {
    months = (today.getFullYear() - first.getFullYear()) * 12 + today.getMonth() - first.getMonth();
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    if (today.getDate() < Math.min(first.getDate(), lastDay)) months--;
  }
  const years = Math.floor(months / 12);
  if (years >= 1) return { value: years, unit: years === 1 ? "YEAR" : "YEARS" };
  if (months >= 1) return { value: months, unit: months === 1 ? "MONTH" : "MONTHS" };
  return { value: count, unit: count === 1 ? "DAY" : "DAYS" };
}
