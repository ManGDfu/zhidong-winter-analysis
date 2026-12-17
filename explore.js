// Linked chapter views. The simulated week never modifies observed records.
const shortName=k=>nameOf(k).replace(/壮族自治区|维吾尔自治区|回族自治区|自治区|省|市/g,'')
const coordinates=Object.fromEntries(provs.map(k=>[k,[0,1].map(j=>mean(inArea[k].map(i=>D.grid[i][j])))]))
function longRoll(){
 const p=by('period')+1,ref=seriesOf(area,4,p)
 const distance=k=>sum(seriesOf(k,4,p).map((v,i)=>(v-ref[i])**2))
 const order=[...provs].sort((a,b)=>by('sortRoll')?distance(a)-distance(b):coordinates[b][1]-coordinates[a][1])
 const warm=order.filter(k=>seriesOf(k,4,p)[winter]>0).length
 put('rollRead',Y[winter]+' · '+$('period').selectedOptions[0].text+'，32 地中有 '+warm+' 地偏暖。'+nameOf(area)+'距平 '+fmt(ref[winter])+'℃。相似度按 25 年距平序列的欧氏距离排序。')
 html('rollYears','<span>起始年</span>'+Y.map((y,i)=>'<i>'+(i%4?'':y.slice(2,4))+'</i>').join(''))
 html('stripes',[area==='CN'?'CN':area,...order.filter(k=>k!==area)].map(k=>'<div class="stripe"><span>'+shortName(k)+'</span>'+seriesOf(k,4,p).map((v,i)=>'<i data-k="'+k+'" data-y="'+i+'" data-tip="'+nameOf(k)+' '+Y[i]+' '+fmt(v)+'℃" style="background:'+echarts.color.lerp(Math.min(1,Math.abs(v)/3),[paper,v>0?red:blue])+'" class="'+(i===winter?'picked':'')+'"></i>').join('')+'</div>').join(''))
}
$('stripes').onclick=e=>{const d=e.target.dataset;if(d.k)choose(d.k,+d.y)}
$('sortRoll').onchange=longRoll
let week=[]
function renderWeek(){
 const ev=events(week.map(t=>[t,(t-5)/3]),[3,5,7][by('labGap')])
 const x=i=>50+i*100,y=t=>160-10*t
 const svg=$('weekSvg')
 svg.innerHTML=[2,5,8].map(t=>'<path d="M0 '+y(t)+'h700" stroke="'+(t===2?blue:t===8?red:gray)+'" stroke-dasharray="5 5"/>').join('')+
 ev.map(e=>'<rect x="'+x(e.start)+'" width="'+(e.end-e.start)*100+'" height="220" fill="'+(e.dir>0?red:blue)+'" opacity=".09"/>').join('')+
 '<polyline fill="none" stroke="'+navy+'" stroke-width="3" points="'+week.map((t,i)=>x(i)+','+y(t)).join(' ')+'"/>'+
 week.map((t,i)=>'<circle cx="'+x(i)+'" cy="'+y(t)+'" r="10" fill="'+(t>=8?red:t<=2?blue:navy)+'"/>').join('')
 week.forEach((t,i)=>{const s=$('w'+i);s.value=t;s.nextElementSibling.textContent=fmt(t,1)+'℃'})
 put('weekResult','均温 '+fmt(mean(week),1)+'℃　·　急转 '+ev.length+' 次　·　'+(ev.length?ev.map(e=>'第'+(e.start+1)+'至'+(e.end+1)+'天'+(e.dir>0?'转暖':'转冷')).join('，'):'还没有跨过两条阈值线。'))
}
function lab(){
 html('editWeek','<svg id="weekSvg" viewBox="0 0 700 220"></svg>'+Array.from({length:7},(_,i)=>'<label data-day="第 '+(i+1)+' 天"><input aria-label="第 '+(i+1)+' 天模拟气温" id="w'+i+'" type="range" min="-6" max="16" step="0.1"><b></b></label>').join(''))
 $('editWeek').oninput=e=>{
 const i=+e.target.id.slice(1),target=+e.target.value
 $('workbench').style.setProperty('--glow',target>week[i]?'#be432c38':'#14588c38')
 week[i]=target
 for(let n=0;n<7;n++){
 const diff=35-sum(week),can=week.map((v,j)=>j!==i&&(diff>0?v<16:v>-6))
 if(Math.abs(diff)<1e-8)break
 const delta=diff/can.filter(Boolean).length
 week=week.map((v,j)=>can[j]?Math.min(16,Math.max(-6,v+delta)):v)
 }
 renderWeek()
 }
 $('labGap').onchange=renderWeek
 $('resetWeek').onclick=()=>{$('workbench').style.removeProperty('--glow');week=[5,6,5,4,6,4,5];renderWeek()}
 $('sampleWeek').onclick=()=>{week=[10,5,0,5,10,5,0];renderWeek()}
 $('resetWeek').click()
}
function cityFlow(){
 const city=$('city').value,a=D.cities[city][winter],ev=events(a,windowSize()),N=a.length
 $('realCity').value=city
 const phase=z=>z==null?-1:z>=1?2:z<=-1?0:1
 const names=['冷异常','常态','暖异常'],cs=[blue,'#87959d',red],counts=Array(9).fill(0)
 const bars=a.map((d,i)=>{
 const j=phase(d[1]),k=phase(a[i+1]?.[1])
 if(j>=0&&k>=0)counts[3*j+k]++
 const v=ev.find(e=>e.end===i)
 return '<g data-i="'+i+'" transform="rotate('+360*i/N+')"><rect x="-3.4" y="-144" width="6.8" height="42" fill="'+(j<0?rule:cs[j])+'" opacity="'+Math.min(1,.25+Math.abs(d[1])/3)+'"/>'+(v?'<circle cy="-93" r="4" fill="'+(v.dir>0?red:blue)+'"/>':'')+'</g>'
 })
 html('ring','<svg viewBox="-160 -160 320 320">'+bars.join('')+'<g text-anchor="middle" fill="'+navy+'"><text y="-20">'+city+' '+Y[winter]+'</text><text y="18" font-size="32">'+ev.length+' 次</text><text y="42">'+windowSize()+' 天窗口</text></g></svg><input type="range" aria-label="冬季日期" min="0" max="'+(N-1)+'" id="ringDate">')
 function inspect(i){
 $('ringDate').value=i
 const e=ev.find(e=>e.end===i)
 $('ring').querySelectorAll('[data-i]').forEach((g,n)=>g.setAttribute('stroke',n===i?navy:'none'))
 put('dayRead',city+'代表格点 · '+dateName(i)+'　'+fmt(a[i][0],1)+'℃，'+(names[phase(a[i][1])]||'缺测')+'。'+(e?'从 '+dateName(e.start)+' 到这一天，温差 '+fmt(e.dt,1)+'℃。':'这一天没有完成急转。'))
 }
 $('ring').onclick=e=>{const g=e.target.closest('[data-i]');if(g)inspect(+g.dataset.i)}
 $('ringDate').oninput=e=>inspect(+e.target.value)
 inspect(ev[0]?.end??0)
 const nodes=Array.from({length:6},(_,j)=>({name:(j<3?'当天':'次日')+names[j%3],depth:j<3?0:1,itemStyle:{color:cs[j%3]},label:{position:j<3?'right':'left'}}))
 const links=counts.flatMap((v,i)=>v?[{source:nodes[Math.floor(i/3)].name,target:nodes[3+i%3].name,value:v}]:[])
 chart('stream',[{type:'sankey',left:4,right:4,top:20,bottom:20,data:nodes.filter(n=>links.some(l=>l.source===n.name||l.target===n.name)),links,nodeGap:22,lineStyle:{color:'gradient',opacity:.4},emphasis:{focus:'adjacency'},label:{color:navy,fontSize:13,backgroundColor:paper,padding:3}}],[],{xAxis:{show:false},yAxis:{show:false},tooltip:{trigger:'item',renderMode:'richText',confine:true}})
}
$('activeYear').onclick=()=>{
 const counts=D.cities[$('city').value].map(a=>events(a,windowSize()).length)
 choose(area,counts.indexOf(Math.max(...counts)))
}
function pulse(){
 const el=$('pulseDay'),n=R.region.CN[winter].z.length
 el.max=n-1
 const i=+el.value,z=k=>R.region[k][winter].z[i]
 const w=provs.filter(k=>z(k)>0).length
 put('pulseText',Y[winter]+' · '+dateName(i)+'，'+w+' 地偏暖。'+nameOf(area)+'的区域平均标准化异常为 '+fmt(z(area))+'。')
 const rows=['HL','NM JL','XJ GS NX HE BJ LN','QH SX HA SD TJ','XZ SC SN HB AH JS SH','YN CQ HN JX ZJ','GZ GX GD FJ TW','HI']
 html('pulse',rows.map((r,j)=>'<div style="--shift:'+ [75,60,7,20,0,15,19,42][j]+'%;--free:'+(100-[75,60,7,20,0,15,19,42][j])+'">'+r.split(' ').map(s=>{
 const k='CN-'+s
 const points=R.region[k][winter].z.map((v,x)=>x+','+(17-v*4)).join(' ')
 return '<button data-id="'+k+'" aria-pressed="'+(area===k)+'" style="color:'+(z(k)>0?red:blue)+'">'+shortName(k)+'<svg viewBox="0 0 91 34"><path stroke="'+rule+'" d="M0 17H91"/><polyline fill="none" points="'+points+'" stroke="currentColor"/><path stroke="'+navy+'" d="M'+i+' 0V34"/><circle cx="'+i+'" cy="'+(17-z(k)*4)+'" r="2" fill="currentColor"/></svg></button>'
 }).join('')+'</div>').join(''))
}
$('pulseDay').oninput=pulse
$('pulse').onclick=e=>{const b=e.target.closest('button');if(b)choose(b.dataset.id,winter)}

