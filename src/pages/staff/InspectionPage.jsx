import { useEffect, useState } from "react";
import apiClient, { getErrorMessage } from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import FormInput from "../../components/FormInput";
import { useAuth } from "../../context/AuthContext";
import {
  conditionStatuses,
  inspectionTypes,
  maintenanceStatuses,
} from "../../utils/constants";

const initialInspection = {
  bookingId: "",
  vehicleId: "",
  mechanicId: "",
  inspectionType: "",
  conditionStatus: "",
  notes: "",
};

const initialMaintenance = {
  vehicleId: "",
  mechanicId: "",
  title: "",
  description: "",
  cost: "",
  maintenanceStatus: "PENDING",
};

function InspectionPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [inspectionForm, setInspectionForm] = useState(initialInspection);
  const [maintenanceForm, setMaintenanceForm] = useState(initialMaintenance);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const requests = [apiClient.get("/bookings"), apiClient.get("/vehicles?includeInactive=true")];
        if (user?.role !== "MECHANIC") {
          requests.push(apiClient.get("/users"));
        }

        const [bookingResponse, vehicleResponse, userResponse] = await Promise.all(requests);
        setBookings(bookingResponse.data);
        setVehicles(vehicleResponse.data);
        setMechanics(userResponse ? userResponse.data.filter((item) => item.role === "MECHANIC") : []);
      } catch (loadError) {
        setBookings([]);
        setVehicles([]);
        setMechanics([]);
      }
    };

    loadData();
  }, [user?.role]);

  const handleInspectionChange = (event) => {
    const { name, value } = event.target;
    setInspectionForm((current) => ({ ...current, [name]: value }));
  };

  const handleMaintenanceChange = (event) => {
    const { name, value } = event.target;
    setMaintenanceForm((current) => ({ ...current, [name]: value }));
  };

  const handleInspectionSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await apiClient.post("/inspections", inspectionForm);
      setMessage("Inspection saved successfully.");
      setInspectionForm(initialInspection);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to save inspection."));
    }
  };

  const handleMaintenanceSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await apiClient.post("/maintenance", maintenanceForm);
      setMessage("Maintenance record created successfully.");
      setMaintenanceForm(initialMaintenance);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to create maintenance record."));
    }
  };

  return (
    <DashboardLayout
      title="Inspection and Maintenance"
      subtitle="Record inspections and create maintenance entries from one page."
    >
      {message && <div className="alert success-alert">{message}</div>}
      {error && <div className="alert error-alert">{error}</div>}

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Create Inspection</h2>
            <p>Log a pre-rental or post-return vehicle inspection.</p>
          </div>
        </div>
        <form className="form-grid" onSubmit={handleInspectionSubmit}>
          <FormInput
            label="Booking"
            name="bookingId"
            type="select"
            value={inspectionForm.bookingId}
            onChange={handleInspectionChange}
            options={bookings.map((booking) => ({ value: booking.id, label: `${booking.id} - ${booking.vehicle.name}` }))}
          />
          <FormInput
            label="Vehicle"
            name="vehicleId"
            type="select"
            value={inspectionForm.vehicleId}
            onChange={handleInspectionChange}
            options={vehicles.map((vehicle) => ({ value: vehicle.id, label: `${vehicle.brand} ${vehicle.model}` }))}
            required
          />
          {user?.role !== "MECHANIC" && (
            <FormInput
              label="Mechanic"
              name="mechanicId"
              type="select"
              value={inspectionForm.mechanicId}
              onChange={handleInspectionChange}
              options={mechanics.map((mechanic) => ({ value: mechanic.id, label: mechanic.fullName }))}
              required
            />
          )}
          <FormInput
            label="Inspection Type"
            name="inspectionType"
            type="select"
            value={inspectionForm.inspectionType}
            onChange={handleInspectionChange}
            options={inspectionTypes}
            required
          />
          <FormInput
            label="Condition Status"
            name="conditionStatus"
            type="select"
            value={inspectionForm.conditionStatus}
            onChange={handleInspectionChange}
            options={conditionStatuses}
            required
          />
          <div className="form-full">
            <FormInput
              label="Notes"
              name="notes"
              type="textarea"
              value={inspectionForm.notes}
              onChange={handleInspectionChange}
            />
          </div>
          <button type="submit" className="button primary-button">
            Save Inspection
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Create Maintenance Record</h2>
            <p>Log vehicle service work and update the maintenance status.</p>
          </div>
        </div>
        <form className="form-grid" onSubmit={handleMaintenanceSubmit}>
          <FormInput
            label="Vehicle"
            name="vehicleId"
            type="select"
            value={maintenanceForm.vehicleId}
            onChange={handleMaintenanceChange}
            options={vehicles.map((vehicle) => ({ value: vehicle.id, label: `${vehicle.brand} ${vehicle.model}` }))}
            required
          />
          {user?.role !== "MECHANIC" && (
            <FormInput
              label="Mechanic"
              name="mechanicId"
              type="select"
              value={maintenanceForm.mechanicId}
              onChange={handleMaintenanceChange}
              options={mechanics.map((mechanic) => ({ value: mechanic.id, label: mechanic.fullName }))}
              required
            />
          )}
          <FormInput label="Title" name="title" value={maintenanceForm.title} onChange={handleMaintenanceChange} required />
          <FormInput label="Cost" name="cost" type="number" value={maintenanceForm.cost} onChange={handleMaintenanceChange} required />
          <FormInput
            label="Maintenance Status"
            name="maintenanceStatus"
            type="select"
            value={maintenanceForm.maintenanceStatus}
            onChange={handleMaintenanceChange}
            options={maintenanceStatuses}
            required
          />
          <div className="form-full">
            <FormInput
              label="Description"
              name="description"
              type="textarea"
              value={maintenanceForm.description}
              onChange={handleMaintenanceChange}
            />
          </div>
          <button type="submit" className="button primary-button">
            Save Maintenance Record
          </button>
        </form>
      </section>
    </DashboardLayout>
  );
}

export default InspectionPage;
