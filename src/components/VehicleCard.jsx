import { Link } from "react-router-dom";
import { formatCurrency, formatLabel } from "../utils/formatters";
import StatusBadge from "./StatusBadge";

function VehicleCard({ vehicle }) {
  const vehicleName = vehicle.name || `${vehicle.brand} ${vehicle.model}`;
  const isAvailable = vehicle.status === "AVAILABLE";

  return (
    <article className="vehicle-card">
      <div className="vehicle-card-image-wrap">
        <img
          src={vehicle.imageUrl || "https://placehold.co/600x400?text=Averon+Drive"}
          alt={vehicleName}
          className="vehicle-card-image"
        />
        <StatusBadge value={vehicle.status} />
      </div>
      <div className="vehicle-card-body">
        <div className="vehicle-card-top">
          <div>
            <h3>{vehicleName}</h3>
            <p>{formatLabel(vehicle.type)} rental</p>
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
            <strong>{formatCurrency(vehicle.dailyRate)}</strong>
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
