const $=id=>document.getElementById(id), wave=$('wave')
function drawCover(){
 const w=wave.clientWidth,h=wave.clientHeight
 const X=i=>w*(.07+i*.86/14),Y=v=>h*(.8-v*.0205)
 const pts=D.wh.map((v,i)=>[X(i),Y(v)])
 function line(t){
 let path='M-10 '+(pts[0][1]+t*h)
 pts.forEach(([x,y],i)=>{
 let prev=pts[i-1]||[0,y],mid=(prev[0]+x)/2
 const height=(z,u)=>z+t*h*(1+.14*Math.sin(7*u/w+3*t)+.24*Math.cos(u/w*12-5*t))
 path+=' C'+mid+' '+height(prev[1],prev[0])+' '+mid+' '+height(y,x)+' '+x+' '+height(y,x)
 })
 return path+' L'+(w+2)+' '+(pts[14][1]+t*h)
 }
 let svg='<svg role="img" aria-label="武汉逐日最高气温，12月5日25.1摄氏度，8日4.9摄氏度" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="temp"><stop stop-color="var(--coral)"/><stop offset=".32" stop-color="var(--coral)"/><stop offset=".47" stop-color="var(--cold)"/><stop offset="1" stop-color="var(--cold)"/></linearGradient></defs>'
 for(let j=0;j<110;j++)svg+='<path d="'+line(j/108)+'" stroke="url(#temp)" stroke-opacity="'+(j?.52*(1-j/116):1)+'" stroke-width="'+(j?.85:2.6)+'" fill="none"/>'
 let labels=''
 pts.forEach(([x,y],i)=>{
 const main=i===4||i===7
 svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(main?6:3.4)+'" fill="var(--color-paper)" stroke="var(--'+(i<6?'coral':'cold')+')" stroke-width="2"><title>12月'+(i+1)+'日 '+D.wh[i]+'℃</title></circle>'
 if(main)labels+='<label class="'+(i===4?'warm':'')+'" style="left:'+x+'px;top:'+y+'px"><b>'+D.wh[i]+'°C</b>12 月 '+(i+1)+' 日</label>'
 })
 wave.innerHTML=svg+'</svg>'+labels
}
new ResizeObserver(drawCover).observe(wave)
drawCover()


