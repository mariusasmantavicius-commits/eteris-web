"""ETERIS local metadata collector. Python 3.9+. MIT."""
import argparse, datetime as dt, json, math, os, sqlite3, threading, time
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from urllib.request import urlopen
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parent
status='Waiting for the first check'
def clean(v):
    return str(v or '').strip()[:150]
def normalize(row,station):
    if not isinstance(row,dict): return
    latin=clean(row.get('scientificName') or row.get('scientific_name'))
    name=clean(row.get('commonName') or row.get('common_name') or latin)
    uid=clean(row.get('id') or row.get('ID'))
    try:
        instant=dt.datetime.fromisoformat(row['timestamp'].replace('Z','+00:00'))
        if not instant.tzinfo or not uid or not name:return
    except (ValueError,KeyError,AttributeError,TypeError):return
    score=row.get('confidence')
    if type(score) not in (int,float) or not math.isfinite(score) or not 0<=score<=1:score=None
    review=clean(row.get('verified') or row.get('verification')).lower()
    return dict(id=uid,station=station,date=instant.date().isoformat(),time=instant.strftime('%H:%M:%S %z'),name=name,latin=latin,score=score,review={'correct':'Marked correct','false_positive':'Flagged false positive','false positive':'Flagged false positive'}.get(review,'Unverified'),utc=instant.timestamp())
def collect(db,rows,station):
    if isinstance(rows,dict):rows=rows.get('data',rows.get('detections'))
    if not isinstance(rows,list):raise ValueError()
    failed=0
    with db:
        for item in rows:
            rec=normalize(item,station)
            if not rec:
                failed+=1
                continue
            db.execute('INSERT OR REPLACE INTO detections VALUES (?,?,?,?)',(station,rec['id'],rec['utc'],json.dumps(rec)))
    return failed
def init(path):
    db=sqlite3.connect(path)
    db.execute('CREATE TABLE IF NOT EXISTS detections(station TEXT,id TEXT,utc REAL,record TEXT,PRIMARY KEY(station,id))')
    return db
def poll():
    global status
    db=init(path)
    while True:
        try:
            with urlopen('http://127.0.0.1:%d/api/v2/detections/recent?limit=1000'%args.port,timeout=12) as res:
                skipped=collect(db,json.loads(res.read(8000000)),args.station)
            status='Synced · %d incomplete rows skipped'%skipped
        except Exception as err:
            status='Sync failed · '+type(err).__name__+' · showing stored data'
        print(status,flush=True)
        time.sleep(30)
class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get('Host')!='127.0.0.1:8765' or self.headers.get('Sec-Fetch-Site','none') not in ('same-origin','none'):return self.send_error(403)
        if urlsplit(self.path).path=='/eteris-library.json':
            with sqlite3.connect(path) as db:
                rows=[json.loads(r[0]) for r in db.execute('SELECT record FROM detections ORDER BY utc DESC LIMIT 2000')]
            data=json.dumps(dict(status=status,records=rows)).encode()
            self.send_response(200)
            self.send_header('Content-Type','application/json')
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Length',str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        return super().do_GET()
    def list_directory(self,path):self.send_error(403)
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--port',type=int,default=8080)
    parser.add_argument('--station',required=True)
    args=parser.parse_args()
    path=Path.home()/'.eteris'/'detections.sqlite'
    os.umask(0o077)
    path.parent.mkdir(exist_ok=True)
    init(path).close()
    os.chdir(ROOT)
    threading.Thread(target=poll,daemon=True).start()
    print('Open http://127.0.0.1:8765/#recorder')
    ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()
