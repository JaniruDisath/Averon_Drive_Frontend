import { useEffect, useMemo, useState } from "react";
import apiClient from "../../api/apiClient";
import FormInput from "../../components/FormInput";
import VehicleCard from "../../components/VehicleCard";
import { demoVehicles } from "../../utils/demoData";
import { vehicleTypes } from "../../utils/constants";

function VehicleCatalogPage() {
  const [vehicles, setVehicles] = useState(demoVehicles);
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    maxPrice: "",
  });

  useEffect(() => {
    const loadVehicles = async () => {
      try {
        const response = await apiClient.get("/vehicles");
        setVehicles(response.data.length ? response.data : demoVehicles);
      } catch {
        setVehicles(demoVehicles);
      }
    };

    loadVehicles();
  }, []);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((vehicle) => {
      const query = filters.search.toLowerCase();
      const matchesSearch =
        vehicle.brand.toLowerCase().includes(query) ||
        vehicle.model.toLowerCase().includes(query) ||
        (vehicle.name || "").toLowerCase().includes(query);
      const matchesType = !filters.type || vehicle.type === filters.type;
      const matchesPrice = !filters.maxPrice || Number(vehicle.dailyRate) <= Number(filters.maxPrice);
      return matchesSearch && matchesType && matchesPrice;
    });
  }, [vehicles, filters]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  return (
    <div className="catalog-layout">
      <aside className="filter-panel">
        <div>
          <h3>Search Details</h3>
          <p>Colombo City Branch</p>
          <p>18 Jun 2026, 10:00 AM to 21 Jun 2026, 10:00 AM</p>
        </div>

        <div className="form-grid">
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
              placeholder="Rs. 50,000"
            />
          </div>
        </div>

        <div>
          <h3>Popular Brands</h3>
          {["Toyota", "Honda", "Nissan"].map((brand) => (
            <label className="checkbox-row" key={brand}>
              <input type="checkbox" readOnly />
              <span>{brand}</span>
            </label>
          ))}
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
      </main>
    </div>
  );
}

export default VehicleCatalogPage;
