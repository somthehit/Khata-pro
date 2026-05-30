import postgres from "postgres";
import { config } from "dotenv";
config({ path: ".env.local" });

// Test 1: Check env vars
console.log("NEXT_PUBLIC_SUPABASE_URL:", process.env.NEXT_PUBLIC_SUPABASE_URL?.substring(0, 30) + "...");
console.log("SUPABASE_SERVICE_ROLE_KEY:", process.env.SUPABASE_SERVICE_ROLE_KEY?.substring(0, 30) + "...");

// Test 2: Call Supabase admin API directly via fetch
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log("\nTesting admin API...");
const response = await fetch(`${url}/auth/v1/admin/users`, {
  headers: {
    apikey: key,
    Authorization: `Bearer ${key}`,
  },
});

console.log("Status:", response.status, response.statusText);
const text = await response.text();
try {
  const data = JSON.parse(text);
  if (data.users) {
    console.log("Success! Users:", data.users.length);
  } else {
    console.log("Error:", JSON.stringify(data).substring(0, 200));
  }
} catch {
  console.log("Response body:", text.substring(0, 200));
}

// Test 3: Create a test user
console.log("\nTesting user creation...");
const createResponse = await fetch(`${url}/auth/v1/admin/users`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    apikey: key,
    Authorization: `Bearer ${key}`,
  },
  body: JSON.stringify({
    email: `test-${Date.now()}@example.com`,
    password: "test123456",
    email_confirm: true,
  }),
});

console.log("Create status:", createResponse.status);
const createText = await createResponse.text();
try {
  const createData = JSON.parse(createText);
  if (createData.id) {
    console.log("User created:", createData.id);
  } else {
    console.log("Error:", JSON.stringify(createData).substring(0, 300));
  }
} catch {
  console.log("Response:", createText.substring(0, 300));
}
