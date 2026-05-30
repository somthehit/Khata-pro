import pg from "pg";
import { config } from "dotenv";
config({ path: ".env.local" });

const pool = new pg.Pool({ connectionString: process.env.DIRECT_URL });

try {
  await pool.query(`CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;`);
  console.log("Function created successfully");
} catch (err) {
  console.error("Error:", err.message?.substring(0, 300));
}
await pool.end();
