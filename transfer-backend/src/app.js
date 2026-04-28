import express from "express";
import cors from "cors";
import sql from "./config/db.js"; // ✅ MSSQL import

import uploadRoute from "./routes/upload.js";
import downloadRoute from "./routes/download.js";

const app = express();

app.use(cors());
app.use(express.json());

app.set("trust proxy", true); // ✅ REQUIRED when behind IIS/ARR

// ✅ Root route
app.get("/", (req, res) => {
  res.send("Transfer backend is running 🚀");
});

// ✅ Routes
app.use("/upload", uploadRoute);
app.use("/download", downloadRoute);

// ✅ DB Health Check (MSSQL version)
app.get("/health/db", async (req, res) => {
  console.log("🔥 HIT /health/db");

  try {
    const result = await sql.query`SELECT TOP 1 id FROM files`;

    res.json({
      success: true,
      message: "Database connected successfully",
      data: result.recordset
    });

  } catch (error) {
    console.error("❌ DB ERROR:", error);

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default app;