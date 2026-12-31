import { test, expect } from "bun:test";
import { appButtonAppearance, normalizeButtonStyle, PRIMARY_BUTTON_WARNING } from "../lib/app-button-style";
import { FAVORITES_DEFAULTS, FavoritesSettings } from "../lib/favorites";

test("Knoppen zonder expliciete keuze zijn secundair, ook bij bestaande favorieteninstellingen", () => {
  expect(normalizeButtonStyle(undefined)).toBe("secondary");
  expect(normalizeButtonStyle("onbekend")).toBe("secondary");
  const { buttonStyle, ...legacy } = FAVORITES_DEFAULTS;
  expect(FavoritesSettings.parse(legacy).buttonStyle).toBe("secondary");
  expect(appButtonAppearance(undefined, "#006FEE").backgroundColor).not.toBe("#006FEE");
});

test("Een eigen kleur maakt een secundaire knop niet primair", () => {
  expect(appButtonAppearance("secondary", "#FF8800").backgroundColor).toBe("#FF880018");
  expect(appButtonAppearance("primary", "#FF8800").backgroundColor).toBe("#FF8800");
  expect(PRIMARY_BUTTON_WARNING).toContain("Een tweede primaire knop kan afleiden");
});