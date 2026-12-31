import { test, expect, mock, afterAll } from "bun:test";
const shopId = "285f5ab4-692c-4b3a-9e17-ded5f2797064";
let enabled = true;
let settings = { targeting: { mode: "selected", categoryIds: ["10"], productIds: ["20"], excludedProductIds: ["30"] } };
mock.module("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: table => {
  const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: table === "shops" ? { status: "connected", ecom_url: "https://shop.example/nl/", api_key: "test", api_secret: "test", api_language: "nl" } : { enabled, settings }, error: null }) };
  return q;
} } }));
const { handleTargeting } = await import("../lib/targeting.server");
const original = globalThis.fetch;
let called = 0;
globalThis.fetch = async () => { called++; return Response.json({ categoriesProducts: [{ category: { resource: { id: 10 } } }] }); };
afterAll(() => { globalThis.fetch = original; });
const request = (id, origin = "https://shop.example") => handleTargeting(new Request(`https://app.example/api/public/targeting?shop_id=${shopId}&app_slug=tile-calculator&product_id=${id}`, { headers: { Origin: origin } }));
test("uitgesloten product verschijnt niet en vereist geen Lightspeed-aanvraag", async () => {
  called = 0;
  expect(await (await request("30")).json()).toEqual({ applies: false });
  expect(called).toBe(0);
});
test("gekozen product of echte categoriekoppeling verschijnt wel", async () => {
  expect(await (await request("20")).json()).toEqual({ applies: true });
  expect(await (await request("21")).json()).toEqual({ applies: true });
});
test("andere herkomst, uitgeschakelde app en ongeldige invoer zijn geweigerd", async () => {
  expect((await request("20", "https://other.example")).status).toBe(403);
  expect((await request("bad")).status).toBe(400);
  enabled = false;
  expect((await request("20")).status).toBe(403);
  enabled = true;
});
test("categoriecontrole faalt veilig", async () => {
  globalThis.fetch = async () => new Response(null, { status: 500 });
  expect((await request("21")).status).toBe(502);
});
