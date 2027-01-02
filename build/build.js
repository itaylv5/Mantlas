// Builds ../atlas.js, every place and prompt list in the game.
// Usage: node build.js <Natural Earth .geojson folder> <all-the-cities module> <world-countries countries.json>
// Sources: Natural Earth (public domain), GeoNames via all-the-cities (CC BY 4.0),
// mledoze/countries (ODbL) for borders, languages, currencies and areas, and the hand-written lists here.
const fs=require('fs'),path=require('path');
const [,,NE,ATC,WC]=process.argv,here=__dirname;
const ne=f=>JSON.parse(fs.readFileSync(path.join(NE,f+'.geojson'))).features.map(f=>({p:Object.fromEntries(Object.entries(f.properties).map(([k,v])=>[k.toLowerCase(),v])),g:f.geometry}));
const txt=f=>fs.readFileSync(path.join(here,f),'utf8').split('\n').filter(l=>l&&!l.startsWith('# aliases'));
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ø/g,'o').replace(/ł/g,'l').replace(/ı/g,'i').replace(/đ/g,'d').replace(/ß/g,'ss').replace(/æ/g,'ae').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
const r1=n=>Math.round(n*10)/10,clamp=(v,a,b)=>Math.max(a,Math.min(b,Math.round(v)));
const clean=s=>s.replace(/[\/|~;]/g,' ').replace(/\s+/g,' ').trim();
// Obscurity runs from 10 (everyone says it) to 99
const TIER=[0,15,36,55,74,91];
// Cross-checked fame and oddness, made by fame.py
const FAME=JSON.parse(fs.readFileSync(path.join(here,'fame.json')));
// How often a name is written in English, as an obscurity. A name that is also an everyday word (Nice, Split, Orange) can't be trusted, so it only counts when the other evidence agrees
const byWord=(names,rest)=>{const z=Math.max(...names.map(n=>FAME.zipf[norm(n)]||0)),o=Math.max(8,96-17*z);return o<rest-24?rest-8:o};

/* ---- countries ---- */
const fix={SDS:'SSD',KOS:'XKX',PSX:'PSE'},c50={};
for(const f of ne('ne_50m_admin_0_countries'))c50[fix[f.p.adm0_a3]||f.p.adm0_a3]=f.p;
const wc={};for(const c of JSON.parse(fs.readFileSync(WC)))wc[c.cca3==='UNK'?'XKX':c.cca3]=c;
const alias={};txt('extra.txt').forEach(l=>{const[k,v]=l.split('=');alias[k]=v.split('/')});
const tags={},tag=(c,t)=>(tags[c]=tags[c]||new Set()).add(t);
txt('tags.txt').forEach(l=>{const[t,...c]=l.split(' ');if(!/^b[A-Z]/.test(t))c.forEach(x=>tag(x,t))});
const facts=txt('facts.txt').map(l=>{const[id,fam,text,list]=l.split('|');list.split(' ').forEach(c=>tag(c,id));return[id,fam,text]});
const cont={Africa:'af',Asia:'as',Europe:'eu','North America':'na','South America':'sa',Oceania:'oc'};
const contFix={MDV:'as',MUS:'af',SYC:'af',TUV:'oc'},both={RUS:'as',TUR:'eu',CYP:'eu'};
const seen={},contOf={};for(const l of txt('countries.txt')){const[t,...cs]=l.split(' ');cs.forEach((c,i)=>{if(!seen[c])seen[c]=TIER[t]-7+Math.round(14*i/cs.length)})}
const PALIAS={GBR:['England'],LKA:['Ceylon'],IRL:['Republic of Ireland','Eire'],IRN:['Persia'],THA:['Siam'],KHM:['Kampuchea'],BLZ:['British Honduras'],BLR:['Belorussia','White Russia'],ZWE:['Rhodesia'],BEN:['Dahomey'],BFA:['Upper Volta']};
const countries=[];
for(const c in seen){const p=c50[c],w=wc[c];if(!w)console.log('no country facts',c);
 const n=[...(alias[c]||[p.name_long||p.name]),...(PALIAS[c]||[])],k=contFix[c]||cont[p.continent];tag(c,k);if(both[c])tag(c,both[c]);contOf[c]=[k,both[c]].filter(Boolean);seen[c]=Math.round(FAME.country[c]??seen[c]);
 const pop=p?p.pop_est:11000;if(pop<1e6)tag(c,'small');if(pop>1e8)tag(c,'big');
 const cur=Object.values(w.currencies||{}).map(x=>x.name.toLowerCase()).join(' ');for(const m of['dollar','pound','peso','dinar','rupee','shilling','franc'])if(cur.includes(m)&&c!=='ZWE')tag(c,'cur-'+m);if(/kron|krón|korun/.test(cur))tag(c,'cur-krone');
 const lang=Object.values(w.languages||{});if(lang.includes('English'))tag(c,'lang-en');if(lang.includes('Arabic')&&c!=='ISR')tag(c,'lang-ar');
 if(w.area<1000)tag(c,'tiny');
 countries.push([n.map(clean).join('/'),seen[c],c,[...new Set([...contOf[c],...tags[c]])].join(' '),r1(w.latlng[0]),r1(w.latlng[1]),(w.borders||[]).map(b=>b==='UNK'?'XKX':b).filter(b=>seen[b]).join(' '),Math.round(w.area),pop])}

