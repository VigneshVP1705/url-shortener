
import { Router } from "express";

import {
  createUrlController,
  getAllUrlsController,
  getUrlByShortCodeController,
  deactivateUrlController,
} from "../controllers/url.controller.js";
import {authMiddleware} from "../middlewares/auth.middleware.js";

const router = Router();

// Create a shortened URL
router.post("/", authMiddleware, createUrlController);

// Get all URLs
router.get("/", authMiddleware, getAllUrlsController);

// Get URL by short code
router.get("/:shortCode", authMiddleware, getUrlByShortCodeController);

router.patch("/:shortCode/deactivate", authMiddleware,   deactivateUrlController);

export default router;
