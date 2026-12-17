// Independent weather story. Only the original date control is shared.
;(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let motion=!reduced.matches,free=!motion||innerHeight<=650,day=-1,playing=0,frame=0,visible=false
const stage=$('stage'),rail=$('journey'),canvas=$('weatherLayer'),ctx=canvas.getContext('2d')
$('skyline').innerHTML=riverScene()
const glow=document.createElement('div');glow.id='weatherGlow';document.body.append(glow)
const days=D.wh.map((_,i)=>{
 const a=airport.slice(24*i,24*i+24),temps=a.map(d=>d[0])
 return {high:Math.max(...temps),low:Math.min(...temps),rain:a.filter(d=>d[1].includes('RA')).length,snow:a.filter(d=>d[1].includes('SN')).length,sun:findings.hour.weather_code.slice(i*24+9,i*24+17).filter(c=>c===0||c===1).length}
})
const stories=[
 ['冬天从 25℃ 开始','12 月的第一天，天河机场整点气温最高达到 25℃。从这里出发，看看半个月里发生了什么。'],
 ['升温到了顶点','5 日机场的整点最高温达到 28℃。当天下午城市报道的 29.5℃，来自另一种观测口径。'],
 ['三天，降了 24℃','从 5 日到 8 日，机场整点最高温由 28℃ 降到 4℃。8 日有 17 个整点报告了雨。'],
 ['降温之后，还有回升','10 日凌晨至夜间的整点气温介于 0℃ 和 9℃。11 日最高回到 11℃，随后再次走低。'],
 ['雨里开始夹着雪','14 日有 5 个整点报告了雪。当天的雨和雪可能出现在同一个时次。'],
 ['一整天都在报雪','15 日的 24 个整点都有雪的记录，最高只有 1℃。从高温到降雪，过去了十天。']
]
// Precipitation has independent particle banks so a snow report never
// changes the trajectory of a falling raindrop. Only opacity is interpolated.
const particles=Array.from({length:312},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6])
let t=0,last=0,rain=0,snow=0,waitChart
function paint(now){
 frame=0
 if(day<0)return
 const d=days[day],w=canvas.width,h=canvas.height
 const dt=Math.min(.06,Math.max(0,(now-last)/1000));last=now
 const blend=motion&&visible?1-Math.exp(-dt*4.4):1
 rain+=(d.rain*6-rain)*blend
 snow+=(d.snow*7-snow)*blend
 ctx.clearRect(0,0,w,h)
 t+=dt
 for(let i=0;i<particles.length;i++){
 const flake=i<168
 const alpha=Math.min(1,((flake?snow:rain)-(flake?i:i-168))/6)
 if(alpha<=0)continue
 const [u,v,z,q]=particles[i],speed=(flake?.10:.98)*(.55+z)
 const x=((u+1+t*.025+(flake?.013*Math.sin(t+q):0))%1)*w,y=((v+t*speed)%1)*h
 ctx.globalAlpha=alpha;ctx.beginPath()
 if(flake){ctx.fillStyle='rgba(255,255,255,'+(.4+.6*z)+')';ctx.arc(x,y,1+z*3,0,7);ctx.fill()}
 else{ctx.strokeStyle='rgba(44,81,108,.35)';ctx.moveTo(x,y);ctx.lineTo(x+4,y+12+9*z);ctx.stroke()}
 }
 if(visible&&motion&&!document.hidden&&rain+snow>.02)frame=requestAnimationFrame(paint)
}
function effects(){
 const d=days[day]
 glow.style.boxShadow=visible&&motion&&d?'inset 0 0 9vw '+(d.high>=18?'#dc602428':'#3777af36'):'none'
 $('panorama').classList.toggle('away',!visible)
 if(frame&&(!visible||!motion||document.hidden)){cancelAnimationFrame(frame);frame=0}
 if(!frame&&d){
 if(motion&&visible&&!document.hidden){last=performance.now()-16;frame=requestAnimationFrame(paint)}
 else paint(performance.now())
 }
}
function resize(){
 canvas.width=canvas.clientWidth*1.6;canvas.height=canvas.clientHeight*1.6;effects()
}
new ResizeObserver(resize).observe(canvas)
html('picks',days.map((d,i)=>'<button aria-label="12 月 '+(i+1)+' 日" style="--bar:'+echarts.color.lerp(d.high/28,[blue,rule,red])+'">'+(i+1)+'</button>').join(''))
function setDay(i,sync=true){
 if(day===i&&(!sync||+$('date').value===i+1))return
 day=i
 const d=days[i],s=stories[i<4?0:i<5?1:i<9?2:i<13?3:i===13?4:5]
 const warm=d.high/28
 const mix=(a,b)=>echarts.color.lerp(warm,[a,b])
 for(const [k,v] of Object.entries({air:mix('#98b3c8','#f3b887'),haze:mix('#edf4f8','#fff0cc'),water:mix('#7a9bb2','#daa577'),night:mix('#244964','#654435'),roof:d.snow?'#ffffff':'#94715d'}))$('panorama').style.setProperty('--'+k,v)
 $('solar').style.opacity=d.sun/8
 $('skyline').querySelector('.mist').style.opacity=.55-d.sun*.05
 put('sceneDay','12 月 '+(i+1)+' 日 · 整点最高')
 put('sceneHigh',d.high+'℃')
 put('sceneRange','最低 '+d.low+'℃　雨 '+d.rain+' 时次　雪 '+d.snow+' 时次')
 if($('sceneTitle').textContent!==s[0]){
 put('sceneTitle',s[0]);put('sceneCopy',s[1])
 if(motion&&visible)$('sceneCopy').parentNode.animate([{opacity:.45,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:380})
 }
 Array.from($('picks').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 clearTimeout(waitChart)
 if(sync){
 $('date').value=i+1
 waitChart=setTimeout(()=>{if(+$('date').value===day+1)weather()},125)
 }
 $('picks').style.setProperty('--at',i)
 $('solar').style.transform='translate('+((i-7)*7)+'px,'+(Math.abs(i-6)*3)+'px)'
 $('panorama').style.setProperty('--snowLine',Math.min(1,d.snow/9))

 effects()
}
function stop(){
 clearInterval(playing);playing=0;put('autoDay','播放')
}
function toggle(next){
 const old=stage.getBoundingClientRect().top,stuck=rail.getBoundingClientRect().top<old
 free=next;rail.classList.toggle('free',free)
 if(stuck&&visible)window.scrollBy({top:stage.getBoundingClientRect().top-old,behavior:'instant'})
 put('mode',free?'滚动阅读':'自由探索')
 put('sceneHint',free?'点选日期或播放，逐日对照机场报告。':'向下滚动推进日期，也可以点选日期或播放。')
}
let scrollFrame=0
function trackDay(){
 scrollFrame=0
 if(!visible||free||playing||innerHeight<=650)return
 const box=rail.getBoundingClientRect(),span=box.height-stage.offsetHeight
 const i=Math.max(0,Math.min(14,Math.round(14*(parseFloat(getComputedStyle(stage).top)-box.top)/span)))
 setDay(i)
}
function manual(i){stop();if(!free)toggle(true);setDay(i)}
window.followReport=i=>{
 if(day===i)return
 stop()
 const top=$('dailyDetail').getBoundingClientRect().top
 if(!free){
 toggle(true)
 if(!visible&&top<innerHeight)scrollBy({top:$('dailyDetail').getBoundingClientRect().top-top,behavior:'instant'})
 }
 setDay(i,false)
}
Array.from($('picks').children).forEach((b,i)=>b.onclick=()=>manual(i))
$('mode').onclick=()=>{
 stop();toggle(!free)
 if(!free&&innerHeight>650){
 const y=rail.getBoundingClientRect().top-parseFloat(getComputedStyle(stage).top)+(rail.offsetHeight-stage.offsetHeight)*day/14
 scrollBy({top:y,behavior:'instant'})
 }
}
$('autoDay').onclick=()=>{
 if(playing)return stop()
 if(!free)toggle(true)
 if(day===14)setDay(0)
 put('autoDay','暂停')
 playing=setInterval(()=>{setDay(day+1);if(day===14)stop()},2000)
}
function motionState(){
 document.documentElement.classList.toggle('still',!motion)
 put('motion',motion?'关闭动效':'开启动效')
 if(!motion){stop();stopSea();toggle(true)}
 document.dispatchEvent(new Event('motionchange'))
 effects()
}
$('motion').onclick=()=>{motion=!motion;motionState()}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible)stop();else trackDay();effects()},{threshold:0}).observe(stage)
addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(trackDay)},{passive:true})
addEventListener('resize',()=>{if(innerHeight<=650&&!free)toggle(true)})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();stopSea()}effects()})
document.querySelectorAll('.bridge').forEach((el,i)=>{
 const next=['see','why','act'][i]
 el.insertAdjacentHTML('beforeend','<a class="carry" href="#'+next+'"><span>下一章 · '+['见冬','解冬','应冬'][i]+' ↓</span></a>')
})
let seaTimer=0
function stopSea(){clearInterval(seaTimer);seaTimer=0;put('seaPlay','逐冬播放')}
$('seaPlay').onclick=()=>{
 if(seaTimer)return stopSea()
 stopPlay();put('seaPlay','暂停播放')
 seaTimer=setInterval(()=>choose(area,(winter+1)%25),1800)
}
new IntersectionObserver(([e])=>{if(!e.isIntersecting)stopSea()}).observe($('pacific'))
$('winds').onclick=()=>{
 const h=$('windFlow').hidden=!$('windFlow').hidden
 $('winds').setAttribute('aria-pressed',!h);put('winds',h?'显示信风示意':'隐藏信风示意')
}
const enter=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){if(motion)e.target.classList.add('reveal');enter.unobserve(e.target)}
}),{rootMargin:'0px 0px -5% 0px'})
document.querySelectorAll('.chapter h2,.chapter h3,.bridge,.finding,.chapter .split,#pair,#pulse,#seaPanel,#stripes,#twins').forEach(el=>enter.observe(el))
toggle(free);setDay(0);motionState()
})()

