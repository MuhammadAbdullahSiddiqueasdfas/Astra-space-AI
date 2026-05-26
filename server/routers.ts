import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { adminRouter } from "./routers/admin";
import {
  getAllLaptopsWithSpecs,
  getLaptopById,
  filterLaptops,
  getFeaturedLaptops,
  getLaptopStats,
  getUserWishlist,
  isLaptopInWishlist,
  addToWishlist,
  removeFromWishlist,
  getWishlistCount,
} from "./db";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  laptops: router({
    getAll: publicProcedure.query(async () => {
      return await getAllLaptopsWithSpecs();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getLaptopById(input.id);
      }),

    filter: publicProcedure
      .input(
        z.object({
          search: z.string().optional(),
          brands: z.array(z.string()).optional(),
          categories: z.array(z.string()).optional(),
          minPrice: z.number().optional(),
          maxPrice: z.number().optional(),
          minRam: z.number().optional(),
          minStorage: z.number().optional(),
          sortBy: z.string().optional(),
          limit: z.number().optional(),
          offset: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        return await filterLaptops(input);
      }),

    getFeatured: publicProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return await getFeaturedLaptops(input?.limit);
      }),

    getStats: publicProcedure.query(async () => {
      return await getLaptopStats();
    }),
  }),

  wishlist: router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
      return await getUserWishlist(ctx.user.id);
    }),

    isInWishlist: protectedProcedure
      .input(z.object({ laptopId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await isLaptopInWishlist(ctx.user.id, input.laptopId);
      }),

    add: protectedProcedure
      .input(z.object({ laptopId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await addToWishlist(ctx.user.id, input.laptopId);
        return { success: true };
      }),

    remove: protectedProcedure
      .input(z.object({ laptopId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await removeFromWishlist(ctx.user.id, input.laptopId);
        return { success: true };
      }),

    getCount: protectedProcedure.query(async ({ ctx }) => {
      return await getWishlistCount(ctx.user.id);
    }),
  }),

  admin: adminRouter,

  recommendations: router({
    getExplanation: publicProcedure
      .input(
        z.object({
          laptopName: z.string(),
          specs: z.object({
            cpu: z.string(),
            gpu: z.string(),
            ram: z.number(),
            storage: z.number(),
            displaySize: z.number(),
            price: z.number(),
          }),
          useCase: z.string(),
        })
      )
      .query(async ({ input }) => {
        try {
          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content:
                  "You are an expert laptop recommendation assistant. Provide a brief, 1-2 sentence explanation of why this laptop is suitable for the given use case. Be specific and highlight key strengths.",
              },
              {
                role: "user",
                content: `Laptop: ${input.laptopName}\nSpecs: ${input.specs.cpu}, ${input.specs.gpu}, ${input.specs.ram}GB RAM, ${input.specs.storage}GB storage, ${input.specs.displaySize}" display, $${input.specs.price}\nUse Case: ${input.useCase}\n\nWhy is this laptop good for this use case?`,
              },
            ],
          });

          const explanation =
            response.choices[0]?.message?.content || "No explanation available";
          return { explanation };
        } catch (error) {
          console.error("Error generating explanation:", error);
          return {
            explanation:
              "This laptop offers excellent value and performance for your needs.",
          };
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
