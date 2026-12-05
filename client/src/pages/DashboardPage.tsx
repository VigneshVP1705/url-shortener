import { useEffect, useState } from "react";
import { getUrls, type ShortUrl } from "../services/url.services";
import type { ApiError } from "../services/api";
import CreateUrlForm from "../components/dashboard/CreateUrlForm";
import {
  Link2,
  CheckCircle2,
  Ban,
} from "lucide-react";
import DashboardSkeleton from "../components/dashboard/DashboardSkeleton";

const DashboardPage = () => {
  const [urls, setUrls] = useState<ShortUrl[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [recentUrls, setRecentUrls] = useState<ShortUrl[]>([]);

  useEffect(() => {
    const fetchUrls = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getUrls(1, 100);

        setUrls(response.data);
        setTotal(response.total);
        setRecentUrls(
  [...response.data].sort(
    (a, b) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
  ).slice(0, 5)
);
      } catch (error: unknown) {
        const apiError = error as ApiError;
        setError(apiError.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUrls();
  }, [refreshTrigger]);

 if (loading) {
  return <DashboardSkeleton />;
}
  if (error) {
    return <p role="alert">{error}</p>;
  }

  const activeUrls = urls.filter((url) => url.is_active).length;
  const inactiveUrls = urls.filter((url) => !url.is_active).length;

  const handleCopy = async (shortCode: string) => {
  const shortUrl = `${import.meta.env.VITE_API_BASE_URL}/${shortCode}`;

  try {
    await navigator.clipboard.writeText(shortUrl);
    alert("Short URL copied!");
  } catch {
    alert("Unable to copy URL.");
  }
};
 return (
  <div className="dashboard-overview">
    <div className="overview-heading">
      <h2>Overview</h2>
      <p>Welcome to your URL Shortener workspace.</p>
    </div>

<CreateUrlForm
  onCreated={() => setRefreshTrigger((prev) => prev + 1)}
/>
   <div className="stats-grid">
  <div className="stat-card">
    <div className="stat-card-heading">
      <h3>Total URLs</h3>
      <Link2 size={21} />
    </div>
    <p>{total}</p>
    <span className="stat-description">All links created</span>
  </div>

  <div className="stat-card">
    <div className="stat-card-heading">
      <h3>Active URLs</h3>
      <CheckCircle2 size={21} />
    </div>
    <p>{activeUrls}</p>
    <span className="stat-description">Currently available</span>
  </div>

  <div className="stat-card">
    <div className="stat-card-heading">
      <h3>Inactive URLs</h3>
      <Ban size={21} />
    </div>
    <p>{inactiveUrls}</p>
    <span className="stat-description">Deactivated links</span>
  </div>
</div>

    <section className="recent-urls-section">
      <div className="section-heading">
        <h3>Recent URLs</h3>
        <span>Latest 5 links</span>
      </div>

      {recentUrls.length === 0 ? (
        <p>No URLs created yet.</p>
      ) : (
        <div className="table-wrapper">
          <table className="urls-table">
            <thead>
              <tr>
                <th>Original URL</th>
                <th>Short Code</th>
                <th>Created</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentUrls.map((url) => (
                <tr key={url.id}>
                  <td className="original-url-cell">
                    {url.original_url}
                  </td>

                  <td>
  <div className="short-url-actions">
    <a
      href={`${import.meta.env.VITE_API_BASE_URL}/${url.short_code}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {url.short_code}
    </a>

    <button
      type="button"
      onClick={() => handleCopy(url.short_code)}
    >
      Copy
    </button>
  </div>
</td>
                  <td>
                    {new Date(url.created_at).toLocaleDateString()}
                  </td>

                  <td>
                    <span
                      className={`status-badge ${
                        url.is_active ? "active" : "inactive"
                      }`}
                    >
                      {url.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  </div>
);
};

export default DashboardPage;