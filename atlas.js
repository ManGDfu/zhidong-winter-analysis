// Shared selection, chart grammar and grid maps. All measurements remain local.
const colors=getComputedStyle(document.documentElement)
const ink=k=>colors.getPropertyValue('--'+k).trim()
const blue=ink('cold'),red=ink('hot'),navy=ink('color-ink'),gray=ink('color-muted'),rule=ink('rule'),paper=ink('color-paper')
const keys=Object.keys(regions),provs=keys.filter(k=>k!='CN'),Y=years.map((_,i)=>labelYear(i)),nameOf=k=>regions[k][0],by=id=>$(id).selectedIndex
let area='CN',winter=24
const put=(id,s)=>$(id).textContent=s,html=(id,s)=>$(id).innerHTML=s
const valid=a=>a.filter(Number.isFinite),mean=a=>avg(valid(a)),sum=a=>a.reduce((x,y)=>x+y,0),round=v=>Number.isFinite(v)?+v.toFixed(3):null
const seriesOf=(k,m,p=1)=>regions[k][p].map((d,i)=>m==5?R.region[k][i].down:m==6?d[2]-R.region[k][i].down:d[[2,3,4,5,1,0][m===7?5:m]])
const metrics=['急转频次','平均温差','转换时长','转换速度','气温距平','暖转冷','冷转暖','冬季均温'],units=['次','℃','天','℃/天','℃','次','次','℃']
const phases=['el_nino','neutral','la_nina'],phaseNames=['厄尔尼诺','中性','拉尼娜'],phaseIndex=i=>phases.indexOf(regions.CN[1][i][7])
const groups=a=>phases.map((_,p)=>valid(a.filter((v,i)=>phaseIndex(i)===p)))
const q=a=>{
 const b=valid(a).sort((u,v)=>u-v)
 if(!b.length)return null
 return [0,.25,.5,.75,1].map(f=>{const x=(b.length-1)*f,i=Math.floor(x);return round(b[i]+(x-i)*((b[i+1]??b[i])-b[i]))})
}
function fit(a,control=false){
 const ids=a.map((_,i)=>i).filter(i=>Number.isFinite(a[i]))
 const n=ids.length
 if(n<20)return {b:null,lo:null,hi:null,n,points:[],line:[]}
 const cent=v=>v.map(x=>x-avg(v)),dot=(u,v)=>sum(u.map((x,i)=>x*v[i]))
 const t=cent(ids),detrend=v=>cent(v).map((x,i)=>x-t[i]*dot(t,v)/dot(t,t))
 const x=control?detrend(ids.map(i=>regions.CN[1][i][6])):t.map(v=>v/10)
 const y=ids.map(i=>a[i]),z=control?detrend(y):cent(y),b=dot(x,z)/dot(x,x)
 const df=n-(control?3:2),err=Math.sqrt(sum(z.map((v,i)=>(v-b*x[i])**2))/df/dot(x,x))
 const ci=err*[2.110,2.101,2.093,2.086,2.080,2.074,2.069][df-17]
 return {b,lo:b-ci,hi:b+ci,n,line:a.map((_,i)=>avg(y)+b*(i-avg(ids))/10),points:x.map((v,i)=>[round(v),round(z[i]),ids[i]])}
}
const interval=f=>f.b==null?'样本不足':fmt(f.b)+'（95% 区间 '+fmt(f.lo)+' 至 '+fmt(f.hi)+'，n = '+f.n+'）'
const chartCache=new Map()
const axis={axisLabel:{color:"#43596b",fontSize:13,hideOverlap:true},axisLine:{lineStyle:{color:rule}},splitLine:{lineStyle:{color:rule,opacity:.48}}}
const value=name=>({...axis,type:'value',name,nameTextStyle:{color:gray},nameLocation:'center',nameGap:31})
const category=data=>({...axis,type:'category',data,axisTick:{show:false},splitLine:{show:false}})
const line=(name,a,color=blue)=>({name,type:'line',data:a.map(round),showSymbol:a.length<35,symbol:'circle',symbolSize:5,color})
const bar=(name,a,color=blue)=>({...line(name,a,color),type:'bar',barMaxWidth:28})
const scatter=(name,data,color=red)=>({name,type:'scatter',symbolSize:10,data,color})
function chart(id,series,labels=Y,extra={},click=null){
 const el=$(id)
 if(!el.clientWidth){el.pendingPlot=()=>chart(id,series,labels,extra,click);return}
 el.pendingPlot=null
 const c=chartCache.get(id)||echarts.init(el,null,{renderer:'canvas',devicePixelRatio:Math.max(2,window.devicePixelRatio||1)})
 chartCache.set(id,c)
 c.setOption({animation:false,color:[blue,red,navy],textStyle:{color:navy},grid:{left:14,right:18,top:44,bottom:12,containLabel:true},
 tooltip:{trigger:'axis',confine:true,renderMode:'richText'},legend:{show:series.length>1,top:0,type:'scroll',textStyle:{color:"#263e52",fontSize:15,fontWeight:500},itemGap:20},
 xAxis:category(labels),yAxis:value(''),series,...extra},true)
 c.off('click')
 if(click)c.on('click',click)
}
addEventListener('resize',()=>chartCache.forEach(c=>c.resize()))
function dots(id,a,x,y,cb,extra={}){
 chart(id,[scatter('',a)],[],{tooltip:{trigger:'item',renderMode:'richText',confine:true,formatter:p=>p.data.name+'\n'+x+' '+fmt(p.value[0])+'\n'+y+' '+fmt(p.value[1])},xAxis:value(x),yAxis:value(y),grid:{left:62,bottom:56,top:24,right:26},...extra},cb)
}
function point(name,x,y,key,selected=false){
 return {name,value:[x,y],key,symbolSize:selected?17:10,itemStyle:{color:selected?red:blue,opacity:selected?1:.7}}
}
const gridIds=D.grid.map((_,i)=>i),inArea=Object.fromEntries(keys.map(k=>[k,gridIds.filter(i=>k==='CN'||R.owner[i]===k)]))
const gridVal=(i,j,m)=>{const a=D.maps[i][j];return a[0]==null?null:m===5?R.direction[i][j]:m===6?a[0]-R.direction[i][j]:a[m]}
const hazard=([f,t,g,s])=>f? (Math.min(f/6,1)+Math.min(t/15,1)+Math.min(s/6,1))/3:f
const historyGrid=(j,m)=>years.map((_,i)=>gridVal(i,j,m))
const cache=new Map()
function cached(key,fn){if(!cache.has(key))cache.set(key,gridIds.map(fn));return cache.get(key)}
const palettes=[ink('pale'),ink('violet'),blue,red]
function drawMap(id,values,cap,unit,diverge=false,categories=null,hot=false){
 const c=document.createElement('canvas')
 c.width=984;c.height=692
 const ctx=c.getContext('2d'),lookup=new Map()
 const x=j=>(D.grid[j][0]-73.75)*16,y=j=>(53.75-D.grid[j][1])*19.2
 const origin=j=>[Math.round(x(j)),Math.round(y(j))]
 const cells=new Set(inArea[area])
 const show=j=>{
  const k=R.owner[j],v=values[j]
  return (k?nameOf(k):'边缘格点')+'　'+D.grid[j][0]+'°E '+D.grid[j][1]+'°N　'+(v==null?'无有效值':categories?categories[v]:fmt(v)+' '+unit)
 }
 gridIds.forEach(j=>{
  const v=values[j],[a,b]=origin(j)
  lookup.set(Math.round(a/8)+','+Math.round(b/9.6),j)
  ctx.globalAlpha=area==='CN'||cells.has(j)?1:.48
  ctx.fillStyle=v==null?rule:categories?palettes[v]:echarts.color.lerp(Math.min(1,Math.abs(v)/cap),[ink('pale'),hot||(diverge&&v>0)?red:blue])
  ctx.fillRect(a,b,8,10)
 })
 ctx.globalAlpha=1
 if(area!=='CN'){
  ctx.strokeStyle=navy;ctx.lineWidth=2.3
  for(const j of cells){
   const [a,b]=origin(j),u=Math.round(a/8),v=Math.round(b/9.6)
   for(const [dx,dy,l,t,r,s] of [[-1,0,0,0,0,10],[1,0,8,0,8,10],[0,-1,0,0,8,0],[0,1,0,10,8,10]]){
    if(cells.has(lookup.get((u+dx)+','+(v+dy))))continue
    ctx.beginPath();ctx.moveTo(a+l,b+t);ctx.lineTo(a+r,b+s);ctx.stroke()
   }
  }
 }
 const host=$(id)
 host.classList.add('mapHost');host.replaceChildren(c)
 c.setAttribute('role','img');c.setAttribute('aria-label',nameOf(area)+'，'+(categories?categories.join('、'):unit)+'研究格点图')
 const find=e=>{const box=c.getBoundingClientRect();return lookup.get(Math.floor((e.clientX-box.left)*984/box.width/8)+','+Math.floor((e.clientY-box.top)*692/box.height/9.6))}
 c.onpointermove=e=>{const j=find(e);if(j!=null)tip(e,show(j));else bubble.hidden=true}
 c.onpointerleave=()=>bubble.hidden=true
 c.onclick=e=>{const j=find(e);if(R.owner[j])choose(R.owner[j],winter);if(j!=null)tip(e,show(j))}
 host.insertAdjacentHTML('beforeend','<div class="mapLegend">'+(categories?categories.map((s,i)=>'<span><i style="background:'+palettes[i]+'"></i>'+s+'</span>').join(''):(diverge?'−'+cap:'0')+'<b class="'+(diverge?'diverge':hot?'hotScale':'coolScale')+'"></b>'+cap+' '+unit)+'</div>')
}
function choose(k,i){
 area=k;winter=Number(i)
 document.querySelectorAll('[data-region]').forEach(el=>el.value=k)
 document.querySelectorAll('[data-year]').forEach(el=>el.value=winter)
 $('winter').value=winter
 if($('play').dataset.running!=='yes')stopPlay()
 refresh()
}
function setupSelect(el,items,current,onChange){
 el.replaceChildren(...items.map(([k,v])=>new Option(v,k)))
 el.value=current;el.onchange=()=>onChange(el.value)
}
document.querySelectorAll('[data-region]').forEach(el=>setupSelect(el,keys.map(k=>[k,nameOf(k)]),area,k=>choose(k,winter)))
document.querySelectorAll('[data-year]').forEach(el=>setupSelect(el,Y.map((y,i)=>[i,y]),winter,i=>choose(area,i)))
const yearClick=p=>choose(area,p.dataIndex)
const regionClick=p=>choose(p.data.key,winter)
function stopPlay(){
 for(const id of ['play','step']){
  const b=$(id);clearInterval(+b.dataset.timer);b.dataset.running='no';b.textContent=id==='play'?'播放':'回放'
 }
}
function player(id,fn){
 const b=$(id)
 b.onclick=()=>{
  const run=b.dataset.running!=='yes';stopPlay()
  if(run){b.dataset.running='yes';b.textContent='暂停';fn();b.dataset.timer=setInterval(fn,1400)}
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlay()})
// Leaving a map should freeze its date for the rest of the story.
const playbackObserver=new IntersectionObserver(entries=>{
 for(const entry of entries){
  const control=entry.target.id==='atlas'?$('play'):$('step')
  if(!entry.isIntersecting&&control.dataset.running==='yes')stopPlay()
 }
})
for(const id of ['atlas','replay'])playbackObserver.observe($(id))
