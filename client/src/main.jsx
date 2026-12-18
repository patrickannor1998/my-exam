import { createRoot } from "react-dom/client";
import App from "./App";
import { createApi } from "./api";

// TODO: the address of the back end must come from the environment (set in Vercel), not be typed here
const api = createApi("http://localhost:4000");

createRoot(document.getElementById("root")).render(<App api={api} />);