function oceanLink(m){
 const p=phaseIndex(winter),s=regions.CN[1][winter][6]
 html('phaseButtons',phaseNames.map((n,i)=>'<button aria-pressed="'+(p===i)+'">'+n+'</button>').join(''))
 $('phaseButtons').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>choose(area,Y.findLastIndex((_,j)=>phaseIndex(j)===i)))
 html('oceanIndex','<p>'+Y[winter]+' · 赤道太平洋相对海温指数 RONI '+fmt(s,1)+'℃</p><div class="indexTrack"><i style="left:'+Math.min(99,Math.max(1,50+s*16))+'%"></i></div>')
 drawMap('linkedChina',gridIds.map(j=>gridVal(winter,j,4)),3,'℃',true)
 const vals=provs.map(k=>{const [a,,b]=groups(seriesOf(k,m)).map(mean);return {k,a,b}}).filter(d=>d.a!=null&&d.b!=null).sort((x,y)=>Math.abs(y.b-y.a)-Math.abs(x.b-x.a))
 const all=vals.flatMap(d=>[d.a,d.b]),x=v=>100*(v-Math.min(...all))/(Math.max(...all)-Math.min(...all)||1)
 html('dumbbells','<p>'+metrics[m]+'（'+units[m]+'） · 左列红点为厄尔尼诺，右列蓝点为拉尼娜。按两组均值差的绝对值排序，横轴从 '+fmt(Math.min(...all))+' 到 '+fmt(Math.max(...all))+'。</p>'+vals.map(({k,a,b})=>'<button data-id="'+k+'" aria-pressed="'+(k===area)+'">'+shortName(k)+'<b>'+fmt(a)+'</b><span><i style="left:'+Math.min(x(a),x(b))+'%;width:'+Math.abs(x(a)-x(b))+'%"></i><em style="left:'+x(a)+'%"></em><em style="left:'+x(b)+'%"></em></span><b>'+fmt(b)+'</b></button>').join(''))
}
$('dumbbells').onclick=e=>{const b=e.target.closest('button');if(b)choose(b.dataset.id,winter)}
const fixedPop=Object.fromEntries(provs.map(k=>[k,sum(inArea[k].map(j=>D.grid[j][2]))/1e8]))
function communities(){
 const mode=by('circles'),unit=mode?'万人次':'万人',value=k=>mode?exposures[k][winter][0]:fixedPop[k]
 const a=provs.map(k=>{const [x,y]=coordinates[k];return {k,x:(x-78)*10,y:(52-y)*12,r:Math.sqrt(value(k))*35}})
 for(let iter=0;iter<140;iter++)for(let i=0;i<a.length;i++)for(const b of a.slice(i+1)){
 const t=a[i],dx=b.x-t.x,dy=b.y-t.y,dist=Math.hypot(dx,dy)||1
 const push=Math.max(0,(t.r+b.r+3-dist)/2)/dist
 t.x-=dx*push;t.y-=dy*push;b.x+=dx*push;b.y+=dy*push
 }
 const bounds=j=>[Math.min(...a.map(t=>t[j]-t.r))-10,Math.max(...a.map(t=>t[j]+t.r))+10]
 const [l,r]=bounds('x'),[top,bottom]=bounds('y')
 html('carto','<svg viewBox="'+[l,top,r-l,bottom-top].join(' ')+'">'+a.map(({k,x,y,r})=>'<g data-id="'+k+'" transform="translate('+x+' '+y+')"><title>'+nameOf(k)+' '+fmt(value(k)*1e4,0)+unit+'</title><circle r="'+r+'" fill="'+(k===area?red:blue)+'" opacity="'+(k===area?1:.8)+'"/>'+(r>13?'<text fill="white" font-size="'+Math.min(15,r*.65)+'" y="4" text-anchor="middle">'+shortName(k)+'</text>':'')+'</g>').join('')+'</svg><p>'+Y[winter]+' · '+nameOf(area)+' '+fmt((area==='CN'?sum(provs.map(value)):value(area))*1e4,0)+unit+'（按图中地区汇总）</p>')
 const amount=exposures[area][winter][1],n=Math.round(amount*100)
 html('people','<svg viewBox="0 0 300 '+(Math.max(1,Math.ceil(n/10))*28)+'"><defs><g id="person"><circle cx="10" cy="4" r="3.5"/><path d="M5 9Q10 7 15 9L17 18H14L13 25H11L10 18L9 25H7L6 18H3Z"/></g></defs>'+Array.from({length:n},(_,i)=>'<use href="#person" x="'+(5+i%10*30)+'" y="'+(Math.floor(i/10)*28)+'" fill="'+[blue,red,navy][Math.floor(i/100)%3]+'"/>').join('')+'</svg>')
 put('peopleRead',nameOf(area)+' · '+Y[winter]+' 人均约 '+fmt(amount)+' 次，折算每百人约 '+n+' 人次。每满 100 人次换一种颜色。')
}
$('circles').onchange=communities
$('carto').onclick=e=>{const g=e.target.closest('[data-id]');if(g)choose(g.dataset.id,winter)}
const branches=['均温','波动','暖转冷','冷转暖','温差','速度']
const fingerprints=Y.map((_,i)=>{
 const entries=Object.fromEntries(keys.map(k=>{
 const a=valid(R.region[k][i].t),mu=mean(a),d=regions[k][1][i],v=R.region[k][i].down
 return [k,[d[0],Math.sqrt(mean(a.map(t=>(t-mu)**2))),v,Math.max(0,d[2]-v),d[3],d[5]]]
 }))
 return Object.fromEntries(keys.map(k=>[k,entries[k].map((v,j)=>{
 const b=valid(provs.map(t=>entries[t][j]))
 return [v,v==null?null:b.filter(x=>x<=v).length/b.length]
 })]))
})
function crystal(ctx,k,i,x,y,r){
 ctx.save();ctx.translate(x,y);ctx.scale(r/100,r/100)
 const d=regions[k][1][i][1],color=d>0?red:blue
 ctx.strokeStyle=rule;ctx.lineWidth=.6
 for(const radius of [38,68,98]){ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke()}
 fingerprints[i][k].forEach(([,pct],j)=>{
 ctx.save();ctx.rotate(j*Math.PI/3);ctx.strokeStyle=pct==null?gray:color
 if(pct==null)ctx.setLineDash([3,3])
 const len=32+66*pct
 const stroke=(a,b,c,d,w)=>{ctx.beginPath();ctx.lineWidth=w;ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()}
 stroke(0,0,0,-len,2.4)
 if(pct!=null)for(const side of [-1,1])for(let n=1;n<=4;n++){
 const dy=len*(.16+n*.16),w=(6-n)*len*.045
 stroke(0,-dy,w*side,-dy-w,1.7)
 if(n<3)stroke(w*side*.55,-dy-w*.55,w*side*.55,-dy-w,1)
 }
 ctx.restore()
 })
 ctx.restore()
}
function twins(){
 const b=$('twin').value
 html('twins',[area,b].map(k=>'<div><h4>'+nameOf(k)+' · '+Y[winter]+'</h4><canvas width="720" height="720"></canvas><div class="six">'+fingerprints[winter][k].map(([v],j)=>'<span>'+branches[j]+'<b>'+fmt(v)+(v==null?'':['℃','℃','次','次','℃','℃/天'][j])+'</b></span>').join('')+'</div></div>').join(''))
 $('twins').querySelectorAll('canvas').forEach((c,i)=>{
 const ctx=c.getContext('2d')
 crystal(ctx,i?b:area,winter,360,360,280)
 ctx.font='26px Microsoft YaHei';ctx.textAlign='center';ctx.fillStyle=navy
 branches.forEach((t,j)=>ctx.fillText(t,360+320*Math.sin(j*Math.PI/3),369-320*Math.cos(j*Math.PI/3)))
 })
}
function bindExplore(){
 setupSelect($('twin'),keys.map(k=>[k,nameOf(k)]),'CN-HB',twins)
 setupSelect($('realCity'),cities.map(c=>[c,c]),$('city').value,v=>{$('city').value=v;$('city').onchange()})
 lab()
}
