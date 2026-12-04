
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
  expiresAt?: Date
): Promise<Url> => {
  const shortCode = generateShortCode();

  const result = await pool.query(
    `INSERT INTO urls (original_url, short_code, expires_at)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [originalUrl, shortCode, expiresAt ?? null]
  );

  return result.rows[0];
};

// Retrieve all URLs
export const getAllUrls = async (
  limit: number,
  offset: number
): Promise<Url[]> => {
  const result = await pool.query(
    `SELECT *
     FROM urls
     ORDER BY created_at DESC
     LIMIT $1
     OFFSET $2`,
    [limit, offset]
  );

  return result.rows;
};

// Find a URL using its short code
export const getUrlByShortCode = async (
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

export const deactivateUrl = async (
  shortCode: string
): Promise<Url | null> => {
  const result = await pool.query(
    `UPDATE urls
     SET is_active = FALSE
     WHERE short_code = $1
     AND is_active = TRUE
     RETURNING *`,
    [shortCode]
  );

  return result.rows[0] ?? null;
};


export const getTotalUrlsCount = async (): Promise<number> => {
  const result = await pool.query(
    "SELECT COUNT(*) FROM urls"
  );

  return Number(result.rows[0].count);
};