/* ---- towns and cities: Natural Earth names first, GeoNames for the long tail ---- */
const a2={};for(const c in wc)a2[wc[c].cca2]=c;a2.XK='XKX';
const famous={};txt('cityfame.txt').forEach(l=>{const t=+l[0];l.slice(2).split('|').forEach(part=>{
 const m=/^(New York|Los Angeles|San Francisco|Las Vegas|Washington, D\.C\.|Mexico City|Rio de Janeiro|Sao Paulo|Buenos Aires|Cape Town|Tel Aviv-Yafo|New Delhi|Hong Kong|San Diego|The Hague|St\. Petersburg|New Orleans|San Antonio|San Jose|Salt Lake City|Kansas City|St\. Louis|Abu Dhabi|Ho Chi Minh City|Kuala Lumpur|Gold Coast)(?: (.*))?$/.exec(part);
 (m?[m[1],...(m[2]||'').split(' ')]:part.split(' ')).filter(Boolean).forEach(n=>famous[norm(n)]=t)})});
const calias={};txt('cityalias.txt').forEach(l=>{const[k,v]=l.split('=');calias[norm(k)]=v});
const isCap={ZAF:['pretoria','cape town','bloemfontein'],MMR:['naypyidaw'],CIV:['yamoussoukro'],TZA:['dodoma'],BEN:['porto novo'],BDI:['gitega'],LKA:['sri jawewardenepura kotte','sri jayawardenepura kotte','colombo'],BOL:['la paz','sucre'],PSE:['ramallah','east jerusalem']};
const twin={queenstown:'NZL',cambridge:'GBR',perth:'AUS',halifax:'CAN',granada:'ESP',valencia:'ESP',cork:'IRL',medina:'SAU',hyderabad:'IND','san jose':'USA',oxford:'GBR',bristol:'GBR',alexandria:'EGY',santiago:'CHL',georgetown:'GUY',portland:'USA',darwin:'AUS',wellington:'NZL',birmingham:'GBR',manchester:'GBR',florence:'ITA',athens:'GRC',vienna:'AUT',naples:'ITA',nice:'FRA',galway:'IRL',verona:'ITA',lyon:'FRA',porto:'PRT',columbus:'USA',phoenix:'USA',rome:'ITA',paris:'FRA',london:'GBR',dublin:'IRL',berlin:'DEU',moscow:'RUS',lisbon:'PRT',milan:'ITA',madrid:'ESP',barcelona:'ESP',toronto:'CAN',vancouver:'CAN',sydney:'AUS',melbourne:'AUS',cairo:'EGY',lima:'PER',havana:'CUB',edinburgh:'GBR',venice:'ITA',odessa:'UKR',memphis:'USA',cleveland:'USA',leeds:'GBR',belfast:'GBR',glasgow:'GBR',cardiff:'GBR',geneva:'CHE',warsaw:'POL',adelaide:'AUS',hamburg:'DEU',dresden:'DEU',frankfurt:'DEU','san antonio':'USA'};
const CA={'01':'AB','02':'BC','03':'MB','04':'NB','05':'NL','07':'NS','08':'ON','09':'PE','10':'QC','11':'SK','12':'YT','13':'NT','14':'NU'},AU={'01':'ACT','02':'NSW','03':'NT','04':'QLD','05':'SA','06':'TAS','07':'VIC','08':'WA'};
const admOf=(iso,a)=>iso==='USA'?a:iso==='CAN'?CA[a]:iso==='AUS'?AU[a]:iso==='GBR'&&/^(ENG|SCT|WLS|NIR)$/.test(a)?a:'';
// Russia and Turkey sit on two continents, so their towns carry a side: e for Europe, a for Asia, both on the line itself
const along=(line,v)=>{for(let i=1;i<line.length;i++)if(v<=line[i][0]){const[a,b]=line[i-1],[c,d]=line[i];return b+(d-b)*Math.max(0,(v-a)/(c-a))}return line[line.length-1][1]};
const STRAIT=[[25,40],[26.2,40.03],[26.39,40.17],[26.44,40.25],[26.62,40.36],[26.75,40.46],[27.4,40.6],[27.5,40.8],[28.9,40.95]],BOSPHORUS=[[40.9,28.985],[41,28.995],[41.03,29.01],[41.05,29.035],[41.08,29.057],[41.12,29.07],[41.17,29.07],[41.22,29.12]]; // longitude to latitude, then latitude to longitude
const URALS=[[51.8,58.6],[53,58.9],[54,59],[55,59.5],[56,59.7],[57,60],[58,59.6],[60,59.3],[64,59.7],[66,62.5],[68,66],[69.5,65]];
const sideOf=t=>{if(t.iso==='TUR')return norm(t.names[0])==='istanbul'?'ea':t.la>along(STRAIT,t.lo)&&t.lo<along(BOSPHORUS,t.la)?'e':'a';
 if(t.iso!=='RUS')return'';if(t.la<51.9)return t.lo<53||t.lo<0&&t.lo>-30?'e':t.lo<60?'ea':'a';const d=t.lo<-100?99:t.lo-along(URALS,t.la);return d<-.4?'e':d<.25?'ea':'a'};
