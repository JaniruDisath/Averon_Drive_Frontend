import { useEffect, useMemo, useState } from "react";
import apiClient from "../../api/apiClient";
import DashboardLayout from "../../components/DashboardLayout";
import DataTable from "../../components/DataTable";
import StatusBadge from "../../components/StatusBadge";
import SummaryCard from "../../components/SummaryCard";
import { useAuth } from "../../context/AuthContext";
import { formatDate } from "../../utils/formatters";

function CleanerDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const endpoint = user?.role === "CLEANER" ? "/cleaning-tasks/assigned" : "/cleaning-tasks";
        const response = await apiClient.get(endpoint);
        setTasks(response.data);
      } catch (error) {
        setTasks([]);
      }
    };

    loadTasks();
  }, [user?.role]);

  const summary = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter((task) => task.cleaningStatus === "PENDING").length,
      inProgress: tasks.filter((task) => task.cleaningStatus === "IN_PROGRESS").length,
      completed: tasks.filter((task) => task.cleaningStatus === "COMPLETED").length,
    }),
    [tasks]
  );

  const columns = [
    { header: "Vehicle", render: (row) => row.vehicle.name },
    { header: "Cleaner", render: (row) => row.cleaner.fullName },
    { header: "Status", render: (row) => <StatusBadge value={row.cleaningStatus} /> },
    { header: "Created", render: (row) => formatDate(row.createdAt) },
  ];

  return (
    <DashboardLayout
      title="Cleaner Dashboard"
      subtitle="Stay on top of assigned vehicle preparation tasks."
    >
      <div className="summary-grid">
        <SummaryCard title="Assigned Tasks" value={summary.total} caption="Total cleaning tasks visible to you" />
        <SummaryCard title="Pending" value={summary.pending} caption="Waiting to be started" />
        <SummaryCard title="In Progress" value={summary.inProgress} caption="Currently being handled" />
        <SummaryCard title="Completed" value={summary.completed} caption="Finished preparation tasks" />
      </div>

      <section className="panel">
        <DataTable columns={columns} rows={tasks.slice(0, 6)} />
      </section>
    </DashboardLayout>
  );
}

export default CleanerDashboard;
