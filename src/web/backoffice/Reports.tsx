import { useState } from "react";
import { list } from "../core/api";
import { useAsync } from "../core/hooks";
import { useStore } from "../core/store";
import { Table, Wait } from "../core/ui";
import { REPORTS } from "./reportDefs";

export default function Reports({ label }: { label: string }) {
  const def = REPORTS[label];
  const { storeId } = useStore();
  const today = new Date().toISOString().slice(0, 10);
  const [draft, setDraft] = useState({ from: today, to: today });
  const [range, setRange] = useState(draft);
  const { data, error } = useAsync(async () => {
    const query = { store_id: storeId, created_at_min: new Date(range.from + "T00:00:00").toISOString(),
      created_at_max: new Date(range.to + "T23:59:59.999").toISOString() };
    const [receipts, ...lookups] = await Promise.all([
      def.noReceipts ? Promise.resolve([]) : list("receipts", query), ...(def.needs ?? []).map(n => list(n))]);
    const d = Object.fromEntries((def.needs ?? []).map((n, i) => [n, lookups[i]]));
    return def.rows({ rs: receipts.filter(r => !r.cancelled_at), d });
  }, [storeId, label, range]);
  return <>
    <div className="row">
      <input type="date" value={draft.from} onChange={e => setDraft({ ...draft, from: e.target.value })} />
      <input type="date" value={draft.to} onChange={e => setDraft({ ...draft, to: e.target.value })} />
      <button onClick={() => setRange(draft)}>Show</button>
    </div>
    {data ? <Table cols={def.cols} rows={data} /> : <Wait error={error} />}
  </>;
}
