import { pgTable, text, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const worldsTable = pgTable("worlds", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  isLocked: boolean("is_locked").notNull().default(false),
  description: text("description"),
});

export const insertWorldSchema = createInsertSchema(worldsTable);
export type InsertWorld = z.infer<typeof insertWorldSchema>;
export type World = typeof worldsTable.$inferSelect;
