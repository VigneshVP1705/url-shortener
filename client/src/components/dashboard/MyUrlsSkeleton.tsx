
const MyUrlsSkeleton = () => {
  return (
    <div className="my-urls-page">
      {/* Page heading */}
      <div className="my-urls-heading">
        <div className="skeleton-heading-content">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-subtitle" />
        </div>
      </div>

      {/* URL list card */}
      <div className="url-list-card">
        <div className="url-list-header">
          <div className="skeleton skeleton-section-title" />
          <div className="skeleton skeleton-count" />
        </div>

        <div className="url-list">
          {Array.from({ length: 6 }).map((_, index) => (
            <div className="url-item skeleton-url-item" key={index}>
              <div className="url-item-info">
                <div className="skeleton skeleton-url" />
                <div className="skeleton skeleton-code" />
                <div className="skeleton skeleton-date" />
              </div>

              <div className="url-item-actions">
                <div className="skeleton skeleton-status" />
                <div className="skeleton skeleton-action" />
              </div>
            </div>
          ))}
        </div>

        <div className="pagination skeleton-pagination">
          <div className="skeleton skeleton-page-button" />
          <div className="skeleton skeleton-page-text" />
          <div className="skeleton skeleton-page-button" />
        </div>
      </div>
    </div>
  );
};

export default MyUrlsSkeleton;