const word={},towns=[],grid={},cell=(la,lo)=>Math.floor(la)+','+Math.floor(lo);
const near=(iso,la,lo)=>{const o=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const t of grid[iso+cell(la+a,lo+b)]||[])o.push(t);return o};
const addTown=t=>{towns.push(t);const k=t.iso+cell(t.la,t.lo);(grid[k]=grid[k]||[]).push(t)};
for(const f of ne('ne_10m_populated_places_simple')){const p=f.p;if(/station|historic/i.test(p.featurecla)||!p.name)continue;const iso=fix[p.adm0_a3]||p.adm0_a3,k=norm(p.nameascii||p.name);
 const cap=seen[iso]&&(isCap[iso]?isCap[iso].includes(k):p.featurecla==='Admin-0 capital');
 const names=(calias[k]||clean(p.name)).split('/');if(p.nameascii)names.push(clean(p.nameascii));if(p.namealt&&!calias[k])names.push(...p.namealt.split(/[|,\/]/).map(s=>s.trim()).filter(s=>s.length>2&&!s.includes('(')));
 addTown({names,iso,la:p.latitude,lo:p.longitude,pop:p.pop_max,cap:!!cap,adm:'',ne:1})}
const D=(a,b,c,d)=>Math.hypot(a-c,(b-d)*Math.cos(a*Math.PI/180))*111;
const geo=require(ATC).filter(c=>c.population>=1000&&a2[c.country]&&!/PPLX|PPLH|PPLQ|PPLW|PPLCH/.test(c.featureCode)).sort((a,b)=>b.population-a.population);
let merged=0;
for(const c of geo){const iso=a2[c.country],[lo,la]=c.loc.coordinates,k=norm(c.name);if(!k)continue;const adm=admOf(iso,c.adminCode)||'';
 const around=near(iso,la,lo),same=around.find(t=>D(la,lo,t.la,t.lo)<40&&t.names.some(n=>norm(n)===k))||around.find(t=>t.ne&&!t.geo&&D(la,lo,t.la,t.lo)<9&&t.pop>1e5&&c.population>t.pop*.25&&c.population<t.pop*3&&norm(t.names[0])[0]===k[0]);
 if(same){merged++;if(!same.geo){same.geo=1;same.adm=adm;if(same.pop<c.population)same.pop=c.population}if(!same.names.some(n=>norm(n)===k))same.names.push(clean(c.name));continue}
 if(c.population<((contOf[iso]||[])[0]==='eu'&&!/GBR|IRL/.test(iso)?2500:/GBR|IRL|USA|CAN|AUS|NZL/.test(iso)?1000:1500))continue;
 addTown({names:[clean(calias[k]?calias[k].split('/')[0]:c.name),...(calias[k]||'').split('/').slice(1)],iso,la,lo,pop:c.population,cap:false,adm,geo:1})}