const years=D.years,regions=D.regions,fmt=(v,n=2)=>v==null?'暂无':v.toFixed(n),avg=a=>a.length?a.reduce((u,v)=>u+v,0)/a.length:null
const labelYear=i=>years[i].replace('-', '/').slice(0,5)+years[i].slice(-2)
function options(id,dict,val){
 for(const [k,v] of Object.entries(dict))$(id).add(new Option(v,k))
 $(id).value=val
}
function stripe(name,a,max){
 return '<div class="stripe"><span>'+name+'</span>'+a.map(([y,v])=>'<i data-tip="'+name+' '+y+'年结束的冬季 '+fmt(v)+'℃" style="background:var(--'+(v>0?'hot':'cold')+');opacity:'+Math.min(1,.12+Math.abs(v)/max)+'"></i>').join('')+'</div>'
}
function compare(){
 const city=$('city').value,series=D.cities[city]
 const stats=series.map(a=>{
 const t=a.map(d=>d[0]).filter(Number.isFinite),mu=avg(t)
 return [mu,Math.sqrt(avg(t.map(v=>(v-mu)**2)))]
 })
 let best=-1,A=0,B=1
 stats.forEach(([mu,sd],i)=>stats.slice(0,i).forEach(([m,s],j)=>{
 if(Math.abs(mu-m)<=.3&&Math.abs(s-sd)>best){best=Math.abs(s-sd);A=j;B=i}
 }))
 const all=[...series[A],...series[B]].map(d=>d[0]).filter(Number.isFinite),lo=Math.floor(Math.min(...all)),hi=Math.ceil(Math.max(...all))
 $('compare').innerHTML='<svg viewBox="0 0 900 220" role="img" aria-label="两冬逐日均温曲线">'+[hi,lo].map((v,i)=>'<text x="0" y="'+(20+180*i)+'">'+v+'℃</text><path stroke="var(--rule)" d="M52 '+(16+180*i)+'H896"/>').join('')+[A,B].map((k,j)=>'<path stroke="var(--'+(j?'hot':'cold')+')" stroke-width="2" fill="none" d="'+series[k].map(([v],i,a)=>v==null?'':(i&&a[i-1][0]!=null?'L':'M')+(52+i*9.3)+' '+(16+180*(hi-v)/(hi-lo))).join('')+'"/>').join('')+'</svg><div class="ends">12 月<span>1 月</span>2 月</div>'
 $('compareNote').textContent=city+'附近格点，'+[A,B].map((k,j)=>(j?'红线':'蓝线')+labelYear(k)+' 均温 '+fmt(stats[k][0])+'℃，日均温标准差 '+fmt(stats[k][1])+'℃').join('。')+'。'
 $('calendar').innerHTML=series.map((a,k)=>{
 let day=-9,sign=0
 return '<div class="stripe"><span>'+labelYear(k)+'</span>'+Array.from({length:91},(_,i)=>{
 const z=a[i]?.[1],next=z==null?0:z>=1?1:z<=-1?-1:0
 const flip=next*sign<0&&i-day<=windowSize()
 if(next||z==null){sign=next;day=i}
 return '<i data-tip="'+labelYear(k)+' '+(i<31?'12月'+(i+1):i<62?'1月'+(i-30):'2月'+(i-61))+'日 '+(z==null?'无数据':flip?next<0?'暖转冷':'冷转暖':'无急转')+'" style="background:var(--'+(z==null?'rule':flip?next<0?'cold':'hot':'ice')+')"></i>'
 }).join('')+'</div>'
 }).join('')
}
const bubble=document.createElement('output')
bubble.id='tip';bubble.hidden=true;document.body.append(bubble)
function tip(e,t){
 bubble.textContent=t;bubble.hidden=false
 bubble.style.left=Math.max(4,Math.min(innerWidth-bubble.offsetWidth-4,e.clientX+12))+'px'
 bubble.style.top=Math.max(4,e.clientY-55)+'px'
}
document.addEventListener('pointermove',e=>{
 if(e.target.dataset.cell||e.target.closest('.mapHost'))return
 if(e.target.dataset.tip)tip(e,e.target.dataset.tip)
 else if(wave.contains(e.target)){
 const i=Math.max(0,Math.min(14,Math.round((e.clientX/wave.clientWidth-.07)*14/.86)))
 tip(e,'12 月 '+(i+1)+' 日　'+D.wh[i]+'℃')
 }else bubble.hidden=true
})
function track(){
 bubble.hidden=true
 let active='home'
 for(const id of ['past','see','why','act','sources'])if($(id).getBoundingClientRect().top<innerHeight*.38)active=id
 document.querySelectorAll('nav a,.method').forEach(a=>a.hash==='#'+active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',track,{passive:true})
track()
function readDay(i){
 wave.setAttribute('aria-valuenow',i+1)
 const text='12 月 '+(i+1)+' 日　'+D.wh[i]+'℃'
 wave.setAttribute('aria-valuetext',text)
 const box=wave.getBoundingClientRect()
 tip({clientX:box.left+box.width*(.07+i*.86/14),clientY:box.top+box.height*(.8-D.wh[i]*.0205)},text)
}
wave.onkeydown=e=>{
 const i=Number(wave.getAttribute('aria-valuenow'))-1
 const n={ArrowLeft:i-1,ArrowDown:i-1,ArrowRight:i+1,ArrowUp:i+1,Home:0,End:14}[e.key]
 if(n!=null){e.preventDefault();readDay(Math.min(14,Math.max(0,n)))}
}
wave.onblur=()=>bubble.hidden=true
wave.onclick=e=>readDay(Math.max(0,Math.min(14,Math.round((e.clientX/wave.clientWidth-.07)*14/.86))))
document.addEventListener('keydown',e=>{if(e.key==='Escape')bubble.hidden=true})