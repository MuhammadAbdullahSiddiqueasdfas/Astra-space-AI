import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import {
  createLaptop,
  updateLaptop,
  deleteLaptop,
  createLaptopSpec,
  updateLaptopSpec,
} from "../db";
import { storagePut } from "../storage";

export const adminRouter = router({
  createLaptop: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        brand: z.string(),
        model: z.string(),
        category: z.enum(["gaming", "ultrabook", "workstation", "budget"]),
        price: z.string(),
        cpu: z.string(),
        gpu: z.string(),
        ram: z.number(),
        storage: z.number(),
        storageType: z.string(),
        displaySize: z.string(),
        displayResolution: z.string(),
        refreshRate: z.string(),
        weight: z.string(),
        thermalEfficiency: z.string(),
        coolingScore: z.string(),
        fanNoiseLevel: z.string(),
        imageBase64: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      let imageUrl: string | undefined;

      // Handle image upload
      if (input.imageBase64) {
        try {
          const base64Data = input.imageBase64.split(",")[1] || input.imageBase64;
          const buffer = Buffer.from(base64Data, "base64");
          const result = await storagePut(
            `laptops/${Date.now()}-${input.name}.jpg`,
            buffer,
            "image/jpeg"
          );
          imageUrl = result.url;
        } catch (error) {
          console.error("Image upload failed:", error);
        }
      }

      const result = await createLaptop({
        name: input.name,
        brand: input.brand,
        model: input.model,
        category: input.category,
        price: input.price,
        cpu: input.cpu,
        gpu: input.gpu,
        ram: input.ram,
        storage: input.storage,
        storageType: input.storageType,
        displaySize: input.displaySize,
        displayResolution: input.displayResolution,
        refreshRate: parseInt(input.refreshRate),
        weight: input.weight,
        thermalEfficiency: parseInt(input.thermalEfficiency),
        coolingScore: parseInt(input.coolingScore),
        fanNoiseLevel: input.fanNoiseLevel,
        imageUrl,
      });

      return { success: true };
    }),

  updateLaptop: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        brand: z.string().optional(),
        model: z.string().optional(),
        category: z.enum(["gaming", "ultrabook", "workstation", "budget"]).optional(),
        price: z.string().optional(),
        cpu: z.string().optional(),
        gpu: z.string().optional(),
        ram: z.number().optional(),
        storage: z.number().optional(),
        storageType: z.string().optional(),
        displaySize: z.string().optional(),
        displayResolution: z.string().optional(),
        refreshRate: z.string().optional(),
        weight: z.string().optional(),
        thermalEfficiency: z.string().optional(),
        coolingScore: z.string().optional(),
        fanNoiseLevel: z.string().optional(),
        imageBase64: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const { id, ...updateData } = input;
      let imageUrl: string | undefined;

      // Handle image upload
      if (updateData.imageBase64) {
        try {
          const base64Data = updateData.imageBase64.split(",")[1] || updateData.imageBase64;
          const buffer = Buffer.from(base64Data, "base64");
          const result = await storagePut(
            `laptops/${Date.now()}-${updateData.name}.jpg`,
            buffer,
            "image/jpeg"
          );
          imageUrl = result.url;
        } catch (error) {
          console.error("Image upload failed:", error);
        }
      }

      const cleanedData: any = {};
      Object.entries(updateData).forEach(([key, value]) => {
        if (value !== undefined && key !== "imageBase64") {
          if (key === "refreshRate" || key === "thermalEfficiency" || key === "coolingScore") {
            cleanedData[key] = parseInt(value as string);
          } else {
            cleanedData[key] = value;
          }
        }
      });

      if (imageUrl) {
        cleanedData.imageUrl = imageUrl;
      }

      await updateLaptop(id, cleanedData);

      return { success: true };
    }),

  deleteLaptop: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user?.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await deleteLaptop(input.id);

      return { success: true };
    }),
});
