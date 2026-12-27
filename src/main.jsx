import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App.jsx";
import { applyIosFixes } from "./utils/iosFix.js";
import "./index.css";

const router = createBrowserRouter([{ path: "*", Component: App }]);

applyIosFixes();

createRoot(document.getElementById("root")).render(<RouterProvider router={router} />);
