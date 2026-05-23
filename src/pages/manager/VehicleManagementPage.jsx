import { useEffect, useState } from "react";
import apiClient, { getErrorMessage } from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import DataTable from "../../components/DataTable";
import FormInput from "../../components/FormInput";
import StatusBadge from "../../components/StatusBadge";
import {
  fuelTypes,
  transmissionTypes,
  vehicleStatuses,
  vehicleTypes,
} from "../../utils/constants";
import { formatCurrency } from "../../utils/formatters";

const initialForm = {
  registrationNumber: "",
  brand: "",
  model: "",
  type: "",
  fuelType: "",
  transmission: "",
  seatingCapacity: "",
  dailyRate: "",
  status: "AVAILABLE",
  imageUrl: "",
  description: "",
  active: true,
};

function VehicleManagementPage() {
  const [vehicles, setVehicles] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadVehicles = async () => {
    try {
      const response = await apiClient.get("/vehicles?includeInactive=true");
      setVehicles(response.data);
    } catch (loadError) {
      setVehicles([]);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleEdit = (vehicle) => {
    setEditingId(vehicle.id);
    setFormData({
      registrationNumber: vehicle.registrationNumber,
      brand: vehicle.brand,
      model: vehicle.model,
      type: vehicle.type,
      fuelType: vehicle.fuelType,
      transmission: vehicle.transmission,
      seatingCapacity: vehicle.seatingCapacity,
      dailyRate: vehicle.dailyRate,
      status: vehicle.status,
      imageUrl: vehicle.imageUrl || "",
      description: vehicle.description || "",
      active: vehicle.active,
    });
    setIsVehicleModalOpen(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData(initialForm);
  };

  const openCreateModal = () => {
    resetForm();
    setError("");
    setMessage("");
    setIsVehicleModalOpen(true);
  };

  const closeVehicleModal = () => {
    resetForm();
    setIsVehicleModalOpen(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await apiClient.put(`/vehicles/${editingId}`, formData);
        setMessage("Vehicle updated successfully.");
      } else {
        await apiClient.post("/vehicles", formData);
        setMessage("Vehicle created successfully.");
      }
      closeVehicleModal();
      loadVehicles();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to save vehicle."));
    }
  };

  const handleDeactivate = async (vehicleId) => {
    try {
      await apiClient.delete(`/vehicles/${vehicleId}`);
      loadVehicles();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to deactivate vehicle."));
    }
  };

  const handleStatusChange = async (vehicleId, status) => {
    try {
      await apiClient.patch(`/vehicles/${vehicleId}/status`, { status });
      loadVehicles();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update vehicle status."));
    }
  };

  const columns = [
    { header: "Registration", accessor: "registrationNumber" },
    { header: "Vehicle", render: (row) => `${row.brand} ${row.model}` },
    { header: "Rate", render: (row) => formatCurrency(row.dailyRate) },
    { header: "Status", render: (row) => <StatusBadge value={row.status} /> },
    { header: "Active", render: (row) => (row.active ? "Yes" : "No") },
    {
      header: "Actions",
      render: (row) => (
        <div className="table-actions">
          <button type="button" className="button small-button" onClick={() => handleEdit(row)}>
            Edit
          </button>
          <button type="button" className="button small-button warning-button" onClick={() => handleDeactivate(row.id)}>
            Deactivate
          </button>
          <select
            className="inline-select"
            value={row.status}
            onChange={(event) => handleStatusChange(row.id, event.target.value)}
          >
            {vehicleStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout title="Vehicle Management">
      {message && <div className="alert success-alert">{message}</div>}
      {error && <div className="alert error-alert">{error}</div>}

      <div className="toolbar-row dashboard-toolbar">
        <span />
        <button type="button" className="button primary-button" onClick={openCreateModal}>
          <span className="material-symbols-outlined" aria-hidden="true">
            add
          </span>
          Add New Vehicle
        </button>
      </div>

      {isVehicleModalOpen && (
        <div className="modal-overlay" role="presentation" onMouseDown={closeVehicleModal}>
          <section
            className="modal-card vehicle-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vehicle-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2 id="vehicle-modal-title">{editingId ? "Edit Vehicle" : "Add Vehicle"}</h2>
              </div>
              <button type="button" className="icon-button modal-close-button" aria-label="Close form" onClick={closeVehicleModal}>
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form className="form-grid" onSubmit={handleSubmit}>
              <FormInput label="Registration Number" name="registrationNumber" value={formData.registrationNumber} onChange={handleChange} required />
              <FormInput label="Brand" name="brand" value={formData.brand} onChange={handleChange} required />
              <FormInput label="Model" name="model" value={formData.model} onChange={handleChange} required />
              <FormInput label="Vehicle Type" name="type" type="select" value={formData.type} onChange={handleChange} options={vehicleTypes} required />
              <FormInput label="Fuel Type" name="fuelType" type="select" value={formData.fuelType} onChange={handleChange} options={fuelTypes} required />
              <FormInput
                label="Transmission"
                name="transmission"
                type="select"
                value={formData.transmission}
                onChange={handleChange}
                options={transmissionTypes}
                required
              />
              <FormInput label="Seating Capacity" name="seatingCapacity" type="number" value={formData.seatingCapacity} onChange={handleChange} required />
              <FormInput label="Daily Rate" name="dailyRate" type="number" value={formData.dailyRate} onChange={handleChange} required />
              <FormInput label="Status" name="status" type="select" value={formData.status} onChange={handleChange} options={vehicleStatuses} required />
              <FormInput label="Image URL" name="imageUrl" value={formData.imageUrl} onChange={handleChange} />
              <div className="form-full">
                <FormInput label="Description" name="description" type="textarea" value={formData.description} onChange={handleChange} />
              </div>
              <div className="checkbox-row">
                <input id="vehicle-active" name="active" type="checkbox" checked={formData.active} onChange={handleChange} />
                <label htmlFor="vehicle-active">Vehicle is active</label>
              </div>
              <div className="button-row modal-actions">
                <button type="submit" className="button primary-button">
                  {editingId ? "Update Vehicle" : "Create Vehicle"}
                </button>
                <button type="button" className="button ghost-button" onClick={closeVehicleModal}>
                  Cancel
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Vehicles</h2>
          </div>
        </div>
        <DataTable columns={columns} rows={vehicles} />
      </section>
    </DashboardLayout>
  );
}

export default VehicleManagementPage;
