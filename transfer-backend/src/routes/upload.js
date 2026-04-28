import express from "express";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import sql from "../config/db.js";
import fs from "fs";
import path from "path";
import {
  isUploadNotificationEnabled,
  sendUploadNotificationEmail,
} from "../services/uploadNotificationEmail.js";

const router = express.Router();

const UPLOAD_DIR = path.resolve("uploads");
const DEFAULT_EXPIRY_MINUTES = 1440;
const ALLOWED_EXPIRY_MINUTES = [5, 10, 20, 30, 60, 360, 720, 1440];

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

function formatExpiryDuration(minutes) {
  if (minutes % 1440 === 0) {
    const days = minutes / 1440;
    return `${days} ${days === 1 ? "day" : "days"}`;
  }

  if (minutes % 60 === 0) {
    const hours = minutes / 60;
    return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  }

  return `${minutes} minutes`;
}

function getPublicBaseUrl(req) {
  if (process.env.PUBLIC_APP_URL) {
    return process.env.PUBLIC_APP_URL.replace(/\/+$/, "");
  }

  const forwardedProto = req.get("x-forwarded-proto");
  const protocol = forwardedProto || req.protocol || "https";

  return `${protocol}://${req.get("host")}`;
}

function normalizeExpiryMinutes(value) {
  if (value === undefined || value === null) {
    return DEFAULT_EXPIRY_MINUTES;
  }

  const rawValue = Array.isArray(value) ? value[0] : value;

  if (rawValue === "") {
    return DEFAULT_EXPIRY_MINUTES;
  }

  if (typeof rawValue === "number" && Number.isFinite(rawValue)) {
    return rawValue;
  }

  const normalizedValue = String(rawValue).trim().toLowerCase();
  const numericValue = Number(normalizedValue);

  if (Number.isFinite(numericValue)) {
    return numericValue;
  }

  const aliasMap = new Map([
    ["5m", 5],
    ["5 min", 5],
    ["5 mins", 5],
    ["5 minute", 5],
    ["5 minutes", 5],
    ["10m", 10],
    ["10 min", 10],
    ["10 mins", 10],
    ["10 minute", 10],
    ["10 minutes", 10],
    ["20m", 20],
    ["20 min", 20],
    ["20 mins", 20],
    ["20 minute", 20],
    ["20 minutes", 20],
    ["30m", 30],
    ["30 min", 30],
    ["30 mins", 30],
    ["30 minute", 30],
    ["30 minutes", 30],
    ["1h", 60],
    ["1 hr", 60],
    ["1 hour", 60],
    ["6h", 360],
    ["6 hr", 360],
    ["6 hours", 360],
    ["12h", 720],
    ["12 hr", 720],
    ["12 hours", 720],
    ["24h", 1440],
    ["24 hr", 1440],
    ["24 hours", 1440],
    ["1d", 1440],
    ["1 day", 1440],
  ]);

  return aliasMap.get(normalizedValue);
}

async function generateUniqueNumericCode() {
  let code;
  let exists = true;

  while (exists) {
    code = Math.floor(100000 + Math.random() * 900000).toString();

    const result = await sql.query`
      SELECT id FROM files WHERE code = ${code}
    `;

    exists = result.recordset.length > 0;
  }

  return code;
}

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "No file uploaded",
      });
    }

    const rawExpiryMinutes = req.body.expiryMinutes;
    const expiryMinutes = normalizeExpiryMinutes(rawExpiryMinutes);

    if (!ALLOWED_EXPIRY_MINUTES.includes(expiryMinutes)) {
      console.warn("Invalid expiry time received:", rawExpiryMinutes);

      return res.status(400).json({
        success: false,
        error: "Invalid expiry time",
        allowedExpiryMinutes: ALLOWED_EXPIRY_MINUTES,
      });
    }

    const file = req.file;
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);
    const expiresIn = formatExpiryDuration(expiryMinutes);
    const code = await generateUniqueNumericCode();
    const fileId = uuidv4();
    const fileName = `${fileId}-${file.originalname}`;
    const filePath = path.join(UPLOAD_DIR, fileName);
    const downloadUrl = `${getPublicBaseUrl(req)}/d/${code}`;

    fs.writeFileSync(filePath, file.buffer);

    await sql.query`
      INSERT INTO files (
        code,
        original_name,
        mime_type,
        file_size,
        storage_path,
        expires_at,
        download_count
      )
      VALUES (
        ${code},
        ${file.originalname},
        ${file.mimetype},
        ${file.size},
        ${fileName},
        ${expiresAt},
        0
      )
    `;

    await sql.query`
      IF EXISTS (SELECT 1 FROM stats)
        UPDATE stats SET total_uploads = total_uploads + 1
      ELSE
        INSERT INTO stats (total_uploads) VALUES (1)
    `;

    if (isUploadNotificationEnabled()) {
      sendUploadNotificationEmail({
        code,
        originalName: file.originalname,
        fileSize: file.size,
        expiresAt,
        expiresIn,
        downloadUrl,
      }).catch((emailError) => {
        console.error("Upload notification email failed:", emailError);
      });
    }

    res.json({
      success: true,
      code,
      expiresIn,
    });
  } catch (err) {
    console.error("Upload error:", err);

    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const result = await sql.query`
      SELECT TOP 1 total_uploads FROM stats
    `;

    res.json({
      success: true,
      totalUploads: result.recordset[0]?.total_uploads || 0,
    });
  } catch (err) {
    console.error("Stats error:", err);

    res.status(500).json({
      success: false,
      error: "Failed to fetch stats",
    });
  }
});

export default router;
