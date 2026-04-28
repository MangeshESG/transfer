import express from "express";
import sql from "../config/db.js";
import path from "path";
import fs from "fs";

const router = express.Router();

/**
 * Absolute uploads directory (FIXED)
 */
const UPLOAD_DIR = path.resolve("uploads");

/**
 * GET /api/download/:code
 */
router.get("/:code", async (req, res) => {
  try {
    const { code } = req.params;

    console.log("📥 Download request:", code);

    // ✅ 1. Validate code (ONLY 6 digits allowed)
    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({
        success: false,
        error: "Invalid code format"
      });
    }

    // ✅ 2. Fetch from DB
    const result = await sql.query`
      SELECT * FROM files WHERE code = ${code}
    `;

    const file = result.recordset[0];

    if (!file) {
      return res.status(404).json({
        success: false,
        error: "Invalid or expired link"
      });
    }

    // ✅ 3. Expiry check
    if (new Date(file.expires_at) < new Date()) {
      return res.status(410).json({
        success: false,
        error: "File has expired"
      });
    }

    // ✅ 4. Safe absolute file path
    const filePath = path.join(UPLOAD_DIR, file.storage_path);

    console.log("📂 File path:", filePath);

    if (!fs.existsSync(filePath)) {
      console.error("❌ File missing:", filePath);

      return res.status(404).json({
        success: false,
        error: "File not found on server"
      });
    }

    // ✅ 5. Increment download count
    await sql.query`
      UPDATE files 
      SET download_count = ISNULL(download_count, 0) + 1
      WHERE id = ${file.id}
    `;

    // ✅ 6. Force download headers (important for IIS)
    res.setHeader("Content-Disposition", `attachment; filename="${file.original_name}"`);
    res.setHeader("Content-Type", file.mime_type || "application/octet-stream");

    // ✅ 7. Send file
    return res.sendFile(filePath);

  } catch (err) {
    console.error("❌ Download error:", err);

    res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
});

export default router;