import { formatLabel } from "../utils/formatters";

function StatusBadge({ value }) {
  const tone = value ? value.toLowerCase().replaceAll("_", "-") : "default";

  return <span className={`status-badge ${tone}`}>{formatLabel(value)}</span>;
}

export default StatusBadge;
