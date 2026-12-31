# Knopstijlen en compacte calculatorvelden

## Doel
De knop In winkelwagen blijft de belangrijkste actie op de productpagina. Shoplabel-knoppen krijgen een ondergeschikte stijl en de calculator krijgt compactere velden die aansluiten bij het thema van iedere shop.

## 1. Knopstijl kiezen
- Voeg bij Calculator, Back in Stock Alerts, Price alert en Favorieten een keuze toe voor Primair, Secundair, Tertiair, Omlijnd en Transparant, gebaseerd op het opgegeven Shoplabel-voorbeeld. Geen gevaarvarianten voor deze niet-destructieve acties.
- Secundair is de standaard, ook bij bestaande instellingen zonder expliciete stijlkeuze.
- Plaats de kleurkeuze daarna als optionele verfijning; een eigen kleur maakt een secundaire knop niet automatisch een volle primaire knop.
- Toon bij Primair een zichtbaar informatiebericht: “In winkelwagen is de belangrijkste actie op je productpagina. Een tweede primaire knop kan afleiden en de keuze om te kopen bemoeilijken.” De keuze blijft toegestaan.
- Pas de gekozen stijl toe op de betreffende productpagina-knoppen en hun voorbeelden. Behoud de bestaande favorietenactie, zonder een extra productknop te introduceren.
- Laat de webshopknop In winkelwagen zelf ongewijzigd. Acties binnen een apart venster mogen hun eigen hiërarchie behouden; de 18+-app blijft buiten deze wijziging.

## 2. Compactere calculatorvelden
De calculator gebruikt nu volle veldbreedtes en een vaste rand van 2px in de gekozen knopkleur, met 12px afronding. Op mobiel wordt de inline veldindeling één kolom.

- Geef Lengte, Breedte en Snijverlies een compacte breedte van circa 10rem, begrensd door de beschikbare ruimte.
- Houd Lengte en Breedte naast elkaar wanneer voldoende ruimte bestaat, ook op mobiel; stapel bij te weinig ruimte zonder horizontaal scrollen.
- Houd het productinformatieveld breder waar de tekst dat nodig heeft.
- Behoud goed leesbare waarden, labels en voldoende aanraakruimte.
- Pas dit toe op Inline, Popup en Drawer, plus de beheerweergave.
- Behoud de positie vóór In winkelwagen en alle berekeningen en productselectieregels.

## 3. De randstijl van iedere webshop volgen
- Zoek binnen het productformulier naar een zichtbaar regulier invoerveld; gebruik anders een geschikte productkeuzelijst als referentie. Gebruik nooit een calculatorveld als referentie.
- Neem de daadwerkelijk weergegeven randkleur, randdikte, randtype en hoekafronding over, onafhankelijk van de gekozen knopkleur.
- Neem waar passend ook tekst- en achtergrondkleur over voor de calculatorvelden. Kopieer geen afmetingen, positie of volledige stijlen van het referentieveld.
- Gebruik bij ontbrekende of onbruikbare referentie een neutrale rand van 1px en rustige afronding.
- Zorg voor een zichtbare focusmarkering en herkenbare uitgeschakelde velden; de onbewerkbare productinformatie mag minder nadruk houden.
- Beperk alle wijzigingen tot de Shoplabel-calculator. Andere shopvelden blijven onaangeroerd.
- Het beheer-voorbeeld toont een representatieve stijl; de definitieve thema-overname gebeurt in de webshop zelf.

## Technische uitwerking
- Herbruikbare knopstijlkeuze met een gedeelde definitie voor de vier apps, inclusief standaardwaarden voor oudere instellingen.
- Sla de knopkeuze op in de bestaande app-instellingen; geen nieuwe tabellen nodig.
- Lees de themaranden bij het plaatsen van de calculator met getComputedStyle en geef uitsluitend geselecteerde stijlwaarden door via lokale CSS-variabelen.
- Houd de bestaande universele shoploader en het huidige installatie-script intact.

## Controle
- Test dat Secundair de standaard is en dat Primair de waarschuwing toont.
- Controleer selectie, opslaan en de voorbeelden voor alle vier apps.
- Test calculatorvelden met scherpe, afgeronde en afwijkend gekleurde themaranden, plus de fallback zonder referentieveld.
- Controleer mobiel en desktop voor Inline, Popup en Drawer: compacte velden, zichtbare focus, geen overflow en plaatsing vóór In winkelwagen.
- Controleer dat berekeningen en productuitsluitingen blijven werken en bestaande webshopvelden niet veranderen.
