import { Router } from "express";

import {
  registerController,
  loginController
} from "../controllers/auth.controller.js";
import {loginLimiter} from "../middlewares/rate-limit.middleware.js";


const router = Router();

router.post("/register", registerController);
router.post("/login", loginLimiter, loginController);
router.post("/login", loginController);

export default router;