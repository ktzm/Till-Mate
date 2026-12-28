import { Link, NavLink, Outlet, useParams } from "react-router-dom";
import { api } from "../core/api";
import { useAsync } from "../core/hooks";
import { StorePicker, useStore } from "../core/store";
import { NAV } from "./nav";

export default function Layout() {
  const { section, tab } = useParams();
  const { storeId } = useStore();
  // Sign out does not apply: the app uses a server-side access token, not a login session.
  const { data: merchant } = useAsync(() => api("/api/merchant"), []);
  return <>
    <header>
      <details className="account"><summary>Account</summary>
        <div className="account-body">
          {merchant && ["business_name", "email", "country", "currency"].filter(k => merchant[k])
           .map(k => <p key={k}>{k.replace("_", " ")}: {typeof merchant[k] === "object" ? merchant[k].code : String(merchant[k])}</p>)}
        </div>
      </details>
      <strong>TillMate Back Office</strong>
      <StorePicker />
      <Link to="/pos/Sales">Open POS</Link>
    </header>
    <div className="bo">
      <nav className="side">
        {Object.entries(NAV).map(([name, tabs]) => <details key={name} open={name === section}>
          <summary>{name}</summary>
          {tabs.map(t => <NavLink key={t} to={`/bo/${encodeURIComponent(name)}/${encodeURIComponent(t)}`}>{t}</NavLink>)}
        </details>)}
      </nav>
      <main><h2>{tab}</h2><Outlet key={storeId + section + tab} /></main>
    </div>
  </>;
}
