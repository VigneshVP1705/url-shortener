
import { Router } from "express";

import {
  createUrlController,
  getAllUrlsController,
  getUrlByShortCodeController,
  deactivateUrlController,
} from "../controllers/url.controller.js";

const router = Router();

// Create a shortened URL
router.post("/", createUrlController);

// Get all URLs
router.get("/", getAllUrlsController);

// Get URL by short code
router.get("/:shortCode", getUrlByShortCodeController);

router.patch("/:shortCode/deactivate", deactivateUrlController);

export default router;
