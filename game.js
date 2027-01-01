{
// This file runs before the atlas has arrived. prompts.js fills M in, then calls M.ready
const M=window.MANTLAS=window.MANTLAS||{},$=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=n=>Math.round(n).toLocaleString('en-US');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('mantlas-'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('mantlas-'+k,JSON.stringify(v))}catch{}};

/* ---------- rules ---------- */
const LEAPS=6,SECONDS=30;
const RANKS=[{at:0,n:'Egg',e:'No leap at all'},{at:10,n:'Hatchling',e:'Nearly everyone says it'},{at:30,n:'Scout',e:'A step off the main path'},{at:60,n:'Hunter',e:'Few people find this one'},{at:85,n:'Ghost',e:'Almost nobody would say it'},{at:100,n:'Mythic',e:'The rarest answer there is'}];
const tier=s=>{let t=0;RANKS.forEach((r,i)=>{if(s>=r.at)t=i});return t};
const tagOf=s=>`<span class="tag t${tier(s)}">${RANKS[tier(s)].n}</span>`;

/* ---------- sound ---------- */
let ac,loud=load('sound',true);
const beep=(f,to,len,type='triangle',vol=.12,wait=0)=>{if(!loud)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+wait;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)}catch{}};
const chord=(ns,base=330,gap=.09,len=.24)=>ns.forEach((n,i)=>beep(base*2**(n/12),base*2**(n/12),len,'triangle',.13,i*gap));
const sfx={leap:s=>beep(210,300+s*3,.7+s*.014,'sine',.1),climb:i=>beep([0,392,494,587,784,1047][i],[0,392,494,587,784,1047][i],.16,'triangle',.1),land:t=>{beep(120,62,.16,'sine',.2);chord([0,3,7,10,15].slice(0,t))},ultra:()=>chord([0,4,7,11,14,19,23],392,.1,.5),no:()=>beep(150,90,.18,'square',.05),tick:()=>beep(900,880,.05,'square',.03),end:()=>chord([0,5,9,12],262,.13,.4)};
const soundLabel=()=>{$('sound').innerHTML=`<svg viewBox="0 0 13 11" fill="currentColor" shape-rendering="crispEdges"><path d="M0 4H2V3H3V2H4V1H5V10H4V9H3V8H2V7H0Z${loud?'M7 4H8V7H7ZM9 2H10V3H11V8H10V9H9V8H10V3H9Z':'M7 3H8V4H9V5H10V4H11V3H12V4H11V5H10V6H11V7H12V8H11V7H10V6H9V7H8V8H7V7H8V6H9V5H8V4H7Z'}"/></svg>`;$('sound').setAttribute('aria-label',loud?'Sound on':'Sound off');$('sound').setAttribute('aria-pressed',loud)};soundLabel();
$('sound').onclick=()=>{loud=!loud;save('sound',loud);soundLabel()};

/* ---------- choosing prompts ---------- */
const rng=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pick=(a,r)=>a[Math.floor(r()*a.length)];
const TOPICS={all:'Everything',country:'Countries',city:'Capitals and cities',wild:'Rivers, peaks and seas'};
// Countries lead, the wider world follows. Most prompts are wide, with dozens or hundreds of answers.
// One or two in six are narrow, such as one region
const draw=(list,r)=>{const n={};for(const p of list)n[p.fam]=(n[p.fam]||0)+1;const k=Object.keys(n),w=k.map(f=>n[f]**.75),sum=w.reduce((a,b)=>a+b,0);let x=r()*sum;for(let i=0;i<k.length;i++)if((x-=w[i])<0)return k[i];return k[k.length-1]};
const choose=(r,topic='all',n=LEAPS,avoid=[],fam={})=>{
 let cities=0,states=0;const extra=()=>{const x=r();return x<.47&&cities++<2?'city':x>.96&&states++<1?'region':'wild'},plan=topic!=='all'?Array(n).fill(topic):n===LEAPS?['country','country','country',extra(),extra(),extra()]:Array.from({length:n},()=>r()<.52?'country':extra()),out=[];
 for(let i=plan.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[plan[i],plan[j]]=[plan[j],plan[i]]}
 const lands=plan.map((g,i)=>g==='country'?i:-1).filter(i=>i>=0),thin=new Set(n===1?(r()<.33?[0]:[]):topic==='all'?[lands[0],lands[1]].slice(0,r()<.35?2:1):plan.map((_,i)=>i).filter(()=>r()<.3));
 // About one trail in four holds a challenging prompt
 const tough=n===1?(r()<.08?0:-1):r()<.25?Math.floor(r()*n):-1;
 // Never the same theme twice in a trail while there is any other choice. Then the right width, then the smallest clash
 const told={},clash=p=>p.about.reduce((t,a)=>t+(told[a]||0),0);
 plan.forEach((g,i)=>{const left=M.PROMPTS.filter(p=>p.topic===g&&!out.includes(p)),mine=left.length?left:M.PROMPTS.filter(p=>p.topic!=='inside'&&!out.includes(p)),fresh=mine.filter(p=>!avoid.includes(p.id)),w=!thin.has(i),base=fresh.length?fresh:mine;
  const least=l=>{const m=Math.min(...l.map(clash));return l.filter(p=>clash(p)===m)},clean=l=>l.filter(p=>!clash(p)),level=base.filter(p=>p.hard===(i===tough)),easy=base.filter(p=>!p.hard);
  let all=clean(level.filter(p=>p.wide===w));if(!all.length)all=clean(easy.filter(p=>p.wide===w));if(!all.length)all=clean(easy);if(!all.length)all=clean(base);if(!all.length)all=least(easy.length?easy:base);
  const few=Math.min(...all.map(p=>fam[p.fam]||0)),f=draw(all.filter(p=>(fam[p.fam]||0)===few),r),p=pick(all.filter(p=>p.fam===f),r);fam[f]=(fam[f]||0)+1;for(const a of p.about)told[a]=(told[a]||0)+1;out.push(p)});
 return out};
