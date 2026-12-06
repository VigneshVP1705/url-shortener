import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./config/database.js";
import urlRoutes from "./routes/url.routes.js";
import { redirectUrlController } from "./controllers/url.controller.js";
import authRoutes from "./routes/auth.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import helmet from "helmet";

dotenv.config();

const app = express();
app.use(helmet());

app.use(cors());

app.use(express.json());

const PORT = process.env.PORT || 5000;

app.use("/api/urls", urlRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/auth", authRoutes);
app.get("/:shortCode", redirectUrlController);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

async function testDatabaseConnection() {
  try {
    const result = await pool.query("SELECT NOW()");
    console.log("Database connection successful:", result.rows[0]);
  } catch (error) {
    console.error("Database connection failed:", error);
  }
}

testDatabaseConnection();
