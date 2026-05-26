import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, laptops, laptopSpecs, InsertLaptop, InsertLaptopSpecs, wishlist, InsertWishlist } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Laptop queries
export async function getAllLaptopsWithSpecs() {
  const db = await getDb();
  if (!db) return [];

  const result: any[] = await db
    .select({
      laptop: laptops,
      specs: laptopSpecs,
    })
    .from(laptops)
    .leftJoin(laptopSpecs, eq(laptops.id, laptopSpecs.laptopId));

  return result.map((row: any) => ({
    ...row.laptop,
    specs: row.specs,
  }));
}

export async function getLaptopById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result: any[] = await db
    .select({
      laptop: laptops,
      specs: laptopSpecs,
    })
    .from(laptops)
    .leftJoin(laptopSpecs, eq(laptops.id, laptopSpecs.laptopId))
    .where(eq(laptops.id, id))
    .limit(1);

  if (result.length === 0) return null;

  return {
    ...result[0].laptop,
    specs: result[0].specs,
  };
}

export async function filterLaptops(filters: {
  search?: string;
  brands?: string[];
  categories?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRam?: number;
  minStorage?: number;
  sortBy?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  let query: any = db
    .select({
      laptop: laptops,
      specs: laptopSpecs,
    })
    .from(laptops)
    .leftJoin(laptopSpecs, eq(laptops.id, laptopSpecs.laptopId));

  const conditions: any[] = [];

  if (filters.search) {
    const { like } = await import("drizzle-orm");
    conditions.push(
      like(laptops.name, `%${filters.search}%`)
    );
  }

  if (filters.brands && filters.brands.length > 0) {
    const { inArray } = await import("drizzle-orm");
    conditions.push(inArray(laptops.brand, filters.brands));
  }

  if (filters.categories && filters.categories.length > 0) {
    const { inArray } = await import("drizzle-orm");
    conditions.push(inArray(laptops.category, filters.categories as any));
  }

  if (filters.minPrice !== undefined) {
    const { gte } = await import("drizzle-orm");
    conditions.push(gte(laptops.price, filters.minPrice.toString() as any));
  }

  if (filters.maxPrice !== undefined) {
    const { lte } = await import("drizzle-orm");
    conditions.push(lte(laptops.price, filters.maxPrice.toString() as any));
  }

  if (filters.minRam !== undefined) {
    const { gte } = await import("drizzle-orm");
    conditions.push(gte(laptops.ram, filters.minRam));
  }

  if (filters.minStorage !== undefined) {
    const { gte } = await import("drizzle-orm");
    conditions.push(gte(laptops.storage, filters.minStorage));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions));
  }

  // Apply sorting
  const { desc } = await import("drizzle-orm");
  if (filters.sortBy === "price-asc") {
    query = query.orderBy(laptops.price);
  } else if (filters.sortBy === "price-desc") {
    query = query.orderBy(desc(laptops.price));
  } else if (filters.sortBy === "newest") {
    query = query.orderBy(desc(laptops.createdAt));
  } else {
    // Default: sort by overall score descending
    query = query.orderBy(desc(laptopSpecs.overallScore));
  }

  // Apply pagination
  if (filters.limit) {
    query = query.limit(filters.limit);
  }
  if (filters.offset) {
    query = query.offset(filters.offset);
  }

  const result = await query;

  return result.map((row: any) => ({
    ...row.laptop,
    specs: row.specs,
  }));
}

export async function getFeaturedLaptops(limit = 4) {
  const db = await getDb();
  if (!db) return [];

  const { desc } = await import("drizzle-orm");
  const result: any[] = await db
    .select({
      laptop: laptops,
      specs: laptopSpecs,
    })
    .from(laptops)
    .leftJoin(laptopSpecs, eq(laptops.id, laptopSpecs.laptopId))
    .orderBy(desc(laptopSpecs.overallScore))
    .limit(limit);

  return result.map((row: any) => ({
    ...row.laptop,
    specs: row.specs,
  }));
}

export async function getLaptopStats() {
  const db = await getDb();
  if (!db) {
    return {
      totalLaptops: 0,
      brands: [],
      categories: [],
      avgPrice: 0,
    };
  }

  const allLaptops = await getAllLaptopsWithSpecs();

  const brands = Array.from(new Set(allLaptops.map((l: any) => l.brand)));
  const categories = Array.from(new Set(allLaptops.map((l: any) => l.category)));
  const avgPrice = allLaptops.length > 0
    ? allLaptops.reduce((sum: number, l: any) => sum + parseFloat(l.price), 0) / allLaptops.length
    : 0;

  return {
    totalLaptops: allLaptops.length,
    brands,
    categories,
    avgPrice,
  };
}

// Wishlist queries
export async function getUserWishlist(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const result: any[] = await db
    .select({
      laptop: laptops,
      specs: laptopSpecs,
    })
    .from(wishlist)
    .innerJoin(laptops, eq(wishlist.laptopId, laptops.id))
    .leftJoin(laptopSpecs, eq(laptops.id, laptopSpecs.laptopId))
    .where(eq(wishlist.userId, userId));

  return result.map((row: any) => ({
    ...row.laptop,
    specs: row.specs,
  }));
}

export async function isLaptopInWishlist(userId: number, laptopId: number) {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select()
    .from(wishlist)
    .where(and(eq(wishlist.userId, userId), eq(wishlist.laptopId, laptopId)))
    .limit(1);

  return result.length > 0;
}

export async function addToWishlist(userId: number, laptopId: number) {
  const db = await getDb();
  if (!db) return;

  const exists = await isLaptopInWishlist(userId, laptopId);
  if (exists) return;

  await db.insert(wishlist).values({
    userId,
    laptopId,
  });
}

export async function removeFromWishlist(userId: number, laptopId: number) {
  const db = await getDb();
  if (!db) return;

  await db.delete(wishlist).where(
    and(eq(wishlist.userId, userId), eq(wishlist.laptopId, laptopId))
  );
}

export async function getWishlistCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;

  const result: any[] = await db
    .select()
    .from(wishlist)
    .where(eq(wishlist.userId, userId));

  return result.length;
}

// Admin CRUD operations
export async function createLaptop(data: InsertLaptop) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(laptops).values(data);
  return result;
}

export async function updateLaptop(id: number, data: Partial<InsertLaptop>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.update(laptops).set(data).where(eq(laptops.id, id));
  return result;
}

export async function deleteLaptop(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Delete specs first
  await db.delete(laptopSpecs).where(eq(laptopSpecs.laptopId, id));
  
  // Then delete laptop
  const result = await db.delete(laptops).where(eq(laptops.id, id));
  return result;
}

export async function createLaptopSpec(data: InsertLaptopSpecs) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(laptopSpecs).values(data);
  return result;
}

export async function updateLaptopSpec(laptopId: number, data: Partial<InsertLaptopSpecs>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.update(laptopSpecs).set(data).where(eq(laptopSpecs.laptopId, laptopId));
  return result;
}
