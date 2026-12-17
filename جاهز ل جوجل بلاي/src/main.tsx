import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary";
import "./index.css";
import { installDiagnostics } from "./lib/diagnostics";
import { isNativeApp } from "./lib/api";

installDiagnostics();

// جوه تطبيق الموبايل الملفات متغلّفة في الـ APK، فمفيش داعي للـ service worker (وبيعمل مشاكل تحديث)
const nativeApp = isNativeApp();

if (!nativeApp && "serviceWorker" in navigator) {
  let reloading = false;
  let hadController = Boolean(navigator.serviceWorker.controller);

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) {
      hadController = true;
      return;
    }
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });
}

if (!nativeApp) registerSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return;

    const checkForUpdates = () => {
      if (navigator.onLine) {
        void registration.update().catch(() => {});
      }
    };

    checkForUpdates();

    window.setInterval(checkForUpdates, 60 * 1000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        checkForUpdates();
      }
    });
    window.addEventListener("focus", checkForUpdates);
    window.addEventListener("online", checkForUpdates);
  },
});

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);

