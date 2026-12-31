# Nieuwe stijl, rustiger menu, apps bundelen en "Toepassen op"

## 0. Stijl overnemen van shoplabel.heroui.app

De hele app na inloggen en het inlogscherm krijgen de stijl van het voorbeeld:

- Kleuren: accent blauw #006FEE (in plaats van het huidige indigo), pagina #F5F5F5, vlakken wit, randen #DEDEDE, scheidingslijnen #E4E4E4, tekst #181818, gedempte tekst #727272. Status: groen #0EC965, oranje #F5A523, rood #FF383A.
- Het blauw alleen voor focus, links en de ene belangrijkste knop per scherm; overige knoppen worden zacht grijs of zacht blauw (#D5E2F7), zoals "Cancel" en "Continue" in het voorbeeld.
- Lettertype blijft Inter; koppen halfvet, lopende tekst normaal, met de maten uit het voorbeeld (paginatitel 36px, sectie 30px, kaarttitel 24px, bediening 14px).
- Vormen: rondere knoppen, velden en kaarten; kaarten vlak in plaats van met schaduw.
- Menu: licht, zoals het voorbeeld, in dezelfde lichte tint als de pagina (#F5F5F5), met donkere tekst (#181818). De geselecteerde pagina krijgt een zachte blauwe achtergrond (#D5E2F7); gedempte apps blijven leesbaar en krijgen bij aanwijzen donkere tekst op een subtiele achtergrond.
- De widgets in je webshop (popups, calculator, favorieten) veranderen niet; die volgen de instellingen per app.

## 1. Minder aandacht voor apps die niet actief zijn

Uitgangspunt uit de Apple Design Principles: duidelijke rangorde, terughoudendheid en de inhoud voorop. Wat je gebruikt valt op, de rest treedt terug.

Het menu onder "Apps" krijgt drie groepen in plaats van een lange lijst:

```text
APPS
  ● Favorieten              <- actief: donkere tekst, volle sterkte, groene stip
  ● 18+ Verificatie
  ● Vloer & wand calculator

  Beschikbaar               <- klein tussenkopje
    Price alert             <- gedimd, geen icoon, kleinere tekst
    Product optimizer

  Binnenkort  ⌄             <- standaard ingeklapt
    Reviews                 <- nog sterker gedimd, zonder label per regel
    ...
```

- Actief: zoals nu, met icoon en groene stip.
- Geinstalleerd maar uit: normale tekst met grijze stip, direct onder de actieve apps.
- Beschikbaar (niet geactiveerd): gedempte, goed leesbare tekst, geen icoon, compactere regel. Bij aanwijzen wordt de tekst donker op een subtiele achtergrond.
- Binnenkort: een inklapbare groep die standaard dicht is. Het woord "binnenkort" achter elke regel verdwijnt, het kopje zegt het al. De groep klapt vanzelf open als je op zo'n app-pagina bent.
- Het overzicht met app-kaarten volgt dezelfde rangorde: actieve apps bovenaan in volle kleur, "Binnenkort" in een eigen, rustiger blok onderaan met gedempte kaarten.

## 2. Namen en bundelen

Advies, gebaseerd op wat de apps gemeen hebben:

| Nu | Wordt | Waarom |
| --- | --- | --- |
| Conversie-bundel | **Conversie-boost** | "Bundel" botst met Productbundels; de werknaam was al fl-conversion-boost. Prijs blijft € 19 per maand. |
| Slimme cross-sell + Productbundels | **Cross-sell & combideals** (een app) | Beide koppelen producten aan elkaar en tonen ze op de productpagina; alleen de aanbieding verschilt. Tabbladen: Overzicht, Gerelateerde producten, Combideals, Weergave, Toepassen op, Instellingen. |
| Slimme FAQ + Specs en vergelijken | **Specs, FAQ en vergelijken** (een app) | Specs en vergelijken bevat al "FAQ per product"; Shopvragen komt erbij als tabblad. |
| Filter by stock + Zoeken en filteren | **Zoeken en filteren** | Filteren op voorraad wordt een tabblad "Voorraadfilter". |

Blijft apart:
- Diensten bijboeken (eigen prijs van € 29 en eigen verkoopverhaal).
- Vloer & wand calculator (is al live).
- Back in Stock Alerts en Price alert: ze delen veel, maar zijn live en hebben bestaande aanmeldingen. Samenvoegen is een aparte, grotere stap.
- "Cart-upsell" blijft een onderdeel van Conversie-boost; in Cross-sell & combideals komt geen winkelwagen-onderdeel, zodat ze elkaar niet overlappen.

Het aantal "Binnenkort"-apps gaat hiermee van 12 naar 9. Samengevoegde apps blijven een lege opzet, zoals afgesproken.

## 3. "Toepassen op": categorieen, producten en uitsluitingen

Een herbruikbaar blok dat voor elke app hetzelfde werkt:

- Keuze: **Alle producten**, **Alleen gekozen categorieen/producten**.
- Categorieen kiezen uit de echte categorieen van je gekoppelde shop.
- Losse producten zoeken en toevoegen.
- **Producten uitsluiten**: een aparte lijst die altijd voorrang heeft.
- Regel: uitgesloten wint altijd; daarna geldt een gekozen product of een product in een gekozen categorie.

Waar het komt:
- **Vloer & wand calculator** (live): werkend, als nieuw tabblad "Toepassen op". De calculator verschijnt in je webshop daarna alleen op de producten die eronder vallen. Standaard staat het op "Alle producten", dus er verandert niets tot je iets kiest.
- **Conversie-boost, Cross-sell & combideals, Diensten bijboeken** (binnenkort): een tabblad "Toepassen op" in de lege opzet, zodat de plek vastligt. Het blok wordt daar aangesloten zodra de app zelf gebouwd wordt.

## Technische details

- Stijl: de kleur-, rand- en afrondingswaarden in `src/styles.css` vervangen door de waarden hierboven; vaste indigo- en schaduwklassen in pagina's en onderdelen omzetten naar deze waarden. Controle met schermafbeeldingen van inlogscherm, dashboard en een app-pagina, op telefoon en desktop.

- `src/lib/apps-catalog.ts`: hernoemen, samengevoegde items verwijderen (`smart-faq`, `product-bundles`, `filter-by-stock`), `APP_TABS` bijwerken. Oude adressen van verwijderde apps verwijzen door naar de app waarin ze zijn opgegaan.
- `src/components/app-shell.tsx`: groepering actief / beschikbaar / binnenkort, inklapbare groep, gedimde stijlen via bestaande sidebar-tokens.
- `src/routes/_authenticated/apps.tsx` en `shops.$shopId.apps.tsx`: zelfde rangorde in het kaartoverzicht.
- Nieuw `src/lib/targeting.ts`: schema `{ mode: "all" | "selected", categoryIds, productIds, excludedProductIds }` en een pure functie `appliesTo(targeting, productId, categoryIds)`, met een test voor de regel "uitgesloten wint".
- Nieuw `src/components/targeting-picker.tsx` en serverfuncties voor het ophalen van categorieen en het zoeken van producten in Lightspeed (met eigenaarscheck, zoals bij Product optimizer).
- Opslag: binnen de bestaande instellingen van de app per shop (`shop_apps.settings.targeting`); geen nieuwe tabel.
- Winkelscript: de calculator-widget bepaalt het product-id (bestaande methode) en vraagt via een nieuw openbaar adres `/api/public/targeting` of de app op dat product van toepassing is. Dat adres controleert shop, actieve app en herkomst van de webshop, en geeft alleen ja/nee terug. Bij "Alle producten" zonder uitsluitingen wordt die vraag overgeslagen.
- Controle: test voor de regel, en in de browser nagaan dat de calculator op een uitgesloten product niet verschijnt en op een gekozen product wel.

## Optionele ideeen

- "Toepassen op" ook toevoegen aan Back in Stock Alerts, Price alert en Favorieten.
- Uitsluiten op merk.