towns.sort((a,b)=>b.pop-a.pop);const first={};
for(const t of towns){const ks=t.names.map(norm),k=ks.find(x=>famous[x]&&!first[x]&&(!twin[x]||twin[x]===t.iso)),co=seen[t.iso]||70;
 let o=12+(7.2-Math.log10(Math.max(t.pop,1500)))*20+(co-15)*.12;if(/CHN|IND|BRA|IDN|NGA|PAK|BGD/.test(t.iso))o+=12;if(/USA|GBR/.test(t.iso))o-=4;
 const cc=(wc[t.iso]||{}).cca2,alts=Math.max(0,...ks.map(x=>FAME.alt[cc+'|'+x]||0)),many=Math.max(8,94-13*Math.log2(1+alts)),lead=ks.find(x=>FAME.zipf[x]&&!word[x]);if(lead)ks.forEach(x=>word[x]=1);
 // Size, how many languages have a name for it, and how often it is written about. Only the biggest place of a name gets the credit for the name
 o=.4*o+.36*many+.24*(lead?byWord(t.names,(o+many)/2):Math.max(o,many));
 o=Math.max(o,t.cap?16:26);if(t.cap)o=.55*o+.45*co;if(k){first[k]=1;o=famous[k]===1?Math.min(o,12+Object.keys(first).length*.05):Math.min(o,.5*o+14)}
 if(ks.includes('bloemfontein'))o=74;t.o=clamp(o,10,97);
 t.f=(t.cap?'C':'')+(t.pop>=1e6?'M':'')+(t.la>60?'N':'')+(t.la<-34.65?'S':t.la<0?'s':'')+(Math.abs(t.la)<4.5?'Q':'')+(t.la>48.87?'n':'')+(Math.abs(t.la)<23.4?'t':'')+sideOf(t)}
const by={};for(const t of towns)(by[t.iso]=by[t.iso]||[]).push([[...new Map(t.names.filter(Boolean).map(n=>[norm(n)||n,n])).values()].join('/'),t.o,t.f,t.adm].join('~').replace(/~+$/,''));
const missing=countries.map(c=>c[2]).filter(c=>!towns.some(t=>t.cap&&t.iso===c));console.log('towns',towns.length,'merged',merged,'no capital',missing.join());
const terr={HKG:'Hong Kong',PRI:'Puerto Rico',GRL:'Greenland'};
const other=Object.fromEntries(Object.keys(by).filter(c=>!seen[c]).map(c=>[c,(c50[c]&&c50[c].name_long)||(wc[c]&&wc[c].name.common)||'']));

