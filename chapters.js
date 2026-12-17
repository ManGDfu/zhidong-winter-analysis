// 历冬
function weather(){
 const i=+$('date').value-1
 window.followReport?.(i)
 showHour(i)
 put('tempDay','12 月 '+(i+1)+' 日　'+D.wh[i]+'℃')
 put('tempStory','当日最低 '+R.min[i]+'℃。'+(i>=3?'和三天前相比，最高温变化 '+fmt(D.wh[i]-D.wh[i-3],1)+'℃。':'向右拖动，比较三天前后的最高温。'))
 chart('weather',[{...line('最高温 ℃',D.wh,red),markLine:{symbol:'none',data:[{xAxis:i}],label:{show:false}},markPoint:{symbolSize:42,data:[4,7].map(j=>({coord:[j,D.wh[j]],value:D.wh[j]}))}},line('最低温 ℃',R.min)],D.wh.map((_,j)=>j+1+' 日'),{yAxis:{...value(''),max:32}},p=>{$('date').value=p.dataIndex+1;weather()})
}
$('date').oninput=weather
function words(index=13){
 const term=R.words[index][0],dates=['14 日','15 日','16 日','17 日']
 html('clouds',[0,1].map(n=>'<div>'+R.words.map(([word,count],i)=>count&&+(i>=12)===n?'<button data-term="'+i+'" style="font-size:'+Math.round(13+count*1.65)+'px" aria-pressed="'+(index===i)+'">'+word+'</button>':'').join('')+'</div>').join(''))
 $('clouds').querySelectorAll('button').forEach(b=>b.onclick=()=>words(+b.dataset.term))
 put('quote','“'+R.quotes[term==='空调'?1:0]+'”')
 const temp=R.region.CN[24].t.slice(13,17)
 chart('talk',[bar('全部回复',R.talk[0]),bar(term,R.talk[index+1],red),{...line('全国均温 ℃',temp,navy),yAxisIndex:1}],dates,{yAxis:[value(''),{...value(''),axisLabel:{formatter:'{value}℃'}}]})
 put('talkNote','2024 年 12 月 14 至 17 日，V2EX 共 86 条回复，'+R.words[index][1]+' 条提及“'+term+'”。气温取同期全国格点平均。')
 const top=R.words.filter(t=>t[1]).sort((a,b)=>b[1]-a[1]).slice(0,10).reverse()
 chart('wordBars',[bar('含词回复数',top.map(x=>x[1]))],[],{xAxis:value(''),yAxis:category(top.map(x=>x[0]))},p=>words(R.words.indexOf(top[p.dataIndex])))
 dots('talkScatter',temp.map((v,i)=>point(dates[i],v,R.talk[0][i],i)),'全国均温 ℃','回复数')
}
function opening(){
 weather();words()
 const values=R.past.map(d=>d[1]),bins=Array.from({length:Math.ceil(Math.max(20.2,...values))-Math.floor(Math.min(...values))+1},(_,i)=>Math.floor(Math.min(...values))+i)
 chart('history',[bar('窗口数量',bins.map(b=>values.filter(v=>Math.floor(v)===b).length)),{...line('20.2℃ 参考线',[],red),markLine:{symbol:'none',data:[{xAxis:bins.indexOf(20)}],label:{show:false}}}],bins.map(v=>v+'℃'))
 put('historyNote','在 '+values.length+' 个天河站历史窗口里，有 '+values.filter(v=>v>=20.2).length+' 个窗口的降幅达到 20.2℃。横轴每格 1℃，负值表示升温。两种资料不能直接用于判定纪录。以下列出站点降幅最大的三个起点。')
 html('archives',[...R.past].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([d,v])=>'<div class="row">'+d+'<strong>下降 '+fmt(v,1)+'℃</strong></div>').join(''))
 chart('archiveLine',R.archive.map(([d,a],i)=>line(d,a,[blue,red,navy][i])),['起点','1 天后','2 天后','3 天后'])
 chart('world',[line('全球冬季距平 ℃',D.global.map(d=>d[1]),red)],D.global.map(d=>String(d[0])))
 html('globalStrip',stripe('全球',D.global,1.3))
}
function climate(){
 const p=by('period')+1,d=seriesOf(area,4,p),f=fit(d)
 const field=p=>cached('warm'+p,j=>fit(p===1?historyGrid(j,4).map((_,i)=>R.months[i].every(a=>a[j]!=null)?(R.months[i][0][j]*31+R.months[i][1][j]*31+R.months[i][2][j]*(i%4===3?29:28))/(i%4===3?91:90):null):R.months.map(a=>a[p-2][j])).b)
 drawMap('warming',field(p),1.5,'℃/十年',true)
 put('climateTitle',nameOf(area)+'气温距平')
 chart('climate',[{...bar('距平 ℃',d),itemStyle:{color:o=>o.value>0?red:blue}},line('线性趋势',f.line,navy)],Y,{},yearClick)
 chart('national',[line(nameOf(area)+'均温 ℃',seriesOf(area,7,p)),line('全国均温 ℃',seriesOf('CN',7,p),gray)].slice(0,area==='CN'?1:2),Y,{legend:{show:true}},yearClick)
 put('climateNote',Y[winter]+' 距平 '+fmt(d[winter])+'℃。距平趋势每十年 '+interval(f)+' ℃。')
 if(!$('months').children.length)html('months',[12,1,2].map((m,i)=>'<div><h4>'+m+' 月均温趋势</h4><div id="month'+i+'"></div></div>').join(''))
 for(let i=0;i<3;i++)drawMap('month'+i,field(i+2),1.5,'℃/十年',true)
 longRoll()
}
$('period').onchange=climate

