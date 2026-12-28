# ID. Polo RDW-monitor

Pak de zip uit en open index.html in Chrome, Edge of Firefox. Geen installatie nodig. Voor consistente lokale opslag gebruik je bij voorkeur steeds dezelfde browser en localhost.

## Localhost
Met Python 3.8 of hoger kun je Windows.bat of Mac.command openen. Alternatief voor macOS en Linux bij een geblokkeerd startbestand is in de uitgepakte map in Terminal `python3 start.py`. Op Windows kan dit met `py -3 start.py`. Open http://127.0.0.1:8765/ als de browser niet vanzelf opent. Stop met Ctrl+C. Bewaar geen privébestanden in de servermap.

## Voor Claude Code
Open de map Polo als project. De hele interface staat in index.html, inclusief CSS, JavaScript en een startkopie van openbare RDW-data van 28 december 2026. Geen buildstap of API-sleutel. start.py biedt ook een vaste RDW-route via `/rdw`. Bij omzetting naar een artifact moeten externe HTTPS-verzoeken naar opendata.rdw.nl en lokale opslag toegestaan zijn.

## Werking
De browser vraagt bij openen en elk uur zwarte Volkswagen ID. Polo 155KW op uit RDW m9d7-ebf2. Na slaapstand volgt bij terugkeer een controle als het uur verstreken is. Geen achtergrondtaak na sluiten. Bij fouten blijft de vorige stand staan. De browser bewaart de laatste data, nieuwe kentekens, begindatum en marge lokaal. Bij de eerste controle is de meegeleverde lijst de basis. Wissen van sitegegevens herstelt die basis. De zoeklink stuurt alleen na klikken het openbare kenteken naar Google.

Tellingen gebruiken de eerste Nederlandse tenaamstelling. Marge standaard plus of min één euro rond 35.964 euro. Prijsovereenkomst bevestigt geen identiteit. De geplande productiedatum is de begindatum van de selectie. De werkelijke productie, vervoerder en levering zijn onbekend.