/* ---- states, provinces, regions ---- */
const adm1=ne('ne_10m_admin_1_states_provinces'),inside=(x,y,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[d,e]=r[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const rings=g=>(g.type==='Polygon'?[g.coordinates]:g.coordinates).map(p=>p[0]);
const REG=JSON.parse(fs.readFileSync(path.join(here,'regions.json')));const regions=[],regionPrompts=[];
const boost={tibet:22,bavaria:14,goa:22,tuscany:12,sicily:12,normandy:12,brittany:14,catalonia:14,andalusia:16,corsica:14,hokkaido:22,okinawa:24,kyoto:22,tasmania:16,queensland:14,kerala:20,punjab:16,rajasthan:26,kashmir:20,chechnya:26,xinjiang:26,sichuan:16,hong:20,crimea:20,quebec:12,'british columbia':14,yukon:40,nunavut:44,'northwest territories':42,newfoundland:36,'nova scotia':28,siberia:20,provence:14,burgundy:20,saxony:20,sardinia:18,lombardy:20,umbria:26,galicia:22,'basque country':20,tyrol:20,zurich:18,geneva:18,'canary islands':14,'balearic islands':22,'yucatan':22,chiapas:28,oaxaca:28,'baja california':24,jalisco:28,'free state':30,'kwazulu natal':28,limpopo:30,gauteng:24,'western cape':20,patagonia:20,bali:12,sumatra:20,amazonas:26,bahia:28,hiroshima:20,nagasaki:22,fukushima:18,osaka:16,flanders:20,holland:12,ulster:20,lapland:18,'south australia':14,'western australia':14,'new south wales':11,'victoria':11,'northern territory':16,'australian capital territory':30};
for(const R of REG){const fs_=adm1.filter(f=>(fix[f.p.adm0_a3]||f.p.adm0_a3)===R.iso&&!(R.not&&new RegExp(R.not,'i').test(f.p.name_en||f.p.name||''))&&(!R.type||new RegExp(R.type,'i').test(f.p.type_en||'')));const m=new Map();
 for(const f of fs_){let n=R.by==='region'?f.p.region:(f.p.name_en||f.p.name);if(!n)continue;n=n.replace(/ (Prefecture|Voivodeship|Governorate|Oblast|County|Region|Province)$/,'').replace(/^(Province of|Canton of|Region of|State of|Emirate of) /,'');if(R.iso==='NGA')n=n.replace(/ State$/,'');
  const e=m.get(n)||{n,al:new Set(),pop:0};if(R.by!=='region'){for(const a of[f.p.name,f.p.name_en,f.p.woe_name,...(f.p.name_alt||'').split('|')])if(a&&a.length>2)e.al.add(clean(a))}
  const rs=rings(f.g).map(r=>{let x0=999,x1=-999,y0=999,y1=-999;r.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});return{r,x0,x1,y0,y1}});
  for(const t of towns)if(t.iso===R.iso&&rs.some(q=>t.lo>=q.x0&&t.lo<=q.x1&&t.la>=q.y0&&t.la<=q.y1&&inside(t.lo,t.la,q.r)))e.pop+=t.pop;m.set(n,e)}
 for(const[k,v]of Object.entries(R.rename||{})){const e=m.get(k);if(e){m.delete(k);const[n,...al]=v.split('/');e.al.add(k);al.forEach(a=>e.al.add(a));e.n=n;m.set(n,e)}else console.log('rename?',R.iso,k,[...m.keys()].join())}
 const list=[...m.values()].sort((a,b)=>b.pop-a.pop),id='rg-'+R.iso+(R.by?'r':'');
 list.forEach((e,i)=>{const o=R.fame&&R.fame[e.n]?TIER[R.fame[e.n]]:boost[norm(e.n)]||clamp((R.base||28)+(90-(R.base||28))*i/(list.length-1||1),12,95);regions.push([[e.n,...[...e.al].filter(a=>norm(a)!==norm(e.n))].join('/'),o,R.iso,id])});
 for(const[n,o]of R.add||[])regions.push([n,o,R.iso,id]);
 regionPrompts.push([id,R.text,R.iso]);if(process.env.V)console.log(id,list.length,list.map(e=>e.n).join(', '))}
