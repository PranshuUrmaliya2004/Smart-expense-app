export default function Loading() {
  return (
    <div className="skeleton-grid" aria-label="Loading workspace">
      <div className="skeleton-heading skeleton" />
      <div className="skeleton-metrics">
        {[0, 1, 2, 3].map((item) => (
          <div className="skeleton metric-skeleton" key={item} />
        ))}
      </div>
      <div className="skeleton-panels">
        <div className="skeleton panel-skeleton" />
        <div className="skeleton panel-skeleton" />
      </div>
    </div>
  );
}
