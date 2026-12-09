# Verjaardagskalender Elari

Scherm voor de kantoor-tv's (PiSignage), in de [Elari](https://design.elari.nl/home)-huisstijl:

- **Links:** wie er vandaag jarig is, met confetti. Op maandag ook "Happy belated birthday" voor wie in het weekend jarig was.
- **Rechts:** de verjaardagen van de komende 14 dagen (datum en naam). Is er niemand jarig, dan staat alleen deze lijst op het scherm.

Probeer het uiterlijk met nepnamen: `https://aron-over.github.io/aftellen-elari/#demo=1`

## Privacy (AVG)

De site is openbaar (dat is nodig voor PiSignage), maar **er staan geen namen of datums in de site zelf.**

- De verjaardagen staan in de **Teamlijst Elari** (Google Sheet, tabblad Teams, kolom "Verjaardag") binnen de Elari Google-omgeving. Die deel je met niemand.
- Een klein scriptje (`apps-script/Code.gs`) geeft alleen de **voornamen + dag/maand van de afgelopen 2 en de komende 31 dagen** door, en alleen als het scherm de juiste **geheime sleutel** meestuurt.
- De sleutel staat alleen in het adres dat je in PiSignage invult (na een `#`, zodat hij niet naar GitHub gaat), niet in de code.
- Zet alleen de voornaam (en eventueel de eerste letter van de achternaam) en dag-maand in de Sheet, **geen geboortejaar**. Dan is er zo min mogelijk persoonlijke informatie.
- Vraag collega's even of ze het oké vinden dat hun verjaardag op het scherm komt (of laat ze zich kunnen afmelden). Wie niet wil, zet je er gewoon niet in.

## Eenmalig instellen

### 1. De Google Sheet

De verjaardagen staan in de **Teamlijst Elari**, tabblad **Teams**:

| Kolom | Kopje | Inhoud |
|---|---|---|
| A | Naam | Volledige naam. Op het scherm komt alleen het eerste woord (de voornaam). Delen twee mensen een voornaam, dan komt de eerste letter van de achternaam erachter (bv. "Helen T.") |
| E | Verjaardag (dd-mm) | Alleen dag en maand, bv. `05-12`. Nooit het geboortejaar |
| F | Roepnaam (alleen invullen als anders) | Alleen als de naam op het scherm anders moet, bv. `Pieter Bas` |

Het scriptje zoekt de kolommen op hun kopje, dus de volgorde mag veranderen zolang de kopjes beginnen met "Naam", "Verjaardag" en "Roepnaam".
Nieuwe collega: rij toevoegen met verjaardag. Collega uit dienst: rij weghalen. Dat is alles.

### 2. Het scriptje toevoegen

1. Open Apps Script (in een Sheet: **Extensies → Apps Script**).
2. Haal alles weg wat er staat en plak de inhoud van [`apps-script/Code.gs`](apps-script/Code.gs).
3. Vervang `PUT-YOUR-SECRET-KEY-HERE` door een lange, willekeurige geheime sleutel (bijvoorbeeld 30 letters en cijfers door elkaar), en zet bij `SHEET_ID` de ID van de Teamlijst (het stuk tussen `/d/` en `/edit` in het adres).
4. Klik op **Opslaan** (het diskette-icoon).
5. Klik rechtsboven op **Implementeren → Nieuwe implementatie**.
   - Type (tandwieltje): **Web-app**
   - Uitvoeren als: **Ik**
   - Wie heeft toegang: **Iedereen**
6. Klik op **Implementeren** en geef toestemming als Google daarom vraagt.
7. Kopieer de **URL van de web-app** (die eindigt op `/exec`).

> "Iedereen" klinkt eng, maar zonder de geheime sleutel krijg je alleen `unauthorized` terug. Kun je "Iedereen" niet kiezen? Dan heeft de Google-beheerder van Elari dat uitgezet. Vraag dan of het voor dit script aan mag.

### 3. Het adres voor PiSignage

Zet het adres van stap 2.7 in `index.html` bij `source: ''` (tussen de aanhalingstekens), of geef het mee in het adres. In PiSignage vul je dan in:

```
https://aron-over.github.io/aftellen-elari/#key=JOUW-GEHEIME-SLEUTEL
```

Extra opties, achter de sleutel met `&` ertussen:

| Optie | Betekenis |
|---|---|
| `&lang=nl` | Nederlandse teksten (standaard Engels) |
| `&theme=dark` | Donkere variant |
| `&source=…/exec` | Adres van het scriptje, als je dat niet in `index.html` wilt zetten |

## Dagelijks gebruik

- Collega erbij of eraf? Pas alleen de Teamlijst aan. Het scherm haalt elk half uur de nieuwe gegevens op.
- Om middernacht ververst het scherm zichzelf, dus de confetti hoort bij de juiste dag.
- Wil je de sleutel veranderen? Pas hem aan in het scriptje (opslaan, daarna **Implementeren → Implementaties beheren → bewerken → Nieuwe versie**) en in het PiSignage-adres.

## Op de tv

- Dubbelklik om volledig scherm aan of uit te zetten. De muis verdwijnt na 3 seconden.
- Het scherm blijft aan.
- Het scherm onthoudt de laatst opgehaalde lijst (alleen voornamen en dag/maand van de komende weken), zodat hij na een herstart meteen zichtbaar is. Die wordt na 3 dagen of bij een verkeerde sleutel weggegooid.
