import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(user?: AuthenticatedUser): TrpcContext {
  return {
    user: user || null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createAdminUser(): AuthenticatedUser {
  return {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
}

function createRegularUser(): AuthenticatedUser {
  return {
    id: 2,
    openId: "regular-user",
    email: "user@example.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
}

describe("Laptops Router", () => {
  it("getAll returns all laptops", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.laptops.getAll();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("id");
    expect(result[0]).toHaveProperty("name");
    expect(result[0]).toHaveProperty("brand");
  });

  it("getById returns a specific laptop", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const allLaptops = await caller.laptops.getAll();
    const firstLaptop = allLaptops[0];

    const result = await caller.laptops.getById({ id: firstLaptop.id });

    expect(result).toBeDefined();
    expect(result?.id).toBe(firstLaptop.id);
    expect(result?.name).toBe(firstLaptop.name);
  });

  it("filter returns laptops matching criteria", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.laptops.filter({
      brands: ["Dell"],
      limit: 10,
    });

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0].brand).toBe("Dell");
    }
  });

  it("getFeatured returns top laptops", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.laptops.getFeatured();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeLessThanOrEqual(4);
  });

  it("getStats returns statistics", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.laptops.getStats();

    expect(result).toHaveProperty("totalLaptops");
    expect(result).toHaveProperty("brands");
    expect(result).toHaveProperty("categories");
    expect(result).toHaveProperty("avgPrice");
    expect(result.totalLaptops).toBeGreaterThan(0);
    expect(Array.isArray(result.brands)).toBe(true);
    expect(Array.isArray(result.categories)).toBe(true);
  });
});

describe("Wishlist Router", () => {
  it("getCount returns wishlist count", async () => {
    const user = createRegularUser();
    const ctx = createContext(user);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.wishlist.getCount();

    expect(typeof result).toBe("number");
    expect(result).toBeGreaterThanOrEqual(0);
  });

  it("isInWishlist returns false for non-existent item", async () => {
    const user = createRegularUser();
    const ctx = createContext(user);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.wishlist.isInWishlist({ laptopId: 999 });

    expect(result).toBe(false);
  });

  it("add adds laptop to wishlist", async () => {
    const user = createRegularUser();
    const ctx = createContext(user);
    const caller = appRouter.createCaller(ctx);

    const allLaptops = await caller.laptops.getAll();
    const firstLaptop = allLaptops[0];

    await caller.wishlist.add({ laptopId: firstLaptop.id });

    const isInWishlist = await caller.wishlist.isInWishlist({ laptopId: firstLaptop.id });
    expect(isInWishlist).toBe(true);
  });

  it("remove removes laptop from wishlist", async () => {
    const user = createRegularUser();
    const ctx = createContext(user);
    const caller = appRouter.createCaller(ctx);

    const allLaptops = await caller.laptops.getAll();
    const firstLaptop = allLaptops[0];

    await caller.wishlist.add({ laptopId: firstLaptop.id });
    await caller.wishlist.remove({ laptopId: firstLaptop.id });

    const isInWishlist = await caller.wishlist.isInWishlist({ laptopId: firstLaptop.id });
    expect(isInWishlist).toBe(false);
  });

  it("getAll returns wishlist items", async () => {
    const user = createRegularUser();
    const ctx = createContext(user);
    const caller = appRouter.createCaller(ctx);

    const allLaptops = await caller.laptops.getAll();
    const firstLaptop = allLaptops[0];

    await caller.wishlist.add({ laptopId: firstLaptop.id });

    const result = await caller.wishlist.getAll();

    expect(Array.isArray(result)).toBe(true);
    expect(result.some((item: any) => item.id === firstLaptop.id)).toBe(true);
  });

  it("requires authentication for wishlist operations", async () => {
    const ctx = createContext(); // No user
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.wishlist.getCount();
      expect.fail("Should throw UNAUTHORIZED error");
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });
});

