import { Routes, Route, Navigate } from "react-router-dom";

import Register from "./pages/auth/Register";
import Login from "./pages/auth/login";

import AdminDashboard from "./pages/dashboard/AdminDashboard";
import StaffDashboard from "./pages/dashboard/StaffDashboard";
import PharmacistDashboard from "./pages/dashboard/PharmacistDashboard";

import ProtectedRoute from "./routes/ProtectedRoutes";

import MedicineList from "./pages/medicines/MedicineList";
import BatchList from "./pages/batches/BatchList";
import InventoryDashboard from "./pages/inventory/InventoryDashboard";
import StockIn from "./pages/inventory/StockIn";
import StockOut from "./pages/inventory/StockOut";
import Adjustment from "./pages/inventory/Adjustment";
import StockHistory from "./pages/inventory/StockHistory";
import UserList from "./pages/users/UserList";

// Redirect root "/" based on login status and role
function HomeRedirect() {
  const token = localStorage.getItem("token");
  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === "admin") return <Navigate to="/admin/dashboard" replace />;
  if (user.role === "pharmacist") return <Navigate to="/pharmacist/dashboard" replace />;
  return <Navigate to="/staff/dashboard" replace />;
}

function App() {
  return (
    <Routes>
      {/* Root */}
      <Route path="/" element={<HomeRedirect />} />

      {/* Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Dashboards */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/pharmacist/dashboard"
        element={
          <ProtectedRoute allowedRoles={["pharmacist"]}>
            <PharmacistDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/staff/dashboard"
        element={
          <ProtectedRoute allowedRoles={["staff"]}>
            <StaffDashboard />
          </ProtectedRoute>
        }
      />

      {/* Medicines */}
      <Route
        path="/medicines"
        element={
          <ProtectedRoute allowedRoles={["admin", "pharmacist", "staff"]}>
            <MedicineList />
          </ProtectedRoute>
        }
      />

      {/* Batches */}
      <Route
        path="/batches"
        element={
          <ProtectedRoute allowedRoles={["admin", "pharmacist", "staff"]}>
            <BatchList />
          </ProtectedRoute>
        }
      />

      {/* Inventory */}
      <Route
        path="/inventory"
        element={
          <ProtectedRoute allowedRoles={["admin", "pharmacist", "staff"]}>
            <InventoryDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/inventory/stock-in"
        element={
          <ProtectedRoute allowedRoles={["admin", "pharmacist", "staff"]}>
            <StockIn />
          </ProtectedRoute>
        }
      />

      <Route
        path="/inventory/stock-out"
        element={
          <ProtectedRoute allowedRoles={["admin", "pharmacist", "staff"]}>
            <StockOut />
          </ProtectedRoute>
        }
      />

      <Route
        path="/inventory/adjustment"
        element={
          <ProtectedRoute allowedRoles={["admin", "pharmacist"]}>
            <Adjustment />
          </ProtectedRoute>
        }
      />

      {/* Stock History */}
      <Route
        path="/stock-history"
        element={
          <ProtectedRoute allowedRoles={["admin", "pharmacist", "staff"]}>
            <StockHistory />
          </ProtectedRoute>
        }
      />

      {/* Admin Users */}
      <Route
        path="/users"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <UserList />
          </ProtectedRoute>
        }
      />

      {/* Catch all unknown paths */}
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

export default App;
