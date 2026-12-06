import { pool } from "../config/database.js";

export interface UrlClickHistory {
  total: number;
  clicks: {
    clickedAt: Date;
  }[];
}

export interface UrlAnalytics {
  shortCode: string;
  totalClicks: number;
  lastClickedAt: Date | null;
}

export interface TopUrl {
  shortCode: string;
  originalUrl: string;
  totalClicks: number;
}

export interface OverviewAnalytics {
  totalUrls: number;
  activeUrls: number;
  expiredUrls: number;
  totalClicks: number;
  dailyClicks: DailyClickAnalytics[];
  topUrls: TopUrl[];
}

export const getUrlAnalytics = async (
  shortCode: string,
  userId: string
): Promise<UrlAnalytics | null> => {
  const result = await pool.query(
    `SELECT
       urls.short_code,
       COUNT(url_clicks.id)::int AS total_clicks,
       MAX(url_clicks.clicked_at) AS last_clicked_at
     FROM urls
     LEFT JOIN url_clicks
       ON urls.id = url_clicks.url_id
     WHERE urls.short_code = $1
       AND urls.user_id = $2
     GROUP BY urls.id, urls.short_code`,
    [shortCode, userId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];

  return {
    shortCode: row.short_code,
    totalClicks: row.total_clicks,
    lastClickedAt: row.last_clicked_at,
  };
};

export const getUrlClickHistory = async (
  shortCode: string,
  userId: string,
  limit: number,
  offset: number
): Promise<UrlClickHistory | null> => {
  // First, verify URL ownership.
  const urlResult = await pool.query(
    `SELECT id
     FROM urls
     WHERE short_code = $1
       AND user_id = $2`,
    [shortCode, userId]
  );

  if (urlResult.rows.length === 0) {
    return null;
  }

  const urlId = urlResult.rows[0].id;

  // Fetch total clicks and paginated click history.
  const [countResult, historyResult] = await Promise.all([
    pool.query(
      `SELECT COUNT(*)::int AS total
       FROM url_clicks
       WHERE url_id = $1`,
      [urlId]
    ),

    pool.query(
      `SELECT clicked_at
       FROM url_clicks
       WHERE url_id = $1
       ORDER BY clicked_at DESC
       LIMIT $2 OFFSET $3`,
      [urlId, limit, offset]
    ),
  ]);

  return {
    total: countResult.rows[0].total,
    clicks: historyResult.rows.map((row) => ({
      clickedAt: row.clicked_at,
    })),
  };
};


export interface DailyClickAnalytics {
  date: string;
  totalClicks: number;
}

export interface DailyAnalytics {
  shortCode: string;
  days: number;
  clicks: DailyClickAnalytics[];
}

export const getDailyUrlAnalytics = async (
  shortCode: string,
  userId: string,
  days: number
): Promise<DailyAnalytics | null> => {
  const result = await pool.query(
    `SELECT
       urls.short_code,
       daily.date::date::text AS date,
       daily.total_clicks
     FROM urls
     CROSS JOIN LATERAL (
       SELECT
         dates.date,
         COUNT(url_clicks.id)::int AS total_clicks
       FROM generate_series(
         CURRENT_DATE - ($3::int - 1),
         CURRENT_DATE,
         INTERVAL '1 day'
       ) AS dates(date)
       LEFT JOIN url_clicks
         ON url_clicks.url_id = urls.id
         AND url_clicks.clicked_at >= dates.date
         AND url_clicks.clicked_at < dates.date + INTERVAL '1 day'
       GROUP BY dates.date
     ) AS daily
     WHERE urls.short_code = $1
       AND urls.user_id = $2
     ORDER BY daily.date ASC`,
    [shortCode, userId, days]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return {
    shortCode: result.rows[0].short_code,
    days,
    clicks: result.rows.map((row) => ({
      date: row.date,
      totalClicks: row.total_clicks,
    })),
  };
};



export const getOverviewAnalytics = async (
  userId: string
): Promise<OverviewAnalytics> => {
  const [
    summaryResult,
    dailyResult,
    topUrlsResult,
  ] = await Promise.all([
    // 1. Overall URL statistics
    pool.query(
      `SELECT
         COUNT(*)::int AS total_urls,
         COUNT(*) FILTER (
           WHERE is_active = TRUE
           AND (expires_at IS NULL OR expires_at > NOW())
         )::int AS active_urls,
         COUNT(*) FILTER (
           WHERE expires_at IS NOT NULL
           AND expires_at <= NOW()
         )::int AS expired_urls
       FROM urls
       WHERE user_id = $1`,
      [userId]
    ),

    // 2. Daily clicks for the last 7 days
    pool.query(
      `SELECT
         dates.date::date::text AS date,
         COUNT(url_clicks.id)::int AS total_clicks
       FROM generate_series(
         CURRENT_DATE - INTERVAL '6 days',
         CURRENT_DATE,
         INTERVAL '1 day'
       ) AS dates(date)
       LEFT JOIN urls
         ON urls.user_id = $1
       LEFT JOIN url_clicks
         ON url_clicks.url_id = urls.id
         AND url_clicks.clicked_at >= dates.date
         AND url_clicks.clicked_at < dates.date + INTERVAL '1 day'
       GROUP BY dates.date
       ORDER BY dates.date ASC`,
      [userId]
    ),

    // 3. Top 5 URLs by click count
    pool.query(
      `SELECT
         urls.short_code,
         urls.original_url,
         COUNT(url_clicks.id)::int AS total_clicks
       FROM urls
       LEFT JOIN url_clicks
         ON url_clicks.url_id = urls.id
       WHERE urls.user_id = $1
       GROUP BY urls.id, urls.short_code, urls.original_url
       ORDER BY total_clicks DESC, urls.created_at DESC
       LIMIT 5`,
      [userId]
    ),
  ]);

  const summary = summaryResult.rows[0];

  return {
    totalUrls: summary.total_urls,
    activeUrls: summary.active_urls,
    expiredUrls: summary.expired_urls,
    totalClicks: topUrlsResult.rows.reduce(
      (total, url) => total + url.total_clicks,
      0
    ) + 0,
    dailyClicks: dailyResult.rows.map((row) => ({
      date: row.date,
      totalClicks: row.total_clicks,
    })),
    topUrls: topUrlsResult.rows.map((row) => ({
      shortCode: row.short_code,
      originalUrl: row.original_url,
      totalClicks: row.total_clicks,
    })),
  };
};
