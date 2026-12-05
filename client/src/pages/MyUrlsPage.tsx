import { useEffect, useState } from "react";
import {
  getUrls,
  deactivateUrl,
  type ShortUrl,
} from "../services/url.services";
import type { ApiError } from "../services/api";
import MyUrlsSkeleton from "../components/dashboard/MyUrlsSkeleton";
import { getExpiryStatus } from "../utils/url.utils";
import { useNavigate } from "react-router-dom";

const MyUrlsPage = () => {
  const [urls, setUrls] = useState<ShortUrl[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deactivatingCode, setDeactivatingCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUrls = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getUrls(page, 10);

        setUrls(response.data);
        setTotalPages(response.totalPages);
      } catch (error: unknown) {
        const apiError = error as ApiError;
        setError(apiError.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUrls();
  }, [page]);

  if (loading) {
    return <MyUrlsSkeleton />;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  const handleCopy = async (shortCode: string) => {
    const shortUrl = `${import.meta.env.VITE_API_BASE_URL}/${shortCode}`;

    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedCode(shortCode);

      setTimeout(() => {
        setCopiedCode((current) => (current === shortCode ? null : current));
      }, 2000);
    } catch {
      setError("Unable to copy the shortened URL.");
    }
  };

  const handleDeactivate = async (shortCode: string) => {
    try {
      setDeactivatingCode(shortCode);
      setError("");

      await deactivateUrl(shortCode);

      setUrls((currentUrls) =>
        currentUrls.map((url) =>
          url.short_code === shortCode ? { ...url, is_active: false } : url,
        ),
      );
    } catch (error: unknown) {
      const apiError = error as ApiError;
      setError(apiError.message);
    } finally {
      setDeactivatingCode(null);
    }
  };

  const filteredUrls = urls.filter((url) => {
    const matchesSearch =
      url.original_url.toLowerCase().includes(searchTerm.toLowerCase()) ||
      url.short_code.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && url.is_active) ||
      (statusFilter === "inactive" && !url.is_active);

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="my-urls-page">
      <div className="my-urls-heading">
        <div className="url-filters">
          <div className="url-search">
            <input
              type="text"
              placeholder="Search by original URL or short code..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as "all" | "active" | "inactive",
              )
            }
          >
            <option value="all">All URLs</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div>
          <h2>My URLs</h2>
          <p>Manage and track all your shortened links.</p>
        </div>
      </div>

      <div className="url-list-card">
        <div className="url-list-header">
          <h3>Your shortened links</h3>
          <span>{urls.length} links on this page</span>
        </div>

        <div className="url-list">
          {filteredUrls.map((url) => (
            <div className="url-item" key={url.id}>
              <div className="url-item-info">
                <a
                  href={url.original_url}
                  target="_blank"
                  rel="noreferrer"
                  className="original-url"
                >
                  {url.original_url}
                </a>

                <span className="short-code">{url.short_code}</span>

                <span className="url-created">
                  Created: {new Date(url.created_at).toLocaleDateString()}
                </span>
              </div>

              <div className="url-expiry">
                {(() => {
                  const status = getExpiryStatus(url.expires_at);

                  if (status === "no-expiry") {
                    return (
                      <>
                        <span className="url-expiry-label">Expiration </span>
                        <span className="expiry-neutral">Never expires</span>
                      </>
                    );
                  }

                  if (status === "expired") {
                    return (
                      <>
                        <span className="url-expiry-label">Expiration</span>
                        <span className="expiry-danger">Expired</span>
                      </>
                    );
                  }

                  if (status === "expires-soon") {
                    return (
                      <>
                        <span className="url-expiry-label">Expiration</span>
                        <span className="expiry-warning">
                          Expires soon ·{" "}
                          {new Date(url.expires_at!).toLocaleDateString()}
                        </span>
                      </>
                    );
                  }

                  return (
                    <>
                      <span className="url-expiry-label">Expiration</span>
                      <span className="expiry-valid">
                        {" "}
                        Valid until{" "}
                        {new Date(url.expires_at!).toLocaleDateString()}
                      </span>
                    </>
                  );
                })()}
              </div>

              <div className="url-item-actions">
                <span
                  className={`status-badge ${
                    url.is_active ? "active" : "inactive"
                  }`}
                >
                  {url.is_active ? "Active" : "Inactive"}
                </span>

                <button
                  type="button"
                  className="analytics-button"
                  onClick={() =>
                    navigate(`/dashboard/urls/${url.short_code}/analytics`)
                  }
                >
                  Analytics
                </button>

                <button
                  type="button"
                  className="copy-url-button"
                  onClick={() => handleCopy(url.short_code)}
                >
                  {copiedCode === url.short_code ? "Copied!" : "Copy link"}
                </button>

                {url.is_active && (
                  <button
                    type="button"
                    className="deactivate-button"
                    disabled={deactivatingCode === url.short_code}
                    onClick={() => handleDeactivate(url.short_code)}
                  >
                    {deactivatingCode === url.short_code
                      ? "Deactivating..."
                      : "Deactivate"}
                  </button>
                )}
              </div>
            </div>
          ))}

          {filteredUrls.length === 0 && (
            <div className="url-empty-state">
              <h3>No URLs yet</h3>
              <p>Create your first shortened URL to get started.</p>
            </div>
          )}
        </div>

        <div className="pagination">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default MyUrlsPage;
