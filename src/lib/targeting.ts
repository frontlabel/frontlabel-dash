import { z } from "zod";
const ids = z.array(z.string().regex(/^\d{1,20}$/)).max(500).default([]);
export const TargetingSchema = z.object({
  mode: z.enum(["all", "selected"]).default("all"),
  categoryIds: ids,
  productIds: ids,
  excludedProductIds: ids,
});
export type Targeting = z.infer<typeof TargetingSchema>;
export const DEFAULT_TARGETING: Targeting = { mode: "all", categoryIds: [], productIds: [], excludedProductIds: [] };
export function normalizeTargeting(value: unknown): Targeting {
  if (value == null) return { ...DEFAULT_TARGETING };
  const parsed = TargetingSchema.safeParse(value);
  // Invalid saved restrictions must never accidentally enable every product.
  return parsed.success ? parsed.data : { ...DEFAULT_TARGETING, mode: "selected" };
}
export function appliesTo(targeting: Targeting, productId: string, categoryIds: string[]): boolean {
  if (targeting.excludedProductIds.includes(productId)) return false;
  return targeting.mode === "all" || targeting.productIds.includes(productId) || categoryIds.some(id => targeting.categoryIds.includes(id));
}
