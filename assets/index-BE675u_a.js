(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=(e,t=document)=>t.querySelector(e),t=(e,t=document)=>[...t.querySelectorAll(e)],n=matchMedia(`(prefers-reduced-motion: reduce)`).matches,r={"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`},i=e=>String(e).replace(/[&<>"']/g,e=>r[e]),a;function o(t){let n=e(`#toast`);n.textContent=t,n.showPopover?(n.matches(`:popover-open`)&&n.hidePopover(),n.showPopover()):((e(`dialog[open]`)||document.body).append(n),n.classList.add(`is-on`)),clearTimeout(a),a=setTimeout(()=>{n.hidePopover?n.matches(`:popover-open`)&&n.hidePopover():n.classList.remove(`is-on`)},2800)}async function s(e,t){try{return await navigator.clipboard.writeText(e),!0}catch{if(!t)return!1;t.focus(),t.select();try{return document.execCommand(`copy`)}catch{return!1}}}var c=e=>`sms:+15879901391?&body=${encodeURIComponent(e)}`;function l(e){e.scrollIntoView({behavior:n?`auto`:`smooth`,block:`start`})}function u(e,t){let n=0,r=0,i=e=>{let a=Math.min((e-r)/1e3,.05);r=e,t(a,e/1e3),n=requestAnimationFrame(i)};new IntersectionObserver(([e])=>{e.isIntersecting&&!n?(r=performance.now(),n=requestAnimationFrame(i)):!e.isIntersecting&&n&&(cancelAnimationFrame(n),n=0)}).observe(e)}var d=(e=new Date)=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`;function f(e){if(!e)return``;let[t,n,r]=e.split(`-`).map(Number);return new Date(t,n-1,r).toLocaleDateString(`en-CA`,{weekday:`short`,month:`short`,day:`numeric`})}function p(e){if(!e)return``;let[t,n]=e.split(`:`).map(Number);return`${t%12||12}:${String(n).padStart(2,`0`)} ${t<12?`am`:`pm`}`}var m=`attribute vec2 p; varying vec2 v;
void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`,h=`precision highp float;
varying vec2 v;
uniform sampler2D uPhoto, uBlur, uMask;
uniform vec2 uRes, uPic, uFocus;
uniform float uTime, uDpr;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x), mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x), f.y); }
float fbm(vec2 p){ return n(p)*.55 + n(p*2.1+7.)*.3 + n(p*4.3+3.)*.15; }
vec2 cover(vec2 uv){
  float a=uRes.x/uRes.y, b=uPic.x/uPic.y;
  vec2 s = a>b ? vec2(1., b/a) : vec2(a/b, 1.);
  return clamp(uv*s + (1.-s)*uFocus, 0., 1.);
}
vec3 bead(vec2 px, float size, float keep){
  vec2 g=px/size, c=floor(g), f=fract(g)-.5;
  float k=h(c);
  vec2 o=(vec2(h(c+3.1),h(c+8.7))-.5)*.5;
  float r=.05+.2*k*k;
  vec2 d=(f-o)*vec2(1.,.86);
  float m=smoothstep(r,r*.7,length(d))*step(keep,h(c+17.));
  return vec3(d/r*m, m);
}
void main(){
  vec2 px=v*uRes/uDpr;
  vec2 e=3.*uDpr/uRes;
  float m=texture2D(uMask,v).r;
  float gx=texture2D(uMask,v+vec2(e.x,0.)).r-texture2D(uMask,v-vec2(e.x,0.)).r;
  float gy=texture2D(uMask,v+vec2(0.,e.y)).r-texture2D(uMask,v-vec2(0.,e.y)).r;
  float c=smoothstep(.34,.6,m+(n(px*.22)-.5)*.16);

  vec3 sharp=texture2D(uPhoto,cover(v+vec2(gx,gy)*.022)).rgb;
  // Lift the shadows toward lamplight so every letter glows, even over dark iron.
  sharp=pow(sharp,vec3(.84))*1.08;
  float lum=dot(sharp,vec3(.3,.59,.11));
  sharp+=vec3(.26,.115,.025)*(1.-smoothstep(0.,.5,lum));
  float steam=fbm(vec2(v.x*4.,v.y*2.4-uTime*.11));
  sharp+=smoothstep(.52,.9,steam)*.2*v.y;

  vec3 soft=texture2D(uBlur,cover(v)).rgb;
  float mist=fbm(v*vec2(3.4,2.)+vec2(uTime*.018,-uTime*.03));
  vec3 frost=vec3(.94,.88,.76);
  vec3 fog=mix(soft*1.12,frost,clamp(.6+.24*v.y+.3*(mist-.5),0.,.93));
  vec3 b1=bead(px,24.,.5), b2=bead(px+90.,11.,.35);
  vec3 b=b1.z>b2.z?b1:b2;
  vec3 lens=texture2D(uBlur,cover(v-b.xy*.05)).rgb;
  fog=mix(fog, lens*.85+.18+.16*b.y, b.z*.55);
  fog+=(h(px)-.5)*.018;

  vec3 col=mix(fog,sharp,c);
  float rim=c*(1.-c)*4.;
  col+=rim*clamp(gy*1.4,-.3,.3)*.55;
  gl_FragColor=vec4(col,1.);
}`,g=Array.from({length:19},(e,t)=>{let n=(-48-t/18*264)*(Math.PI/180);return[.37+Math.cos(n)*.37,.5+Math.sin(n)*.5]}),_={w:.68,s:[[[.05,.02],[.02,.5],[.04,1]],[[.62,0],[.65,.5],[.63,.98]],[[.04,.53],[.34,.49],[.64,.48]]]},v={w:.76,s:[[[.38,0],[.22,.46],[0,1]],[[.38,0],[.56,.48],[.75,.99]],[[.14,.68],[.62,.65]]]},y={w:.64,s:[g]},b={w:.08,s:[[[.04,.01],[.05,.5],[.03,1]]]},x=.27;function S(e,t,n,r){let i=e.map(e=>e.reduce((e,t)=>e+t.w,0)+x*(e.length-1)),a=e.length+.26*(e.length-1),o=Math.min(t*.86/Math.max(...i),(n-r)*.76/a),s=r+(n-r-o*a)/2,c=[];return e.forEach((e,n)=>{let r=(t-i[n]*o)/2;e.forEach(e=>{e.s.forEach(e=>c.push(e.map(([e,t])=>[r+e*o,s+t*o]))),r+=(e.w+x)*o}),s+=o*1.26}),{strokes:c,size:o}}var C=e=>e.slice(1).reduce((t,n,r)=>t+Math.hypot(n[0]-e[r][0],n[1]-e[r][1]),0);function w(e,t,n){e.lineCap=e.lineJoin=`round`,e.strokeStyle=`#fff`;for(let r=0;r<6;r++)e.globalAlpha=r===5?1:.26,e.lineWidth=n*(1.3-r*.1),e.beginPath(),e.moveTo(...t[0]),t.slice(1).forEach(t=>e.lineTo(...t)),e.stroke();e.globalAlpha=1}function ee(e,t){let n=[e[0]];for(let r=1;r<e.length&&t>0;r++){let[i,a]=e[r-1],[o,s]=e[r],c=Math.hypot(o-i,s-a)||1,l=Math.min(1,t/c);n.push([i+(o-i)*l,a+(s-a)*l]),t-=c}return n}function T(e){let t=e;for(let e of[256,96,36,72,144,288]){let n=document.createElement(`canvas`);n.width=n.height=e;let r=n.getContext(`2d`);r.imageSmoothingQuality=`high`,r.drawImage(t,0,0,e,e),t=n}return t}var E=`./assets/images/photos-v3/`,D=`./assets/images/photos-vibrant/`,O={instagram:`https://www.instagram.com/hachitakoyaki_yeg/`,facebook:`https://www.facebook.com/talk.about.takoyaki/`,streetFood:`https://streetfoodapp.com/edmonton/hachi-takoyaki`,sms:`+15879901391`,email:`talkabouttakoyaki.ltd@gmail.com`},k=[{id:`original`,name:`Original Takoyaki`,tag:`House classic. Seafood.`,inside:`Tender diced octopus and red pickled ginger`,img:E+`takoyaki-3.jpg`,seafood:!0},{id:`chizuyaki`,name:`Chizuyaki`,tag:`Cheesy favorite. No seafood, kid friendly.`,inside:`Molten melted cheese and red pickled ginger`,img:D+`menu-chizuyaki.jpg`,seafood:!1},{id:`kaniyaki`,name:`Kaniyaki`,tag:`Sweet crab. Seafood.`,inside:`Tender Japanese crab stick and red pickled ginger`,img:D+`menu-kaniyaki.jpg`,seafood:!0},{id:`veggieyaki`,name:`Veggieyaki`,tag:`Vegetarian friendly. No seafood.`,inside:`Savory mushrooms, sweet golden corn and red pickled ginger`,img:D+`menu-veggieyaki.jpg`,seafood:!1},{id:`loaded`,name:`Loaded Takoyaki`,tag:`All-in house special. Fan favorite.`,inside:`Octopus, crab stick, melty cheese, mushroom, sweet corn and red pickled ginger`,img:E+`craft-all-fillings.jpg`,seafood:!0}],A=[{id:`classic`,name:`Classic Kewpie Mayo`,short:`Classic`,color:`#FFF4D2`},{id:`mild`,name:`Mild Mayo`,short:`Mild`,color:`#F2A472`},{id:`spicy`,name:`Spicy Mayo`,short:`Spicy`,color:`#E64B28`},{id:`garlic`,name:`Garlic Mayo`,short:`Garlic`,color:`#E9C265`},{id:`sesame`,name:`Sesame Mayo`,short:`Sesame`,color:`#B88652`}],j=[{id:`bonito`,name:`Bonito Flakes`},{id:`aonori`,name:`Aonori Seaweed`},{id:`cheese`,name:`+ Cheese Sauce on top`}],M=[4,6,8,32],N=[...A.map(e=>({id:e.id,name:e.short,color:e.color})),{id:`cheese`,name:`Cheese Sauce`,color:`#F2A324`}],P=[{id:`ube-matcha`,name:`Ube Matcha Cloud`,layers:[`#F4EFE6`,`#7E9B45`,`#8D6BB8`]},{id:`matcha-strawberry`,name:`Matcha Strawberry Cloud`,layers:[`#E8788A`,`#F7DDDD`,`#8CA653`]},{id:`strawberry-ube`,name:`Strawberry Ube Cloud`,layers:[`#E8788A`,`#F7E4E4`,`#8D6BB8`]},{id:`honeydew`,name:`Honeydew Refresher`,layers:[`#9CC86A`,`#B5D988`,`#D3EBB2`]},{id:`peach`,name:`Peach Refresher`,layers:[`#EE9B3C`,`#F5B45C`,`#FAD28E`]}],F=[{id:`chef`,name:`Chef's Classic`,set:{filling:`original`,mayo:`classic`,toppings:[`bonito`,`aonori`],size:6}},{id:`garlic`,name:`Garlic Cheese`,set:{filling:`chizuyaki`,mayo:`garlic`,toppings:[`aonori`,`cheese`],size:6}},{id:`veggie`,name:`Veggieyaki (No Bonito)`,set:{filling:`veggieyaki`,mayo:`sesame`,toppings:[`aonori`],size:6}},{id:`spicy`,name:`Spicy Loaded`,set:{filling:`loaded`,mayo:`spicy`,toppings:[`bonito`,`aonori`],size:8}},{id:`party`,name:`32-Pc Party`,set:{filling:`original`,mayo:`classic`,toppings:[`bonito`,`aonori`],size:32}}],I=[{id:`all`,name:`All`},{id:`best`,name:`Bestsellers`},{id:`noseafood`,name:`No Seafood`},{id:`halalgf`,name:`Halal & GF`},{id:`veg`,name:`Vegetarian`}],L=[{id:`original`,span:`wide`,name:`Original Takoyaki`,desc:`Tender diced octopus and red pickled ginger under dark takoyaki glaze. The house classic.`,meta:`4, 6, 8 or 32 pcs. Seafood.`,img:E+`takoyaki-slate-clean.jpg`,alt:`A tower of golden takoyaki on black slate`,diet:[`best`],filling:`original`},{id:`loaded`,span:`mid`,name:`Loaded Takoyaki`,desc:`Octopus, crab stick, melty cheese, mushroom, sweet corn and pickled ginger, all in one bite.`,meta:`4, 6, 8 or 32 pcs. Seafood.`,img:E+`inside-2.jpg`,alt:`A halved takoyaki showing the creamy filling`,tight:!0,diet:[`best`],filling:`loaded`},{id:`birria`,span:`full`,name:`Hachi Quesabirria Tacos`,desc:`Slow-braised Halal beef and crispy melted cheese, griddled golden. Dip it in the steaming consommé, squeeze the lime, repeat.`,meta:`Halal and gluten-free.`,img:D+`menu-quesabirria.jpg`,alt:`A plate of quesabirria tacos with melted cheese, onion and cilantro`,diet:[`best`,`noseafood`,`halalgf`],bag:`birria`},{id:`chizuyaki`,name:`Chizuyaki`,desc:`Molten melted cheese and pickled ginger. The one kids ask for again.`,meta:`4, 6, 8 or 32 pcs. No seafood filling.`,img:D+`menu-chizuyaki.jpg`,alt:`Chizuyaki with garlic mayo and melted cheese`,diet:[`best`,`noseafood`],filling:`chizuyaki`},{id:`kaniyaki`,name:`Kaniyaki`,desc:`Sweet, tender Japanese crab stick and pickled ginger.`,meta:`4, 6, 8 or 32 pcs. Seafood.`,img:D+`menu-kaniyaki.jpg`,alt:`Glazed crab takoyaki on a wood board`,diet:[],filling:`kaniyaki`},{id:`veggieyaki`,name:`Veggieyaki`,desc:`Savory mushrooms, sweet golden corn and pickled ginger. Ask for no bonito.`,meta:`4, 6, 8 or 32 pcs. Vegetarian friendly.`,img:D+`menu-veggieyaki.jpg`,alt:`Veggieyaki cooking with mushroom, corn and ginger`,diet:[`noseafood`,`veg`],filling:`veggieyaki`},{id:`ube-matcha`,name:`Ube Matcha Cloud`,desc:`White milk, ceremonial matcha and a purple ube foam.`,meta:`Iced, 16 oz.`,img:E+`ube-matcha-clean.jpg`,alt:`Layered ube matcha drink`,diet:[`best`,`noseafood`,`veg`],bag:`ube-matcha`},{id:`matcha-strawberry`,name:`Matcha Strawberry Cloud`,desc:`Velvety matcha foam poured over cold strawberry milk.`,meta:`Iced, 16 oz.`,img:E+`matcha-strawberry-2.jpg`,alt:`Matcha foam being poured over strawberry milk`,tight:!0,diet:[`noseafood`,`veg`],bag:`matcha-strawberry`},{id:`strawberry-ube`,name:`Strawberry Ube Cloud`,desc:`Strawberry milk with ube foam on top. Pink, purple, gone.`,meta:`Iced, 16 oz.`,img:D+`menu-strawberry-ube.jpg`,alt:`Strawberry ube cloud drink`,diet:[`noseafood`,`veg`],bag:`strawberry-ube`}],R={birria:{key:`birria`,name:`Hachi Quesabirria Tacos`,detail:`Halal and gluten-free, with consommé and lime`},"ube-matcha":{key:`ube-matcha`,name:`Ube Matcha Cloud`,detail:`Iced, 16 oz`},"matcha-strawberry":{key:`matcha-strawberry`,name:`Matcha Strawberry Cloud`,detail:`Iced, 16 oz`},"strawberry-ube":{key:`strawberry-ube`,name:`Strawberry Ube Cloud`,detail:`Iced, 16 oz`}},te=[{id:`birria`,label:`+ Quesabirria Tacos`},{id:`ube-matcha`,label:`+ Ube Matcha Cloud`},{id:`matcha-strawberry`,label:`+ Matcha Strawberry Cloud`}],z=[{id:`rolls`,name:`Hachi Rolls`,desc:`Crispy golden rolls, served steaming with creamy mayo.`,img:E+`rolls-2.jpg`,alt:`Chopsticks lifting a crispy Hachi Roll`},{id:`soba`,name:`Hachi Soba`,desc:`Hot noodles with pickled ginger, mayo and bonito.`,img:E+`soba-2.jpg`,alt:`Chopsticks lifting Hachi Soba noodles`,tight:!0},{id:`tiramisu`,name:`House Tiramisu`,desc:`Made in house, spooned out last.`},{id:`glaze`,name:`Hachi Glaze`,desc:`Glossy glazed bites over fluffy rice with sesame and mayo.`,img:E+`glaze-2.jpg`,alt:`A glossy glazed bite over steamed rice`,tight:!0},{id:`honeydew`,name:`Honeydew Refresher`,desc:`Chilled green honeydew over ice.`,img:D+`menu-honeydew.jpg`,alt:`Honeydew Refresher over ice`},{id:`peach`,name:`Peach Refresher`,desc:`Bright golden peach over ice.`,img:D+`menu-peach.jpg`,alt:`Peach Refresher over ice`}],B=[{title:`Savory House Batter`,text:`Poured fresh onto oiled cast-iron pans for a crisp, delicate golden crust.`,img:E+`craft-1-batter.jpg`,alt:`Pouring batter into a cast-iron takoyaki pan`},{title:`Fillings & Pickled Ginger`,text:`Loaded with octopus, crab, cheese or veggies, plus vibrant red pickled ginger inside every bite.`,img:E+`craft-2-ginger.jpg`,alt:`Sprinkling red pickled ginger over sizzling batter`},{title:`Hand-Turned on Cast Iron`,text:`Flipped carefully until perfectly round, piping hot and caramelized all around.`,img:E+`craft-3-flip.jpg`,alt:`Lifting golden takoyaki off the griddle`},{title:`Crowned to Order`,text:`Finished with dark takoyaki glaze, your choice of 5 house mayos, smoky dancing bonito, aonori or cheese.`,img:E+`craft-4-drizzle.jpg`,alt:`Drizzling three lines of mayo over takoyaki`}],V={stops:[],live:[{title:`Street Food App YEG`,text:`See when we're open and where we're parked.`,href:O.streetFood},{title:`@hachitakoyaki_yeg`,text:`New stops and last-minute changes go up here first.`,href:O.instagram},{title:`Bring the truck to you`,text:`Offices, weddings, festivals and backyards.`,href:`#catering`}]},ne=[{title:`Kaleido Family Arts Festival`,text:`Cooking live on 118 Ave.`,img:D+`takoyaki-griddle-steam.jpg`,alt:`Takoyaki steaming on the griddle`},{title:`32-piece office drops`,text:`Party Packs for Downtown YEG and St. Albert.`,img:E+`takoyaki-boat-clean.jpg`,alt:`A paper boat of takoyaki, half classic and half spicy mayo`},{title:`Brewery patios, late`,text:`Halal birria pop-ups after dark.`,img:E+`birria-2.jpg`,alt:`Quesabirria taco and consommé`,tight:!0}],re=[{quote:`We ordered 32-piece Party Packs for our office lunch and every single piece vanished in ten minutes.`,by:`Downtown Edmonton Team`},{quote:`The best takoyaki in town — hot, crispy on the outside, creamy inside, and packed with flavor!`,by:`Edmonton Customer, 5.0 ★`},{quote:`The Garlic Mayo Chizuyaki + Strawberry Ube Cloud combo is unreal. We hunt down their truck every weekend!`,by:`YEG Street Food Fan`}],ie=[{id:`truck`,name:`Onsite Food Truck`},{id:`packs`,name:`32-Pc Party Packs`},{id:`truck-drinks`,name:`Truck + Cloud Drinks`}],ae=[{id:`drinks`,name:`Cloud Drinks Bar`},{id:`rolls`,name:`Hachi Rolls Platter`},{id:`birria`,name:`Quesabirria Station`},{id:`veg`,name:`Veg & Cheese Trays`}];function oe(e){let t=[];try{let n=JSON.parse(localStorage.getItem(e));Array.isArray(n)&&(t=n.filter(e=>e&&e.key&&e.name&&e.qty>0))}catch{}let n=new Set,r=()=>{try{localStorage.setItem(e,JSON.stringify(t))}catch{}n.forEach(e=>e(t))};return{get items(){return t},get count(){return t.reduce((e,t)=>e+t.qty,0)},add({key:e,name:n,detail:i=``,qty:a=1}){let o=t.find(t=>t.key===e);o?o.qty+=a:t.push({key:e,name:n,detail:i,qty:a}),r()},step(e,n){let i=t.find(t=>t.key===e);i&&(i.qty+=n,i.qty<1&&(t=t.filter(e=>e!==i)),r())},remove(e){t=t.filter(t=>t.key!==e),r()},clear(){t=[],r()},subscribe(e){n.add(e),e(t)}}}var H=oe(`hachi_bag_v1`),U=oe(`hachi_quote_v1`),W={name:``,day:``,time:``,notes:``},G=!1;function se(){let e=H.items.map(e=>`${e.qty} x ${e.name}${e.detail?` (${e.detail})`:``}`),t=[f(W.day),p(W.time)].filter(Boolean).join(`, `),n=[W.name.trim()&&`Name: ${W.name.trim()}`,t&&`Pickup: ${t}`,W.notes.trim()&&`Notes: ${W.notes.trim()}`].filter(Boolean);return[`Hi Hachi! I'd like to order:`,e.join(`
`),n.join(`
`),`Could you confirm the price and pickup spot? Thank you!`].filter(Boolean).join(`

