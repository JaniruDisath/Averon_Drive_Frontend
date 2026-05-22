import { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import SummaryCard from "../../components/SummaryCard";

function ManagerDashboard() {
  const [dashboard, setDashboard] = useState({
    totalVehicles: 0,
    availableVehicles: 0,
    activeBookings: 0,
    pendingApprovals: 0,
    pendingMaintenance: 0,
  });

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await apiClient.get("/reports/dashboard");
        setDashboard(response.data);
      } catch (error) {
        setDashboard({
          totalVehicles: 0,
          availableVehicles: 0,
          activeBookings: 0,
          pendingApprovals: 0,
          pendingMaintenance: 0,
        });
      }
    };

    loadDashboard();
  }, []);

  return (
    <DashboardLayout
      title="Manager Dashboard"
      subtitle="Quick overview of fleet availability, booking load, and pending work."
    >
      <div className="summary-grid">
        <SummaryCard title="Total Vehicles" value={dashboard.totalVehicles} caption="Fleet size in the system" />
        <SummaryCard title="Available Vehicles" value={dashboard.availableVehicles} caption="Ready for immediate booking" />
        <SummaryCard title="Active Bookings" value={dashboard.activeBookings} caption="Currently ongoing rentals" />
        <SummaryCard title="Pending Approvals" value={dashboard.pendingApprovals} caption="Waiting for front desk action" />
        <SummaryCard title="Maintenance Pending" value={dashboard.pendingMaintenance} caption="Open service work entries" />
      </div>
    </DashboardLayout>
  );
}

export default ManagerDashboard;
