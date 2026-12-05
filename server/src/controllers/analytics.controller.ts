import type { Request, Response } from "express";
import { getUrlAnalytics, getUrlClickHistory } from "../services/analytics.service.js";
import { pool } from "../config/database.js";


export const getUrlAnalyticsController = async (
  req: Request,
  res: Response
) => {
  try {
    const shortCode = req.params.shortCode;

if (typeof shortCode !== "string") {
  return res.status(400).json({
    message: "Invalid short code",
  });
}
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const analytics = await getUrlAnalytics(shortCode, userId);

    if (!analytics) {
      return res.status(404).json({
        message: "URL not found",
      });
    }

    return res.status(200).json({
      message: "Analytics retrieved successfully",
      data: analytics,
    });
  } catch (error) {
    console.error("Analytics controller error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export interface UrlClickHistory {
  total: number;
  clicks: {
    clickedAt: Date;
  }[];
}

export const getUrlClickHistoryController = async (
  req: Request,
  res: Response
) => {
  try {
    const shortCode = req.params.shortCode;
    const userId = req.userId;

    if (typeof shortCode !== "string") {
      return res.status(400).json({
        message: "Invalid short code",
      });
    }

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters",
      });
    }

    const offset = (page - 1) * limit;

    const history = await getUrlClickHistory(
      shortCode,
      userId,
      limit,
      offset
    );

    if (!history) {
      return res.status(404).json({
        message: "URL not found",
      });
    }

    return res.status(200).json({
      message: "Click history retrieved successfully",
      data: {
        page,
        limit,
        total: history.total,
        totalPages: Math.ceil(history.total / limit),
        clicks: history.clicks,
      },
    });
  } catch (error) {
    console.error("Click history controller error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};