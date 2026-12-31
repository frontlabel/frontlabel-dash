import { test, expect } from "bun:test";
import { appliesTo, normalizeTargeting, DEFAULT_TARGETING } from "../lib/targeting";
import { APPS_CATALOG, appRank } from "../lib/apps-catalog";
const selected = { mode: "selected", categoryIds: ["10"], productIds: ["20"], excludedProductIds: ["30"] };
test("uitgesloten producten winnen, ook bij alle producten", () => {
  expect(appliesTo({ ...selected, mode: "all" }, "30", ["10"])).toBe(false);
  expect(appliesTo(selected, "30", ["10"])).toBe(false);
});
test("gekozen categorie of product is voldoende", () => {
  expect(appliesTo(selected, "21", ["10"])).toBe(true);
  expect(appliesTo(selected, "20", [])).toBe(true);
  expect(appliesTo(selected, "21", ["11"])).toBe(false);
});
test("lege selectie toont niets; standaard blijft alle producten", () => {
  expect(appliesTo({ ...DEFAULT_TARGETING, mode: "selected" }, "1", [])).toBe(false);
  expect(appliesTo(normalizeTargeting(null), "1", [])).toBe(true);
  expect(appliesTo(normalizeTargeting({ mode: "kapot" }), "1", [])).toBe(false);
});
test("actief komt vóór uit, beschikbaar en binnenkort", () => {
  const app = APPS_CATALOG.find(a => a.slug === "tile-calculator");
  const soon = APPS_CATALOG.find(a => a.slug === "conversion-boost");
  expect([appRank(app, true), appRank(app, false), appRank(app, undefined), appRank(soon, true)]).toEqual([0, 1, 2, 3]);
});
