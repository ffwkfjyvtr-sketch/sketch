"""Local server for the balance simulator.

Serves the game folder (two levels up) at /game/ and this folder at /.
The simulator page POSTs progress to /progress and its final report to /done;
both are written to the output file, and /done stops the server.

usage: python server.py <output.json> <port>
"""
import http.server, os, sys, threading

SIMDIR = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.dirname(os.path.dirname(SIMDIR))
OUT, PORT = sys.argv[1], int(sys.argv[2])


class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        path = path.split("?")[0]
        if path.startswith("/game/"):
            return os.path.join(GAME, path[len("/game/"):])
        return os.path.join(SIMDIR, path.lstrip("/"))

    def log_message(self, *args):
        pass

    def do_POST(self):
        body = self.rfile.read(int(self.headers["Content-Length"]))
        with open(OUT, "wb") as f:
            f.write(body)
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"ok")
        if self.path.startswith("/done"):
            threading.Thread(target=self.server.shutdown).start()


http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
