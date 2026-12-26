import { Navigate } from "react-router-dom";

// Helper to safely read logged-in user
function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

// Helper to get dashboard path by role
function getDashboardPath(role) {
  if (role === "admin") return "/admin/dashboard";
  if (role === "pharmacist") return "/pharmacist/dashboard";
  if (role === "staff") return "/staff/dashboard";
  return "/login";
}

function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const user = getUser();

  // Check login
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Check user role
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return children;
}

export default ProtectedRoute;
