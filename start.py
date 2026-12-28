import http.server, os, webbrowser, threading
os.chdir(os.path.dirname(os.path.abspath(__file__)))
import urllib.request, urllib.parse
query = urllib.parse.urlencode({
    '$where': "merk='VOLKSWAGEN' AND handelsbenaming='ID. POLO 155KW' AND eerste_kleur='ZWART'",
    '$select': 'kenteken,datum_eerste_tenaamstelling_in_nederland,registratie_datum_goedkeuring_afschrijvingsmoment_bpm,catalogusprijs',
    '$limit': 50000
})

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path != '/rdw':
            return super().do_GET()
        try:
            with urllib.request.urlopen('https://opendata.rdw.nl/resource/m9d7-ebf2.json?' + query, timeout=16) as response:
                body = response.read()
        except OSError:
            return self.send_error(502)
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(body)

with http.server.ThreadingHTTPServer(('127.0.0.1',8765),Handler) as server:
    url='http://127.0.0.1:8765/'
    print(url,flush=True)
    threading.Timer(.5,webbrowser.open,args=[url]).start()
    server.serve_forever()
