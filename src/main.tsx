import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Registra o service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(registration => {
        console.log('SW registrado:', registration);
      })
      .catch(error => {
        console.error('Erro no SW:', error);
      });
  });
}

createRoot(document.getElementById("root")!).render(<App />);
