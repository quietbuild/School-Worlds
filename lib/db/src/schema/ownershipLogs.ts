import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ownershipLogsTable = pgTable("ownership_logs", {
  id: serial("id").primaryKey(),
  oldOwnerName: text("old_owner_name").notNull(),
  newOwnerName: text("new_owner_name").notNull(),
  transferredAt: timestamp("transferred_at").notNull().defaultNow(),
  signature: text("signature").notNull(),
});

export const insertOwnershipLogSchema = createInsertSchema(ownershipLogsTable).omit({ id: true, transferredAt: true });
export type InsertOwnershipLog = z.infer<typeof insertOwnershipLogSchema>;
export type OwnershipLog = typeof ownershipLogsTable.$inferSelect;
