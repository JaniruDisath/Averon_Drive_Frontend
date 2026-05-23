import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import apiClient, { getErrorMessage } from "../../api/apiClient";
import FormInput from "../../components/FormInput";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { formatCurrency, formatDate, formatLabel } from "../../utils/formatters";

const toDateInputValue = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const addDays = (dateValue, days) => {
  const date = new Date(`${dateValue}T00:00:00`);
  date.setDate(date.getDate() + days);
  return toDateInputValue(date);
};

const createInitialBookingForm = () => {
  const startDate = toDateInputValue(new Date());
  return {
    startDate,
    endDate: addDays(startDate, 1),
    pickupNotes: "",
  };
};

function VehicleDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [isLoadingVehicle, setIsLoadingVehicle] = useState(true);
  const [bookingForm, setBookingForm] = useState(createInitialBookingForm);
  const [imageFailed, setImageFailed] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadVehicle = async () => {
      setIsLoadingVehicle(true);
      setImageFailed(false);
      setError("");
      try {
        const response = await apiClient.get(`/vehicles/${id}`);
        setVehicle(response.data);
      } catch (requestError) {
        setVehicle(null);
        setError(getErrorMessage(requestError, "Unable to load vehicle details from the backend."));
      } finally {
        setIsLoadingVehicle(false);
      }
    };

    loadVehicle();
  }, [id]);

  const rentalDays = useMemo(() => {
    if (!bookingForm.startDate || !bookingForm.endDate) {
      return 1;
    }

    const start = new Date(bookingForm.startDate);
    const end = new Date(bookingForm.endDate);
    const diff = Math.ceil((end - start) / 86400000);
    return Number.isFinite(diff) && diff > 0 ? diff : 1;
  }, [bookingForm.endDate, bookingForm.startDate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setBookingForm((current) => {
      if (name === "startDate") {
        const startDate = value;
        const minimumEndDate = addDays(startDate, 1);
        return {
          ...current,
          startDate,
          endDate: current.endDate < minimumEndDate ? minimumEndDate : current.endDate,
        };
      }

      if (name === "endDate") {
        const minimumEndDate = addDays(current.startDate, 1);
        return { ...current, endDate: value < minimumEndDate ? minimumEndDate : value };
      }

      return { ...current, [name]: value };
    });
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
      setBookingForm(createInitialBookingForm());
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Booking request failed."));
    }
  };

  if (isLoadingVehicle) {
    return <div className="page-loader">Loading vehicle details...</div>;
  }

  if (!vehicle) {
    return (
      <div className="empty-state">
        <p>{error || "Vehicle not found."}</p>
        <Link to="/vehicles" className="button primary-button">
          Back to Fleet
        </Link>
      </div>
    );
  }

  const vehicleName = vehicle.name || `${vehicle.brand} ${vehicle.model}`;
  const subtotal = Number(vehicle.dailyRate) * rentalDays;
  const locationName = vehicle.location || "Branch";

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
          {vehicle.imageUrl && !imageFailed ? (
            <img
              src={vehicle.imageUrl}
              alt={vehicleName}
              className="detail-image"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="vehicle-image-placeholder detail-image-placeholder" aria-label={`${vehicleName} image not available`}>
              <span className="material-symbols-outlined">directions_car</span>
            </div>
          )}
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
              <strong>{locationName}</strong>
              <p>{formatDate(bookingForm.startDate)}</p>
            </div>
          </div>
          <div className="route-item">
            <span className="material-symbols-outlined">flight_takeoff</span>
            <div>
              <span className="label-caps">Return</span>
              <strong>{locationName}</strong>
              <p>{formatDate(bookingForm.endDate)}</p>
            </div>
          </div>
        </div>

        <div className="detail-grid">
          <div>
            <span>{formatCurrency(vehicle.dailyRate)} x {rentalDays} days</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
          <div>
            <span>Total Estimate</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>
        </div>

        {message && <div className="alert success-alert">{message}</div>}
        {error && <div className="alert error-alert">{error}</div>}

        {user?.role === "CUSTOMER" ? (
          <form className="form-grid" onSubmit={handleBooking}>
            <FormInput
              label="Start Date"
              name="startDate"
              type="date"
              value={bookingForm.startDate}
              onChange={handleChange}
              min={toDateInputValue(new Date())}
              required
            />
            <FormInput
              label="End Date"
              name="endDate"
              type="date"
              value={bookingForm.endDate}
              onChange={handleChange}
              min={addDays(bookingForm.startDate, 1)}
              required
            />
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
