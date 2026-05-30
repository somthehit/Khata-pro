import pg from "pg";
import { config } from "dotenv";
config({ path: ".env.local" });

const pool = new pg.Pool({ connectionString: process.env.DIRECT_URL });

try {
  const res = await pool.query(
    `SELECT proname FROM pg_proc 
     WHERE pronamespace = 'public'::regnamespace 
       AND prokind = 'f'
     ORDER BY proname`,
  );
  console.log("Functions created:", res.rows.length);
  for (const r of res.rows) {
    console.log(" -", r.proname);
  }

  const v = await pool.query(
    `SELECT viewname FROM pg_views WHERE schemaname = 'public' ORDER BY viewname`,
  );
  console.log("\nViews created:", v.rows.length);
  for (const r of v.rows) {
    console.log(" -", r.viewname);
  }

  const tg = await pool.query(
    `SELECT tgname, relid::regclass AS table_name 
     FROM pg_trigger 
     WHERE NOT tgisinternal 
     ORDER BY tgname`,
  );
  console.log("\nTriggers created:", tg.rows.length);
  for (const r of tg.rows) {
    console.log(" -", r.tgname, "on", r.table_name);
  }
} catch (err) {
  console.error("Error:", err.message);
}

await pool.end();
