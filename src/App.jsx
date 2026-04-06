// App.jsx — Main router with layout and toast provider
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastProvider } from "./components/NotificationToast.jsx";

import MapPage from "./pages/MapPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AnalyticsPage from "./pages/AnalyticsPage.jsx";
import AlertsPage from "./pages/AlertsPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          {/* Map view — homepage */}
          <Route path="/" element={<MapPage />} />

          {/* Bus dashboard */}
          <Route path="/bus/:busId" element={<Dashboard />} />

          {/* Analytics */}
          <Route path="/analytics" element={<AnalyticsPage />} />

          {/* Alerts */}
          <Route path="/alerts" element={<AlertsPage />} />

          {/* Settings */}
          <Route path="/settings" element={<SettingsPage />} />

          {/* Fallback */}
          <Route path="*" element={<MapPage />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
