import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import apiClient, { getErrorMessage } from "../../api/apiClient";
import FormInput from "../../components/FormInput";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { demoVehicles } from "../../utils/demoData";
import { formatCurrency, formatLabel } from "../../utils/formatters";

const initialBookingForm = {
  startDate: "2026-06-18",
  endDate: "2026-06-21",
  pickupNotes: "",
};

function VehicleDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [bookingForm, setBookingForm] = useState(initialBookingForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadVehicle = async () => {
      try {
        const response = await apiClient.get(`/vehicles/${id}`);
        setVehicle(response.data);
      } catch {
        setVehicle(demoVehicles.find((item) => item.id === Number(id)) || demoVehicles[2]);
      }
    };

    loadVehicle();
  }, [id]);

  const rentalDays = useMemo(() => {
    if (!bookingForm.startDate || !bookingForm.endDate) {
      return 3;
    }

    const start = new Date(bookingForm.startDate);
    const end = new Date(bookingForm.endDate);
    const diff = Math.ceil((end - start) / 86400000);
    return Number.isFinite(diff) && diff > 0 ? diff : 3;
  }, [bookingForm.endDate, bookingForm.startDate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setBookingForm((current) => ({ ...current, [name]: value }));
  };

  const handleBooking = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await apiClient.post("/bookings", {
        vehicleId: Number(id),
        ...bookingForm,
      });
      setMessage("Booking request submitted successfully.");
      setBookingForm(initialBookingForm);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Booking request failed."));
    }
  };

  if (!vehicle) {
    return <div className="page-loader">Loading vehicle details...</div>;
  }

  const vehicleName = vehicle.name || `${vehicle.brand} ${vehicle.model}`;
  const subtotal = Number(vehicle.dailyRate) * rentalDays;
  const fees = 2000;

  return (
    <div className="detail-layout">
      <main className="detail-main">
        <nav className="chip-row" aria-label="Breadcrumb">
          <Link to="/" className="text-link">
            Home
          </Link>
          <span className="chip">Fleet</span>
          <span className="chip">{vehicleName}</span>
        </nav>

        <section>
          <h1>{vehicleName}</h1>
          <p>Premium {formatLabel(vehicle.type)} • {vehicle.registrationNumber}</p>
        </section>

        <div className="detail-gallery">
          <img src={vehicle.imageUrl || "https://placehold.co/900x600?text=Averon+Drive"} alt={vehicleName} className="detail-image" />
        </div>

        <div className="chip-row">
          <span className="chip">
            <span className="material-symbols-outlined">directions_car</span>
            {formatLabel(vehicle.type)}
          </span>
          <span className="chip">
            <span className="material-symbols-outlined">local_gas_station</span>
            {formatLabel(vehicle.fuelType)}
          </span>
          <span className="chip">
            <span className="material-symbols-outlined">settings</span>
            {formatLabel(vehicle.transmission)}
          </span>
          <span className="chip">
            <span className="material-symbols-outlined">group</span>
            {vehicle.seatingCapacity} seats
          </span>
          <StatusBadge value={vehicle.status} />
        </div>

        <section className="panel">
          <h2>About this vehicle</h2>
          <p>{vehicle.description}</p>
          <div className="detail-grid">
            <div>
              <span>License Required</span>
              <strong>Valid for 1+ year</strong>
            </div>
            <div>
              <span>Payment</span>
              <strong>Pay at branch</strong>
            </div>
            <div>
              <span>Approval</span>
              <strong>Staff review</strong>
            </div>
          </div>
        </section>
      </main>

      <aside className="booking-card">
        <div className="booking-price">
          <strong>{formatCurrency(vehicle.dailyRate)}</strong>
          <span>/ day</span>
        </div>

        <div className="route-summary">
          <div className="route-item">
            <span className="material-symbols-outlined">flight_land</span>
            <div>
              <span className="label-caps">Pick-up</span>
              <strong>Colombo City Branch</strong>
              <p>18 Jun 2026, 10:00 AM</p>
            </div>
          </div>
          <div className="route-item">
            <span className="material-symbols-outlined">flight_takeoff</span>
            <div>
              <span className="label-caps">Return</span>
              <strong>Colombo City Branch</strong>
              <p>21 Jun 2026, 10:00 AM</p>
            </div>
          </div>
        </div>

        <div className="detail-grid">
          <div>
            <span>{formatCurrency(vehicle.dailyRate)} x {rentalDays} days</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
          <div>
            <span>Taxes & Fees</span>
            <strong>{formatCurrency(fees)}</strong>
          </div>
          <div>
            <span>Total Estimate</span>
            <strong>{formatCurrency(subtotal + fees)}</strong>
          </div>
        </div>

        {message && <div className="alert success-alert">{message}</div>}
        {error && <div className="alert error-alert">{error}</div>}

        {user?.role === "CUSTOMER" ? (
          <form className="form-grid" onSubmit={handleBooking}>
            <FormInput label="Start Date" name="startDate" type="date" value={bookingForm.startDate} onChange={handleChange} required />
            <FormInput label="End Date" name="endDate" type="date" value={bookingForm.endDate} onChange={handleChange} required />
            <div className="form-full">
              <FormInput
                label="Pickup Notes"
                name="pickupNotes"
                type="textarea"
                value={bookingForm.pickupNotes}
                onChange={handleChange}
                placeholder="Any special requirement"
                rows={3}
              />
            </div>
            <button type="submit" className="button primary-button form-full">
              Continue to Booking
            </button>
          </form>
        ) : (
          <div className="empty-state">
            <p>You will not be charged yet. Log in as a customer to submit a booking request.</p>
            <Link to="/login" className="button primary-button">
              Go to Login
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}

export default VehicleDetailsPage;
