import sql from "../config/db.js";

export async function cleanupExpiredFiles() {
  console.log("🧹 Cleanup job started");

  try {
    const result = await sql.query`
      UPDATE files
      SET is_expired = 1
      WHERE expires_at < GETDATE() AND (is_expired IS NULL OR is_expired = 0)
    `;

    console.log(`✅ Marked expired files`);
  } catch (error) {
    console.error("Cleanup error:", error);
  }
}