`)}var ce=()=>e(`#bag-message`).value,le=()=>{e(`#send-sms`).href=c(ce())};function ue(){G||(e(`#bag-message`).value=se()),e(`#bag-edited`).hidden=!G,le()}function de(t){e(`#bag-body`).classList.toggle(`is-empty`,!t.length),e(`#bag-list`).innerHTML=t.map(e=>`
    <li><div><b>${i(e.name)}</b><small>${i(e.detail)}</small>
      <button class="link" type="button" data-remove="${i(e.key)}" aria-label="Remove ${i(e.name)}">Remove</button></div>
      <div class="step"><button type="button" data-key="${i(e.key)}" data-by="-1" aria-label="One less ${i(e.name)}">−</button><output>${e.qty}</output><button type="button" data-key="${i(e.key)}" data-by="1" aria-label="One more ${i(e.name)}">+</button></div>
    </li>`).join(``);let n=H.count;e(`#bag-badge`).hidden=!n,e(`#bag-badge`).textContent=n,e(`#bag-open`).setAttribute(`aria-label`,n?`Order, ${n} in bag`:`Order`),e(`#pill-count`).textContent=n,e(`#bag-pill`).hidden=!n,ue()}function K(){let t=e(`#bag`);t.open||t.showModal()}async function et(){o(await s(ce(),e(`#bag-message`))?`Order copied. Paste it into your message.`:`Couldn't copy. Select the message and copy it by hand.`)}var tt=`attribute vec2 p; varying vec2 v;
