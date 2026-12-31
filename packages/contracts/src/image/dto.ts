import { z } from "zod";

export const ImageKeySchema = z.string().regex(/^pages\/[\da-f-]{36}\/[\w-]+\.(?:jpg|png|gif|webp)$/);

export const PageImageSlotSchema = z.enum(["avatar", "cover"]);

export const BrandSlotSchema = z.enum(["logo", "favicon"]);

export const PageImagesSchema = z.object({ avatar: z.string().array(), cover: z.string().array() });

export const RemoveImageBodySchema = z.object({ address: z.string().min(1) });

export const OrderImagesBodySchema = z.object({ order: z.string().min(1).array().min(1) });

export const BackgroundImageSchema = z.object({ backgroundImage: z.string() });

export const ImageAddressSchema = z.object({ address: z.string() });

export type BackgroundImage = z.infer<typeof BackgroundImageSchema>;
export type ImageAddress = z.infer<typeof ImageAddressSchema>;
export type OrderImagesBody = z.infer<typeof OrderImagesBodySchema>;
export type ImageKey = z.infer<typeof ImageKeySchema>;
export type PageImageSlot = z.infer<typeof PageImageSlotSchema>;
export type BrandSlot = z.infer<typeof BrandSlotSchema>;
export type PageImages = z.infer<typeof PageImagesSchema>;
export type RemoveImageBody = z.infer<typeof RemoveImageBodySchema>;
