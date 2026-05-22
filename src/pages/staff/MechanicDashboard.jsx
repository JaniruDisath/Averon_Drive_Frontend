import { useEffect, useMemo, useState } from "react";
import apiClient from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import SummaryCard from "../../components/SummaryCard";
import { formatDate } from "../../utils/formatters";

function MechanicDashboard() {
  const [inspections, setInspections] = useState([]);
  const [maintenance, setMaintenance] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [inspectionResponse, maintenanceResponse] = await Promise.all([
          apiClient.get("/inspections"),
          apiClient.get("/maintenance"),
        ]);
        setInspections(inspectionResponse.data);
        setMaintenance(maintenanceResponse.data);
      } catch (error) {
        setInspections([]);
        setMaintenance([]);
      }
    };

    loadData();
  }, []);

  const summary = useMemo(
    () => ({
      totalInspections: inspections.length,
      pendingMaintenance: maintenance.filter((item) => item.maintenanceStatus !== "COMPLETED").length,
      completedMaintenance: maintenance.filter((item) => item.maintenanceStatus === "COMPLETED").length,
    }),
    [inspections, maintenance]
  );

  const columns = [
    { header: "Vehicle", render: (row) => row.vehicle.name },
    { header: "Type", render: (row) => row.inspectionType.replaceAll("_", " ") },
    { header: "Condition", render: (row) => <StatusBadge value={row.conditionStatus} /> },
    { header: "Date", render: (row) => formatDate(row.inspectedAt) },
  ];

  return (
    <DashboardLayout
      title="Mechanic Dashboard"
      subtitle="Review inspection activity and maintenance work already recorded."
    >
      <div className="summary-grid">
        <SummaryCard title="Inspections" value={summary.totalInspections} caption="All recorded inspection entries" />
        <SummaryCard title="Maintenance Open" value={summary.pendingMaintenance} caption="Still waiting to be completed" />
        <SummaryCard title="Maintenance Closed" value={summary.completedMaintenance} caption="Completed service records" />
      </div>

      <section className="panel">
        <div className="section-header">
          <div>
            <h2>Recent Inspections</h2>
            <p>Most recent pre-rental and post-return inspections.</p>
          </div>
        </div>
        <DataTable columns={columns} rows={inspections.slice(0, 6)} />
      </section>
    </DashboardLayout>
  );
}

export default MechanicDashboard;
