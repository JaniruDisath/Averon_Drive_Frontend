import { useEffect, useState } from "react";
import apiClient, { getErrorMessage } from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import { formatCurrency, formatDate } from "../../utils/formatters";

function BookingManagementPage() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  const loadBookings = async () => {
    try {
      const response = await apiClient.get("/bookings");
      setBookings(response.data);
    } catch (loadError) {
      setBookings([]);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleStatusUpdate = async (bookingId, status) => {
    setError("");

    try {
      await apiClient.patch(`/bookings/${bookingId}/status`, { status });
      loadBookings();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update booking status."));
    }
  };

  const columns = [
    { header: "Customer", render: (row) => row.customer.fullName },
    { header: "Vehicle", render: (row) => row.vehicle.name },
    { header: "Start Date", render: (row) => formatDate(row.startDate) },
    { header: "End Date", render: (row) => formatDate(row.endDate) },
    { header: "Amount", render: (row) => formatCurrency(row.totalAmount) },
    { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
    {
      header: "Actions",
      render: (row) => (
        <div className="table-actions">
          {row.status === "PENDING" && (
            <>
              <button type="button" className="button small-button" onClick={() => handleStatusUpdate(row.id, "APPROVED")}>
                Approve
              </button>
              <button type="button" className="button small-button warning-button" onClick={() => handleStatusUpdate(row.id, "REJECTED")}>
                Reject
              </button>
            </>
          )}
          {row.status === "APPROVED" && (
            <button type="button" className="button small-button" onClick={() => handleStatusUpdate(row.id, "ACTIVE")}>
              Mark Active
            </button>
          )}
          {row.status === "ACTIVE" && (
            <button type="button" className="button small-button" onClick={() => handleStatusUpdate(row.id, "RETURNED")}>
              Mark Returned
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Booking Management"
      subtitle="Approve, reject, and progress the booking workflow."
    >
      {error && <div className="alert error-alert">{error}</div>}
      <section className="panel">
        <DataTable columns={columns} rows={bookings} />
      </section>
    </DashboardLayout>
  );
}

export default BookingManagementPage;
