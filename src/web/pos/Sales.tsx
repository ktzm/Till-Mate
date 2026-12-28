import { useState } from "react";
import { api, list, Row } from "../core/api";
import { money } from "../core/format";
import { useAsync } from "../core/hooks";
import { useStore } from "../core/store";
import { useToast } from "../core/toast";
import { Wait } from "../core/ui";

type Line = { id: string; name: string; price: number; qty: number };

export default function Sales() {
  const { storeId } = useStore();
  const notify = useToast();
  const { data, error } = useAsync(() => Promise.all([
    api<Row[]>(`/api/products?store=${storeId}`), list("payment_types"), list("customers")]), [storeId]);
  const [cart, setCart] = useState<Record<string, Line>>({});
  const [query, setQuery] = useState("");
  const [customer, setCustomer] = useState("");
  const [payment, setPayment] = useState("");
  const [busy, setBusy] = useState(false);
  if (!data) return <Wait error={error} />;
  const [products, payments, customers] = data;
  const lines = Object.values(cart);
  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);

  const change = (p: { id: string; name: string; price: number }, step: number) => setCart(c => {
    const qty = (c[p.id]?.qty ?? 0) + step;
    if (qty > 0) return { ...c, [p.id]: { id: p.id, name: p.name, price: p.price, qty } };
    const { [p.id]: _removed, ...rest } = c;
    return rest;
  });
  const charge = async () => {
    setBusy(true);
    notify("Saving sale…");
    try {
      const sale = await api("/api/sales", "POST", { storeId, paymentId: payment || payments[0]?.id,
        customerId: customer, lines: lines.map(({ id, qty }) => ({ id, qty })) });
      setCart({});
      notify(`Sale ${sale.number} saved: ${sale.total}`);
    } catch (e) { notify((e as Error).message); }
    setBusy(false);
  };
  return <>
    <input type="search" placeholder="Search items" value={query} onChange={e => setQuery(e.target.value)} />
    <section className="grid">
      {products.filter(p => p.name.toLowerCase().includes(query.toLowerCase())).map(p =>
        <button key={p.id} onClick={() => change(p as Line, 1)}><span>{p.name}</span><strong>{money(p.price)}</strong></button>)}
    </section>
    <section className="cart">
      <ul>{lines.map(l => <li key={l.id}>
        <span>{l.qty} × {l.name}</span>
        <button onClick={() => change(l, -1)}>−</button><button onClick={() => change(l, 1)}>+</button>
      </li>)}</ul>
      <p className="total">Total <strong>{money(total)}</strong></p>
      <select value={customer} onChange={e => setCustomer(e.target.value)}>
        <option value="">Walk-in customer</option>
        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <select value={payment || payments[0]?.id} onChange={e => setPayment(e.target.value)}>
        {payments.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <button className="primary" disabled={busy || !lines.length} onClick={charge}>Charge</button>
    </section>
  </>;
}
