import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import BoLayout from "./backoffice/Layout";
import Pages from "./backoffice/Pages";
import { StoreProvider } from "./core/store";
import { ToastProvider } from "./core/toast";
import PosLayout from "./pos/Layout";
import PosItems from "./pos/PosItems";
import Receipts from "./pos/Receipts";
import Sales from "./pos/Sales";
import Settings from "./pos/Settings";
import Shift from "./pos/Shift";

export default function App() {
  return <ToastProvider><StoreProvider><HashRouter><Routes>
    <Route path="/pos" element={<PosLayout />}>
      <Route index element={<Navigate to="Sales" replace />} />
      <Route path="Sales" element={<Sales />} />
      <Route path="Receipts" element={<Receipts />} />
      <Route path="Shift" element={<Shift />} />
      <Route path="Items" element={<PosItems />} />
      <Route path="Settings" element={<Settings />} />
    </Route>
    <Route path="/bo/:section/:tab" element={<BoLayout />}>
      <Route index element={<Pages />} />
    </Route>
    <Route path="*" element={<Navigate to="/pos/Sales" replace />} />
  </Routes></HashRouter></StoreProvider></ToastProvider>;
}
