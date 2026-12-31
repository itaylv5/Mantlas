// Fairness check: answers whose fair value is widely agreed, tested against the live scoring.
// "a-b" means anything from a to b points is fair. Usage: node check.js [prompts.js] [atlas.js]
const fs = require('fs'), path = require('path'), load = f => new Function('window', fs.readFileSync(f, 'utf8'))(global.window);
global.window = {}; const dir = path.join(__dirname, '..');
load(process.argv[3] || path.join(dir, 'atlas.js')); load(process.argv[2] || path.join(dir, 'prompts.js')); const M = window.MANTLAS;
const FAIR = {
  'w-coastal': 'France 10|Italy 10|Japan 10|Spain 10|Australia 10|Greece 10|Iraq 60-85|DR Congo 60-100|Bosnia 85-100|Jordan 60-85|Slovenia 60-85|Togo 85|Syria 30-60|Germany 10-30|Vanuatu 60-85|Tuvalu 85-100|Nauru 85-100',
  't-med': 'Italy 10|Greece 10|Spain 10|France 10|Turkey 10-30|Egypt 10-30|Bosnia 85-100|Slovenia 60-100|Monaco 60-85|Syria 30-85|Malta 30-60',
  't-pacific': 'Japan 10|USA 10|Australia 10|Honduras 60-85|France 30-85|Thailand 30-60|Tuvalu 85-100|Canada 10-30|Russia 10-30',
  't-atlantic': 'USA 10|Brazil 10|Portugal 10-30|DR Congo 60-85|Chile 30-60|Germany 10-30|Morocco 10-30',
  't-indian': 'India 10|Israel 60-85|Jordan 60-85|Madagascar 10-30|Kenya 10-30|Iraq 60-85|Egypt 30-60',
  't-landlocked': 'Switzerland 10|Austria 10|Nepal 10|Mongolia 10|Bolivia 10-30|Liechtenstein 60-100|Azerbaijan 60-85|Kazakhstan 30|Eswatini 85-100|Turkmenistan 60-100|Hungary 10-30',
  't-monarchy': 'UK 10|Spain 10|Japan 10|Saudi Arabia 10|Papua New Guinea 60-85|Tuvalu 85-100|Lesotho 60-85|Canada 10-30|Jamaica 30-60|Andorra 85-100|Belize 60-85|Sweden 10-30',
  't-spanish': 'Spain 10|Mexico 10|Argentina 10|Equatorial Guinea 100|Uruguay 30-85|Peru 10-30',
  't-french': 'France 10|Canada 10|Belgium 10|Switzerland 10|Vanuatu 85-100|Equatorial Guinea 85-100|Senegal 30-60|Rwanda 30-85',
  't-lang-ar': 'Egypt 10|Saudi Arabia 10|Iraq 10|Comoros 85-100|Chad 60-85|Djibouti 60-85|Morocco 10-30',
  't-lang-en': 'USA 10|UK 10|Australia 10|India 10|Sudan 60-85|Micronesia 85-100|South Africa 10-30',
  't-cur-dollar': 'USA 10|Canada 10|Australia 10|Ecuador 30-85|Timor-Leste 85-100|El Salvador 60-85|Suriname 60-85|New Zealand 10-30',
  't-euro': 'France 10|Germany 10|Italy 10|Kosovo 85-100|Montenegro 85-100|Andorra 85-100|Ireland 10-30',
  't-cw': 'UK 10|Canada 10|Australia 10|India 10|Mozambique 60-85|Togo 85-100|Gabon 85-100|Rwanda 60-85|Kenya 10-30',
  't-nato': 'USA 10|UK 10|Germany 10|France 10|Iceland 30-85|North Macedonia 85-100|Montenegro 85-100|Turkey 10-30|Luxembourg 60-85',
  't-eumem': 'France 10|Germany 10|Italy 10|Malta 60-85|Cyprus 60-85|Slovenia 60-100|Croatia 30-60|Poland 10-30',
  't-exbrit': 'India 10|Australia 10|Canada 10|Vanuatu 85-100|Cameroon 60|Jordan 30-60|Egypt 10-30|Kiribati 85-100',
  't-exfran': 'Vietnam 10|Algeria 10|Haiti 10-30|Dominica 85-100|Vanuatu 85-100|USA 10-30|Mauritius 60-85',
  't-muslim': 'Saudi Arabia 10|Iran 10|Pakistan 10|Indonesia 10|Turkey 10|Albania 60-85|Sierra Leone 60-85|Kosovo 85-100|Nigeria 10-60',
  't-left': 'UK 10|Australia 10|Japan 10|Suriname 85-100|Mozambique 60-85|Indonesia 30-60|Thailand 10-30',
  't-animal': 'Mexico 10|Albania 30|Andorra 100|Spain 30-60|Sri Lanka 10-30|Egypt 10', 't-flagcross': 'UK 10|Switzerland 10|Sweden 10|Andorra 85-100|Portugal 30-60|Greece 10-30',
  't-redwhite': 'Japan 10|Canada 10|Poland 10-30|Tonga 85-100|Qatar 30-60', 't-capbig': 'USA 10|Australia 10|Canada 10|Brazil 10|Turkey 10|Liechtenstein 85-100|Malta 60-85|Philippines 30-60|Gambia 85-100',
  't-onestar': 'Italy 10|Iceland 10|Japan 10|Indonesia 10|France 30-60|Eritrea 85|Comoros 85-100|Cameroon 60-85', 't-equator': 'Brazil 10|Ecuador 10|Kenya 10|Indonesia 10|Kiribati 85-100|Maldives 60-85|Sao Tome and Principe 85-100',
  't-tropic': 'Brazil 10|Mexico 10|China 10-30|Bahamas 60-85|Paraguay 60-85', 't-island': 'Japan 10|UK 10|Cuba 10|Ireland 10|Brunei 60-85|Tuvalu 85-100|Haiti 30-60|Papua New Guinea 60',
  't-onenb': 'Portugal 10-30|Canada 10|South Korea 10|Brunei 85|Timor-Leste 85-100|Gambia 85-100', 't-nile': 'Egypt 10|Sudan 10|Burundi 85-100|DR Congo 60-85', 't-danube': 'Austria 10-30|Hungary 10-30|Moldova 100|Germany 10-30',
  't-mideast': 'Iran 10|Iraq 10|Israel 10|Cyprus 85-100|Bahrain 60-100', 't-balkans': 'Serbia 10|Turkey 30-60|North Macedonia 60-100|Croatia 10-30', 't-eaf': 'Kenya 10|Ethiopia 10|Comoros 85-100|Seychelles 85-100|Tanzania 10-30',
  'b-CHN': 'Russia 10|India 10|North Korea 10-30|Bhutan 85-100|Vietnam 10-30', 'b-FRA': 'Spain 10|Germany 10|Italy 10|Brazil 60-85|Suriname 85-100|Netherlands 30-60', 'b-RUS': 'China 10|Ukraine 10|North Korea 30-85|Norway 30-60|Poland 30-60|Finland 10-30',
  'c-af': 'Egypt 10|Nigeria 10|South Africa 10|Kenya 10|Eswatini 60-100|Comoros 85-100|Sao Tome and Principe 85-100|Ghana 10-30|Gabon 60|Chad 30-60', 'c-eu': 'France 10|UK 10|Italy 10|Kazakhstan 60-85|Moldova 60-85|Andorra 85-100|San Marino 60-100|Slovenia 60|Portugal 10',
  'c-as': 'China 10|Japan 10|India 10|Egypt 60-85|Bhutan 60-85|Timor-Leste 85-100|Cyprus 60-85|Kyrgyzstan 60-85|Thailand 10', 'c-na': 'USA 10|Canada 10|Mexico 10|Belize 60|Saint Kitts and Nevis 85-100|Panama 30', 'c-sa': 'Brazil 10|Argentina 10|Suriname 85-100|Guyana 60-100|Uruguay 30-60', 'c-oc': 'Australia 10|New Zealand 10|Fiji 10-30|Tuvalu 85-100|Palau 85-100',
  'sz-af': 'Algeria 10-30|Mauritania 60-100|Egypt 10-60|DR Congo 10-30', 't-big': 'China 10|India 10|USA 10|Ethiopia 60-85|DR Congo 60-100|Egypt 10-60', 'w-any': 'France 10|USA 10|Iraq 10-30|Tuvalu 85-100|Togo 60-85|Peru 10-30|Croatia 30|Lesotho 85', 'w-south': '', 'w-nb0': 'Japan 10|Australia 10|Cuba 10|Kiribati 85-100|Iceland 10-30',
  'k-eu': 'Paris 10|London 10|Rome 10|Tirana 60-85|Vaduz 85-100|Chisinau 60-85|Oslo 10-30|Zagreb 30-60', 'k-as': 'Tokyo 10|Beijing 10|Thimphu 85|Dushanbe 85|Bangkok 10|Dili 85-100', 'k-af': 'Cairo 10|Nairobi 10|Moroni 85-100|Lilongwe 60-85|Lagos 0', 'in-FRA': 'Paris 10|Lyon 10|Marseille 10|Nice 10|Rouen 10-30|Limoges 30|Aurillac 60-85', 'in-USA': 'Chicago 10|Boston 10|Tulsa 30|Boise 30|Fargo 30-60|Duluth 30-60|Marfa 60-85', 'in-GBR': 'London 10|Manchester 10|Swindon 30|Hereford 30-60|Tadcaster 60-85', 'in-RUS': 'Moscow 10|Kazan 10-30|Tver 30-60|Murmansk 30', 'nc-as': 'Mumbai 10|Shanghai 10|Osaka 10|Samarkand 30|Chittagong 30|Surat 30', 'nc-af': 'Lagos 10|Casablanca 10|Timbuktu 10-30|Kumasi 30|Mombasa 10-30',
  'ri': 'Nile 10|Amazon 10|Thames 10|Mekong 10-30|Limpopo 30-60|Orinoco 30-60', 'pe': 'Everest 10|Kilimanjaro 10|Denali 10-30|Chimborazo 30-60', 'rg-USA': 'California 10|Texas 10|Florida 10|Delaware 85-100|Idaho 30-85|Rhode Island 85-100', 'se': 'Red Sea 10|Black Sea 10|Laptev 85-100|Coral Sea 30|Kara 60-85'
};
const alias = { USA: 'United States', UK: 'United Kingdom', Bosnia: 'Bosnia and Herzegovina', Everest: 'Mount Everest', Marfa: 'Marfa' };
let ok = 0, n = 0; const off = [];
for (const [id, list] of Object.entries(FAIR)) { const q = M.byId[id]; if (!list) continue; if (!q) { console.log('no prompt', id); continue; }
  for (const item of list.split('|')) { const m = /^(.+) (\d+)(?:-(\d+))?$/.exec(item), r = M.find(alias[m[1]] || m[1], q, new Set()); if (+m[2] === 0) { n++; r.hit ? off.push(`${id} ${m[1]} should not fit`) : ok++; continue; } n++; if (!r.hit) { off.push(`${id} ${m[1]} not found`); continue; } const s = M.score(q, r.hit), lo = +m[2], hi = +(m[3] || m[2]); s >= lo && s <= hi ? ok++ : off.push(`${id} ${m[1]} is ${s}, fair ${lo}${m[3] ? '-' + hi : ''}`); } }
console.log(`${ok} of ${n} fair (${Math.round(ok / n * 100)}%)`); if (!process.env.QUIET) console.log(off.join('\n'));
