import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";

document.documentElement.dataset.theme = localStorage.getItem("theme") ?? "light";
createRoot(document.getElementById("root")!).render(<App />);