// 见冬
const windowSize=()=>[3,5,7][by('gap')]
const dateName=i=>i<31?'12 月 '+(i+1)+' 日':i<62?'1 月 '+(i-30)+' 日':'2 月 '+(i-61)+' 日'
function events(a,l){
 let sign=0,last=0
 const out=[]
 a.forEach(([t,z],i)=>{
  const next=z==null?0:z>=1?1:z<=-1?-1:0
  if(next*sign<0&&i-last<=l)out.push({start:last,end:i,gap:i-last,dir:next,dt:Math.abs(t-a[last][0])})
  if(next||z==null){last=i;sign=next}
 })
 return out
}
function demo(){
 cityFlow()
 compare()
 const a=D.cities[$('city').value][winter],ev=events(a,windowSize())
 const series={...line('标准化异常 σ',a.map(d=>d[1])),markLine:{symbol:'none',data:[{yAxis:1},{yAxis:-1}],lineStyle:{color:gray}},markArea:{data:ev.map(e=>[{xAxis:e.start,itemStyle:{color:e.dir<0?blue:red,opacity:.14}},{xAxis:e.end}])}}
 chart('demo',[series],a.map((_,i)=>dateName(i)))
 html('eventFacts',[['格点急转',ev.length+' 次'],['平均温差',ev.length?fmt(mean(ev.map(e=>e.dt)))+'℃':'无事件'],['平均时长',ev.length?fmt(mean(ev.map(e=>e.gap)))+' 天':'无事件'],['暖转冷 / 冷转暖',ev.filter(e=>e.dir<0).length+' / '+ev.filter(e=>e.dir>0).length]].map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join(''))
 Array.from($('calendar').children).forEach((el,i)=>{el.onclick=()=>choose(area,i);el.classList.toggle('selected',i===winter)})
}
const cities=Object.keys(D.cities)
setupSelect($('city'),cities.map(c=>[c,c]),'武汉',()=>{demo();cityComparison()})
$('gap').onchange=demo
function cityComparison(){
 const a=cities.map(c=>point(c,mean(D.cities[c].map(v=>mean(v.map(x=>x[0])))),mean(D.cities[c].map(v=>events(v,5).length)),c,c===$('city').value))
 dots('cities',a,'均温 ℃','次 / 冬',p=>{$('city').value=p.data.key;demo();cityComparison()})
 const r=a.find(x=>x.key===$('city').value)
 put('cityNote',r.name+'平均每冬 '+fmt(r.value[1])+' 次，超过 '+a.filter(x=>x.value[1]<r.value[1]).length+' 个对照格点。采用统一 5 天窗口。')
}
function atlas(){
 const m=by('metric'),s=by('span'),a=seriesOf(area,m),trend=fit(a)
 const stat=v=>s===0?v[winter]:s===1?mean(v):fit(v).b
 const unit=units[m]+(s===2?'/十年':'')
 const field=s===0?gridIds.map(j=>gridVal(winter,j,m)):cached('main'+m+'-'+s,j=>stat(historyGrid(j,m)))
 drawMap('atlas',field,s===2?[2,3,1,2,1.5,1,1][m]:[6,16,5,7,4,4,4][m],unit,s===2||m===4)
 put('yr',Y[winter]);$('winter').disabled=$('play').disabled=s!==0
 const order=provs.map(k=>({name:nameOf(k),value:round(stat(seriesOf(k,m))),key:k,itemStyle:{color:area===k?red:blue}})).filter(o=>o.value!=null).sort((a,b)=>b.value-a.value)
 put('rankTitle',nameOf(area)+'　'+metrics[m]+' '+fmt(stat(a))+' '+unit)
 const pos=order.findIndex(o=>o.key===area)
 put('rankRead',(s===0?Y[winter]:s===1?'25 冬平均':'每十年变化')+' · '+metrics[m]+'最高为'+order[0].name+'（'+fmt(order[0].value)+unit+'），最低为'+order.at(-1).name+'（'+fmt(order.at(-1).value)+unit+'）。'+(pos<0?'':nameOf(area)+'在 '+order.length+' 地中排第 '+(pos+1)+'。'))
 const start=Math.max(0,Math.min(order.length-10,order.findIndex(o=>o.key===area)-4))
 chart('rank',[{type:'bar',data:order,label:{show:true,position:'insideRight'},barMaxWidth:21}],[],{xAxis:value(''),yAxis:{...category(order.map(o=>o.name)),inverse:true},dataZoom:[{type:'slider',yAxisIndex:0,width:10,right:0,startValue:start,endValue:start+9,showDetail:false}],grid:{left:0,right:28,top:14,bottom:16,containLabel:true}},regionClick)
 put('trendTitle',nameOf(area)+'历年'+metrics[m]+'（'+units[m]+'）')
 const lines=[line(metrics[m],a),{...line('线性趋势',trend.line,red),lineStyle:{type:'dashed'}}]
 if(trend.b!=null){
 const x=a.flatMap((v,i)=>v==null?[]:[i]),den=sum(x.map(i=>(i-avg(x))**2))
 const bounds=trend.line.map((v,i)=>(trend.hi-trend.b)*Math.sqrt(den/x.length+(i-avg(x))**2)/10)
 for(const sign of [-1,1])lines.push({...line('95% 置信界',trend.line.map((v,i)=>v+sign*bounds[i]),gray),lineStyle:{type:'dotted'},showSymbol:false})
 }
 chart('trend',lines,Y,{},p=>{$('span').selectedIndex=0;yearClick(p)})
 put('trendNote','每十年变化 '+interval(trend)+' '+units[m]+(trend.lo*trend.hi<=0?'。区间跨过零，尚不能判断长期增减。':'。')+'点击曲线的年度点查看对应地图。颜色在图例端点饱和，灰格无有效值。')
}
function distribution(){
 const k=by('distribution'),a=R.region[area]
 chart('boxes',[{type:'boxplot',name:['℃','σ','天'][k],data:a.map(v=>v[['intensity','standard','days'][k]]||[])}],Y,{},yearClick)
}
function dynamics(){
 const a=R.region[area]
 chart('directions',[bar('冷转暖，次',seriesOf(area,6),red),bar('暖转冷，负向绘制',seriesOf(area,5).map(v=>-v))],Y,{yAxis:{...value(''),axisLabel:{formatter:v=>Math.abs(v)}}},yearClick)
 distribution()
 dots('coldDays',a.map((v,i)=>point(Y[i],regions[area][1][i][1],v.cold,i,i===winter)),'距平 ℃','冷异常日数',p=>choose(area,p.data.key))
 chart('monthBars',[bar('25 冬平均次数',[2,3,4].map(p=>mean(seriesOf(area,0,p)))),bar(Y[winter],[2,3,4].map(p=>seriesOf(area,0,p)[winter]),red)],['12 月','1 月','2 月'])
 pulse();waves()
 html('rhythm',Array.from(new Set([area,'CN-HL','CN-HB','CN-GD','CN-XJ'])).map(k=>stripe(nameOf(k),R.region[k][winter].z.map((v,i)=>[i,v]),2).replace(/(\d+)年结束的冬季/g,(_,i)=>dateName(+i)).replaceAll('℃','σ')).join('')+'<small>从 12 月 1 日至冬末，每列一天。红暖蓝冷，深浅表示标准化异常幅度。</small>')
}
function replay(){
 const f=+$('frame').value
 put('day','12 月 '+(f+7)+' 日')
 drawMap('replay',R.frames[f],10,'℃',true)
 put('frameTitle',nameOf(area)+'日均温与参考值')
 const a=R.region[area][23]
 chart('trace',[{...line('日均温 ℃',a.t.slice(6,19)),markLine:{symbol:'none',label:{show:false},data:[{xAxis:f}]}},line('同期参考 ℃',regionsDailyReference(area),gray)],R.frames.map((_,i)=>i+7+'日'),{},p=>{$('frame').value=p.dataIndex;replay()})
}
function regionsDailyReference(k){return R.region[k][23].ref}
$('frame').oninput=replay
$('metric').onchange=atlas
$('span').onchange=()=>{stopPlay();atlas()}
$('distribution').onchange=distribution
$('winter').oninput=()=>{stopPlay();choose(area,+$('winter').value)}
player('play',()=>choose(area,(winter+1)%25))
player('step',()=>{$('frame').value=(+$('frame').value+1)%13;replay()})


