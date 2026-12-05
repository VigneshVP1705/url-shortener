
import type { Request, Response } from "express";

import {
  createUrl,
  getAllUrls,
  getUrlByShortCode,
  deactivateUrl,
  getTotalUrlsCount,
  getPublicUrlByShortCode,
  recordUrlClick
} from "../services/url.service.js";

import { isValidUrl } from "../utils/url.validator.js";
// Create a shortened URL
export const createUrlController = async (
  req: Request,
  res: Response
) => {
  try {

    const { originalUrl, expiresAt } = req.body;

    if (!originalUrl) {
      return res.status(400).json({
        message: "Original URL is required",
      });
    }

    if (
  typeof originalUrl !== "string" ||
  !isValidUrl(originalUrl)
) {
  return res.status(400).json({
    message: "Please provide a valid HTTP or HTTPS URL",
  });
}
    let expirationDate: Date | undefined;

if (expiresAt !== undefined && expiresAt !== null) {
  if (typeof expiresAt !== "string") {
    return res.status(400).json({
      message: "Expiration date must be a valid date string",
    });
  }

  const parsedDate = new Date(expiresAt);

  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({
      message: "Invalid expiration date",
    });
  }

  if (parsedDate <= new Date()) {
    return res.status(400).json({
      message: "Expiration date must be in the future",
    });
  }

  expirationDate = parsedDate;
}

const userId = req.userId;

if (!userId) {
  res.status(401).json({
    message: "Unauthorized",
  });
  return;
}

const url = await createUrl(
  originalUrl,
  userId,
  expirationDate
);
    return res.status(201).json({
      message: "URL created successfully",
      data: url,
    });
  } catch (error) {
    console.error("Create URL error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// Get all URLs
export const getAllUrlsController = async (
  req: Request,
  res: Response
) => {
  try {

    const userId = req.userId;

if (!userId) {
  res.status(401).json({
    message: "Unauthorized",
  });
  return;
}

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        message: "Invalid page or limit",
      });
    }

    const offset = (page - 1) * limit;
const [urls, total] = await Promise.all([
  getAllUrls(userId, limit, offset),
  getTotalUrlsCount(userId)
]);

    const totalPages = Math.ceil(total / limit);

    return res.status(200).json({
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
      data: urls,
    });
  } catch (error) {
    console.error("Get URLs error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
// Get URL by short code
export const getUrlByShortCodeController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.userId;

if (!userId) {
  res.status(401).json({
    message: "Unauthorized",
  });
  return;
}
    const shortCode = req.params.shortCode;

if (typeof shortCode !== "string") {
  return res.status(400).json({
    message: "Invalid short code",
  });
}

const url = await getUrlByShortCode(
  shortCode,
  userId
);
    if (!url) {
      return res.status(404).json({
        message: "URL not found",
      });
    }

    return res.status(200).json({
      data: url,
    });
  } catch (error) {
    console.error("Get URL error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


export const redirectUrlController = async (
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

    const url = await getPublicUrlByShortCode(shortCode);

    if (!url) {
      return res.status(404).json({
        message: "Short URL not found",
      });
    }
await recordUrlClick(url.id);
    return res.redirect(302, url.original_url);
  } catch (error) {
    console.error("Redirect error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


export const deactivateUrlController = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.userId;

if (!userId) {
  res.status(401).json({
    message: "Unauthorized",
  });
  return;
}
    const shortCode = req.params.shortCode;

    if (typeof shortCode !== "string") {
      return res.status(400).json({
        message: "Invalid short code",
      });
    }

    const url = await deactivateUrl(shortCode, userId);

    if (!url) {
      return res.status(404).json({
        message: "URL not found or already inactive",
      });
    }

    return res.status(200).json({
      message: "URL deactivated successfully",
      data: url,
    });
  } catch (error) {
    console.error("Deactivate URL error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
