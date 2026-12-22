"""Keep bookmarked Merlin URLs working with the single HTTPS family plan."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

class Redirect(BaseHTTPRequestHandler):
    def do_GET(self):
        page = urlsplit(self.path).path.lstrip('/')
        if page not in ('charts.html', 'newey-green-2026.html', 'family-access.html'):
            page = 'family-xmas-2026.html'
        self.send_response(302)
        self.send_header('Location', 'https://egroeg121.github.io/christmas-roast/' + page)
        self.end_headers()

    do_HEAD = do_GET

ThreadingHTTPServer(('100.99.17.97', 8425), Redirect).serve_forever()
