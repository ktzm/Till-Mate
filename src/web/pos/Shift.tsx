import { list } from "../core/api";
import { useAsync } from "../core/hooks";
import { useStore } from "../core/store";
import { Table, Wait } from "../core/ui";

const FIELDS = ["starting_cash", "cash_payments", "cash_refunds", "paid_in", "paid_out", "expected_cash", "actual_cash"];

export default function Shift() {
  const { storeId } = useStore();
  const { data, error } = useAsync(() => list("shifts", { store_id: storeId }), [storeId]);
  if (!data) return <Wait error={error} />;
  const s = [...data].sort((a, b) => Date.parse(b.opened_at) - Date.parse(a.opened_at))[0];
  return <>
    {s ? <div>
      <h3>{s.closed_at ? "Last shift (closed)" : "Shift open"}</h3>
      <Table cols={["", ""]} rows={[["Opened", new Date(s.opened_at).toLocaleString()],
        ...FIELDS.filter(f => s[f] !== undefined).map(f => [f.replace("_", " "), s[f]])]} />
    </div> : <p>No shifts yet.</p>}
    <p className="hint">Opening or closing a shift and pay in / pay out are done in the Loyverse POS app.</p>
  </>;
}
