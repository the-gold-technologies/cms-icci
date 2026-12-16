// Newest-first ordering for news, kept in sync with the website (icci/lib/content.ts → getNews):
// newest month first; within the same month the most recently added article leads.

const MONTHS: Record<string, number> = {
  jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3, may: 4,
  jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7, sep: 8, sept: 8, september: 8,
  oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11,
};

type Sortable = { date: string; createdAt: Date | string; updatedAt: Date | string };

const ms = (d: Date | string) => (d instanceof Date ? d.getTime() : Date.parse(d) || 0);

function dateValue(item: Sortable): number {
  const trimmed = item.date.trim();
  const iso = /^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/.exec(trimmed);
  if (iso) return Date.UTC(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3] || 1));

  let month: number | undefined;
  let year: number | undefined;
  let day = 1;
  for (const raw of trimmed.replace(/,/g, " ").split(/\s+/)) {
    const lower = raw.toLowerCase();
    if (month === undefined && lower in MONTHS) month = MONTHS[lower];
    else if (year === undefined && /^\d{4}$/.test(raw)) year = Number(raw);
    else if (/^\d{1,2}$/.test(raw)) day = Number(raw);
  }
  const updated = ms(item.updatedAt);
  if (month === undefined) return updated;
  const y = year ?? (updated ? new Date(updated).getUTCFullYear() : new Date().getUTCFullYear());
  return Date.UTC(y, month, day);
}

export function sortNewsNewestFirst<T extends Sortable>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => dateValue(b) - dateValue(a) || ms(b.createdAt || b.updatedAt) - ms(a.createdAt || a.updatedAt),
  );
}
