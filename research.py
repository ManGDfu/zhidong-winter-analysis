"""Build the supplementary offline series from the same frozen CPC inputs as export.py."""
from pathlib import Path
import sys, json, csv, warnings
base=Path(__file__).resolve().parent
src=base.parent/'数据'
old=next(src.glob('01*'))
sys.path.insert(0,str(old/'方法与脚本/analysis'))
deps=src.parents[2]/'地理空间网络服务/小组作业_ENSO冬季分析/enso-winter-analysis/runtime/python-deps'
if deps.exists():sys.path.insert(0,str(deps))
import engine
import numpy as np
D=json.loads((base/'data.js').read_text('utf8').split('=',1)[1])
S=engine.ClimateStore(old)
ids=list(D['regions'])
owner=[next((k for k in ids if k!='CN' and S.masks[k][j]),None) for j in range(len(S.x))]
assert np.allclose(np.array(D['grid'])[:,:2],np.c_[S.x,S.y])
R=dict(owner=owner,region={k:[] for k in ids},direction=[],months=[],frames=[],risk={})
def read(glob):
 with next(src.glob(glob)).open(encoding='utf-8-sig') as f:yield from csv.DictReader(f)
R['min']=[float(r['tmin_c']) for r in read('06*/*非站点*.csv')]
R['past']=[]
records={r['date']:float(r['tmax_c']) for r in read('09*/七*摄氏*.csv') if r['city']=='武汉' and r['tmax_c']}
from datetime import date,timedelta
for key,v in records.items():
 dt=date.fromisoformat(key)
 if dt.month==12 and dt.day<=28:
  end=(dt+timedelta(days=3)).isoformat()
  if end in records:R['past'].append([key,round(v-records[end],2)])
R['archive']=[[d,[records.get((date.fromisoformat(d)+timedelta(days=j)).isoformat()) for j in range(4)]] for d,_ in sorted(R['past'],key=lambda row:-row[1])[:3]]
terms=['寒冷','冷','冻','湿冷','怕冷','降温','室外','冬天','北方','南方','被子','穿衣','空调','地暖','暖气','供暖','取暖','热','温暖','室内','暖和','电费','保温','暖风','制热']
comments=list(read('07*/*.csv'))
R['words']=[[t,sum(t in r['text'] for r in comments)] for t in terms]
R['talk']=[[sum(r['posted_at'][8:10]==str(day) and (not term or term in r['text']) for r in comments) for day in range(14,18)] for term in ['']+terms]
R['quotes']=[comments[i]['text'] for i in [0,2]]
W=S.weights
N=len(W)
for k in ids:R['risk'][k]=np.zeros((3,4),int)
def freq(events):return np.bincount(events[:,0],minlength=N)
def parts(e,t):
 f=freq(e)
 g,a,b,_=e.T
 dt=np.abs(t[b,g]-t[a,g])
 def component(values,cap):
  return np.minimum(1,np.bincount(g,values,minlength=N)/np.maximum(f,1)/cap)
 return np.array([np.minimum(1,f/6),component(dt,15),component(dt/(b-a),6)])
for i,year in enumerate(D['years']):
 cube=S.load(year)
 t,z=cube['t'],cube['z'].copy()
 ok=np.isfinite(z).mean(0)>=.9
 z[:,~ok]=np.nan
 e=engine.detect_flips(z)
 counts=freq(e[e[:,3]<0])
 R['direction'].append(counts.tolist())
 assert np.allclose(freq(e)[ok],[d[0] for j,d in enumerate(D['maps'][i]) if ok[j]])
 with warnings.catch_warnings():
  warnings.simplefilter('ignore')
  R['months'].append([np.nanmean(t[a:b],0).round(3).tolist() for a,b in [(0,31),(31,62),(62,None)]])
 if year=='2023-2024':
  R['frames']=[np.round(a,1).tolist() for a in cube['a'][6:19]]
 variations=[parts(engine.detect_flips(z,gap=l),t) for l in (3,5,7)]
 warm=z>=1
 start=warm.copy()
 start[1:] &= (z[:-1]<1)
 start[0]=False
 risks=[]
 for l in (3,5,7):
  v=np.lib.stride_tricks.sliding_window_view(z,l+1,axis=0)
  good=np.isfinite(v).all(-1)
  cold=(v[:,:,1:]<=-1).any(-1)
  a=start[:-l]&good
  risks.append(np.stack([(a&cold).sum(0),a.sum(0),(good&cold).sum(0),good.sum(0)]))
 for k in ids:
  mask=S.masks[k]&ok
  w=W[mask]
  def weighted(v):return np.average(v[mask],weights=w)
  def daily(a):
   return np.nansum(a[:,mask]*w,1)/np.sum(np.isfinite(a[:,mask])*w,1)
  g,a,b,sign=e[mask[e[:,0]]].T
  q=lambda v:np.percentile(v,[0,25,50,75,100]).tolist() if len(v) else None
  R['risk'][k]+=np.array(risks)[:,:,mask].sum(2)
  R['region'][k].append(dict(ref=daily(t-cube["a"])[6:19].tolist() if i==23 else [],down=weighted(counts),cold=weighted((z<=-1).sum(0)),z=daily(z).tolist(),t=daily(t).tolist(),
   intensity=q(abs(t[b,g]-t[a,g])),standard=q(abs(z[b,g]-z[a,g])),days=q(b-a),
   components=[[weighted(x) for x in m] for m in variations],
   calendar=(np.bincount(b,weights=W[g],minlength=len(t))/sum(w)).tolist()))
 print(year,flush=True)
R['risk']={k:v.tolist() for k,v in R['risk'].items()}
def clean(v):
 if isinstance(v,list):return list(map(clean,v))
 if isinstance(v,dict):return {k:clean(a) for k,a in v.items()}
 if isinstance(v,(float,np.floating)):return round(float(v),5) if np.isfinite(v) else None
 return v
(base/'research.js').write_text('const R='+json.dumps(clean(R),ensure_ascii=False,allow_nan=False,separators=(',',':')),encoding='utf8')

