"""Offline analysis. Run after research.py from the website directory."""
import os
os.environ.update(OMP_NUM_THREADS='1',MKL_NUM_THREADS='1',OPENBLAS_NUM_THREADS='1')
import numpy as np,json,pandas as pd
from pathlib import Path
from scipy import stats as st
from sklearn.cluster import KMeans,AgglomerativeClustering
from sklearn.metrics import silhouette_score,adjusted_rand_score
from sklearn.decomposition import PCA
def load(f):return json.loads(Path(f+'.js').read_text('utf8').split('=',1)[1])
D,R=map(load,['data','research'])
out=Path('../数据/10_第一阶段分析')
out.mkdir(exist_ok=True)
def csv(a,n):pd.DataFrame(a).to_csv(out/(n+'.csv'),encoding='utf-8-sig',index=False)
keys=list(D['regions'])
keys.remove('CN')
features=[];tests=[];profiles={};impact=[]
pop=np.array(D['grid'])[:,2]
events=np.array(D['maps'],float)[:,:,0]
for k in ['CN']+keys:
 name,a,*months=D['regions'][k]
 t,an,f,v,g,s,o=np.array([r[:7] for r in a],float).T
 rr=R['region'][k]
 mask=np.array(R['owner'])==k if k!='CN' else np.ones(len(pop),bool)
 total=np.nansum(events[:,mask]*pop[mask],1)
 count=np.isfinite(events[:,mask])@pop[mask]
 m=[np.mean([r[2] for r in b]) for b in months[:3]]
 sd=np.mean([np.nanstd(r['t']) for r in rr])
 down=np.mean([r['down'] for r in rr])
 h=np.array([r['components'] for r in rr])
 hazard=h[:,1].mean(1)
 for i,y in enumerate(D['years']):
  impact.append(dict(地区=name,冬季=y,危险性=hazard[i],暴露人次=total[i],人均=total[i]/count[i],三天=h[i,0].mean(),七天=h[i,2].mean(),频次优先=h[i,1]@[.6,.2,.2],强度优先=h[i,1]@[.2,.6,.2],速度优先=h[i,1]@[.2,.2,.6]))
 for desc,y in zip(['均温','频次','强度'],[t,f,v]):
  x=np.where(np.isfinite(y))[0];y=y[x]
  reg=st.linregress(x,y);sen=st.theilslopes(y,x);mk=st.kendalltau(x,y)
  res=y-reg.intercept-reg.slope*x
  z=st.t.ppf(.975,len(x)-2)*reg.stderr
  tests.append(dict(地区=name,指标=desc,n=len(y),每十年=reg.slope*10,下界=(reg.slope-z)*10,上界=(reg.slope+z)*10,Sen=sen.slope*10,MK_p=mk.pvalue,残差一阶相关=np.corrcoef(res[1:],res[:-1])[0,1],后十冬减前十冬=y[-10:].mean()-y[:10].mean()))
 groups=[f[[r[7]==p for r in a]] for p in ['el_nino','neutral','la_nina']]
 profiles[k]=dict(地区=name,均温=t.mean(),波动=sd,频次=f.mean(),温差=np.nanmean(v),速度=np.nanmean(s),暖转冷=down,冷转暖=f.mean()-down,十二月=m[0],一月=m[1],二月=m[2],峰值索引=int(f.argmax()),峰值年=D["years"][int(f.argmax())],频次与强度相关=st.spearmanr(f,v,nan_policy='omit').statistic,温频相关=st.spearmanr(t,f).statistic,暖位相=groups[0].mean(),中性=groups[1].mean(),冷位相=groups[2].mean(),位相p=st.kruskal(*groups).pvalue,两端差=groups[0].mean()-groups[2].mean(),危险性=hazard.mean(),亿人次=total.mean()/1e8,人均=np.mean(total/count))
 if k!='CN':features.append([t.mean(),sd,f.mean(),np.nanmean(v)])
df=pd.DataFrame(tests)
for _,idx in df[df.地区!='全国'].groupby('指标').groups.items():df.loc[idx,'BH_q']=st.false_discovery_control(df.loc[idx,'MK_p'])
csv(df,'趋势检验');csv(impact,'暴露与敏感性')
X=st.zscore(features,axis=0)
pca=PCA().fit(X)
csv(pd.DataFrame(X,columns=['均温','波动','频次','温差']).corr().reset_index(),'特征相关')
def fit(x,n):return KMeans(n,random_state=7,n_init=30).fit_predict(x)
scores=[]
for n in range(2,7):
 labels=fit(X,n)
 scores.append(dict(组数=n,轮廓=silhouette_score(X,labels),最小组=int(np.bincount(labels).min()),层次一致性=adjusted_rand_score(labels,AgglomerativeClustering(n).fit_predict(X)),留一稳定性=np.mean([adjusted_rand_score(np.delete(labels,i),fit(np.delete(X,i,0),n)) for i in range(len(X))])))
csv(scores,'分组检验')
n=max([r for r in scores if r['最小组']>=3],key=lambda r:r['轮廓'])['组数']
labels=fit(X,n)
csv([dict(去除指标=t,两组一致性=adjusted_rand_score(labels,fit(np.delete(X,i,axis=1),n))) for i,t in enumerate(['均温','波动','频次','温差'])],'特征删减检验')
for i,k in enumerate(keys):
 d=np.linalg.norm(X-X[i],axis=1);d[i]=np.inf
 profiles[k].update(组=int(labels[i]),相似=[keys[j] for j in d.argsort()[:3]],位相q=st.false_discovery_control([profiles[j]['位相p'] for j in keys])[i])
csv(profiles.values(),'气候画像')
hour=json.loads(next(Path('../数据').glob('06*/小时*')).read_text('utf-8-sig'))['hourly']
csv(hour,'武汉小时模式含16日未完结')
stats=dict(profiles=profiles,scores=scores,pc=pca.explained_variance_ratio_.tolist(),hour=hour)
Path('findings.js').write_text('const findings='+json.dumps(stats,ensure_ascii=False,allow_nan=False),'utf8')
print(scores,profiles['CN'])
for j in range(n):print(j,[profiles[k]['地区'] for i,k in enumerate(keys) if labels[i]==j],X[labels==j].mean(0))
