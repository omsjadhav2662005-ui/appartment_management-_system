import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import MainLayout from "./layouts/MainLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Wings from "./pages/Wings";
import Flats from "./pages/Flats";
import Residents from "./pages/Residents";
import Vehicles from "./pages/Vehicles";
import MaintenanceBills from "./pages/MaintenanceBills";
import WaterBills from "./pages/WaterBills";
import Reports from "./pages/Reports";

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/" replace /> : children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="wings" element={<Wings />} />
        <Route path="flats" element={<Flats />} />
        <Route path="residents" element={<Residents />} />
        <Route path="vehicles" element={<Vehicles />} />
        <Route path="maintenance" element={<MaintenanceBills />} />
        <Route path="waterbills" element={<WaterBills />} />
        <Route path="reports" element={<Reports />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