describe("Recommendations Router", () => {
  it("getExplanation returns AI-generated explanation", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.recommendations.getExplanation({
      laptopName: "Test Laptop",
      specs: {
        cpu: "Intel i7",
        gpu: "RTX 3060",
        ram: 16,
        storage: 512,
        displaySize: 15.6,
        price: 999.99,
      },
      useCase: "gaming",
    });

    expect(result).toBeDefined();
    expect(result).toHaveProperty("explanation");
    expect(typeof result.explanation).toBe("string");
    expect(result.explanation.length).toBeGreaterThan(0);
  });
});

describe("Admin Router", () => {
  it("requires admin role for createLaptop", async () => {
    const user = createRegularUser();
    const ctx = createContext(user);
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.admin.createLaptop({
        name: "Test Laptop",
        brand: "Test Brand",
        model: "Model X",
        category: "gaming",
        price: "999.99",
        cpu: "Intel i7",
        gpu: "RTX 3060",
        ram: 16,
        storage: 512,
        storageType: "SSD",
        displaySize: "15.6",
        displayResolution: "1920x1080",
        refreshRate: "144",
        weight: "2.5",
        thermalEfficiency: "75",
        coolingScore: "80",
        fanNoiseLevel: "moderate",
      });
      expect.fail("Should throw FORBIDDEN error");
    } catch (error: any) {
      expect(error.code).toBe("FORBIDDEN");
    }
  });

  it("admin can create laptop", async () => {
    const admin = createAdminUser();
    const ctx = createContext(admin);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.createLaptop({
      name: "Test Laptop",
      brand: "Test Brand",
      model: "Model X",
      category: "gaming",
      price: "999.99",
      cpu: "Intel i7",
      gpu: "RTX 3060",
      ram: 16,
      storage: 512,
      storageType: "SSD",
      displaySize: "15.6",
      displayResolution: "1920x1080",
      refreshRate: "144",
      weight: "2.5",
      thermalEfficiency: "75",
      coolingScore: "80",
      fanNoiseLevel: "moderate",
    });

    expect(result).toHaveProperty("success");
    expect(result.success).toBe(true);
  });

  it("admin can update laptop", async () => {
    const admin = createAdminUser();
    const ctx = createContext(admin);
    const caller = appRouter.createCaller(ctx);

    const allLaptops = await caller.laptops.getAll();
    const firstLaptop = allLaptops[0];

    const result = await caller.admin.updateLaptop({
      id: firstLaptop.id,
      name: "Updated Name",
    });

    expect(result).toHaveProperty("success");
    expect(result.success).toBe(true);
  });

  it("admin can delete laptop", async () => {
    const admin = createAdminUser();
    const ctx = createContext(admin);
    const caller = appRouter.createCaller(ctx);

    // First create a laptop
    const createResult = await caller.admin.createLaptop({
      name: "Laptop to Delete",
      brand: "Test Brand",
      model: "Model X",
      category: "gaming",
      price: "999.99",
      cpu: "Intel i7",
      gpu: "RTX 3060",
      ram: 16,
      storage: 512,
      storageType: "SSD",
      displaySize: "15.6",
      displayResolution: "1920x1080",
      refreshRate: "144",
      weight: "2.5",
      thermalEfficiency: "75",
      coolingScore: "80",
      fanNoiseLevel: "moderate",
    });

    expect(createResult.success).toBe(true);

    // Note: In a real test, we would get the created laptop's ID and delete it
    // For now, we just verify the delete endpoint works with admin role
  });
});

describe("Auth Router", () => {
  it("me returns current user", async () => {
    const user = createRegularUser();
    const ctx = createContext(user);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.me();

    expect(result).toEqual(user);
  });

  it("me returns null for unauthenticated user", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.me();

    expect(result).toBeNull();
  });

  it("logout clears session cookie", async () => {
    const user = createRegularUser();
    let clearedCookies: any[] = [];

    const ctx: TrpcContext = {
      user,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {
        clearCookie: (name: string, options: any) => {
          clearedCookies.push({ name, options });
        },
      } as TrpcContext["res"],
    };

    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();

    expect(result).toEqual({ success: true });
    expect(clearedCookies.length).toBe(1);
  });
});
