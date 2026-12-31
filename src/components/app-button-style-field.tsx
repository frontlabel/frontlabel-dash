import { Label } from "@/components/ui/label";
import { APP_BUTTON_STYLES, PRIMARY_BUTTON_WARNING, normalizeButtonStyle, appButtonAppearance, type AppButtonStyle } from "@/lib/app-button-style";
import { Info } from "lucide-react";

export function AppButtonStyleField({ value, color, onChange }: { value: AppButtonStyle; color: string; onChange: (value: AppButtonStyle) => void }) {
  const selected = normalizeButtonStyle(value);
  return <div className="space-y-3">
    <Label>Knopstijl</Label>
    <div role="group" aria-label="Knopstijl" className="flex flex-wrap gap-2">
      {APP_BUTTON_STYLES.map((option) => <button key={option.value} type="button" aria-pressed={selected === option.value} onClick={() => onChange(option.value)}
        className="rounded-full px-4 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 aria-pressed:ring-2 aria-pressed:ring-ring aria-pressed:ring-offset-2 hover:opacity-80"
        style={appButtonAppearance(option.value, color)}>{option.label}</button>)}
    </div>
    <p className="text-xs text-muted-foreground">Secundair houdt de aandacht bij In winkelwagen. Kleur is een optionele verfijning van je gekozen stijl.</p>
    {selected === "primary" && <div role="note" className="flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-sm text-foreground"><Info className="size-4 shrink-0 mt-0.5" /><p>{PRIMARY_BUTTON_WARNING}</p></div>}
  </div>;
}