function quadrant(){
 const mode=by('quadMode')===1,raw=by('quadMode')===2
 const info=Object.fromEntries(keys.map(k=>{
 const a=fit(seriesOf(k,7)),b=fit(seriesOf(k,0)),x=mode?mean(seriesOf(k,0)):a.b
 const cls=Number(x>0)+2*Number(b.b>0)
 return [k,{a,b,x,cls}]
 }))
 const mid=mean(provs.map(k=>info[k].x))
 const classes=mode?['低频低增长','高频低增长','低频高增长','高频高增长']:['双降','升温减频','降温增频','双升']
 const avgB=mean(provs.map(k=>info[k].b.b))
 function classify(k){
 const {a,b,x,cls}=info[k]
 return mode?Number(x>=mid)+2*Number(b.b>=avgB):raw||a.hi*a.lo>0&&b.hi*b.lo>0?cls:null
 }
 const n=provs.filter(k=>classify(k)!=null).length
 put('typeCount',raw?'颜色只表示斜率方向，不能据此判断趋势显著。':mode?'分界采用 32 个地区的平均值。高低均为相对水平。':'32 个地区中有 '+n+' 个地区的两项趋势区间都不含零。未通过的地区保留灰色，可切换到“仅看趋势方向”。')
 drawMap('types',R.owner.map(k=>k?classify(k):null),1,'',false,classes)
 const points=provs.map(k=>point(nameOf(k),info[k].x,info[k].b.b,k,k===area))
 points.forEach(p=>{if(classify(p.key)==null&&area!==p.key)p.itemStyle.color=gray})
 const marks={symbol:'none',label:{show:false},lineStyle:{color:gray},data:[{xAxis:mode?mid:0},{yAxis:mode?avgB:0}]}
 dots('quadrant',points,mode?'次 / 冬':'℃ / 十年','次 / 十年',regionClick,{series:[{...scatter('',points),markLine:marks}]})
 put('quadNote',nameOf(area)+'每十年气温变化 '+interval(info[area].a)+' ℃，频次变化 '+interval(info[area].b)+' 次。'+(mode?'分界线为各地区简单平均。':raw?'颜色仅表示变化方向。':'若任一区间含零，地图保留灰色，不强制归类。'))
 const dim=[7,0,1,3],finger=k=>dim.map(m=>mean(seriesOf(k,m))).concat(info[k].b.b)
 const percentile=(k,i)=>100*provs.filter(p=>finger(p)[i]<=finger(k)[i]).length/provs.length
 chart('radar',[{type:'radar',data:[...new Set([area,'CN'])].map(k=>({name:nameOf(k),value:dim.concat(2).map((_,i)=>round(percentile(k,i))),areaStyle:{opacity:.12}}))}],[],{xAxis:undefined,yAxis:undefined,tooltip:{trigger:'item',confine:true},radar:{radius:'56%',indicator:['均温','频次','温差','速度','频次趋势'].map(name=>({name,max:100})),axisName:{color:navy}},legend:{show:true}})
}
$('quadMode').onchange=quadrant
// 解冬
setupSelect($('ensoMetric'),[4,0,1,2,3,5,6].map(m=>[m,metrics[m]]),0,()=>enso())
function enso(){
 const m=+$('ensoMetric').value,unit=units[m],r=regions[area],a=seriesOf(area,m),g=groups(a),p=phaseIndex(winter)
 oceanLink(m);window.drawSea?.()
 const dotsY=Y.map((s,i)=>i===winter?'〔'+s+'〕':s)
 put('scaleText',Y[winter]+' 属于'+phaseNames[p]+'组。'+r[0]+'冬季距平 '+fmt(r[1][winter][1])+'℃。点选右侧年份，比较海温与当地逐日气温。')
 const mark={symbol:'none',label:{show:false},data:[{xAxis:winter}]}
 chart('long',[{...line('冬季距平 ℃',seriesOf(area,4)),markLine:mark}],dotsY,{title:{text:'25 冬气温距平（℃）',textStyle:{fontSize:14,color:gray}}},yearClick)
 chart('roni',[{...bar('RONI',regions.CN[1].map(d=>d[6])),itemStyle:{color:o=>[red,gray,blue][phaseIndex(o.dataIndex)]},markLine:mark}],dotsY,{title:{text:'太平洋 RONI 指数（℃）',textStyle:{fontSize:14,color:gray}}},yearClick)
 const t=R.region[area][winter].t
 chart('few',[line('逐日气温 ℃',t)],t.map((_,i)=>dateName(i)),{title:{text:Y[winter]+' 逐日气温（℃）',textStyle:{fontSize:14,color:gray}}})
 const fields=cached('phase'+m,j=>groups(historyGrid(j,m)).map(mean))
 if(!$('phases').children.length)html('phases',phaseNames.map((n,i)=>'<div><h4 id="pt'+i+'"></h4><div id="pm'+i+'"></div></div>').join(''))
 phaseNames.forEach((n,i)=>{
 put('pt'+i,n+'　'+groups(seriesOf('CN',0))[i].length+' 冬')
 drawMap('pm'+i,fields.map(v=>v[i]),[5,15,5,7,2,3,3][m],unit,m===4)
 })
 const all=Object.fromEntries(keys.map(k=>[k,groups(seriesOf(k,m)).map(mean)]))
 const vals=valid(Object.values(all).flat()),low=Math.min(...vals),high=Math.max(...vals)
 html('matrix','<div class="tableRow"><span>'+unit+'</span>'+phaseNames.map(n=>'<span>'+n+'</span>').join('')+'</div>'+provs.map(k=>'<button class="tableRow '+(k===area?'selected':'')+'" data-k="'+k+'"><span>'+nameOf(k)+'</span>'+all[k].map(v=>'<span style="background:'+echarts.color.lerp((v-low)/(high-low),[ink('pale'),paper,ink('peach')])+'">'+fmt(v)+'</span>').join('')+'</button>').join(''))
 $('matrix').querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.dataset.k,winter))
 const selected=$('matrix').querySelector('.selected')
 if(selected)$('matrix').scrollTop=selected.offsetTop-120
 put('groupTitle',nameOf(area)+'的'+metrics[m]+'（'+unit+'）')
 chart('group',[{name:'分布',type:'boxplot',data:g.map(q)},scatter('冬季',a.map((v,i)=>[phaseIndex(i),v,i]).filter(d=>d[1]!=null))],phaseNames.map((s,i)=>s+' '+g[i].length+' 冬'),{tooltip:{trigger:'item',renderMode:'richText',confine:true,formatter:o=>o.seriesIndex?Y[o.value[2]]+' '+fmt(o.value[1])+unit:o.name+' '+o.value.join(' / ')}},o=>{if(o.seriesIndex)choose(area,o.value[2])})
 violin(g)
 chart('groupDir',[bar('暖转冷，次/冬',groups(seriesOf(area,5)).map(mean).map(x=>-x)),bar('冷转暖，次/冬',groups(seriesOf(area,6)).map(mean),red)],phaseNames,{yAxis:{...value(''),axisLabel:{formatter:v=>Math.abs(v)}}})
 const fits=Object.fromEntries(keys.map(k=>[k,fit(seriesOf(k,m),true)])),f=fits[area]
 drawMap('relation',R.owner.map(k=>k?fits[k].b:null),1,unit+'/℃',true)
 const pts=f.points.map(([x,y,i])=>point(Y[i],x,y,i,i===winter))
 dots('residual',pts,'RONI 残差 ℃',metrics[m]+'残差 '+unit,o=>{if(!o.seriesIndex)choose(area,o.data.key)},{series:[scatter('',pts),{type:'line',showSymbol:false,data:[-2,2].map(x=>[x,x*f.b]),color:navy}]})
 put('coefficient',nameOf(area)+'控制时间趋势后，RONI 每升高 1℃，'+metrics[m]+'的回归系数为 '+interval(f)+' '+unit+'。'+(f.lo*f.hi<=0?'区间包含零，方向尚不确定。':'这是统计关联。'))
 const cap=Math.max(...provs.flatMap(k=>[Math.abs(fits[k].lo),Math.abs(fits[k].hi)]))
 html('intervals',provs.map(k=>{
 const v=fits[k]
 return '<button data-k="'+k+'">'+nameOf(k)+'<span><i style="left:'+(50+50*v.lo/cap)+'%;width:'+50*(v.hi-v.lo)/cap+'%"></i></span>'+fmt(v.b)+'</button>'
 }).join(''))
 $('intervals').querySelectorAll('button').forEach(b=>{b.title=interval(fits[b.dataset.k]);b.onclick=()=>choose(b.dataset.k,winter)})
}
// 应冬
function exposure(k,i){
 const field=D.maps[i]
 let pop=0,total=0
 for(const j of inArea[k]){
  const f=field[j][0]
  if(f==null)continue
  pop+=D.grid[j][2];total+=D.grid[j][2]*f
 }
 return [total/1e8,pop?total/pop:null,mean(R.region[k][i].components[1])]
}
const exposures=Object.fromEntries(keys.map(k=>[k,years.map((_,i)=>exposure(k,i))]))
function applyMap(){
 const a=exposures[area],i=winter,l=by('layer')
 const vals=l===4?cached('hazard',j=>fit(D.maps.map(v=>hazard(v[j]))).b):D.maps[i].map((v,j)=>{
 const [x,y,p]=D.grid[j],h=hazard(v),e=p*v[0]
 return l===3?p/(3091*Math.cos(y*Math.PI/180)):h==null?null:[Number(h>=.5)+2*Number(e>=1e6),e/1e4,h][l]
 })
 drawMap('exMap',vals,[1,300,1,800,.2][l],['','万人次','指数','人/km²','每十年'][l],l===4,l?null:['两项均低','危险性高','暴露高','两项均高'],l!==4)
 dots('exScatter',provs.map(k=>point(nameOf(k),exposures[k][i][2],exposures[k][i][0],k,k===area)),'危险性指数','暴露 亿人次',regionClick)
 put('exNote',Y[i]+' '+nameOf(area)+'有效格点潜在暴露 '+fmt(a[i][0])+' 亿人次，人均 '+fmt(a[i][1])+' 次。')
 chart('hazHistory',[line('危险性指数',a.map(v=>v[2])),line('线性趋势',fit(a.map(v=>v[2])).line,red)],Y,{},yearClick)
 const per=provs.slice().sort((x,y)=>exposures[y][i][1]-exposures[x][i][1])
 chart('perCap',[{type:'bar',name:'人均次数',data:per.map(k=>({value:round(exposures[k][i][1]),key:k,itemStyle:{color:k===area?red:blue}}))}],per.map(nameOf),{xAxis:{...category(per.map(nameOf)),axisLabel:{rotate:50,hideOverlap:true}}},regionClick)
 chart('exTrend',[bar('亿人次',a.map(v=>v[0])),{...line('人均次数',a.map(v=>v[1]),red),yAxisIndex:1}],Y,{yAxis:[value(''),value('')]},yearClick)
 const factors=['频次','强度','速度']
 chart('decompose',factors.map((n,m)=>({...bar(n,R.region[area].map(r=>r.components[1][m]/3),[blue,red,gray][m]),stack:'h'})),Y,{},yearClick)
 const data=R.region[area][i].components.flatMap((v,x)=>[-1,0,1,2].map((m,y)=>[x,y,round(m<0?mean(v):.2*sum(v)+.4*v[m])]))
 chart('sensitivity',[{type:'heatmap',data,label:{show:true,color:navy}}],['3 天','5 天','7 天'],{tooltip:{trigger:'item'},yAxis:category(['均衡','偏重频次','偏重强度','偏重速度']),visualMap:{show:false,min:Math.min(...data.map(d=>d[2])),max:Math.max(...data.map(d=>d[2])),inRange:{color:[ink('pale'),paper,ink('mild')]}},grid:{top:8,bottom:10,left:4,right:8,containLabel:true}})
}
$('layer').onchange=applyMap
function risk(){
 const a=R.region[area],daily=Array.from({length:91},(_,i)=>valid(a.map(r=>r.calendar[i]))),v=daily.map(mean)
 const peak=v.indexOf(Math.max(...v))
 html('riskCalendar',a.map((r,i)=>stripe(Y[i],r.calendar.map((x,j)=>[j,x]),.15).replace(/(\d+)年结束的冬季/g,(_,j)=>dateName(+j)).replaceAll('℃',' 次/格点')).join(''))
 Array.from($('riskCalendar').children).forEach((el,i)=>{el.onclick=()=>choose(area,i);el.classList.toggle('selected',i===winter)})
 put('riskNote',nameOf(area)+'历史上平均急转完成频次最高的是 '+dateName(peak)+'，每百格点 '+fmt(100*v[peak])+' 次，覆盖 '+daily[peak].length+' 冬。色深随频次增加，闰日只有 6 冬。')
 probabilityMatrix()
 const data=R.risk[area],ratio=(d,i)=>d[i+1]?100*d[i]/d[i+1]:null
 chart('risk',[bar('暖过程后 %',data.map(d=>ratio(d,0)),red),bar('所有起点 %',data.map(d=>ratio(d,2)))],['3 天内','5 天内','7 天内'])
 put('riskText',nameOf(area)+'暖过程起点后 5 天内转冷的比例为 '+fmt(ratio(data[1],0),1)+'%，全部有效起点为 '+fmt(ratio(data[1],2),1)+'%。每个格点从连续暖异常的第一天算起。下表为转冷起点数 / 有效起点数，不能作为天气预报概率。')
 html('sample',data.map((d,i)=>'<div class="row">'+(3+i*2)+' 天　'+fmt(ratio(d,0),1)+'%<span>'+d[0]+' / '+d[1]+'　对照 '+d[2]+' / '+d[3]+'</span></div>').join(''))
}
function analogs(){
 const a=D.cities[$('analogCity').value]
 const ev=a.flatMap((v,i)=>events(v,5).map(e=>({...e,i,speed:e.dt/e.gap}))).sort((x,y)=>y.dt-x.dt)
 const title=e=>Y[e.i]+' '+dateName(e.start)+' '+(e.dir>0?'冷转暖':'暖转冷')
 setupSelect($('analog'),ev.map((e,i)=>[i,title(e)]),0,show)
 function show(){
 const e=ev[+$('analog').value],pool=ev.filter(d=>d.dir===e.dir)
 const distance=d=>Math.abs(d.dt-e.dt)+2*Math.abs(d.gap-e.gap)
 const other=pool.filter(d=>d.i!==e.i).sort((a,b)=>distance(a)-distance(b))[0]
 const days=Array.from({length:12},(_,j)=>j-3)
 chart('similar',[e,other].filter(Boolean).map((d,i)=>line(title(d),days.map(j=>a[d.i][d.start+j]?.[0]),i?gray:blue)),days.map(j=>j===0?'起点':j+' 天'))
 const pc=k=>fmt(100*pool.filter(d=>d[k]<=e[k]).length/pool.length,1)
 put('percentile','同向 '+pool.length+' 次事件中，温差 '+fmt(e.dt)+'℃ 位于第 '+pc('dt')+' 百分位，速度 '+fmt(e.speed)+'℃/天位于第 '+pc('speed')+' 百分位。按温差差值加两倍天数差选取另一冬季的近似事件。')
 }
 show()
}
setupSelect($('analogCity'),cities.map(c=>[c,c]),'武汉',analogs)