void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`,nt=`precision highp float;
varying vec2 v;
uniform sampler2D uPlate, uTaco;
uniform vec4 uDrops[8]; // x, y, age, strength
uniform vec2 uMove;
uniform float uTime, uSoak, uHeat;
const vec2 BOWL = vec2(542., 714.);
const vec2 RIM = vec2(320., 124.);
const float SURFACE = 738.;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x), mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x), f.y); }
float fbm(vec2 p){ return n(p)*.55 + n(p*2.1+7.)*.3 + n(p*4.3+3.)*.15; }
float wave(vec2 q){
  float w = (n(q*vec2(.016,.04)+vec2(uTime*.35,-uTime*.2))-.5)*.5;
  for (int i=0;i<8;i++){
    vec4 d = uDrops[i];
    float r = length((q-d.xy)*vec2(1.,2.58));
    float front = d.z*170.;
    w += d.w*sin((r-front)*.105)*exp(-abs(r-front)/52.)*exp(-d.z*1.25);
  }
  return w;
}
void main(){
  vec2 q = v*1080.;
  float e = length((q-BOWL)/RIM);
  float soup = 1.-smoothstep(.9,.985,e);

  vec2 off = vec2(0.);
  float w = 0.;
  if (soup>0.) {
    w = wave(q);
    off = vec2(wave(q+vec2(3.,0.))-w, wave(q+vec2(0.,2.))-w)*soup;
  }
  vec3 col = texture2D(uPlate,(q+off*vec2(26.,15.))/1080.).rgb;
  // Harmonize cool dark-blue plate background into warm cast-iron charcoal (#1E1718)
  float coolBg = clamp((col.b - max(col.r, col.g * 0.94)) * 7.5, 0., 1.) * (1. - soup);
  float bgLum = dot(col, vec3(.3, .59, .11));
  vec3 ironTone = vec3(30./255., 23./255., 24./255.) * mix(.92, 1.35, clamp(bgLum * 4.5, 0., 1.));
  col = mix(col, ironTone, coolBg);
  col *= 1.+clamp(off.y*1.1-off.x*.5,-.3,.5);
  col += vec3(1.,.62,.3)*pow(clamp(off.y*1.5-off.x*.9,0.,1.),2.)*.75;

  // Shade under the taco as it comes down to the broth.
  float down = uMove.y/125.;
  float near = length((q-vec2(600.,728.))/vec2(150.,46.));
  col *= 1.-soup*.55*clamp(down,0.,1.)*(1.-smoothstep(.2,1.,near));

  vec2 tq = q-uMove;
  vec4 t = vec4(0.);
  if (tq.x>0. && tq.y>0. && tq.x<1080.) t = texture2D(uTaco,tq/1080.);
  float edge = SURFACE+w*3.;
  float dry = 1.-smoothstep(edge-3.,edge+2.,q.y);
  // Soaked up to the dip line, uneven the way a tortilla takes it up.
  float line = 592.+(n(tq*.045)-.5)*34.;
  float wet = uSoak*smoothstep(line-10.,line+16.,tq.y);
  t.rgb *= mix(vec3(1.),vec3(1.02,.66,.46),wet);
  t.rgb += t.a*wet*vec3(1.,.55,.25)*smoothstep(.66,.86,n(tq*vec2(.09,.05)))*.22;
  float lip = smoothstep(edge-9.,edge-2.,q.y);
  t.rgb = mix(t.rgb, t.a*vec3(.62,.22,.06), lip*.6*clamp(down,0.,1.));
  t *= dry;
  col = col*(1.-t.a)+t.rgb;

  // Steam leaves the bowl, drifts and thins out.
  float up = clamp((720.-q.y)/600.,0.,1.);
  float sway = (n(vec2(q.y*.006+uTime*.22,3.))-.5)*150.*up;
  float body = 1.-smoothstep(.15,1.,abs(q.x-560.-sway)/(270.+up*90.));
  float st = fbm(vec2((q.x-sway)*.0085, q.y*.0052+uTime*.3));
  st = smoothstep(.44,.86,st)*body*smoothstep(0.,.14,up)*(1.-smoothstep(.45,1.,up));
  col += vec3(.95,.86,.78)*st*(.24+.2*uHeat);
  gl_FragColor = vec4(col,1.);
}`,rt=[545,738],it=[-14,125],q=.78;async function at(t){let r=e(`#birria-canvas`),i=[e(`#birria-plate`),e(`#birria-taco`)],a=e(`#dip`),o=()=>{r.remove(),a.remove()},s=r.getContext(`webgl`,{antialias:!1,alpha:!1});if(!s)return o();i.forEach(e=>{e.loading=`eager`});try{await Promise.all(i.map(e=>e.decode()))}catch{return o()}let c=s.createProgram();for(let[e,t]of[[s.VERTEX_SHADER,tt],[s.FRAGMENT_SHADER,nt]]){let n=s.createShader(e);s.shaderSource(n,t),s.compileShader(n),s.attachShader(c,n)}if(s.linkProgram(c),!s.getProgramParameter(c,s.LINK_STATUS))return console.warn(`Birria shader unavailable, showing the photo instead.`),o();s.useProgram(c),s.bindBuffer(s.ARRAY_BUFFER,s.createBuffer()),s.bufferData(s.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),s.STATIC_DRAW);let l=s.getAttribLocation(c,`p`);s.enableVertexAttribArray(l),s.vertexAttribPointer(l,2,s.FLOAT,!1,0,0);let d=Object.fromEntries([`uPlate`,`uTaco`,`uDrops`,`uMove`,`uTime`,`uSoak`,`uHeat`].map(e=>[e,s.getUniformLocation(c,e)]));s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),i.forEach((e,t)=>{s.activeTexture(s.TEXTURE0+t),s.bindTexture(s.TEXTURE_2D,s.createTexture());for(let e of[s.TEXTURE_WRAP_S,s.TEXTURE_WRAP_T])s.texParameteri(s.TEXTURE_2D,e,s.CLAMP_TO_EDGE);s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texImage2D(s.TEXTURE_2D,0,s.RGBA,s.RGBA,s.UNSIGNED_BYTE,e)}),s.uniform1i(d.uPlate,0),s.uniform1i(d.uTaco,1);let f=()=>{let e=Math.min(1300,Math.round(r.clientWidth*Math.min(devicePixelRatio||1,2)));e&&e!==r.width&&(r.width=r.height=e,s.viewport(0,0,e,e))};new ResizeObserver(f).observe(r),f();let p=new Float32Array(32).fill(0);for(let e=0;e<8;e++)p[e*4+2]=99;let m=0,h=(e,t,n)=>{p.set([e,t,0,n],m*4),m=(m+1)%8},g=0,_=0,v=0,y=0,b=!1,x=0,S=0,C=0,w=e=>{x=Math.max(x,S+e)},ee=e=>{let t=r.getBoundingClientRect();return[(e.clientX-t.left)/t.width*1080,(e.clientY-t.top)/t.height*1080]},T=null;t.addEventListener(`pointermove`,e=>{let[t,n]=ee(e);Math.hypot((t-542)/310,(n-714)/118)>1?T=null:T&&Math.hypot(t-T[0],n-T[1])<34||(T=[t,n],h(t,n,.55))}),t.addEventListener(`pointerdown`,e=>{e.button||e.target.closest(`button`)||(b=!0,w(.75))});for(let e of[`pointerup`,`pointercancel`])addEventListener(e,()=>{b=!1});if(a.addEventListener(`click`,()=>{w(1.1),a.textContent=`Dip it again`}),n)a.remove();else{let e=new IntersectionObserver(([t])=>{t.isIntersecting&&(e.disconnect(),setTimeout(()=>w(1),500))},{threshold:.6});e.observe(t)}let E=(e,t)=>{S+=e;let r=g;_+=(((!n&&(b||S<x)?1:0)-g)*62-_*11.5)*e,g+=_*e,r<q&&g>=q&&h(570,728,2.1),r>=q&&g<q&&(h(555,734,1.5),C=1.6),v=g>q?Math.min(1,v+e*3):Math.max(0,v-e/14),y+=(+(g>.5)-y)*e*1.4,(C+=e*(v>.6?1.8:1))>2.4&&g<.5&&!n&&(C=0,h(rt[0],rt[1],.8));for(let t=0;t<8;t++)p[t*4+2]+=e;let i=n?0:Math.sin(t*1.1)*2.5*(1-Math.min(1,Math.max(0,g)));s.uniform4fv(d.uDrops,p),s.uniform2f(d.uMove,it[0]*g,it[1]*g+i),s.uniform1f(d.uTime,n?4:t%1e3),s.uniform1f(d.uSoak,v),s.uniform1f(d.uHeat,y),s.drawArrays(s.TRIANGLES,0,3)};E(0,4),r.classList.add(`is-on`),u(t,E)}var ot=`modulepreload`,st=function(e,t){return new URL(e,t).href},ct={},lt={},ut=function(e){return e.pathname.endsWith(`.css`)},dt=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},en=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=st(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=ut(i);return dt(ct,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?lt[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:ot,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete lt[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(lt[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},J={filling:`original`,mayo:`classic`,toppings:[`bonito`,`aonori`],size:6,qty:1,dips:{},drink:`none`,note:``},tn=null,Y=!1,X=(e,t)=>e.find(e=>e.id===t);function nn(){let e=X(k,J.filling),t=J.toppings.map(e=>X(j,e).name.replace(`+ `,``)),n=N.filter(e=>J.dips[e.id]).map(e=>`${J.dips[e.id]} ${e.name}`),r=[X(A,J.mayo).name,t.length?t.join(`, `):`No extra toppings`,n.length&&`Dipping cups: ${n.join(`, `)}`,J.drink!==`none`&&`Drink: ${X(P,J.drink).name}`,J.note.trim()&&`Note: ${J.note.trim()}`].filter(Boolean).join(`. `);return{name:`${e.name}, ${J.size} pcs`,detail:r,key:`box:${e.id}:${J.size}:${r}`,qty:J.qty}}var Z=(e,t,n,r,i)=>`
  <label class="${i}" id="${n}-label"><input type="radio" name="${e}" value="${t}">${r}</label>`;function rn(){return`
  <fieldset><legend>Start from a favorite</legend>
    <div class="chips">${F.map(e=>`<button class="chip" type="button" id="preset-${e.id}" data-preset="${e.id}" aria-pressed="false">${e.name}</button>`).join(``)}</div>
  </fieldset>
  <fieldset><legend>Filling</legend>
    <div class="fills">${k.map(e=>Z(`filling`,e.id,`fill-${e.id}`,`<img src="${e.img}" alt="" width="64" height="64" loading="lazy"><span><b>${e.name}</b><small>${e.tag}</small></span>`,`fill`)).join(``)}</div>
  </fieldset>
  <fieldset><legend>Mayo</legend>
    <div class="mayos">${A.map(e=>Z(`mayo`,e.id,`mayo-${e.id}`,`<i style="--c:${e.color}"></i><span>${e.short}</span>`,`mayo`)).join(``)}</div>
    <p class="hint">Over our dark, sweet-savory Osaka glaze.</p>
  </fieldset>
  <fieldset><legend>On top</legend>
    <div class="chips">${j.map(e=>`<label class="chip" id="top-${e.id}-label"><input type="checkbox" name="topping" value="${e.id}">${e.name}</label>`).join(``)}</div>
    <p class="hint" id="top-note" aria-live="polite"></p>
  </fieldset>
  <fieldset><legend>Box size</legend>
    <div class="sizes">${M.map(e=>Z(`size`,e,`size-${e}`,`<b>${e}</b><span>${e===32?`Party Pack`:`pcs`}</span>`,`size`)).join(``)}</div>
  </fieldset>
  <fieldset><legend>Extra dipping cups</legend>
    <div class="dips">${N.map(e=>`
      <div class="dip"><i style="--c:${e.color}"></i><span>${e.name}</span>
        <div class="step"><button type="button" data-dip="${e.id}" data-by="-1" aria-label="One less ${e.name} cup">−</button><output id="dip-${e.id}">0</output><button type="button" data-dip="${e.id}" data-by="1" aria-label="One more ${e.name} cup">+</button></div>
      </div>`).join(``)}</div>
  </fieldset>
  <fieldset><legend>Add a drink</legend>
    <div class="chips">
      ${Z(`drink`,`none`,`drink-none`,`No Drink`,`chip`)}
      ${P.map(e=>Z(`drink`,e.id,`drink-${e.id}`,e.name,`chip`)).join(``)}
    </div>
  </fieldset>
  <label class="field"><span>Half &amp; half, or a note for the kitchen</span>
    <input type="text" id="box-note" maxlength="140" placeholder="Half Original, half Chizuyaki"></label>
  <div class="deck">
    <div class="deck-sum"><p id="box-summary" aria-live="polite"></p>
      <div class="step"><button type="button" data-qty="-1" aria-label="One less box">−</button><output id="box-qty">1</output><button type="button" data-qty="1" aria-label="One more box">+</button></div>
    </div>
    <div class="deck-act">
      <button class="btn btn-main" type="submit" id="add-box">Add to order bag</button>
      <button class="btn btn-line" type="button" id="add-box-quote">Add to catering quote</button>
    </div>
  </div>`}function an({set:e}){return e.filling===J.filling&&e.mayo===J.mayo&&e.size===J.size&&e.toppings.length===J.toppings.length&&e.toppings.every(e=>J.toppings.includes(e))}function Q(){let n=e(`#panel`),r=(e,r)=>{t(`input[name="${e}"]`,n).forEach(e=>{e.checked=e.value===String(r)})};r(`filling`,J.filling),r(`mayo`,J.mayo),r(`size`,J.size),r(`drink`,J.drink),t(`input[name="topping"]`,n).forEach(e=>{e.checked=J.toppings.includes(e.value)}),N.forEach(t=>{e(`#dip-${t.id}`).textContent=J.dips[t.id]||0}),e(`#box-qty`).textContent=J.qty,F.forEach(t=>e(`#preset-${t.id}`).setAttribute(`aria-pressed`,an(t)));let i=X(k,J.filling),a=J.toppings.includes(`bonito`);e(`#top-note`).textContent=J.filling===`veggieyaki`?`${a?`Bonito is fish, so take it off for vegetarian. `:``}Strictly vegetarian? Confirm the dashi batter and glaze with the kitchen.`:!i.seafood&&a?`Bonito is fish. Take it off if you want no seafood.`:``,e(`#stage-hint`)?.toggleAttribute(`hidden`,Y),e(`#inside-note`).textContent=Y?`Inside: ${i.inside.charAt(0).toLowerCase()}${i.inside.slice(1)}.`:``;let o=nn();e(`#box-summary`).innerHTML=`<b></b><span></span>`,e(`#box-summary b`).textContent=o.name,e(`#box-summary span`).textContent=o.detail,e(`#stage-canvas`).setAttribute(`aria-label`,`3D preview: ${o.name}. ${o.detail}`),tn?.set(J)}var on=e=>`
  <article class="dish ${e.span?`dish-${e.span}`:``}" id="dish-${e.id}">
    <div class="ph"><img class="${e.tight?`tight`:``}" src="${e.img}" alt="${e.alt}" loading="lazy" width="1080" height="1080"></div>
    <div class="dish-text">
      <h3>${e.name}</h3>
      <p>${e.desc}</p>
      <p class="meta">${e.meta}</p>
      ${e.filling?`<button class="btn btn-dark btn-sm" type="button" data-customize="${e.filling}" aria-label="Customize ${e.name} in Builder">Customize in Builder</button>`:`<button class="btn btn-dark btn-sm" type="button" data-bag="${e.bag}" aria-label="Add ${e.name} to bag">Add to bag</button>`}
    </div>
  </article>`;function sn(){let e=``,t=7,n=()=>(t=t*16807%0x7fffffff)/0x7fffffff;for(let t=0;t<230;t++){let t=6+n()**1.7*92;e+=`<circle cx="${(n()*400).toFixed(1)}" cy="${t.toFixed(1)}" r="${(.8+n()*2.4).toFixed(1)}"/>`}let r=``;for(let e=0;e<60;e++){let t=e%2?268:462;r+=`<ellipse cx="${(n()*400).toFixed(1)}" cy="${(t+n()*62).toFixed(1)}" rx="${(2+n()*7).toFixed(1)}" ry="${(1+n()*3).toFixed(1)}"/>`}return`<svg viewBox="0 0 400 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="400" height="620" fill="#F3E7D0"/>
    <path d="M0 0H400V74C350 92 318 66 262 82S150 96 96 78 30 84 0 72Z" fill="#4A2413"/>
    <g fill="#4A2413">${e}</g>
    <path d="M0 262C70 250 120 268 190 258S330 250 400 264V336C330 346 270 330 200 340S70 346 0 334Z" fill="#8B4F26"/>
    <path d="M0 316C80 326 150 312 220 322S340 326 400 316V336C330 346 270 330 200 340S70 346 0 334Z" fill="#5C2E14"/>
    <path d="M0 456C80 446 140 462 220 452S350 448 400 458V530C330 540 260 524 190 534S60 538 0 528Z" fill="#8B4F26"/>
    <path d="M0 510C80 520 150 506 220 516S340 520 400 510V530C330 540 260 524 190 534S60 538 0 528Z" fill="#5C2E14"/>
    <g fill="#5C2E14" opacity=".4">${r}</g>
  </svg>`}var cn=e=>e.id===`tiramisu`?`<article class="vcard vcard-tira" id="vault-tiramisu" data-todo="photo: house-tiramisu">
      ${sn()}
      <h3 aria-label="House Tiramisu"><span>House</span><span>Tira</span><span>misu</span></h3>
      <div class="vcard-text"><p>${e.desc}</p><button class="btn btn-dark btn-sm" type="button" data-vault="${e.id}" aria-label="Add House Tiramisu to quote">Add to quote</button></div>
    </article>`:`<article class="vcard" id="vault-${e.id}">
      <div class="ph"><img class="${e.tight?`tight`:``}" src="${e.img}" alt="${e.alt}" loading="lazy" width="1080" height="1080"></div>
      <div class="vcard-text"><h3>${e.name}</h3><p>${e.desc}</p>
      <button class="btn btn-dark btn-sm" type="button" data-vault="${e.id}" aria-label="Add ${e.name} to quote">Add to quote</button></div>
    </article>`;function ln(n){let r=0;L.forEach(t=>{let i=n===`all`||t.diet.includes(n);e(`#dish-${t.id}`).hidden=!i,i&&r++}),e(`#dishes`).classList.toggle(`is-filtered`,n!==`all`),t(`#filters button`).forEach(e=>e.setAttribute(`aria-pressed`,e.dataset.filter===n)),e(`#dish-count`).textContent=n===`all`?`All ${r} dishes`:`${r} of ${L.length} dishes`,e(`#diet-note`).textContent={halalgf:`Our Halal and gluten-free dish is the quesabirria. Takoyaki batter contains wheat.`,veg:`Order Veggieyaki with no bonito. The batter and glaze may contain dashi, so confirm with the kitchen if you are strictly vegetarian.`,noseafood:`These have no seafood filling. Skip the bonito, and ask us about dashi and shared pans if you have an allergy.`}[n]||`Allergies or a strict diet? Tell us when you order. Takoyaki is cooked on shared cast-iron pans.`}function un(){let t=e(`#snow`),r=e(`#truck`),i=t.getContext(`2d`),a=0,o=0,s=[];new ResizeObserver(()=>{a=t.width=r.clientWidth,o=t.height=r.clientHeight,s=Array.from({length:Math.min(260,Math.round(a*o/9e3))},()=>({x:Math.random()*a,y:Math.random()*o,r:.6+Math.random()**3*3,p:Math.random()*7})),n&&c(0,0)}).observe(r);function c(e,t){i.clearRect(0,0,a,o),i.fillStyle=`#FFF4D2`;for(let n of s)n.y+=e*(14+n.r*16),n.x+=e*(Math.sin(t*.5+n.p)*9-6),n.y>o&&(n.y=-4),n.x<-4&&(n.x=a+4),i.globalAlpha=.18+n.r*.12,i.beginPath(),i.arc(n.x,n.y,n.r,0,7),i.fill()}n||u(r,c)}var $={guests:60,service:`truck`,addons:[]},dn=250,er=()=>$.guests>=dn?`${dn}+`:String($.guests),tr=e=>e.toLocaleString(`en-CA`);function nr(){let e=$.guests*5,t=Math.ceil(e/32),n=[];return $.service===`packs`?n.push(`${t} Party Packs of 32 (${tr(t*32)} pieces)`):n.push(`Onsite truck, about ${tr(e)} pieces cooked fresh`),$.service===`truck-drinks`&&n.push(`About ${$.guests} Cloud Drinks, one per guest`),$.addons.forEach(e=>{(e!==`drinks`||$.service!==`truck-drinks`)&&n.push(ae.find(t=>t.id===e).name)}),{pieces:e,packs:t,lines:n}}function rr({pieces:t,packs:n}){let r=e(`#tray-canvas`),i=r.clientWidth,a=r.clientHeight;if(!i||!a)return;let o=Math.min(devicePixelRatio||1,2);r.width=i*o,r.height=a*o;let s=r.getContext(`2d`);s.scale(o,o);let c={tw:0,cols:1};for(let e=1;e<=12;e++){let t=Math.ceil(n/e),r=Math.min((i-(e-1)*8)/e,(a-(t-1)*8)/t*1.9,250);r>c.tw&&(c={tw:r,cols:e})}let{tw:l,cols:u}=c,d=l/1.9,f=0;for(let e=0;e<n;e++){let n=e%u*(l+8),r=Math.floor(e/u)*(d+8);s.fillStyle=`#D9B27A`,s.beginPath(),s.roundRect(n,r,l,d,l*.05),s.fill();let i=l*.94/8;for(let e=0;e<32;e++){let a=n+l*.03+i*(e%8+.5),o=r+d/2+i*(Math.floor(e/8)-1.5);s.globalAlpha=f++<t?1:.28,s.fillStyle=`#A9591C`,s.beginPath(),s.arc(a,o,i*.45,0,7),s.fill(),s.fillStyle=`#3A160A`,s.beginPath(),s.arc(a,o-i*.05,i*.32,0,7),s.fill(),i>7&&(s.strokeStyle=`#FFF0CB`,s.lineWidth=i*.09,s.beginPath(),s.moveTo(a-i*.24,o+i*.06),s.lineTo(a-i*.08,o-i*.2),s.lineTo(a+i*.05,o+i*.1),s.lineTo(a+i*.2,o-i*.16),s.stroke())}s.globalAlpha=1}}function ir(){let t=nr(),n=t.packs*32-t.pieces;e(`#guest-out`).textContent=er(),e(`#guests`).setAttribute(`aria-valuetext`,`${er()} guests`),e(`#guests`).style.setProperty(`--p`,`${($.guests-15)/235*100}%`),e(`#piece-out`).textContent=`${tr(t.pieces)} pieces, or ${t.packs} trays of 32${n?` with ${n} to spare`:``}`,e(`#plan-lines`).innerHTML=t.lines.map(e=>`<li>${e}</li>`).join(``)+($.guests>=150?`<li>Big crowd. Tell us your serving window so we can plan the line.</li>`:``),rr(t)}function ar(e){let t=Object.fromEntries(new FormData(e)),n=(e,t)=>t&&t.trim()&&`${e}: ${t.trim()}`;return[`Hi Hachi! I'd like a catering quote.`,n(`Name`,t.name),n(`Contact`,t.contact),n(`Date`,f(t.date)&&`${f(t.date)} (${t.date})`),n(`Location`,t.place),n(`Guests`,t.guests),n(`Setup`,t.setup),U.items.length&&`Menu items:
${U.items.map(e=>`- ${e.qty} x ${e.name}${e.detail?` (${e.detail})`:``}`).join(`
`)}`,n(`Notes`,t.notes),`Could you confirm availability and price? Thank you!`].filter(Boolean).join(`
`)}function or(t,n){e(`#quote-ready`).hidden=!1,e(`#ready-title`).textContent=t,e(`#ready-text`).value=n,sr(),e(`#quote-ready`).scrollIntoView({block:`nearest`}),e(`#ready-title`).focus({preventScroll:!0})}function sr(){let t=e(`#ready-text`).value;e(`#ready-email`).href=`mailto:${O.email}?subject=Catering%20quote%20request&body=${encodeURIComponent(t)}`,e(`#ready-sms`).href=c(t)}async function cr(e){e.preventDefault();let t=e.currentTarget;if(t.reportValidity())return or(`Your request is ready. Pick how to send it.`,ar(t))}(function(){let t=R.birria;e(`#birria-bag`).addEventListener(`click`,()=>{H.add(t),K(),o(`${t.name} added to your bag`)});let n=e(`#birria-quote`);n.addEventListener(`click`,()=>{U.add(t),o(`${t.name} added to your catering quote`)}),U.subscribe(e=>{let r=e.find(e=>e.key===t.key)?.qty;n.textContent=r?`On your quote (${r})`:`Add to catering quote`});let r=e(`#birria-scene`),i=new IntersectionObserver(([e])=>{e.isIntersecting&&(i.disconnect(),at(r))},{rootMargin:`700px`});i.observe(r)})(),function(){let r=e(`#panel`);r.innerHTML=rn(),r.addEventListener(`change`,e=>{let{name:n,value:i}=e.target;if(n===`topping`)J.toppings=t(`input[name="topping"]:checked`,r).map(e=>e.value);else if(n===`size`)J.size=Number(i);else if([`filling`,`mayo`,`drink`].includes(n))J[n]=i;else return;Q()}),e(`#box-note`).addEventListener(`input`,e=>{J.note=e.target.value,Q()}),r.addEventListener(`click`,e=>{let t=e.target.closest(`button`);if(t){if(t.dataset.preset)Object.assign(J,structuredClone(X(F,t.dataset.preset).set));else if(t.dataset.dip)J.dips[t.dataset.dip]=Math.min(12,Math.max(0,(J.dips[t.dataset.dip]||0)+Number(t.dataset.by)));else if(t.dataset.qty)J.qty=Math.min(20,Math.max(1,J.qty+Number(t.dataset.qty)));else return;Q()}}),r.addEventListener(`submit`,e=>{e.preventDefault(),H.add(nn()),K(),o(J.qty>1?`${J.qty} boxes added to your bag`:`Box added to your bag`)}),e(`#add-box-quote`).addEventListener(`click`,()=>{U.add(nn()),o(`Box added to your catering quote`)}),e(`#cutaway`).addEventListener(`click`,e=>{Y=!Y,e.currentTarget.setAttribute(`aria-pressed`,Y),e.currentTarget.textContent=Y?`Close it up`:`Look inside`,tn?.setCut(Y),Q()}),Q();let i=new IntersectionObserver(async([t])=>{if(t.isIntersecting){i.disconnect();try{let{createStage:t}=await en(async()=>{let{createStage:e}=await import(`./stage-Bp6KbJUg.js`);return{createStage:e}},[],import.meta.url);(tn=t(e(`#stage-canvas`),{reduced:n,state:J,onInteract:()=>e(`#stage-hint`).classList.add(`is-gone`)})).setCut(Y)}catch(t){console.warn(`3D preview unavailable, showing a photo instead.`,t);let n=new Image;n.src=`./assets/images/photos-v3/takoyaki-boat-clean.jpg`,n.alt=`A paper boat of takoyaki, half classic mayo and half spicy mayo`,n.className=`stage-fallback`,e(`#stage-canvas`).replaceWith(n),e(`#cutaway`).hidden=!0,e(`#stage-hint`).remove();let r=document.createElement(`span`);r.id=`stage-canvas`,r.hidden=!0,e(`#stage`).append(r)}}},{rootMargin:`900px`});i.observe(e(`#stage`))}(),e(`#filters`).innerHTML=I.map(e=>`<button class="chip" type="button" id="filter-${e.id}" data-filter="${e.id}">${e.name}</button>`).join(``),e(`#dishes`).innerHTML=L.map(on).join(``),e(`#vault-grid`).innerHTML=z.map(cn).join(``),ln(`all`),e(`#filters`).addEventListener(`click`,e=>{let t=e.target.closest(`button`);t&&ln(t.dataset.filter)}),e(`#dishes`).addEventListener(`click`,t=>{let n=t.target.closest(`button`);if(!n)return;if(n.dataset.customize)return function(t){J.filling=t,Q(),l(e(`#builder`))}(n.dataset.customize);let r=R[n.dataset.bag];H.add(r),K(),o(`${r.name} added to your bag`)}),e(`#vault-grid`).addEventListener(`click`,e=>{let t=e.target.closest(`button`);if(!t)return;let n=z.find(e=>e.id===t.dataset.vault);U.add({key:`vault:${n.id}`,name:n.name}),o(`${n.name} added to your catering quote`)}),U.subscribe(e=>{t(`[data-vault]`).forEach(t=>{let n=e.find(e=>e.key===`vault:${t.dataset.vault}`)?.qty;t.textContent=n?`On your quote (${n})`:`Add to quote`})});var lr=function(){let r=e(`#craft`);e(`#craft-photo`).innerHTML=B.map((e,t)=>`<img src="${e.img}" alt="${e.alt}" width="1080" height="1080" ${t?`loading="lazy"`:``}>`).join(``),e(`#steps`).innerHTML=B.map((e,t)=>`
    <li><button type="button" id="craft-step-${t+1}" data-i="${t}"><i>0${t+1}</i><span>${e.title}</span></button>
      <div class="step-more"><p>${e.text}</p></div></li>`).join(``);let i=t(`#craft-photo img`),a=t(`#steps li`),o=-1,s=()=>r.offsetHeight-innerHeight;function c(){let t=-r.getBoundingClientRect().top/s();{let n=Math.min(B.length-1,Math.max(0,Math.floor(t*B.length)));n!==o&&(o=n,i.forEach((e,t)=>{e.classList.toggle(`is-on`,t===n),e.setAttribute(`aria-hidden`,t!==n)}),a.forEach((t,r)=>{t.classList.toggle(`is-on`,r===n),e(`button`,t).setAttribute(`aria-current`,r===n?`step`:`false`)}))}}return e(`#steps`).addEventListener(`click`,e=>{let t=e.target.closest(`button`);if(!t)return;let i=r.getBoundingClientRect().top+scrollY+(Number(t.dataset.i)+.5)/B.length*s();scrollTo({top:i,behavior:n?`auto`:`smooth`})}),addEventListener(`scroll`,c,{passive:!0}),addEventListener(`resize`,c),c(),c}();(function(){let t=d(),n=V.stops.filter(e=>e.date>=t).sort((e,t)=>e.date.localeCompare(t.date));e(`#schedule`).innerHTML=`
    ${n.length?`<ul class="stops">${n.map(e=>`
      <li><time datetime="${i(e.date)}">${f(e.date)}</time>
        <div><b>${e.url?`<a href="${i(e.url)}" target="_blank" rel="noopener">${i(e.place)}</a>`:i(e.place)}</b>
        <span>${[e.area&&i(e.area),e.start&&`${p(e.start)}${e.end?` to ${p(e.end)}`:``}`].filter(Boolean).join(`, `)}</span></div></li>`).join(``)}</ul>`:``}
    <ul class="live" data-todo="schedule: add dates to SCHEDULE.stops in src/data.js">${V.live.map(e=>`
      <li><a href="${e.href}" ${e.href[0]===`#`?``:`target="_blank" rel="noopener"`}><b>${e.title}</b><span>${e.text}</span><i aria-hidden="true">${e.href[0]===`#`?`↓`:`↗`}</i></a></li>`).join(``)}</ul>`,e(`#popup-row`).innerHTML=ne.map(e=>`
    <figure><div class="ph"><img class="${e.tight?`tight`:``}" src="${e.img}" alt="${e.alt}" loading="lazy" width="1080" height="900"></div>
      <figcaption><b>${e.title}</b><span>${e.text}</span></figcaption></figure>`).join(``),e(`#review-row`).innerHTML=re.map(e=>`<blockquote><p>“${e.quote}”</p><footer>${e.by}</footer></blockquote>`).join(``),un()})(),function(){let n=e(`#estimator`);n.innerHTML=`
    <label class="guests"><span>Guests</span><output id="guest-out" for="guests"></output>
      <input type="range" id="guests" min="15" max="${dn}" step="5" value="${$.guests}"></label>
    <p class="pieces" id="piece-out" aria-live="polite"></p>
    <canvas id="tray-canvas" aria-hidden="true"></canvas>
    <fieldset><legend>Service</legend><div class="chips">${ie.map(e=>`
      <label class="chip" id="service-${e.id}-label"><input type="radio" name="service" value="${e.id}" ${e.id===$.service?`checked`:``}>${e.name}</label>`).join(``)}</div></fieldset>
    <fieldset><legend>Add-ons, if you want them</legend><div class="chips">${ae.map(e=>`
      <label class="chip" id="addon-${e.id}-label"><input type="checkbox" name="addon" value="${e.id}">${e.name}</label>`).join(``)}</div></fieldset>
    <div class="plan"><h3>We'd suggest</h3><ul id="plan-lines"></ul>
      <button class="btn btn-dark" type="button" id="use-plan">Use this setup</button></div>`;let r=e(`#quote-form`);r.innerHTML=`
    <h3>Ask for a quote</h3>
    <div class="two">
      <label class="field"><span>Name</span><input name="name" type="text" autocomplete="name" required></label>
      <label class="field"><span>Phone or email</span><input name="contact" type="text" required></label>
      <label class="field"><span>Event date</span><input name="date" type="date" min="${d()}" required></label>
      <label class="field"><span>City or venue</span><input name="place" type="text" placeholder="St. Albert" required></label>
    </div>
    <label class="field"><span>Guests</span><input name="guests" id="q-guests" type="text" inputmode="numeric"></label>
    <label class="field"><span>Setup</span><textarea name="setup" id="q-setup" rows="3" placeholder="Use the planner, or describe what you have in mind"></textarea></label>
    <div class="q-items"><h4>Menu items</h4><ul id="q-list"></ul></div>
    <label class="field"><span>Anything else</span><textarea name="notes" rows="2" placeholder="Serving time, allergies, power on site"></textarea></label>
    <button class="btn btn-main" type="submit" id="quote-submit">Prepare my request</button>
    <div class="ready" id="quote-ready" hidden>
      <h4 id="ready-title" tabindex="-1"></h4>
      <label class="field"><span class="vh">Your request</span><textarea id="ready-text" rows="8"></textarea></label>
      <div class="send">
        <a class="btn btn-dark" id="ready-email" href="mailto:${O.email}">Send by email</a>
        <a class="btn btn-dark" id="ready-sms" href="sms:${O.sms}">Send by text</a>
        <button class="btn btn-dark" type="button" id="ready-copy">Copy request</button>
      </div>
      <p class="hint">Nothing is sent until you do one of these.</p>
    </div>
    <p class="ready" id="quote-sent" role="status" hidden>Request sent. Hachi will reply to the contact you gave.</p>`,n.addEventListener(`submit`,e=>e.preventDefault()),n.addEventListener(`input`,e=>{e.target.id===`guests`&&($.guests=Number(e.target.value)),e.target.name===`service`&&($.service=e.target.value),e.target.name===`addon`&&($.addons=t(`input[name="addon"]:checked`,n).map(e=>e.value)),ir()}),e(`#use-plan`).addEventListener(`click`,()=>{e(`#q-guests`).value=er(),e(`#q-setup`).value=nr().lines.join(`
`),o(`Setup copied into your quote`),matchMedia(`(max-width: 960px)`).matches&&l(r)}),e(`#q-list`).addEventListener(`click`,e=>{let t=e.target.closest(`button`);t&&(t.dataset.by?U.step(t.dataset.key,Number(t.dataset.by)):U.remove(t.dataset.key))}),U.subscribe(t=>{e(`#q-list`).innerHTML=t.length?t.map(e=>`
      <li><div><b>${i(e.name)}</b>${e.detail?`<small>${i(e.detail)}</small>`:``}
        <button class="link" type="button" data-key="${i(e.key)}" aria-label="Remove ${i(e.name)} from quote">Remove</button></div>
        <div class="step"><button type="button" data-key="${i(e.key)}" data-by="-1" aria-label="One less ${i(e.name)}">−</button><output>${e.qty}</output><button type="button" data-key="${i(e.key)}" data-by="1" aria-label="One more ${i(e.name)}">+</button></div></li>`).join(``):`<li class="q-none">None yet. Add boxes from the builder or dishes from the <a href="#vault">catering vault</a>.</li>`}),r.addEventListener(`submit`,cr),e(`#ready-text`).addEventListener(`input`,sr),e(`#ready-copy`).addEventListener(`click`,async()=>{let t=e(`#ready-text`);o(await s(t.value,t)?`Request copied`:`Couldn't copy. Select the text and copy it by hand.`)}),new ResizeObserver(ir).observe(e(`#tray-canvas`)),ir()}(),function(){let t=e(`#bag`);t.innerHTML=`
  <div class="bag-in">
    <header><h2 id="bag-h">Your order</h2><button class="link bag-has" type="button" id="bag-clear">Clear bag</button><button class="x" type="button" id="bag-close" aria-label="Close order bag">×</button></header>
    <div class="bag-body" id="bag-body">
      <div class="bag-none"><p>Nothing in here yet.</p><p>Build a box, or start with one of these.</p>
        <button class="btn btn-dark" type="button" id="bag-build">Build a box</button></div>
      <ul class="bag-list" id="bag-list"></ul>
      <div class="quick" id="quick-adds">${te.map(e=>`<button class="chip" type="button" data-quick="${e.id}">${e.label}</button>`).join(``)}</div>
      <div class="bag-form bag-has">
        <div class="who">
          <label class="field"><span>Name</span><input type="text" name="name" autocomplete="name"></label>
          <label class="field"><span>Pickup day</span><input type="date" name="day" min="${d()}"></label>
          <label class="field"><span>Pickup time</span><input type="time" name="time"></label>
        </div>
        <label class="field"><span>Special notes</span><input type="text" name="notes" placeholder="Allergies, no bonito, extra ginger"></label>
        <label class="field"><span>Your message. Edit it however you like.</span><textarea id="bag-message" rows="6"></textarea></label>
        <p class="hint" id="bag-edited" hidden>You've edited this, so bag changes won't update it. <button class="link" type="button" id="bag-rebuild">Rebuild from bag</button></p>
      </div>
    </div>
    <footer class="bag-has">
      <button class="btn btn-main" type="button" id="copy-order">Copy Order for DM / Text</button>
      <div class="send">
        <a class="btn btn-ghost" id="send-ig" href="${O.instagram}" target="_blank" rel="noopener">Instagram DM</a>
        <a class="btn btn-ghost" id="send-fb" href="${O.facebook}" target="_blank" rel="noopener">Facebook</a>
        <a class="btn btn-ghost" id="send-sms" href="sms:${O.sms}">Text 587-990-1391</a>
      </div>
      <p>Instagram and Facebook copy your order first, so just paste it in. Hachi replies with the price and pickup spot.</p>
    </footer>
  </div>`,e(`#bag-open`).addEventListener(`click`,K),e(`#bag-pill`).addEventListener(`click`,K),e(`#bag-close`).addEventListener(`click`,()=>t.close()),e(`#bag-build`).addEventListener(`click`,()=>{t.close(),e(`#builder`).scrollIntoView()}),t.addEventListener(`click`,e=>{if(e.target===t)return t.close();let n=e.target.closest(`button`);n&&(n.dataset.quick&&(H.add(R[n.dataset.quick]),o(`${R[n.dataset.quick].name} added`)),n.dataset.remove&&H.remove(n.dataset.remove),n.dataset.key&&H.step(n.dataset.key,Number(n.dataset.by)))}),e(`#bag-clear`).addEventListener(`click`,()=>{G=!1,H.clear(),o(`Bag cleared`)}),e(`#bag-rebuild`).addEventListener(`click`,()=>{G=!1,ue()}),t.addEventListener(`input`,t=>{t.target.id===`bag-message`?(G=!0,e(`#bag-edited`).hidden=!1,le()):t.target.name in W&&(W[t.target.name]=t.target.value,ue())}),e(`#copy-order`).addEventListener(`click`,et),e(`#send-ig`).addEventListener(`click`,et),e(`#send-fb`).addEventListener(`click`,et),H.subscribe(de);let n=new Set,r=new IntersectionObserver(t=>{t.forEach(e=>e.isIntersecting?n.add(e.target):n.delete(e.target)),e(`#bag-pill`).classList.toggle(`is-away`,n.size>0)});[e(`.hero`),e(`.birria-text`),e(`.builder-grid`),e(`#catering`),e(`#footer`)].forEach(e=>r.observe(e))}(),async function(){let t=e(`#pane`),r=e(`#fog`),i=e(`.pane-photo`),a=r.getContext(`webgl`,{antialias:!1,alpha:!1});if(!a)return r.remove();try{await i.decode()}catch{return r.remove()}let o=a.createProgram();for(let[e,t]of[[a.VERTEX_SHADER,m],[a.FRAGMENT_SHADER,h]]){let n=a.createShader(e);a.shaderSource(n,t),a.compileShader(n),a.attachShader(o,n)}if(a.linkProgram(o),!a.getProgramParameter(o,a.LINK_STATUS))return console.warn(`Fog shader unavailable, showing the photo instead.`),r.remove();a.useProgram(o),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW);let s=a.getAttribLocation(o,`p`);a.enableVertexAttribArray(s),a.vertexAttribPointer(s,2,a.FLOAT,!1,0,0);let c=e=>a.getUniformLocation(o,e),l=c(`uTime`),d=c(`uRes`),f=c(`uDpr`);a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!0);let p=(e,t)=>{let n=a.createTexture();a.activeTexture(a.TEXTURE0+e),a.bindTexture(a.TEXTURE_2D,n),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),t&&a.texImage2D(a.TEXTURE_2D,0,a.RGB,a.RGB,a.UNSIGNED_BYTE,t)},g=c(`uPic`),x=c(`uFocus`);function E(){p(0,i),p(1,T(i)),a.uniform2f(g,i.naturalWidth,i.naturalHeight),a.uniform2f(x,.5,i.currentSrc.includes(`craft-3`)?.155:.52)}E(),i.addEventListener(`load`,E),p(2),a.uniform1i(c(`uPhoto`),0),a.uniform1i(c(`uBlur`),1),a.uniform1i(c(`uMask`),2);let D=.5,O=()=>{let e=document.createElement(`canvas`);return[e,e.getContext(`2d`)]},[k,A]=O(),[j,M]=O(),[N,P]=O(),F=0,I=0,L=[],R=1,te=1,z=+!!n,B=!1,V=[],ne=0,re=0;function ie(){let n=t.clientWidth,i=t.clientHeight;if(!n||!i||n===F&&i===I)return;F=n,I=i;let o=Math.min(devicePixelRatio||1,1.75);r.width=Math.round(F*o),r.height=Math.round(I*o),a.viewport(0,0,r.width,r.height),a.uniform2f(d,r.width,r.height),a.uniform1f(f,o);for(let e of[k,j,N])e.width=Math.ceil(F*D),e.height=Math.ceil(I*D);M.fillStyle=`#000`,M.fillRect(0,0,j.width,j.height);let s=F/I<1.05?[[_,v],[y,_,b]]:[[_,v,y,_,b]];({strokes:L,size:R}=S(s,F*D,I*D,e(`#bar`).offsetHeight*D)),te=L.reduce((e,t)=>e+C(t),0),V=[],B=!1}function ae(){A.clearRect(0,0,k.width,k.height);let e=te*z;for(let t of L){if(e<=0)break;w(A,ee(t,e),R*.19),e-=C(t)}B=z>=1}function oe(e){if((ne+=e)>1.3&&V.length<6){ne=0;let[e,t]=L[Math.floor(Math.random()*L.length)].reduce((e,t)=>t[1]>e[1]?t:e);V.push({x:e+(Math.random()-.5)*R*.12,y:t+R*.08,r:1.4+Math.random()*1.6,end:t+R*(.25+Math.random()*.6),p:Math.random()*6})}M.fillStyle=`#fff`,V=V.filter(t=>(t.p+=e*2.4,t.y+=e*(6+26*Math.max(0,Math.sin(t.p))),M.beginPath(),M.arc(t.x,t.y,t.r,0,7),M.fill(),t.y<t.end&&t.y<j.height))}let H=null;t.addEventListener(`pointermove`,e=>{let n=t.getBoundingClientRect(),r=[(e.clientX-n.left)*D,(e.clientY-n.top)*D];H&&w(M,[H,r],Math.min(F,I)*D*.11),H=r}),t.addEventListener(`pointerleave`,()=>{H=null}),t.addEventListener(`pointercancel`,()=>{H=null}),t.addEventListener(`pointerdown`,e=>{e.pointerType!==`mouse`&&(H=null)}),new ResizeObserver(ie).observe(t),ie(),r.classList.add(`is-on`),u(t,(e,t)=>{z<1&&(z=Math.min(1,z+e/2.6),B=!1),B||ae(),z>=1&&!n&&oe(e),++re%9==0&&(M.fillStyle=`rgba(0,0,0,.045)`,M.fillRect(0,0,j.width,j.height)),P.globalCompositeOperation=`source-over`,P.drawImage(j,0,0),P.globalCompositeOperation=`lighten`,P.drawImage(k,0,0),a.activeTexture(a.TEXTURE2),a.texImage2D(a.TEXTURE_2D,0,a.RGB,a.RGB,a.UNSIGNED_BYTE,N),a.uniform1f(l,n?4:t%1e3),a.drawArrays(a.TRIANGLES,0,3)})}(),window.__jump=lr;var ur=e(`#nav-toggle`),dr=t=>{e(`#bar`).classList.toggle(`is-open`,t),ur.setAttribute(`aria-expanded`,t)};ur.addEventListener(`click`,()=>dr(ur.getAttribute(`aria-expanded`)!==`true`)),addEventListener(`keydown`,e=>{e.key===`Escape`&&dr(!1)}),document.addEventListener(`click`,t=>{let n=t.target.closest(`a[href^="#"]`);if(!n)return;let r=e(n.getAttribute(`href`));r&&(t.preventDefault(),dr(!1),l(r),history.replaceState(null,``,n.getAttribute(`href`)),n.classList.contains(`skip`)&&(r.tabIndex=-1,r.focus({preventScroll:!0})))}),e(`#year`).textContent=new Date().getFullYear();export{u as i,P as n,A as r,N as t};