const dayKey=(back=0)=>{const d=new Date();d.setDate(d.getDate()-back);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const LAUNCH='2026-12-30';
// Days are dealt in blocks of two weeks, and nothing repeats inside a block. Everyone's browser works out the same trail
const dealt={},dayNo=k=>Math.round(Date.UTC(...k.split('-').map((n,i)=>i===1?n-1:+n))/864e5),deal=k=>{if(dealt[k])return dealt[k];const n=dayNo(k)-dayNo(LAUNCH),from=n-((n%14)+14)%14,used=[];let out;
 for(let d=from;d<=n;d++){const key=new Date((dayNo(LAUNCH)+d)*864e5).toISOString().slice(0,10);out=dealt[key]=dealt[key]||choose(rng('mantlas trail '+key),'all',LEAPS,used.slice());used.push(...out.map(p=>p.id))}return out};
const niceDay=(k,o={day:'numeric',month:'long',year:'numeric'})=>{const[y,m,d]=k.split('-');return new Date(y,m-1,d).toLocaleDateString('en-GB',o)};

/* ---------- the trail ---------- */
const S=makeScene($('stage'),calm);
const COLOURS=[{m:'#9fb84a',md:'#64802f',ml:'#d9df94',w:'#c65a33'},{m:'#ff9ec4',md:'#d85a8c',ml:'#ffdcea',w:'#6b2bd9'},{m:'#ff8a3c',md:'#c4541a',ml:'#ffd0a6',w:'#0b6fd6'},{m:'#58c7f3',md:'#1f86b8',ml:'#c6eeff',w:'#ff3f86'},{m:'#c49bff',md:'#7d4fcb',ml:'#e9dcff',w:'#ff8a3c'},{m:'#f4f1e4',md:'#a9a48c',ml:'#ffffff',w:'#d8203f'},{m:'#ff6b5e',md:'#b8332c',ml:'#ffc4bd',w:'#ffc832'},{m:'#4fd6b0',md:'#1c8d72',ml:'#c4f7e8',w:'#7d4fcb'}],GOLD={m:'#f2c14e',md:'#c98a2b',ml:'#fbe7a8',w:'#c65a33'};
const paintBug=(b,c)=>{b.skin=c};
const newBug=(at,c)=>{const b=S.put('bug',at,mantis());paintBug(b,c);return b};
let run=0;
const go=p=>{S.cam.to=p};
/* The scene keeps one size. Screens differ only in where the camera looks: how far along (focus), how high (lift), how close (zoom) */
const base={w:0,h:0};let kb=0,own=0,settle=0;
let typed=0;
const layout=()=>{const{w,h}=base,small=w<=760,at=document.body.dataset.at,roomy=w>=1700&&h>=880,room=small?(h<560?200:254):h<620?196:roomy?372:248,de=document.documentElement.style;
 de.setProperty('--H',h+'px');de.setProperty('--kb',own+'px');de.setProperty('--z',1);de.setProperty('--card',(roomy?228:room-(small?18:20))+'px');document.body.classList.toggle('roomy',roomy);S.size(w,Math.max(190,h-room),h);
 const feet=S.FEET*S.u;S.focus.to=at==='home'?(small?.5:.735):small?.3:.33;S.zoom.to=at==='home'&&!small&&h>=560?2:1;
 S.lift.to=at==='home'?(small?feet-(h-document.querySelector('.card').offsetHeight-30):0):at==='end'?feet-(h*.36-60):Math.min(kb,Math.max(0,feet-(small?104:70)-132*S.u))};
// A phone's keyboard slides the card and the camera up. It never resizes the scene
const measure=()=>{const w=innerWidth,h=innerHeight,vv=window.visualViewport,typing=document.activeElement===$('answer');clearTimeout(settle);if(typing)typed=Date.now();
 if(w===base.w&&h<base.h-90&&typing){kb=base.h-h;own=0}
 else if(w===base.w&&h<base.h&&base.h-h<460&&Date.now()-typed<1500){settle=setTimeout(measure,400);return}
 else{base.w=w;base.h=h;kb=vv&&typing?Math.max(0,Math.round(h-vv.height-vv.offsetTop)):0;if(kb<90)kb=0;own=kb}
 layout()};
addEventListener('resize',measure);if(window.visualViewport){visualViewport.addEventListener('resize',measure);visualViewport.addEventListener('scroll',measure)}
$('answer').addEventListener('blur',()=>{typed=Date.now();kb=own=0;layout()});
const screen=at=>{document.body.dataset.at=at;$('home').inert=at!=='home';$('dock').inert=at!=='game';$('sheet').inert=at!=='end';layout()};
// A leaf-green curtain for the big jumps along the trail
let veiled=0;const wipe=f=>{const me=++veiled;if(calm)return f();const o={fill:'forwards',easing:'cubic-bezier(.5,0,.5,1)'},v=$('veil');v.animate([{transform:'translateY(120%)'},{transform:'none'}],{duration:260,...o});setTimeout(()=>{if(me!==veiled)return;f();v.animate([{transform:'none'},{transform:'translateY(-120%)'}],{duration:380,...o})},280)};
const arch=`<svg viewBox="0 0 360 450"><path fill="#0e1a30" d="M20 450C52 330 40 210 66 120C96 20 264 20 294 120C320 210 308 330 340 450H270C262 330 268 230 246 160C228 104 132 104 114 160C92 230 98 330 90 450Z"/><g fill="#0e1a30"><ellipse cx="90" cy="96" rx="86" ry="46"/><ellipse cx="270" cy="96" rx="86" ry="46"/><ellipse cx="180" cy="52" rx="104" ry="50"/></g></svg>`;
// A ruler along the ground: a numbered mark every 10 points, and a smaller one on each 5, where an 85 can land you
let marks={};
const ruler=()=>{marks={};for(let n=0;n<=600;n+=5)marks[n]=S.put(n%100===0?'mark full':n%10?'mark five':'mark',n,`<i></i><b>${n}</b>`)};
const reach=n=>{if(marks[n])marks[n].e.classList.add('hit')};
const dress=(posts,best)=>{if(posts===6)ruler();else marks={};for(let i=1;i<=posts;i++)if(!(best!=null&&Math.abs(best-i*100)<4))S.put('post',i*100+4.5,`<b>${i*100}</b>${i<S.LANDS.length?`<span>${S.LANDS[i].name}</span>`:''}`);if(posts===6)S.pixelate(arch,360,450,S.put('end',607,'<canvas></canvas>').e.firstChild);if(best>0)S.put('best',best,'<em>Your best</em>')};

let landNow=-1;S.hooks.add(()=>{const k=S.land(S.cam.x);if(k!==landNow){landNow=k;for(const e of document.querySelectorAll('#top,#dock,#sheet,.card,dialog'))e.style.setProperty('--land',['#d98a4a','#a9b865','#b987a8','#e0a35c','#a9c3dd','#8f7fc4'][k])}});

/* ---------- game ---------- */
let G=null,timer=0;
const player=()=>G.ps[G.turn],total=p=>p.leaps.reduce((s,l)=>s+l.s,0),solo=()=>G.ps.length<2;
let shown='';
const show=id=>{['ready','ask','landed','final'].forEach(x=>$(x).hidden=x!==id);if(id!==shown&&!calm)$(id).animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.9,.25,1)'});shown=id};
const start=(o,resume)=>{
 run++;clearInterval(timer);const to=resume?resume.leaps.reduce((t,l)=>t+l.s,0):0;if(Math.abs(S.cam.x-to)>25)return wipe(()=>begin(o,resume));begin(o,resume)};
const begin=(o,resume)=>{
 run++;S.clear();
 G={mode:o.mode,topic:o.topic||'all',day:o.day,count:o.count,prompts:o.prompts,round:o.round>0?o.round:0,turn:o.me||0,busy:false,over:false,taken:new Set(),used:o.prompts.map(p=>p.id),fam:o.fam||{},lives:3,
  ps:o.names.map((n,i)=>({name:n,c:COLOURS[i],leaps:[]}))};
 const st=load('stats2',{});dress(o.mode==='endless'?60:6,o.mode==='endless'?st.far||null:o.mode==='daily'&&o.count?tally().best||null:null);
 G.ps.forEach(p=>p.bug=newBug(0,p.c));
 if(G.mode==='party')G.ps.forEach((p,i)=>{const lane=(i-G.turn+G.ps.length)%G.ps.length;p.bug.dx=-44*lane;p.bug.e.classList.toggle('back',lane>0);const t=document.createElement('span');t.className='who';t.textContent=lane?p.name:'You';p.bug.e.append(t);
  for(const l of(o.past&&o.past[i])||[]){p.leaps.push(l);if(l.s&&!lane)reach(total(p))}p.bug.move(total(p))});
 if(resume){const p=player();for(const l of resume.leaps){p.leaps.push(l);if(l.s)reach(total(p))}G.round=p.leaps.length;p.bug.move(total(p));G.fresh=true}
 S.cam.cut(total(player()));screen('game');head();
 if(G.mode==='party'){S.trail.append(player().bug.e);$('readyGo').hidden=$('readyBack').hidden=true;show('ready');$('readyText').textContent='Get ready, the swarm is off!';return}
 $('readyGo').hidden=$('readyBack').hidden=false;G.mode!=='endless'&&G.round>=G.prompts.length?finish(true):gate()};
const keep=()=>{if(G.mode!=='daily')return;const p=player();save('trail-'+G.day,{prompts:G.prompts.map(x=>x.id),texts:G.prompts.map(x=>x.text),leaps:p.leaps});if(G.count&&p.leaps.length>=G.prompts.length)record(p)};
const head=()=>{const p=player();
 $('slots').innerHTML=G.mode==='endless'?`<li class="word">${G.lives===1?'Last life':G.lives+' lives'}</li><li class="word">Prompt ${G.round+1}</li>`:G.prompts.map((_,i)=>{const l=p.leaps[i];return`<li class="${l?'t'+tier(l.s):''}${!G.over&&i===p.leaps.length&&i===G.round?' now':''}">${l?l.s:''}</li>`}).join('');
 $('total').textContent=(G.mode==='swarm'?p.name+' ':'')+num(total(p))};

// Before the first prompt, and between swarm players, wait for a tap
const gate=()=>{const p=player();G.ps.forEach(q=>q.bug.e.classList.toggle('back',q!==p));S.trail.append(p.bug.e);head();
 if(solo()&&p.leaps.length&&!G.fresh)return prompt();G.fresh=false;
 show('ready');$('readyText').textContent=!solo()?`${p.name}, it’s your turn`:p.leaps.length?`Back on the trail, leap ${G.round+1}`:G.mode==='daily'?(G.count?'Today’s trail':'The trail for '+niceDay(G.day,{day:'numeric',month:'long'})):G.mode==='endless'?'How far can you get?':TOPICS[G.topic];
 $('readyBack').hidden=!solo()&&G.ps.some(q=>q.leaps.length); // between turns, one stray tap would end everyone's game
 $('readyGo').focus({preventScroll:true});go(total(p))};
$('readyBack').onclick=()=>home();
$('readyGo').onclick=()=>{beep(1,1,.01,'sine',.0011);prompt()};
// The long list for this kind of place is fetched while the player is still thinking
const prompt=left=>{const p=player(),q=G.prompts[G.round];if(q.more)M.loadMore(q);show('ask');$('prompt').textContent=q.text;$('prompt').classList.toggle('long',q.text.length>44);$('answer').value='';$('say').textContent='';$('say').className='';
 p.bug.e.classList.remove('sad');$('answer').focus({preventScroll:true});head();wind(left);go(total(p));setTimeout(()=>M.scores(q),60)};
let bar;
const wind=(T=SECONDS)=>{clearInterval(timer);const end=performance.now()+T*1000;let last=Math.ceil(T);$('ask').classList.remove('hot');$('secs').textContent=last;if(bar)bar.cancel();
 bar=$('clock').firstElementChild.animate([{transform:`scaleX(${T/SECONDS})`},{transform:'scaleX(0)'}],{duration:T*1000,fill:'forwards'});
 timer=setInterval(()=>{const left=(end-performance.now())/1000,s=Math.ceil(left);if(left<=0)return miss('Time ran out');if(s<last){last=s;$('secs').textContent=s;if(s<=5){$('ask').classList.add('hot');sfx.tick()}}},100)};
const say=(t,bad)=>{const e=$('say');e.textContent=t;e.className=bad?'bad':'';if(bad){sfx.no();$('form').classList.remove('shake');void $('form').offsetWidth;$('form').classList.add('shake');$('answer').select()}};
const used=()=>new Set([...G.taken,...player().leaps.filter(l=>l.n).map(l=>l.n)]);

$('form').onsubmit=async e=>{e.preventDefault();if(!G||G.busy||$('ask').hidden)return;const text=$('answer').value.trim();if(!text)return;
 const q=G.prompts[G.round];let r=M.find(text,q,used());
 // The long list of lesser known places may still be on its way
 if(!r.hit&&!r.taken&&!M.moreIn(q)){const at=G,round=G.round;say('Checking the map…');await M.loadMore(q);if(G!==at||G.round!==round||G.busy||$('ask').hidden)return;r=M.find(text,q,used())}
 if(r.hit)return G.mode==='party'?partyLeap(r.hit):leap(r.hit);
 if(r.taken)return say(player().leaps.some(l=>l.n===r.taken.name)?`You’ve already used ${r.taken.name} on this trail. Each place counts once.`:`${r.taken.name} is already taken. Try another.`,true);
 if(r.other)return say(`${r.other.name} is real, but it doesn’t fit this prompt.`,true);
 say(`We can’t find “${text}” for this prompt. Check the spelling or try another.`,true)};
// One leap per answer: crouch, fly, land. Its length is the score, and the nickname climbs on the way
const PETALS=['#e4703a','#f3e3b4','#f0b45e'],DUST=['#e8bd7c','#f3dcae'];
const fly=(p,from,s,onStep,lead=true)=>new Promise(done=>{const me=run,b=p.bug,H=Math.min(80+s*1.7,Math.max(55,S.FEET-136*S.zoom.x-(base.w<=760?200:166)/S.u)),D=1.25+s*.021,CROUCH=.26;
 if(calm){b.move(from+s,0);if(lead)go(from+s);onStep(from+s,0,s);return done(true)}
 const sh=S.put('shadow',from);let t=-CROUCH,up=false,down=false,puff=0;sh.dx=b.dx||0;b.e.classList.remove('sad');
 // Lift off gently, drift on small wings, then settle like a seed
 const hook=dt=>{if(me!==run){S.hooks.delete(hook);return done(false)}t+=dt;
  if(t<0){const k=Math.sin(Math.PI/2*(1+t/CROUCH));b.sy=1-.16*k;b.sx=1+.07*k;b.rot=4*k;b.move(from);return}
  if(!up){up=true;b.e.classList.add('fly');if(lead)sfx.leap(s);S.burst(from,4,6,DUST,{flat:1,v:110,g:20,life:.7,r:7,puff:1,o:.55,wide:50})}
  const e=Math.min(1,t/D);
  if(e<1){const glide=.45*e+.55*e*e*(3-2*e),air=Math.sin(Math.PI*e),x=from+s*glide,h=Math.max(0,H*air**.72+Math.sin(t*4.4)*7*air),k=Math.max(0,1-t*3.5);b.sy=1+.08*k;b.sx=1-.04*k;b.rot=-11+17*e+Math.sin(t*3.1)*4*air;
   b.move(x,h);sh.move(x);if(lead)go(x);onStep(x,h,Math.round(s*glide));puff-=dt;if(puff<0){puff=.13;S.burst(x-3,h+58,1,['#f3e3b4','#dfe0b0'],{v:26,g:14,life:1.5,r:4,o:.85})}return}
  if(!down){down=true;b.e.classList.remove('fly');b.rot=0;if(lead)go(from+s);sh.drop();S.burst(from+s,4,8,DUST,{flat:1,v:130,g:20,life:.8,r:8,puff:1,o:.6,wide:60});if(s>=85)S.burst(from+s,110,s===100?46:18,PETALS,{v:s===100?230:160,g:90,life:s===100?2.6:1.9,r:9});onStep(from+s,0,s);done(true)}
  const q=t-D,k=Math.exp(-7*q)*Math.cos(12*q)*.15;b.sy=1-k;b.sx=1+k*.5;if(q>.8){b.sy=b.sx=1;S.hooks.delete(hook)}b.move(from+s)};
 S.hooks.add(hook)});
const soar=async(p,l,lead)=>{const from=total(p),s=l.s,meter=S.put(lead?'meter':'meter small',from,'<b></b><span class="tag"></span>'),n=meter.e.firstChild,t=meter.e.lastChild;t.hidden=true;meter.dx=p.bug.dx||0;let seen=0;
 const ok=await fly(p,from,s,(x,h,v)=>{meter.move(x,h);if(n.textContent===String(v))return;n.textContent=v;if(lead)$('total').textContent=(G.mode==='swarm'?p.name+' ':'')+num(from+v);
  const k=tier(v);if(k!==seen){seen=k;t.hidden=!k||!lead;t.className='tag t'+k;t.textContent=RANKS[k].n;if(!calm&&lead)t.animate([{transform:'scale(.5)'},{transform:'scale(1.25)'},{transform:'none'}],{duration:260});if(k===5){paintBug(p.bug,GOLD);if(lead)sfx.ultra()}else if(k&&lead)sfx.climb(k)}},lead);if(!ok)return false;
 p.leaps.push(l);keep();if(lead){reach(total(p));if(s<100)sfx.land(tier(s))}
 setTimeout(()=>{meter.e.classList.add('out');setTimeout(()=>meter.drop(),400);paintBug(p.bug,p.c)},s===100?2600:1500);return true};
const leap=async place=>{const p=player(),q=G.prompts[G.round],s=M.score(q,place);clearInterval(timer);if(bar)bar.pause();G.busy=true;$('answer').blur();
 const l={q:q.id,n:place.name,w:M.where(place),s};G.taken.add(place.name);
 $('landed').innerHTML=`<div class="row between"><h2 class="sum">${esc(title(l))}</h2><button class="go" style="visibility:hidden">Next</button></div><p class="row"><span class="tag">In the air…</span></p>`;show('landed');
 if(!await soar(p,l,true))return;G.busy=false;result(l)};
const title=l=>l.n+(l.w&&!l.n.includes(l.w)?', '+l.w:'');
const miss=why=>{if(G.mode==='party')return partyOut();clearInterval(timer);sfx.no();$('answer').blur();player().bug.e.classList.add('sad');player().leaps.push({q:G.prompts[G.round].id,s:0});if(G.mode==='endless')G.lives--;keep();result(null,why)};

const ends=()=>G.mode==='endless'?G.lives<1:G.round===G.prompts.length-1&&G.ps.every(q=>q.leaps.length>G.round);
const result=(l,why)=>{const p=player(),last=ends(),k=l&&tier(l.s);
 $('landed').innerHTML=(l?`<div class="row between"><h2 class="sum">${esc(title(l))}</h2><button class="go" id="next">${last?'See the whole trail':'Next'}</button></div><p class="row pop">${tagOf(l.s)}<span><b>${l.s} points.</b> ${RANKS[k].e}.</span></p>`
  :`<div class="row between"><h2 class="sum">${esc(why)}</h2><button class="go" id="next">${last?'See the whole trail':'Next'}</button></div><p>No leap this time.${G.mode==='endless'?(G.lives>1?` ${G.lives} lives left.`:G.lives?' Last life.':' That was your last life.'):''}</p>`);
 show('landed');head();$('next').onclick=advance;$('next').focus({preventScroll:true});const li=$('slots').children[p.leaps.length-1];if(li&&G.mode!=='endless')li.classList.add('pop');const up=G.prompts[G.round+1];if(up)setTimeout(()=>M.scores(up),700)};
const advance=()=>{const n=G.ps.length;
 if(n>1){if(!G.ps.every(q=>q.leaps.length>G.round)){do G.turn=(G.turn+1)%n;while(player().leaps.length>G.round);return gate()}
  G.round++;G.taken.clear();if(G.round>=G.prompts.length)return finish();G.turn=G.round%n;return gate()}
 G.round++;G.taken.clear();if(G.mode==='endless'){if(G.lives<1)return finish();const q=choose(Math.random,'all',1,G.used.slice(-200),G.fam)[0];G.prompts.push(q);G.used.push(q.id);return gate()}
 G.round>=G.prompts.length?finish():gate()};

/* ---------- the end ---------- */
const Curve=makeCurve();$('tallyNote').hidden=!Curve.on;
const SQ=['⬛','⬜','🟩','🟨','🟪','🌟'];
/* The record holds daily trails only: one entry per day, {'2026-12-31':[60,85,...]}, in 'mantlas-days'.
   Everything shown is worked out from it. Never rename, clear or change the shape of the saved 'mantlas-' entries:
   updates must keep every player's record (see CLAUDE.md, and run build/record_test.js) */
const dayBefore=k=>new Date(dayNo(k)*864e5-864e5).toISOString().slice(0,10),okDay=(k,a)=>/^\d{4}-\d\d-\d\d$/.test(k)&&k>=LAUNCH&&Array.isArray(a)&&a.length===LEAPS&&a.every(v=>RANKS.some(r=>r.at===v||v===0));
const days=()=>{const d=load('days',null);if(d)return d;
 // First visit since the record became daily only: rebuild it from the daily trails already saved here
 const o={},old=load('stats2',null)||load('stats',{});let k=old.last;for(let n=old.streak||0;k&&n>0;n--,k=dayBefore(k)){const t=load('trail-'+k,null),a=t&&(t.leaps||[]).map(l=>l.s);if(a&&okDay(k,a))o[k]=a}
 save('days',o);return o};
const tally=()=>{const d=days(),ks=Object.keys(d).filter(k=>okDay(k,d[k])).sort(),sums=ks.map(k=>d[k].reduce((a,b)=>a+b,0)),tiers=[0,0,0,0,0,0];let run=0,top=0;
 ks.forEach((k,i)=>{d[k].forEach(v=>tiers[tier(v)]++);run=i&&ks[i-1]===dayBefore(k)?run+1:1;top=Math.max(top,run)});const last=ks[ks.length-1];
 return{n:ks.length,best:Math.max(0,...sums),sum:sums.reduce((a,b)=>a+b,0),tiers,streak:last&&last>=dayKey(1)?run:0,top:Math.max(top,(load('stats2',{})||{}).top||0),d}};
// The first finish of a day is the one that counts
const record=p=>{const d=days();if(d[G.day])return;d[G.day]=p.leaps.map(l=>l.s);save('days',d);
 // Ask the browser not to clear it when space runs low. Firefox would show a question, so it isn't asked
 try{if(navigator.storage&&navigator.storage.persist&&!/firefox/i.test(navigator.userAgent))navigator.storage.persist().catch(()=>{})}catch{}};
// The record as a link, three characters a day, to open on another phone or computer
const pack=()=>{const d=tally().d,ks=Object.keys(d).filter(k=>okDay(k,d[k])).sort();if(!ks.length)return'';let o=(dayNo(ks[0])-dayNo(LAUNCH)).toString(36)+'.';for(let n=dayNo(ks[0]);n<=dayNo(ks[ks.length-1]);n++){const a=d[new Date(n*864e5).toISOString().slice(0,10)];o+=a?a.reduce((t,v)=>t*6+tier(v),0).toString(36).padStart(3,'0'):'---'}return o};
const unpack=c=>{const m=/^([0-9a-z]{1,4})\.((?:[0-9a-z]{3}|---){1,4000})$/.exec(c),o={};if(!m)return o;const end=dayNo(dayKey())+1;let n=dayNo(LAUNCH)+parseInt(m[1],36);for(let i=0;i<m[2].length&&n<=end;i+=3,n++){let v=parseInt(m[2].slice(i,i+3),36);if(!(v<6**LEAPS))continue;const a=[];for(let k=0;k<LEAPS;k++){a.unshift(RANKS[v%6].at);v=Math.floor(v/6)}o[new Date(n*864e5).toISOString().slice(0,10)]=a}return o};
// Rarest first. Long lists open 40 at a time, since some prompts have thousands of answers
const fillAnswers=(box,q,said)=>{const by={100:[],85:[],60:[],30:[],10:[]},seen=new Set();
 for(const[x,v]of[...M.scores(q)].sort((a,b)=>a[0].o-b[0].o))if(!seen.has(x.name)){seen.add(x.name);const got=said.get&&said.get(x.name);(by[got]||by[v]).push(x.name)} // your own answer stays under the score it got
 if(said.forEach)said.forEach((v,n)=>{if(n&&by[v]&&!seen.has(n))by[v].push(n)});
 for(const v of[100,85,60,30,10]){const a=by[v];if(!a.length)continue;a.sort((x,y)=>said.has(y)-said.has(x));
  const sec=document.createElement('section'),list=document.createElement('div'),btn=document.createElement('button');
  sec.innerHTML=`<h3><span class="tag t${tier(v)}">${v} ${RANKS[tier(v)].n}</span> ${num(a.length)} ${a.length===1?'answer':'answers'}</h3>`;list.className='others';btn.className='alt';let shown=0;
  const more=n=>{list.insertAdjacentHTML('beforeend',a.slice(shown,shown+n).map(x=>`<span${said.has(x)?' class="said"':''}>${esc(x)}</span>`).join(''));shown+=n;btn.hidden=shown>=a.length;btn.textContent=`Show more (${num(a.length-shown)} left)`};
  btn.onclick=()=>more(200);more(40);sec.append(list,btn);box.append(sec)}
 if(q.more)box.insertAdjacentHTML('beforeend','<p>Lesser known ones that fit count too. There are far too many to list.</p>');
 if(q.gone)box.innerHTML='<p>This question has since been retired, so its answers are no longer listed. Your score stays.</p>'};
const untilNext=()=>{const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n,h=Math.floor(m/36e5),k=Math.ceil(m%36e5/6e4);return h?`${h} hr ${k} min`:`${k} min`};
setInterval(()=>{const e=$('until');if(e&&!document.hidden)e.textContent=untilNext()},15000);
const COPY=false; // the Copy result button is switched off for now. Set to true to bring it back
const finish=async again=>{G.over=true;const one=solo(),rankd=G.ps.slice().sort((a,b)=>total(b)-total(a));const party=G.mode==='party';if(!one&&!party)G.turn=G.ps.indexOf(rankd[0]);const champ=rankd[0],p=player(),t=total(p),avg=t/p.leaps.length;head();
 const far=load('stats2',{})||{},past=days(),rest=Object.keys(past).filter(k=>k!==G.day).map(k=>past[k].reduce((a,b)=>a+b,0)),daily1=G.mode==='daily'&&G.count,kept=daily1&&past[G.day]?past[G.day].reduce((a,b)=>a+b,0):null,newBest=!again&&one&&t>0&&(G.mode==='endless'?far.runs&&t>(far.far||0):daily1&&kept===t&&rest.length>0&&t>Math.max(...rest));
 if(!again){sfx.end();if(G.mode==='endless')save('stats2',{...far,far:Math.max(far.far||0,t),runs:(far.runs||0)+1})}
 G.ps.forEach(q=>q.bug.e.classList.remove('back'));
 // Only now, with the trail over, does each prompt open up to show every answer and what it was worth
 const reveal=(q,i)=>{const l=p.leaps[i]||{};return`<details data-i="${i}"><summary><span><b>${esc(q.text)}</b>${one?`<br>${l.n?'You said '+esc(l.n):'No answer'}`:''}</span>${one?`<span class="tag t${tier(l.s||0)}">${l.s||0}</span>`:''}</summary><div class="all"></div></details>`},
  answers=(one?'<section id="curve" hidden></section>':'')+'<h2>Every possible answer</h2><p>Open a prompt to see what each answer was worth.</p><div id="answers">'+G.prompts.slice(0,p.leaps.length).map(reveal).join('')+'</div>';
 const what=G.mode==='daily'?niceDay(G.day):G.mode==='endless'?'endless':'free play',share=`Mantlas, ${what}\n${num(t)}${G.mode==='endless'?' points':' of 600'} 🌿 ${RANKS[tier(avg)].n}\n${p.leaps.slice(0,60).map(l=>SQ[tier(l.s)]).join('')}`;
 $('final').innerHTML=one?`<div class="row"><h2 class="sum">${num(t)} ${G.mode==='endless'?'points':'of 600'}</h2>${tagOf(avg)}</div>
  <p>${newBest?'<b>A new best!</b> ':''}You averaged ${Math.round(avg)} a prompt, which makes you ${/^[AEIOU]/.test(RANKS[tier(avg)].n)?'an':'a'} <b>${RANKS[tier(avg)].n}</b> mantis.</p>`.replace('an <b>Egg</b> mantis','a mantis <b>still in its egg</b>')+(G.mode==='endless'?'':`<p>${t>=600?'You crossed every land on the trail!':t>=100?`You made it to the <b>${S.LANDS[S.land(t)].name}</b>.`:'Next time, try to leave the <b>Sunset jungle</b>.'}</p>`)+`
  <div class="row"><button class="go" id="again"${G.mode==='daily'?' hidden':''}>Go again</button>${COPY?'<button class="alt" id="copy">Copy result</button>':''}<button class="${G.mode==='daily'?'go':'alt'}" id="toHome">Back to menu</button></div>
  ${kept!=null&&kept!==t?`<p>Your record keeps today’s first finish, ${kept} of 600.</p>`:''}${G.count?`<p>Next daily trail in <b id="until">${untilNext()}</b>.</p>`:''}${answers}`
 :`<h2 class="sum">${party&&champ===p?'You win the swarm!':esc(champ.name)+' wins the swarm'}</h2><table><tbody>${rankd.map(q=>`<tr><td>${esc(q.name)}</td><td><span class="others">${q.leaps.map(l=>`<span class="t${tier(l.s)}">${l.s}</span>`).join('')}</span></td><td>${num(total(q))}</td></tr>`).join('')}</tbody></table>
  <div class="row">${party&&!(P&&P.host)?`<span class="tag">${P?'Waiting for '+esc(P.ps[0].name)+' to start another':'The party has closed'}</span><button id="again" hidden></button>`:'<button class="go" id="again">Rematch</button>'}<button class="alt" id="toHome">${party&&P?'Leave the party':'Back to menu'}</button></div>${answers}`;
 show('final');$('sheet').scrollTop=0;screen('end');go(t);if(newBest)[0,350,700].forEach((d,i)=>setTimeout(()=>G&&G.over&&S.burst(t+(i-1)*8,150,34,PETALS,{v:420,g:420,life:1.9,r:9}),d+350));
 $('answers').querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open&&!d.dataset.done){d.dataset.done=1;fillAnswers(d.querySelector('.all'),G.prompts[d.dataset.i],new Map(G.ps.map(x=>x.leaps[d.dataset.i]||{}).map(l=>[l.n,l.s])))}});
 $('toHome').onclick=()=>party&&P?$('leaveBox').showModal():home();$('again').onclick=()=>party?release():!one?swarm(G.ps.map(q=>q.name)):G.mode==='endless'?endless():free(G.topic);
 // The curve is for daily trails, where everyone had the same questions. The score sent is the one on the record
 if(one&&G.mode==='daily'&&p.leaps.length===LEAPS)Curve.show($('curve'),G.day,kept??t,G.count?'today’s trail':'this trail');
 if(one&&$('copy'))$('copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(share);b.textContent='Copied'}catch{b.textContent='Copy was blocked'}};
};

