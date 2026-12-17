"""Package the archived ZHHH hourly reports for offline reading."""
import csv,json,datetime as dt
from pathlib import Path
source=next(Path('../数据').glob('06*/ZHHH_METAR.csv'))
rows=list(csv.DictReader(source.open(encoding='utf-8-sig')))
assert len(rows)==360
for i,row in enumerate(rows):
 assert row['station']=='ZHHH'
 assert dt.datetime.fromisoformat(row['valid'])==dt.datetime(2026,12,1)+dt.timedelta(hours=i)
a=[[float(r['tmpc']),r['wxcodes']] for r in rows]
Path('station.js').write_text('const airport='+json.dumps(a),'utf8')
