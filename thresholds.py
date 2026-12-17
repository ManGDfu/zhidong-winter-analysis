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

import pandas as pd
rows=[]
for i,y in enumerate(D['years']):
 z=S.load(y)['z'].copy()
 good=(np.isfinite(z).mean(0)>=.9)&S.masks['CN']
 z[:,~good]=np.nan
 for threshold,gap in [(.8,5),(1,5),(1.2,5),(1,3),(1,7)]:
  e=engine.detect_flips(z,warm=threshold,cold=-threshold,gap=gap)
  f=np.bincount(e[:,0],minlength=len(good))
  v=np.average(f[good],weights=np.cos(np.deg2rad(S.y[good])))
  if threshold==1 and gap==5:assert abs(v-D['regions']['CN'][1][i][2])<.001
  rows.append([y,threshold,gap,v])
df=pd.DataFrame(rows,columns=['冬季','阈值','窗口','全国频次'])
df.to_csv(src/'10_第一阶段分析/阈值窗口敏感性.csv',index=False,encoding='utf-8-sig')
print(df.groupby(['阈值','窗口']).全国频次.mean())
