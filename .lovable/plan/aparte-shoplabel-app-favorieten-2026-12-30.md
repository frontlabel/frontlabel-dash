# Aparte Shoplabel-app: Favorieten

## Doel
Maak Favorieten als zelfstandige app binnen Shoplabel, afzonderlijk te installeren, aan te zetten en te configureren per shop, net als de andere apps.
Alle webshopbezoekers kunnen producten toevoegen aan favorieten zonder in te loggen of een account aan te maken. Dit geldt ook voor bezoekers die al ingelogd zijn. Favorieten zijn te bekijken in een zijpaneel of popup én via een instelbare favorietenpagina in de webshop. Een deelbare link toont de geselecteerde producten aan anderen.

## Aansluiting op het project
De gecontroleerde appcatalogus bevat nog geen Favorieten-app. Het bestaande winkelscript bundelt actieve apps per shop; Favorieten wordt daaraan toegevoegd zonder extra installatiescript. De huidige widgets herkennen al Lightspeed-links met `/wishlistAdd/` om productinformatie te vinden; de nieuwe functie krijgt een eigen afhandeling van favorietenknoppen.

## Uitvoering
1. **Webshopgedrag controleren**
   - Controleer op de gekoppelde webshop de productknop, favorietenlink in de navigatie, productgegevens en eventuele dynamisch geladen knoppen.
   - Stel vast welke links en gebeurtenissen het accountscherm openen, zodat de nieuwe functie deze overneemt zonder winkelmand of andere links te beïnvloeden.

2. **Favorieten-app toevoegen**
   - Een zelfstandige app met eigen installatie, aan/uit-status en instellingen per shop; geen onderdeel van Product Optimizer of een andere app.
   - Nederlandstalige beheerpagina met Instellingen, Weergave en Live voorbeeld, inclusief vaste Opslaan-knop onderaan.
   - Voeg de app toe aan het appoverzicht en de zijbalk met de bestaande indicatie voor geïnstalleerd/actief.
   - Instellingen voor zijpaneel of popup, teksten, kleuren en een optioneel eigen favorietenpagina-adres.

3. **Toevoegen en verwijderen zonder account**
   - Neem de standaard favorietenknop over wanneer de app actief is. Voorkom doorsturen naar registratie.
   - Toon een duidelijke toegevoegde status en een favorietenteller.
   - Herhaald toevoegen maakt geen dubbele favoriet. Verwijderen werkt vanuit de knop en het overzicht.
   - Een functionele cookie herkent de eigen lijst per shop en browser. Bewaar de producten in Lovable Cloud, niet als volledige lijst in cookies.
   - Bij geblokkeerde cookies verschijnt uitleg dat onthouden tussen bezoeken niet mogelijk is. Cookies wissen of een andere browser gebruiken geeft een nieuwe lijst; er komt geen accountsynchronisatie.

4. **Favorieten bekijken**
   - Toon productafbeelding, naam, actuele prijs indien beschikbaar en een link naar het product, met een verwijderknop in de eigen lijst.
   - Ondersteun een zijpaneel/popup én een eigen pagina in de webshop. Op die pagina vult hetzelfde winkelscript het favorietenoverzicht.
   - Neem de bestaande favorietenlink in de navigatie over. Als geen eigen pagina is ingesteld, opent deze de gekozen popup of het zijpaneel.
   - Toon een lege toestand en een nette melding voor niet meer beschikbare producten.

5. **Link delen**
   - Voeg Deel favorieten en Link kopiëren toe.
   - Maak pas na die actie een afzonderlijke gedeelde momentopname. Iedereen met de link ziet uitsluitend de gedeelde producten, zonder account.
   - De gedeelde weergave is alleen-lezen en geeft geen toegang tot de eigen lijst. Latere wijzigingen in de eigen lijst veranderen de momentopname niet; opnieuw delen maakt een nieuwe link.
   - Gebruik de ingestelde webshop-pagina voor de link wanneer aanwezig. Anders opent de link de favorietenweergave via een parameter op de webshop.
   - Deel geen e-mailadres, klantgegevens of toegangstoken van de eigen lijst.

6. **Controleren**
   - Test toevoegen, dubbel toevoegen, verwijderen, herladen en aparte lijsten per shop.
   - Test dat zowel ingelogde als niet-ingelogde bezoekers niet meer naar registratie worden gestuurd.
   - Test popup, zijpaneel en eigen pagina op desktop en mobiel.
   - Open een gedeelde link in een andere browser: de producten zijn zichtbaar, maar de oorspronkelijke lijst kan niet worden aangepast.
   - Test dat een gewijzigde eigen lijst de gedeelde momentopname niet verandert en dat uitschakelen van de app de normale webshopfunctie herstelt.
   - Controleer dat het bestaande installatiescript andere apps blijft laden.

## Technische details
- Voeg de widget toe aan `src/lib/widget-scripts.server.ts` en registreer deze in `src/routes/api/public/shoplabel[.]js.ts`.
- Nieuwe beheerpagina onder `/shops/$shopId/apps/favorites`, met tabkeuze in de URL en koppeling aan de bestaande appinstellingen.
- Nieuwe Cloud-tabellen voor eigen favorietenlijsten, lijstitems en gedeelde momentopnamen. Bewaar uitsluitend de benodigde shop-/productverwijzingen en toegangsinformatie.
- Gebruik een cryptografisch willekeurig bewerktoken voor de eigen lijst, opgeslagen als first-party cookie in de webshop; sla uitsluitend de hash daarvan server-side op. De cookie bevat geen productlijst of persoonsgegevens.
- Openbare widget-aanvragen verifiëren het lijsttoken, de shop en de actieve app. Valideer product-ID's en begrens lijstgrootte; haal productinformatie veilig server-side op met de bestaande Lightspeed-integratie.
- Deelbare links gebruiken een apart, onvoorspelbaar lezentoken. Dat token kan nooit eigen-lijstmutaties autoriseren. Markeer gedeelde weergaven als niet indexeerbaar.
- Beperk toegang tot de nieuwe tabellen met policies; geen openbaar lezen of wijzigen van persoonlijke lijsten. Beheerfuncties controleren het shop-eigenaarschap.
- Pas het bestaande shop-verwijderproces aan om ook de nieuwe lijstgegevens op te ruimen.
- De eerste versie importeert geen bestaande accountgebonden Lightspeed-verlanglijsten.

## Afbakening
Geen accounts voor bezoekers, geen automatische samenvoeging tussen apparaten en geen extra winkelscript. Een eigen favorietenpagina kan pas live worden gecontroleerd zodra die pagina in de webshop bestaat; gebruik tot die tijd de popup/het zijpaneel. Het precieze overnemen van de standaardknop wordt tijdens uitvoering op het echte webshopthema gecontroleerd.
