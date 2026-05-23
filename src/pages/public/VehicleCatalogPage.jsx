import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import apiClient from "../../api/apiClient";
import FormInput from "../../components/FormInput";
import VehicleCard from "../../components/VehicleCard";
import { vehicleTypes } from "../../utils/constants";

const formatSearchDate = (value) => {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
};

function VehicleCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [vehicles, setVehicles] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [isBrandFilterOpen, setIsBrandFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    maxPrice: "",
    brands: [],
  });
  const selectedLocation = searchParams.get("location") || "";
  const pickupDate = searchParams.get("pickupDate");
  const dropDate = searchParams.get("dropDate");
  const dateSummary = pickupDate && dropDate ? `${formatSearchDate(pickupDate)} to ${formatSearchDate(dropDate)}` : "";

  useEffect(() => {
    const loadVehicles = async () => {
      if (!selectedLocation) {
        setVehicles([]);
        return;
      }

      try {
        const response = await apiClient.get("/vehicles/available", {
          params: { location: selectedLocation },
        });
        setVehicles(response.data);
        setLoadError("");
      } catch {
        setVehicles([]);
        setLoadError("Unable to load vehicles from the backend right now.");
      }
    };

    loadVehicles();
  }, [selectedLocation]);

  useEffect(() => {
    const loadLocations = async () => {
      try {
        const response = await apiClient.get("/locations");
        setLocations(response.data);
        if (!selectedLocation && response.data.length > 0) {
          const nextParams = new URLSearchParams();
          if (pickupDate) {
            nextParams.set("pickupDate", pickupDate);
          }
          if (dropDate) {
            nextParams.set("dropDate", dropDate);
          }
          nextParams.set("location", response.data[0].name);
          setSearchParams(nextParams, { replace: true });
        }
      } catch {
        setLocations([]);
      }
    };

    loadLocations();
  }, [dropDate, pickupDate, selectedLocation, setSearchParams]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const query = filters.search.toLowerCase();
      const matchesSearch =
        vehicle.brand.toLowerCase().includes(query) ||
        vehicle.model.toLowerCase().includes(query) ||
        (vehicle.registrationNumber || "").toLowerCase().includes(query) ||
        (vehicle.vehicleCode || "").toLowerCase().includes(query) ||
        (vehicle.name || "").toLowerCase().includes(query);
      const category = vehicle.category || vehicle.type;
      const dailyPrice = vehicle.dailyRentalPrice || vehicle.dailyRate;
      const matchesType = !filters.type || category === filters.type;
      const matchesPrice = !filters.maxPrice || Number(dailyPrice) <= Number(filters.maxPrice);
      const matchesBrand = filters.brands.length === 0 || filters.brands.includes(vehicle.brand);
      return matchesSearch && matchesType && matchesPrice && matchesBrand;
    });
  }, [vehicles, filters]);

  const brands = useMemo(() => {
    return [...new Set(vehicles.map((vehicle) => vehicle.brand).filter(Boolean))].sort((first, second) =>
      first.localeCompare(second)
    );
  }, [vehicles]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const handleBrandChange = (event) => {
    const { value, checked } = event.target;
    setFilters((current) => ({
      ...current,
      brands: checked ? [...current.brands, value] : current.brands.filter((brand) => brand !== value),
    }));
  };

  const handleLocationChange = (event) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("location", event.target.value);
    setFilters((current) => ({ ...current, brands: [] }));
    setSearchParams(nextParams);
  };

  return (
    <div className="catalog-layout">
      <aside className="filter-panel">
        <div className="filter-section search-details">
          <h3>Search Details</h3>
          <label className="form-group">
            <span>Location</span>
            <select className="form-control" value={selectedLocation} onChange={handleLocationChange} disabled={locations.length === 0}>
              {locations.map((location) => (
                <option key={location.id} value={location.name}>
                  {location.name}
                </option>
              ))}
            </select>
          </label>
          {dateSummary && <p>{dateSummary}</p>}
        </div>

        <div className="form-grid filter-section">
          <div className="form-full">
            <FormInput
              label="Search"
              name="search"
              value={filters.search}
              onChange={handleChange}
              placeholder="Brand, model, or plate"
            />
          </div>
          <div className="form-full">
            <FormInput
              label="Vehicle Type"
              name="type"
              type="select"
              value={filters.type}
              onChange={handleChange}
              options={vehicleTypes}
            />
          </div>
          <div className="form-full">
            <FormInput
              label="Max Daily Rate"
              name="maxPrice"
              type="number"
              value={filters.maxPrice}
              onChange={handleChange}
              placeholder="Maximum rate"
            />
          </div>
        </div>

        <div className="filter-section">
          <button
            type="button"
            className="filter-collapse-button"
            aria-expanded={isBrandFilterOpen}
            onClick={() => setIsBrandFilterOpen((current) => !current)}
          >
            <span>Brands</span>
            <span className="material-symbols-outlined">{isBrandFilterOpen ? "expand_less" : "expand_more"}</span>
          </button>
          {isBrandFilterOpen && (
            <div className="checkbox-stack">
              {brands.length === 0 && <p>No brands available yet.</p>}
              {brands.map((brand) => (
                <label className="checkbox-row" key={brand}>
                  <input type="checkbox" value={brand} checked={filters.brands.includes(brand)} onChange={handleBrandChange} />
                  <span>{brand}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </aside>

      <main className="page-stack">
        <div className="toolbar-row">
          <div>
            <h1>Explore Fleet</h1>
            <p>{filteredVehicles.length} vehicles match your search.</p>
          </div>
          <select className="inline-select" aria-label="Sort vehicles">
            <option>Recommended</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
          </select>
        </div>

        <section className="vehicle-grid">
          {filteredVehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </section>
        {loadError && <div className="empty-state">{loadError}</div>}
        {!loadError && filteredVehicles.length === 0 && <div className="empty-state">No vehicles match your search.</div>}
      </main>
    </div>
  );
}

export default VehicleCatalogPage;
