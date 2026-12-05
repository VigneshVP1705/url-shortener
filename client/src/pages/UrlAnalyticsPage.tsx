import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Link2, MousePointerClick, Clock3 } from "lucide-react";

import {
  getUrlAnalytics,
  getUrlClickHistory,
  getDailyUrlAnalytics,
  type UrlAnalytics,
  type UrlClick,
  type DailyClickAnalytics,
} from "../services/url.services";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import "./UrlAnalyticsPage.css";

interface DailyClicksChartProps {
  data: DailyClickAnalytics[];
}

const AnalyticsSkeleton = () => {
  return (
    <div className="analytics-page">
      <div className="analytics-heading">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-subtitle" />
      </div>

      <div className="analytics-summary-grid">
        {[1, 2].map((item) => (
          <div className="analytics-card" key={item}>
            <div className="skeleton skeleton-icon" />
            <div className="skeleton skeleton-label" />
            <div className="skeleton skeleton-value" />
            <div className="skeleton skeleton-description" />
          </div>
        ))}
      </div>
    </div>
  );
};

const DailyClicksChart = ({ data }: DailyClicksChartProps) => {
  const formattedData = data.map((item) => ({
    ...item,
    date: new Date(`${item.date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    }),
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart
        data={formattedData}
        margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} />

        <XAxis dataKey="date" tickLine={false} axisLine={false} />

        <YAxis allowDecimals={false} tickLine={false} axisLine={false} />

        <Tooltip
          formatter={(value) => [value, "Clicks"]}
          labelFormatter={(label) => `Date: ${label}`}
        />

        <Line
          type="monotone"
          dataKey="totalClicks"
          stroke="#2563eb"
          strokeWidth={3}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

const UrlAnalyticsPage = () => {
  const { shortCode } = useParams<{ shortCode: string }>();

  const [analytics, setAnalytics] = useState<UrlAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [clicks, setClicks] = useState<UrlClick[]>([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");

  const [dailyClicks, setDailyClicks] = useState<DailyClickAnalytics[]>([]);
  const [selectedDays, setSelectedDays] = useState(7);
  const [dailyLoading, setDailyLoading] = useState(true);
  const [dailyError, setDailyError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!shortCode) return;

      try {
        setLoading(true);
        setError("");

        const response = await getUrlAnalytics(shortCode);
        setAnalytics(response);
      } catch (error: unknown) {
        const apiError = error as { message?: string };
        setError(apiError.message || "Unable to fetch analytics");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [shortCode]);

  useEffect(() => {
    const fetchClickHistory = async () => {
      if (!shortCode) return;

      try {
        setHistoryLoading(true);
        setHistoryError("");

        const response = await getUrlClickHistory(shortCode, historyPage, 10);

        setClicks(response.clicks);
        setHistoryTotalPages(response.totalPages);
      } catch (error: unknown) {
        const apiError = error as { message?: string };

        setHistoryError(apiError.message || "Unable to fetch click history");
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchClickHistory();
  }, [shortCode, historyPage]);

  useEffect(() => {
    const fetchDailyAnalytics = async () => {
      if (!shortCode) return;

      try {
        setDailyLoading(true);
        setDailyError("");

        const response = await getDailyUrlAnalytics(shortCode, selectedDays);

        setDailyClicks(response.clicks);
      } catch (error: unknown) {
        const apiError = error as { message?: string };

        setDailyError(apiError.message || "Unable to fetch daily analytics");
      } finally {
        setDailyLoading(false);
      }
    };

    fetchDailyAnalytics();
  }, [shortCode, selectedDays]);

  if (loading) {
    return <AnalyticsSkeleton />;
  }

  if (error) {
    return (
      <div className="analytics-message analytics-error">
        <h3>Unable to load analytics</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="analytics-message">
        <h3>No analytics available</h3>
        <p>We couldn't find analytics for this URL.</p>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      <div className="analytics-heading">
        <div>
          <span className="analytics-eyebrow">PERFORMANCE OVERVIEW</span>
          <h1>URL Analytics</h1>
          <p>Track the performance of your shortened link.</p>
        </div>

        <div className="analytics-shortcode">
          <Link2 size={16} />
          <span>{analytics.shortCode}</span>
        </div>
      </div>

      <div className="analytics-summary-grid">
        <div className="analytics-card">
          <div className="analytics-card-top">
            <div className="analytics-icon clicks-icon">
              <MousePointerClick size={21} />
            </div>
            <span className="analytics-card-label">TOTAL CLICKS</span>
          </div>

          <h2 className="analytics-value">
            {analytics.totalClicks.toLocaleString()}
          </h2>

          <p className="analytics-card-description">
            Total visits to this shortened URL
          </p>
        </div>

        <div className="analytics-card">
          <div className="analytics-card-top">
            <div className="analytics-icon time-icon">
              <Clock3 size={21} />
            </div>
            <span className="analytics-card-label">LAST CLICKED</span>
          </div>

          <h2 className="analytics-value analytics-date">
            {analytics.lastClickedAt
              ? new Date(analytics.lastClickedAt).toLocaleDateString()
              : "No clicks yet"}
          </h2>

          <p className="analytics-card-description">
            {analytics.lastClickedAt
              ? new Date(analytics.lastClickedAt).toLocaleTimeString()
              : "Waiting for your first visitor"}
          </p>
        </div>
      </div>

      {/* Daily Click Analytics */}
      <div className="daily-analytics-section">
        <div className="daily-analytics-header">
          <div>
            <h2>Click Activity</h2>
            <p>Understand how your link performs over time.</p>
          </div>

          <select
            value={selectedDays}
            onChange={(event) => setSelectedDays(Number(event.target.value))}
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>

        {dailyLoading ? (
          <div className="daily-chart-loading">Loading click activity...</div>
        ) : dailyError ? (
          <div className="analytics-message analytics-error">{dailyError}</div>
        ) : dailyClicks.length === 0 ? (
          <div className="click-history-empty">
            <MousePointerClick size={32} />
            <h3>No click activity available</h3>
            <p>Your daily click activity will appear here.</p>
          </div>
        ) : (
          <DailyClicksChart data={dailyClicks} />
        )}
      </div>

      {/* Click History */}
      <div className="click-history-section">
        <div className="click-history-header">
          <div>
            <h2>Recent Click Activity</h2>
            <p>Track when visitors accessed your shortened URL.</p>
          </div>

          <span className="click-history-count">{clicks.length} records</span>
        </div>

        {historyError && (
          <div className="analytics-message analytics-error">
            {historyError}
          </div>
        )}

        {historyLoading ? (
          <div className="click-history-skeleton">
            {[1, 2, 3, 4].map((item) => (
              <div className="click-skeleton-row" key={item}>
                <div className="skeleton skeleton-table-cell" />
                <div className="skeleton skeleton-table-date" />
                <div className="skeleton skeleton-table-status" />
              </div>
            ))}
          </div>
        ) : !historyError && clicks.length === 0 ? (
          <div className="click-history-empty">
            <MousePointerClick size={32} />
            <h3>No clicks recorded yet</h3>
            <p>Your visitor activity will appear here.</p>
          </div>
        ) : !historyError ? (
          <>
            <div className="click-history-table-wrapper">
              <table className="click-history-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Clicked At</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {clicks.map((click, index) => (
                    <tr key={`${click.clickedAt}-${index}`}>
                      <td>{(historyPage - 1) * 10 + index + 1}</td>

                      <td>
                        <div className="click-date">
                          {new Date(click.clickedAt).toLocaleDateString()}
                        </div>
                        <div className="click-time">
                          {new Date(click.clickedAt).toLocaleTimeString()}
                        </div>
                      </td>

                      <td>
                        <span className="click-status">Recorded</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="click-history-pagination">
              <span>
                Page {historyPage} of {historyTotalPages}
              </span>

              <div>
                <button
                  type="button"
                  disabled={historyPage === 1}
                  onClick={() => setHistoryPage((current) => current - 1)}
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={historyPage >= historyTotalPages}
                  onClick={() => setHistoryPage((current) => current + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default UrlAnalyticsPage;
