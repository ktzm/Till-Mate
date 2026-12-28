import { ReactNode, useState } from "react";
import { api, list, Row } from "./api";
import { useAsync } from "./hooks";
import { ActionButton, Table, Wait } from "./ui";

type Col = [string, (r: Row) => ReactNode];
const COLS: Record<string, Col[]> = {
  categories: [["Name", r => r.name]],
  modifiers: [["Name", r => r.name], ["Options", r => (r.modifier_options ?? []).map((o: Row) => o.name).join(", ")]],
  discounts: [["Name", r => r.name], ["Type", r => r.type], ["Value", r => r.discount_percent ?? r.discount_amount ?? ""]],
  taxes: [["Name", r => r.name], ["Rate %", r => r.rate], ["Type", r => r.type]],
  payment_types: [["Name", r => r.name], ["Type", r => r.type]],
  stores: [["Name", r => r.name], ["Address", r => r.address ?? ""]],
  pos_devices: [["Name", r => r.name], ["Activated", r => (r.activated ? "Yes" : "No")]],
  employees: [["Name", r => r.name], ["Email", r => r.email ?? ""], ["Owner", r => (r.is_owner ? "Yes" : "")]],
  customers: [["Name", r => r.name], ["Email", r => r.email ?? ""], ["Phone", r => r.phone_number ?? ""]],
};
const DELETABLE = new Set(["categories", "modifiers", "discounts", "customers"]);
const CREATE: Record<string, string[]> = { categories: ["name"], customers: ["name", "email", "phone_number"] };

export function ResourceTable({ resource }: { resource: string }) {
  const { data, error, reload } = useAsync(() => list(resource), [resource]);
  const [form, setForm] = useState<Record<string, string>>({});
  if (!data) return <Wait error={error} />;
  const cols = COLS[resource];
  const fields = CREATE[resource] ?? [];
  const create = () => api(`/api/list/${resource}`, "POST",
    Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v)));
  return <>
    {fields.length > 0 && <div className="row">
      {fields.map(f => <input key={f} placeholder={f.replace("_", " ")} value={form[f] ?? ""}
        onChange={e => setForm({ ...form, [f]: e.target.value })} />)}
      <ActionButton label="Add" run={create} after={() => { setForm({}); reload(); }} />
    </div>}
    <Table cols={[...cols.map(c => c[0]), ...(DELETABLE.has(resource) ? [""] : [])]}
      rows={data.map(r => [...cols.map(c => c[1](r)), ...(DELETABLE.has(resource) ? [
        <ActionButton label="Delete" after={reload} run={async () => {
          if (!confirm(`Delete ${r.name}?`)) throw new Error("Cancelled");
          await api(`/api/list/${resource}/${r.id}`, "DELETE");
        }} />] : [])])} />
  </>;
}