const adm=[],admSeen=new Set(),byIso={};for(const f of adm1){const c=fix[f.p.adm0_a3]||f.p.adm0_a3;if(seen[c]&&!(c==='RUS'&&/crimea|sevastopol/i.test(f.p.name_en||f.p.name||'')))(byIso[c]=byIso[c]||[]).push(f)}
const townsOf={};for(const t of towns)(townsOf[t.iso]=townsOf[t.iso]||[]).push(t);
for(const c in byIso){if(c==='USA'||byIso[c].length<3)continue;const m=new Map();
 for(const f of byIso[c]){let n=f.p.name_en||f.p.name;if(!n||/^(none|null)$/i.test(n)||n.length<3)continue;n=clean(n).replace(/ (Prefecture|Voivodeship|Governorate|Oblast|County|Region|Province|Department|District|Division|Municipality|Emirate|Parish|Canton|Raion|State)$/i,'').replace(/^(Province of|Canton of|Region of|State of|Emirate of|Department of|Republic of|Governorate of) /i,'');
  const e=m.get(n)||{n,al:new Set(),pop:0};for(const a of[f.p.name,f.p.name_en,f.p.woe_name,...(f.p.name_alt||'').split('|')])if(a&&a.length>2)e.al.add(clean(a));
  for(const r of rings(f.g)){let x0=999,x1=-999,y0=999,y1=-999;for(const[x,y]of r){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}for(const t of townsOf[c]||[])if(t.lo>=x0&&t.lo<=x1&&t.la>=y0&&t.la<=y1&&inside(t.lo,t.la,r))e.pop+=t.pop}m.set(n,e)}
 const list=[...m.values()].sort((a,b)=>b.pop-a.pop);list.forEach((e,i)=>adm.push([[e.n,...[...e.al].filter(a=>norm(a)&&norm(a)!==norm(e.n))].slice(0,5).join('/'),clamp(boost[norm(e.n)]||(20+seen[c]*.42+42*i/(list.length-1||1)),12,97),c]))}
const st={};txt('states.txt').forEach(l=>l.slice(2).split('|').forEach((s,i,a)=>st[s]=TIER[+l[0]]-5+Math.round(10*i/a.length)));
for(const s in st){regions.push([s,st[s],'USA','rg-USA']);adm.push([s,st[s],'USA'])}regionPrompts.push(['rg-USA','Name a US state','USA']);

/* ---- rivers, peaks, seas and the rest ---- */
const strip=s=>norm(s).replace(/\b(the|river|lake|loch|lago|lac|mount|mt|mountains?|range|island|islands|isle|isles|of|sea|desert|strait|straits|gulf|bay|ocean|channel|saint|st|ozero|mts|ra|cerro|monte|mont|gora|volcan|volcaan|volcano|vulkan|jebel|jabal|djebel|pico|pic|nevado|pik|punta|puig|peak|gunung)\b/g,' ').replace(/\s+/g,' ').trim()||norm(s);
const nature={river:[],peak:[],volcano:[],range:[],desert:[],island:[],lake:[],sea:[],strait:[],gulf:[],plateau:[]},have={};let kind;
for(const l of txt('nature.txt')){if(l[0]==='#'){kind=l.slice(2);continue}
 const[n,la,lo,t]=l.split('|'),e={names:n.split('/'),la:+la,lo:+lo,o:TIER[t],c:new Set()};nature[kind].push(e);have[kind]=have[kind]||{};e.names.forEach(a=>have[kind][strip(a)]=e)}
