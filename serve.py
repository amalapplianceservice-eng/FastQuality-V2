#!/usr/bin/env python3
"""Local dev server for FQ 2.0 with clean URLs (/services/x -> x.html) and no caching."""
import http.server, os, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8750

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def send_head(self):
        if self.path.startswith('/FastQuality-V2/'):  # same paths as on GitHub Pages
            self.path = self.path[len('/FastQuality-V2'):]
        path = self.path.split('?', 1)[0].split('#', 1)[0]
        fs = os.path.join(ROOT, path.lstrip('/'))
        if not os.path.exists(fs) and os.path.exists(fs.rstrip('/') + '.html'):
            self.path = path.rstrip('/') + '.html'
        elif not os.path.exists(fs):
            self.path = '/404.html'
        return super().send_head()
    def do_POST(self):  # fake contact.php locally
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers()
        self.wfile.write(b'{"ok":true}')

http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
