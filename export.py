from pathlib import Path
import json, pandas as pd, numpy as np
root=Path(__file__).resolve().parent
folder=root.parent/'数据'/'09_制图就绪数据'
def read(name):return pd.read_csv(folder/name)
def rows(d):return json.loads(d.to_json(orient='values',double_precision=3))
s=read('全国及省域_冬季与月份统计.csv')
g=read('全国格点_逐冬指标.csv.gz')
pop=read('人口2020_气象格点守恒汇总.csv')
wh=pd.read_csv(next((folder.parent/'06_武汉近期事件').glob('*非站点*.csv')))
D={'wh':wh.tmax_c.tolist(),'years':s.winter_id.unique().tolist(),'global':rows(read('全球气温_DJF距平.csv')[['winter_end_year','anomaly_c']]),'regions':{},'cities':{},'grid':rows(pop[['longitude','latitude','population_2020']]),'maps':[]}
for id,r in s.groupby('region_id'):
 if r.flip_count_area_mean.isna().all():continue
 D['regions'][id]=[r.region_name.iloc[0] if id!='CN' else '全国',*[rows(r[r.period==p].iloc[:,[4,5,6,8,9,10,13,14]]) for p in ['DJF','DEC','JAN','FEB']]]
for y in D['years']:
 d=g[g.winter_id==y].sort_values('grid_id')
 assert list(d.grid_id)==list(pop.grid_id)
 D['maps'].append(rows(d[['flip_count','mean_abs_delta_t_c','mean_gap_days','mean_speed_c_per_day','anomaly_c']]))
for city,d in read('十城市_代表格点逐日序列.csv').groupby('city'):
 D['cities'][city]=[rows(d[d.winter_id==y][['tmean_proxy_c','z']]) for y in D['years']]
(root/'data.js').write_text('const D='+json.dumps(D,ensure_ascii=False,separators=(',',':')),encoding='utf8')

