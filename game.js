{
const M=window.MANTLAS,$=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const num=n=>Math.round(n).toLocaleString('en-US');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('mantlas-'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('mantlas-'+k,JSON.stringify(v))}catch{}};

/* ---------- rules ---------- */
const LEAPS=6,SECONDS=30;
const RANKS=[{at:0,n:'Egg case',e:'No leap at all'},{at:10,n:'Noobie',e:'Everyone says it'},{at:30,n:'Schooler',e:'You paid attention in class'},{at:60,n:'Locked in',e:'Few people get here'},{at:85,n:'Deep mantis',e:'Hardly anyone would say it'},{at:100,n:'Ultamantis',e:'The rarest answer there is'}];
const tier=s=>{let t=0;RANKS.forEach((r,i)=>{if(s>=r.at)t=i});return t};
const tagOf=s=>`<span class="tag t${tier(s)}">${RANKS[tier(s)].n}</span>`;

/* ---------- sound ---------- */
let ac,loud=load('sound',true);
const beep=(f,to,len,type='triangle',vol=.12,wait=0)=>{if(!loud)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+wait;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len)}catch{}};
const chord=(ns,base=330,gap=.09,len=.24)=>ns.forEach((n,i)=>beep(base*2**(n/12),base*2**(n/12),len,'triangle',.13,i*gap));
const sfx={leap:s=>beep(170,320+s*6,.35+s*.012,'sine',.14),climb:i=>beep([0,392,494,587,784,1047][i],[0,392,494,587,784,1047][i],.16,'triangle',.1),land:t=>{beep(120,62,.16,'sine',.2);chord([0,3,7,10,15].slice(0,t))},ultra:()=>chord([0,4,7,11,14,19,23],392,.1,.5),no:()=>beep(150,90,.18,'square',.05),tick:()=>beep(900,880,.05,'square',.03),end:()=>chord([0,5,9,12],262,.13,.4)};
const soundLabel=()=>{$('sound').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z"/>${loud?'<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.4a8 8 0 0 1 0 11.2"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;$('sound').setAttribute('aria-label',loud?'Sound on':'Sound off');$('sound').setAttribute('aria-pressed',loud)};soundLabel();
$('sound').onclick=()=>{loud=!loud;save('sound',loud);soundLabel()};

/* ---------- choosing prompts ---------- */
const rng=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const pick=(a,r)=>a[Math.floor(r()*a.length)];
const TOPICS={all:'Everything',country:'Countries',city:'Capitals and cities',wild:'Rivers, peaks and seas',inside:'Inside one country'};
// Mostly countries, then the wider world. One country's own cities or states turn up only now and then
const choose=(r,topic='all',n=LEAPS,avoid=[],fam={})=>{
 const extra=()=>{const x=r();return x<.45?'city':x<.88?'wild':'inside'},plan=topic!=='all'?Array(n).fill(topic):n===LEAPS?['country','country','country','country',extra(),extra()]:Array.from({length:n},()=>r()<.68?'country':extra()),out=[];
 for(let i=plan.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[plan[i],plan[j]]=[plan[j],plan[i]]}
 // About every other trail holds one challenging prompt
 const tough=n===1?(r()<.12?0:-1):r()<.5?1+Math.floor(r()*(n-1)):-1;
 plan.forEach((g,i)=>{const of=(h,av)=>M.PROMPTS.filter(p=>p.topic===g&&p.hard===h&&!out.includes(p)&&!av.includes(p.id));let all=of(i===tough,avoid);if(!all.length)all=of(false,avoid);if(!all.length)all=of(false,[]);if(!all.length)all=M.PROMPTS.filter(p=>p.topic===g);
  const least=Math.min(...all.map(p=>fam[p.fam]||0)),f=pick([...new Set(all.filter(p=>(fam[p.fam]||0)===least).map(p=>p.fam))],r),p=pick(all.filter(p=>p.fam===f),r);fam[f]=(fam[f]||0)+1;out.push(p)});
 return out};
