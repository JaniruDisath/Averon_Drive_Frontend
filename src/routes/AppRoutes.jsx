import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import CustomerDashboard from "../pages/customer/CustomerDashboard";
import MyBookingsPage from "../pages/customer/MyBookingsPage";
import ProfilePage from "../pages/customer/ProfilePage";
import ManagerDashboard from "../pages/manager/ManagerDashboard";
import ReportsPage from "../pages/manager/ReportsPage";
import UserManagementPage from "../pages/manager/UserManagementPage";
import VehicleManagementPage from "../pages/manager/VehicleManagementPage";
import OwnerDashboard from "../pages/owner/OwnerDashboard";
import HomePage from "../pages/public/HomePage";
import LoginPage from "../pages/public/LoginPage";
import RegisterPage from "../pages/public/RegisterPage";
import VehicleCatalogPage from "../pages/public/VehicleCatalogPage";
import VehicleDetailsPage from "../pages/public/VehicleDetailsPage";
import BookingManagementPage from "../pages/staff/BookingManagementPage";
import CleanerDashboard from "../pages/staff/CleanerDashboard";
import CleaningTasksPage from "../pages/staff/CleaningTasksPage";
import FrontDeskDashboard from "../pages/staff/FrontDeskDashboard";
import InspectionPage from "../pages/staff/InspectionPage";
import MechanicDashboard from "../pages/staff/MechanicDashboard";

function RoleDashboardRedirect() {
  const { dashboardPath, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={dashboardPath} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/vehicles" element={<VehicleCatalogPage />} />
      <Route path="/vehicles/:id" element={<VehicleDetailsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<RoleDashboardRedirect />} />

      <Route element={<ProtectedRoute allowedRoles={["CUSTOMER"]} />}>
        <Route path="/customer/dashboard" element={<CustomerDashboard />} />
        <Route path="/customer/bookings" element={<MyBookingsPage />} />
        <Route path="/customer/profile" element={<ProfilePage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["FRONT_DESK", "ADMIN"]} />}>
        <Route path="/staff/front-desk" element={<FrontDeskDashboard />} />
        <Route path="/staff/bookings" element={<BookingManagementPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["MECHANIC", "ADMIN"]} />}>
        <Route path="/staff/mechanic" element={<MechanicDashboard />} />
        <Route path="/staff/inspections" element={<InspectionPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["CLEANER", "ADMIN"]} />}>
        <Route path="/staff/cleaner" element={<CleanerDashboard />} />
        <Route path="/staff/cleaning" element={<CleaningTasksPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["MANAGER", "ADMIN"]} />}>
        <Route path="/manager/dashboard" element={<ManagerDashboard />} />
        <Route path="/manager/vehicles" element={<VehicleManagementPage />} />
        <Route path="/manager/users" element={<UserManagementPage mode="staff" />} />
        <Route path="/manager/customers" element={<UserManagementPage mode="customers" />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["MANAGER", "OWNER", "ADMIN"]} />}>
        <Route path="/manager/reports" element={<ReportsPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["OWNER", "ADMIN"]} />}>
        <Route path="/owner/dashboard" element={<OwnerDashboard />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
