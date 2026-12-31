# Reviews-app: alleen menu en skelet

## Doel
Een nieuwe app "Reviews" zichtbaar maken in Shoplabel, zonder werking. Bedoeld als plek waar later productreviews na aankoop en reviews voor de shop zelf worden aangevraagd.

## Wat je straks ziet
- In de zijbalk onder Apps een nieuw item "Reviews" met het label "binnenkort".
- Onder dat item de sub-tabbladen: Overzicht, Productreviews, Shopreviews, E-mail uitnodiging, Instellingen.
- Een eigen Reviews-pagina in dezelfde opmaak als de andere apps (kruimelpad bovenin, titel en subtitel op de pagina, tabbladen, kaarten).
- Alle inhoud in het Nederlands.

## Inhoud per tabblad (alleen opzet, niets werkt nog)
- Overzicht: lege tellers (verstuurde uitnodigingen, ontvangen reviews, gemiddelde score) en een lege lijst "Laatste reviews".
- Productreviews: uitleg "Vraag klanten na aankoop om een review per product", met uitgeschakelde velden voor aantal dagen na bestelling en sterren/tekst/foto.
- Shopreviews: uitleg "Vraag klanten om een review over je shop", met uitgeschakelde velden.
- E-mail uitnodiging: uitgeschakelde velden voor onderwerp en tekst, met een leeg voorbeeldvak.
- Instellingen: uitgeschakelde keuze "Productreviews", "Shopreviews" of "Beide".
- Bovenaan elke pagina een melding "Binnenkort beschikbaar – deze app is nog in ontwikkeling".
- Geen Opslaan-balk en geen aan/uit-schakelaar, omdat er nog niets op te slaan is.

## Wat er bewust niet in zit
- Geen opslag van reviews of instellingen.
- Geen e-mails naar klanten.
- Niets in het winkelscript; de webshop verandert niet.
- Geen koppeling met bestellingen uit Lightspeed.

## Technische details
- `src/lib/apps-catalog.ts`: nieuw item `{ slug: "reviews", name: "Reviews", category: "Conversie", status: "coming-soon" }` en een `APP_TABS.reviews`-regel met de vijf tabbladen.
- Nieuwe route `src/routes/_authenticated/shops.$shopId.apps.reviews.tsx` met `validateSearch` voor `?tab=`, `PageHeader` en `SectionCard`, zoals de bestaande app-routes; alleen statische inhoud met `disabled` velden.
- Geen migratie, geen server functions, geen wijziging in `widget-scripts.server.ts` of `shoplabel[.]js.ts`.
- `app-shell.tsx` hoeft niet te wijzigen: het menu leest de catalogus en toont "binnenkort" al voor `coming-soon`.

## Optionele ideeën (voor later)
- Een eigen afbeelding voor de Reviews-tegel.
- Reviews tonen op de productpagina via het bestaande winkelscript.