/* ---------- modes ---------- */
// A saved trail, as long as its scores make sense
const trail=day=>{const s=load('trail-'+day,null);return s&&Array.isArray(s.prompts)&&Array.isArray(s.leaps)&&s.leaps.every(l=>l&&[0,10,30,60,85,100].includes(l.s))?s:null};
// If an update has dropped a question from a started trail, the leaps already made stay, and only unplayed ones are swapped
const daily=(day=dayKey(),count=true)=>{const s=trail(day);if(!s||!s.leaps.length)return start({mode:'daily',day,count,prompts:deal(day).slice(),names:['You']},null);
 const have=s.prompts.map((id,i)=>M.byId[id]||(i<s.leaps.length?{id,text:(s.texts||[])[i]||'A question from an earlier version',gone:true,pool:[],about:[]}:null)),spare=deal(day).concat(M.PROMPTS.filter(p=>p.topic==='country'&&p.wide)).filter(p=>!have.includes(p));
 start({mode:'daily',day,count,prompts:have.map(p=>p||spare.shift()),names:['You']},s)};
const free=topic=>{const seen=load('seen',[]),prompts=choose(Math.random,topic,LEAPS,seen);save('seen',seen.concat(prompts.map(p=>p.id)).slice(-90));start({mode:'free',topic,prompts,names:['You']})};
const endless=()=>{const fam={};start({mode:'endless',fam,prompts:choose(Math.random,'all',1,[],fam),names:['You']})};
const swarm=names=>{save('names',names);start({mode:'swarm',prompts:choose(Math.random),names})};
let homeBug;
const home=()=>{const back=()=>{run++;clearInterval(timer);G=null;S.clear();S.cam.cut(0);homeBug=newBug(0,COLOURS[0]);screen('home')};if(document.body.dataset.at==='home'||S.cam.x<25)back();else wipe(back);note()};
const note=()=>{if(!M.byId)return;const s=trail(dayKey()),n=s?s.leaps.length:0,d=days()[dayKey()];$('dailyNote').textContent=d?`Done today: ${d.reduce((a,b)=>a+b,0)} of 600`+(n<LEAPS?'':'. See your trail'):!n?'Six prompts, same for everyone':n<LEAPS?`Carry on from leap ${n+1}`:`Done today: ${s.leaps.reduce((t,l)=>t+l.s,0)} of 600. See your trail`};
$('daily').onclick=()=>daily();$('quit').onclick=()=>P?$('leaveBox').showModal():home();
// Endless is resting for now. Give a button the id "endless" and it works again
if($('endless'))$('endless').onclick=endless;

