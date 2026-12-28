import { Link } from "react-router-dom";
import { ResourceTable } from "../core/ResourceTable";

export default function Settings() {
  const toggle = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
  };
  return <>
    <button onClick={toggle}>Toggle dark / light theme</button>
    <p><Link to="/bo/Reports/Sales%20summary">Back Office</Link></p>
    <h3>Taxes</h3>
    <ResourceTable resource="taxes" />
    <p className="hint">Printers, customer display, barcode scanner, home screen layout, language and apps are set
      in the Loyverse POS app. Help: help.loyverse.com</p>
  </>;
}
