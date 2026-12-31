export const APP_BUTTON_STYLES = [
  { value: "primary", label: "Primair" },
  { value: "secondary", label: "Secundair" },
  { value: "tertiary", label: "Tertiair" },
  { value: "outline", label: "Omlijnd" },
  { value: "ghost", label: "Transparant" },
] as const;

export type AppButtonStyle = (typeof APP_BUTTON_STYLES)[number]["value"];
export const PRIMARY_BUTTON_WARNING = "In winkelwagen is de belangrijkste actie op je productpagina. Een tweede primaire knop kan afleiden en de keuze om te kopen bemoeilijken.";

export function normalizeButtonStyle(value: unknown): AppButtonStyle {
  return APP_BUTTON_STYLES.find((option) => option.value === value)?.value ?? "secondary";
}

export function appButtonAppearance(value: unknown, rawColor: string) {
  const variant = normalizeButtonStyle(value);
  const color = /^#[0-9a-f]{6}$/i.test(rawColor) ? rawColor : "#006FEE";
  const rgb = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
  const brightness = ((rgb[0] ?? 0) * 299 + (rgb[1] ?? 0) * 587 + (rgb[2] ?? 0) * 114) / 1000;
  const textColor = brightness > 155 ? "#181818" : color;
  return {
    backgroundColor: variant === "primary" ? color : variant === "secondary" ? color + "18" : variant === "tertiary" ? "#f5f5f5" : "transparent",
    color: variant === "primary" ? (brightness > 155 ? "#181818" : "#ffffff") : variant === "secondary" || variant === "outline" ? textColor : "#181818",
    border: "1px solid " + (variant === "outline" ? color : "transparent"),
  };
}

export function appButtonCss(selector: string, variant: unknown, color: string) {
  const appearance = appButtonAppearance(variant, color);
  const states = (state: string) => selector.split(",").map((part) => part + state).join(",");
  return `${selector}{background:${appearance.backgroundColor}!important;color:${appearance.color}!important;border:${appearance.border}!important;border-radius:9999px;padding:12px 16px;font:inherit;cursor:pointer;box-sizing:border-box}${states(":hover")}{filter:brightness(.95)}${states(":focus-visible")}{outline:2px solid currentColor;outline-offset:3px}`;
}