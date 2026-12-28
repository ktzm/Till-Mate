import { NavLink, Outlet } from "react-router-dom";
import { StorePicker, useStore } from "../core/store";

const TABS = ["Sales", "Receipts", "Shift", "Items", "Settings"];

export default function Layout() {
  const { storeId } = useStore();
  return <div className="phone">
    <header><strong>TillMate</strong><StorePicker /></header>
    <main><Outlet key={storeId} /></main>
    <nav className="tabs">{TABS.map(t => <NavLink key={t} to={`/pos/${t}`}>{t}</NavLink>)}</nav>
  </div>;
}