const land=ne('ne_50m_admin_0_countries').filter(f=>f.p.adm0_a3!=='ATA').map(f=>({a:fix[f.p.adm0_a3]||f.p.adm0_a3,r:rings(f.g).map(r=>{let x0=999,x1=-999,y0=999,y1=-999;r.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});return{r,x0,x1,y0,y1}})}));
const inLand=(lo,la)=>{for(const l of land)for(const q of l.r)if(lo>=q.x0&&lo<=q.x1&&la>=q.y0&&la<=q.y1&&inside(lo,la,q.r))return l.a;return''};
const nearest=(lo,la)=>{let k='',d0=1e9;for(const l of land)for(const q of l.r)for(const[x,y]of q.r){const d=Math.hypot(y-la,(x-lo)*Math.cos(la*Math.PI/180));if(d<d0){d0=d;k=l.a}}return d0<12?k:''};
const mainPart=g=>{if(!g)return null;let b=null;const v=a=>{if(!a||!a.length||!a[0].length)return;if(typeof a[0][0]==='number'){if(!b||a.length>b.length)b=a}else a.forEach(v)};
 if(g.type==='Point')return g.coordinates;v(g.type==='LineString'?[g.coordinates]:g.coordinates);if(!b)return null;if(/Line/.test(g.type))return b[b.length>>1];
 let x0=999,x1=-999,y0=999,y1=-999;b.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});return[(x0+x1)/2,(y0+y1)/2]};
const allPts=g=>{const o=[];const v=a=>{if(!a||!a.length)return;if(typeof a[0]==='number')o.push(a);else a.forEach(v)};if(g)v(g.coordinates);return o};
const skip=/^(Garagum|Qizilqum|Taklimakan|Desierto de Atacama|Big Bend|Punjab|Caatingas|Betpaqdala|Saint Lawrence River|Estrecho de Mag|Ronne Ent|Inner Sea|St\. Marys River|Appalachian M|Caucasus M|Sherman Basin|Hall Basin|Barsakelmes)/i;
const full=s=>s&&s.replace(/\u0000/g,'').replace(/\bRa\.?$/,'Range').replace(/\bMts?\.?$/,'Mountains').replace(/\bIs\.$/,'Islands').replace(/\bI\.$/,'Island').replace(/^Is\. /,'Islas ').replace(/^I\. /,'Isla ').replace(/^S\. /,'South ').replace(/^N\. /,'North ').replace(/^CORD\. /i,'Cordillera ');
const title=s=>s===s.toUpperCase()?s.toLowerCase().replace(/(^|[\s\-])(\S)/g,(m,a,b)=>a+b.toUpperCase()).replace(/ (Of|The|And|De|Del|La) /g,m=>m.toLowerCase()):s;
const gulfT={};txt('gulfs.txt').forEach(l=>{const[g,q]=l.split('|');gulfT[norm(g)]=+q});
const add=(kind,f,name)=>{name=full(name);if(!name||skip.test(name)||/canal|drain|^\?|unnamed|reservoir$|branch$/i.test(name))return;const h=have[kind]=have[kind]||{},k=strip(name);if(k.length<2)return;const at=mainPart(f.g);if(!at)return;
 let e=h[k];if(!e){let o=clamp(66+4*(f.p.scalerank||0)+(f.p.min_zoom||0)*.6,70,97);if(kind==='gulf')for(const g in gulfT)if(norm(name).includes(g))o=TIER[gulfT[g]];
  e=h[k]={names:[title(clean(name))],la:at[1],lo:at[0],o,c:new Set()};for(const a of(f.p.name_alt||f.p.namealt||'').split(/[|,\/;]/).concat(f.p.name_en||''))if(a.trim().length>2&&norm(a)&&!e.names.some(n=>norm(n)===norm(a)))e.names.push(title(clean(full(a))));nature[kind].push(e)}
 if(kind==='river'||kind==='lake'||kind==='range'){const pts=allPts(f.g),step=Math.max(1,Math.floor(pts.length/40));for(let i=0;i<pts.length;i+=step){const c=inLand(pts[i][0],pts[i][1]);if(c)e.c.add(c)}}};
