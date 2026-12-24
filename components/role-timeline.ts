import names from "@/generated/marks/organizations.json";

function organizationPosition(id: string) {
  const index = names.indexOf(id);
  if (index < 0) throw new Error(`Missing organization mark: ${id}`);
  return `center ${(100 * index) / Math.max(1, names.length - 1)}%`;
}

export type RoleRow = {
  id: string;
  start: string;
  end?: string;
  title: string;
  org: string;
  results: readonly string[];
  courses?: readonly string[];
  stack: readonly string[];
};

function month(date: string) {
  const [y, m] = date.split("-");
  return Number(y) * 12 + Number(m ?? 1) - 1;
}

// Dates and positions are fixed for each locale at build time.
export function timeline(rows: RoleRow[], locale: string) {
  const first = Math.min(...rows.map((r) => Number(r.start.slice(0, 4))));
  const last = Math.max(
    ...rows.map((r) =>
      r.end ? Number(r.end.slice(0, 4)) : new Date().getFullYear(),
    ),
  );
  const years = last - first + 1;
  const format = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const label = (value: string) =>
    format.format(new Date(`${value}-01T00:00:00Z`));
  return {
    first,
    last,
    rows: rows.map((row) => {
      const start = month(row.start) - first * 12;
      const end = row.end ? month(row.end) - first * 12 + 1 : years * 12;
      return {
        ...row,
        startLabel: label(row.start),
        endLabel: row.end && label(row.end),
        position: organizationPosition(row.id),
        left: `${(100 * start) / (years * 12)}%`,
        width: `${(100 * (end - start)) / (years * 12)}%`,
      };
    }),
  };
}

export type Timeline = ReturnType<typeof timeline>;
