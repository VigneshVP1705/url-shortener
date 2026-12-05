
import { randomBytes } from "node:crypto";
import { pool } from "../config/database.js";

export interface Url {
  id: string;
  original_url: string;
  short_code: string;
  created_at: Date;
  expires_at: Date | null;
  is_active: boolean;
}

// Generate a random 8-character hexadecimal code
const generateShortCode = (): string => {
  return randomBytes(4).toString("hex");
};

// Create a shortened URL
export const createUrl = async (
  originalUrl: string,
  userId: string,
  expiresAt?: Date
): Promise<Url> => {
  const MAX_RETRIES = 5;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const shortCode = generateShortCode();

    try {
      const result = await pool.query(
        `INSERT INTO urls
         (original_url, short_code, expires_at, user_id)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [originalUrl, shortCode, expiresAt ?? null, userId]
      );

      return result.rows[0];
    } catch (error) {
      const isDuplicateCode =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23505";

      if (!isDuplicateCode) {
        throw error;
      }

      if (attempt === MAX_RETRIES) {
        throw new Error("UNABLE_TO_GENERATE_UNIQUE_SHORT_CODE");
      }
    }
  }

  throw new Error("UNABLE_TO_GENERATE_UNIQUE_SHORT_CODE");
};

// Retrieve all URLs
export const getAllUrls = async (
    userId: string,
  limit: number,
  offset: number
): Promise<Url[]> => {
const result = await pool.query(
  `SELECT *
   FROM urls
   WHERE user_id = $1
   ORDER BY created_at DESC
   LIMIT $2 OFFSET $3`,
  [userId, limit, offset]
);

  return result.rows;
};

// Find a URL using its short code
export const getUrlByShortCode = async (
  shortCode: string,
  userId: string
): Promise<Url | null> => {
  const result = await pool.query(
    `SELECT * FROM urls
 WHERE short_code = $1
 AND user_id = $2
 AND is_active = TRUE
 AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)`,
    [shortCode, userId]
  );

  return result.rows[0] ?? null;
};

export const getPublicUrlByShortCode = async (
  shortCode: string
): Promise<Url | null> => {
  const result = await pool.query(
    `SELECT * FROM urls
     WHERE short_code = $1
     AND is_active = TRUE
     AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)`,
    [shortCode]
  );

  return result.rows[0] ?? null;
};

export const recordUrlClick = async (
  urlId: string
): Promise<void> => {
  await pool.query(
    `INSERT INTO url_clicks (url_id)
     VALUES ($1)`,
    [urlId]
  );
};

export const deactivateUrl = async (
  shortCode: string,
  userId: string
): Promise<Url | null> => {
  const result = await pool.query(
    `UPDATE urls
     SET is_active = FALSE
     WHERE short_code = $1
     AND user_id = $2
     AND is_active = TRUE
     RETURNING *`,
    [shortCode, userId]
  );

  return result.rows[0] ?? null;
};


export const getTotalUrlsCount = async (
  userId: string
): Promise<number> => {
  const result = await pool.query(
    `SELECT COUNT(*) FROM urls WHERE user_id = $1`,
    [userId]
  );

  return Number(result.rows[0].count);
};