/* ---------- sheets ---------- */
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('tiers').innerHTML=RANKS.slice(1).map((t,i)=>`<tr><td><span class="tag t${i+1}">${t.n}</span></td><td>${t.e}</td><td>${t.at}</td></tr>`).join('');
$('kinds').innerHTML=Object.entries(TOPICS).map(([k,n],i)=>`<label><input type="radio" name="kind" value="${k}" id="k-${k}"${i?'':' checked'}><span>${n}</span></label>`).join('');

const open=id=>{$(id).showModal();$(id).scrollTop=0};$('howBtn').onclick=()=>open('how');$('free').onclick=()=>open('freeBox');
$('freeForm').onsubmit=()=>free(new FormData($('freeForm')).get('kind'));
let crew=load('names',['Ana','Ben','Chidi']);
const crewDraw=()=>{$('names').innerHTML=crew.map((n,i)=>`<label><i style="background:${COLOURS[i].m}"></i><input id="crew-${i}" maxlength="14" aria-label="Player ${i+1}" value="${esc(n)}"></label>`).join('');$('more').disabled=crew.length>5;$('less').disabled=crew.length<3};
$('names').oninput=e=>{crew[+e.target.id.slice(5)]=e.target.value};
$('more').onclick=()=>{crew.push('Player '+(crew.length+1));crewDraw()};$('less').onclick=()=>{crew.pop();crewDraw()};
$('swarmForm').onsubmit=e=>{e.preventDefault();$('swarmBox').close();swarm(crew.map((n,i)=>n.trim()||'Player '+(i+1)))};

