import pg from "pg";
import { config } from "dotenv";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

config({ path: ".env.local" });
const __dirname = dirname(fileURLToPath(import.meta.url));

const sqlContent = readFileSync(
  resolve(__dirname, "../lib/db/automation/00001_automation_engine.sql"),
  "utf8",
);

const pool = new pg.Pool({ connectionString: process.env.DIRECT_URL });

// pg handles multi-statement queries fine
try {
  const result = await pool.query(sqlContent);
  console.log("Automation SQL executed successfully");
  console.log(`Affected rows:`, typeof result.rowCount === 'number' ? result.rowCount : 'multiple results');
} catch (err) {
  console.error("Error:", err.message?.substring(0, 800));
  if (err.position) {
    // Show context around the error position
    const pos = parseInt(err.position);
    console.log("Position:", pos);
    console.log("Context:", sqlContent.substring(Math.max(0, pos - 50), pos + 50));
  }
}

await pool.end();
