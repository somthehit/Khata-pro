import { pgTable, text, uuid, timestamp, jsonb, inet } from "drizzle-orm/pg-core";

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  userId: uuid("user_id").notNull(),
  organizationId: uuid("organization_id").notNull(),
  actionType: text("action_type").notNull(),
  module: text("module").notNull(),
  recordId: text("record_id"),
  oldValue: jsonb("old_value"),
  newValue: jsonb("new_value"),
  ipAddress: inet("ip_address"),
  userAgent: text("user_agent"),
  sessionId: text("session_id"),
  reason: text("reason"),
});
