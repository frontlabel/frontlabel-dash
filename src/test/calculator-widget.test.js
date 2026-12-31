import { test, expect } from "bun:test";
import { runInNewContext } from "node:vm";
import { buildTileCalculatorScript } from "../lib/widget-scripts.server";

function storefront(settings, applies = true) {
  const elements = [];
  function element(tag) {
    const attributes = {}, listeners = {}, classes = new Set();
    const el = { tag, attributes, listeners, children: [], style: {}, className: "", value: "",
      classList: { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c) },
      setAttribute: (k, v) => { attributes[k] = v; },
      getAttribute: k => attributes[k],
      appendChild(child) { this.children.push(child); child.parentNode = this; },
      insertBefore(child) { this.appendChild(child); },
      addEventListener: (name, callback) => { listeners[name] = callback; },
      remove() { this.removed = true; }, focus() {},
      querySelector(selector) { return fields[selector] ?? null; },
    };
    elements.push(el); return el;
  }
  const fields = {};
  for (const cls of ["len", "wid", "mar", "info", "calc", "res", "x"]) fields[`.slbl-tc-${cls}`] = element("input");
  fields['.slbl-tc-len'].value = "4"; fields['.slbl-tc-wid'].value = "3"; fields['.slbl-tc-mar'].value = "10";
  fields['input[name="product"]'] = { value: "30" };
  const body = element("body"), root = element("html"), form = element("form"); body.appendChild(form);
  const document = { readyState: "complete", body, documentElement: root, head: element("head"), createElement: element,
    getElementById: () => form, querySelector: () => null };
  runInNewContext(buildTileCalculatorScript(settings, "285f5ab4-692c-4b3a-9e17-ded5f2797064", "https://app.example"), {
    window: {}, document, fetch: async () => ({ ok: true, json: async () => ({ applies }) }),
  });
  return { elements, fields, root, body };
}
test("Inline toont direct een formulier zonder dialoog, openingsknop of scrollblokkering", () => {
  const page = storefront({ displayMode: "inline" });
  expect(page.elements.some(e => e.className.includes("slbl-tc-inline"))).toBe(true);
  expect(page.elements.some(e => e.attributes.role === "dialog")).toBe(false);
  expect(page.elements.some(e => e.textContent === "Bereken hoeveel je nodig hebt")).toBe(false);
  expect(page.root.classList.contains("slbl-tc-locked")).toBe(false);
  page.fields['.slbl-tc-calc'].listeners.click();
  expect(page.fields['.slbl-tc-res'].innerHTML).toContain("12,00");
  expect(page.fields['.slbl-tc-res'].innerHTML).toContain("13,20");
});
for (const mode of ["popup", "drawer"]) test(`${mode} opent alleen na klikken en sluiten heft scrollblokkering op`, () => {
  const page = storefront({ displayMode: mode });
  expect(page.elements.some(e => e.attributes.role === "dialog")).toBe(false);
  page.elements.find(e => e.textContent === "Bereken hoeveel je nodig hebt").listeners.click();
  expect(page.elements.some(e => e.attributes.role === "dialog")).toBe(true);
  expect(page.root.classList.contains("slbl-tc-locked")).toBe(true);
  page.fields['.slbl-tc-x'].listeners.click();
  expect(page.root.classList.contains("slbl-tc-locked")).toBe(false);
});
test("Inline toont geen formulier op een uitgesloten product", async () => {
  const page = storefront({ displayMode: "inline", targeting: { mode: "all", excludedProductIds: ["30"] } }, false);
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(page.elements.some(e => e.className.includes("slbl-tc-inline"))).toBe(false);
});
