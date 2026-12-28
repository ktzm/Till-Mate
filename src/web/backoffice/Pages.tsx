import { useParams } from "react-router-dom";
import { ResourceTable } from "../core/ResourceTable";
import ShiftHours from "./Employees";
import Items from "./Items";
import Reports from "./Reports";

const LOYVERSE = "https://r.loyverse.com/dashboard/";
const HELP = "https://help.loyverse.com";
const SETTINGS_TABLES: Record<string, string> = { "Taxes": "taxes", "Payment types": "payment_types", "Stores": "stores", "POS devices": "pos_devices" };
const ITEM_TABLES: Record<string, string> = { "Categories": "categories", "Modifiers": "modifiers", "Discounts": "discounts" };

const Note = ({ text }: { text: string }) =>
  <><p>{text}</p><a href={LOYVERSE} target="_blank" rel="noopener">Open Loyverse Back Office</a></>;
const NotInApi = ({ what }: { what: string }) =>
  <Note text={`${what} is not available through the Loyverse API. Manage it in Loyverse Back Office.`} />;

export default function Pages() {
  const { section = "Reports", tab = "Sales summary" } = useParams();
  switch (section) {
    case "Reports": return <Reports label={tab} />;
    case "Items": return tab === "Item list" ? <Items /> : <ResourceTable resource={ITEM_TABLES[tab]} />;
    case "Employees":
      if (tab === "Employee list") return <ResourceTable resource="employees" />;
      if (tab === "Access rights") return <NotInApi what="Access rights" />;
      return <ShiftHours totals={tab === "Total hours worked"} />;
    case "Integrations":
      return <Note text={tab === "Access tokens"
        ? "TillMate uses the token in your server's .env file. Create or revoke tokens in Loyverse Back Office."
        : "Third-party apps are installed from the marketplace in Loyverse Back Office."} />;
    case "Settings":
      return SETTINGS_TABLES[tab] ? <ResourceTable resource={SETTINGS_TABLES[tab]} /> : <NotInApi what={tab} />;
    default:
      return <ul>
        <li><a href={HELP} target="_blank" rel="noopener">Help center</a></li>
        <li><a href="https://community.loyverse.com" target="_blank" rel="noopener">Community</a></li>
        <li><a href={HELP} target="_blank" rel="noopener">Contact support (via the Help center)</a></li>
      </ul>;
  }
}