/* ---------- online swarm ----------
   The host decides everything: who is in, which prompts, who got an answer first, and when a round ends.
   Everyone answers at the same moment on their own device, then every mantis leaps together. */
const Net=makeNet(),MAX=8,SITE='https://itaylv5.github.io/Mantlas/';
let P=null; // the party I am in: {host,net,code,me,ps:[{name,on}],state:'lobby'|'play'|'end'}
let H=null; // only on the host: {keys,ids,round,taken,got,live,timer,next}
const tidy=n=>String(n||'').replace(/\s+/g,' ').trim().slice(0,14);
const myKey=(()=>{let k=null;try{k=sessionStorage.getItem('mantlas-key')}catch{}if(!k){k=Math.random().toString(36).slice(2)+Date.now().toString(36);try{sessionStorage.setItem('mantlas-key',k)}catch{}}return k})();
const WHY={nocode:'No party has that code. Check it with whoever made the party, and make sure it is still open.',offline:'We couldn’t connect. Check your internet, then try again. Some school and work networks block online play.',old:'This browser can’t play online. Try an up-to-date Chrome, Safari, Edge or Firefox.',full:'That party is full. Eight players is the most it can hold.',started:'That party is in the middle of a game. Ask them to let you in when it ends.',version:'You and the host have different versions of Mantlas. Refresh the page on both devices, then try again.'};
// True on any real web address, whatever the site is called. False for the private preview and for a file opened from disk
const onSite=/^localhost$|^127\./.test(location.hostname)||(location.protocol==='https:'&&!/claude/.test(location.hostname)&&self===top);

