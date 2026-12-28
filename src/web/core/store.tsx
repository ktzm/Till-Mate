import { createContext, ReactNode, useContext, useState } from "react";
import { list, Row } from "./api";
import { useAsync } from "./hooks";

type StoreCtx = { stores: Row[]; storeId: string; setStoreId: (id: string) => void };
const Ctx = createContext<StoreCtx>({ stores: [], storeId: "", setStoreId: () => {} });
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }: { children: ReactNode }) {
  const { data: stores, error } = useAsync(() => list("stores"), []);
  const [saved, setSaved] = useState(localStorage.getItem("store"));
  if (error) return <p className="hint">{error}</p>;
  if (!stores) return <p className="hint">Loading…</p>;
  const storeId = stores.find(s => s.id === saved)?.id ?? stores[0]?.id ?? "";
  const setStoreId = (id: string) => { localStorage.setItem("store", id); setSaved(id); };
  return <Ctx.Provider value={{ stores, storeId, setStoreId }}>{children}</Ctx.Provider>;
}

export function StorePicker() {
  const { stores, storeId, setStoreId } = useStore();
  return <select aria-label="Store" value={storeId} onChange={e => setStoreId(e.target.value)}>
    {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
  </select>;
}
