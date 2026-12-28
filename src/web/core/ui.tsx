import { ReactNode, useState } from "react";
import { useToast } from "./toast";

export const Wait = ({ error }: { error?: string }) => <p className="hint">{error ?? "Loading…"}</p>;

export function Table({ cols, rows }: { cols: string[]; rows: ReactNode[][] }) {
  return <table>
    <thead><tr>{cols.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
  </table>;
}

// A button that runs an async action, shows errors in the toast, then calls `after`.
export function ActionButton({ label, run, after }: { label: string; run: () => Promise<unknown>; after: () => void }) {
  const notify = useToast();
  const [busy, setBusy] = useState(false);
  const click = async () => {
    setBusy(true);
    notify("Saving…");
    try { await run(); notify(""); after(); } catch (e) { notify((e as Error).message); }
    setBusy(false);
  };
  return <button disabled={busy} onClick={click}>{label}</button>;
}
