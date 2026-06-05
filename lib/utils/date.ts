import { format, parseISO, isValid } from "date-fns";

export function formatDate(
  date: Date | string,
  pattern = "dd MMM yyyy",
): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  if (!isValid(d)) return "";
  return format(d, pattern);
}

export function formatDateTime(date: Date | string): string {
  return formatDate(date, "dd MMM yyyy HH:mm");
}
