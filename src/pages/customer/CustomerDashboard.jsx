import { useEffect, useMemo, useState } from "react";
import apiClient from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import SummaryCard from "../../components/SummaryCard";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import { formatCurrency, formatDate } from "../../utils/formatters";

function CustomerDashboard() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const loadBookings = async () => {
      try {
        const response = await apiClient.get("/bookings/my");
        setBookings(response.data);
      } catch (error) {
        setBookings([]);
      }
    };

    loadBookings();
  }, []);

  const summary = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      total: bookings.length,
      upcoming: bookings.filter((booking) => booking.startDate >= today).length,
      active: bookings.filter((booking) => booking.status === "ACTIVE").length,
      spent: bookings.reduce((sum, booking) => sum + Number(booking.totalAmount), 0),
    };
  }, [bookings]);

  const columns = [
    { header: "Vehicle", render: (row) => row.vehicle.name },
    { header: "Start Date", render: (row) => formatDate(row.startDate) },
    { header: "End Date", render: (row) => formatDate(row.endDate) },
    { header: "Amount", render: (row) => formatCurrency(row.totalAmount) },
    { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
  ];

  return (
    <DashboardLayout
      title="Customer Dashboard"
      subtitle="Track upcoming reservations and review your booking history."
    >
      <div className="summary-grid">
        <SummaryCard title="Total Bookings" value={summary.total} caption="All reservations linked to your account" />
        <SummaryCard title="Upcoming" value={summary.upcoming} caption="Trips starting today or later" />
        <SummaryCard title="Active Rentals" value={summary.active} caption="Currently in progress" />
        <SummaryCard title="Booking Value" value={formatCurrency(summary.spent)} caption="Total reservation amount" />
      </div>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Recent Bookings</h2>
            <p>Your latest reservations are shown below.</p>
          </div>
        </div>
        <DataTable columns={columns} rows={bookings.slice(0, 5)} />
      </section>
    </DashboardLayout>
  );
}

export default CustomerDashboard;
