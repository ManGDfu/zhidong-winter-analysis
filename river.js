// Original layered riverfront illustration. The skyline is symbolic.
function riverScene(){
 let seed=42
 function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
 const houses=repeat(96,i=>{
 const x=i*14,h=12+random()*53+Math.exp(-((x-575)**2)/13000)*58,w=9+random()*21
 return '<path d="M'+x+' 331v-'+h+'h'+w+'V331Z"/>'
 })
 const tower=repeat(5,i=>{
 const w=45-4*i,y=-i*24
 return '<g transform="translate(0 '+y+')"><rect x="'+(-w*.63)+'" y="-19" width="'+w*1.26+'" height="21"/><path d="M-'+w+' -20Q-'+w*.5+' -19 0 -39Q'+w*.5+' -19 '+w+' -20L'+(w+7)+' -26Q'+w+' -13 0 -14Q-'+w+' -13 -'+(w+7)+' -26Z"/><path stroke="var(--roof)" stroke-width="2" fill="none" d="M-'+(w+7)+' -26Q-'+w+' -18 0 -39Q'+w+' -18 '+(w+7)+' -26"/>'+repeat(7,j=>'<rect x="'+((j-3)*w*.16-1)+'" y="-11" width="2.3" height="7" fill="#ffda9a"/>')+'<path stroke="var(--roof)" d="M-'+w*.78+' -2h'+w*1.56+'"/></g>'
 })
 return `<svg viewBox="0 0 1300 480" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <defs><linearGradient id="streamSky" x2="0" y2="1"><stop stop-color="var(--air)"/><stop offset=".78" stop-color="var(--haze)"/></linearGradient>
 <linearGradient id="riverInk" x2="0" y2="1"><stop stop-color="var(--haze)"/><stop offset="1" stop-color="var(--water)"/></linearGradient>
 <pattern id="trellis" width="36" height="30" patternUnits="userSpaceOnUse"><path d="M0 0L36 30M0 30L36 0M0 0V30" fill="none" stroke="currentColor" stroke-width="2.6"/></pattern>
 <filter id="riverGrain"><feTurbulence baseFrequency=".63" numOctaves="3" stitchTiles="stitch"/></filter></defs>
 <path fill="url(#streamSky)" d="M0 0H1300V480H0Z"/>
 <g id="solar" fill="#fff4ca"><circle cx="793" cy="160" r="111" opacity=".12"/><circle cx="793" cy="160" r="77" opacity=".2"/><circle cx="793" cy="160" r="52"/></g>
 <g class="mist" fill="#fff" opacity=".35">${repeat(22,i=>'<ellipse cx="'+random()*1300+'" cy="'+(66+random()*165)+'" rx="'+(30+random()*190)+'" ry="'+(1+random()*6)+'"/>')}</g>
 <path d="M0 311Q190 197 364 272T699 279T983 256T1300 210V365H0Z" fill="currentColor" opacity=".11"/>
 <g fill="currentColor" opacity=".27">${houses}<path d="M550 330L553 201L575 166L581 330M615 330V224H643V330M659 330V247H683V330"/></g>
 <path d="M0 335H1300V480H0Z" fill="url(#riverInk)"/>
 <g fill="currentColor" opacity=".24">${repeat(185,i=>'<rect x="'+random()*1300+'" y="'+(339+random()*141)+'" width="'+(6+random()*107)+'" height="'+(random()*1.9+.5)+'"/>')}</g>
 <g fill="currentColor" opacity=".82"><path d="M0 324Q168 295 410 315T878 303Q955 240 1050 259T1300 289V350H0Z"/>
 <g transform="translate(981 266)"><path d="M-57 8H57V-1H-57ZM-2 -130V-158H2V-130Z"/>${tower}</g>
 <g transform="translate(362 309)"><path d="M-10 0L-2 -152H2L10 0ZM-5 -88H5V-45H-5Z"/><ellipse cy="-91" rx="14" ry="5"/><ellipse cy="-82" rx="8" ry="4"/></g></g>
 <g transform="translate(-30 302) rotate(2)" fill="currentColor"><rect width="1400" height="30" fill="url(#trellis)"/><rect y="-5" width="1400" height="6"/><rect y="28" width="1400" height="6"/>
 <path stroke="var(--roof)" stroke-width="3" d="M0 -6H1400"/>
 ${repeat(9,j=>'<path transform="translate('+j*164+' 0)" d="M-18 34H18L11 46V82H-11V46Z"/>')}
 ${repeat(35,j=>'<path transform="translate('+j*40+' 0)" stroke="currentColor" fill="none" stroke-width="1.6" d="M0 -4v-17h5"/>')}</g>
 <g fill="currentColor"><path d="M0 396Q230 345 400 435L526 480H0ZM1030 480Q1170 394 1300 395V480Z"/>
 <g id="ferry"><path d="M0 0H100L88 9H9ZM17 -3V-11H66V-3ZM28 -13V-19H48V-13Z"/><path stroke="currentColor" d="M36 -16V-29"/></g></g>
 <rect width="1300" height="480" filter="url(#riverGrain)" opacity=".065"/></svg>`
}