const dayKey=(back=0)=>{const d=new Date();d.setDate(d.getDate()-back);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const niceDay=(k,o={day:'numeric',month:'long',year:'numeric'})=>{const[y,m,d]=k.split('-');return new Date(y,m-1,d).toLocaleDateString('en-GB',o)};

/* ---------- the trail ---------- */
const S=makeScene($('stage'),calm);
const COLOURS=[{m:'#a5dd2f',md:'#5f9e1a',ml:'#dcf784',w:'#ff3f86'},{m:'#ff9ec4',md:'#d85a8c',ml:'#ffdcea',w:'#6b2bd9'},{m:'#ff8a3c',md:'#c4541a',ml:'#ffd0a6',w:'#0b6fd6'},{m:'#58c7f3',md:'#1f86b8',ml:'#c6eeff',w:'#ff3f86'},{m:'#c49bff',md:'#7d4fcb',ml:'#e9dcff',w:'#ff8a3c'},{m:'#f4f1e4',md:'#a9a48c',ml:'#ffffff',w:'#d8203f'}],GOLD={m:'#ffd23f',md:'#d98a12',ml:'#fff3b0',w:'#ff3f86'};
const paintBug=(b,c)=>{for(const k in c)b.e.style.setProperty('--'+k,c[k])};
const newBug=(at,c)=>{const b=S.put('bug',at,mantis());paintBug(b,c);return b};
let run=0;
const go=p=>{S.cam.to=p};
/* The scene keeps one size. Screens differ only in where the camera looks: how far along (focus), how high (lift), how close (zoom) */
const base={w:0,h:0};let kb=0,own=0,settle=0;
let typed=0;
const layout=()=>{const{w,h}=base,small=w<=760,at=document.body.dataset.at,room=small?(h<560?190:238):(h<620?178:206),de=document.documentElement.style;
 de.setProperty('--H',h+'px');de.setProperty('--kb',own+'px');de.setProperty('--z',at==='game'?(small?1.12:1):1);de.setProperty('--card',room-(small?20:26)+'px');S.size(w,Math.max(190,h-room),h);
 const feet=S.FEET*S.u;S.focus.to=at==='home'?(small?.5:.735):small?.3:.33;S.zoom.to=at==='home'?(small?1.12:2.05):small?1.12:1;
 S.lift.to=at==='home'?(small?feet-(h-document.querySelector('.card').offsetHeight-30):0):at==='end'?feet-(h*.36-46):Math.min(kb,Math.max(0,feet-(small?104:70)-152*S.u*(small?1.12:1)))};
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
const arch=`<svg viewBox="0 0 360 450"><path fill="#4a3324" d="M20 450C52 330 40 210 66 120C96 20 264 20 294 120C320 210 308 330 340 450H270C262 330 268 230 246 160C228 104 132 104 114 160C92 230 98 330 90 450Z"/><path fill="#6b4a33" d="M20 450C52 330 40 210 66 120C80 74 120 50 160 44C120 80 100 120 92 170C76 260 84 350 60 450Z"/>${[[70,110,64,'#1f7a4c'],[130,56,74,'#2c9a5e'],[222,48,78,'#1f7a4c'],[290,108,66,'#2c9a5e'],[180,30,70,'#37ab6b']].map(([x,y,r,c])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.62}" fill="${c}"/>`).join('')}${[[84,120],[150,74],[222,80],[284,128],[186,44]].map(([x,y])=>[0,72,144,216,288].map(a=>`<ellipse cx="11" rx="11" ry="7" fill="#ff5f9b" transform="translate(${x} ${y}) rotate(${a})"/>`).join('')+`<circle cx="${x}" cy="${y}" r="5" fill="#ffd23f"/>`).join('')}</svg>`;
const dress=(posts,best)=>{for(let i=1;i<=posts;i++)if(!(best!=null&&Math.abs(best-i*100)<4))S.put('post',i*100,String(i*100));if(posts===6)S.put('end',607,arch);if(best>0)S.put('best',best,'<em>Your best</em>')};

/* ---------- game ---------- */
let G=null,timer=0;
const player=()=>G.ps[G.turn],total=p=>p.leaps.reduce((s,l)=>s+l.s,0),solo=()=>G.ps.length<2;
let shown='';
const show=id=>{['ready','ask','landed','final'].forEach(x=>$(x).hidden=x!==id);if(id!==shown&&!calm)$(id).animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.2,.9,.25,1)'});shown=id};
const placeSign=(p,l)=>{const old=p.signs[p.signs.length-1];if(old)old.e.classList.add('off');const s=S.put('sign',total(p),`<em>${esc(l.n)}</em>`);s.e.style.setProperty('--pin',solo()?'#ff3f86':p.c.m);p.signs.push(s)};
const start=(o,resume)=>{
 run++;clearInterval(timer);const to=resume?resume.leaps.reduce((t,l)=>t+l.s,0):0;if(Math.abs(S.cam.x-to)>25)return wipe(()=>begin(o,resume));begin(o,resume)};
const begin=(o,resume)=>{
 run++;S.clear();
 G={mode:o.mode,topic:o.topic||'all',day:o.day,count:o.count,prompts:o.prompts,round:0,turn:0,busy:false,over:false,taken:new Set(),used:o.prompts.map(p=>p.id),fam:o.fam||{},lives:3,
  ps:o.names.map((n,i)=>({name:n,c:COLOURS[i],leaps:[],signs:[]}))};
 const st=load('stats2',{});dress(o.mode==='endless'?60:6,o.mode==='endless'?st.far||null:o.names.length<2?st.best||null:null);
 G.ps.forEach(p=>p.bug=newBug(0,p.c));
 if(resume){const p=player();for(const l of resume.leaps){p.leaps.push(l);if(l.n)placeSign(p,l)}G.round=p.leaps.length;p.bug.move(total(p));G.fresh=true}
 S.cam.cut(total(player()));screen('game');head();
 G.mode!=='endless'&&G.round>=G.prompts.length?finish(true):gate()};
const keep=()=>{if(G.mode!=='daily')return;const p=player();save('trail-'+G.day,{prompts:G.prompts.map(x=>x.id),leaps:p.leaps})};
const head=()=>{const p=player();
 $('slots').innerHTML=G.mode==='endless'?`<li class="word">${G.lives===1?'Last life':G.lives+' lives'}</li><li class="word">Prompt ${G.round+1}</li>`:G.prompts.map((_,i)=>{const l=p.leaps[i];return`<li class="${l?'t'+tier(l.s):''}${!G.over&&i===p.leaps.length&&i===G.round?' now':''}">${l?l.s:''}</li>`}).join('');
 $('total').textContent=(solo()?'':p.name+' ')+num(total(p))};

// Before the first prompt, and between swarm players, wait for a tap
const gate=()=>{const p=player();G.ps.forEach(q=>{q.bug.e.classList.toggle('back',q!==p);q.signs.forEach((s,i)=>s.e.classList.toggle('off',q!==p||i<q.signs.length-1))});S.trail.append(p.bug.e);head();
 if(solo()&&p.leaps.length&&!G.fresh)return prompt();G.fresh=false;
 show('ready');$('readyText').textContent=!solo()?`${p.name}, it’s your turn`:p.leaps.length?`Back on the trail, leap ${G.round+1}`:G.mode==='daily'?(G.count?'Today’s trail':'The trail for '+niceDay(G.day,{day:'numeric',month:'long'})):G.mode==='endless'?'How far can you get?':TOPICS[G.topic];
 $('readyGo').focus({preventScroll:true});go(total(p))};
$('readyGo').onclick=()=>{beep(1,1,.01,'sine',.0011);prompt()};
const prompt=()=>{const p=player(),q=G.prompts[G.round];show('ask');$('prompt').textContent=q.text;$('answer').value='';$('say').textContent='';$('say').className='';
 p.bug.e.classList.remove('sad');$('answer').focus({preventScroll:true});head();wind();go(total(p));setTimeout(()=>M.scores(q),60)};
let bar;
const wind=()=>{clearInterval(timer);const end=performance.now()+SECONDS*1000;let last=SECONDS;$('ask').classList.remove('hot');$('secs').textContent=SECONDS;if(bar)bar.cancel();
 bar=$('clock').firstElementChild.animate([{transform:'none'},{transform:'scaleX(0)'}],{duration:SECONDS*1000,fill:'forwards'});
 timer=setInterval(()=>{const left=(end-performance.now())/1000,s=Math.ceil(left);if(left<=0)return miss('Time ran out');if(s<last){last=s;$('secs').textContent=s;if(s<=5){$('ask').classList.add('hot');sfx.tick()}}},100)};
const say=(t,bad)=>{const e=$('say');e.textContent=t;e.className=bad?'bad':'';if(bad){sfx.no();$('form').classList.remove('shake');void $('form').offsetWidth;$('form').classList.add('shake');$('answer').select()}};
const used=()=>new Set([...G.taken,...player().leaps.filter(l=>l.n).map(l=>l.n)]);

$('form').onsubmit=e=>{e.preventDefault();if(!G||G.busy||$('ask').hidden)return;const text=$('answer').value.trim();if(!text)return;
 const r=M.find(text,G.prompts[G.round],used());
 if(r.hit)return leap(r.hit);
 if(r.taken)return say(`${r.taken.name} is already taken. Try another.`,true);
 if(r.other)return say(`${r.other.name} is real, but it doesn’t fit this prompt.`,true);
 say(`We can’t find “${text}” for this prompt. Check the spelling or try another.`,true)};
// One leap per answer: crouch, fly, land. Its length is the score, and the nickname climbs on the way
const PETALS=['#ff5f9b','#ffd23f','#dcf784','#ff9a3c'],DUST=['#e8b77a','#f7dcb0'];
const fly=(p,from,s,onStep)=>new Promise(done=>{const me=run,b=p.bug,H=Math.min(70+s*2,Math.max(55,S.FEET-152*S.zoom.x-(base.w<=760?200:166)/S.u)),D=.5+s*.0195,CROUCH=.2;
 if(calm){b.move(from+s,0);go(from+s);onStep(from+s,0,s);return done(true)}
 const sh=S.put('shadow',from);let t=-CROUCH,up=false,down=false;b.e.classList.remove('sad');
 const hook=dt=>{if(me!==run){S.hooks.delete(hook);return done(false)}t+=dt;
  if(t<0){const k=Math.sin(Math.PI/2*(1+t/CROUCH));b.sy=1-.26*k;b.sx=1+.12*k;b.rot=7*k;b.move(from);return}
  if(!up){up=true;b.e.classList.add('fly');sfx.leap(s);S.burst(from-1,4,10,DUST,{flat:1,v:200,g:40,life:.55,r:8,puff:1,o:.7,wide:60})}
  const e=Math.min(1,t/D);
  if(e<1){const x=from+s*e,h=4*H*e*(1-e),k=Math.max(0,1-t*5);b.sy=1+.16*k;b.sx=1-.08*k;b.rot=-19+31*e;b.move(x,h);sh.move(x);go(x);onStep(x,h,Math.round(s*e));if(s*e>=60&&Math.random()<dt*40)S.burst(x-3,h+50,1,s>85?['#fff3b0','#ffd23f']:['#dcf784','#fff6c4'],{v:50,g:90,life:.8,r:5});return}
  if(!down){down=true;b.e.classList.remove('fly');b.rot=0;go(from+s);sh.drop();S.burst(from+s,4,16,DUST,{flat:1,v:280,g:40,life:.7,r:10,puff:1,o:.75,wide:90});if(s>=85)S.burst(from+s,70,s===100?70:26,PETALS,{v:s===100?460:320,g:460,life:s===100?1.8:1.3,r:9});onStep(from+s,0,s);done(true)}
  const q=t-D,k=Math.exp(-8*q)*Math.cos(21*q)*.3;b.sy=1-k;b.sx=1+k*.5;if(q>.7){b.sy=b.sx=1;S.hooks.delete(hook)}b.move(from+s)};
 S.hooks.add(hook)});
const leap=async place=>{const p=player(),q=G.prompts[G.round],from=total(p),s=M.score(q,place);clearInterval(timer);if(bar)bar.pause();G.busy=true;$('answer').blur();
 const l={q:q.id,n:place.name,w:M.where(place),s};G.taken.add(place.name);
 const meter=S.put('meter',from,'<b></b><span class="tag"></span>'),n=meter.e.firstChild,t=meter.e.lastChild;t.hidden=true;
 $('landed').innerHTML=`<div class="row between"><h2 class="sum">${esc(title(l))}</h2><button class="go" style="visibility:hidden">Next</button></div><p class="row"><span class="tag">In the air…</span></p>`;show('landed');let seen=0;
 const ok=await fly(p,from,s,(x,h,v)=>{meter.move(x,h);if(n.textContent===String(v))return;n.textContent=v;$('total').textContent=(solo()?'':p.name+' ')+num(from+v);
  const k=tier(v);if(k!==seen){seen=k;t.hidden=!k;t.className='tag t'+k;t.textContent=RANKS[k].n;if(!calm)t.animate([{transform:'scale(.5)'},{transform:'scale(1.25)'},{transform:'none'}],{duration:260});if(k===5){paintBug(p.bug,GOLD);sfx.ultra()}else if(k)sfx.climb(k)}});if(!ok)return;
 p.leaps.push(l);keep();placeSign(p,l);if(s<100)sfx.land(tier(s));G.busy=false;result(l);
 setTimeout(()=>{meter.e.classList.add('out');setTimeout(()=>meter.drop(),400);paintBug(p.bug,p.c)},s===100?2600:1500)};
const title=l=>l.n+(l.w&&!l.n.includes(l.w)?', '+l.w:'');
const miss=why=>{clearInterval(timer);sfx.no();$('answer').blur();player().bug.e.classList.add('sad');player().leaps.push({q:G.prompts[G.round].id,s:0});if(G.mode==='endless')G.lives--;keep();result(null,why)};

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
const SQ=['⬛','⬜','🟩','🟨','🟪','🌟'];
const record=p=>{const s=load('stats2',null)||(o=>({n:0,best:0,sum:0,tiers:[0,0,0,0,0,0],streak:o.streak||0,last:o.last,top:o.top||0}))(load('stats',{})),t=total(p);
 p.leaps.forEach(l=>s.tiers[tier(l.s)]++);
 if(G.mode==='endless'){s.far=Math.max(s.far||0,t);s.runs=(s.runs||0)+1}else{s.n++;s.sum+=t;s.best=Math.max(s.best,t)}
 if(G.mode==='daily'&&G.count&&s.last!==G.day){s.streak=s.last===dayKey(1)?(s.streak||0)+1:1;s.last=G.day;s.top=Math.max(s.top||0,s.streak)}else if(G.count&&!s.streak)s.streak=1;
 save('stats2',s)};
// Rarest first. Long lists open 40 at a time, since some prompts have thousands of answers
const fillAnswers=(box,q,said)=>{const by={100:[],85:[],60:[],30:[],10:[]},seen=new Set();
 for(const[x,v]of[...M.scores(q)].sort((a,b)=>a[0].o-b[0].o))if(!seen.has(x.name)){seen.add(x.name);by[v].push(x.name)}
 for(const v of[100,85,60,30,10]){const a=by[v];if(!a.length)continue;a.sort((x,y)=>said.has(y)-said.has(x));
  const sec=document.createElement('section'),list=document.createElement('div'),btn=document.createElement('button');
  sec.innerHTML=`<h3><span class="tag t${tier(v)}">${v} ${RANKS[tier(v)].n}</span> ${num(a.length)} ${a.length===1?'answer':'answers'}</h3>`;list.className='others';btn.className='alt';let shown=0;
  const more=n=>{list.insertAdjacentHTML('beforeend',a.slice(shown,shown+n).map(x=>`<span${said.has(x)?' class="said"':''}>${esc(x)}</span>`).join(''));shown+=n;btn.hidden=shown>=a.length;btn.textContent=`Show more (${num(a.length-shown)} left)`};
  btn.onclick=()=>more(200);more(40);sec.append(list,btn);box.append(sec)}};
const finish=async again=>{G.over=true;const one=solo(),rankd=G.ps.slice().sort((a,b)=>total(b)-total(a));if(!one)G.turn=G.ps.indexOf(rankd[0]);const p=player(),t=total(p),avg=t/p.leaps.length;head();
 const before=load('stats2',{}),newBest=!again&&one&&t>0&&t>(G.mode==='endless'?before.far||0:before.best||0)&&(before.n||before.runs);
 if(!again){sfx.end();if(one)record(p)}
 G.ps.forEach(q=>{q.bug.e.classList.remove('back');q.signs.forEach(s=>s.e.classList.toggle('off',q!==p))});
 // Only now, with the trail over, does each prompt open up to show every answer and what it was worth
 const reveal=(q,i)=>{const l=p.leaps[i]||{};return`<details data-i="${i}"><summary><span><b>${esc(q.text)}</b>${one?`<br>${l.n?'You said '+esc(l.n):'No answer'}`:''}</span>${one?`<span class="tag t${tier(l.s||0)}">${l.s||0}</span>`:''}</summary><div class="all"></div></details>`},
  answers='<h2>Every possible answer</h2><p>Open a prompt to see what each answer was worth.</p><div id="answers">'+G.prompts.slice(0,p.leaps.length).map(reveal).join('')+'</div>';
 const what=G.mode==='daily'?niceDay(G.day):G.mode==='endless'?'endless':'free play',share=`Mantlas, ${what}\n${num(t)}${G.mode==='endless'?' points':' of 600'} 🌿 ${RANKS[tier(avg)].n}\n${p.leaps.slice(0,60).map(l=>SQ[tier(l.s)]).join('')}`;
 $('final').innerHTML=one?`<div class="row"><h2 class="sum">${num(t)} ${G.mode==='endless'?'points':'of 600'}</h2>${tagOf(avg)}</div>
  <p>${newBest?'<b>A new best!</b> ':''}You averaged ${Math.round(avg)} a prompt, which makes you ${/^[AEIOU]/.test(RANKS[tier(avg)].n)?'an':'a'} <b>${RANKS[tier(avg)].n}</b> mantis.</p>`.replace('Deep mantis</b> mantis','Deep mantis</b>').replace('Ultamantis</b> mantis','Ultamantis</b>').replace('a <b>Locked in','a <b>locked-in').replace('an <b>Egg case</b> mantis','a mantis <b>still in its egg case</b>')+`
  <div class="row"><button class="go" id="again">${G.mode==='daily'?'Free play':'Go again'}</button><button class="alt" id="copy">Copy result</button><button class="alt" id="toHome">Title screen</button></div>
  ${G.count?'<p>A new daily trail starts at midnight.</p>':''}${answers}`
 :`<h2 class="sum">${esc(p.name)} wins the swarm</h2><table><tbody>${rankd.map(q=>`<tr><td>${esc(q.name)}</td><td><span class="others">${q.leaps.map(l=>`<span class="t${tier(l.s)}">${l.s}</span>`).join('')}</span></td><td>${num(total(q))}</td></tr>`).join('')}</tbody></table>
  <div class="row"><button class="go" id="again">Rematch</button><button class="alt" id="toHome">Title screen</button></div>${answers}`;
 show('final');$('sheet').scrollTop=0;screen('end');go(t);if(newBest)[0,350,700].forEach((d,i)=>setTimeout(()=>G&&G.over&&S.burst(t+(i-1)*8,150,34,PETALS,{v:420,g:420,life:1.9,r:9}),d+350));
 $('answers').querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open&&!d.dataset.done){d.dataset.done=1;fillAnswers(d.querySelector('.all'),G.prompts[d.dataset.i],new Set(G.ps.map(x=>(x.leaps[d.dataset.i]||{}).n)))}});
 $('toHome').onclick=home;$('again').onclick=()=>!one?swarm(G.ps.map(q=>q.name)):G.mode==='endless'?endless():free(G.mode==='daily'?'all':G.topic);
 if(one)$('copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(share);b.textContent='Copied'}catch{b.textContent='Copy was blocked'}};
};

/* ---------- modes ---------- */
// A saved trail counts only while its prompts and its fixed scores still exist
const trail=day=>{const s=load('trail-'+day,null);return s&&s.prompts.every(i=>M.byId[i])&&s.leaps.every(l=>[0,10,30,60,85,100].includes(l.s))?s:null};
const daily=(day=dayKey(),count=true)=>{const s=trail(day),ok=!!s;start({mode:'daily',day,count,prompts:ok?s.prompts.map(i=>M.byId[i]):choose(rng('mantlas trail '+day)),names:['You']},ok?s:null)};
const free=topic=>{const seen=load('seen',[]),prompts=choose(Math.random,topic,LEAPS,seen);save('seen',seen.concat(prompts.map(p=>p.id)).slice(-90));start({mode:'free',topic,prompts,names:['You']})};
const endless=()=>{const fam={};start({mode:'endless',fam,prompts:choose(Math.random,'all',1,[],fam),names:['You']})};
const swarm=names=>{save('names',names);start({mode:'swarm',prompts:choose(Math.random),names})};
let homeBug;
const home=()=>{const back=()=>{run++;clearInterval(timer);G=null;S.clear();S.cam.cut(0);homeBug=newBug(0,COLOURS[0]);screen('home')};if(document.body.dataset.at==='home'||S.cam.x<25)back();else wipe(back);
 const s=trail(dayKey()),n=s?s.leaps.length:0;$('dailyNote').textContent=!n?'Six prompts, the same for everyone today':n<LEAPS?`Carry on from leap ${n+1}`:`Done today: ${s.leaps.reduce((t,l)=>t+l.s,0)} of 600. See your trail`};
$('daily').onclick=()=>daily();$('quit').onclick=home;$('endless').onclick=endless;

/* ---------- sheets ---------- */
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('tiers').innerHTML=RANKS.slice(1).map((t,i)=>`<tr><td><span class="tag t${i+1}">${t.n}</span></td><td>${t.e}</td><td>${t.at}</td></tr>`).join('');
$('kinds').innerHTML=Object.entries(TOPICS).map(([k,n],i)=>`<label><input type="radio" name="kind" value="${k}" id="k-${k}"${i?'':' checked'}><span>${n}</span></label>`).join('');
const room=()=>{const k=new FormData($('freeForm')).get('kind');$('freeNote').textContent=`${M.PROMPTS.filter(p=>(k==='all'||p.topic===k)).length} prompts to draw from.`};$('freeForm').onchange=room;
$('howBtn').onclick=()=>$('how').showModal();$('free').onclick=()=>{room();$('freeBox').showModal()};
$('freeForm').onsubmit=()=>free(new FormData($('freeForm')).get('kind'));
let crew=load('names',['Ana','Ben','Chidi']);
const crewDraw=()=>{$('names').innerHTML=crew.map((n,i)=>`<label><i style="background:${COLOURS[i].m}"></i><input id="crew-${i}" maxlength="14" aria-label="Player ${i+1}" value="${esc(n)}"></label>`).join('');$('more').disabled=crew.length>5;$('less').disabled=crew.length<3};
$('names').oninput=e=>{crew[+e.target.id.slice(5)]=e.target.value};
$('more').onclick=()=>{crew.push('Player '+(crew.length+1));crewDraw()};$('less').onclick=()=>{crew.pop();crewDraw()};
$('swarm').onclick=()=>{crewDraw();$('swarmBox').showModal()};
$('swarmForm').onsubmit=()=>swarm(crew.map((n,i)=>n.trim()||'Player '+(i+1)));
$('past').onclick=()=>{$('days').innerHTML=Array.from({length:30},(_,i)=>dayKey(i+1)).map(k=>{const s=trail(k),n=s?s.leaps.length:0;return`<button class="${n>=LEAPS?'':'alt'}" data-day="${k}">${niceDay(k,{day:'numeric',month:'short'})}<small>${n>=LEAPS?s.leaps.reduce((t,l)=>t+l.s,0)+' of 600':n?'Leap '+(n+1):'Not played'}</small></button>`}).join('');$('pastBox').showModal()};
$('days').onclick=e=>{const b=e.target.closest('[data-day]');if(b){$('pastBox').close();daily(b.dataset.day,false)}};
$('statBtn').onclick=()=>{const s=load('stats2',null),y=s&&Math.max(1,...s.tiers);
 $('stats').innerHTML='<h2>Your record</h2>'+(s?`<div class="figs"><div><b class="big">${num(s.best)}</b>best of 600</div><div><b class="big">${s.n?Math.round(s.sum/s.n):0}</b>average trail</div><div><b class="big">${s.streak||0}</b>day streak, best ${s.top||0}</div><div><b class="big">${num(s.far||0)}</b>furthest endless run</div></div>
 <table><tbody>${[5,4,3,2,1,0].map(t=>`<tr><td style="width:7em">${t?RANKS[t].n:'No leap'}</td><td><div class="t${t}" style="height:22px;border-radius:6px;min-width:3px;width:${s.tiers[t]/y*100}%"></div></td><td>${s.tiers[t]}</td></tr>`).join('')}</tbody></table><p>Kept in this browser only.</p>`:'<p>Nothing yet. Finish a trail and your best score, streak and nicknames will show up here.</p>')+'<button class="go">Close</button>';
 $('stats').querySelector('button').onclick=()=>$('statBox').close();$('statBox').showModal()};

$('count').textContent=`${num(M.PROMPTS.length)} prompts, ${num(Math.floor(M.PLACES.length/1000)*1000)}+ places. `;
document.querySelectorAll('.modes button').forEach(b=>b.disabled=false);measure();home();S.focus.cut(S.focus.to);S.zoom.cut(S.zoom.to);S.lift.cut(S.lift.to);
// Work out search keys a little at a time, so no answer ever stalls
const idle=window.requestIdleCallback||(f=>setTimeout(f,30));let warm=0;const heat=()=>{for(let i=0;i<900&&warm<M.PLACES.length;i++){const x=M.PLACES[warm++];x.keys;x.loose}warm<M.PLACES.length?idle(heat):idle(()=>M.index())};idle(heat);
Object.assign(M,{state:()=>G,choose,rng,tier,S});
}
