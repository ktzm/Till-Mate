import type { Row } from "../core/api";
import { money } from "../core/format";

export type Cell = string | number | null | undefined;

export type Ctx = { rs: Row[]; d: Record<string, Row[]> };
export type Def = { cols: string[]; needs?: string[]; noReceipts?: boolean; rows: (c: Ctx) => Cell[][] };
type Entry = [string, number, number];

const sign = (r: Row) => (r.receipt_type === "REFUND" ? -1 : 1);
const e = (key: string, n: number, amount: number): Entry => [key, n, amount];
const nameOf = (rows: Row[], id: string) => rows.find(r => r.id === id)?.name ?? id ?? "Unknown";
const lines = (c: Ctx) => c.rs.flatMap(r => (r.line_items ?? []).map((l: Row) => ({ r, l, s: sign(r) })));
const day = (r: Row) => new Date(r.created_at).toLocaleDateString();

function tally(entries: Entry[]): Cell[][] {
  const sums = new Map<string, [number, number]>();
  for (const [key, n, amount] of entries) {
    const t = sums.get(key) ?? [0, 0];
    sums.set(key, [t[0] + n, t[1] + amount]);
  }
  return [...sums].sort((a, b) => b[1][1] - a[1][1]).map(([key, [n, amount]]) => [key, n, money(amount)]);
}

export const REPORTS: Record<string, Def> = {
  "Sales summary": { cols: ["Date", "Receipts", "Net sales"], rows: c => tally(c.rs.map(r => e(day(r), 1, sign(r) * r.total_money))) },
  "Sales by item": { cols: ["Item", "Quantity", "Net sales"], rows: c => tally(lines(c).map(({ l, s }) => e(l.item_name, s * l.quantity, s * l.total_money))) },
  "Sales by category": { cols: ["Category", "Quantity", "Net sales"], needs: ["items", "categories"], rows: c => tally(lines(c).map(({ l, s }) => {
    const item = c.d.items.find(i => i.id === l.item_id);
    return e(item?.category_id ? nameOf(c.d.categories, item.category_id) : "No category", s * l.quantity, s * l.total_money);
  })) },
  "Sales by employee": { cols: ["Employee", "Receipts", "Net sales"], needs: ["employees"], rows: c => tally(c.rs.map(r => e(nameOf(c.d.employees, r.employee_id), 1, sign(r) * r.total_money))) },
  "Sales by payment type": { cols: ["Payment type", "Payments", "Amount"], rows: c => tally(c.rs.flatMap(r => (r.payments ?? []).map((p: Row) => e(p.name ?? p.type, 1, sign(r) * p.money_amount)))) },
  "Receipts": { cols: ["Receipt", "Time", "Type", "Total"], rows: c => c.rs.map(r => [r.receipt_number, new Date(r.created_at).toLocaleString(), r.receipt_type, money(r.total_money)]) },
  "Sales by modifier": { cols: ["Modifier", "Uses", "Amount"], rows: c => tally(lines(c).flatMap(({ l, s }) => (l.line_modifiers ?? []).map((m: Row) => e(m.option ? `${m.name}: ${m.option}` : m.name, s, s * m.money_amount)))) },
  "Discounts": { cols: ["Discount", "Times used", "Amount"], rows: c => tally(c.rs.flatMap(r => [...(r.total_discounts ?? []), ...(r.line_items ?? []).flatMap((l: Row) => l.line_discounts ?? [])].map((d: Row) => e(d.name, 1, sign(r) * d.money_amount)))) },
  "Taxes": { cols: ["Tax", "Receipts", "Amount"], rows: c => tally(c.rs.flatMap(r => (r.total_taxes ?? []).map((t: Row) => e(t.name, 1, sign(r) * t.money_amount)))) },
  "Shifts": { cols: ["Opened", "Closed", "Starting cash", "Expected cash", "Actual cash"], needs: ["shifts"], noReceipts: true,
    rows: c => c.d.shifts.map(s => [new Date(s.opened_at).toLocaleString(), s.closed_at ? new Date(s.closed_at).toLocaleString() : "Open", s.starting_cash ?? "", s.expected_cash ?? "", s.actual_cash ?? ""]) },
};

