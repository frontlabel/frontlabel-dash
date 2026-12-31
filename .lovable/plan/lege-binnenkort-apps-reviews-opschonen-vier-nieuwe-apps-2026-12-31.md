# Lege 'Binnenkort'-apps: Reviews opschonen + vier nieuwe apps

## Doel
Reviews toont alleen nog een lege opzet, en er komen vier nieuwe apps bij die op dezelfde manier als 'Binnenkort' in het menu staan. Er wordt geen werking gebouwd: niets wordt opgeslagen, verstuurd of in de webshop getoond.

## Wat je straks ziet

### Reviews
- Alle voorbeeldvelden, schakelaars en keuzes verdwijnen.
- Elke tab toont alleen de titel van de tab en de melding 'Binnenkort beschikbaar'.
- Tabbladen blijven: Overzicht, Productreviews, Shopreviews, E-mail uitnodiging, Instellingen.

### Nieuwe apps in het menu (label 'binnenkort')
| App | Ondertitel | Lege tabbladen |
| --- | --- | --- |
| Slimme FAQ | Veelgestelde vragen voor je producten en shop | Overzicht, Productvragen, Shopvragen, Weergave, Instellingen |
| Slimme cross-sell | Koppel gerelateerde producten in bulk aan productpagina's | Overzicht, Producten koppelen, Regels, Weergave, Instellingen |
| Ads Manager | Beheer je advertenties vanuit Shoplabel | Overzicht, Campagnes, Productfeed, Koppelingen, Instellingen |
| Productbundels | Bied producten samen aan als combinatie | Overzicht, Bundels, Weergave, Instellingen |

- Elke app krijgt een eigen pagina met kruimelpad, titel, ondertitel en lege tabbladen, en de tabbladen staan ook als subs in de zijbalk.
- In het appoverzicht staan ze met de badge 'Binnenkort' en een uitgeschakelde knop, net als nu.

### 18+-velden nergens meer bij andere apps
- De algemene app-pagina toont nu het 18+-formulier voor elke app zonder eigen pagina. Die pagina toont het 18+-formulier voortaan alleen bij 18+ Verificatie; elke andere 'Binnenkort'-app (ook Filter by stock, Instagram feed en Price drop deal) krijgt de lege opzet.

## Niet in dit plan
- Geen werking, instellingen, opslag, e-mails of onderdelen in de webshop.
- Geen claim dat Slimme FAQ de zichtbaarheid in Google AI gegarandeerd verbetert; de ondertitel blijft neutraal.
- Geen nieuwe app-afbeeldingen (de apps tonen de standaard tegel zonder afbeelding, zoals Reviews nu).

## Technische details
- `src/lib/apps-catalog.ts`: vier items toevoegen (`smart-faq`, `cross-sell`, `ads-manager`, `product-bundles`) met `status: "coming-soon"`, en hun tabbladen in `APP_TABS`.
- Nieuw `src/components/coming-soon-app.tsx`: gedeelde lege opzet (kruimelpad via `useShellHeader`, titel, ondertitel uit de catalogus, tabbladen uit `APP_TABS` met `?tab=`, lege tabinhoud). Geen formulieren, geen datacalls.
- `src/routes/_authenticated/shops.$shopId.apps.reviews.tsx`: inhoud vervangen door de gedeelde opzet; `Field`, `Toggle` en alle invoervelden verwijderen.
- `src/routes/_authenticated/shops.$shopId.apps.$appSlug.tsx`: bij een slug anders dan `age-verification` de gedeelde opzet tonen (onbekende slug: bestaande niet-gevonden-afhandeling). Daarmee zijn geen aparte routebestanden per nieuwe app nodig.
- `src/components/app-shell.tsx`: controleren dat links naar apps zonder eigen route naar de algemene app-pagina wijzen en de tabs als subs tonen.
- Memory bijwerken: de vier geplande apps met naam en status 'alleen lege opzet'.
- Controle: build-log, en in de browser elke nieuwe app en Reviews openen en door de tabbladen klikken; bevestigen dat nergens 18+-velden staan.

## Optionele ideeen
- Later: Keuzehulp, Maattabellen & productgidsen en Merchant Feed Check als extra 'Binnenkort'-apps.
