// Conceptual zonal cross-section. Its state is independent of the data explorer
// until the reader explicitly selects an example winter.
;(()=>{
const steps=[
 ['中性','信风把暖水推向西','赤道附近的信风从南美洲吹向亚洲，表层暖水在西太平洋聚集。','东部冷水补上来','西部暖水层厚，东部薄。东部深处的冷水更容易上升到海面，形成西暖东冷的格局。','雨带偏西','暖海面上方的湿空气上升、凝结成云。气流在高空向东返回，在较冷的东部下沉。'],
 ['厄尔尼诺','向西的风减弱','信风比平时弱，向西推水的力量变小。原本堆积在西边的暖水向中东部铺开。','东部海面偏暖','东部温跃层加深，冷水对表面的降温作用减弱。赤道中东太平洋比同期常年更暖。','雨带向东移','对流随暖水向中太平洋移动，东西气压差减小，又会削弱信风，使偏暖得以维持。'],
 ['拉尼娜','向西的风增强','更强的信风把更多表层暖水推向亚洲一侧。西边的暖水层变得更厚。','东部海面偏冷','东部温跃层变浅，冷水上涌的降温作用增强。赤道中东太平洋比同期常年更冷。','雨带更偏西','强对流更集中在西部，东西气压差增大，信风也容易进一步增强。']
]
const svg=`<svg viewBox="0 0 920 408" role="img" aria-label="赤道太平洋海气剖面">
<defs>
<linearGradient id="airMass" x2="0" y2="1"><stop stop-color="#dbe9ee"/><stop offset="1" stop-color="#fcfaf2"/></linearGradient>
<linearGradient id="depth" x2="0" y2="1"><stop stop-color="#9bcbdf"/><stop offset="1" stop-color="#23658c"/></linearGradient>
<linearGradient id="warmPool"><stop stop-color="#db714d"/><stop offset=".6" stop-color="#f6ba81"/><stop id="eastTemp" offset="1" stop-color="#98cbe1"/></linearGradient>
${['#244963','#fff','#1a5c87'].map((c,i)=>'<marker id="head'+i+'" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="'+c+'"/></marker>').join('')}
</defs>
<rect width="920" height="202" fill="url(#airMass)"/>
<rect y="202" width="920" height="206" fill="url(#depth)"/>
<path id="pool" fill="url(#warmPool)" stroke="#fff" stroke-width="2"/>
<path fill="#849683" d="M0 157L36 119L68 153L95 165L113 202L151 285L174 408H0ZM920 129L886 104L859 168L817 202L794 317L750 408H920Z"/>
<g fill="none" stroke-linecap="round">
<path id="walker" stroke="#244963" stroke-width="2.5" marker-end="url(#head0)" class="arrows"/>
<path id="trade" stroke="#244963" marker-end="url(#head0)" class="arrows"/>
<path id="surfaceFlow" stroke="#fff" stroke-width="3.5" marker-end="url(#head1)" class="arrows"/>
<path id="rise" stroke="#1a5c87" marker-end="url(#head2)" class="arrows"/>
</g>
<g id="rainCloud"><path d="M-68 98Q-87 68 -49 67Q-34 27 0 52Q28 23 47 70Q85 66 68 98Z" fill="#fff" stroke="#9cb7c6"/>
${Array.from({length:12},(_,i)=>'<path class="arrows" stroke="#417b9a" stroke-width="2" d="M'+(i*10-52)+' 103l-6 19"/>').join('')}
<text y="83">对流降雨</text></g>
<text x="107" y="33">西 · 亚洲</text><text x="812" y="33">东 · 南美洲</text>
<text id="windLabel" x="545" y="153"></text><text x="282" y="253">表层暖水</text>
<text x="600" y="387" style="fill:white">深层冷水</text><text x="764" y="359" style="fill:white">上涌</text>
<text id="thermoLabel" x="435" style="fill:white">温跃层</text>
</svg>`
html('cutaway',svg)
let state=0,pos=0,raf=0,timer=0,paused=false,visible=true
const controls=[...$('modes').querySelectorAll('button')].slice(0,3)
const still=()=>document.documentElement.classList.contains('still')
function draw(q){
 const x=268+q*(q>0?230:63),left=335-31*q,right=247+q*(q>0?46:27)
 const path=(id,d)=>$(id).setAttribute('d',d)
 path('pool','M113 202H817L794 '+right+' Q495 '+(right+15)+' 160 '+left+'Z')
 $('eastTemp').setAttribute('stop-color',echarts.color.lerp((q+1)/2,['#78b7d8','#dcdbb5','#f6ac73']))
 $('rainCloud').setAttribute('transform','translate('+x+' 0)')
 path('walker','M'+(x-89)+' 148 Q'+(x-125)+' 38 '+(x+45)+' 37 H655 Q755 37 755 144')
 path('trade','M734 181H'+(x-65))
 const flow=1-2*Math.max(0,q)
 path('surfaceFlow','M'+(460+225*flow)+' 220H'+(460-225*flow))
 $('surfaceFlow').style.opacity=Math.min(1,Math.abs(flow)*3)
 path('rise','M710 354 Q750 319 756 '+(right-4))
 for(const id of ['rise','trade'])$(id).setAttribute('stroke-width',4-2*q)
 for(const id of ['rise','trade','surfaceFlow','walker'])$(id).style.animationDuration=(1.15+.56*q)+'s'
 $('thermoLabel').setAttribute('y',.35*left+.65*right+30)
}
function halt(){clearInterval(timer);timer=0;put('cycle','依次演示')}
function select(i){
 state=i
 const row=steps[i],target=[0,1,-1][i],start=pos
 controls.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 put('windLabel',['信风由东向西','信风减弱','信风增强'][i])
 html('explain',[1,3,5].map((j,k)=>'<article><b>0'+(k+1)+'　'+row[j]+'</b>'+row[j+1]+'</article>').join(''))
 const y=Y.findLastIndex((_,j)=>phaseIndex(j)===[1,0,2][i])
 put('example','查看 '+Y[y]+' '+row[0]+'冬季的海温图 ↓')
 $('example').onclick=()=>{halt();choose(area,y);$('pacific').scrollIntoView()}
 cancelAnimationFrame(raf)
 if(still()||paused||!visible||start===target){pos=target;draw(pos);return}
 const begin=performance.now()
 function tween(now){
 const t=Math.min(1,Math.max(0,(now-begin)/1150))
 pos=start+(target-start)*t*t*(3-2*t);draw(pos)
 if(t<1)raf=requestAnimationFrame(tween)
 }
 raf=requestAnimationFrame(tween)
}
function pauseState(){
 const freeze=paused||still()||!visible
 $('cutaway').firstChild.classList.toggle('paused',freeze)
 $('cycle').disabled=still()
 $('freeze').disabled=still()
 put('freeze',still()?'全站动效已关':paused?'继续动画':'暂停动画')
 if(freeze){halt();cancelAnimationFrame(raf);pos=[0,1,-1][state];draw(pos)}
}
$('freeze').onclick=()=>{paused=!paused;pauseState()}
$('cycle').onclick=()=>{
 if(timer)return halt()
 paused=false;pauseState();select((state+1)%3)
 put('cycle','停止演示')
 timer=setInterval(()=>select((state+1)%3),8500)
}
controls.forEach((b,i)=>b.onclick=()=>{halt();select(i)})
document.addEventListener('motionchange',pauseState)
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
new IntersectionObserver(([e])=>{visible=e.isIntersecting;pauseState()}).observe($('mechanism'))
select(0);pauseState()
})()
