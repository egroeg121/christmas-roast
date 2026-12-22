"""Serve the dinner folder and shared state on Merlin's private address."""
import json, os, re, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

lock = threading.Lock()
path = Path.home() / '.local/share/christmas-state.json'
address = os.environ['DINNER_ADDRESS']

def valid(k,v):
    if k=='delay': return type(v) is int and 0<=v<=720
    if k=='roast': return type(v) is int and 1<=v<=600
    if re.fullmatch(r'owner:(?:[0-9]|10|11)',k): return isinstance(v,str) and len(v)<=80
    return re.fullmatch(r'done:(?:[0-9]|[12][0-9]|fizz[0-9]{1,3})',k) and type(v) is bool

class Handler(SimpleHTTPRequestHandler):
    def state(self, changes):
        with lock:
            data=json.loads(path.read_text()) if path.exists() else {}
            if changes:
                data.update(changes)
                tmp=path.with_suffix('.tmp')
                tmp.write_text(json.dumps(data))
                tmp.replace(path)
        body=json.dumps(data).encode()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path!='/family-state': return super().do_GET()
        if self.headers.get('Host')!=address: return self.send_error(403)
        self.state({})

    def do_POST(self):
        if self.path!='/family-state' or self.headers.get('Origin')!='http://'+address or self.headers.get('Host')!=address or self.headers.get('Content-Type')!='application/json':
            return self.send_error(403)
        try:
            size=int(self.headers['Content-Length'])
            if not 0<size<=8192: raise ValueError
            data=json.loads(self.rfile.read(size))
            if not isinstance(data,dict) or not all(valid(k,v) for k,v in data.items()): raise ValueError
        except (ValueError,TypeError):
            return self.send_error(400)
        self.state(data)

ip,port=address.split(':')
ThreadingHTTPServer((ip,int(port)),Handler).serve_forever()
