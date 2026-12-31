import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SectionCard } from "@/components/section-card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getTargetOptions } from "@/lib/targeting.functions";
import type { Targeting } from "@/lib/targeting";

type Option = { id: string; title: string };
export function TargetingPicker({ shopId, value, onChange }: { shopId: string; value: Targeting; onChange: (value: Targeting) => void }) {
  return <div className="max-w-3xl space-y-6">
    <SectionCard className="p-6 space-y-4">
      <h2 className="text-xl font-semibold">Toepassen op</h2>
      <p className="text-sm text-muted-foreground">Bepaal op welke producten de calculator verschijnt. Uitgesloten producten krijgen nooit de calculator, ook niet binnen een gekozen categorie.</p>
      <Label htmlFor="target-mode">Productselectie</Label>
      <Select value={value.mode} onValueChange={mode => onChange({ ...value, mode: mode === "selected" ? "selected" : "all" })}>
        <SelectTrigger id="target-mode"><SelectValue /></SelectTrigger>
        <SelectContent><SelectItem value="all">Alle producten</SelectItem><SelectItem value="selected">Alleen gekozen categorieën en producten</SelectItem></SelectContent>
      </Select>
      {value.mode === "selected" && !value.categoryIds.length && !value.productIds.length && <p className="text-sm text-muted-foreground">Kies minimaal één categorie of product. Zonder selectie verschijnt de calculator nergens.</p>}
    </SectionCard>
    {value.mode === "selected" && <>
      <Selection shopId={shopId} kind="categories" label="Categorieën" ids={value.categoryIds} onChange={categoryIds => onChange({ ...value, categoryIds })} />
      <Selection shopId={shopId} kind="products" label="Producten" ids={value.productIds} onChange={productIds => onChange({ ...value, productIds })} />
    </>}
    <Selection shopId={shopId} kind="products" label="Producten uitsluiten" ids={value.excludedProductIds} onChange={excludedProductIds => onChange({ ...value, excludedProductIds })} />
  </div>;
}
function Selection({ shopId, kind, label, ids, onChange }: { shopId: string; kind: "products" | "categories"; label: string; ids: string[]; onChange: (ids: string[]) => void }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [options, setOptions] = useState<Option[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [more, setMore] = useState(false);
  const loadOptions = useServerFn(getTargetOptions);
  const mutation = useMutation({ mutationFn: loadOptions, onSuccess: (result, variables) => {
    setOptions(previous => variables.data.page === 1 ? result.options : [...previous, ...result.options]);
    setNames(previous => ({ ...previous, ...Object.fromEntries(result.options.map(option => [option.id, option.title])) }));
    setMore(result.more); setPage(variables.data.page ?? 1);
  } });
  const load = (next: number) => mutation.mutate({ data: { shopId, kind, query, page: next } });
  return <SectionCard className="p-6 space-y-4">
    <h3 className="text-lg font-semibold">{label}</h3>
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
      <Input aria-label={`${label} zoeken`} placeholder={kind === "categories" ? "Zoek een categorie" : "Zoek een product"} value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); load(1); } }} />
      <Button variant="secondary" disabled={mutation.isPending} onClick={() => load(1)}>{mutation.isPending ? "Laden…" : "Zoeken"}</Button>
    </div>
    {mutation.isError && <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}
    {mutation.isSuccess && !options.length && <p className="text-sm text-muted-foreground">Geen resultaten gevonden.</p>}
    {options.length > 0 && <ul className="max-h-64 overflow-y-auto divide-y divide-border">
      {options.map(option => <li key={option.id}><label className="flex items-center gap-3 py-3 text-sm cursor-pointer">
        <input type="checkbox" checked={ids.includes(option.id)} onChange={e => onChange(e.target.checked ? [...new Set([...ids, option.id])] : ids.filter(id => id !== option.id))} className="size-4 accent-primary shrink-0" />
        <span className="min-w-0">{option.title}</span><span className="ml-auto text-xs text-muted-foreground shrink-0">#{option.id}</span>
      </label></li>)}
    </ul>}
    {more && <Button variant="ghost" disabled={mutation.isPending} onClick={() => load(page + 1)}>Meer laden</Button>}
    <div className="flex flex-wrap gap-2">{ids.map(id => <Button key={id} variant="secondary" size="sm" aria-label={`${label}: ${names[id] ?? id} verwijderen`} onClick={() => onChange(ids.filter(selected => selected !== id))}>{names[id] ?? `#${id}`} ×</Button>)}</div>
    <p className="text-xs text-muted-foreground">{ids.length} geselecteerd</p>
  </SectionCard>;
}
