import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setAuthTokenGetter } from "@workspace/api-client-react/custom-fetch";

setAuthTokenGetter(() => localStorage.getItem("camellia_admin_token"));

createRoot(document.getElementById("root")!).render(<App />);
