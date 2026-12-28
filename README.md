# ID. Polo RDW-monitor

Pak de zip uit en open index.html in Chrome, Edge of Firefox. Geen installatie nodig. Voor consistente lokale opslag gebruik je bij voorkeur steeds dezelfde browser en localhost.

## Localhost
Met Python 3.8 of hoger kun je Windows.bat of Mac.command openen. Alternatief voor macOS en Linux bij een geblokkeerd startbestand is in de uitgepakte map in Terminal `python3 start.py`. Op Windows kan dit met `py -3 start.py`. Open http://127.0.0.1:8765/ als de browser niet vanzelf opent. Stop met Ctrl+C. Bewaar geen privébestanden in de servermap.

## Bestanden
Geen buildstap, geen dependencies, geen API-sleutel. Een push naar `main` is de deploy naar https://polo.prulwerk.nl (GitHub Pages).

- `index.html`: de pagina, met alle vaste tekst in het Nederlands (`.nl`) en Engels (`.en`)
- `app.js`: ophalen, vergelijken, tekenen, en de tekst die de code zelf schrijft (`TEKST`)
- `style.css`: groene huisstijl van prulwerk.nl, kleuren alleen in `:root`
- `seed.js`: startkopie van openbare RDW-data van 28 december 2026
- `fonts/`, `grogg.webp`: overgenomen uit SirSquirell/prulwerk.nl
- `start.py`: lokale server, met een vaste RDW-route via `/rdw`

De pagina staat op `noindex`. Zet hem niet dicht in een robots.txt, want dan kan Google die regel niet lezen.

## Werking
De browser vraagt bij openen en elk uur zwarte Volkswagen ID. Polo 155KW op uit RDW m9d7-ebf2. Na slaapstand volgt bij terugkeer een controle als het uur verstreken is. Geen achtergrondtaak na sluiten. Bij fouten blijft de vorige stand staan. De browser bewaart de laatste data, nieuwe kentekens, begindatum en marge lokaal. Bij de eerste controle is de meegeleverde lijst de basis. Wissen van sitegegevens herstelt die basis. De zoeklink stuurt alleen na klikken het openbare kenteken naar Google.

Selectie en tellingen gebruiken de goedkeuringsdatum van de RDW (`registratie_datum_goedkeuring_afschrijvingsmoment_bpm`), want een auto krijgt zijn kenteken voordat hij op naam staat. Ontbreekt die, dan telt de eerste Nederlandse tenaamstelling. Komt een bekend kenteken op naam, dan krijgt het het label Nu op naam. Marge standaard plus of min één euro rond 35.964 euro. Prijsovereenkomst bevestigt geen identiteit. De geplande productiedatum is de begindatum van de selectie. De werkelijke productie, vervoerder en levering zijn onbekend.
