import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import MapPage from "./pages/MapPage";
import ScanPage from "./pages/ScanPage";
import MapEditorPage from "./features/map/pages/MapEditorPage";
import ProtectedRoute from "./components/ProtectedRoute";
import NewProjectWizard from "./features/setup/NewProjectWizard";
import MobileInspectionPage from "./pages/MobileInspectionPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/mobile" element={<MobileInspectionPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route path="/objects/scan/:slug" element={<ScanPage />} />

        <Route element={<ProtectedRoute />}>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/map/levels/:levelId" element={<MapPage />} />

          <Route path="/setup" element={<NewProjectWizard />} />
          <Route path="/map/levels/:levelId" element={<MapEditorPage />} />

        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  );
}