const effects=[
 ['健康','气温波动','身体调节','关注健康','多城市研究考察了短期气温变异与健康的关联。这里没有推算病例数。','https://pubmed.ncbi.nlm.nih.gov/37406687/'],
 ['农业','提前回暖','物候提前','霜冻暴露','提前萌芽后遭遇霜冻，作物可能受到影响。物种、时间和地点都会改变结果。','https://doi.org/10.1038/s41467-026-70187-8'],
 ['交通','冻雨积雪','路面结冰','出行延误','2024 年武汉冻雨期间，部分高铁延误，公交调整接驳。仅凭气温不足以判断结冰。','https://www.wuhan.gov.cn/sy/whyw/202402/t20240204_2356537.shtml'],
 ['能源','冷空气到来','采暖需求','负荷变化','寒潮期间采暖需求可能上升，幅度因地区和供暖设施而异。','https://www.sciencedirect.com/science/article/pii/S0360544217316559']]
function impact(i){
 const e=effects[i]
 html('impacts','<div class="controls">'+effects.map((a,j)=>'<button aria-pressed="'+(i===j)+'">'+a[0]+'</button>').join('')+'</div><div class="flow">'+e.slice(1,4).map(t=>'<strong>'+t+'</strong>').join('')+'</div><p>'+e[4]+' <a href="'+e[5]+'">阅读来源</a></p>')
 Array.from($('impacts').querySelectorAll('button')).forEach((b,j)=>b.onclick=()=>impact(j))
}
function poster(){
 const c=$('poster'),ctx=c.getContext('2d'),k=area,i=winter,r=regions[k][1],d=r[i],a=R.region[k][i],e=exposures[k][i]
 const percentile=100*provs.filter(id=>regions[id][1][i][2]<=d[2]).length/provs.length
 const text=(s,x,y,size,color=navy,face='Microsoft YaHei')=>{ctx.fillStyle=color;ctx.font=size+'px "'+face+'", sans-serif';ctx.fillText(s,x,y)}
 const fill=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 const ruleAt=y=>fill(68,y,944,2,rule)
 fill(0,0,1080,1440,paper)
 text('知冬   /   中国冬季气候图谱',68,89,32)
 text(Y[i]+' 冬季',808,89,30)
 ruleAt(125)
 text(nameOf(k),66,265,Math.min(92,580/nameOf(k).length),navy,'SimSun')
 text('冬季均温',72,360,32,gray)
 text(fmt(d[0],1)+'°C',68,484,Math.min(117,525/(fmt(d[0],1).length+2)),d[1]>0?red:blue,'Georgia')
 text('较常年 '+(d[1]>=0?'偏暖 ':'偏冷 ')+fmt(Math.abs(d[1]))+'℃',72,553,33)
 gridIds.forEach(j=>{const [x,y]=D.grid[j];fill(445+(x-73.75)*2.95,333+(53.75-y)*3.9,1.6,2.1,k==='CN'||R.owner[j]===k?blue:rule)})
 crystal(ctx,k,i,818,355,180)
 text('冬季指纹  /  六项地区分位',662,575,24,gray)
 ruleAt(608)
 text('这个冬天的每一天',68,682,40,navy,'SimSun')
 text('标准化异常  /  红暖蓝冷',677,680,26,gray)
 const max=Math.max(3,...a.z.map(Math.abs))
 a.z.forEach((v,j)=>{if(v!=null)fill(68+j*10.4,847,8,-130*v/max,v>0?red:blue)})
 ruleAt(847)
 ;['12 月','1 月','2 月'].forEach((m,j)=>text(m,68+j*322,1012,25,gray))
 ;[['格点平均急转',fmt(d[2])+' 次'],['平均转换温差',d[3]==null?'无事件':fmt(d[3],1)+'℃'],['人均潜在暴露',fmt(e[1])+' 次']].forEach(([n,v],j)=>{
 text(n,68+322*j,1108,29,gray);text(v,68+322*j,1178,50)
 })
 text('25 冬气温距平',68,1263,30)
 r.forEach((v,j)=>{fill(322+j*27.4,1224,25,48,echarts.color.lerp(Math.min(1,Math.abs(v[1])/3),[rule,v[1]>0?red:blue]));if(j===i)fill(322+j*27.4,1280,25,6,navy)})
 text('2000/01 至 2024/25　 NOAA CPC   /   WorldPop 2020 固定人口情景',68,1375,25,gray)
 put('profile',nameOf(k)+'的格点平均频次为 '+fmt(d[2])+' 次。32 个有效省级区域中，有 '+fmt(percentile,1)+'% 的区域频次不高于这一数值。')
 c.setAttribute('aria-label',$('profile').textContent)
 $('save').href='data:text/csv;charset=utf-8,'+encodeURIComponent('\uFEFF地区,冬季,均温℃,距平℃,格点平均频次,温差℃,时长天,速度℃每天,RONI,位相,潜在暴露亿人次,人均次数,危险性\n'+r.map((a,j)=>[nameOf(k),years[j],...a,...exposures[k][j]].join(',')).join('\n'))
 $('save').download='知冬_'+nameOf(k)+'.csv'
}
$('posterSave').onclick=()=>{
 const link=document.createElement('a');link.download='知冬_'+nameOf(area)+'_'+years[winter]+'.png'
 link.href=$('poster').toDataURL('image/png');link.click()
}
function refresh(){
 climate();demo();atlas();dynamics();replay();quadrant();enso();applyMap();risk();poster();portraits();communities();twins()
}
document.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open)d.querySelectorAll(".plot").forEach(el=>el.pendingPlot?.());if(d.open)chartCache.forEach((chart,id)=>{if(d.contains($(id)))chart.resize()})})


