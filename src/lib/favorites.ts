import { z } from "zod";
import { type AppButtonStyle } from "./app-button-style";
export const FAVORITES_DEFAULTS = {
  title: "Mijn favorieten",
  emptyText: "Je hebt nog geen favorieten. Voeg een product toe met het hartje.",
  buttonColor: "#5187e0",
  buttonStyle: "secondary" as AppButtonStyle,
  displayMode: "drawer" as "drawer" | "popup",
  pageUrl: "",
};
export const FavoritesSettings = z.object({
  title: z.string().min(1).max(100),
  emptyText: z.string().max(400),
  buttonColor: z.string().regex(/^#[0-9a-f]{6}$/i),
  buttonStyle: z.enum(["primary", "secondary", "tertiary", "outline", "ghost"]).catch("secondary").default("secondary"),
  displayMode: z.enum(["drawer", "popup"]),
  pageUrl: z
    .string()
    .max(2048)
    .refine(
      (v) => !v || (v.startsWith("/") && !v.startsWith("//")) || /^https:\/\//.test(v),
      "Gebruik een relatief pad of een https-adres",
    ),
});
export const FavoritesRequest = z
  .object({
    shop_id: z.string().uuid(),
    action: z.enum(["list", "add", "remove", "share", "shared"]),
    token: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .optional(),
    product_id: z
      .string()
      .regex(/^\d{1,20}$/)
      .optional(),
    share_token: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .optional(),
  })
  .superRefine((v, c) => {
    if (v.action === "shared" ? !v.share_token : !v.token)
      c.addIssue({ code: "custom", message: "Toegangstoken ontbreekt" });
    if ((v.action === "add" || v.action === "remove") && !v.product_id)
      c.addIssue({ code: "custom", message: "Product ontbreekt" });
  });
export function snapshotIds(ids: string[]) {
  return [...new Set(ids)].slice(0, 100);
}
export function safeProductUrl(value: unknown, shopUrl: string) {
  try {
    const u = new URL(String(value ?? ""), shopUrl.endsWith("/") ? shopUrl : shopUrl + "/");
    return u.origin === new URL(shopUrl).origin && /^https?:$/.test(u.protocol) ? u.href : shopUrl;
  } catch {
    return shopUrl;
  }
}