/* the menu */
const swarmView=v=>{document.querySelectorAll('#swarmBox [data-view]').forEach(e=>e.hidden=e.dataset.view!==v);if(!$('swarmBox').open)$('swarmBox').showModal();$('swarmBox').scrollTop=0};
const oops=(w,view)=>{swarmView(view);$(view==='join'?'joinSay':'makeSay').textContent=(WHY[w]||WHY.offline)+(onSite?'':' Online parties only work on the Mantlas website: '+SITE)};
const busyOn=(id,on,text)=>{const b=$(id);b.disabled=on;b.textContent=text};
const drawLobby=()=>{if(!P)return;$('code').textContent=P.code;$('crowd').innerHTML=P.ps.map((p,i)=>`<li class="${p.on?'':'gone'}"><i style="background:${COLOURS[i].m}"></i><span>${esc(p.name)}</span>${i===0?'<small>Host</small>':i===P.me?'<small>You</small>':p.on?'':'<small>Left</small>'}</li>`).join('');
 const n=P.ps.filter(p=>p.on).length;$('partyGo').hidden=!P.host;$('partyGo').disabled=n<2;$('lobbySay').textContent=P.host?(n<2?'Share the code. You can start once someone joins.':`${n} players are in. Start when everyone is ready.`):`Waiting for ${P.ps[0].name} to start.`};
const lobby=()=>{swarmView('lobby');drawLobby()};
$('swarm').onclick=()=>swarmView('menu');
$('goMake').onclick=()=>{$('makeName').value=load('me','');$('makeSay').textContent='';swarmView('make');$('makeName').focus()};
const joinView=code=>{$('joinName').value=load('me','');$('joinCode').value=code||'';$('joinSay').textContent='';swarmView('join');(code?$('joinName'):$('joinCode')).focus()};
$('goJoin').onclick=()=>joinView('');
$('goLocal').onclick=()=>{crewDraw();swarmView('local')};
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>swarmView('menu'));
$('swarmBox').addEventListener('cancel',e=>{if(P&&P.state!=='play'){e.preventDefault();$('leaveBox').showModal()}});
$('leaveParty').onclick=()=>$('leaveBox').showModal();
$('leaveNo').onclick=()=>$('leaveBox').close();
$('leaveYes').onclick=()=>{$('leaveBox').close();quitParty();home()};
$('copyCode').onclick=async()=>{const t=(onSite?location.origin+location.pathname:SITE)+'#party-'+P.code;try{await navigator.clipboard.writeText(`Join my Mantlas swarm! Code ${P.code}\n${t}`);$('copyCode').textContent='Invite copied'}catch{$('copyCode').textContent='Code: '+P.code}setTimeout(()=>$('copyCode').textContent='Copy invite',2200)};
const quitParty=()=>{const p=P;P=null;if(H){clearTimeout(H.timer);clearTimeout(H.next);H=null}if(p&&p.net)p.net.close();if($('swarmBox').open)$('swarmBox').close()};

/* making a party */
$('makeForm').onsubmit=async e=>{e.preventDefault();const name=tidy($('makeName').value);if(!name)return $('makeSay').textContent='Type your name first.';save('me',name);$('makeSay').textContent='';busyOn('makeGo',true,'Making the party…');
 H={keys:[myKey],ids:[null],round:-1,taken:new Map(),got:[],live:false};
 try{const net=await Net.host({message:hear,leave:id=>{const i=H?H.ids.indexOf(id):-1;if(i>0)gone(i)}});P={host:true,net,code:net.code,me:0,ps:[{name,on:true}],state:'lobby'};lobby()}catch(w){H=null;oops(w,'make')}
 busyOn('makeGo',false,'Create party')};