function probabilityMatrix(){
 const data=R.risk[area]
 html('probability', ['暖过程后','一般起点'].map((name,i)=>'<div class="row"><span>'+name+'</span>'+data.map((d,j)=>{
 const pct=100*d[i*2]/d[i*2+1]
 return '<strong style="background:'+echarts.color.lerp(Math.min(1,pct/65),[paper,ink('peach')])+'">'+(3+j*2)+'天 '+fmt(pct,1)+'%</strong>'
 }).join('')+'</div>').join(''))
}
function violin(g){
 const all=g.flat(),lo=Math.min(...all),hi=Math.max(...all),width=Math.max(.001,(hi-lo)/8)
 const paths=g.map((v,j)=>{
 const x=100+200*j
 const pts=Array.from({length:81},(_,i)=>{
 const y=lo-width*2+(hi-lo+width*4)*i/80
 const density=mean(v.map(d=>Math.exp(-.5*((y-d)/width)**2)))
 return [density,164-1.9*i]
 })
 const max=Math.max(...pts.map(a=>a[0]))||1
 const side=s=>pts.map(([d,y])=>[x+s*d/max*55,y].join(','))
 return '<polygon fill="'+[red,gray,blue][j]+'" opacity=".65" points="'+side(1).concat(side(-1).reverse()).join(' ')+'"/><text x="'+x+'" y="188" text-anchor="middle">'+phaseNames[j]+' '+fmt(mean(v))+'</text>'
 })
 html('violin','<svg viewBox="0 0 600 202" role="img" aria-label="三种位相的核密度与均值">'+paths.join('')+'</svg>')
}
function waves(){
 html('waves',Array.from(new Set([area,'CN-HL','CN-HB','CN-GD','CN-XJ'])).map(k=>{
 const points=R.region[k][winter].z.map((v,j)=>j*6+','+(22-v*5)).join(' ')
 return '<button data-k="'+k+'">'+nameOf(k)+'<svg viewBox="0 0 544 44" aria-hidden="true"><path d="M0 22H544" stroke="'+rule+'"/><polyline fill="none" points="'+points+'" stroke="currentColor" stroke-width="1.6"/></svg></button>'
 }).join(''))
 $('waves').querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.dataset.k,winter))
}
bindExplore();opening();introStory();analogs();impact(0);cityComparison();refresh()
