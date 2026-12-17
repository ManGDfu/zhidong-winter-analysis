// Narrative views use the same region and winter as the atlas.
function showHour(i){
 const slice=k=>findings.hour[k].slice(i*24,i*24+24)
 const reports=airport.slice(i*24,i*24+24)
 const hours=code=>reports.flatMap(([t,c],j)=>c.includes(code)?[j]:[])
 put('stationNote','天河机场 · 北京时间，24 个整点，气温 '+Math.min(...reports.map(r=>r[0]))+' 至 '+Math.max(...reports.map(r=>r[0]))+'℃。含雨代码 '+hours('RA').length+' 个时次，含雪代码 '+hours('SN').length+' 个时次。混合天气可重复计入，未报告现象不等于晴天。')
 chart('hourPlot',[line('机场 ℃',reports.map(r=>r[0]),navy),line('格点 ℃',slice('temperature_2m'),red),{...bar('降水 mm',slice('precipitation')),yAxisIndex:1}],slice('time').map(x=>x.slice(-5)),{yAxis:[value(''),value('')]})
 put('hourNote','12 月 '+(i+1)+' 日 · 峰值风速 '+Math.max(...slice('wind_speed_10m'))+' km/h，累计降水 '+fmt(sum(slice('precipitation')),1)+' mm，累计降雪 '+fmt(sum(slice('snowfall')),1)+' cm。逐小时模式重建与上图取数批次不同。')
}
function topic(term){
 const tags=[...new Set(voices.map(v=>v[3]))]
 const filtered=t=>voices.filter(v=>v[3]===t)
 html('topics',tags.map(t=>'<button aria-pressed="'+(term===t)+'">'+t+' '+filtered(t).length+'</button>').join(''))
 $('topics').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>topic(tags[i]))
 const list=filtered(term)
 html('voices',list.map(([d,s,v,t,u])=>'<p><a href="'+u+'">12 月 '+d+' 日 · '+s+'</a>　'+v+'</p>').join(''))
 $('voices').scrollTop=0
 const day=list[0][0]
 $('date').value=day;weather()
 chart('sameDay',[line('格点最高温 ℃',D.wh,red),{...scatter('话题出现日',[[day-1,D.wh[day-1]]],blue),symbolSize:16}],D.wh.map((_,i)=>i+1+'日'),{yAxis:value('')})
}
function pairPlot(){
 const m=by('pairAxis')?1:7
 const points=seriesOf('CN',m).map((x,i)=>({value:[x,seriesOf('CN',0)[i]],name:Y[i],itemStyle:{color:[6,8].includes(i)?red:blue}}))
 chart('pairPlot',[scatter('全国',points)],[],{xAxis:{...value(''),scale:true},yAxis:value(''),tooltip:{trigger:'item',renderMode:'richText',formatter:p=>p.name+'  '+p.value[0]+'℃ · '+p.value[1]+' 次'}},p=>goWinter(p.dataIndex))
}
function goWinter(i){
 $('metric').selectedIndex=0;$('span').selectedIndex=0;stopPlay();choose('CN',i);$('see3').scrollIntoView()
}
function introStory(){
 $('pairAxis').onchange=pairPlot;pairPlot()

 const a=D.global.map(r=>r[1])
 put('longRead','全球最早 30 冬与最近 30 冬相比，后者均温高出 '+fmt(mean(a.slice(-30))-mean(a.slice(0,30)))+'℃。但把尺度缩到中国的 25 个冬季，还能看到同样清晰的趋势吗？')
 html('pair',[6,8].map(i=>'<button data-y="'+i+'">'+Y[i]+'<i style="width:'+seriesOf('CN',0)[i]*19+'%"></i><strong>'+fmt(seriesOf('CN',0)[i])+' 次</strong></button>').join('')+'<small>全国格点平均频次 · 点选条形，将全国地图和海温图切换到该冬季。</small>')
 $('pair').querySelectorAll('button').forEach(b=>b.onclick=()=>goWinter(+b.dataset.y))
 topic('上班');$('date').value=8;weather()
}
function portraits(){
 const P=findings.profiles,p=P[area],n=p.地区
 const month=['十二月','一月','二月'].sort((a,b)=>p[b]-p[a])[0]
 put('seasonRead',n+'平均每冬 '+fmt(p.频次)+' 次急转，其中暖转冷 '+fmt(p.暖转冷)+' 次。分月累计频次最高的是'+month+'，平均 '+fmt(p[month])+' 次。各月天数不同。')
 drawMap('groupMap',R.owner.map(k=>k?1-P[k].组:null),1,'',false,['其余 28 地','低温、大温差组'])
 const fields=['均温','波动','频次','温差'],pct=t=>provs.filter(k=>P[k][t]<=p[t]).length/32
 const near=p.相似||[...provs].sort((a,b)=>P[b].频次-P[a].频次).slice(0,3)
 html('portrait','<h4>'+n+' · '+(area==='CN'?'25 冬概览':p.组?'对照组':'低温、大温差组')+'</h4><p>'+Y[p.峰值索引]+' 最频繁，平均 '+fmt(seriesOf(area,0)[p.峰值索引])+' 次。'+month+'的多年平均次数最高。'+(area==='CN'?'':fields.map(t=>[t,pct(t)]).sort((a,b)=>Math.abs(b[1]-.5)-Math.abs(a[1]-.5)).slice(0,2).map(([t,v])=>t+'排在第 '+Math.round(v*100)+' 百分位').join('，')+'。')+'</p>'+fields.map(t=>'<div class="measure">'+t+'<span><i style="width:'+pct(t)*100+'%"></i></span>'+fmt(p[t])+(t==='频次'?'次':'℃')+' · P'+Math.round(pct(t)*100)+'</div>').join('')+'<small>P 表示 32 地中不高于该值的百分比。波动取区域逐日气温标准差的多年均值。</small><p>'+(p.相似?'四项特征最相似的地区':'平均急转最频繁的三地')+'</p>'+near.map(k=>'<button data-near="'+k+'">'+nameOf(k)+'</button>').join(''))
 $('portrait').querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.dataset.near,winter))
 put('phaseRead',n+'的急转频次，厄尔尼诺冬季平均 '+fmt(p.暖位相)+' 次，拉尼娜冬季 '+fmt(p.冷位相)+' 次，中性冬季 '+fmt(p.中性)+' 次。'+(area==='CN'?'三组总体检验 p = '+fmt(p.位相p,3):'32 地多重比较校正后 q = '+fmt(p.位相q,3))+'。'+((p.位相q??p.位相p)>=.05?'尚无充分证据判断三组存在稳定差异。':'组间有差异线索，仍需考虑其他气候因素。'))
 const high=j=>provs.reduce((a,b)=>exposures[a][winter][j]>exposures[b][winter][j]?a:b)
 const e=exposures[area][winter]
 put('exRead',Y[winter]+' 冬季，平均危险性最高的是'+nameOf(high(2))+'，潜在暴露总人次最高的是'+nameOf(high(0))+'。按固定人口估算，'+n+'累计约 '+(e[0]>=1?fmt(e[0])+' 亿':fmt(e[0]*1e4,0)+' 万')+'人次，人均 '+fmt(e[1])+' 次。')
}
