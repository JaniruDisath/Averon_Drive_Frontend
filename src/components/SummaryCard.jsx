function SummaryCard({ title, value, caption }) {
  return (
    <article className="summary-card">
      <span>{title}</span>
      <strong>{value}</strong>
      <small>{caption}</small>
    </article>
  );
}

export default SummaryCard;
