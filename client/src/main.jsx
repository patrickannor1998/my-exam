import { createRoot } from "react-dom/client";
import App from "./App";
import { createApi } from "./api";

// The address of the back end is set in client/.env (or in Vercel)
const api = createApi(import.meta.env.VITE_API_URL);

createRoot(document.getElementById("root")).render(<App api={api} />);
