# Vier nieuwe 'Binnenkort'-apps

## Doel
Conversie-bundel, Diensten bijboeken, Specs en vergelijken en Zoeken en filteren komen als lege 'Binnenkort'-apps in het menu, op dezelfde manier als Reviews en Slimme FAQ. Er wordt geen werking gebouwd.

## Wat je straks ziet
| App | Ondertitel | Prijs op de pagina | Lege tabbladen |
| --- | --- | --- | --- |
| Conversie-bundel | Swatches, sticky bestelknop, verzendbalk, cart-upsell en levertijd in een licht script | € 19 per maand | Overzicht, Swatches, Sticky bestelknop, Verzendbalk, Cart-upsell, Levertijd, Instellingen |
| Diensten bijboeken | Montage, installatie of garantie als helder blok op productpagina en in winkelwagen | € 29 per maand | Overzicht, Diensten, Productpagina, Winkelwagen, Instellingen |
| Specs en vergelijken | Specificatietabel, FAQ per product en vergelijken | Eenmalige inrichting (geen bedrag) | Overzicht, Specificaties, FAQ per product, Vergelijken, Structured data, Instellingen |
| Zoeken en filteren | Instant search met typfouttolerantie en slimmere filters | geen | Overzicht, Zoeken, Filters, Weergave, Instellingen |

- Elke app staat in de zijbalk met 'binnenkort', heeft een eigen pagina met titel, ondertitel en lege tabbladen, en staat in het appoverzicht met de badge 'Binnenkort'.
- Waar je een prijs hebt genoemd, staat die als een regel onder de ondertitel. Bij Specs en vergelijken staat 'Inclusief eenmalige inrichting' zonder bedrag.
- Deze vier staan bovenaan de 'Binnenkort'-apps in het menu, in jouw volgorde.

## Overlap met bestaande 'Binnenkort'-apps
- Slimme FAQ overlapt met 'FAQ per product' in Specs en vergelijken, en Filter by stock met Zoeken en filteren. In dit plan blijven Slimme FAQ en Filter by stock gewoon staan; zeg het als je ze wilt samenvoegen of weghalen.

## Niet in dit plan
- Geen werking, instellingen, opslag of onderdelen in de webshop.
- Geen koppeling van de prijzen aan pakketten of facturatie; de prijs is alleen tekst op de pagina.
- Geen nieuwe app-afbeeldingen.

## Technische details
- `src/lib/apps-catalog.ts`: optioneel veld `priceNote?: string` op `AppDefinition`; vier items toevoegen (`conversion-boost`, `service-addons`, `specs-compare`, `search-filter`) met `status: "coming-soon"`, direct voor de bestaande coming-soon-items zodat de menu-volgorde klopt; tabbladen toevoegen in `APP_TABS`.
- `src/components/coming-soon-app.tsx`: `priceNote` tonen onder de ondertitel als die bestaat.
- Geen nieuwe routebestanden: de algemene app-pagina (`shops.$shopId.apps.$appSlug.tsx`) toont de lege opzet al voor elke app behalve 18+ Verificatie.
- Controle: build-log en in de browser de vier apps openen, door alle tabbladen klikken en bevestigen dat er geen invoervelden staan.

## Optionele ideeen
- Slimme FAQ opnemen in Specs en vergelijken, en Filter by stock in Zoeken en filteren.
- Prijzen later koppelen aan de pakketten in Superadmin.
