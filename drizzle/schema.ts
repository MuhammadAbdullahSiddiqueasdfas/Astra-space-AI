import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Laptops table storing core laptop information.
 */
export const laptops = mysqlTable("laptops", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  brand: varchar("brand", { length: 100 }).notNull(),
  model: varchar("model", { length: 100 }).notNull(),
  category: mysqlEnum("category", ["gaming", "ultrabook", "workstation", "budget"]).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  cpu: varchar("cpu", { length: 255 }).notNull(),
  gpu: varchar("gpu", { length: 255 }).notNull(),
  ram: int("ram").notNull(), // in GB
  storage: int("storage").notNull(), // in GB
  storageType: varchar("storageType", { length: 50 }).notNull(), // SSD, HDD
  displaySize: decimal("displaySize", { precision: 4, scale: 2 }).notNull(), // in inches
  displayResolution: varchar("displayResolution", { length: 50 }).notNull(), // e.g., "1920x1080"
  refreshRate: int("refreshRate").notNull(), // in Hz
  weight: decimal("weight", { precision: 5, scale: 2 }).notNull(), // in kg
  thermalEfficiency: int("thermalEfficiency").notNull(), // 0-100 score
  coolingScore: int("coolingScore").notNull(), // 0-100 score
  fanNoiseLevel: varchar("fanNoiseLevel", { length: 50 }).notNull(), // quiet, moderate, loud
  imageUrl: text("imageUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Laptop = typeof laptops.$inferSelect;
export type InsertLaptop = typeof laptops.$inferInsert;

/**
 * Laptop specs table storing performance scores for each laptop.
 */
export const laptopSpecs = mysqlTable("laptop_specs", {
  id: int("id").autoincrement().primaryKey(),
  laptopId: int("laptopId").notNull(),
  overallScore: int("overallScore").notNull(), // 0-100
  gamingScore: int("gamingScore").notNull(), // 0-100
  productivityScore: int("productivityScore").notNull(), // 0-100
  aiMlScore: int("aiMlScore").notNull(), // 0-100
  portabilityScore: int("portabilityScore").notNull(), // 0-100
  thermalScore: int("thermalScore").notNull(), // 0-100
  batteryOfficeWork: decimal("batteryOfficeWork", { precision: 4, scale: 1 }).notNull(), // hours
  batteryGaming: decimal("batteryGaming", { precision: 4, scale: 1 }).notNull(), // hours
  batteryProgramming: decimal("batteryProgramming", { precision: 4, scale: 1 }).notNull(), // hours
  batteryAiMl: decimal("batteryAiMl", { precision: 4, scale: 1 }).notNull(), // hours
  thermalLightLoad: int("thermalLightLoad").notNull(), // temperature in Celsius
  thermalMediumLoad: int("thermalMediumLoad").notNull(), // temperature in Celsius
  thermalHeavyLoad: int("thermalHeavyLoad").notNull(), // temperature in Celsius
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LaptopSpecs = typeof laptopSpecs.$inferSelect;
export type InsertLaptopSpecs = typeof laptopSpecs.$inferInsert;

/**
 * Wishlist table for storing user's saved laptops.
 */
export const wishlist = mysqlTable("wishlist", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  laptopId: int("laptopId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Wishlist = typeof wishlist.$inferSelect;
export type InsertWishlist = typeof wishlist.$inferInsert;
