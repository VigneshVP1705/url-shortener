
const DashboardSkeleton = () => {
  return (
    <div className="dashboard-skeleton">
      <div className="skeleton-heading">
        <div className="skeleton-line title-line" />
        <div className="skeleton-line subtitle-line" />
      </div>

      <div className="skeleton-stats">
        {[1, 2, 3].map((item) => (
          <div className="skeleton-card" key={item}>
            <div className="skeleton-line label-line" />
            <div className="skeleton-line number-line" />
            <div className="skeleton-line description-line" />
          </div>
        ))}
      </div>

      <div className="skeleton-table">
        <div className="skeleton-line table-title-line" />

        {[1, 2, 3, 4, 5].map((item) => (
          <div className="skeleton-row" key={item}>
            <div className="skeleton-line row-line" />
            <div className="skeleton-line row-line" />
            <div className="skeleton-line row-line" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardSkeleton;
