import { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import DataTable from "../../components/DataTable";
import SummaryCard from "../../components/SummaryCard";
import { formatCurrency } from "../../utils/formatters";

function ReportsPage() {
  const [dashboard, setDashboard] = useState(null);
  const [bookingReport, setBookingReport] = useState([]);
  const [revenue, setRevenue] = useState(null);
  const [utilization, setUtilization] = useState([]);

  useEffect(() => {
    const loadReports = async () => {
      try {
        const [dashboardResponse, bookingResponse, revenueResponse, utilizationResponse] =
          await Promise.all([
            apiClient.get("/reports/dashboard"),
            apiClient.get("/reports/bookings"),
            apiClient.get("/reports/revenue"),
            apiClient.get("/reports/utilization"),
          ]);

        setDashboard(dashboardResponse.data);
        setBookingReport(bookingResponse.data);
        setRevenue(revenueResponse.data);
        setUtilization(utilizationResponse.data);
      } catch (error) {
        setDashboard(null);
        setBookingReport([]);
        setRevenue(null);
        setUtilization([]);
      }
    };

    loadReports();
  }, []);

  return (
    <DashboardLayout
      title="Reports"
      subtitle="Booking status, revenue summary, and vehicle utilization in simple report form."
    >
      <div className="summary-grid">
        <SummaryCard title="Total Vehicles" value={dashboard?.totalVehicles || 0} caption="From dashboard summary" />
        <SummaryCard title="Pending Approvals" value={dashboard?.pendingApprovals || 0} caption="Bookings waiting for action" />
        <SummaryCard title="Booking Revenue" value={formatCurrency(revenue?.totalBookingRevenue)} caption="Reservation total value" />
        <SummaryCard title="Paid Revenue" value={formatCurrency(revenue?.totalPaidAmount)} caption="Payments marked as paid" />
      </div>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Booking Status Report</h2>
            <p>Number of bookings in each workflow stage.</p>
          </div>
        </div>
        <DataTable
          columns={[
            { header: "Status", accessor: "label" },
            { header: "Count", accessor: "count" },
          ]}
          rows={bookingReport}
        />
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Revenue Summary</h2>
            <p>Simple financial overview from bookings and payment records.</p>
          </div>
        </div>
        <div className="detail-grid">
          <div>
            <span>Total Booking Revenue</span>
            <strong>{formatCurrency(revenue?.totalBookingRevenue)}</strong>
          </div>
          <div>
            <span>Total Paid Amount</span>
            <strong>{formatCurrency(revenue?.totalPaidAmount)}</strong>
          </div>
          <div>
            <span>Outstanding Amount</span>
            <strong>{formatCurrency(revenue?.totalOutstandingAmount)}</strong>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Vehicle Utilization Report</h2>
            <p>See which vehicles have the highest booking activity.</p>
          </div>
        </div>
        <DataTable
          columns={[
            { header: "Registration", accessor: "registrationNumber" },
            { header: "Vehicle", accessor: "vehicleName" },
            { header: "Status", accessor: "status" },
            { header: "Total Bookings", accessor: "totalBookings" },
          ]}
          rows={utilization}
        />
      </section>
    </DashboardLayout>
  );
}

export default ReportsPage;
