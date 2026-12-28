import { list } from "../core/api";
import { money } from "../core/format";
import { useAsync } from "../core/hooks";
import { Table, Wait } from "../core/ui";

// The API exposes shifts, not timecards, so hours are the time between a shift opening and closing.
export default function ShiftHours({ totals }: { totals: boolean }) {
  const { data, error } = useAsync(() => Promise.all([list("shifts"), list("employees")]), []);
  if (!data) return <Wait error={error} />;
  const [shifts, employees] = data;
  const who = (id: string) => employees.find(e => e.id === id)?.name ?? id ?? "Unknown";
  const hours = (s: any) => (s.closed_at ? (Date.parse(s.closed_at) - Date.parse(s.opened_at)) / 36e5 : 0);
  if (!totals) {
    return <Table cols={["Employee", "Opened", "Closed", "Hours"]} rows={shifts.map(s => [
      who(s.opened_by_employee), new Date(s.opened_at).toLocaleString(),
      s.closed_at ? new Date(s.closed_at).toLocaleString() : "Open", money(hours(s))])} />;
  }
  const sums = new Map<string, [number, number]>();
  for (const s of shifts) {
    const t = sums.get(who(s.opened_by_employee)) ?? [0, 0];
    sums.set(who(s.opened_by_employee), [t[0] + 1, t[1] + hours(s)]);
  }
  return <Table cols={["Employee", "Shifts", "Hours"]} rows={[...sums].map(([n, [c, hrs]]) => [n, c, money(hrs)])} />;
}
