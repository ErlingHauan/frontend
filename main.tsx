import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import CustomerPage from "./CustomerPage";
import "./styles.css";

// Velg kunde med ?id=2 i URL-en (standard: 1)
const customerId = new URLSearchParams(window.location.search).get("id") ?? "1";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CustomerPage customerId={customerId} />
  </StrictMode>
);
