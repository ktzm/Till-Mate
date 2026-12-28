import { list } from "../core/api";
import { money } from "../core/format";
import { useAsync } from "../core/hooks";
import { useStore } from "../core/store";
import { Wait } from "../core/ui";

export default function Receipts() {
  const { storeId } = useStore();
  const { data, error } = useAsync(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return list("receipts", { store_id: storeId, created_at_min: start.toISOString() });
  }, [storeId]);
  if (!data) return <Wait error={error} />;
  const receipts = data.filter(r => !r.cancelled_at);
  return <>
    {receipts.map(r => <details key={r.receipt_number}>
      <summary>{r.receipt_number} {new Date(r.created_at).toLocaleTimeString()} {money(r.total_money)}
        {r.receipt_type === "REFUND" ? " (refund)" : ""}</summary>
      {(r.line_items ?? []).map((l: any, i: number) => <p key={i}>{l.quantity} × {l.item_name} {money(l.total_money)}</p>)}
    </details>)}
    <p className="hint">{receipts.length ? "Refunds, reprint and email are not included here." : "No receipts today."}</p>
  </>;
}
