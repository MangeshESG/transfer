import dotenv from "dotenv";
dotenv.config();

import sql from "mssql";

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,

  server: process.env.DB_HOST,   // ONLY IP here
  port: Number(process.env.DB_PORT), // ensure number

  database: process.env.DB_NAME,

  options: {
    encrypt: false,                // ⚠️ change back to false
    trustServerCertificate: true,
    enableArithAbort: true,
  },

  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

export const connectDB = async () => {
  try {
    const pool = await sql.connect(config);
    console.log("✅ MSSQL Connected");
    return pool;
  } catch (err) {
    console.error("❌ DB Connection Failed:", err);
    process.exit(1); // stop app if DB fails
  }
};

export default sql;