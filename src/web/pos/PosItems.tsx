import { useState } from "react";
import Items from "../backoffice/Items";
import { ResourceTable } from "../core/ResourceTable";

const TABS = ["Items", "Categories", "Modifiers", "Discounts"];

export default function PosItems() {
  const [tab, setTab] = useState("Items");
  return <>
    <div className="row">{TABS.map(t => <button key={t} onClick={() => setTab(t)}>{t}</button>)}</div>
    {tab === "Items" ? <Items /> : <ResourceTable resource={tab.toLowerCase()} />}
  </>;
}
