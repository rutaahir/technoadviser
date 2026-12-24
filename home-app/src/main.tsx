import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./motion/ta-animations.css";
import "./styles/home.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
