import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import {pool} from "./config/database.js";
import urlRoutes from "./routes/url.routes.js";
import {redirectUrlController} from "./controllers/url.controller.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

const PORT = process.env.PORT || 5000;


app.use("/api/urls", urlRoutes);
app.get("/:shortCode", redirectUrlController);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

async function testDatabaseConnection() {
    try {
        const result = await pool.query("SELECT NOW()");
        console.log("Database connection successful:", result.rows[0]);
    }catch (error) {
        console.error("Database connection failed:", error);
    }
}

testDatabaseConnection();