import { Link } from "react-router-dom";
import { useState } from "react";
import { formatCurrency, formatLabel } from "../utils/formatters";
import StatusBadge from "./StatusBadge";

function VehicleCard({ vehicle }) {
  const [imageFailed, setImageFailed] = useState(false);
  const vehicleName = vehicle.name || `${vehicle.brand} ${vehicle.model}`;
  const category = vehicle.category || vehicle.type;
  const dailyPrice = vehicle.dailyRentalPrice || vehicle.dailyRate;
  const isAvailable = vehicle.status === "AVAILABLE";

  return (
    <article className="vehicle-card">
      <div className="vehicle-card-image-wrap">
        {vehicle.imageUrl && !imageFailed ? (
          <img
            src={vehicle.imageUrl}
            alt={vehicle.imageAlt || vehicleName}
            className="vehicle-card-image"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="vehicle-image-placeholder" aria-label={`${vehicleName} image not available`}>
            <span className="material-symbols-outlined">directions_car</span>
          </div>
        )}
        <StatusBadge value={vehicle.status} />
      </div>
      <div className="vehicle-card-body">
        <div className="vehicle-card-top">
          <div>
            <h3>{vehicleName}</h3>
            <p>{formatLabel(category)} rental</p>
          </div>
        </div>

        <div className="chip-row">
          <span className="chip">{formatLabel(vehicle.transmission)}</span>
          <span className="chip">{formatLabel(vehicle.fuelType)}</span>
          <span className="chip">{vehicle.seatingCapacity || 5} Seats</span>
        </div>

        <p className="vehicle-card-description">
          {vehicle.description || "Reliable vehicle ready for your next trip."}
        </p>

        <div className="vehicle-card-footer">
          <div className="price-stack">
            <strong>{formatCurrency(dailyPrice)}</strong>
            <span>/ day</span>
          </div>
          <Link to={`/vehicles/${vehicle.id}`} className={`button ${isAvailable ? "primary-button" : "secondary-button"}`}>
            {isAvailable ? "Book" : "View Details"}
          </Link>
        </div>
      </div>
    </article>
  );
}

export default VehicleCard;
