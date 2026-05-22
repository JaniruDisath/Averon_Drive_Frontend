import { useEffect, useState } from "react";
import apiClient, { getErrorMessage } from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import { formatCurrency, formatDate } from "../../utils/formatters";

function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadBookings = async () => {
    try {
      const response = await apiClient.get("/bookings/my");
      setBookings(response.data);
    } catch (loadError) {
      setBookings([]);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    setError("");
    setMessage("");

    try {
      await apiClient.delete(`/bookings/${bookingId}`);
      setMessage("Booking cancelled successfully.");
      loadBookings();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to cancel the booking."));
    }
  };

  const columns = [
    { header: "Vehicle", render: (row) => row.vehicle.name },
    { header: "Start Date", render: (row) => formatDate(row.startDate) },
    { header: "End Date", render: (row) => formatDate(row.endDate) },
    { header: "Amount", render: (row) => formatCurrency(row.totalAmount) },
    { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
    {
      header: "Actions",
      render: (row) =>
        row.status === "PENDING" || row.status === "APPROVED" ? (
          <button type="button" className="button small-button" onClick={() => handleCancel(row.id)}>
            Cancel
          </button>
        ) : (
          <span className="table-muted">No action</span>
        ),
    },
  ];

  return (
    <DashboardLayout
      title="My Bookings"
      subtitle="View all customer bookings and cancel a pending or approved reservation."
    >
      {message && <div className="alert success-alert">{message}</div>}
      {error && <div className="alert error-alert">{error}</div>}
      <section className="panel">
        <DataTable columns={columns} rows={bookings} />
      </section>
    </DashboardLayout>
  );
}

export default MyBookingsPage;