window.drawSea=function(){
 const a=oceanFields[winter],c=$('seaCanvas'),g=c.getContext('2d'),p=phaseIndex(winter)
 const dx=c.width/91,dy=c.height/37
 a.forEach((row,j)=>row.forEach((v,i)=>{
 g.fillStyle=v===-9999?'#b1bcb9':echarts.color.lerp(Math.min(1,Math.abs(v)/300),[paper,v>0?red:blue])
 g.fillRect(i*dx,j*dy,dx+1,dy+1)
 }))
 g.font='20px Microsoft YaHei';g.textAlign='center'
 g.fillStyle=navy
 for(const lon of [130,160,190,220,250,280]){
 const x=((lon-110)/2+.5)*dx
 g.fillText(lon>180?360-lon+'°W':lon+'°E',x,29)
 }
 g.strokeStyle='#17365080';g.setLineDash([6,6]);g.beginPath();g.moveTo(0,210);g.lineTo(1050,210);g.stroke();g.setLineDash([])
 g.fillText('赤道',42,201)
 g.strokeStyle=navy;g.strokeRect(30*dx,16*dy,26*dx,5*dy)
 g.fillText('Niño 3.4',43*dx,21*dy+28)
 const box=a.slice(16,21).flatMap(r=>r.slice(30,56)).filter(v=>v!==-9999)
 put('seaCaption',Y[winter]+' · '+phaseNames[p]+'，框内格点平均距平 '+fmt(mean(box)/100)+'℃。'+nameOf(area)+'同期冬季气温距平 '+fmt(regions[area][1][winter][1])+'℃。')
 put('seaMethod','NOAA ERSSTv5 · 2° 格点，冬季按月天数加权，相对 25 冬均值。灰色为陆地或缺测。框内为 Niño 3.4 区域格点的简单平均，与官方 RONI 口径不同。箭头仅示意典型信风，非观测风场。')
 html('windFlow','<span>←</span>'.repeat([3,5,7][p]))
 $('windFlow').style.setProperty('--speed',[5,3,1.6][p]+'s')
 c.setAttribute('aria-label',$('seaCaption').textContent)
 c.onpointermove=e=>{
 const b=c.getBoundingClientRect(),x=Math.min(90,Math.max(0,Math.floor(91*(e.clientX-b.left)/b.width))),y=Math.min(36,Math.max(0,Math.floor(37*(e.clientY-b.top)/b.height))),v=a[y][x],l=110+2*x
 tip(e,(l>180?360-l+'°W':l+'°E')+' '+Math.abs(36-2*y)+(y>18?'°S':'°N')+' · '+(v===-9999?'无数据':fmt(v/100)+'℃'))
 }
 c.onpointerleave=()=>bubble.hidden=true
}
drawSea()