const cast=m=>{P.net.all(m);take(m)};
const roll=()=>{H.ids.forEach((id,i)=>id&&P.net.send(id,{t:'lobby',code:P.code,you:i,ps:P.ps}));drawLobby()};
const gone=i=>{if(!P||!P.ps[i])return;H.ids[i]=null;if(P.state==='lobby'){P.ps.splice(i,1);H.ids.splice(i,1);H.keys.splice(i,1);return roll()}P.ps[i].on=false;cast({t:'who',ps:P.ps});if(H.live)check()};
// Messages from guests. Nothing in them is trusted: names are trimmed and answers are looked up again here
const hear=(id,m)=>{if(!P||!H)return;const i=H.ids.indexOf(id);
 if(m.t==='hello'){if(i>=0)return;const no=w=>{P.net.send(id,{t:'no',why:w});P.net.kick(id)},back=H.keys.indexOf(String(m.key));if(m.v!==M.version)return no('version');
  if(back>0&&(!P.ps[back].on||!H.ids[back])){H.ids[back]=id;P.ps[back].on=true;P.net.send(id,{t:'lobby',code:P.code,you:back,ps:P.ps});if(P.state==='play')P.net.send(id,{t:'start',prompts:G.prompts.map(q=>q.id),past:G.ps.map(p=>p.leaps),round:H.round,left:H.live&&!H.got[back]?Math.max(1,(H.until-Date.now())/1000-2):0});return cast({t:'who',ps:P.ps})}
  if(P.state==='play')return no('started');
  if(P.state==='end'){for(let k=P.ps.length-1;k>0;k--)if(!P.ps[k].on){P.ps.splice(k,1);H.ids.splice(k,1);H.keys.splice(k,1)}}
  if(P.ps.length>=MAX)return no('full');let name=tidy(m.name)||'Player';if(P.ps.some(p=>p.name===name))name=name.slice(0,12)+' '+(P.ps.length+1);
  P.ps.push({name,on:true});H.ids.push(id);H.keys.push(String(m.key).slice(0,60));beep(520,780,.16);return roll()}
 if(i<1)return;if(m.t==='bye')return gone(i);if(m.t==='answer')judge(i,m);if(m.t==='out')give(i,m.r,null)};
const tell=(i,m)=>i===0?take(m):H.ids[i]&&P.net.send(H.ids[i],m);
const judge=(i,m)=>{if(!H.live||m.r!==H.round||H.got[i])return;const q=G.prompts[H.round];let place=q.pool.filter(x=>x.name===m.n).sort((a,b)=>a.o-b.o)[0];if(!place&&q.more&&typeof m.n==='string'){if(!M.moreIn(q)&&!m.again)return void M.loadMore(q).then(()=>H&&judge(i,{...m,again:true}));}if(!place&&typeof m.n==='string')place=M.find(m.n.slice(0,80),q,new Set()).hit;if(!place)return tell(i,{t:'again',r:m.r});
 const by=H.taken.get(place.name);if(by!=null)return tell(i,{t:'beaten',r:m.r,n:place.name,by:P.ps[by].name});
 H.taken.set(place.name,i);tell(i,{t:'locked',r:m.r,n:place.name});give(i,m.r,{q:q.id,n:place.name,w:M.where(place),s:M.score(q,place)})};
const give=(i,r,l)=>{if(!H.live||r!==H.round||H.got[i])return;H.got[i]={l};cast({t:'count',r,in:P.ps.map((p,k)=>!!H.got[k])});check()};
const check=()=>{if(H.live&&P.ps.every((p,i)=>!p.on||H.got[i]))close()};
const close=()=>{if(!H.live)return;H.live=false;clearTimeout(H.timer);const last=H.round>=G.prompts.length-1;cast({t:'reveal',r:H.round,last,res:P.ps.map((p,i)=>H.got[i]&&H.got[i].l||null)});clearTimeout(H.next);H.next=setTimeout(onward,last?16000:13000)};
const onward=()=>{if(!P||!H||H.live||P.state!=='play')return;clearTimeout(H.next);H.round++;if(H.round>=G.prompts.length)return cast({t:'end'});H.taken.clear();H.got=[];H.live=true;H.until=Date.now()+(SECONDS+2.5)*1000;H.timer=setTimeout(close,(SECONDS+2.5)*1000);cast({t:'round',r:H.round})};
const release=()=>{for(let k=P.ps.length-1;k>0;k--)if(!P.ps[k].on){P.ps.splice(k,1);H.ids.splice(k,1);H.keys.splice(k,1)}
 if(P.ps.length<2){P.state='lobby';home();return lobby()}clearTimeout(H.next);H.round=-1;H.live=false;P.state='play';roll();const prompts=choose(Math.random,'all',LEAPS,load('seen',[]).concat(M.PROMPTS.filter(q=>q.pool.length<10).map(q=>q.id)));save('seen',load('seen',[]).concat(prompts.map(p=>p.id)).slice(-90));cast({t:'start',prompts:prompts.map(p=>p.id)});H.next=setTimeout(onward,3400)};
$('partyGo').onclick=release;

/* joining one */
const connect=async(code,name)=>{const net=await Net.join(code,{message:take,leave:lost});net.send({t:'hello',name,key:myKey,v:M.version});return net};
$('joinForm').onsubmit=async e=>{e.preventDefault();const name=tidy($('joinName').value),code=Net.clean($('joinCode').value);$('joinSay').textContent='';
 if(code.length!==5)return $('joinSay').textContent='A party code has five letters and numbers.';if(!name)return $('joinSay').textContent='Type your name first.';save('me',name);busyOn('joinGo',true,'Joining…');
 try{P={host:false,net:null,code,name,me:-1,ps:[],state:'lobby'};P.net=await connect(code,name)}catch(w){P=null;oops(w,'join')}busyOn('joinGo',false,'Join party')};
// The line dropped: try to slip back in before giving up
const lost=async()=>{if(!P||P.host||P.back)return;const p=P;p.back=true;flash('Connection lost. Reconnecting…');
 for(let i=0;i<4&&P===p;i++){await new Promise(r=>setTimeout(r,1200+i*1500));if(P!==p)return;try{p.net=await connect(p.code,p.name);p.back=false;flash('');return}catch(w){if(w==='nocode'&&i)break}}
 if(P!==p)return;ended()};
// The host has gone for good
const ended=()=>{const p=P;if(!p)return;const mid=p.state==='play'&&G&&G.ps[0].leaps.length;if(p.net)p.net.close();P=null;if(mid){finish();flash('The host left, so the game ended here.')}else{home();swarmView('join');$('joinSay').textContent='The party closed.'}};
let hush=0;const flash=t=>{const e=$('toast');e.textContent=t;e.hidden=!t;clearTimeout(hush);if(t&&!/Reconn/.test(t))hush=setTimeout(()=>e.hidden=true,4200)};

/* what every player's screen does with the host's messages */
const mine=()=>G&&G.mode==='party';
const board=(res)=>`<ol class="board">${G.ps.map((p,i)=>({p,i})).sort((a,b)=>total(b.p)-total(a.p)).map(({p,i})=>`<li class="${i===P.me?'me':''}${P.ps[i]&&P.ps[i].on?'':' gone'}"><i style="background:${p.c.m}"></i><b>${esc(p.name)}</b><span>${res&&res[i]?esc(res[i].n):res?'No answer':''}</span>${res?`<em class="tag t${tier(res[i]?res[i].s:0)}">${res[i]?res[i].s:0}</em>`:''}<strong>${num(total(p))}</strong></li>`).join('')}</ol>`;
const waiting=(head,ins)=>{$('landed').innerHTML=`<h2 class="sum">${esc(head)}</h2><p id="waits" class="row"></p>`;show('landed');dots(ins||[])};
const dots=ins=>{const w=$('waits');if(!w)return;const left=P.ps.filter((p,i)=>p.on&&!ins[i]);w.innerHTML=left.length?'Waiting for '+left.map(p=>`<span class="tag">${esc(p.name)}</span>`).join(''):'Everyone is in!'};
const take=async m=>{if(!P||!m)return;
 if(m.t==='closed')return P.host?0:ended();
 if(m.t==='no'){const w=m.why;quitParty();return oops(w,'join')}
 if(m.t==='lobby'||m.t==='who'){P.ps=(m.ps||[]).slice(0,MAX).map(p=>({name:tidy(p.name)||'Player',on:!!p.on}));if(m.t==='lobby'){P.me=m.you|0;P.code=Net.clean(m.code);if(P.state==='lobby')lobby()}else if(mine()&&!G.over){G.ps.forEach((p,i)=>p.bug.e.classList.toggle('away',!(P.ps[i]&&P.ps[i].on)));dots(P.ins||[])}if($('swarmBox').open)drawLobby();return}
 if(m.t==='start'){const prompts=(m.prompts||[]).map(i=>M.byId[i]);if(!prompts.length||prompts.some(q=>!q))return;P.state='play';P.ins=[];if($('swarmBox').open)$('swarmBox').close();sfx.end();
  start({mode:'party',names:P.ps.map(p=>p.name),prompts,me:P.me,past:m.past,round:m.round});if(m.left)setTimeout(()=>take({t:'round',r:m.round,left:m.left}),900);return}
 if(!mine())return;
 if(m.t==='round'){P.ins=[];P.pick=null;G.round=m.r;G.busy=false;G.taken.clear();return prompt(m.left)}
 if(m.t==='count'){P.ins=m.in||[];return dots(P.ins)}
 if(m.r!=null&&m.r!==G.round)return;
 if(m.t==='locked'){clearInterval(timer);if(bar)bar.pause();P.pick=m.n;$('answer').blur();beep(392,588,.18);return waiting('Locked in: '+m.n,P.ins)}
 if(m.t==='beaten'){G.busy=false;return say(`${m.by} got ${m.n} first. Try another!`,true)}
 if(m.t==='again'){G.busy=false;return say('The host couldn’t read that one. Try another.',true)}
 if(m.t==='reveal')return reveal(m);
 if(m.t==='end'){P.state='end';return finish()}};
