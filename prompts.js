// Turns the atlas into prompts, matches typed answers and scores how rare they are.
window.MANTLAS = Object.assign(window.MANTLAS || {}, (() => {
const A=window.ATLAS;
const plain=/^[\x00-\x7f]*$/,norm=s=>(plain.test(s)?s.toLowerCase():s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ø/g,'o').replace(/ł/g,'l').replace(/ı/g,'i').replace(/đ/g,'d').replace(/ð/g,'d').replace(/þ/g,'th').replace(/ß/g,'ss').replace(/æ/g,'ae').replace(/œ/g,'oe')).replace(/&/g,' and ').replace(/['’‘`ʻ]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^st /,'saint ').replace(/ st /g,' saint ').replace(/^mt /,'mount ').replace(/^ft /,'fort ');
const GENERIC=/\b(the|river|lake|loch|lough|lago|lac|laguna|ozero|mount|mountains?|mtn|range|ra|peak|cerro|monte|mont|gora|gunung|volcan|volcano|vulkan|jebel|jabal|djebel|pico|pic|nevado|pik|island|islands|isle|isles|isla|islas|ile|iles|of|sea|desert|strait|straits|gulf|bay|channel|state|city|province|region|county|prefecture|department|canton|republic|national|park|np|waterfalls?|falls|castle|palace|chateau|fort|fortress|bridge|stadium|arena|museum|gallery|peninsula|canal|airport|international|plateau|borough|empire|london borough)\b/g;
const strip=s=>{const n=norm(s);return n.replace(GENERIC,' ').replace(/\s+/g,' ').trim()||n};

// The everyday short form of a long town name: Rio (de Janeiro), Kingston (upon Hull), Antigua (Guatemala).
// Only cuts at a joining word or the country's own name, and never leaves a bare "San" or "Port"
const JOIN=/^(.+?) (?:de|del|della|dello|di|do|da|dos|das|du|des|d|l|la|le|les|el|en|am|an|der|ob|im|in|bei|upon|on|under|by|the|near|next|of|sur|sous|nad|na|pod|nell|nella|aan|den)(?: .+)$/,BARE=/^(san|santa|santo|saint|sao|villa|vila|ville|ciudad|cidade|pueblo|puerto|port|porto|punta|ponta|playa|praia|campo|monte|mount|cabo|cape|barra|boca|rio|la|le|el|los|las|les|bad|new|old|nova|nuevo|nueva|north|south|east|west|great|little|upper|lower|city|town|villanueva|vilanova|castel|castello|chateau|pont|fort|isla|ile|mas|puerta|casa|casas|lac|lago|lagoa|laguna|pointe|point|villar|fuente|pozo|colonia|lomas|quinta|alto|alta|santa maria|san juan|city)$/;
const shorts=(name,iso)=>{const k=norm(name),o=[],c=CNAME[iso]&&norm(CNAME[iso]),m=JOIN.exec(k);if(m&&m[1].length>2&&(!BARE.test(m[1])||k==='rio de janeiro'))o.push(m[1]);if(c&&k.endsWith(' '+c)&&k.length>c.length+3){const x=k.slice(0,-c.length-1);if(!BARE.test(x))o.push(x)}return o};

/* ---- places. Search keys are worked out on first use, since there are tens of thousands ---- */
class Place{
 constructor(kind,names,o,x){this.kind=kind;this.names=names;this.o=o;this.id=PLACES.length;if(x)Object.assign(this,x);PLACES.push(this)}
 get raw(){return this.names[0]}
 get name(){return this._n??=label(this.kind,this.raw)}
 get keys(){return this._k??=[...new Set([...this.names,this.name].map(norm))]}
 get loose(){return this._l??=[...new Set(this.names.map(strip))]}
 get short(){return this._s??=this.kind==='town'?this.names.flatMap(n=>shorts(n,this.iso)):[]}
 // First letter, without working out the whole search key for names that start plainly
 get first(){return this._i??=/^[a-z]/i.test(this.raw)?this.raw[0].toLowerCase():this.flat[0]}
 get flat(){return this._f??=norm(this.raw).replace(/ /g,'')}
}
const PLACES=[],KIND={};const put=(kind,names,o,x)=>{const p=new Place(kind,names.split('/'),o,x);(KIND[kind]=KIND[kind]||[]).push(p);return p};
const straitOf=/^(Gibraltar|Dover|Hormuz|Malacca|Magellan|Messina|Bonifacio|Otranto|Belle Isle|Juan de Fuca|Tiran)$/,isStrait=/^(Bering|Denmark|Davis|Hudson|Bass|Cook|Torres|Sunda|Lombok|Makassar|Taiwan|Korea|Tsugaru|Palk|Kerch|Menai)$/;
const label=(kind,n)=>{
 if(kind==='lake'&&/^[A-Z][a-z]+$|^Issyk Kul$|^Great (Bear|Slave)$/.test(n)&&n!=='Windermere')return n==='Issyk Kul'?n:/^Great/.test(n)?n+' Lake':'Lake '+n;
 if(kind==='desert'&&/^(Mojave|Atacama|Arabian|Sonoran|Antarctic|Arctic|Great Victoria|Great Sandy|Simpson|Gibson|Tanami|Thar|Syrian|Patagonian|Chihuahuan|Great Basin|Nubian|Libyan|Tabernas|Chalbi|Sechura)$/.test(n))return n+' Desert';
 if(kind==='sea'){if(/^(Marmara|Azov|Okhotsk)$/.test(n))return'Sea of '+n;if((/^\w+$/.test(n)&&!/Kattegat|Skagerrak/.test(n))||n==='East Siberian')return n+' Sea'}
 if(kind==='strait'){if(straitOf.test(n))return'Strait of '+n;if(isStrait.test(n))return n+' Strait'}
 if(kind==='uspark'||kind==='wpark')return/Park|Reef|Broads|Forest$|Trossachs/.test(n)?n:n+' National Park';
 if(kind==='range'&&/^[A-Z][a-z]+$/.test(n)&&/^(Jura|Taurus|Zagros|Altai|Kunlun|Hoggar|Tibesti)$/.test(n))return n+' Mountains';
 return n};
const CNAME={...A.other},CONTS={},THE=/^(United|Netherlands|Philippines|Bahamas|Gambia|Maldives|Czech R|Dominican R|Central African|Republic|DR Congo|Solomon|Marshall|Comoros|Seychelles|Vatican|Isle of|Cayman|Falkland|Faroe|British|US Virgin|Turks|Cook|Northern Mar|Aland|Åland)/;
const the=n=>THE.test(n)?'the '+n:n;
/* Corrections, from reading every list. The rule: what an ordinary atlas or quiz would say. A country sits on one
   continent, except Russia, Turkey and Cyprus, which people put on either */
const OFF={balkans:'TUR',arabpen:'IRQ JOR',eu10:'KAZ AZE',eu:'KAZ AZE GEO ARM',noneu:'KAZ AZE GEO ARM',as:'EGY',mideast:'CYP',eaf:'ZMB ZWE',pacific:'FRA',atlantic:'CHL',indian:'BHR EGY ERI IRQ ISR JOR KWT QAT SAU SDN SGP',capbig:'ISR',orth:'BIH',exiber:'BLZ',flagcross:'AND PRT',small:'DJI',
 eeur:'ALB AUT BIH HRV DEU EST XKX LVA LTU MNE MKD SRB SVN'},
 ON={redwhite:'LVA','lang-en':'BDI',nolanguage:'BDI',onestar:'CPV IND ARG DJI GRD DMA LCA WSM YEM KEN AUS',capbig:'FSM',muslim:'CIV GNB',exiber:'MAR LKA','cur-dollar':'FSM ZWE',flagcross:'MDA',sasia:'AFG BGD BTN IND MDV NPL PAK LKA'};
const FIXTAGS={};for(const t in OFF)for(const c of OFF[t].split(' '))(FIXTAGS[c]=FIXTAGS[c]||[]).push([t,0]);for(const t in ON)for(const c of ON[t].split(' '))(FIXTAGS[c]=FIXTAGS[c]||[]).push([t,1]);
// People in 2025, in thousands: World Bank. The older figures in atlas.js are only used for places missing here
const PEOPLE={};for(const x of 'AFG43844 AGO39040 ALB2350 AND83 ARE11513 ARG45851 ARM3087 ATG94 AUS27611 AUT9207 AZE10244 BDI14390 BEL11919 BEN14814 BFA24075 BGD175687 BGR6430 BHR1603 BHS403 BIH3140 BLR9083 BLZ423 BOL12582 BRA212812 BRB283 BRN466 BTN797 BWA2562 CAF5513 CAN41652 CHE9088 CHL19860 CHN1406585 CIV32712 CMR29879 COD112832 COG6484 COL53426 COM883 CPV527 CRI5153 CUB10937 CYP1371 CZE10913 DEU83522 DJI1184 DMA66 DNK6009 DOM11520 DZA47435 ECU18290 EGY118366 ERI3607 ESP49359 EST1365 ETH135472 FIN5644 FJI933 FRA68997 FSM114 GAB2593 GBR69502 GEO3936 GHA35064 GIN15100 GMB2822 GNB2250 GNQ1938 GRC10369 GRD117 GTM18688 GUY836 HND11006 HRV3875 HTI11906 HUN9514 IDN285721 IND1463866 IRL5475 IRN92418 IRQ47021 ISL392 ISR10123 ITA58943 JAM2837 JOR11521 JPN123367 KAZ20844 KEN57532 KGZ7343 KHM17848 KIR136 KNA47 KOR51685 KWT4865 LAO7873 LBN5849 LBR5731 LBY7459 LCA180 LIE41 LKA21756 LSO2363 LTU2889 LUX686 LVA1853 MAR38431 MCO38 MDA2377 MDG32741 MDV530 MEX131947 MHL36 MKD1821 MLI25199 MLT581 MMR54851 MNE623 MNG3573 MOZ35632 MRT5315 MUS1244 MWI22216 MYS35978 NAM3093 NER27918 NGA237528 NIC7008 NLD18087 NOR5611 NPL29618 NRU12 NZL5325 OMN5495 PAK255220 PAN4571 PER34577 PHL116787 PLW18 PNG10763 POL36415 PRK26571 PRT11406 PRY7013 PSE5414 QAT2873 ROU19042 RUS143513 RWA14569 SAU36974 SDN51662 SEN18932 SGP6111 SLB839 SLE8820 SLV6366 SMR34 SOM19655 SRB6550 SSD12189 STP240 SUR640 SVK5414 SVN2133 SWE10597 SWZ1256 SYC123 SYR25732 TCD21004 TGO8592 THA71620 TJK10787 TKM7619 TLS1419 TON104 TTO1368 TUN12349 TUR85879 TUV9 TZA70546 UGA51385 UKR38980 URY3385 USA341785 UZB37053 VCT100 VEN28517 VNM101599 VUT335 WSM219 XKX1584 YEM41774 ZAF64747 ZMB21914 ZWE16951'.split(' '))PEOPLE[x.slice(0,3)]=+x.slice(3)*1e3;
for(const[n,o,c,t,la,lo,b,area,oldPop]of A.countries){const pop=PEOPLE[c]||oldPop;CNAME[c]=n.split('/')[0];const tags=new Set(t.split(' '));for(const[x,on]of FIXTAGS[c]||[])on?tags.add(x):tags.delete(x);CONTS[c]=[...tags].filter(k=>/^(af|as|eu|na|sa|oc)$/.test(k));put('country',n,o,{iso:c,tags,la,lo,area,pop,nb:new Set(b?b.split(' ').filter(x=>!(c==='LKA'&&x==='IND'||c==='IND'&&x==='LKA')):[])})}
// The map data gives these small places a whole region's population
const NOTBIG=new Set(['BudtaPHL','MalingaoPHL','SaiduPAK','DadonghaiCHN','IkareNGA','CilacapIDN']);
for(const c in A.towns)for(const line of A.towns[c].trim().split('\n')){const[n,o,f='',st='']=line.split('~');put('town',n.replace(/,?\s*[\u0600-\u06ff][\u0600-\u06ff\s]*$/,'')||n,+o,{iso:c,f:f.includes('M')&&NOTBIG.has(n.split('/')[0]+c)?f.replace('M',''):f,st})}
for(const[n,o,c,id]of A.regions)put('region',n,o,{iso:c,list:id});
for(const[n,o,c]of A.adm)if(!/KEN|NPL/.test(c))put('adm',n,/^(Victoria|Denmark|Capital|Nacional|Northeastern)$/.test(n.split('/')[0])&&c!=='AUS'?78:o,{iso:c}); // small regions that only share a famous name
// The map data dropped some letters. The old spelling still works as an answer
const RESPELL={Glma:'Glomma/Glåma',Pnuco:'Pánuco',ngermanlven:'Ångermanälven',Skelleftelven:'Skellefteälven',Tornelven:'Torneälven/Torne',Mlzes:'Rivière aux Mélèzes/Mélèzes','Grande Rivire de la Baleine':'Grande Rivière de la Baleine/Great Whale',Klarlven:'Klarälven','Motala strm':'Motala ström','Chirrip del Atlntico':'Chirripó del Atlántico',Purificacin:'Purificación','Pend Orielle':'Pend Oreille',Mosel:'Moselle','Zapadnaya Dvina':'Daugava','Severnaya Dvina':'Northern Dvina',Sane:'Saône',Mio:'Miño',Zncara:'Záncara',Vavau:'Vavaʻu','Reg Nuur':'Üüreg Nuur','Kiz?lirmak':'Kızılırmak','Byk Menderes':'Büyük Menderes','Gta lv':'Göta älv','Lule lv':'Lule älv','Stora Lule lv':'Stora Lule älv',Hvannadalshnkur:'Hvannadalshnúkur','Ro Grande de Santiago':'Río Grande de Santiago','Ro Grande de Matagalpa':'Río Grande de Matagalpa','Santa Mara':'Santa María','Solomon Isands':'Solomon Islands','Mariana Isands':'Mariana Islands','Inarijrvi':'Inarijärvi','Lake Inarijrvi':'Lake Inarijärvi','Embalse de Entrepeas':'Embalse de Entrepeñas','Presa Nezahualcyotl':'Presa Nezahualcóyotl','Presa Manuel vila Camacho':'Presa Manuel Ávila Camacho',Galdhpiggen:'Galdhøpiggen','South Nevada':'Sierra Nevada, Spain/Sierra Nevada','Masif des Bongos':'Massif des Bongos','Läna‘i':'Lanai','Ryükyü Islands':'Ryukyu Islands','Mahäna Nadï':'Mahanadi','Sarïr Kalanshiyu ar Ramli al Kabi':'Calanshio Sand Sea',Lomond:'Loch Lomond','Lake Lomond':'Loch Lomond'};
const respell=(n,k)=>n.split('/').map(x=>k==='strait'&&x==='Florida'?'Straits of Florida/Florida Strait/Florida':k==='strait'&&x==='Mozambique'?'Mozambique Channel/Mozambique':RESPELL[x]?RESPELL[x]+'/'+x:/ (Mts|Arch) ?\.$/.test(x)?x.replace(/ Mts ?\.$/,' Mountains').replace(/ Arch ?\.$/,' Archipelago')+'/'+x:/ Kli$/.test(x)?x.replace(/Kli$/,'Köli')+'/'+x:x).join('/');
for(const k in A.nature)for(const[n,o,t,c,la,lo]of A.nature[k])put(k,respell(n,k),o,{tags:new Set(t.split(' ')),in:new Set(c?c.split(' '):[]),la,lo});
// The map data names some places twice, such as Corsica and Corse. The better known one keeps every spelling
{const SAME={river:'Minho=Miño,Corantijn=Courantyne,R. des Outaouais=Ottawa,Rhein=Rhine,Firat=Euphrates,Dicle=Tigris,Dnepre=Dnieper,Drau=Drava,Yenisey=Yenisei,Huang=Yellow,Nu=Salween,Shiquan=Indus,Bénoué=Benue,Amazonas=Amazon,Al Furat=Euphrates,Irrawaddy Delta=Irrawaddy',lake:'South Aral Sea=Aral Sea,North Aral Sea=Aral Sea,Khovsgol=Khövsgöl Nuur',range:'Appennini=Apennines,Ruwenzori Range=Rwenzori,Altay Mountains=Altai,Queen Maude Mountains=Queen Maud Mountains',peak:'Kanchenjunga=Kangchenjunga',island:'Cheju Island=Jeju,Hawaiian Islands=Hawaii'},NOT={lake:/^(Kaliningradskiy Zaliv|Georgian Bay|McLeod Bay|North Channel|Whitefish Bay)$/,plateau:/^Península Ibérica$/,island:/^(Labrador|Nova Scotia|Rifstangi|Darien Gap|Pelopónnisos)$/,range:/^(Calabria|Vatnajökull)$/,river:/^(Iliamna Lake Outlet|Hindiyah Channel|Ferenc Csatorna)$/};
 for(const k in A.nature){const main=new Map(),keep=[],to=new Map((SAME[k]||'').split(',').filter(Boolean).map(x=>x.split('=')));
  for(const p of KIND[k].slice().sort((a,b)=>a.o-b.o)){if(NOT[k]&&NOT[k].test(p.raw))continue;const ks=[...new Set(p.names.map(n=>norm(n).replace(/ /g,'')))].filter(n=>n!=='fingerlakes');let m=to.has(p.raw)?keep.find(q=>q.raw===to.get(p.raw)):null;
   if(!m&&k!=='river')for(const x of ks){const q=main.get(x);if(q&&q.la!=null&&Math.hypot(q.la-p.la,(q.lo-p.lo)*Math.cos(q.la/57.3))<(k==='range'?6:2.5)){m=q;break}}
   if(m){for(const n of p.names)if(!m.names.includes(n))m.names.push(n);continue}
   keep.push(p);for(const x of ks)if(!main.has(x))main.set(x,p)}
  const ok=new Set(keep);KIND[k]=KIND[k].filter(p=>ok.has(p))}
 for(const p of KIND.island)p.o={Japan:20,Philippines:24,'New Zealand':20,'British Isles':30,'West Indies':42}[p.raw]||p.o}
const LISTS={};for(const l of A.lists)LISTS[l.id]=l.items.map(([n,o])=>put(l.id==='uspark'||l.id==='wpark'?l.id:l.kind==='island'||l.kind==='river'?'x'+l.kind:l.id,n,o,l.kind==='uscap'?{iso:'USA'}:{}));
// Hand-listed islands and UK rivers also count wherever any island or river would do
const merge=(a,b)=>{const s=new Set(a.flatMap(p=>p.keys));return a.concat(b.filter(p=>!p.keys.some(k=>s.has(k))))};
const ISLES=merge(KIND.island,merge(LISTS.greekisle,merge(LISTS.scotisle,LISTS.caribisle))),RIVERS=merge(KIND.river,LISTS.ukriver);
for(const[a,b]of[['Vesuvio','Vesuvius'],['Pico del Teide','Teide'],['Unzen-dake','Unzen']]){const p=KIND.peak.find(p=>p.names.includes(a)),q=KIND.volcano.find(p=>p.raw===b);if(p&&q){q.names.push(...p.names.filter(n=>!q.names.includes(n)));KIND.peak=KIND.peak.filter(x=>x!==p)}}
const PEAKS=merge(KIND.peak,KIND.volcano);

/* ---- prompts ---- */
/* ---- oddness ----
   Fame alone is unfair. Everyone knows Iraq, but few would think of it for "has a coastline" (58 km of it).
   ODD gives 0 to 1 for a country and a fact, from measurements and hand-written judgements. For numbers, being
   close to the line is what surprises: Egypt only just passes a million square kilometres, Russia plainly does. */
const near=(v,at,w=.3)=>.2*Math.exp(-Math.abs(Math.log(Math.max(v,1)/at))/w),shy=(v,w)=>.25*Math.exp(-Math.abs(v)/w),HOME={};
const LINE={tropics:p=>shy(Math.abs(p.la)-23.4,3.5),north:p=>shy(p.la-23.4,3.5),south:p=>shy(p.la,4),west:p=>shy(p.lo,5),east:p=>shy(p.lo,5),upper:p=>shy(p.la,4),a1m:p=>near(p.area,1e6),aes:p=>near(p.area,506000),auk:p=>near(p.area,242500),abe:p=>near(p.area,30500),a200:p=>near(p.area,2e5),ach:p=>near(p.area,41285),a50:p=>near(p.area,5e4),afr:p=>near(p.area,551500),a1k:p=>near(p.area,1000),
 p100:p=>near(p.pop,1e8),p80:p=>near(p.pop,8e7),p30:p=>near(p.pop,3e7),p10:p=>near(p.pop,1e7),p5:p=>near(p.pop,5e6),p1:p=>near(p.pop,1e6),pmid:p=>Math.max(near(p.pop,1e6),near(p.pop,1e7)),p45:p=>near(p.pop,45e6)};
const oddOf=(...ids)=>iso=>{let plain=1;for(const id of ids){const t=A.odd[id],v=t&&t[iso]?t[iso]/100:LINE[id]&&HOME[iso]?LINE[id](HOME[iso]):0;plain*=1-v}return 1-plain};

const PROMPTS=[],byId={};
// Every question is one simple idea. These were too fiddly or too niche to be fun
const DROP=new Set(('w-afas w-euas w-noneu w-oceas w-p30 w-p10 w-p5 t-atleu t-atlaf t-indianoc t-pacam ar-caf ar-saf ar-pacisl ar-carib ar-midam ar-nordic ar-casia ar-waf ar-eaf ar-naf ar-mideast ar-seasia ar-balkans ar-weur ar-eeur ad-oc ad-as ad-af t-casia kr-casia nr-casia kr-nordic nr-nordic kr-caf nr-caf kr-pacisl lake-oc lake-sa range-oc range-sa range-af river-oc peak-oc isn l-plateau sz-tiny w-nb4 w-temperate lw-lakel lw-peakm lw-islandi g-g20 w-north sz-af t-giants ar-sasia b-TZA b-COD b-ZMB b-NER b-MLI b-BOL b-UGA b-CMR z-range-easia z-range-weur z-lake-easia t-capricorn t-cancer t-tropic t-scs t-rift t-sahel t-gguinea t-u200k t-af50 t-as5 t-rice t-twosea t-indas sz-eu sz-afs sz-ass sz-tiny w-west w-east w-temperate w-nb12 w-nb6 w-pmid kt kh kar kmed cp-q cp-N cp-n '+
 'ct-landlocked ct-arab ct-cw ct-french ct-ussr ct-med ct-sahara ct-nile ct-danube ct-andes ct-alps ct-himal ct-amazonb ct-equator ct-monarchy ct-nato ct-asean ct-small').split(' '));
const ask=(id,topic,fam,text,pool,min=8,odd=null,pull=36)=>{if(byId[id]||pool.length<min||DROP.has(id)||/^z-/.test(id)&&!/-(weur|seasia|mideast|easia)$/.test(id))return;
 // One pass: enough different names to use it, enough to call it wide, and its three easiest answers
 const need=Math.max(min,24),u=new Set();let a=999,b=999,c=999;for(const p of pool){if(u.size<need)u.add(p.raw);const o=p.o;if(o<a){c=b;b=a;a=o}else if(o<b){c=b;b=o}else if(o<c)c=o}
 if(u.size<min)return;const third=pool.length>2?c:pool.length>1?b:a;
 // Challenging: even the easiest few answers are obscure. A trail gets one of these now and then
 if(/^lw-/.test(id)&&third>58)return; // no "lake beginning with E" when nobody could name one
 const q={id,topic,fam,text,pool,odd,pull,wide:u.size>=24,hard:third>(topic==='country'?56:46)};PROMPTS.push(q);byId[id]=q};
for(const p of KIND.country)HOME[p.iso]=p;
const C=KIND.country,TW=KIND.town,CAPS=TW.filter(p=>p.f.includes('C'));
const CONT={af:'Africa',as:'Asia',eu:'Europe',na:'North America',sa:'South America',oc:'Oceania'},ADJ={af:'an African',as:'an Asian',eu:'a European',na:'a North American or Caribbean',sa:'a South American',oc:'an Oceanian'},an=w=>/^[aeiou]/i.test(w)?'an ':'a ';
const inC=(p,c)=>(CONTS[p.iso]||[]).includes(c),TAGS={};for(const p of C)TAGS[p.iso]=p.tags;const has=(p,t)=>!!TAGS[p.iso]&&TAGS[p.iso].has(t);
const country=(id,fam,text,f,min=6,...odd)=>ask(id,'country',fam,text,C.filter(f),min,odd.length?oddOf(...odd):null);

// Countries: by region, coast, river, neighbour, size, people and so on
for(const[id,fam,text]of A.facts)country('t-'+id,fam,text,p=>p.tags.has(id),10,...({micro:['a1k'],giants:['a1m'],rice:['p80'],u200k:[],af50:['p45'],eu10:['p10'],as5:['p5']}[id]||[id]));
const SAY={'t-onestar':'Name a country with an active volcano','t-eeur':'Name a country in Eastern Europe','t-asean':'Name a country in ASEAN','csouth':'Name a country that lies mostly south of the equator','t-nile':'Name a country in the Nile basin','t-atlantic':'Name a country with an Atlantic coast','t-indian':'Name a country with an Indian Ocean coast','t-pacific':'Name a country with a Pacific coast','t-saf':'Name a country in Southern Africa','t-dutchc':'Name a former Spanish or Portuguese colony in the Americas','t-exfran':'Name a country that was once ruled by France','t-capname':'Name a country whose capital has almost the same name','t-tennb':'Name a country that borders at least eight others','t-onenb':'Name a country that borders only one other','t-micro':'Name one of the 25 smallest countries'};
const reword=()=>{for(const id in SAY)if(byId[id])byId[id].text=SAY[id]};reword();
for(const c in CONT)country('c-'+c,'continent','Name a country in '+CONT[c],p=>p.tags.has(c),10,c);
for(const c of['af','as','eu'])country('ll-'+c,'coastline',`Name ${ADJ[c]} country with no coastline`,p=>p.tags.has(c)&&p.tags.has('landlocked'),10,'landlocked');
for(const c of['af','as','eu'])country('ic-'+c,'coastline',`Name ${ADJ[c]} island country`,p=>p.tags.has(c)&&p.tags.has('island'),4,'island');
for(const[t,fam,text]of[['landlocked','coastline','Name a country with no coastline'],['island','coastline','Name an island country'],['equator','line','Name a country the equator passes through'],['monarchy','people','Name a country with a king, queen or other monarch'],['med','coast','Name a country with a Mediterranean coast'],['danube','water','Name a country on the River Danube'],['nile','water','Name a country in the Nile basin'],['alps','terrain','Name a country that shares the Alps'],['sahara','terrain','Name a country that reaches into the Sahara'],['andes','terrain','Name a country that shares the Andes'],['french','language','Name a country where French is an official language'],['spanish','language','Name a country where Spanish is an official language'],['portuguese','language','Name a country where Portuguese is an official language'],['lang-en','language','Name a country where English is an official or main language'],['lang-ar','language','Name a country where Arabic is an official language'],['small','population','Name a country with fewer than a million people'],['big','population','Name a country with more than 100 million people'],['cur-dollar','money','Name a country that spends dollars'],['cur-pound','money','Name a country whose currency is a pound'],['cur-peso','money','Name a country whose currency is a peso'],['cur-dinar','money','Name a country whose currency is a dinar'],['cur-rupee','money','Name a country whose currency is a rupee'],['cur-franc','money','Name a country whose currency is a franc']])country('t-'+t,fam,text,p=>p.tags.has(t),10,...({small:['p1'],big:['p100']}[t]||[t]));
country('csouth','line','Name a country that lies south of the equator',p=>p.la<-1,10,'south');
for(const[id,text,f]of[['sz-af','Name an African country bigger than a million square kilometres',p=>p.tags.has('af')&&p.area>1e6],['sz-as','Name an Asian country bigger than a million square kilometres',p=>p.tags.has('as')&&p.area>1e6],['sz-eu','Name a European country bigger than 200,000 square kilometres',p=>p.tags.has('eu')&&p.area>2e5],['sz-eus','Name a European country smaller than Switzerland',p=>p.tags.has('eu')&&p.area<41200],['sz-afs','Name an African country smaller than 50,000 square kilometres',p=>p.tags.has('af')&&p.area<5e4],['sz-ass','Name an Asian country smaller than 50,000 square kilometres',p=>p.tags.has('as')&&p.area<5e4],['sz-500','Name a country bigger than France',p=>p.area>644000&&p.iso!=='FRA'],['sz-tiny','Name a country smaller than 1,000 square kilometres',p=>p.tags.has('tiny')]])country(id,'size',text,f,10,...({'sz-af':['a1m'],'sz-as':['a1m'],'sz-eu':['a200'],'sz-eus':['ach'],'sz-afs':['a50'],'sz-ass':['a50'],'sz-500':['afr'],'sz-tiny':['a1k']}[id]||[]));
// Borders made by overseas land count too: French Guiana and Saint Martin
const ALSO={FRA:'BRA SUR NLD',BRA:'FRA',SUR:'FRA'};
for(const p of C)if(p.nb.size>=5)country('b-'+p.iso,'border','Name a country that borders '+the(p.raw),q=>p.nb.has(q.iso)||q.nb.has(p.iso)||(ALSO[p.iso]||'').includes(q.iso),8,'b-'+p.iso);
for(const l of'abcegilmnpstuk')country('cl-'+l,'letters',`Name a country beginning with ${l.toUpperCase()}`,p=>p.flat[0]===l);
// Broad ones, with room for plenty of answers
const big=(n)=>p=>p.pop>n*.95,few=n=>p=>p.pop<n*1.05,HERE={am:p=>p.tags.has('na')||p.tags.has('sa')};
for(const[id,fam,text,f]of[['any','broad','Name any country in the world',()=>1],['coastal','coastline','Name a country that has a coastline',p=>!p.tags.has('landlocked')],['north','half','Name a country that lies mostly north of the equator',p=>p.la>0],['west','half','Name a country that lies mostly west of the Greenwich meridian',p=>p.lo<0],['east','half','Name a country that lies mostly east of the Greenwich meridian',p=>p.lo>0],['tropical','half','Name a country that lies mostly in the tropics',p=>Math.abs(p.la)<23.4],['temperate','half','Name a country that lies mostly north of the tropics',p=>p.la>23.4],
 ['americas','continents','Name a country in the Americas',HERE.am],['afas','continents','Name a country in Africa or Asia',p=>p.tags.has('af')||p.tags.has('as')],['euas','continents','Name a country in Europe or Asia',p=>p.tags.has('eu')||p.tags.has('as')],['noneu','continents','Name a country outside Europe and Asia',p=>!p.tags.has('eu')&&!p.tags.has('as')],['oceas','continents','Name a country in Asia or Oceania',p=>p.tags.has('as')||p.tags.has('oc')],
 ['nb0','borders','Name a country with no land borders at all',p=>!p.nb.size],['nb12','borders','Name a country that borders only one or two others',p=>p.nb.size>0&&p.nb.size<3],['nb4','borders','Name a country that borders at least four others',p=>p.nb.size>3],['nb6','borders','Name a country that borders at least six others',p=>p.nb.size>5],
 ['p10','population','Name a country with more than 10 million people',big(1e7)],['p30','population','Name a country with more than 30 million people',big(3e7)],['p5','population','Name a country with fewer than 5 million people',few(5e6)],['pmid','population','Name a country with between 1 and 10 million people',p=>p.pop>95e4&&p.pop<105e5],['af10','population','Name an African country with more than 10 million people',p=>p.tags.has('af')&&p.pop>95e5],['as10','population','Name an Asian country with more than 10 million people',p=>p.tags.has('as')&&p.pop>95e5],
 ['szuk','size','Name a country smaller than the United Kingdom',p=>p.area<242000&&p.iso!=='GBR'],['szukb','size','Name a country bigger than the United Kingdom',p=>p.area>243000&&p.iso!=='GBR'],['szbe','size','Name a country smaller than Belgium',p=>p.area<30400&&p.iso!=='BEL'],['szes','size','Name a country bigger than Spain',p=>p.area>506000&&p.iso!=='ESP']])country('w-'+id,fam,text,f,20,...({coastal:['coastal'],north:['upper'],west:['west'],east:['east'],tropical:['tropics'],temperate:['north'],nb0:['island'],p10:['p10'],p30:['p30'],p5:['p5'],pmid:['pmid'],af10:['p10'],as10:['p10'],szuk:['auk'],szukb:['auk'],szbe:['abe'],szes:['aes'],afas:['af','as'],euas:['eu','as']}[id]||[]));
for(const[c,t,say]of[['af','coast','with a coastline'],['as','coast','with a coastline'],['eu','coast','with a coastline'],['af','left','that drives on the left'],['as','left','that drives on the left'],['af','french','where French is official'],['af','lang-ar','where Arabic is official'],['af','muslim','where Islam is the largest religion'],['as','muslim','where Islam is the largest religion'],['eu','monarchy','with a king, queen or other monarch'],['as','monarchy','with a king, queen or other monarch'],['eu','onestar','with an active volcano'],['as','onestar','with an active volcano']])
 country(`s-${c}-${t}`,'plain facts',`Name ${ADJ[c]} country ${say}`,p=>p.tags.has(c)&&(t==='coast'?!p.tags.has('landlocked'):p.tags.has(t)),8,t==='coast'?'coastal':t);
const P0=iso=>HOME[iso];
for(const[iso,w]of[['CAN','Canada'],['DEU','Germany'],['AUS','Australia']])country('pp-'+iso,'population','Name a country with more people than '+w,p=>p.iso!==iso&&(p.pop>P0(iso).pop||({CAN:'AFG',DEU:'IRN TUR',AUS:'CIV CMR NER'})[iso].includes(p.iso)),8);
country('pp-nyc','population','Name a country with fewer people than New York City',p=>p.pop<85e5,8,'p5');
country('ar-tx','size','Name a country bigger than Texas',p=>p.area>7e5,8,'afr');
country('ar-jp','size','Name a country smaller than Japan',p=>p.area<37e4&&p.iso!=='JPN',8);
for(const[id,w,l]of[['baltic','the Baltic Sea','DNK DEU POL RUS LTU LVA EST FIN SWE'],['redsea','the Red Sea','EGY SDN ERI DJI YEM SAU JOR ISR'],['pgulf','the Persian Gulf','IRN IRQ KWT SAU BHR QAT ARE OMN']]){const o=new Set(l.split(' '));country('sea-'+id,'coast','Name a country on '+w,p=>o.has(p.iso),8,'coastal')}
country('n-four','letters','Name a country with only four letters',p=>/^[A-Za-z]{4}$/.test(p.raw),8);country('n-five','letters','Name a country with only five letters',p=>/^[A-Za-z]{5}$/.test(p.raw),8);
{const cap={};for(const p of CAPS)(cap[p.iso]=cap[p.iso]||[]).push(p.first);country('n-same','capital fact','Name a country whose capital starts with the same letter',p=>(cap[p.iso]||[]).includes(p.first),8)}
const pickFrom=(id,fam,text,l,...odd)=>{const o=new Set(l.split(' '));country(id,fam,text,p=>o.has(p.iso),6,...odd)};
for(const iso of'ITA IND IRN IRQ SAU UKR POL HUN CHE KEN ETH ZAF SDN ARG PER COL AFG DZA LBY KAZ ROU HRV SYR MLI NER BOL BGR UGA CMR'.split(' '))if(HOME[iso].nb.size>4)country('b-'+iso,'border','Name a country that borders '+the(HOME[iso].raw),q=>HOME[iso].nb.has(q.iso)||q.nb.has(iso),5,'b-'+iso);
for(const l of'eikluh')country('cl-'+l,'letters',`Name a country beginning with ${l.toUpperCase()}`,p=>p.flat[0]===l,6);
country('ce-a','letters','Name a country that ends in the letter A',p=>/a$/.test(p.flat));country('ce-stan','letters','Name a country ending in “stan”',p=>/stan$/.test(p.flat));country('n-two','letters','Name a country with more than one word in its name',p=>/ /.test(p.raw));
pickFrom('f-moon','flag','Name a country with a crescent moon on its flag','DZA AZE BRN COM LBY MYS MDV MRT PAK SGP TUN TUR TKM UZB');
pickFrom('f-sun','flag','Name a country with a sun on its flag','ATG ARG BGD JPN KAZ KIR KGZ MWI NAM NPL NER MKD PHL RWA TWN URY');
pickFrom('f-rwb','flag','Name a country whose flag is red, white and blue','GBR USA FRA NLD LUX RUS CZE SVK SVN HRV SRB NOR ISL AUS NZL CUB CHL PAN CRI DOM PRY LBR LAO KHM THA PRK WSM TWN');
pickFrom('f-star','flag','Name a country with a star on its flag','USA CHN VNM CUB ISR MAR SOM GHA SEN CMR TUR TUN DZA LBY MRT PAK MYS SGP AZE UZB TKM SYR JOR PRK MMR AUS NZL PNG WSM TUV FSM NRU SLB MHL TLS BRA CHL PAN HND VEN SUR DMA GRD KNA BIH XKX SVN LBR TGO BFA CAF AGO MOZ ZWE SSD ETH DJI COM GNB STP CPV BDI COD PHL TJK PRY GNQ MDA');
pickFrom('f-bars','flag','Name a country whose flag has three vertical stripes','BEL FRA IRL ITA ROU MDA AND TCD CMR SEN MLI GIN CIV NGA MEX PER GTM BRB VCT MNG');
pickFrom('m-peso','money','Name a country whose currency is a peso','ARG CHL COL CUB DOM MEX PHL URY');pickFrom('m-pound','money','Name a country whose currency is a pound','GBR EGY LBN SDN SSD SYR');pickFrom('m-dinar','money','Name a country whose currency is a dinar','DZA BHR IRQ JOR KWT LBY MKD SRB TUN');pickFrom('m-rupee','money','Name a country whose currency is a rupee','IND PAK LKA NPL MUS SYC');
pickFrom('l-german','language','Name a country where German is an official language','DEU AUT CHE LIE LUX BEL');pickFrom('r-easia','region','Name a country in East Asia','CHN JPN KOR PRK MNG TWN');pickFrom('r-naf','region','Name a country in North Africa','DZA EGY LBY MAR TUN SDN');pickFrom('r-midam','region','Name a country in Central America','BLZ CRI SLV GTM HND NIC PAN');pickFrom('r-arabpen','region','Name a country on the Arabian Peninsula','SAU YEM OMN ARE QAT BHR KWT');pickFrom('g-brics','club','Name a country in BRICS','BRA RUS IND CHN ZAF EGY ETH IRN ARE IDN');
pickFrom('h-yugo','history','Name a country that used to be part of Yugoslavia','SVN HRV BIH SRB MNE MKD XKX');
pickFrom('sea-black','coast','Name a country on the Black Sea','TUR BGR ROU UKR RUS GEO');pickFrom('sea-adri','coast','Name a country on the Adriatic Sea','ITA SVN HRV BIH MNE ALB');pickFrom('sea-north','coast','Name a country on the North Sea','GBR NOR DNK DEU NLD BEL FRA');
pickFrom('p-alps','terrain','Name a country in the Alps','FRA CHE ITA AUT DEU SVN LIE MCO');pickFrom('p-andes','terrain','Name a country in the Andes','VEN COL ECU PER BOL CHL ARG');pickFrom('p-amazon','terrain','Name a country in the Amazon rainforest','BRA PER COL VEN ECU BOL GUY SUR FRA');pickFrom('p-arctic','terrain','Name a country that reaches the Arctic','CAN USA RUS NOR DNK ISL SWE FIN');pickFrom('p-mekong','water','Name a country on the Mekong River','CHN MMR LAO THA KHM VNM');pickFrom('p-rhine','water','Name a country on the River Rhine','CHE LIE AUT DEU FRA NLD');
pickFrom('l-port','language','Name a country where Portuguese is an official language','PRT BRA AGO MOZ CPV GNB STP TLS GNQ');pickFrom('l-sasia','region','Name a country in South Asia','AFG BGD BTN IND MDV NPL PAK LKA');
for(const[iso,w]of[['FRA','France'],['ITA','Italy'],['ESP','Spain'],['JPN','Japan']])country('pp-'+iso,'population','Name a country with more people than '+w,p=>p.iso!==iso&&p.pop>HOME[iso].pop,8);
for(const[iso,w]of[['IRL','Ireland'],['PRT','Portugal'],['CUB','Cuba'],['DNK','Denmark']])country('as-'+iso,'size','Name a country smaller than '+w,p=>p.iso!==iso&&p.area<HOME[iso].area,8);
for(const[iso,w]of[['EGY','Egypt'],['ITA','Italy'],['DEU','Germany'],['MEX','Mexico']])country('ab-'+iso,'size','Name a country bigger than '+w,p=>p.iso!==iso&&p.area>HOME[iso].area,6);
/* Answers people could fairly argue for. They count, for 30, but are never listed as a clever find */
const ALSO_OK={'ab-DEU':'NOR','c-eu':'GEO ARM','t-noneu':'GEO ARM','ll-eu':'ARM','s-eu-coast':'GEO','c-as':'EGY','s-as-coast':'EGY','s-as-muslim':'EGY','w-as10':'EGY TJK ISR','t-mideast':'CYP','t-eaf':'ZMB ZWE SDN MDG','n-two':'TLS CZE','f-moon':'NPL MNG HRV','t-saf':'TZA COD','t-pacific':'FRA GBR','t-atlantic':'CHL SWE',
 't-indian':'BHR EGY ERI IRQ ISR JOR KWT QAT SAU SDN SGP FRA GBR','t-capbig':'ISR SWZ NLD','t-small':'DJI CYP','t-exiber':'BLZ NLD BEL LUX PRT ITA IND OMN BHR HTI','t-flagcross':'AND PRT HRV VAT','cl-c':'COG COD CIV','cl-i':'CIV','n-five':'COG COD','t-person':'GEO CHN','t-exbrit':'AFG OMN NPL NAM TGO LBY','t-muslim':'ERI ETH TZA',
 't-orth':'KAZ EST','t-sahara':'SEN BFA ERI','csouth':'GAB COG NRU KEN','t-island':'AUS','t-caribc':'BHS','t-carib':'BLZ GUY SUR','t-eeur':'ALB BIH HRV EST XKX LVA LTU MNE MKD SRB SVN GEO','t-weur':'ISL MLT SMR VAT DNK','t-balkans':'TUR HUN MDA','t-waf':'CMR TCD','t-pacisl':'PHL IDN TLS','c-oc':'IDN TLS','f-star':'IRQ NPL','f-sun':'ECU MNG','f-rwb':'KOR NPL HTI MYS ISR','f-bars':'CAN AFG','r-naf':'MRT','r-midam':'MEX','r-arabpen':'IRQ JOR','l-german':'ITA','sz-500':'UKR SOM CAF MDG BWA KEN SSD','p-andes':'PAN','p-rhine':'BEL LUX ITA','t-left':'','t-sahel':'','g-brics':'SAU','l-sasia':'IRN MMR'};
const ITSELF={'sz-eus':'CHE','w-szuk':'GBR','w-szukb':'GBR','w-szbe':'BEL','w-szes':'ESP','ar-jp':'JPN'}; // Canada does not have more people than Canada
const closeTo=(id,key,v,c)=>{const q=byId[id];if(q){q.also=q.also||new Set();const have=new Set(q.pool.map(p=>p.iso));for(const p of C)if(!have.has(p.iso)&&p.iso!==(ITSELF[id]||id.slice(3))&&Math.abs(Math.log(p[key]/v))<.08&&(!c||p.tags.has(c)))q.also.add(p.iso)}};
const argue=()=>{for(const id in ALSO_OK)if(byId[id]&&ALSO_OK[id])byId[id].also=new Set(ALSO_OK[id].split(' '));
 for(const[id,k,v,c]of[['t-giants','area',1e6],['sz-af','area',1e6,'af'],['sz-eus','area',41285,'eu'],['w-szuk','area',242500],['w-szukb','area',242500],['w-szbe','area',30528],['w-szes','area',506000],['ar-tx','area',695660],['ar-jp','area',377970],['t-big','pop',1e8],['w-af10','pop',1e7,'af'],['w-as10','pop',1e7,'as'],['pp-nyc','pop',85e5]])closeTo(id,k,v,c);
 for(const x of['FRA','ITA','ESP','JPN','CAN','DEU','AUS'])closeTo('pp-'+x,'pop',HOME[x].pop);for(const x of['IRL','PRT','CUB','DNK'])closeTo('as-'+x,'area',HOME[x].area);for(const x of['EGY','ITA','DEU','MEX'])closeTo('ab-'+x,'area',HOME[x].area)};
{const cap={};for(const p of CAPS)(cap[p.iso]=cap[p.iso]||new Set()).add(p.first);for(const l of'abcdklmnprst')country('kc-'+l,'capital fact',`Name a country whose capital begins with ${l.toUpperCase()}`,p=>!!cap[p.iso]&&cap[p.iso].has(l),8)}
country('cland','word','Name a country ending in “land”',p=>/land$/.test(p.flat));

// Russia and Turkey are on two continents, so their cities go by where they stand: Istanbul is in the Balkans, Ankara and most of Turkey are not
const SPLIT=/^(RUS|TUR)$/,side=(p,e)=>!SPLIT.test(p.iso)||p.f.includes(e);
const cityOn=(p,c)=>inC(p,c)&&side(p,c==='eu'?'e':'a'),cityIn=(p,r)=>(has(p,r)||r==='balkans'&&p.iso==='TUR')&&(!/eur|nordic|balkans/.test(r)||side(p,'e'));
// Capitals and cities, by continent and region
const REG={waf:'West Africa',eaf:'East Africa',caf:'Central Africa',naf:'North Africa',saf:'Southern Africa',mideast:'the Middle East',seasia:'Southeast Asia',casia:'Central or South Asia',sasia:'South Asia',balkans:'the Balkans',carib:'the Caribbean',midam:'Central America',nordic:'the Nordic or Baltic countries',pacisl:'the Pacific islands',weur:'Western Europe',eeur:'Eastern Europe'};
for(const c in CONT){ask('k-'+c,'city','capital','Name a capital city in '+CONT[c],CAPS.filter(p=>cityOn(p,c)));
 ask('nc-'+c,'city','city','Name a city or town in '+CONT[c],TW.filter(p=>cityOn(p,c)));
 ask('m-'+c,'city','big city','Name a city of over a million people in '+CONT[c],TW.filter(p=>cityOn(p,c)&&p.f.includes('M')))}
for(const r in REG){ask('kr-'+r,'city','regional capital','Name a capital city in '+REG[r],CAPS.filter(p=>cityIn(p,r)),6,oddOf(r),24);ask('nr-'+r,'city','city','Name a city or town in '+REG[r],TW.filter(p=>cityIn(p,r)),30);if(/^(mideast|seasia|sasia|weur|eeur|waf)$/.test(r))ask('mr-'+r,'city','big city','Name a city of over a million people in '+REG[r],TW.filter(p=>cityIn(p,r)&&p.f.includes('M')),8)}
for(const[id,text,f]of[['ka','Name a capital city, anywhere',()=>1],['ks','Name a capital city in the southern hemisphere',p=>/[sS]/.test(p.f)],['kh','Name a capital city further north than Paris',p=>p.f.includes('n')],['kt','Name a capital city between the tropics',p=>p.f.includes('t')],['km','Name a capital city with over a million people',p=>p.f.includes('M')],['kll','Name the capital of a country with no coastline',p=>has(p,'landlocked')],['kis','Name the capital of an island country',p=>has(p,'island')],['keu','Name the capital of a country in the European Union',p=>has(p,'eumem')],['kar','Name the capital of a country in the Arab League',p=>has(p,'arab')],['kmed','Name the capital of a country with a Mediterranean coast',p=>has(p,'med')]])ask(id,'city','capital',text,CAPS.filter(f),8,oddOf({kll:'landlocked',kis:'island',keu:'eumem',kar:'arab',kmed:'med',kt:'tropics',ks:'south'}[id]||'none'),24);

// Towns grouped by what their country has in common
for(const[t,w]of[['landlocked','a country with no coastline'],['island','an island country'],['eumem','the European Union'],['arab','the Arab League'],['cw','a Commonwealth country'],['spanish','a Spanish-speaking country'],['french','a country where French is official'],['portuguese','a Portuguese-speaking country'],['ussr','a country that was in the Soviet Union'],['stan','a country ending in “stan”'],['med','a country with a Mediterranean coast'],['sahara','a Saharan country'],['nile','a country in the Nile basin'],['danube','a country on the Danube'],['andes','an Andean country'],['alps','an Alpine country'],['himal','a Himalayan country'],['amazonb','a country in the Amazon basin'],['equator','a country on the equator'],['monarchy','a country with a monarch'],['nato','a NATO country'],['asean','an ASEAN country'],['small','a country with fewer than a million people'],['easia','East Asia'],['arabpen','the Arabian Peninsula']])ask('ct-'+t,'city','city by country','Name a city or town in '+w,TW.filter(p=>has(p,t)),40,oddOf(t),14);
for(const[id,text,f]of[['n','Name a city or town further north than Paris',/n/],['t','Name a city or town in the tropics',/t/],['s','Name a city or town in the southern hemisphere',/[sS]/],['N','Name a city or town north of 60°N',/N/],['q','Name a city or town within 500 km of the equator',/Q/],['m','Name a city of over a million people, anywhere',/M/]])ask('cp-'+id,'city','city by place',text,TW.filter(p=>f.test(p.f)),40);
// States, provinces and regions across whole continents
const ASIAN=/^(Sverdlovsk|Chelyabinsk|Krasnoyarsk Krai|Kemerovo|Irkutsk|Novosibirsk|Altai.*|Primorsky Krai|Khanty-Mansi.*|Omsk|Khabarovsk Krai|Tyumen|Tomsk|Yamalo-Nenets.*|Zabaykalsky Krai|Sakha.*|Buryatia|Amur|Kurgan|Kamchatka.*|Tuva.*|Magadan|Khakassia|Jewish.*|Chukotka.*)$/,FAR=/^(Martinique|Réunion|Guadeloupe|French Guiana|Mayotte|Bonaire|Sint Eustatius|Saba)$/;
const inEurope=p=>p.iso==='RUS'?!ASIAN.test(p.raw):p.iso==='TUR'?/^(Istanbul|Tekirdağ|Edirne|Kırklareli|Çanakkale)$/.test(p.raw):!FAR.test(p.raw);
const ADM=KIND.adm;for(const c in CONT)ask('ad-'+c,'region','states','Name a state, province or region in '+CONT[c],ADM.filter(p=>inC(p,c)&&(c!=='eu'||inEurope(p))),40);
for(const r in REG)ask('ar-'+r,'region','states','Name a state, province or region in '+REG[r],ADM.filter(p=>has(p,r)),40);
ask('ad-any','region','states','Name a state, province or region, anywhere in the world',ADM);

// Rivers, seas, mountains and the rest of the physical map
const W=(id,fam,text,pool,min,odd,pull)=>ask(id,'wild',fam,text,pool,min,odd,pull);
for(const c in CONT)for(const[k,w,pool]of[['river','river',RIVERS],['peak','mountain or volcano',PEAKS],['lake','lake',KIND.lake],['desert','desert',KIND.desert],['range','mountain range',KIND.range]])if(!(k==='desert'&&!/af|as/.test(c)))W(k+'-'+c,k,`Name ${an(w)}${w} in ${CONT[c]}`,pool.filter(p=>p.tags&&p.tags.has(c)&&!(c==='eu'&&p.la!=null&&(p.la<27||p.lo<-32))&&!(p.in&&p.in.size&&[...p.in].every(i=>CONTS[i]&&!CONTS[i].includes(c)))),12);
for(const[id,fam,text,pool]of[['ri','river','Name a river, anywhere',RIVERS],['pe','peak','Name a mountain, anywhere',PEAKS],['vo','volcano','Name a volcano, active or not',KIND.volcano],['ra','range','Name a mountain range',KIND.range],['de','desert','Name a desert',KIND.desert],['la','lake','Name a lake, anywhere',KIND.lake],['se','sea','Name a sea',KIND.sea],['sr','strait','Name a strait or channel',KIND.strait],['gu','gulf','Name a gulf or a bay',KIND.gulf],['is','island','Name an island, anywhere',ISLES]])W(id,fam,text,pool);
const box=f=>KIND.island.filter(p=>f(p.la,p.lo,p));
W('ism','island','Name an island in the Mediterranean',merge(box((a,b)=>a>31&&a<45.6&&b>-1&&b<36.3),LISTS.greekisle));W('isp','island','Name an island in the Pacific',box((a,b,p)=>(b>142||b<-120)&&Math.abs(a)<55&&!/Tasmania|Kangaroo/.test(p.raw)));W('isn','island','Name an island north of the Arctic Circle',box((a,b,p)=>a>66.6||/Greenland/.test(p.raw)));W('ise','island','Name an island in the Indian Ocean',box((a,b)=>b>38&&b<98&&a<14&&a>-58));
// The physical map again, by region
const inTag=(p,t)=>p.in&&[...p.in].some(c=>TAGS[c]&&TAGS[c].has(t)),ZONE={seasia:'Southeast Asia',mideast:'the Middle East',waf:'West Africa',eaf:'East Africa',saf:'Southern Africa',naf:'North Africa',casia:'Central or South Asia',easia:'East Asia',nordic:'the Nordic or Baltic countries',balkans:'the Balkans',weur:'Western Europe',eeur:'Eastern Europe',eumem:'the European Union',midam:'Central America',carib:'the Caribbean'};
for(const[k,w,pool]of[['river','river',KIND.river],['lake','lake',KIND.lake],['peak','mountain or volcano',PEAKS],['island','island',KIND.island],['range','mountain range',KIND.range]])for(const z in ZONE)W('z-'+k+'-'+z,k,`Name ${an(w)}${w} in ${ZONE[z]}`,pool.filter(p=>inTag(p,z)),24,oddOf(z),12);
for(const c of['af','as','eu'])W('is-'+c,'island','Name an island in '+CONT[c],KIND.island.filter(p=>p.in&&[...p.in].some(i=>(CONTS[i]||[]).includes(c))&&(c!=='eu'||(p.lo>-32&&p.lo<60&&p.la>27))&&(c!=='as'||(p.lo>26&&p.la<75))),20);
W('l-plateau','plateau','Name a plateau, plain or basin',KIND.plateau);
for(const l of A.lists)if(/waterfall|canyon|cape|peninsula|caribisle/.test(l.id))W('l-'+l.id,l.kind,l.text,LISTS[l.id]);
ask('l-territory','country','region','Name a dependent territory or overseas region',LISTS.territory);

// Inside one well-known country. These are the rare ones
const byC={};for(const p of TW)(byC[p.iso]=byC[p.iso]||[]).push(p);
for(const[c,w]of Object.entries({USA:'an American',FRA:'a French',RUS:'a Russian',DEU:'a German',ITA:'an Italian',ESP:'a Spanish',GBR:'a British',CAN:'a Canadian',AUS:'an Australian',BRA:'a Brazilian',MEX:'a Mexican',CHN:'a Chinese',IND:'an Indian',JPN:'a Japanese',TUR:'a Turkish',EGY:'an Egyptian',ZAF:'a South African',ARG:'an Argentine',GRC:'a Greek',PRT:'a Portuguese',POL:'a Polish',UKR:'a Ukrainian',NLD:'a Dutch',KOR:'a South Korean',NGA:'a Nigerian',MAR:'a Moroccan',IRN:'an Iranian',SAU:'a Saudi',IDN:'an Indonesian',PAK:'a Pakistani',COL:'a Colombian',SWE:'a Swedish',CHE:'a Swiss'}))ask('in-'+c,'inside','city in a country',`Name ${w} city or town`,byC[c],12);
for(const[c,text]of Object.entries({FRA:'Name a French department',TUR:'Name a province of Turkey',RUS:'Name a region or republic of Russia',THA:'Name a province of Thailand',IRN:'Name a province of Iran',NGA:'Name a Nigerian state',ROU:'Name a county of Romania',PHL:'Name a province of the Philippines',CHE:'Name a Swiss canton',IDN:'Name a province of Indonesia',COL:'Name a department of Colombia',UKR:'Name a region of Ukraine'}))ask('ac-'+c,'inside','regions',text,ADM.filter(p=>p.iso===c),20);
for(const[id,text]of A.regionPrompts)ask(id,'inside',id==='rg-USA'?'United States':'regions',text,KIND.region.filter(p=>p.list===id),6);
ask('l-uscap','inside','United States','Name a US state capital',LISTS.uscap);ask('l-uspark','inside','United States','Name a US national park',LISTS.uspark);
for(const[s,n]of[['CA','California'],['TX','Texas'],['FL','Florida'],['NY','New York State']])ask('su-'+s,'inside','United States','Name a city or town in '+n,byC.USA.filter(p=>p.st===s));

/* ---- lists made on demand ---- */
// Town lists run to tens of thousands, so those are only gathered when a prompt is actually drawn
const later=(id,topic,fam,text,lists,min,odd=null,pull=14)=>{const size=lists.reduce((t,l)=>t+l.length,0);if(size<min||byId[id])return;const e=lists.flatMap(l=>l.slice(0,3).map(p=>p.o)).sort((a,b)=>a-b);
 const q={id,topic,fam,text,odd,pull,size,wide:size>=24,hard:e[2]>46,get pool(){return this._p??=lists.flat()}};PROMPTS.push(q);byId[id]=q};
const byO=(a,b)=>a.o-b.o,TOWNS={},PROVS={};for(const c in byCAll()){TOWNS[c]=byCAll()[c].slice().sort(byO)}
function byCAll(){return byCAll.m??=TW.reduce((m,p)=>((m[p.iso]=m[p.iso]||[]).push(p),m),{})}
for(const p of KIND.adm)(PROVS[p.iso]=PROVS[p.iso]||[]).push(p);for(const c in PROVS)PROVS[c].sort(byO);
// One country at a time, all over the world
for(const c in TOWNS)if(CNAME[c]&&TAGS[c]&&!byId['in-'+c])later('in-'+c,'inside','city in a country','Name a city or town in '+the(CNAME[c]),[TOWNS[c]],30);
for(const c in PROVS)if(CNAME[c]&&!byId['ac-'+c]&&!byId['rg-'+c]&&!byId['rg-'+c+'r'])later('ac-'+c,'inside','regions','Name a state, province or region of '+the(CNAME[c]),[PROVS[c]],16);
for(const[k,w,pool]of[['river','river',KIND.river],['lake','lake',KIND.lake],['peak','mountain or volcano',PEAKS],['island','island',KIND.island]])for(const c in TAGS)ask('one-'+k+'-'+c,'inside',k+' in one country',`Name ${an(w)}${w} in ${the(CNAME[c])}`,pool.filter(p=>p.in&&p.in.has(c)),20);
const STATE={AL:'Alabama',AZ:'Arizona',AR:'Arkansas',CO:'Colorado',CT:'Connecticut',GA:'the state of Georgia',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington State',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming',HI:'Hawaii',AK:'Alaska'};
for(const k in STATE)later('su-'+k,'inside','United States','Name a city or town in '+STATE[k],[TOWNS.USA.filter(p=>p.st===k)],30);
for(const[c,k,n]of[['GBR','ENG','England'],['GBR','SCT','Scotland'],['GBR','WLS','Wales'],['GBR','NIR','Northern Ireland'],['CAN','ON','Ontario'],['CAN','QC','Quebec'],['CAN','BC','British Columbia'],['CAN','AB','Alberta'],['AUS','NSW','New South Wales'],['AUS','VIC','the state of Victoria'],['AUS','QLD','Queensland'],['AUS','WA','Western Australia']])later('su-'+c+k,'inside','city in a country','Name a city or town in '+n,[TOWNS[c].filter(p=>p.st===k)],30);
// First letters, continent by continent
{const box={};for(const p of TW)(box[p.first]=box[p.first]||[]).push(p);
 for(const l of'abcdefghijklmnopqrstuvwyz')if(box[l])later('lt-'+l,'city','city by letter',`Name a city or town beginning with ${l.toUpperCase()}`,[box[l].sort(byO)],60);
 for(const[k,w,pool]of[['river','river',RIVERS],['island','island',ISLES],['lake','lake',KIND.lake],['peak','mountain or volcano',PEAKS]]){const by={};for(const p of pool)for(const l of new Set([strip(p.raw)[0],p.first]))(by[l]=by[l]||[]).push(p);for(const l of'abcdefghijklmnopqrstuvwxyz')W('lw-'+k+l,k+' by letter',`Name ${an(w)}${w} beginning with ${l.toUpperCase()}`,by[l]||[],24)}
 for(const l of'abcdefghijklmnopqrstuvwxyz')ask('lk-'+l,'city','capital by letter',`Name a capital city beginning with ${l.toUpperCase()}`,CAPS.filter(p=>p.first===l),6)}

reword();argue();
/* ---- themes ----
   What a question is about, so one trail never asks about the same thing twice: one coast, one continent, one kind of place */
const THEMES=[['coast',/coast|Ocean|Pacific|Atlantic|\bSea\b|Gulf\b/],['island',/island|Caribbean|Oceania|Pacific/i],['africa',/Africa|Sahara|Nile/],['asia',/Asia|Middle East|Arab|stan”|Persian|Red Sea|China|Turkey/],['europe',/Europe|Balkans|Nordic|Danube|Alps|NATO|euro\b|Baltic|Germany|France|Austria|Serbia/],['america',/America|Andes|Andean|Brazil|Caribbean/],['size',/bigger|smaller|smallest|million people|more people|fewer/],['border',/border|shared|more than one country/],['line',/tropics|equator|hemisphere|south of|north of/],['letter',/beginning with|ending in|ends in|letter|same name|one word/],['tongue',/English|French|Arabic|Spanish|Portuguese/],['past',/ruled|Empire|colony|Soviet|Commonwealth/],['flag',/flag/],['region',/(West|East|North|Central|Southern|South|Southeast|Eastern|Western) (Africa|Asia|America|Europe)|Middle East|Balkans|Peninsula/],['faith',/Islam|Christianity/],['money',/currency|dollars|euro\b/],['crown',/king, queen/],['capital',/capital/],['town',/city or town|a city/],['river',/river/i],['lake',/lake/],['peak',/mountain|volcano/],['state',/state, province/]];
for(const q of PROMPTS)q.about=THEMES.filter(t=>t[1].test(q.text)).map(t=>t[0]);

/* ---- scoring: every answer is worth exactly 10, 30, 60, 85 or 100 ----
   Points belong to the question, not to the place. The answers are lined up from the first to come to mind to the last:
   by fame, by how surprising the fact is (Iraq has a coast), and, for questions of size or number, by how plainly they
   pass (China for "more than 100 million people" before Egypt). That line is then cut into five parts, so every
   question has its easy answers and its finds. Two limits keep it sensible: a household name is never a rare find, and
   an obscure place is never a giveaway. In lists of hundreds or thousands an answer also has to be well known to be easy. */
const SIZES={};for(const[l,k,d]of[['t-big t-eu10 w-af10 w-as10 pp-CAN pp-DEU pp-AUS pp-FRA pp-ITA pp-ESP pp-JPN','pop',1],['t-small pp-nyc','pop',-1],['ar-tx ab-EGY ab-ITA ab-DEU ab-MEX w-szukb w-szes sz-500','area',1],['ar-jp as-IRL as-PRT as-CUB as-DNK w-szuk w-szbe sz-eus t-micro','area',-1]])for(const id of l.split(' '))SIZES[id]=[k,d];
const plainly=(q,p)=>{const z=SIZES[q.id];if(!z||!p[z[0]])return 0;if(!q.line)q.line=new Map(q.pool.slice().sort((a,b)=>(a[z[0]]-b[z[0]])*z[1]).map((x,i,a)=>[x,i/Math.max(1,a.length-1)]));const at=q.line.get(p);return at==null?0:10-20*at};
const known=p=>p.kind==='town'&&p.f.includes('C')?p.o-12:p.o; // people know a country's capital before its other cities
// Where fame misleads: France has a slice of the Amazon, but nobody says it first. Higher means later to come to mind
const NUDGE={};for(const[id,l]of[['p-amazon','FRA95'],['b-BRA','FRA40'],['b-FRA','BRA30'],['p-alps','CHE-25 AUT-20 MCO15'],['p-arctic','NOR-22 ISL-22 FIN-6 USA6'],['sea-adri','BIH35 ALB-8'],['r-naf','SDN25 DZA-6 TUN-9 MAR-14'],['sea-pgulf','IRQ10'],['l-port','AGO12'],['p-andes','PER-22 CHL-12']])NUDGE[id]=Object.fromEntries(l.split(' ').map(x=>[x.slice(0,3),+x.slice(3)]));
// "Capital beginning with K" is about the capital: Kuwait City gives itself away
const capital=p=>{const c=CAPS.filter(x=>x.iso===p.iso).sort((a,b)=>a.o-b.o)[0];return c?.5*(c.o-p.o)-(c.flat.startsWith(p.flat.slice(0,5))?16:0):0};
const nudge=(q,p)=>(NUDGE[q.id]&&NUDGE[q.id][p.iso]||0)+(/^kc-/.test(q.id)?capital(p):0);
const rarity=(q,p)=>{const o=known(p)+plainly(q,p)+nudge(q,p);if(!q.odd)return o;let v=0;if(p.iso)v=q.odd(p.iso);else if(p.in&&p.in.size)v=Math.min(...[...p.in].map(q.odd));return o+q.pull*v};
const scores=q=>{if(q.sc)return q.sc;const of=new Map(q.pool.map(p=>[p,rarity(q,p)]));const m=q.sc=new Map(),seen=new Map(),a=q.pool.slice().sort((x,y)=>of.get(x)-of.get(y)||x.id-y.id),u=[];
 for(const p of a)if(!seen.has(p.raw)){seen.set(p.raw,0);u.push(p)}
 const n=u.length,n100=n<200?1:n<2000?2:3,far=Math.max(0,Math.min(1,Math.log(n/10)/Math.log(20))),part=(a,b)=>(a+(b-a)*far)*n; // shares for a list of ten, and of two hundred
 const keep=n>=5?1:0,e10=Math.max(1,Math.min(n-n100-3*keep,Math.round(part(.3,.09)))),e30=Math.max(e10,Math.min(n-n100-2*keep,e10+Math.max(1,Math.round(part(.26,.14))))),e60=Math.max(e30,Math.min(n-n100-keep,e30+Math.max(1,Math.round(part(.22,.27)))));
 // Countries that only partly belong to a continent never get its top score
 const okTop=p=>!(q.fam==='continent'&&CONTS[p.iso][0]!==q.id.slice(2)),top=new Set(u.filter(okTop).slice(-n100));
 u.forEach((p,i)=>{const o=of.get(p);let s;
  if(n>220){s=Math.max(o<=25?10:o<=42?30:o<=63?60:85,i<Math.min(.15*n,Math.max(45,n*.04))?10:i<Math.min(.4*n,Math.max(130,n*.1))?30:i<Math.min(.7*n,Math.max(290,n*.25))?60:85);
   if(p.o<=20)s=Math.min(s,30);else if(p.o<=27)s=Math.min(s,60);s=Math.min(s,i<(/^nc-/.test(q.id)?8:3)?10:i<12?30:i<24?60:85)} // the best known few are always the easy ones
  else{s=i<e10?10:i<e30?30:i<e60?60:85;
   if(nudge(q,p)>=25);else if(p.o<=16&&n>24)s=Math.min(s,30);else if(p.o<=20)s=Math.min(s,n>40?30:60);else if(p.o<=27&&n>12)s=Math.min(s,60); // Sweden is never an 85
   if(n>24){if(p.o>=88)s=Math.max(s,60);else if(p.o>=66)s=Math.max(s,30)}}
  // Named after a state, a country or a big city: an easy guess, like the Delaware or the Ohio
  if(s>30&&/^(river|lake|island|peak)$/.test(p.kind)){const f=famous(p.loose[0],p.kind);if(f&&f.o<=30&&/country|region|town|uscap/.test(f.kind))s=30}
  seen.set(p.raw,top.has(p)?100:s)});
 for(const p of a)m.set(p,seen.get(p.raw));q.top=[...top];return m};
const score=(q,p)=>scores(q).get(p);

/* ---- matching ---- */
const slip=(a,b,max)=>{if(Math.abs(a.length-b.length)>max)return 9;let p=[...Array(b.length+1).keys()],pp;
 for(let i=1;i<=a.length;i++){const q=[i];let low=i;for(let j=1;j<=b.length;j++){q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])q[j]=Math.min(q[j],pp[j-2]+1);if(q[j]<low)low=q[j]}if(low>max)return 9;pp=p;p=q}return p[b.length]};
const easiest=a=>a.reduce((x,y)=>!x||y.o<x.o||(y.o===x.o&&y.id<x.id)?y:x,null);
let INDEX;const index=()=>{if(INDEX)return INDEX;INDEX=new Map();for(const p of PLACES)for(const k of p.keys){const e=INDEX.get(k);if(!e||p.o<e.o)INDEX.set(k,p)}return INDEX};
/* ---- every other named place ----
   more-*.js hold every other named island, river, lake, mountain and so on. A file is fetched only when a trail needs
   it, kept as plain text, and searched only when an answer isn't in the main list */
const FILES=[[/^(is|ism|isp|ise|isn|is-..|l-caribisle|z-island-.*|lw-island.)$/,'island','island'],[/^(ri|river-..|z-river-.*|lw-river.)$/,'river','river'],[/^(la|lake-..|z-lake-.*|lw-lake.)$/,'lake','lake'],[/^(pe|vo|peak-..|z-peak-.*|lw-peak.)$/,'peak','peak'],[/^(nc-..|nr-.*|ct-.*|cp-[ts]|lt-.)$/,'town','town'],
 [/^gu$/,'rest','bay'],[/^sr$/,'rest','strait'],[/^l-cape$/,'rest','cape'],[/^l-waterfall$/,'rest','waterfall'],[/^l-canyon$/,'rest','canyon'],[/^l-plateau$/,'rest','plateau'],[/^l-peninsula$/,'rest','peninsula'],[/^(ra|range-..|z-range-.*)$/,'rest','range']];
byId['pp-ITA'].wide=false;byId['mr-eeur'].wide=true; // keeps its place in the daily deal now that the Siberian cities are gone
{const cut=(ids,names)=>{for(const id of ids.split(' ')){const q=byId[id];if(q){q.pool=q.pool.filter(p=>!p.names.some(n=>names.includes(n)));q.cut=new Set([...q.cut||[],...names.map(strip)])}}},add=(id,from,names)=>{const q=byId[id];if(q)q.pool=q.pool.concat(from.filter(p=>names.includes(p.raw)&&!q.pool.includes(p)))};
 cut('z-island-weur','Reunion|Réunion|Martinique|Guadeloupe|Mayotte'.split('|'));cut('z-river-weur',['Maroni','Litani']);cut('z-peak-weur','Benara|Montagne Pelée|Pelee|Mont Pelée|Piton de la Fournaise|Piton des Neiges|Mount Scenery|Bellevue de L\'Inini|Pic du Paradis|Soufrière|La Soufriere|La Grande Soufriere|La Grande Soufrière'.split('|'));
 cut('river-as z-river-mideast',['Maritsa']);cut('isp',['Alcatraz']);cut('l-caribisle',['Bermuda']);
 add('is-af',KIND.island,['Reunion','Mayotte']);add('peak-as',PEAKS,['Mount Sinai']);add('desert-as',KIND.desert,['Sinai']);add('nr-pacisl',TW.filter(p=>p.iso==='USA'&&p.st==='HI'),TW.filter(p=>p.iso==='USA'&&p.st==='HI').map(p=>p.raw))}
{const r=byId['range-eu'],i=byId['is-eu'],n=byId['is-as'];if(r)r.pool=r.pool.filter(p=>p.name!=='Pontic Mountains');if(i&&n)i.pool=i.pool.concat(n.pool.filter(p=>p.name==='Novaya Zemlya'&&!i.pool.includes(p)))}
for(const q of PROMPTS){const f=FILES.find(f=>f[0].test(q.id));q.more=f?f[1]:'';q.moreKind=f?f[2]:''}
// Lands without their own entry stand with a neighbour, so an island in Puerto Rico counts as Caribbean
const NEXT={ALA:'FIN',FRO:'DNK',IMN:'GBR',JEY:'GBR',GGY:'GBR',GIB:'ESP',PRI:'DOM',VIR:'ATG',VGB:'ATG',AIA:'ATG',MSR:'ATG',GLP:'ATG',MTQ:'ATG',BLM:'ATG',MAF:'ATG',SXM:'ATG',CYM:'JAM',TCA:'BHS',CUW:'TTO',ABW:'TTO',BES:'TTO',BMU:'BHS',GRL:'CAN',SPM:'CAN',GUF:'SUR',FLK:'ARG',NCL:'VUT',PYF:'TON',WLF:'TON',ASM:'WSM',COK:'WSM',NIU:'TON',TKL:'WSM',GUM:'FSM',MNP:'FSM',NFK:'AUS',PCN:'TON',MYT:'COM',REU:'MUS',SHN:'STP',ESH:'MAR',HKG:'CHN',MAC:'CHN',SOL:'SOM'};
// A Russian or Turkish town already in the main list keeps the side it has there
let SIDES;const wrongSide=(iso,n,e)=>{if(!SPLIT.test(iso))return false;if(!SIDES){SIDES=new Map();for(const p of TW)if(SPLIT.test(p.iso))for(const k of p.keys)SIDES.set(p.iso+k,(SIDES.get(p.iso+k)||'')+p.f)}const f=SIDES.get(iso+norm(n));return f!=null&&!f.includes(e)};
const fits=(q,iso,f,n)=>{const id=q.id,c=NEXT[iso]||iso,on=t=>(CONTS[c]||[]).includes(t),tag=t=>!!TAGS[c]&&TAGS[c].has(t),far=f.includes('f');
 const land=t=>t==='eu'?on('eu')&&!far&&(!/^(RUS|TUR|KAZ|ESP|PRT|DNK|GBR|GEO|AZE|GRC|CYP|FRA|NLD|NOR)$/.test(c)||f.includes('e')||NEXT[iso]!=null):t==='as'?on('as')&&(!/^(RUS|TUR|EGY|IDN|YEM)$/.test(c)||f.includes('a')||c==='IDN'||c==='YEM'):on(t);
 if(id==='nr-balkans'&&c==='TUR')return f.includes('e')&&!wrongSide(c,n,'e');
 let m;if(/^(is|ri|la|pe|gu|sr|ra|l-(cape|waterfall|canyon|plateau|peninsula))$/.test(id))return true;if(id==='vo')return f.includes('v');
 if(m=/^(?:lw-[a-z]+|lt-)([a-z])$/.exec(id))return norm(n)[0]===m[1]||strip(n)[0]===m[1];
 if(m={ism:'m',isp:'p',ise:'i',isn:'n','l-caribisle':'c','cp-t':'t','cp-s':'s'}[id])return f.includes(m);
 if(m=/^(?:is|river|lake|peak|range|nc)-(..)$/.exec(id))return land(m[1])&&!(id[0]==='n'&&/eu|as/.test(m[1])&&wrongSide(c,n,m[1]==='eu'?'e':'a'));
 if(m=/^(?:z-[a-z]+|nr|ct)-(.+)$/.exec(id))return tag(m[1])&&!far&&!(/^nr-.*(eur|nordic)/.test(id)&&wrongSide(c,n,'e'))&&(!/^(RUS|TUR)$/.test(c)||f.includes('e')||!/eur|nordic|balkans/.test(m[1]));return false};
const TEXT={},JOBS={};
const gotMore=(file,t)=>{const at=[];let i=t.indexOf('\n');let a='';const part={};while(i>=0&&i+1<t.length){if(t[i+1]==='#'){if(a)part[a][1]=i;a=t[i+2];part[a]=[i+3,t.length]}else at.push(i+1);i=t.indexOf('\n',i+1)}TEXT[file]={t,at,part}};
const moreIn=q=>!q.more||!!TEXT[q.more],loadMore=q=>!q.more||TEXT[q.more]?Promise.resolve(true):JOBS[q.more]??=new Promise(done=>{const e=document.createElement('script');e.src='more-'+q.more+'.js?2';e.onload=()=>done(true);e.onerror=()=>{JOBS[q.more]=null;e.remove();done(false)};document.head.append(e)});
// Every way to write a letter, so "sao" finds "São"
const LETTER={},PAIR={ae:'æ',oe:'œ',th:'þ',ss:'ß'};{for(let c=0xc0;c<0x1f00;c++){if(c===0x250)c=0x1e00;const ch=String.fromCharCode(c),n=norm(ch);if(n.length===1&&n!==ch)LETTER[n]=(LETTER[n]||n)+ch}}
const loosely=w=>{let o='';for(let i=0;i<w.length;i++){const p=w.slice(i,i+2),c=LETTER[w[i]]?'['+LETTER[w[i]]+']':w[i];if(PAIR[p]){o+=`(?:${PAIR[p]}|${c}['’‘\`ʻʼ]?${LETTER[w[i+1]]?'['+LETTER[w[i+1]]+']':w[i+1]})`;i++}else o+=c;o+="['’‘`ʻʼ]?"}return o};
// Is this name far better known as something else: a country, a state, a big city, or a landmark of another kind?
let STARS=null;const famous=(l,kind)=>{if(!STARS){STARS=new Map();for(const p of PLACES)if(p.o<=(p.kind==='country'?58:40))for(const x of p.keys.concat(p.loose)){const e=STARS.get(x);if(!e||p.o<e.o)STARS.set(x,p)}}const p=STARS.get(l);return p&&p.kind!==kind&&p.kind!=='x'+kind&&!(kind==='town'&&/town|uscap/.test(p.kind))?p:null};
const seek=(text,q)=>{const src=q.more&&TEXT[q.more];if(!src)return null;const k=norm(text).replace(/^koh /,'ko '),l=strip(k);if(k.length<2)return null;
 // One letter away from a famous one is a typing slip, not a rare find
 if(l.length>=5&&!famous(l,q.moreKind)){const near=q.pool.find(p=>!p.more&&p.o<=50&&p.keys.concat(p.loose).some(n=>n.length>4&&n!==l&&slip(l,n,1)<=1&&!(k!==l&&n.length!==l.length)));if(near)return near}
 const {t,at,part}=src,[from,to]=part[l[0]]||[0,0],re=new RegExp(l.split(' ').map(loosely).join('[^a-z0-9|\\n]+(?:[a-z]{1,9}[^a-z0-9|\\n]+){0,2}?'),'gi'),head=x=>{let a=0,b=at.length-1;while(a<b){const m=(a+b+1)>>1;at[m]<=x?a=m:b=m-1}return at[a]};
 let m,past=-1,best=null;const lands={};re.lastIndex=from;while((m=re.exec(t))&&m.index<to){if(m.index<past)continue;let a=m.index;while(a>0&&t[a-1]!=='|'&&t[a-1]!==':'&&t[a-1]!=='\n')a--;let b=m.index+m[0].length;while(b<t.length&&t[b]!=='|'&&t[b]!=='\n'&&t[b]!==':')b++;past=b;if(t[b]===':'||a===0)continue;
  const n=t.slice(a,b),nk=norm(n),full=nk===k;if(!full&&strip(n)!==l)continue;const h=head(a),[kind,iso,f,lv]=t.slice(h,t.indexOf(':',h)).split('.');if(kind!==q.moreKind||!fits(q,iso,f,n))continue;
  (lands[n]=lands[n]||new Set()).add(iso);const v=(full?10:0)+ +lv[0];if(!best||v>best.v)best={n,v,lv:+lv[0],full,sure:lv[1]==='k'}}
 if(!best||q.cut&&q.cut.has(strip(best.n)))return null;
 // A name famous for something else needs its full name: "Alaska" is the state, "Alaska Island" is the island, and an easy guess
 const star=famous(l,q.moreKind);if(star&&!best.sure&&(!best.full||q.moreKind!=='town'&&k===l&&star.o<=25))return null;
 // Capri is in Italy. An Isle of Capri elsewhere needs its full name
 const twin=STARS.get(l);if(!best.full&&!best.sure&&twin&&(twin.kind===q.moreKind||twin.kind==='x'+q.moreKind)&&!q.pool.includes(twin))return null;if(star&&!best.sure)best.lv=3;
 const have=q.pool.find(p=>p.name===best.n);if(have)return have;
 const sc=scores(q),where=lands[best.n],p=new Place(q.moreKind,[best.n],[0,88,66,45][best.lv],{more:true,...(q.moreKind==='town'?{iso:where.size===1?[...where][0]:'',f:''}:{in:where.size>3?new Set():where,tags:new Set()})});q.pool=q.pool.concat(p);sc.set(p,[0,85,60,30][best.lv]);return p};
const find=(text,q,taken)=>{const k=norm(text),l=strip(text);if(!k)return{};const free=p=>!taken.has(p.name),pool=q.pool;
 let hit=pool.filter(p=>p.keys.includes(k));if(!hit.length&&l.length>1){const big=q.more&&k===l?famous(l,q.moreKind):null;hit=pool.filter(p=>!p.more&&(p.loose.includes(l)&&!(big&&p.loose[0]!==l)||p.short.includes(k)));
  // "London" means London, not the City of London, even when London itself doesn't fit
  const star=index().get(k);if(star&&star.kind==='town')hit=hit.filter(p=>p.kind!=='town'||p.iso!==star.iso||p.o<=star.o)}
 if(!hit.length&&q.also){const p=C.find(p=>q.also.has(p.iso)&&(p.keys.includes(k)||p.loose.includes(l)));if(p){scores(q).set(p,30);q.pool=q.pool.concat(p);hit=[p]}}
 if(!hit.length){const x=seek(text,q);if(x)hit=[x]}
 if(!hit.length){const other=index().get(k);if(other&&(other.o<75||k.length<6))return{other};
  // How far off a spelling may be depends on the name itself, not on words like "island"
  const max=l.length>=9?2:k.length>=5?1:0;
  if(max){let best=max+1;for(const p of pool)for(const n of p.keys.concat(p.loose)){if(n.length<5||(l.length<5&&n[0]!==k[0]&&n[0]!==l[0]))continue;const d=Math.min(slip(k,n,max),slip(l,n,max));if(d<best){best=d;hit=[p]}else if(d===best&&d<=max)hit.push(p)}}
  if(!hit.length)return{other}}
 const open=hit.filter(free);return open.length?{hit:easiest(open)}:{taken:hit[0]}};
const SUB={USA:{AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming'},GBR:{ENG:'England',SCT:'Scotland',WLS:'Wales',NIR:'Northern Ireland'}};
const where=p=>{if(p.kind==='town'||p.kind==='adm'){const s=SUB[p.iso]&&SUB[p.iso][p.st];return s?s.replace(/, (USA|Australia)/,''):CNAME[p.iso]||''}if(p.in&&p.in.size)return[...p.in].slice(0,3).map(c=>CNAME[c]).filter(Boolean).join(', ');return''};
return{PLACES,PROMPTS,byId,find,score,scores,rarity,where,norm,index,CNAME,seek,gotMore,loadMore,moreIn,stars:kind=>{famous('',kind);return[...STARS.keys()].filter(k=>famous(k,kind))}};
})());
if (window.MANTLAS.ready) window.MANTLAS.ready();
