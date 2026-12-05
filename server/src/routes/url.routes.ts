
import { Router } from "express";

import {
  createUrlController,
  getAllUrlsController,
  getUrlByShortCodeController,
  deactivateUrlController,
} from "../controllers/url.controller.js";
import { getUrlAnalyticsController, getUrlClickHistoryController, getDailyUrlAnalyticsController } from "../controllers/analytics.controller.js";
import {authMiddleware} from "../middlewares/auth.middleware.js";

const router = Router();

// Create a shortened URL
router.post("/", authMiddleware, createUrlController);

// Get all URLs
router.get("/", authMiddleware, getAllUrlsController);

router.get(
  "/:shortCode/analytics",
  authMiddleware,
  getUrlAnalyticsController
);

router.get(
  "/:shortCode/analytics/history",
  authMiddleware,
  getUrlClickHistoryController
);

router.get(
  "/:shortCode/analytics/daily",
  authMiddleware,
  getDailyUrlAnalyticsController
);
// Get URL by short code
router.get("/:shortCode", authMiddleware, getUrlByShortCodeController);

router.patch("/:shortCode/deactivate", authMiddleware,   deactivateUrlController);


export default router;
