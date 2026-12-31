import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { PanelRight, Square, LayoutPanelTop } from "lucide-react";

export type DisplayMode = "popup" | "drawer";

type DisplayModeProps =
  | { allowInline: true; value: DisplayMode | "inline"; onChange: (v: DisplayMode | "inline") => void }
  | { allowInline?: false; value: DisplayMode; onChange: (v: DisplayMode) => void };

export function DisplayModeField(props: DisplayModeProps) {
  const { value } = props;
  const options: {
    id: DisplayMode | "inline";
    label: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "popup",
      label: "Popup",
      description: "Gecentreerd venster boven de pagina.",
      icon: <Square className="h-4 w-4" />,
    },
    {
      id: "drawer",
      label: "Drawer",
      description: "Schuift in vanaf de rechterkant, volledige hoogte.",
      icon: <PanelRight className="h-4 w-4" />,
    },
  ];

  if (props.allowInline) options.push({
    id: "inline",
    label: "Inline",
    description: "Direct op de productpagina, zonder venster.",
    icon: <LayoutPanelTop className="h-4 w-4" />,
  });

  return (
    <div className="space-y-2">
      <Label>Weergavevorm</Label>
      <div className={cn("grid grid-cols-1 gap-2 sm:grid-cols-2", props.allowInline && "lg:grid-cols-3")}>
        {options.map((o) => {
          const active = value === o.id;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                if (props.allowInline) props.onChange(o.id);
                else if (o.id !== "inline") props.onChange(o.id);
              }}
              className={cn(
                "flex flex-col items-start gap-1 text-left p-3 rounded-lg border transition-colors",
                active
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-muted-foreground/30",
              )}
            >
              <div className="flex items-center gap-2 text-sm font-medium">
                {o.icon}
                {o.label}
              </div>
              <div className="text-xs text-muted-foreground leading-tight">
                {o.description}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}