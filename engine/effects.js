/* Cosmic Max: original procedural 3D artwork, not a project screenshot.
   Canvas 2D projection avoids a WebGL dependency. Bounded scene complexity,
   capped DPR/FPS, native scroll, reduced motion, and visibility suspension.
*/
(() => {
'use strict';
const canvas=document.getElementById('fx-canvas');if(!canvas)return;
const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;
const root=document.documentElement,anchor=document.querySelector('.fx-anchor');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
let mobile=matchMedia('(max-width:760px)').matches,W=1,H=1,dpr=1,frame=0,raf=0,last=0,phase=0,enabled=root.dataset.motion!=='off'&&!reduce.matches;
let mouse={x:.55,y:.45,tx:.55,ty:.45},bursts=[],stars=[],points=[],edges=[];
const TAU=Math.PI*2,pink=[90,180,171],cyan=[205,222,225],violet=[112,146,156];
function rgba(c,a){return `rgba(${c[0]},${c[1]},${c[2]},${a})`}
function rand(seed){let n=seed;return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}}
function build(){
 stars=[];points=[];edges=[];
 const n=4;
 for(let y=0;y<n;y++)for(let z=0;z<n;z++)for(let x=0;x<n;x++){
   const i=points.length;points.push([(x-1.5)*.62,(y-1.5)*.62,(z-1.5)*.62]);
   if(x)edges.push([i-1,i]);if(z)edges.push([i-n,i]);if(y)edges.push([i-n*n,i]);
 }
}
function resize(){mobile=matchMedia('(max-width:760px)').matches;W=canvas.clientWidth||innerWidth;H=canvas.clientHeight||innerHeight;dpr=Math.min(devicePixelRatio||1,mobile?1:1.4);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);build();if(!enabled)draw(0);else start()}
function rot(p,ax,ay,az){let [x,y,z]=p,ca=Math.cos(ax),sa=Math.sin(ax),cb=Math.cos(ay),sb=Math.sin(ay),cc=Math.cos(az),sc=Math.sin(az);let yy=y*ca-z*sa,zz=y*sa+z*ca,xx=x*cb+zz*sb;z=-x*sb+zz*cb;x=xx*cc-yy*sc;y=xx*sc+yy*cc;return [x,y,z]}
function project(p,cx,cy,size){const s=3.8/(3.8+p[2]);return [cx+p[0]*size*s,cy+p[1]*size*s,p[2],s]}
function halo(x,y,r,color,opacity){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(color,opacity));g.addColorStop(.36,rgba(color,opacity*.4));g.addColorStop(1,rgba(color,0));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function ring(cx,cy,size,angle,tilt,radius,color,offset,t){const n=mobile?100:160;let v=[];for(let i=0;i<=n;i++){const a=i/n*TAU,p=rot([Math.cos(a)*radius,Math.sin(a)*radius,0],tilt,angle,offset);v.push(project(p,cx,cy,size))}ctx.save();ctx.beginPath();for(let i=0;i<v.length;i++){const p=v[i];if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1])}ctx.strokeStyle=rgba(color,.14);ctx.lineWidth=3;ctx.shadowColor=rgba(color,.5);ctx.shadowBlur=mobile?7:15;ctx.stroke();ctx.shadowBlur=0;for(let band=0;band<3;band++){ctx.beginPath();for(let i=1;i<v.length;i++){let p=v[i-1],q=v[i],b=p[2]<-.3?2:p[2]>.3?0:1;if(b!==band)continue;ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1])}ctx.lineWidth=[.5,.9,1.5][band];ctx.strokeStyle=rgba(color,[.2,.45,.9][band]);ctx.stroke()}for(let k=0;k<2;k++){const a=t*(k?-.22:.18)+offset+k*3.1,p=project(rot([Math.cos(a)*radius,Math.sin(a)*radius,0],tilt,angle,offset),cx,cy,size);halo(p[0],p[1],mobile?10:16,color,.35);ctx.beginPath();ctx.arc(p[0],p[1],2.2*p[3],0,TAU);ctx.fillStyle='#fff3fc';ctx.fill()}ctx.restore()}
function core(t){if(!anchor)return;const r=anchor.getBoundingClientRect();if(r.bottom<0||r.top>H)return;const fade=Math.min(1,Math.max(0,(r.bottom+100)/250));if(fade<=0)return;ctx.save();ctx.globalAlpha=fade;let cx=r.left+r.width*.52+(mouse.x-.5)*17,cy=r.top+r.height*.5+(mouse.y-.5)*12,size=Math.min(r.width*.27,r.height*.25);if(mobile)size=Math.min(r.width*.26,r.height*.25);halo(cx,cy,size*2.7,violet,.08);halo(cx-size*.45,cy-size*.12,size*2.2,pink,.08);halo(cx+size*.7,cy+size*.3,size*1.8,cyan,.05);
const ax=.2+(mouse.y-.5)*.3,ay=t*.12+(mouse.x-.5)*.28,az=.15;let ps=points.map(p=>project(rot([p[0]*.89,p[1]*.89,p[2]*.89],ax,ay,az),cx,cy,size));
for(let band=0;band<3;band++){ctx.beginPath();for(const [i,j] of edges){const p=ps[i],q=ps[j],b=p[2]<-.25?2:p[2]>.25?0:1;if(b!==band)continue;ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1])}ctx.lineWidth=band===2?.65:.4;ctx.strokeStyle=rgba(band===2?pink:violet,[.09,.18,.4][band]);ctx.stroke()}
const order=ps.map((p,i)=>[p,i]).sort((a,b)=>b[0][2]-a[0][2]);for(const [p,i] of order){const front=(1.2-p[2])/2.3,a=.18+front*.7,c=i%7===0?cyan:i%3===0?pink:violet;ctx.fillStyle=rgba(c,a);ctx.beginPath();ctx.arc(p[0],p[1],(.65+front*.75)*(mobile?.85:1),0,TAU);ctx.fill()}
// A rotating lattice represents connected systems; decorative, not project evidence.
ctx.restore()}
function draw(t){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#0b1114';ctx.fillRect(0,0,W,H);halo(W*.82,H*.24,Math.max(W,H)*.65,violet,.055);halo(W*.15,H*.8,Math.max(W,H)*.6,pink,.038);const sy=scrollY;for(const s of stars){const x=s.x*W+(mouse.x-.5)*8*s.layer,y=((s.y*H-sy*.025*s.layer)%(H+10)+H+10)%(H+10),a=s.a*(.85+.15*Math.sin(t*.25+s.p));ctx.fillStyle=`rgba(215,201,247,${a})`;ctx.beginPath();ctx.arc(x,y,s.r,0,TAU);ctx.fill();if(s.r>.95&&!mobile){ctx.strokeStyle=`rgba(215,201,247,${a*.25})`;ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);ctx.moveTo(x,y-4);ctx.lineTo(x,y+4);ctx.stroke()}}core(t);bursts=bursts.filter(b=>t-b.start<.8);for(const b of bursts){const a=(t-b.start)/.8;ctx.strokeStyle=rgba(pink,(1-a)*.24);ctx.lineWidth=.6;ctx.beginPath();ctx.arc(b.x,b.y,8+a*65,0,TAU);ctx.stroke()}canvas.dataset.fxFrame=String(++frame)}
function tick(now){raf=0;if(!enabled||document.hidden)return;const min=1000/(mobile?24:30);if(now-last>=min){const dt=last?Math.min((now-last)/1000,.08):0;phase+=dt;last=now;mouse.x+=(mouse.tx-mouse.x)*.055;mouse.y+=(mouse.ty-mouse.y)*.055;draw(phase)}raf=requestAnimationFrame(tick)}
function start(){if(enabled&&!document.hidden&&!raf){last=0;raf=requestAnimationFrame(tick)}}
function motion(on){enabled=Boolean(on)&&!reduce.matches;if(!enabled){cancelAnimationFrame(raf);raf=0;bursts=[];draw(0)}else start()}
addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else start()});document.addEventListener('portfolio:motion',e=>motion(e.detail));reduce.addEventListener('change',e=>motion(!e.matches&&root.dataset.motion!=='off'));
const spot=document.querySelector('.fx-spot'),cursor=document.querySelector('.fx-cursor');let cursorFrame=0,px=0,py=0,hovered=false;
function cursorUpdate(){cursorFrame=0;if(!enabled||!fine.matches)return;if(spot)spot.style.transform=`translate(${px-250}px,${py-250}px)`;if(cursor){const n=hovered?64:40;cursor.style.transform=`translate(${px-n/2}px,${py-n/2}px)`;cursor.style.opacity='1'}}
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||!enabled)return;px=e.clientX;py=e.clientY;mouse.tx=px/W;mouse.ty=py/H;if(!cursorFrame)cursorFrame=requestAnimationFrame(cursorUpdate)},{passive:true});document.addEventListener('pointerover',e=>{hovered=Boolean(e.target.closest('a,button,input'));cursor?.classList.toggle('active',hovered)});document.addEventListener('pointerleave',()=>{if(cursor)cursor.style.opacity='0'});
document.addEventListener('click',e=>{if(!enabled||!fine.matches)return;bursts.push({x:e.clientX,y:e.clientY,start:phase});if(bursts.length>5)bursts.shift();const ripple=document.createElement('span');ripple.className='fx-ripple';ripple.setAttribute('aria-hidden','true');ripple.style.left=e.clientX+'px';ripple.style.top=e.clientY+'px';ripple.style.transform='translate(-50%,-50%)';document.body.appendChild(ripple);ripple.addEventListener('animationend',()=>ripple.remove(),{once:true});setTimeout(()=>ripple.remove(),1100)});
// A slight perspective tilt is restricted to actual evidence cards and fine pointers.
for(const card of document.querySelectorAll('.featured-work')){let craf=0,rect=null,ex=0,ey=0;card.addEventListener('pointerenter',()=>{rect=card.getBoundingClientRect()});card.addEventListener('pointermove',e=>{if(!enabled||!fine.matches||mobile)return;ex=e.clientX;ey=e.clientY;if(!craf)craf=requestAnimationFrame(()=>{craf=0;if(!rect)return;const x=(ex-rect.left)/rect.width-.5,y=(ey-rect.top)/rect.height-.5;card.style.transform=`perspective(1400px) rotateX(${-y*3}deg) rotateY(${x*3}deg) translateY(-3px)`})},{passive:true});const reset=()=>{rect=null;card.style.transform=''};card.addEventListener('pointerleave',reset);document.addEventListener('portfolio:motion',e=>{if(!e.detail)reset()})}
const targets=[...document.querySelectorAll('.statement-copy,.section-head,.document-grid>.experience-item,.experience-item,.about-copy,.skill-row,.method-docket')];if('IntersectionObserver'in window){root.classList.add('fx-enhanced');const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('fx-visible');io.unobserve(e.target)}},{threshold:.12});for(const el of targets){el.classList.add('fx-inview');io.observe(el)}}
const rails=[...document.querySelectorAll('.fx-chapter-rail a')];let sr=0;function chapters(){sr=0;const line=innerHeight*.5;let active=0;for(let i=0;i<rails.length;i++){const el=document.querySelector(rails[i].getAttribute('href'));if(el&&el.getBoundingClientRect().top<=line)active=i}rails.forEach((a,i)=>a.classList.toggle('active',i===active));if(!enabled)draw(0)}addEventListener('scroll',()=>{if(!sr)sr=requestAnimationFrame(chapters)},{passive:true});
resize();if(enabled)start();else draw(0);chapters();
})();