for(const f of ne('ne_10m_rivers_lake_centerlines').filter(f=>/River/.test(f.p.featurecla)).sort((a,b)=>(a.p.scalerank||9)-(b.p.scalerank||9)))add('river',f,f.p.name_en||f.p.name);
for(const f of ne('ne_10m_lakes'))add('lake',f,f.p.name);
const P={'Range/mtn':'range',Desert:'desert',Island:'island','Island group':'island',Plateau:'plateau',Plain:'plateau',Basin:'plateau',Lowland:'plateau'};
for(const f of ne('ne_10m_geography_regions_polys'))if(P[f.p.featurecla])add(P[f.p.featurecla],f,f.p.name);
for(const f of ne('ne_10m_geography_regions_points'))if(/^island/.test(f.p.featurecla))add('island',f,f.p.name);
for(const f of ne('ne_10m_geography_regions_elevation_points'))if(/mountain/.test(f.p.featurecla)&&!nature.volcano.some(v=>v.names.some(a=>strip(a)===strip(f.p.name||''))))add('peak',f,f.p.name);
const M={sea:'sea',bay:'gulf',gulf:'gulf',strait:'strait',channel:'strait'};
for(const f of ne('ne_10m_geography_marine_polys'))if(M[f.p.featurecla])add(M[f.p.featurecla],f,f.p.name);
const contAll={};for(const c in c50)contAll[c]=contOf[c]||[cont[c50[c].continent]].filter(Boolean);
for(const k in nature){for(const e of nature[k])e.o=clamp(e.o+Math.max(-9,Math.min(9,.35*(byWord(e.names,e.o)-e.o))),10,97);
 nature[k].sort((a,b)=>a.o-b.o);nature[k]=nature[k].map(e=>{if(!e.c.size||!/river|lake|range/.test(k)){const c=inLand(e.lo,e.la)||nearest(e.lo,e.la);if(c)e.c.add(c)}
 const t=new Set();for(const c of e.c){if(c==='RUS')t.add(e.lo>60||e.lo<-100?'as':'eu');else if(c==='TUR')t.add('as');else if(c==='EGY')t.add('af');else if(c==='KAZ'&&e.lo>52)t.add('as');else(contAll[c]||[]).forEach(x=>t.add(x))}if(e.la<-60){t.clear();t.add('an')}
 return[e.names.join('/'),e.o,[...t].join(' '),[...e.c].join(' '),r1(e.la),r1(e.lo)]})}

/* ---- hand lists ---- */
const lists=[];let cur;for(const l of txt('lists.txt')){if(l[0]==='@'){const[id,group,kind,text]=l.slice(1).split('|');cur={id,group,kind,text,items:[]};lists.push(cur);continue}const t=+l[0],a=l.slice(2).split(';').map(s=>s.trim()).filter(Boolean);a.forEach((n,i)=>cur.items.push([n,clamp(TIER[t]-6+12*i/a.length,10,97)]))}

console.log({countries:countries.length,towns:towns.length,regions:regions.length,adm:adm.length,...Object.fromEntries(Object.entries(nature).map(([k,v])=>[k,v.length])),...Object.fromEntries(lists.map(l=>[l.id,l.items.length]))});
const rows=a=>'[\n'+a.map(r=>JSON.stringify(r)).join(',\n')+'\n]';
for(const r of regions.concat(adm))r[1]=clamp(r[1]+Math.max(-9,Math.min(9,.35*(byWord(r[0].split('/'),r[1])-r[1]))),10,97);
fs.writeFileSync(path.join(here,'../atlas.js'),`// Generated by build/build.js. Do not edit by hand.
// Town and city data: GeoNames (CC BY 4.0) and Natural Earth (public domain). Country facts: mledoze/countries (ODbL).
// Every row starts with its names (first is shown, all are accepted) and an obscurity from 10 to 99.
window.ATLAS={
countries:${rows(countries)},
other:${JSON.stringify(other)},
facts:${rows(facts)},
// how surprising each country is as an answer to a fact, 0 to 100. See build/odd.txt and build/fame.py
odd:${JSON.stringify(FAME.odd)},
regions:${rows(regions)},
regionPrompts:${rows(regionPrompts)},
adm:${rows(adm)},
nature:{${Object.entries(nature).map(([k,v])=>k+':'+rows(v)).join(',\n')}},
lists:${rows(lists)},
// one string per country, one town per line: names~obscurity~flags~state
towns:{${Object.entries(by).map(([c,v])=>c+':`\n'+v.join('\n').replace(/[`\\$]/g,"'")+'`').join(',\n')}}
};
`);
console.log((fs.statSync(path.join(here,'../atlas.js')).size/1e6).toFixed(2)+' MB');
