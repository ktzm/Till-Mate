import { useState } from "react";
import { api, list, Row } from "../core/api";
import { useAsync } from "../core/hooks";
import { useStore } from "../core/store";
import { ActionButton, Wait } from "../core/ui";

function ItemRow({ item, categories, reload }: { item: Row; categories: Row[]; reload: () => void }) {
  const { storeId } = useStore();
  const [name, setName] = useState<string>(item.name ?? "");
  const [price, setPrice] = useState(String(item.price ?? ""));
  const [stock, setStock] = useState(String(item.stock ?? ""));
  const [category, setCategory] = useState<string>(item.categoryId ?? "");
  const save = () => api("/api/items", "POST", {
    itemId: item.itemId, variantId: item.variantId, storeId, name: name.trim(), price, categoryId: category,
    // Stock is sent only when changed. It replaces the current count.
    stock: stock === String(item.stock ?? "") ? "" : stock,
  });
  return <div className="row">
    <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
    {item.option}
    <select value={category} onChange={e => setCategory(e.target.value)}>
      <option value="">No category</option>
      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
    <input type="number" step="any" placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} />
    <input type="number" step="any" placeholder="Stock" value={stock} onChange={e => setStock(e.target.value)} />
    <ActionButton label={item.itemId ? "Save" : "Add item"} run={save} after={reload} />
    {item.itemId && <ActionButton label="Delete" after={reload} run={async () => {
      if (!confirm(`Delete ${item.name} and all its variants?`)) throw new Error("Cancelled");
      await api(`/api/items/${item.itemId}`, "DELETE");
    }} />}
  </div>;
}

export default function Items() {
  const { storeId } = useStore();
  const { data, error, reload } = useAsync(
    () => Promise.all([api<Row[]>(`/api/items?store=${storeId}`), list("categories")]), [storeId]);
  if (!data) return <Wait error={error} />;
  const [items, categories] = data;
  return <>
    <ItemRow key={"new" + items.length} item={{}} categories={categories} reload={reload} />
    {items.map(i => <ItemRow key={i.variantId} item={i} categories={categories} reload={reload} />)}
  </>;
}
