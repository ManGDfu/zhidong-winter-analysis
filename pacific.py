"""Build 25 DJF fields from NOAA NCEI ERSSTv5 2 degree monthly grids."""
from pathlib import Path
import calendar, json
import sys
sys.path.insert(0,str(Path('../../../地理空间网络服务/小组作业_ENSO冬季分析/enso-winter-analysis/runtime/python-deps').resolve()))
import netCDF4 as nc,numpy as np

src=next(Path('../数据').glob('03_*'))
fields=[]
for y in range(2000,2025):
 a=[];w=[]
 for year,m in [(y,12),(y+1,1),(y+1,2)]:
  b=(src/f'ersst.v5.{year}{m:02}.nc').read_bytes()
  with nc.Dataset('monthly',memory=b) as ds:
   date=nc.num2date(ds['time'][:],ds['time'].units)[0]
   assert (date.year,date.month)==(year,m)
   assert np.allclose(ds['lon'][55:146],np.arange(110,292,2))
   assert np.allclose(ds['lat'][26:63],np.arange(-36,38,2))
   v=ds['sst'][0,0,26:63,55:146][::-1].filled(np.nan)
   assert np.isfinite(v).sum()>2400 and np.nanmax(v)<40 and np.nanmin(v)>-5
   a.append(v);w.append(calendar.monthrange(year,m)[1])
 fields.append(np.average(a,axis=0,weights=w))
a=np.array(fields)
delta=a-a.mean(axis=0)
assert np.nanmax(abs(delta.mean(axis=0)))<.0001
print(delta.shape, np.nanmin(delta),np.nanmax(delta))
Path('pacific.js').write_text('const oceanFields='+json.dumps(np.where(np.isfinite(delta),np.round(delta*100),-9999).astype(int).tolist(),separators=(',',':')),'utf8')
