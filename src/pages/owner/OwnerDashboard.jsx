import { useEffect, useMemo, useState } from "react";
import apiClient from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import DataTable from "../../components/DataTable";
import SummaryCard from "../../components/SummaryCard";
import { formatCurrency } from "../../utils/formatters";

function OwnerDashboard() {
  const [revenue, setRevenue] = useState({
    totalBookingRevenue: 0,
    totalPaidAmount: 0,
    totalOutstandingAmount: 0,
  });
  const [utilization, setUtilization] = useState([]);
  const [maintenance, setMaintenance] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [revenueResponse, utilizationResponse, maintenanceResponse] = await Promise.all([
          apiClient.get("/reports/revenue"),
          apiClient.get("/reports/utilization"),
          apiClient.get("/maintenance"),
        ]);
        setRevenue(revenueResponse.data);
        setUtilization(utilizationResponse.data);
        setMaintenance(maintenanceResponse.data);
      } catch (error) {
        setRevenue({
          totalBookingRevenue: 0,
          totalPaidAmount: 0,
          totalOutstandingAmount: 0,
        });
        setUtilization([]);
        setMaintenance([]);
      }
    };

    loadData();
  }, []);

  const maintenanceCost = useMemo(
    () => maintenance.reduce((sum, item) => sum + Number(item.cost), 0),
    [maintenance]
  );

  return (
    <DashboardLayout
      title="Owner Dashboard"
      subtitle="Business-level view of revenue, fleet utilization, and maintenance cost."
    >
      <div className="summary-grid">
        <SummaryCard title="Booking Revenue" value={formatCurrency(revenue.totalBookingRevenue)} caption="Total value of bookings" />
        <SummaryCard title="Paid Revenue" value={formatCurrency(revenue.totalPaidAmount)} caption="Payments received so far" />
        <SummaryCard title="Outstanding" value={formatCurrency(revenue.totalOutstandingAmount)} caption="Still not fully paid" />
        <SummaryCard title="Maintenance Cost" value={formatCurrency(maintenanceCost)} caption="Total recorded service cost" />
      </div>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Fleet Utilization</h2>
            <p>Vehicles sorted by booking activity.</p>
          </div>
        </div>
        <DataTable
          columns={[
            { header: "Registration", accessor: "registrationNumber" },
            { header: "Vehicle", accessor: "vehicleName" },
            { header: "Current Status", accessor: "status" },
            { header: "Bookings", accessor: "totalBookings" },
          ]}
          rows={utilization.slice(0, 5)}
        />
      </section>
    </DashboardLayout>
  );
}

export default OwnerDashboard;