const reveal=async m=>{const me=run,r=G.round,ps=G.ps,res=ps.map((_,i)=>{const l=m.res&&m.res[i];return l&&RANKS.some(x=>x.at===l.s)?{q:G.prompts[r].id,n:String(l.n).slice(0,80),w:String(l.w||'').slice(0,80),s:l.s}:null});
 clearInterval(timer);if(bar)bar.pause();$('answer').blur();G.busy=true;const own=res[P.me];$('landed').innerHTML=`<h2 class="sum">${own?esc(title(own)):'No answer this time'}</h2><p class="row"><span class="tag">In the air…</span></p>`;show('landed');
 await Promise.all(ps.map(async(p,i)=>{const l=res[i],lead=i===P.me;if(p.leaps.length>r)return;if(!l){p.bug.e.classList.add('sad');p.leaps.push({q:G.prompts[r].id,s:0});if(lead)sfx.no();return}if(!lead&&!calm)await new Promise(f=>setTimeout(f,90*i));if(me===run)await soar(p,l,lead)}));
 if(me!==run||!P)return;G.busy=false;head();
 $('landed').innerHTML=`<div class="row between"><h2 class="sum">${own?esc(title(own)):'No answer'}</h2>${P.host?`<button class="go" id="next">${m.last?'Final results':'Next prompt'}</button>`:`<span class="tag">${m.last?'Results coming up':'Next one soon'}</span>`}</div>${board(res)}`;
 show('landed');if(P.host){$('next').onclick=onward;$('next').focus({preventScroll:true})}};
const partyLeap=place=>{G.busy=true;const m={t:'answer',r:G.round,n:place.name};P.host?judge(0,m):P.net.send(m)};
const partyOut=()=>{clearInterval(timer);if(G.busy||P.pick)return;G.busy=true;$('answer').blur();sfx.no();waiting('Time ran out',P.ins);P.host?give(0,G.round,null):P.net.send({t:'out',r:G.round})};
// A link such as #party-ABCDE opens the join screen with the code filled in
const invited=()=>{const h=/^#party-([A-Za-z0-9]{5})$/.exec(location.hash);if(!h||P)return;try{history.replaceState(null,'',location.pathname+location.search)}catch{}joinView(h[1].toUpperCase())};
addEventListener('hashchange',()=>{invited();brought()});addEventListener('pagehide',()=>{if(P&&P.net)P.net.close()});

$('past').onclick=()=>{const list=[];for(let i=1;i<400;i++){const k=dayKey(i);if(k<LAUNCH)break;list.push(k)}
 $('days').innerHTML=list.map(k=>{const s=trail(k),n=s?s.leaps.length:0;return`<button class="${n>=LEAPS?'':'alt'}" data-day="${k}">${niceDay(k,{day:'numeric',month:'short'})}<small>${n>=LEAPS?s.leaps.reduce((t,l)=>t+l.s,0)+' of 600':n?'Leap '+(n+1):'Not played'}</small></button>`}).join('');
 $('pastNote').textContent=list.length?'Every trail since launch day, 30 December. These don’t count towards your streak.':'Mantlas launched on 30 December, so today’s trail is the very first. Finished days will collect here.';open('pastBox')};
$('days').onclick=e=>{const b=e.target.closest('[data-day]');if(b){$('pastBox').close();daily(b.dataset.day,false)}};
$('statBtn').onclick=()=>{const s=tally(),y=Math.max(1,...s.tiers);
 $('stats').innerHTML='<h2>Your record</h2>'+(s.n?`<div class="figs"><div><b class="big">${num(s.best)}</b>best of 600</div><div><b class="big">${Math.round(s.sum/s.n)}</b>average trail</div><div><b class="big">${s.streak}</b>day streak, best ${s.top}</div><div><b class="big">${num(s.n)}</b>daily ${s.n===1?'trail':'trails'}</div></div>
 <table><tbody>${[5,4,3,2,1,0].map(t=>`<tr><td style="width:7em">${t?RANKS[t].n:'No leap'}</td><td><div class="t${t}" style="height:21px;min-width:3px;width:${s.tiers[t]/y*100}%"></div></td><td>${s.tiers[t]}</td></tr>`).join('')}</tbody></table><p>Daily trails only, saved on this device. To add them to your phone or another computer, copy the link and open it there.</p><button class="alt" id="takeRec">Copy my record link</button>`:'<p>Finish today’s daily trail and it will show up here. Free play and Swarm don’t count.</p>')+'<button class="go" id="statClose">Close</button>';
 $('statClose').onclick=()=>$('statBox').close();if(s.n)$('takeRec').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText((onSite?location.origin+location.pathname:SITE)+'#record-'+pack());b.textContent='Link copied'}catch{b.textContent='Copy was blocked'}};open('statBox')};
// A link such as #record-0.abc brings a record from another device. It only ever adds days, never replaces one
const brought=()=>{const h=/^#record-([0-9a-z.-]+)$/.exec(location.hash);if(!h)return;try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 const got=unpack(h[1]),d=days(),fresh=Object.keys(got).filter(k=>okDay(k,got[k])&&!d[k]),n=fresh.length;$('bringText').textContent=n?`This link holds ${n} daily ${n===1?'trail':'trails'} that ${n===1?'isn’t':'aren’t'} on this device yet. Only add them if the record is yours.`:'Everything in this link is already on this device.';$('bringYes').hidden=!n;$('bringNo').textContent=n?'Not now':'Close';
 $('bringYes').onclick=()=>{const d=days();for(const k of fresh)d[k]=d[k]||got[k];save('days',d);$('bringBox').close();note();$('statBtn').click()};open('bringBox')};

measure();home();S.focus.cut(S.focus.to);S.zoom.cut(S.zoom.to);S.lift.cut(S.lift.to);
// Work out search keys a little at a time, so no answer ever stalls
const idle=window.requestIdleCallback||(f=>setTimeout(()=>f({timeRemaining:()=>6}),30));let warm=0;const heat=d=>{do for(let i=0;i<60&&warm<M.PLACES.length;i++){const x=M.PLACES[warm++];x.keys;x.loose;x.short}while(warm<M.PLACES.length&&d.timeRemaining()>3);warm<M.PLACES.length?idle(heat):idle(()=>M.index())};
M.ready=()=>{M.version=M.PROMPTS.length+'.'+M.PLACES.length;note();document.querySelectorAll('.modes button').forEach(b=>b.disabled=false);invited();brought();idle(heat);
 // Only trails played on this very device, so a record brought over by link isn't counted twice
 const d=days();Curve.catchUp(Object.keys(d).filter(k=>{const t=trail(k);return okDay(k,d[k])&&t&&t.leaps.length>=LEAPS}).map(k=>[k,d[k].reduce((a,b)=>a+b,0)]));setTimeout(S.rest,500)};
Object.assign(M,{state:()=>G,choose,deal,rng,tier,S});
}
