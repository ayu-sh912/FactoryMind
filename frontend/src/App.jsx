import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { FactoryProvider } from "./context/FactoryContext";
import DashboardLayout from "./layouts/DashboardLayout";
import OverviewPage from "./pages/OverviewPage";
import MachineDetailsPage from "./pages/MachineDetailsPage";
import OperationsPage from "./pages/OperationsPage";
import GovernancePage from "./pages/GovernancePage";

export default function App() {
  return (
    <FactoryProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/machines/:machineId" element={<MachineDetailsPage />} />
            <Route path="/operations" element={<OperationsPage />} />
            <Route path="/governance" element={<GovernancePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FactoryProvider>
  );
}
