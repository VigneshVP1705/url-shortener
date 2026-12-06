
import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import {
  getOverviewAnalyticsController,
} from "../controllers/analytics.controller.js";

const router = Router();

router.get(
  "/overview",
  authMiddleware,
  getOverviewAnalyticsController
);

export default router;
