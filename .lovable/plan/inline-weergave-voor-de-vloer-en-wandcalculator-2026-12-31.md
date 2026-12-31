# Inline-weergave voor de vloer- en wandcalculator

## Gewenste wijziging

Voeg bij **Instellingen → Weergavevorm** een derde keuze **Inline** toe, naast **Popup** en **Drawer**. Inline toont het formulier direct op de productpagina, zonder openingsknop, overlay of scrollblokkering.

## Uitvoering

1. **Keuze en opslag**
   - Toon Inline met de uitleg: “Direct op de productpagina, zonder venster.”
   - Bewaar deze keuze met de bestaande calculatorinstellingen via Opslaan.
   - Behoud Popup als standaard; bestaande popup- en drawerinstellingen veranderen niet.
   - Bied Inline alleen aan bij de calculator, niet bij de andere apps die dezelfde weergavekeuze gebruiken.

2. **Formulier op de productpagina**
   - Hergebruik dezelfde velden, berekeningen, resultaten en ingestelde teksten voor alle drie de weergaven.
   - Plaats Inline op de bestaande calculatorplek: binnen een element met `data-shoplabel-tilecalc`, of anders direct na het productformulier.
   - Laat het blok de beschikbare breedte volgen en pas de velden aan voor smalle telefoonschermen.
   - Toon geen sluitknop en gebruik geen dialooggedrag bij Inline.
   - Laat de bestaande categorie-/productselectie en uitsluitingen ook voor Inline gelden.
   - Gebruik het ene bestaande winkelscript; er is geen extra installatie nodig.

3. **Voorbeeld en controle**
   - Laat het Live voorbeeld duidelijk de gekozen weergave tonen; bij Inline staat het formulier direct bij het voorbeeldproduct.
   - Test Inline op desktop en telefoon: direct zichtbaar, berekening werkt en de pagina blijft scrollbaar.
   - Controleer dat Popup en Drawer nog openen en sluiten.
   - Test dat een uitgesloten product ook in Inline geen calculator krijgt.

## Technische details

- `src/components/display-mode-field.tsx`: ondersteun Inline als optionele keuze, standaard uitgeschakeld voor bestaande gebruikers van dit onderdeel.
- `src/routes/_authenticated/shops.$shopId.apps.tile-calculator.tsx`: breid `displayMode` uit met `inline`, schakel de keuze in en werk het Live voorbeeld bij.
- `src/lib/widget-scripts.server.ts`: deel de formulieropbouw en rekenafhandeling binnen de calculatorwidget; voeg een aparte inline-montage toe zonder modal of scroll-lock.
- Voeg gerichte calculator-widgettests toe onder `src/test/` en controleer alle drie de weergaven in de browser.

## Buiten scope

Geen wijziging aan de berekeningsregels, andere apps, prijzen of productselectieregels.
