import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const shops = pgTable("shops", {
  id: serial("id").primaryKey(),
  shop: text("shop").notNull().unique(),
  accessToken: text("access_token").notNull(),
  scope: text("scope"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const widgets = pgTable("widgets", {
  id: serial("id").primaryKey(),
  shop: text("shop").notNull(),
  name: text("name").notNull(),
  timezone: text("timezone").notNull().default("UTC"),
  locationName: text("location_name").notNull(),
  latitude: text("latitude"),
  longitude: text("longitude"),
  temperatureUnit: text("temperature_unit").notNull().default("C"),
  showForecast: boolean("show_forecast").notNull().default(false),
  stylePreset: text("style_preset").notNull().default("compact"),
  refreshIntervalSeconds: integer("refresh_interval_seconds").notNull().default(600),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertShopSchema = createInsertSchema(shops).omit({
  id: true,
  createdAt: true,
});

export const insertWidgetSchema = createInsertSchema(widgets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateWidgetSchema = insertWidgetSchema.partial();

export type InsertShop = z.infer<typeof insertShopSchema>;
export type Shop = typeof shops.$inferSelect;

export type InsertWidget = z.infer<typeof insertWidgetSchema>;
export type UpdateWidget = z.infer<typeof updateWidgetSchema>;
export type Widget = typeof widgets.$inferSelect;
