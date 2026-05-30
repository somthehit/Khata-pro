import { readFileSync } from "fs";

const content = readFileSync(".env.local", "utf8");
const lines = content.split("\n");

for (const line of lines) {
  if (line.startsWith("SUPABASE_SERVICE_ROLE_KEY=")) {
    const value = line.slice(line.indexOf("=") + 1);
    // Strip surrounding quotes
    const key = value.replace(/^["']/, "").replace(/["']$/, "");
    console.log("Key length:", key.length);
    console.log("Starts with:", key.substring(0, 10));
    console.log("Ends with:", key.substring(key.length - 5));

    // Decode JWT payload
    const parts = key.split(".");
    if (parts.length === 3) {
      const decoded = Buffer.from(parts[1], "base64url").toString();
      console.log("Payload:", decoded);
    }
    break;
  }
}
