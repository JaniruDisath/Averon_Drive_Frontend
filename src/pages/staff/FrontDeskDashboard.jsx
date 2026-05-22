import { useEffect, useMemo, useState } from "react";
import apiClient, { getErrorMessage } from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import DataTable from "../../components/DataTable";
import FormInput from "../../components/FormInput";
import StatusBadge from "../../components/StatusBadge";
import SummaryCard from "../../components/SummaryCard";
import { formatDate } from "../../utils/formatters";

const initialForm = {
  customerId: "",
  vehicleId: "",
  startDate: "",
  endDate: "",
  pickupNotes: "",
};

function FrontDeskDashboard() {
  const [bookings, setBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [bookingResponse, vehicleResponse, userResponse] = await Promise.all([
        apiClient.get("/bookings"),
        apiClient.get("/vehicles/available"),
        apiClient.get("/users"),
      ]);
      setBookings(bookingResponse.data);
      setVehicles(vehicleResponse.data);
      setUsers(userResponse.data.filter((user) => user.role === "CUSTOMER"));
    } catch (loadError) {
      setBookings([]);
      setVehicles([]);
      setUsers([]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await apiClient.post("/bookings", formData);
      setMessage("Walk-in booking created successfully.");
      setFormData(initialForm);
      loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to create booking."));
    }
  };

  const pendingBookings = useMemo(
    () => bookings.filter((booking) => booking.status === "PENDING"),
    [bookings]
  );

  const columns = [
    { header: "Customer", render: (row) => row.customer.fullName },
    { header: "Vehicle", render: (row) => row.vehicle.name },
    { header: "Start Date", render: (row) => formatDate(row.startDate) },
    { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
  ];

  return (
    <DashboardLayout
      title="Front Desk Dashboard"
      subtitle="Track pending online bookings and create walk-in reservations."
    >
      <div className="summary-grid">
        <SummaryCard title="Pending Bookings" value={pendingBookings.length} caption="Waiting for desk review" />
        <SummaryCard title="Available Vehicles" value={vehicles.length} caption="Ready for reservation today" />
        <SummaryCard title="Customers" value={users.length} caption="Registered customer accounts" />
      </div>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Create Walk-in Booking</h2>
            <p>Front desk staff can place a reservation on behalf of a customer.</p>
          </div>
        </div>

        {message && <div className="alert success-alert">{message}</div>}
        {error && <div className="alert error-alert">{error}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          <FormInput
            label="Customer"
            name="customerId"
            type="select"
            value={formData.customerId}
            onChange={handleChange}
            options={users.map((user) => ({ value: user.id, label: `${user.fullName} (${user.email})` }))}
            required
          />
          <FormInput
            label="Vehicle"
            name="vehicleId"
            type="select"
            value={formData.vehicleId}
            onChange={handleChange}
            options={vehicles.map((vehicle) => ({ value: vehicle.id, label: `${vehicle.brand} ${vehicle.model}` }))}
            required
          />
          <FormInput label="Start Date" name="startDate" type="date" value={formData.startDate} onChange={handleChange} required />
          <FormInput label="End Date" name="endDate" type="date" value={formData.endDate} onChange={handleChange} required />
          <div className="form-full">
            <FormInput
              label="Pickup Notes"
              name="pickupNotes"
              type="textarea"
              value={formData.pickupNotes}
              onChange={handleChange}
            />
          </div>
          <button type="submit" className="button primary-button">
            Create Booking
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Pending Online Bookings</h2>
            <p>These reservations need attention from the front desk.</p>
          </div>
        </div>
        <DataTable columns={columns} rows={pendingBookings} />
      </section>
    </DashboardLayout>
  );
}

export default FrontDeskDashboard;
