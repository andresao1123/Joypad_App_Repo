
export function formatBirthday(birthday?: string | Date | null): string{
  if(!birthday) return "N/A";
  if (typeof birthday === "string") {
    const m = birthday.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return birthday;
  }

  const d = birthday instanceof Date ? birthday : new Date(birthday);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}