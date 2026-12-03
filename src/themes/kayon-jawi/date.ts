/** "2027-02-10" → "10 · 02 · 2027" (tanggal acara apa adanya, tanpa zona waktu). */
export function numericDate(date: string): string {
  const [y, m, d] = date.split("-");
  return `${d} · ${m} · ${y}`;
}
