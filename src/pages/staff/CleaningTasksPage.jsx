import { useEffect, useState } from "react";
import apiClient, { getErrorMessage } from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import { formatDate } from "../../utils/formatters";

function CleaningTasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");

  const loadTasks = async () => {
    try {
      const endpoint = user?.role === "CLEANER" ? "/cleaning-tasks/assigned" : "/cleaning-tasks";
      const response = await apiClient.get(endpoint);
      setTasks(response.data);
    } catch (loadError) {
      setTasks([]);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [user?.role]);

  const handleStatusUpdate = async (taskId, cleaningStatus) => {
    setError("");

    try {
      await apiClient.patch(`/cleaning-tasks/${taskId}/status`, { cleaningStatus });
      loadTasks();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update cleaning task."));
    }
  };

  const columns = [
    { header: "Vehicle", render: (row) => row.vehicle.name },
    { header: "Cleaner", render: (row) => row.cleaner.fullName },
    { header: "Status", render: (row) => <StatusBadge value={row.cleaningStatus} /> },
    { header: "Created", render: (row) => formatDate(row.createdAt) },
    {
      header: "Actions",
      render: (row) => (
        <div className="table-actions">
          {row.cleaningStatus !== "IN_PROGRESS" && (
            <button type="button" className="button small-button" onClick={() => handleStatusUpdate(row.id, "IN_PROGRESS")}>
              Start
            </button>
          )}
          {row.cleaningStatus !== "COMPLETED" && (
            <button type="button" className="button small-button" onClick={() => handleStatusUpdate(row.id, "COMPLETED")}>
              Complete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Cleaning Tasks"
      subtitle="Update assigned cleaning tasks and complete vehicle preparation work."
    >
      {error && <div className="alert error-alert">{error}</div>}
      <section className="panel">
        <DataTable columns={columns} rows={tasks} />
      </section>
    </DashboardLayout>
  );
}

export default CleaningTasksPage;
