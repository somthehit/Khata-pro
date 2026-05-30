import postgres from "postgres";
import { config } from "dotenv";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

config({ path: ".env.local" });

const __dirname = dirname(fileURLToPath(import.meta.url));
const content = readFileSync(
  resolve(__dirname, "../lib/db/automation/00001_automation_engine.sql"),
  "utf8",
);

const sql = postgres(process.env.DIRECT_URL, { prepare: false });

try {
  await sql.unsafe(content);
  console.log("Automation SQL executed successfully");
} catch (err) {
  console.error("Error:", err.message?.substring(0, 500));
}

await sql.end();
