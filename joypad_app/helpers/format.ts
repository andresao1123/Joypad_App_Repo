
export function formatBirthday(birthday?: string | Date | null): string{
  if(!birthday) return "N/A";
  return new Date(birthday).toLocaleDateString();
}