import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import cron from "node-cron";
import { cleanupExpiredFiles } from "./jobs/cleanupExpiredFiles.js";
import { connectDB } from "./config/db.js";

const PORT = process.env.PORT || 5001;
// Start server only after DB connects
const startServer = async () => {
  try {
    await connectDB();

    // ✅ CRITICAL FIX: bind to all interfaces
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`✅ Transfer backend running on port ${PORT}`);
    });

    // (optional) start cron if needed
    // cron.schedule("0 * * * *", cleanupExpiredFiles);

  } catch (error) {
    console.error("❌ Server failed to start:", error);
    process.exit(1);
  }
};

startServer();