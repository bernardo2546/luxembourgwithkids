{
const ITEMS=window.LWK_DATA||[];
// Categories: 10 groups, each split into finer types. Every listing gets a group (x.cat) and a type (x.sc),
// worked out from the listing's own category, sub-type and title (never guessed beyond that).
const GROUPS=[
 ['parents',[['playsess','🧸'],['meet','☕'],['classes','🤸'],['talks','💬']]],
 ['play',[['indoor','🏠'],['jump','🤾'],['games','🎳'],['plmore','🧩']]],
 ['out',[['playg','🛝'],['nature','🌳']]],
 ['animals',[['farm','🐐']]],  // 30 Dec (Bernardo): split off from "Outdoors & animals"
 ['water',[['pool','🏊'],['babyswim','👶'],['waterplay','💦']]],
 ['sport',[['climb','🧗'],['ice','⛸️'],['smore','⚽']]],
 ['culture',[['museum','🏛️'],['workshop','🎓'],['books','📚'],['shows','🎭'],['cinema','🎬']]],
 ['create',[['craft','🎨']]],  // 30 Dec (Bernardo): art, craft, photo and making workshops; circus, coding, language, theatre and music ones stay in culture
 ['season',[['xmas','🎄'],['carnival','🎉'],['markets','🎪']]],
 ['shopping',[['mall','🏬']]]];
// names: group names, then type names, per language (missing ones fall back to English)
const CATN={
 en:{parents:'Baby & parent meetups',play:'Indoor play',out:'Outdoor play',animals:'Animals & Farms',water:'Water & swimming',sport:'Sport',culture:'Culture & shows',create:'Creative workshops',craft:'Creative workshops',season:'Festivals & seasonal',shopping:'Shopping centres',
  playsess:'Play sessions',meet:'Parents’ meet-ups',classes:'Baby & toddler classes',talks:'Talks for parents',indoor:'Indoor playgrounds',jump:'Trampolines & adventure',games:'Bowling & games',plmore:'Workshops & more',playg:'Playgrounds & parks',nature:'Nature & walks',farm:'Animals & Farms',pool:'Swimming pools',babyswim:'Baby swimming',waterplay:'Lakes & water play',climb:'Climbing',ice:'Ice skating',smore:'More sports',museum:'Museums & castles',workshop:'Kids’ workshops',books:'Libraries & stories',shows:'Shows & concerts',cinema:'Cinema',xmas:'Christmas',carnival:'Carnival',markets:'Markets & traditions',mall:'Shopping centres',
  qp:'Quick pick',qpH:'tap one to see just that, busiest first',map:'map'},
 fr:{parents:'Rencontres bébés & parents',play:'Jeux en intérieur',out:'Jeux en plein air',animals:'Animaux & fermes',water:'Eau & natation',sport:'Sport',culture:'Culture & spectacles',create:'Ateliers créatifs',craft:'Ateliers créatifs',season:'Fêtes & saisons',shopping:'Centres commerciaux',
  playsess:'Séances de jeu',meet:'Rencontres de parents',classes:'Cours bébés & tout-petits',talks:'Conférences pour parents',indoor:'Aires de jeux couvertes',jump:'Trampolines & aventure',games:'Bowling & jeux',plmore:'Ateliers & plus',playg:'Aires de jeux & parcs',nature:'Nature & balades',farm:'Animaux & fermes',pool:'Piscines',babyswim:'Bébés nageurs',waterplay:'Lacs & jeux d’eau',climb:'Escalade',ice:'Patinage',smore:'Autres sports',museum:'Musées & châteaux',workshop:'Ateliers enfants',books:'Bibliothèques & contes',shows:'Spectacles & concerts',cinema:'Cinéma',xmas:'Noël',carnival:'Carnaval',markets:'Marchés & traditions',mall:'Centres commerciaux',
  qp:'Choix rapide',qpH:'touchez-en un pour ne voir que celui-ci, les plus fournis d’abord',map:'carte'},
 de:{parents:'Baby- & Elterntreffs',play:'Indoor-Spielen',out:'Draußen spielen',animals:'Tiere & Bauernhöfe',water:'Wasser & Schwimmen',sport:'Sport',culture:'Kultur & Bühne',create:'Kreativ-Workshops',craft:'Kreativ-Workshops',season:'Feste & Saison',shopping:'Einkaufszentren',
  playsess:'Spielgruppen',meet:'Elterntreffs',classes:'Baby- & Kleinkindkurse',talks:'Vorträge für Eltern',indoor:'Indoor-Spielplätze',jump:'Trampolin & Abenteuer',games:'Bowling & Spiele',plmore:'Workshops & mehr',playg:'Spielplätze & Parks',nature:'Natur & Spaziergänge',farm:'Tiere & Bauernhöfe',pool:'Schwimmbäder',babyswim:'Babyschwimmen',waterplay:'Seen & Wasserspiel',climb:'Klettern',ice:'Eislaufen',smore:'Weitere Sportarten',museum:'Museen & Burgen',workshop:'Kinder-Workshops',books:'Bibliotheken & Geschichten',shows:'Shows & Konzerte',cinema:'Kino',xmas:'Weihnachten',carnival:'Fasching',markets:'Märkte & Traditionen',mall:'Einkaufszentren',
  qp:'Schnellauswahl',qpH:'antippen, um nur das zu sehen, die meisten zuerst',map:'Karte'},
 lb:{parents:'Treffen fir Puppelcher & Elteren',play:'Indoor-Spillen',out:'Dobausse spillen',animals:'Déieren & Bauerenhaff',water:'Waasser & Schwammen',sport:'Sport',culture:'Kultur & Bühn',create:'Kreativ Workshops',craft:'Kreativ Workshops',season:'Fester & Saison',shopping:'Akafszentren',
  playsess:'Spillgruppen',meet:'Elterentreffen',classes:'Coursen fir Puppelcher & Kleng',talks:'Virträg fir Elteren',indoor:'Indoor-Spillplazen',jump:'Trampolin & Aventure',games:'Bowling & Spiller',plmore:'Workshops & méi',playg:'Spillplazen & Parken',nature:'Natur & Spadséiergäng',farm:'Déieren & Bauerenhaff',pool:'Schwämmen',babyswim:'Puppelchersschwammen',waterplay:'Weieren & Waasserspill',climb:'Klammen',ice:'Schlittschong',smore:'Aner Sportaarten',museum:'Muséeën & Schlässer',workshop:'Kanner-Workshops',books:'Bibliothéiken & Geschichten',shows:'Shows & Concerten',cinema:'Kino',xmas:'Chrëschtdag',carnival:'Fuesend',markets:'Mäert & Traditiounen',mall:'Akafszentren',
  qp:'Séier wielen',qpH:'dréck drop fir nëmmen dat ze gesinn, déi meeschten als éischt',map:'Kaart'},
 pt:{parents:'Encontros de bebés e pais',play:'Brincar em espaços cobertos',out:'Brincar ao ar livre',animals:'Animais e quintas',water:'Água e natação',sport:'Desporto',culture:'Cultura e espetáculos',create:'Oficinas criativas',craft:'Oficinas criativas',season:'Festas e épocas do ano',shopping:'Centros comerciais',
  playsess:'Sessões de brincadeira',meet:'Encontros de pais',classes:'Aulas para bebés e crianças pequenas',talks:'Palestras para pais',indoor:'Parques infantis cobertos',jump:'Trampolins e aventura',games:'Bowling e jogos',plmore:'Oficinas e mais',playg:'Parques infantis e jardins',nature:'Natureza e passeios',farm:'Animais e quintas',pool:'Piscinas',babyswim:'Natação para bebés',waterplay:'Lagos e jogos de água',climb:'Escalada',ice:'Patinagem no gelo',smore:'Outros desportos',museum:'Museus e castelos',workshop:'Oficinas para crianças',books:'Bibliotecas e histórias',shows:'Espetáculos e concertos',cinema:'Cinema',xmas:'Natal',carnival:'Carnaval',markets:'Mercados e tradições',mall:'Centros comerciais',
  qp:'Escolha rápida',qpH:'toca numa para ver só essa, as mais cheias primeiro',map:'mapa'},
 es:{parents:'Encuentros de bebés y padres',play:'Juego en interior',out:'Juego al aire libre',animals:'Animales y granjas',water:'Agua y natación',sport:'Deporte',culture:'Cultura y espectáculos',create:'Talleres creativos',craft:'Talleres creativos',season:'Fiestas y temporada',shopping:'Centros comerciales',
  playsess:'Sesiones de juego',meet:'Encuentros de padres',classes:'Clases para bebés y peques',talks:'Charlas para padres',indoor:'Parques infantiles cubiertos',jump:'Camas elásticas y aventura',games:'Bolos y juegos',plmore:'Talleres y más',playg:'Parques infantiles y jardines',nature:'Naturaleza y paseos',farm:'Animales y granjas',pool:'Piscinas',babyswim:'Natación para bebés',waterplay:'Lagos y juegos de agua',climb:'Escalada',ice:'Patinaje sobre hielo',smore:'Otros deportes',museum:'Museos y castillos',workshop:'Talleres infantiles',books:'Bibliotecas y cuentos',shows:'Espectáculos y conciertos',cinema:'Cine',xmas:'Navidad',carnival:'Carnaval',markets:'Mercados y tradiciones',mall:'Centros comerciales',
  qp:'Selección rápida',qpH:'toca una para ver solo esa, las que tienen más primero',map:'mapa'},
 it:{parents:'Incontri per bebè e genitori',play:'Giochi al coperto',out:'Giochi all’aperto',animals:'Animali e fattorie',water:'Acqua e nuoto',sport:'Sport',culture:'Cultura e spettacoli',create:'Laboratori creativi',craft:'Laboratori creativi',season:'Feste e stagioni',shopping:'Centri commerciali',
  playsess:'Gruppi di gioco',meet:'Incontri per genitori',classes:'Corsi per bebè e bimbi piccoli',talks:'Conferenze per genitori',indoor:'Parchi gioco al coperto',jump:'Trampolini e avventura',games:'Bowling e giochi',plmore:'Laboratori e altro',playg:'Parchi gioco e giardini',nature:'Natura e passeggiate',farm:'Animali e fattorie',pool:'Piscine',babyswim:'Nuoto per bebè',waterplay:'Laghi e giochi d’acqua',climb:'Arrampicata',ice:'Pattinaggio su ghiaccio',smore:'Altri sport',museum:'Musei e castelli',workshop:'Laboratori per bambini',books:'Biblioteche e storie',shows:'Spettacoli e concerti',cinema:'Cinema',xmas:'Natale',carnival:'Carnevale',markets:'Mercati e tradizioni',mall:'Centri commerciali',
  qp:'Scelta rapida',qpH:'toccane una per vedere solo quella, le più ricche per prime',map:'mappa'},
 ru:{parents:'Встречи для малышей и родителей',play:'Игры в помещении',out:'Игры на улице',animals:'Животные и фермы',water:'Вода и плавание',sport:'Спорт',culture:'Культура и спектакли',create:'Творческие мастерские',craft:'Творческие мастерские',season:'Праздники и сезонное',shopping:'Торговые центры',
  playsess:'Игровые группы',meet:'Встречи родителей',classes:'Занятия для малышей',talks:'Лекции для родителей',indoor:'Крытые игровые площадки',jump:'Батуты и приключения',games:'Боулинг и игры',plmore:'Мастерские и другое',playg:'Детские площадки и парки',nature:'Природа и прогулки',farm:'Животные и фермы',pool:'Бассейны',babyswim:'Плавание для малышей',waterplay:'Озёра и водные игры',climb:'Скалолазание',ice:'Катание на коньках',smore:'Другой спорт',museum:'Музеи и замки',workshop:'Детские мастер-классы',books:'Библиотеки и сказки',shows:'Спектакли и концерты',cinema:'Кино',xmas:'Рождество',carnival:'Карнавал',markets:'Ярмарки и традиции',mall:'Торговые центры',
  qp:'Быстрый выбор',qpH:'нажмите, чтобы видеть только это; сначала самые популярные',map:'карта'},
 zh:{parents:'婴儿与家长聚会',play:'室内游乐',out:'户外玩耍',animals:'动物与农场',water:'玩水与游泳',sport:'运动',culture:'文化与演出',create:'创意工作坊',craft:'创意工作坊',season:'节日与季节活动',shopping:'购物中心',
  playsess:'亲子游戏',meet:'家长聚会',classes:'婴幼儿课程',talks:'家长讲座',indoor:'室内游乐场',jump:'蹦床与探险',games:'保龄球与游戏',plmore:'工作坊等',playg:'游乐场与公园',nature:'自然与散步',farm:'动物与农场',pool:'游泳池',babyswim:'婴儿游泳',waterplay:'湖泊与戏水',climb:'攀岩',ice:'滑冰',smore:'其他运动',museum:'博物馆与城堡',workshop:'儿童工作坊',books:'图书馆与故事',shows:'演出与音乐会',cinema:'电影',xmas:'圣诞',carnival:'狂欢节',markets:'市集与传统',mall:'购物中心',
  qp:'快速选择',qpH:'点一个只看这一类，数量多的在前',map:'地图'}};
const SUBG={},SUBI={};GROUPS.forEach(([g,ss])=>ss.forEach(([k,i])=>{SUBG[k]=g;SUBI[k]=i}));
// a hands-on workshop where children make something (art, craft, photo, printing); circus, dance, theatre, coding, games ... are left out
const MAKE=/\b(paint\w*|watercolou?r|draw(ing)?|crafts?|ceramics?|clay|mosaic|piñata|embroider\w*|sew\w*|textiles?|sculpt\w*|prints?|printing|printmaking|legoprint|cyanotype|photo\w*|polaroid|film workshop|animation|mandala|paper|recycled|decorations?|creative|writing workshop|art (workshop|therapy)|(kids|children|you) create|create your|make (a|your( own)?|natural|live|stickers)|turn a|build strange|picture book|3d printers|symbolism of candles)\b/;
const NOMAKE=/\b(circus|cirque|juggl\w*|theatre|theaterlabos|danc\w*|coding|coder\w*|science labs|percussion|escape game|concert|board games|toys)\b/;
function classify(x){
 const k=classify0(x),s=(x.sub||'').toLowerCase(),a=((x.t||'')+' '+(x.d||'')).toLowerCase();
 const cand=k==='workshop'||s==='creativity'||(x.kind==='event'&&['museum','nature','xmas','classes','plmore'].includes(k)&&/workshop|atelier|\bpaint/.test(s+' '+a));
 return cand&&(MAKE.test(a)&&!NOMAKE.test(a)||s==='art centre')?'craft':k}
function classify0(x){
 const c=x.c0,s=(x.sub||'').toLowerCase(),tt=(x.t||'').toLowerCase(),d=(x.d||'').toLowerCase(),has=r=>r.test(tt);
 if(c==='swim')return s==='baby swimming'?'babyswim':'pool';
 if(has(/water play|waasserspill/)||(c==='animals'&&s==='lake'&&/\bswimming\b/.test(d)))return 'waterplay';
 if(s==='ice rink')return 'ice';
 if(c==='sport')return s==='climbing'?'climb':'smore';
 if(c==='party'&&s==='sport')return 'smore';
 if(c==='shopping')return 'mall';
 if(c==='parents'){if(s==='play'||s==='baby group')return 'playsess';if(s==="parents' meeting"||s==='parent talk')return 'meet';
  if(/becoming|health|nutrition|sleep|finance|education|transition|media|emotion|well-being/.test(s))return 'talks';return 'classes'}
 // 1 Jan (Bernardo): Indoor play is for indoor things only. Disc golf and paintball go to Sport, outdoor places and outings (lift, trains, boats, minigolf, theme parks) to Outdoor play
 if(c==='play'){if(s==='paintball'||has(/disc golf/))return 'smore';if(x.io==='out'||/^(outdoor activity|boat|train|theme park)$/.test(s))return 'nature';
  if(/indoor|play café|baby gym|role-play/.test(s))return 'indoor';if(/trampoline|adventure/.test(s))return 'jump';
  if(/bowling|arcade|escape|immersive|laser|minigolf/.test(s)||has(/escape game/))return 'games';return 'plmore'}
 if(c==='animals'){if(/playground/.test(s))return 'playg';if(/farm|animal|butterfly/.test(s)||(s==='outdoors'&&/\b(farm|animals|pony|horses)\b/.test(tt+' '+d)))return 'farm';return 'nature'}
 if(c==='xmas')return 'xmas';
 if(c==='party'){if(s==='show')return 'shows';if(s==='tradition')return 'markets';return 'carnival'}
 if(c==='fair')return 'markets';
 if(s==='cinema'||has(/\bkino|cinema\b/))return 'cinema';
 if(/workshop|course/.test(s)||has(/workshop|atelier|class\b|labo?\b|\blabs\b|camp\b|kids. day|make your|paint your|piñata/))return 'workshop';
 if(c==='library'||s==='story time'||has(/storytell|reading|read to/))return 'books';
 if(c==='music')return 'shows';
 return 'museum';
}
ITEMS.forEach(x=>{if(!x.c0){x.c0=x.cat;x.sc=classify(x);x.cat=SUBG[x.sc]}});
const CATS=GROUPS.map(g=>g[0]).filter(c=>ITEMS.some(x=>x.cat===c));
const SUBS=GROUPS.flatMap(([g,ss])=>ss.map(s=>s[0])).filter(k=>ITEMS.some(x=>x.sc===k));
const subsOf=g=>SUBS.filter(k=>SUBG[k]===g);
let CNT={},GCNT={};  // how many listings of each type match the other filters (shown next to each type)
const TODAY=(()=>{const n=new Date();const t=new Date(n.getFullYear(),n.getMonth(),n.getDate());const min=new Date(2026,11,14);return t<min?min:t})();
const ORIGINS=[['Luxembourg-Gare',49.6000,6.1340],['Kirchberg',49.6278,6.1597],['Strassen',49.6197,6.0721],['Bertrange',49.6106,6.0502],['Hesperange',49.5730,6.1616],['Bettembourg',49.5169,6.1055],['Esch-sur-Alzette',49.4960,5.9850],['Differdange',49.5208,5.8892],['Mersch',49.7490,6.1060],['Ettelbruck',49.8470,6.0985],['Wiltz',49.9667,5.9321]];
const COL={parents:'#e5508f',play:'#f08a24',out:'#2f8a50',animals:'#96612b',water:'#0a96d6',sport:'#14a38b',culture:'#7b61e0',create:'#c026d3',season:'#d6453d',shopping:'#5c6b7a'};
const WX=[[6,2,'rain',80],[5,1,'cloud',30],[1,-2,'snow',40],[4,0,'cloud',20],[7,3,'rain',70],[5,1,'sun',10],[3,-2,'sun',0]];
const ICON={sun:'<svg viewBox="0 0 30 30" aria-hidden="true"><g stroke="#ffaa1d" stroke-width="2.2" stroke-linecap="round"><path d="M15 3.5v2.4M15 24.1v2.4M3.5 15h2.4M24.1 15h2.4M6.9 6.9l1.7 1.7M21.4 21.4l1.7 1.7M6.9 23.1l1.7-1.7M21.4 8.6l1.7-1.7"/></g><circle cx="15" cy="15" r="6" fill="#ffbd2e"/></svg>',
 part:'<svg viewBox="0 0 30 30" aria-hidden="true"><g stroke="#ffaa1d" stroke-width="2" stroke-linecap="round"><path d="M11 2.8v2.2M2.8 11H5M5.2 5.2l1.5 1.5M16.8 5.2l-1.5 1.5"/></g><circle cx="11" cy="11" r="5" fill="#ffbd2e"/><path d="M11 25h12a4 4 0 0 0 .4-8 6.2 6.2 0 0 0-12-1.4A4.7 4.7 0 0 0 11 25z" fill="#c3cfd9" stroke="#fff" stroke-width="1.5"/></svg>',
 cloud:'<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M9 24h13.5a4.5 4.5 0 0 0 .5-9 7 7 0 0 0-13.6-1.6A5.3 5.3 0 0 0 9 24z" fill="#b4c2ce"/></svg>',
 rain:'<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M9 20h13.5a4.5 4.5 0 0 0 .5-9 7 7 0 0 0-13.6-1.6A5.3 5.3 0 0 0 9 20z" fill="#9fb1c0"/><path d="M11 23.5l-1.3 3.2M16 23.5l-1.3 3.2M21 23.5l-1.3 3.2" stroke="#2b8fd6" stroke-width="2.2" stroke-linecap="round"/></svg>',
 snow:'<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M9 20h13.5a4.5 4.5 0 0 0 .5-9 7 7 0 0 0-13.6-1.6A5.3 5.3 0 0 0 9 20z" fill="#b4c2ce"/><g fill="#5aa9df"><circle cx="10.5" cy="24.5" r="1.6"/><circle cx="15.5" cy="26.5" r="1.6"/><circle cx="20.5" cy="24.5" r="1.6"/></g></svg>'};

/* ---------- words ---------- */
// Russian needs three word forms after a number: 1 идея, 2 идеи, 5 идей
const ruN=(n,one,few,many)=>{const a=n%10,b=n%100;return a===1&&b!==11?one:a>1&&a<5&&(b<12||b>14)?few:many};
const T={
en:{pnHide:'Hide the menu and see the full map',pnShow:'Show the menu',svSave:'Save',svSaved:'Saved',svList:'Saved activities',svBack:'All activities',svEmpty:'Nothing saved yet. Tap the green Save button on an activity to find it here again.',svEnded:'Ended',svNote:'Saved on this device only, no account needed.',kidsAges:'Kids',kidAdd:'+ Another child',kidOne:'One child only',rep:'Report a problem',repM:'Hi! Something looks wrong on Luxembourg with kids:',repW:'What is wrong:',phA:'Photo',fxFree:'Free',fxIn:'Indoors',fxEv:'Events only',fxPl:'Places',fxClr:'Clear',fxL:'Narrow down',ofN:(n,m)=>n+' of '+m+' activities',locMac:'On a Mac: System Settings › Privacy & Security › Location Services, then turn on your browser.',locIos:'On iPhone: Settings › Privacy & Security › Location Services › Safari Websites › While Using the App.',locFail:'Could not find your location. Try again, or type your address.',locErr:'Location is off. Allow it in your browser settings.',wx3:'Next 3 days',phP:'Previous photo',phN:'Next photo',priceL:'Price',hi:'High',lo:'Low',fewer:'Fewer filters',late:'Not much left today',seeTm:'See tomorrow →',vSave:'Save my view',vSaved:'Saved ✓',vLoad:'My saved view',vReset:'Reset to default',carS:'🚗 Car',busS:'🚌\u00a0Public transport',grp:'Group pins',grp1:'Grouped: tap to show every pin',grp0:'Every pin shown: tap to group nearby pins',imprint:'Legal notice',privacy:'Privacy',filters:'Filters',see:n=>'Show '+n+(n===1?' activity':' activities'),near:'Near me',menu:'Menu',abT:'Who am I',abH:'Hi, I’m Bernardo.',ab1:'I’m a dad in Luxembourg, on parental leave with my little one. Every morning I asked the same question: what can we do today that’s close by, right for a toddler, and doesn’t mean a long trip in the car?',ab2:'The answers were scattered across commune websites, parents’ forums and social media. So I built Luxembourg with kids: one simple map of what’s on near you, matched to your child’s age and how far you want to go.',ab3:'It’s a small side project made with love. Know a place or event that’s missing? I’d love to hear from you.',abQ:'Questions or suggestions? Email me and I’ll answer quickly:',h1:'What shall we do today?',tag:'Little trips for little people, near you and right for today’s weather.',age:'Child’s age',trip:'Max trip',car:'Car',bus:'Public transport',when:'When',today:'Today',tomorrow:'Tomorrow',custom:'Pick dates',cdA:'From',cdB:'To',weekend:'This weekend',week:'Next 7 days',any:'Any time',io:'Inside or out',auto:'Either',in:'Indoor',out:'Outdoor',napT:'Skip nap time',mine:'My area',all:'All Luxembourg',loading:'Loading the map',home:'Home',
 ideas:n=>n===1?'1 activity found':n+' activities found',forAge:a=>' for your '+a,mo:'month old',yr:'year old',mos:'months',yrs:'years',hidden:'Hidden',far:'too far',ages:'other ages',dates:'other dates',nap:'during nap',show:'show',hide:'hide',
 page:'Event page',site:'Website',min:'min',allAges:'No age limit given',to:'to',
 rain:'Rain likely, indoor ideas first',dry:'Dry today, good for outside',sample:'sample forecast',nothing:'Nothing fits yet. Try a longer trip or more dates.',
 dgT:'WhatsApp summaries: coming soon',dgP:'We’re working on a weekly WhatsApp summary: five picks for the weekend, matched to your child’s age and where you live.',email:'Email me',wa:'WhatsApp',soon:'Coming soon.',
 legend:{parents:'Playgroups & classes',play:'Play centres',out:'Outdoors & animals',culture:'Culture & events',active:'Swim & sport',shopping:'Shopping centres'},more:'More filters',tod:'Time of day',anyT:'Any time',drag:'Tip: drag the home pin, or type your address',addr:'Your address',notF:'Address not found',cats:'Categories',selAll:'Select all',selNone:'Unselect all',untilD:'until ',nDates:n=>n+' dates until ',allc:'All',ofc:(n,m)=>n+' of '+m,dgB:'WhatsApp summaries, coming soon',
 foot:'Listings come from public event agendas and official venue websites; always check the event page before you go. Car times are worked out on the road network (speed limits, no traffic); public transport times are rough estimates. Descriptions, hours and prices are translated; names of places, events and organisers stay as they are. Map data © OpenStreetMap contributors and Overture Maps Foundation.'},
fr:{pnHide:'Masquer le menu et voir toute la carte',pnShow:'Afficher le menu',svSave:'Enregistrer',svSaved:'Enregistré',svList:'Activités enregistrées',svBack:'Toutes les activités',svEmpty:'Rien d’enregistré pour l’instant. Touchez le bouton vert Enregistrer sur une activité pour la retrouver ici.',svEnded:'Terminé',svNote:'Enregistré uniquement sur cet appareil, sans compte.',kidsAges:'Enfants',kidAdd:'+ Un autre enfant',kidOne:'Un seul enfant',rep:'Signaler un problème',repM:'Bonjour ! Quelque chose semble faux sur Luxembourg with kids :',repW:'Ce qui ne va pas :',phA:'Photo',fxFree:'Gratuit',fxIn:'Intérieur',fxEv:'Événements',fxPl:'Lieux',fxClr:'Effacer',fxL:'Affiner',ofN:(n,m)=>n+' sur '+m+' activités',locMac:'Sur Mac : Réglages Système › Confidentialité et sécurité › Service de localisation, puis activez votre navigateur.',locIos:'Sur iPhone : Réglages › Confidentialité et sécurité › Service de localisation › Sites web Safari › Lorsque l’app est active.',locFail:'Position introuvable. Réessayez ou tapez votre adresse.',locErr:'Localisation désactivée. Autorisez-la dans les réglages du navigateur.',wx3:'Les 3 prochains jours',phP:'Photo précédente',phN:'Photo suivante',priceL:'Prix',hi:'Max.',lo:'Min.',fewer:'Moins de filtres',late:'Plus grand-chose aujourd’hui',seeTm:'Voir demain →',vSave:'Enregistrer ma vue',vSaved:'Enregistré ✓',vLoad:'Ma vue enregistrée',vReset:'Réinitialiser',carS:'🚗 Voiture',busS:'🚌 Transports',grp:'Regrouper',grp1:'Repères regroupés : touchez pour tout afficher',grp0:'Tous les repères affichés : touchez pour regrouper',imprint:'Mentions légales',privacy:'Confidentialité',filters:'Filtres',see:n=>'Voir '+n+(n===1?' activité':' activités'),near:'Autour de moi',menu:'Menu',abT:'Qui suis-je',abH:'Bonjour, je suis Bernardo.',ab1:'Je suis papa au Luxembourg, en congé parental avec mon petit. Chaque matin, je me posais la même question : que faire aujourd’hui, pas trop loin, adapté à un tout-petit et sans long trajet en voiture ?',ab2:'Les réponses étaient éparpillées entre sites des communes, forums de parents et réseaux sociaux. J’ai donc créé Luxembourg with kids : une carte simple de ce qui se passe près de chez vous, selon l’âge de votre enfant et la distance que vous voulez parcourir.',ab3:'C’est un petit projet fait avec amour. Il manque un lieu ou un événement ? Écrivez-moi.',abQ:'Des questions ou des suggestions ? Écrivez-moi, je réponds vite :',h1:'On fait quoi aujourd’hui ?',tag:'De petites sorties pour les petits, près de chez vous et selon la météo du jour.',age:'Âge de l’enfant',trip:'Trajet max',car:'Voiture',bus:'Transports en commun',when:'Quand',today:'Aujourd’hui',tomorrow:'Demain',custom:'Choisir des dates',cdA:'Du',cdB:'Au',weekend:'Ce week-end',week:'7 prochains jours',any:'Toutes dates',io:'Dedans ou dehors',auto:'Les deux',in:'Intérieur',out:'Extérieur',napT:'Éviter la sieste',mine:'Mon coin',all:'Tout le Luxembourg',loading:'Chargement de la carte',home:'Maison',
 ideas:n=>n+(n===1?' activité trouvée':' activités trouvées'),forAge:a=>' pour votre enfant de '+a,mo:'mois',yr:'ans',mos:'mois',yrs:'ans',hidden:'Masqués',far:'trop loin',ages:'autres âges',dates:'autres dates',nap:'pendant la sieste',show:'afficher',hide:'masquer',
 page:'Page de l’événement',site:'Site web',min:'min',allAges:'Pas de limite d’âge indiquée',to:'à',
 rain:'Pluie probable, idées au sec d’abord',dry:'Temps sec, idéal dehors',sample:'prévision exemple',nothing:'Rien pour l’instant. Essayez un trajet plus long ou plus de dates.',
 dgT:'Résumés WhatsApp : bientôt disponibles',dgP:'Nous préparons un résumé WhatsApp hebdomadaire : cinq idées pour le week-end, selon l’âge de votre enfant et votre commune.',email:'Par e-mail',wa:'WhatsApp',soon:'Bientôt disponible.',
 legend:{parents:'Groupes de jeu & cours',play:'Aires de jeux couvertes',out:'Nature & animaux',culture:'Culture & événements',active:'Piscine & sport',shopping:'Centres commerciaux'},more:'Plus de filtres',tod:'Heure',anyT:'Toute la journée',drag:'Astuce : déplacez l’épingle maison ou tapez votre adresse',addr:'Votre adresse',notF:'Adresse introuvable',cats:'Catégories',selAll:'Tout sélectionner',selNone:'Tout désélectionner',untilD:'jusqu’au ',nDates:n=>n+' dates jusqu’au ',allc:'Toutes',ofc:(n,m)=>n+' sur '+m,dgB:'Résumés WhatsApp, bientôt disponibles',
 foot:'Les fiches proviennent d’agendas publics et des sites officiels des lieux ; vérifiez toujours la page de l’événement avant de partir. Temps en voiture calculés sur le réseau routier (limitations de vitesse, sans trafic) ; temps en transports en commun approximatifs. Descriptions, horaires et prix sont traduits ; les noms des lieux, des événements et des organisateurs restent tels quels. Données © contributeurs OpenStreetMap et Overture Maps Foundation.'},
de:{pnHide:'Menü ausblenden und ganze Karte sehen',pnShow:'Menü einblenden',svSave:'Merken',svSaved:'Gemerkt',svList:'Gemerkte Aktivitäten',svBack:'Alle Aktivitäten',svEmpty:'Noch nichts gemerkt. Tippe bei einer Aktivität auf den grünen Merken-Knopf, um sie hier wiederzufinden.',svEnded:'Vorbei',svNote:'Nur auf diesem Gerät gespeichert, kein Konto nötig.',kidsAges:'Kinder',kidAdd:'+ Weiteres Kind',kidOne:'Nur ein Kind',rep:'Problem melden',repM:'Hallo! Bei Luxembourg with kids scheint etwas nicht zu stimmen:',repW:'Was ist falsch:',phA:'Foto',fxFree:'Kostenlos',fxIn:'Drinnen',fxEv:'Nur Events',fxPl:'Orte',fxClr:'Löschen',fxL:'Eingrenzen',ofN:(n,m)=>n+' von '+m+' Aktivitäten',locMac:'Auf dem Mac: Systemeinstellungen › Datenschutz & Sicherheit › Ortungsdienste, dann Ihren Browser einschalten.',locIos:'Auf dem iPhone: Einstellungen › Datenschutz & Sicherheit › Ortungsdienste › Safari-Websites › Beim Verwenden der App.',locFail:'Standort nicht gefunden. Versuchen Sie es erneut oder geben Sie Ihre Adresse ein.',locErr:'Standort ist aus. Erlauben Sie ihn in den Browser-Einstellungen.',wx3:'Die nächsten 3 Tage',phP:'Vorheriges Foto',phN:'Nächstes Foto',priceL:'Preis',hi:'Höchstwert',lo:'Tiefstwert',fewer:'Weniger Filter',late:'Heute ist nicht mehr viel los',seeTm:'Morgen ansehen →',vSave:'Ansicht speichern',vSaved:'Gespeichert ✓',vLoad:'Meine Ansicht',vReset:'Zurücksetzen',carS:'🚗 Auto',busS:'🚌\u00a0Öffentlicher Verkehr',grp:'Gruppieren',grp1:'Gruppiert: tippen, um alle Pins zu zeigen',grp0:'Alle Pins sichtbar: tippen, um zu gruppieren',imprint:'Impressum',privacy:'Datenschutz',filters:'Filter',see:n=>n+(n===1?' Aktivität':' Aktivitäten')+' zeigen',near:'In meiner Nähe',menu:'Menü',abT:'Wer bin ich',abH:'Hallo, ich bin Bernardo.',ab1:'Ich bin Papa in Luxemburg und gerade in Elternzeit mit meinem Kleinen. Jeden Morgen stellte ich mir dieselbe Frage: Was können wir heute machen, in der Nähe, passend für ein Kleinkind und ohne lange Autofahrt?',ab2:'Die Antworten waren über Gemeinde-Websites, Elternforen und soziale Medien verstreut. Also habe ich Luxembourg with kids gebaut: eine einfache Karte mit allem, was in deiner Nähe los ist, passend zum Alter deines Kindes und zur gewünschten Entfernung.',ab3:'Ein kleines Herzensprojekt. Fehlt ein Ort oder eine Veranstaltung? Ich freue mich über deine Nachricht.',abQ:'Fragen oder Vorschläge? Schreib mir eine E-Mail, ich antworte schnell:',h1:'Was machen wir heute?',tag:'Kleine Ausflüge für Kleine, in deiner Nähe und passend zum Wetter.',age:'Alter des Kindes',trip:'Max. Fahrt',car:'Auto',bus:'Öffentlicher Verkehr',when:'Wann',today:'Heute',tomorrow:'Morgen',custom:'Daten wählen',cdA:'Von',cdB:'Bis',weekend:'Dieses Wochenende',week:'Nächste 7 Tage',any:'Jederzeit',io:'Drinnen oder draußen',auto:'Egal',in:'Drinnen',out:'Draußen',napT:'Mittagsschlaf aussparen',mine:'Meine Gegend',all:'Ganz Luxemburg',loading:'Karte wird geladen',home:'Zuhause',
 ideas:n=>n+(n===1?' Aktivität gefunden':' Aktivitäten gefunden'),forAge:a=>' für dein Kind mit '+a,mo:'Monaten',yr:'Jahren',mos:'Monate',yrs:'Jahre',hidden:'Ausgeblendet',far:'zu weit',ages:'andere Alter',dates:'andere Tage',nap:'während Schlafenszeit',show:'zeigen',hide:'ausblenden',
 page:'Zur Veranstaltung',site:'Webseite',min:'Min.',allAges:'Keine Altersangabe',to:'bis',
 rain:'Regen wahrscheinlich, Drinnen-Ideen zuerst',dry:'Trocken, gut für draußen',sample:'Beispielvorhersage',nothing:'Noch nichts passend. Längere Fahrt oder mehr Tage probieren.',
 dgT:'WhatsApp-Zusammenfassungen: kommen bald',dgP:'Wir arbeiten an einer wöchentlichen WhatsApp-Zusammenfassung: fünf Tipps fürs Wochenende, passend zum Alter deines Kindes und deinem Wohnort.',email:'Per E-Mail',wa:'WhatsApp',soon:'Kommt bald.',
 legend:{parents:'Spielgruppen & Kurse',play:'Indoor-Spielplätze',out:'Natur & Tiere',culture:'Kultur & Events',active:'Schwimmen & Sport',shopping:'Einkaufszentren'},more:'Weitere Filter',tod:'Tageszeit',anyT:'Ganztägig',drag:'Tipp: Haus-Pin verschieben oder Adresse eingeben',addr:'Deine Adresse',notF:'Adresse nicht gefunden',cats:'Kategorien',selAll:'Alle auswählen',selNone:'Alle abwählen',untilD:'bis ',nDates:n=>n+' Termine bis ',allc:'Alle',ofc:(n,m)=>n+' von '+m,dgB:'WhatsApp-Zusammenfassungen, kommen bald',
 foot:'Die Einträge stammen aus öffentlichen Veranstaltungskalendern und offiziellen Websites der Orte; bitte vor dem Besuch immer die Veranstaltungsseite prüfen. Autozeiten werden über das Straßennetz berechnet (Tempolimits, ohne Verkehr); ÖPNV-Zeiten sind grobe Schätzungen. Beschreibungen, Öffnungszeiten und Preise sind übersetzt; Namen von Orten, Veranstaltungen und Veranstaltern bleiben im Original. Kartendaten © OpenStreetMap-Mitwirkende und Overture Maps Foundation.'},
lb:{pnHide:'Menü verstoppen an déi ganz Kaart gesinn',pnShow:'Menü weisen',svSave:'Späicheren',svSaved:'Gespäichert',svList:'Gespäichert Aktivitéiten',svBack:'All Aktivitéiten',svEmpty:'Nach näischt gespäichert. Tipp bei enger Aktivitéit op de gréngen Knäppchen Späicheren, fir se hei erëmzefannen.',svEnded:'Eriwwer',svNote:'Nëmmen op dësem Apparat gespäichert, ouni Kont.',kidsAges:'Kanner',kidAdd:'+ Nach e Kand',kidOne:'Just ee Kand',rep:'Problem mellen',repM:'Moien! Bei Luxembourg with kids schéngt eppes net ze stëmmen:',repW:'Wat ass falsch:',phA:'Foto',fxFree:'Gratis',fxIn:'Dobannen',fxEv:'Nëmmen Evenementer',fxPl:'Plazen',fxClr:'Läschen',fxL:'Agrenzen',ofN:(n,m)=>n+' vun '+m+' Aktivitéiten',locMac:'Um Mac: Systemastellungen › Dateschutz & Sécherheet › Standuertservicer, dann Äre Browser aschalten.',locIos:'Um iPhone: Astellungen › Dateschutz & Sécherheet › Standuertservicer › Safari-Websäiten › Beim Benotze vun der App.',locFail:'Standuert net fonnt. Probéiert nach eng Kéier oder gitt Är Adress an.',locErr:'Standuert ass aus. Erlaabt en an den Astellunge vum Browser.',wx3:'Déi nächst 3 Deeg',phP:'Viregt Foto',phN:'Nächst Foto',priceL:'Präis',hi:'Héichst',lo:'Déifst',fewer:'Manner Filteren',late:'Haut ass net méi vill lass',seeTm:'Muer kucken →',vSave:'Meng Usiicht späicheren',vSaved:'Gespäichert ✓',vLoad:'Meng Usiicht',vReset:'Zrécksetzen',carS:'🚗 Auto',busS:'🚌\u00a0Ëffentlechen Transport',grp:'Gruppéieren',grp1:'Gruppéiert: tippen, fir all Pin ze weisen',grp0:'All Pins siichtbar: tippen, fir ze gruppéieren',imprint:'Impressum',privacy:'Dateschutz',filters:'Filteren',see:n=>n+(n===1?' Aktivitéit':' Aktivitéiten')+' weisen',near:'Bei mir',menu:'Menü',abT:'Wien sinn ech',abH:'Moien, ech sinn de Bernardo.',ab1:'Ech sinn e Papp zu Lëtzebuerg, am Congé parental mat mengem Klengen. All Moie stoung ech virun der selwechter Fro: wat kënne mir haut maachen, net ze wäit, passend fir e Klengkand an ouni laang Autosfahrt?',ab2:'D’Äntwerte waren iwwer Gemengewebsäiten, Elterenforen a sozial Medien verstreet. Dofir hunn ech Luxembourg with kids gebaut: eng einfach Kaart mat allem wat bei dir lass ass, passend zum Alter vun dengem Kand an zur Distanz déi s du fuere wëlls.',ab3:'E klengt Häerzensprojet. Feelt eng Plaz oder en Event? Schreif mir gär.',abQ:'Froen oder Virschléi? Schéck mir eng E-Mail, ech äntweren dir séier:',h1:'Wat maache mir haut?',tag:'Kleng Ausflich fir kleng Leit, no bei dir a passend zum Wieder.',age:'Alter vum Kand',trip:'Max. Rees',car:'Auto',bus:'Ëffentlechen Transport',when:'Wéini',today:'Haut',tomorrow:'Muer',custom:'Datumer wielen',cdA:'Vum',cdB:'Bis',weekend:'Dëse Weekend',week:'Nächst 7 Deeg',any:'Ëmmer',io:'Bannen oder dobaussen',auto:'Egal',in:'Bannen',out:'Dobaussen',napT:'Mëttesschlof ausloossen',mine:'Meng Géigend',all:'Ganz Lëtzebuerg',loading:'D’Kaart gëtt gelueden',home:'Doheem',
 ideas:n=>n+(n===1?' Aktivitéit fonnt':' Aktivitéite fonnt'),forAge:a=>' fir däi Kand vu(n) '+a,mo:'Méint',yr:'Joer',mos:'Méint',yrs:'Joer',hidden:'Verstoppt',far:'ze wäit',ages:'aner Alter',dates:'aner Deeg',nap:'während dem Schlof',show:'weisen',hide:'verstoppen',
 page:'Op d’Evenement',site:'Websäit',min:'Min.',allAges:'Keng Altersgrenz uginn',to:'bis',
 rain:'Wahrscheinlech Reen, bannen Iddien als éischt',dry:'Dréche, gutt fir dobaussen',sample:'Beispillprevisioun',nothing:'Nach näischt. Prob eng méi laang Rees oder méi Deeg.',
 dgT:'WhatsApp-Resuméen: kommen geschwënn',dgP:'Mir schaffen un engem wöchentleche WhatsApp-Resumé: fënnef Tipps fir de Weekend, passend zum Alter vun dengem Kand an zu denger Gemeng.',email:'Per E-Mail',wa:'WhatsApp',soon:'Kënnt geschwënn.',
 legend:{parents:'Spillgruppen & Coursen',play:'Spillzentren',out:'Natur & Déieren',culture:'Kultur & Evenementer',active:'Schwammen & Sport',shopping:'Akafszentren'},more:'Méi Filteren',tod:'Zäit',anyT:'Ganzen Dag',drag:'Tipp: Haus-Pin réckelen oder Adress aginn',addr:'Deng Adress',notF:'Adress net fonnt',cats:'Kategorien',selAll:'All auswielen',selNone:'All ofwielen',untilD:'bis ',nDates:n=>n+' Datumer bis ',allc:'All',ofc:(n,m)=>n+' vu '+m,dgB:'WhatsApp-Resuméen, kommen geschwënn',
 foot:'D’Agäng kommen aus ëffentlechen Agendaen an offiziellen Websäite vun de Plazen; kuckt ëmmer op d’Säit vum Evenement, ier Dir lass gitt. Autoszäite ginn iwwer d’Stroossennetz gerechent (Vitesslimitten, ouni Verkéier); Zäite mam ëffentlechen Transport si just Schätzungen. Beschreiwungen, Zäiten a Präisser sinn iwwersat; d’Nimm vun de Plazen, Evenementer an Organisateure bleiwen am Original. Kaartendaten © OpenStreetMap a Overture Maps Foundation.'},
pt:{pnHide:'Esconder o menu e ver o mapa inteiro',pnShow:'Mostrar o menu',svSave:'Guardar',svSaved:'Guardado',svList:'Atividades guardadas',svBack:'Todas as atividades',svEmpty:'Ainda não guardaste nada. Toca no botão verde Guardar numa atividade para a encontrares aqui.',svEnded:'Terminou',svNote:'Guardado só neste dispositivo, sem conta.',kidsAges:'Crianças',kidAdd:'+ Outra criança',kidOne:'Só uma criança',rep:'Reportar um problema',repM:'Olá! Algo parece errado no Luxembourg with kids:',repW:'O que está errado:',phA:'Foto',fxFree:'Grátis',fxIn:'Interior',fxEv:'Só eventos',fxPl:'Locais',fxClr:'Limpar',fxL:'Filtrar',ofN:(n,m)=>n+' de '+m+' atividades',locMac:'No Mac: Definições do Sistema › Privacidade e segurança › Serviços de localização e ative o seu navegador.',locIos:'No iPhone: Definições › Privacidade e segurança › Serviços de localização › Sites do Safari › Durante a utilização da app.',locFail:'Não foi possível encontrar a sua localização. Tente de novo ou escreva a sua morada.',locErr:'Localização desligada. Permita-a nas definições do navegador.',wx3:'Próximos 3 dias',phP:'Foto anterior',phN:'Foto seguinte',priceL:'Preço',hi:'Máx.',lo:'Mín.',fewer:'Menos filtros',late:'Já não há muito hoje',seeTm:'Ver amanhã →',vSave:'Guardar a minha vista',vSaved:'Guardado ✓',vLoad:'A minha vista guardada',vReset:'Repor predefinições',carS:'🚗 Carro',busS:'🚌 Transportes',grp:'Agrupar',grp1:'Agrupados: toca para mostrar todos os marcadores',grp0:'Todos os marcadores visíveis: toca para agrupar os mais próximos',imprint:'Informação legal',privacy:'Privacidade',filters:'Filtros',see:n=>'Ver '+n+(n===1?' atividade':' atividades'),near:'Perto de mim',menu:'Menu',abT:'Quem sou eu',abH:'Olá, sou o Bernardo.',ab1:'Sou pai no Luxemburgo, de licença parental com o meu pequenito. Todas as manhãs fazia a mesma pergunta: o que podemos fazer hoje, perto de casa, adequado a uma criança pequena e sem uma longa viagem de carro?',ab2:'As respostas estavam espalhadas por sites das comunas, fóruns de pais e redes sociais. Por isso criei o Luxembourg with kids: um mapa simples com o que se passa perto de ti, de acordo com a idade do teu filho e a distância que queres percorrer.',ab3:'É um pequeno projeto feito com carinho. Falta algum sítio ou evento? Escreve-me, vou gostar de saber.',abQ:'Perguntas ou sugestões? Envia-me um e-mail, respondo depressa:',h1:'O que vamos fazer hoje?',tag:'Pequenos passeios para os mais pequenos, perto de ti e à medida do tempo de hoje.',age:'Idade da criança',trip:'Viagem máx.',car:'Carro',bus:'Transportes públicos',when:'Quando',today:'Hoje',tomorrow:'Amanhã',custom:'Escolher datas',cdA:'De',cdB:'Até',weekend:'Este fim de semana',week:'Próximos 7 dias',any:'Qualquer data',io:'Dentro ou fora',auto:'Ambos',in:'Interior',out:'Exterior',napT:'Evitar a hora da sesta',mine:'A minha zona',all:'Todo o Luxemburgo',loading:'A carregar o mapa',home:'Casa',
 ideas:n=>n+(n===1?' atividade encontrada':' atividades encontradas'),forAge:a=>' para o teu filho de '+a,mo:'meses',yr:'anos',mos:'meses',yrs:'anos',hidden:'Ocultos',far:'demasiado longe',ages:'outras idades',dates:'outras datas',nap:'durante a sesta',show:'mostrar',hide:'ocultar',
 page:'Página do evento',site:'Site',min:'min',allAges:'Sem limite de idade indicado',to:'a',
 rain:'Provável chuva, ideias em espaços cobertos primeiro',dry:'Tempo seco, bom para estar lá fora',sample:'previsão de exemplo',nothing:'Ainda nada encontrado. Experimenta uma viagem mais longa ou mais datas.',
 dgT:'Resumos no WhatsApp: brevemente',dgP:'Estamos a preparar um resumo semanal no WhatsApp: cinco sugestões para o fim de semana, de acordo com a idade do teu filho e o sítio onde vives.',email:'Por e-mail',wa:'WhatsApp',soon:'Brevemente.',
 legend:{parents:'Grupos de brincadeira e aulas',play:'Parques infantis cobertos',out:'Natureza e animais',culture:'Cultura e eventos',active:'Natação e desporto',shopping:'Centros comerciais'},more:'Mais filtros',tod:'Hora do dia',anyT:'Todo o dia',drag:'Dica: arrasta o marcador de casa ou escreve a tua morada',addr:'A tua morada',notF:'Morada não encontrada',cats:'Categorias',selAll:'Selecionar tudo',selNone:'Desmarcar tudo',untilD:'até ',nDates:n=>n+' datas até ',allc:'Todas',ofc:(n,m)=>n+' de '+m,dgB:'Resumos no WhatsApp, brevemente',
 foot:'As atividades vêm de agendas públicas e dos sites oficiais dos locais; confirma sempre a página do evento antes de ir. Os tempos de carro são calculados na rede viária (limites de velocidade, sem trânsito); os tempos de transportes públicos são estimativas aproximadas. Descrições, horários e preços estão traduzidos; os nomes dos locais, eventos e organizadores ficam no original. Dados do mapa © colaboradores do OpenStreetMap e Overture Maps Foundation.'},
es:{pnHide:'Ocultar el menú y ver el mapa completo',pnShow:'Mostrar el menú',svSave:'Guardar',svSaved:'Guardado',svList:'Actividades guardadas',svBack:'Todas las actividades',svEmpty:'Todavía no has guardado nada. Toca el botón verde Guardar en una actividad para encontrarla aquí.',svEnded:'Terminado',svNote:'Se guarda solo en este dispositivo, sin cuenta.',kidsAges:'Niños',kidAdd:'+ Otro niño',kidOne:'Solo un niño',rep:'Informar de un problema',repM:'¡Hola! Algo parece estar mal en Luxembourg with kids:',repW:'Qué está mal:',phA:'Foto',fxFree:'Gratis',fxIn:'Interior',fxEv:'Solo eventos',fxPl:'Lugares',fxClr:'Borrar',fxL:'Filtrar',ofN:(n,m)=>n+' de '+m+' actividades',locMac:'En Mac: Ajustes del Sistema › Privacidad y seguridad › Localización y activa tu navegador.',locIos:'En iPhone: Ajustes › Privacidad y seguridad › Localización › Sitios web de Safari › Al usar la app.',locFail:'No hemos podido encontrar tu ubicación. Inténtalo de nuevo o escribe tu dirección.',locErr:'La ubicación está desactivada. Permítela en los ajustes del navegador.',wx3:'Próximos 3 días',phP:'Foto anterior',phN:'Foto siguiente',priceL:'Precio',hi:'Máx.',lo:'Mín.',fewer:'Menos filtros',late:'Hoy ya queda poco',seeTm:'Ver mañana →',vSave:'Guardar mi vista',vSaved:'Guardado ✓',vLoad:'Mi vista guardada',vReset:'Restablecer',carS:'🚗 Coche',busS:'🚌\u00a0Transporte público',grp:'Agrupar',grp1:'Agrupados: toca para ver todos los marcadores',grp0:'Todos los marcadores visibles: toca para agrupar los cercanos',imprint:'Aviso legal',privacy:'Privacidad',filters:'Filtros',see:n=>'Ver '+n+(n===1?' actividad':' actividades'),near:'Cerca de mí',menu:'Menú',abT:'Quién soy',abH:'Hola, soy Bernardo.',ab1:'Soy un padre en Luxemburgo, de permiso parental con mi peque. Cada mañana me hacía la misma pregunta: ¿qué podemos hacer hoy que esté cerca, sea adecuado para un niño pequeño y no suponga un largo viaje en coche?',ab2:'Las respuestas estaban repartidas entre webs de los municipios, foros de padres y redes sociales. Por eso creé Luxembourg with kids: un mapa sencillo con lo que hay cerca de ti, según la edad de tu hijo y la distancia que quieras recorrer.',ab3:'Es un pequeño proyecto hecho con cariño. ¿Falta algún lugar o evento? Me encantará que me lo cuentes.',abQ:'¿Preguntas o sugerencias? Escríbeme y te respondo rápido:',h1:'¿Qué hacemos hoy?',tag:'Pequeñas salidas para los más pequeños, cerca de ti y a medida del tiempo de hoy.',age:'Edad del niño',trip:'Trayecto máx.',car:'Coche',bus:'Transporte público',when:'Cuándo',today:'Hoy',tomorrow:'Mañana',custom:'Elegir fechas',cdA:'Desde',cdB:'Hasta',weekend:'Este fin de semana',week:'Próximos 7 días',any:'Cualquier fecha',io:'Dentro o fuera',auto:'Ambos',in:'Interior',out:'Exterior',napT:'Evitar la hora de la siesta',mine:'Mi zona',all:'Todo Luxemburgo',loading:'Cargando el mapa',home:'Casa',
 ideas:n=>n+(n===1?' actividad encontrada':' actividades encontradas'),forAge:a=>' para tu hijo de '+a,mo:'meses',yr:'años',mos:'meses',yrs:'años',hidden:'Ocultas',far:'demasiado lejos',ages:'otras edades',dates:'otras fechas',nap:'durante la siesta',show:'mostrar',hide:'ocultar',
 page:'Página del evento',site:'Web',min:'min',allAges:'Sin límite de edad indicado',to:'a',
 rain:'Probable lluvia, primero ideas a cubierto',dry:'Hoy no llueve, ideal para salir',sample:'previsión de ejemplo',nothing:'Todavía no hay nada. Prueba con un trayecto más largo o más fechas.',
 dgT:'Resúmenes por WhatsApp: próximamente',dgP:'Estamos preparando un resumen semanal por WhatsApp: cinco propuestas para el fin de semana, según la edad de tu hijo y dónde vives.',email:'Por correo',wa:'WhatsApp',soon:'Próximamente.',
 legend:{parents:'Grupos de juego y clases',play:'Parques infantiles cubiertos',out:'Aire libre y animales',culture:'Cultura y eventos',active:'Natación y deporte',shopping:'Centros comerciales'},more:'Más filtros',tod:'Hora del día',anyT:'Todo el día',drag:'Consejo: arrastra el marcador de casa o escribe tu dirección',addr:'Tu dirección',notF:'Dirección no encontrada',cats:'Categorías',selAll:'Seleccionar todo',selNone:'Quitar todo',untilD:'hasta el ',nDates:n=>n+' fechas hasta el ',allc:'Todas',ofc:(n,m)=>n+' de '+m,dgB:'Resúmenes por WhatsApp, próximamente',
 foot:'Las actividades proceden de agendas públicas y de las webs oficiales de los lugares; consulta siempre la página del evento antes de ir. Los tiempos en coche se calculan sobre la red de carreteras (límites de velocidad, sin tráfico); los de transporte público son estimaciones aproximadas. Las descripciones, los horarios y los precios están traducidos; los nombres de lugares, eventos y organizadores se mantienen en su idioma. Datos del mapa © colaboradores de OpenStreetMap y Overture Maps Foundation.'},
it:{pnHide:'Nascondi il menu e vedi tutta la mappa',pnShow:'Mostra il menu',svSave:'Salva',svSaved:'Salvato',svList:'Attività salvate',svBack:'Tutte le attività',svEmpty:'Non hai ancora salvato nulla. Tocca il pulsante verde Salva su un’attività per ritrovarla qui.',svEnded:'Terminato',svNote:'Salvato solo su questo dispositivo, senza account.',kidsAges:'Bambini',kidAdd:'+ Un altro bambino',kidOne:'Un solo bambino',rep:'Segnala un problema',repM:'Ciao! Qualcosa sembra sbagliato su Luxembourg with kids:',repW:'Che cosa è sbagliato:',phA:'Foto',fxFree:'Gratis',fxIn:'Al coperto',fxEv:'Solo eventi',fxPl:'Luoghi',fxClr:'Cancella',fxL:'Filtra',ofN:(n,m)=>n+' di '+m+' attività',locMac:'Su Mac: Impostazioni di Sistema › Privacy e sicurezza › Localizzazione, poi attiva il tuo browser.',locIos:'Su iPhone: Impostazioni › Privacy e sicurezza › Localizzazione › Siti web di Safari › Mentre usi l’app.',locFail:'Non è stato possibile trovare la tua posizione. Riprova o scrivi il tuo indirizzo.',locErr:'La posizione è disattivata. Consentila nelle impostazioni del browser.',wx3:'Prossimi 3 giorni',phP:'Foto precedente',phN:'Foto successiva',priceL:'Prezzo',hi:'Max',lo:'Min',fewer:'Meno filtri',late:'Oggi resta poco',seeTm:'Vedi domani →',vSave:'Salva la mia vista',vSaved:'Salvato ✓',vLoad:'La mia vista salvata',vReset:'Ripristina',carS:'🚗 Auto',busS:'🚌\u00a0Mezzi pubblici',grp:'Raggruppa',grp1:'Raggruppati: tocca per vedere tutti i segnaposto',grp0:'Tutti i segnaposto visibili: tocca per raggruppare quelli vicini',imprint:'Note legali',privacy:'Privacy',filters:'Filtri',see:n=>'Mostra '+n+' attività',near:'Vicino a me',menu:'Menu',abT:'Chi sono',abH:'Ciao, sono Bernardo.',ab1:'Sono un papà in Lussemburgo, in congedo parentale con il mio piccolo. Ogni mattina mi facevo la stessa domanda: che cosa possiamo fare oggi, vicino a casa, adatto a un bimbo piccolo e senza un lungo viaggio in auto?',ab2:'Le risposte erano sparse tra siti dei comuni, forum di genitori e social. Così ho creato Luxembourg with kids: una mappa semplice di quello che c’è vicino a te, in base all’età di tuo figlio e a quanta strada vuoi fare.',ab3:'È un piccolo progetto fatto con il cuore. Manca un luogo o un evento? Scrivimi, mi farà piacere.',abQ:'Domande o suggerimenti? Scrivimi, rispondo in fretta:',h1:'Che cosa facciamo oggi?',tag:'Piccole gite per i più piccoli, vicino a te e adatte al tempo di oggi.',age:'Età del bambino',trip:'Tragitto max',car:'Auto',bus:'Mezzi pubblici',when:'Quando',today:'Oggi',tomorrow:'Domani',custom:'Scegli le date',cdA:'Dal',cdB:'Al',weekend:'Questo weekend',week:'Prossimi 7 giorni',any:'Qualsiasi data',io:'Dentro o fuori',auto:'Entrambi',in:'Al coperto',out:'All’aperto',napT:'Evita l’ora del pisolino',mine:'La mia zona',all:'Tutto il Lussemburgo',loading:'Caricamento della mappa',home:'Casa',
 ideas:n=>n+(n===1?' attività trovata':' attività trovate'),forAge:a=>' per tuo figlio di '+a,mo:'mesi',yr:'anni',mos:'mesi',yrs:'anni',hidden:'Nascoste',far:'troppo lontano',ages:'altre età',dates:'altre date',nap:'durante il pisolino',show:'mostra',hide:'nascondi',
 page:'Pagina dell’evento',site:'Sito web',min:'min',allAges:'Nessun limite di età indicato',to:'a',
 rain:'Pioggia probabile, prima le idee al coperto',dry:'Oggi è asciutto, ideale per stare fuori',sample:'previsione di esempio',nothing:'Ancora niente. Prova un tragitto più lungo o più date.',
 dgT:'Riepiloghi su WhatsApp: in arrivo',dgP:'Stiamo preparando un riepilogo settimanale su WhatsApp: cinque proposte per il weekend, in base all’età di tuo figlio e a dove vivi.',email:'Per e-mail',wa:'WhatsApp',soon:'In arrivo.',
 legend:{parents:'Gruppi di gioco e corsi',play:'Parchi gioco al coperto',out:'Natura e animali',culture:'Cultura ed eventi',active:'Nuoto e sport',shopping:'Centri commerciali'},more:'Più filtri',tod:'Ora del giorno',anyT:'Tutto il giorno',drag:'Consiglio: trascina il segnaposto di casa o scrivi il tuo indirizzo',addr:'Il tuo indirizzo',notF:'Indirizzo non trovato',cats:'Categorie',selAll:'Seleziona tutto',selNone:'Deseleziona tutto',untilD:'fino al ',nDates:n=>n+' date fino al ',allc:'Tutte',ofc:(n,m)=>n+' di '+m,dgB:'Riepiloghi su WhatsApp, in arrivo',
 foot:'Le attività provengono da agende pubbliche e dai siti ufficiali dei luoghi; controlla sempre la pagina dell’evento prima di partire. I tempi in auto sono calcolati sulla rete stradale (limiti di velocità, senza traffico); quelli con i mezzi pubblici sono stime approssimative. Descrizioni, orari e prezzi sono tradotti; i nomi di luoghi, eventi e organizzatori restano in lingua originale. Dati della mappa © collaboratori di OpenStreetMap e Overture Maps Foundation.'},
ru:{pnHide:'Скрыть меню и показать всю карту',pnShow:'Показать меню',svSave:'Сохранить',svSaved:'Сохранено',svList:'Сохранённые идеи',svBack:'Все идеи',svEmpty:'Пока ничего не сохранено. Нажмите зелёную кнопку «Сохранить» на карточке, чтобы найти её здесь.',svEnded:'Завершено',svNote:'Сохраняется только на этом устройстве, без регистрации.',kidsAges:'Дети',kidAdd:'+ Ещё ребёнок',kidOne:'Только один ребёнок',rep:'Сообщить о проблеме',repM:'Здравствуйте! На Luxembourg with kids что-то не так:',repW:'Что не так:',phA:'Фото',fxFree:'Бесплатно',fxIn:'В помещении',fxEv:'Только события',fxPl:'Места',fxClr:'Сбросить',fxL:'Уточнить',ofN:(n,m)=>n+' из '+m+' '+ruN(m,'идеи','идей','идей'),locMac:'На Mac: Системные настройки › Конфиденциальность и безопасность › Службы геолокации, затем включите свой браузер.',locIos:'На iPhone: Настройки › Конфиденциальность и безопасность › Службы геолокации › Сайты Safari › При использовании приложения.',locFail:'Не удалось определить ваше местоположение. Попробуйте ещё раз или введите адрес.',locErr:'Геолокация выключена. Разрешите её в настройках браузера.',wx3:'Ближайшие 3 дня',phP:'Предыдущее фото',phN:'Следующее фото',priceL:'Цена',hi:'Макс.',lo:'Мин.',fewer:'Меньше фильтров',late:'На сегодня осталось немного',seeTm:'Что завтра →',vSave:'Сохранить мой вид',vSaved:'Сохранено ✓',vLoad:'Мой сохранённый вид',vReset:'Сбросить настройки',carS:'🚗 Авто',busS:'🚌\u00a0Транспорт',grp:'Группы',grp1:'Метки сгруппированы: нажмите, чтобы показать все',grp0:'Показаны все метки: нажмите, чтобы сгруппировать соседние',imprint:'Правовая информация',privacy:'Конфиденциальность',filters:'Фильтры',see:n=>'Показать '+n+' '+ruN(n,'идею','идеи','идей'),near:'Рядом со мной',menu:'Меню',abT:'Обо мне',abH:'Привет, я Бернардо.',ab1:'Я папа, живу в Люксембурге и сейчас в отпуске по уходу за ребёнком. Каждое утро я задавал себе один и тот же вопрос: чем заняться сегодня, чтобы было недалеко, подходило малышу и не пришлось долго ехать на машине?',ab2:'Ответы были разбросаны по сайтам коммун, родительским форумам и соцсетям. Поэтому я сделал Luxembourg with kids: простую карту того, что происходит рядом с вами, с учётом возраста ребёнка и расстояния, которое вы готовы проехать.',ab3:'Это небольшой проект, сделанный с любовью. Не хватает какого-то места или события? Напишите мне, буду рад.',abQ:'Есть вопросы или предложения? Напишите мне, я быстро отвечу:',h1:'Чем займёмся сегодня?',tag:'Маленькие прогулки для маленьких людей, рядом с вами и по погоде.',age:'Возраст ребёнка',trip:'Макс. дорога',car:'Авто',bus:'Общественный транспорт',when:'Когда',today:'Сегодня',tomorrow:'Завтра',custom:'Выбрать даты',cdA:'С',cdB:'По',weekend:'Эти выходные',week:'Ближайшие 7 дней',any:'Любая дата',io:'В помещении или на улице',auto:'Не важно',in:'В помещении',out:'На улице',napT:'Без часа дневного сна',mine:'Мой район',all:'Весь Люксембург',loading:'Загрузка карты',home:'Дом',
 ideas:n=>ruN(n,'Найдена ','Найдено ','Найдено ')+n+' '+ruN(n,'идея','идеи','идей'),forAge:a=>'',mo:'мес.',yr:'лет',mos:'мес.',yrs:'лет',hidden:'Скрыто',far:'слишком далеко',ages:'другой возраст',dates:'другие даты',nap:'во время сна',show:'показать',hide:'скрыть',
 page:'Страница события',site:'Сайт',min:'мин',allAges:'Возраст не указан',to:'–',
 rain:'Вероятен дождь, сначала идеи в помещении',dry:'Сегодня сухо, хорошо для прогулки',sample:'пример прогноза',nothing:'Пока ничего не подходит. Попробуйте более долгую дорогу или больше дат.',
 dgT:'Подборки в WhatsApp: скоро',dgP:'Мы готовим еженедельную подборку в WhatsApp: пять идей на выходные с учётом возраста ребёнка и места, где вы живёте.',email:'По эл. почте',wa:'WhatsApp',soon:'Скоро.',
 legend:{parents:'Игровые группы и занятия',play:'Крытые игровые площадки',out:'Природа и животные',culture:'Культура и события',active:'Плавание и спорт',shopping:'Торговые центры'},more:'Больше фильтров',tod:'Время суток',anyT:'Весь день',drag:'Совет: перетащите метку дома или введите адрес',addr:'Ваш адрес',notF:'Адрес не найден',cats:'Категории',selAll:'Выбрать все',selNone:'Снять выбор',untilD:'до ',nDates:n=>n+' '+ruN(n,'дата','даты','дат')+' до ',allc:'Все',ofc:(n,m)=>n+' из '+m,dgB:'Подборки в WhatsApp, скоро',
 foot:'События и места взяты из открытых афиш и с официальных сайтов; перед поездкой всегда проверяйте страницу события. Время на машине рассчитано по дорожной сети (с учётом ограничений скорости, без пробок); время на общественном транспорте указано приблизительно. Описания, часы работы и цены переведены; названия мест, событий и организаторов оставлены как есть. Данные карты © участники OpenStreetMap и Overture Maps Foundation.'},
zh:{pnHide:'收起菜单，查看完整地图',pnShow:'展开菜单',svSave:'收藏',svSaved:'已收藏',svList:'已收藏的活动',svBack:'全部活动',svEmpty:'还没有收藏。点击活动上的绿色“收藏”按钮，就能在这里再次找到它。',svEnded:'已结束',svNote:'仅保存在此设备上，无需账户。',kidsAges:'孩子们',kidAdd:'+ 再加一个孩子',kidOne:'只有一个孩子',rep:'报告问题',repM:'你好！Luxembourg with kids 上有信息似乎不对：',repW:'问题是：',phA:'照片',fxFree:'免费',fxIn:'室内',fxEv:'仅活动',fxPl:'场所',fxClr:'清除',fxL:'缩小范围',ofN:(n,m)=>m+' 项中的 '+n+' 项',locMac:'Mac：系统设置 › 隐私与安全性 › 定位服务，然后打开您的浏览器。',locIos:'iPhone：设置 › 隐私与安全性 › 定位服务 › Safari 浏览器网站 › 使用 App 期间。',locFail:'无法获取您的位置，请重试或输入地址。',locErr:'定位已关闭，请在浏览器设置中允许。',wx3:'未来 3 天',phP:'上一张照片',phN:'下一张照片',priceL:'价格',hi:'最高',lo:'最低',fewer:'收起筛选',late:'今天剩下的活动不多了',seeTm:'看看明天 →',vSave:'保存我的视图',vSaved:'已保存 ✓',vLoad:'我的视图',vReset:'恢复默认',carS:'🚗 开车',busS:'🚌 公共交通',grp:'合并图钉',grp1:'已合并：点击显示所有图钉',grp0:'显示全部图钉：点击合并附近图钉',imprint:'法律声明',privacy:'隐私政策',filters:'筛选',see:n=>'查看 '+n+' 项活动',near:'我附近',menu:'菜单',abT:'我是谁',abH:'你好，我是 Bernardo。',ab1:'我是一位住在卢森堡的爸爸，正在休育儿假，陪伴我的小宝宝。每天早上我都会问同一个问题：今天去哪里玩？离家近、适合幼儿，而且不用长时间开车。',ab2:'这些信息分散在各个市镇网站、家长论坛和社交媒体上。于是我做了 Luxembourg with kids：一张简单的地图，按孩子的年龄和您愿意出行的距离，显示附近正在发生的活动。',ab3:'这是一个用心制作的小项目。如果您知道缺少的地点或活动，欢迎告诉我。',abQ:'有问题或建议？欢迎给我发邮件，我会尽快回复：',h1:'今天我们去做什么？',tag:'',age:'孩子年龄',trip:'最长路程',car:'开车',bus:'公共交通',when:'时间',today:'今天',tomorrow:'明天',custom:'选择日期',cdA:'从',cdB:'到',weekend:'本周末',week:'未来 7 天',any:'任何时间',io:'室内或户外',auto:'都可以',in:'室内',out:'户外',napT:'避开午睡时间',mine:'我的周边',all:'整个卢森堡',loading:'正在加载地图',home:'家',
 ideas:n=>'找到 '+n+' 项活动',forAge:a=>'',mo:'个月',yr:'岁',mos:'个月',yrs:'岁',hidden:'已隐藏',far:'太远',ages:'其他年龄',dates:'其他日期',nap:'午睡时间内',show:'显示',hide:'隐藏',
 page:'活动页面',site:'官网',min:'分钟',allAges:'未注明年龄限制',to:'至',
 rain:'可能下雨，优先室内活动',dry:'今天无雨，适合户外',sample:'示例天气',nothing:'暂无合适活动。试试更长的路程或更多日期。',
 dgT:'WhatsApp 每周摘要：即将推出',dgP:'我们正在开发每周 WhatsApp 摘要：为周末精选五项活动，按孩子年龄和您的住址匹配。',email:'发邮件给我',wa:'WhatsApp',soon:'即将推出。',
 legend:{parents:'亲子游戏小组与课程',play:'室内游乐场',out:'户外与动物',culture:'文化与活动',active:'游泳与运动',shopping:'购物中心'},more:'更多筛选',tod:'时段',anyT:'全天',drag:'提示：拖动家的图标，或输入您的地址',addr:'您的地址',notF:'未找到地址',cats:'类别',selAll:'全选',selNone:'全不选',untilD:'至 ',nDates:n=>n+' 个日期，至 ',allc:'全部',ofc:(n,m)=>n+'/'+m,dgB:'WhatsApp 每周摘要，即将推出',srcLink:'来源与方法',
 foot:'活动信息来自公开活动日程和场所官方网站，出发前请务必查看活动页面。驾车时间按道路网络计算（依据限速，不含拥堵）；公共交通时间为粗略估算。简介、时间和价格均已翻译；场所、活动和主办方名称保留原文。地图数据 © OpenStreetMap 贡献者及 Overture Maps Foundation。'}};

const st={from:0,home:null,age:12,age2:null,mode:'car',io:'auto',max:20,when:'0',cd:[],all:false,sel:null,lang:'en',nap:{on:false,a:'12:30',b:'14:30'},off:[],tr:[9,24],trAuto:true,fx:[],la:[],lu:false};  // trAuto: on Today the time window starts now
const DEF=Object.assign(JSON.parse(JSON.stringify(st)),{pg:false});  // the default view, for "Reset to default"
const VIEWK=['from','home','age','age2','mode','io','max','when','cd','nap','off','tr','trAuto','pg','fx','la','lu'];  // what "Save my view" keeps (not language or pin grouping)
try{Object.assign(st,JSON.parse(localStorage.getItem('lwk4')||'{}'),{sel:null})}catch(e){}
st.lang=LWKLANG.now;  // picked, or the browser's own (lang.js)
st.off=(st.off||[]).filter(c=>SUBS.includes(c));  // st.off = hidden types
if(!st.v){if(st.max===25)st.max=30;st.v=2}
if(st.v<3){st.nap.on=false;st.v=3}
if(st.v<4){if(st.max===30)st.max=20;st.v=4}
if(st.v<5){st.off=[];st.tr=[9,24];st.trAuto=true;st.v=5}  // 15 Dec night (user feedback): every category on, day window 9:00-21:00 (Today starts now)  // 15 Dec evening: default trip went from 30 to 20 min (a saved view keeps its own value)  // 15 Dec: Skip nap time is off by default  // 14 Dec: default trip went from 25 to 30 min
if(st.v<6){if(st.tr[1]===21)st.tr=[st.tr[0],24];st.v=6}
if((st.fx||[]).includes('in')){st.io='in';st.fx=st.fx.filter(k=>k!=='in')}  // 27 Dec: the Indoors chip and Inside or out are one setting, st.io
if(st.when==='30')st.when='120';  // 27 Dec (Bernardo): "Next 30 days" removed, a saved one becomes "Any time"
if(st.v<8){if(st.off.includes('workshop')&&SUBS.includes('craft'))st.off.push('craft');st.v=8}  // 30 Dec: creative workshops split off; whoever hid workshops keeps them hidden
const t=k=>T[st.lang][k]??T.en[k];
// label above the Car / Public transport toggle (under More filters)
Object.entries({en:'Getting there',fr:'Se déplacer en',de:'Unterwegs mit',lb:'Ënnerwee mat',zh:'出行方式',pt:'Como ir',es:'Cómo ir',it:'Come arrivare',ru:'Как добираться'}).forEach(([l,v])=>{if(T[l])T[l].by=v});
// 27 Dec (Bernardo): filter on the language an activity is held in. laNo = shows without words, laAny = the box that adds listings with no language given
Object.entries({en:['Activity language','Language','No words','Also show places and activities with no language given','Nothing fits yet. Try another language, a longer trip or more dates.'],
fr:['Langue de l’activité','Langue','Sans paroles','Afficher aussi les lieux et activités sans langue indiquée','Rien pour l’instant. Essayez une autre langue, un trajet plus long ou plus de dates.'],
de:['Sprache der Aktivität','Sprache','Ohne Worte','Auch Orte und Aktivitäten ohne Sprachangabe zeigen','Noch nichts Passendes. Versuch eine andere Sprache, einen längeren Weg oder mehr Tage.'],
lb:['Sprooch vun der Aktivitéit','Sprooch','Ouni Wierder','Och Plazen an Aktivitéiten ouni Sproochenugab weisen','Nach näischt dobäi. Probéier eng aner Sprooch, e méi laange Wee oder méi Deeg.'],
zh:['活动语言','语言','无对白','同时显示未注明语言的地点和活动','暂无合适的活动。试试其他语言、更长的路程或更多日期。'],
pt:['Língua da atividade','Língua','Sem palavras','Mostrar também locais e atividades sem língua indicada','Ainda nada. Experimenta outra língua, uma viagem mais longa ou mais datas.'],
es:['Idioma de la actividad','Idioma','Sin palabras','Mostrar también lugares y actividades sin idioma indicado','Todavía no hay nada. Prueba con otro idioma, un trayecto más largo o más fechas.'],
it:['Lingua dell’attività','Lingua','Senza parole','Mostra anche luoghi e attività senza lingua indicata','Ancora niente. Prova un’altra lingua, un tragitto più lungo o più date.'],
ru:['Язык мероприятия','Язык','Без слов','Показывать также места и мероприятия, где язык не указан','Пока ничего не подходит. Попробуйте другой язык, более долгую дорогу или больше дат.']}).forEach(([l,v])=>{if(T[l])[T[l].laT,T[l].laCh,T[l].laNo,T[l].laAny,T[l].laNone]=v});
// Listing text in the chosen language: data/i18n/<lang>.json maps the English text to its translation
// (titles, descriptions, prices, hours). Names stay as they are; anything missing falls back to English.
const TR=window.LWK_I18N||{};
const UNKP=/^check (?:website|prices on the website)$/i;  // price not published: says "Price on website" everywhere, like the card (30 Dec)
const L=s=>{if(s&&UNKP.test(s))return BR[st.lang][4];if(!s||st.lang==='en')return s;const d=TR[st.lang];return d&&d[s]||s};
function trLoad(){const l=st.lang;if(l==='en'||TR[l])return;TR[l]={};fetch('data/i18n/'+l+'.json?v='+(window.LWK_V||''),{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{TR[l]=j;if(st.lang===l)render()}).catch(()=>{delete TR[l]})}
const LOC={en:'en-GB',fr:'fr-LU',de:'de-LU',lb:'lb',zh:'zh-CN',pt:'pt-PT',es:'es-ES',it:'it-IT',ru:'ru-RU'};
const fmt=(d,o)=>{try{if(st.lang==='pt'&&o&&o.weekday==='short')return new Intl.DateTimeFormat('pt-PT',o).formatToParts(d).map(p=>p.type==='weekday'?p.value.slice(0,3)+'.':p.value).join('');  // pt-PT short weekdays are full words (quarta): use seg. ter. qua.
 return d.toLocaleDateString(LOC[st.lang],o)}catch(e){return d.toLocaleDateString('en-GB',o)}};

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const km=(a,b,c,d)=>{const r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)/2*r),y=(c-a)*r;return 6371*Math.hypot(x,y)};
const trip=k=>({car:Math.round(k*1.3/45*60+4),pt:Math.round(k*1.45/24*60+9)});
const kmFor=(min,m)=>m==='car'?Math.max(0,(min-4)*45/60/1.3):Math.max(0,(min-9)*24/60/1.45);
const yrsW=n=>st.lang==='ru'?ruN(n,'год','года','лет'):t('yrs');  // "years" after the number n
const ageTxt=(m,long)=>m<24?m+' '+(long?t('mo'):t('mos')):Math.floor(m/12)+' '+(long?t('yr'):yrsW(Math.floor(m/12)))+(m%12?' '+m%12+' '+(long?t('mo'):t('mos')):'');  // 30 -> "2 years 6 months" (exact ages can be typed)
const kidsTxt=(a,b)=>a>=12&&b>=24&&a%12===0&&b%12===0?(a===b?ageTxt(a):a/12+'–'+b/12+' '+yrsW(b/12)):ageTxt(a)+' – '+ageTxt(b);  // several kids: "2–6 years", "8 months – 3 years"
const AGEMAX=192;  // the age slider ends at 16 years (Bernardo, 30 Dec)
// Upper age of a listing: 144 and 192 or more = the organiser gives no upper limit; a real "up to 12" is stored as 155 (through age 12).
const ageOpen=a=>a[1]===144||a[1]>=AGEMAX;
const ageFits=(a,lo,hi)=>a[0]<=hi&&(ageOpen(a)||a[1]>=lo);
// Teens (youngest child 13 or older): baby and parent meet-ups that state no upper age are left out. Ones meant for teens or their parents are
// stored with an upper age of 192 or more and stay. Only the list is filtered; the card still says what the organiser states.
const TEEN=156,notForTeens=x=>x.cat==='parents'&&x.a[1]===144;
const ageRange=a=>{const y=m=>Math.floor(m/12),lo=a[0]<24;
 if(ageOpen(a))return a[0]===0?t('allAges'):lo?a[0]+'+ '+t('mos'):y(a[0])+'+ '+t('yrs');  // "4+ years"
 return(lo?a[0]+' '+t('mos'):y(a[0]))+' '+t('to')+' '+(a[1]<24?a[1]+' '+t('mos'):y(a[1])+' '+yrsW(y(a[1])))};
st.from=0;  // the start-point list is gone: without a typed/dragged point, start from Luxembourg-Gare
const home=()=>st.home||{name:ORIGINS[st.from][0],lat:ORIGINS[st.from][1],lon:ORIGINS[st.from][2]};
const isFree=p=>/^free/i.test(p);
const BR={en:['Free','0-10 €','10-20 €','20+ €','Price on website'],fr:['Gratuit','0-10 €','10-20 €','20+ €','Prix sur le site'],de:['Gratis','0-10 €','10-20 €','20+ €','Preis auf der Webseite'],lb:['Gratis','0-10 €','10-20 €','20+ €','Präis op der Websäit'],zh:['免费','0-10 €','10-20 €','20+ €','价格见官网'],pt:['Grátis','0-10 €','10-20 €','20+ €','Preço no site'],es:['Gratis','0-10 €','10-20 €','20+ €','Precio en la web'],it:['Gratis','0-10 €','10-20 €','20+ €','Prezzo sul sito'],ru:['Бесплатно','0-10 €','10-20 €','20+ €','Цена на сайте']};
const bracket=p=>{if(isFree(p))return 0;const n=(p.match(/€\s?\d+(?:[.,]\d+)?/g)||[]).map(s=>parseFloat(s.replace(/[€\s]/g,'').replace(',','.')));if(!n.length)return 4;const v=Math.max(...n);return v<10?1:v<=20?2:3};
const priceTag=p=>{const b=bracket(p);return '<span class="price b'+b+'" title="'+esc(L(p))+'">'+BR[st.lang][b]+'</span>'};
const PHOTOS=window.LWK_PHOTOS||{},MOREPH=(window.LWK_MOREPH||{}).photos||{},PHCR=(window.LWK_MOREPH||{}).credits||{};  // extra photos per listing id, and the credit some licences ask for (photo URL -> [author, licence, page])
// Smaller versions of linked photos, made by the photo's own site, so a card doesn't fetch a print-size original.
// Card size by default, pin size with pin=1. Sites with a fixed address pattern are handled here; data/small-photos.json
// lists the rest: {photo: [card size, pin size]}, where a value without https:// is a visitluxembourg.com resize path.
const SMALL=window.LWK_SMALL||{},VLUX='https://www.visitluxembourg.com/images/';
function sm(u,pin){
 let k=u;
 if(u.startsWith(VLUX))try{k=atob(u.split('/').pop().replace(/-/g,'+').replace(/_/g,'/'))}catch(e){}
 const v=SMALL[k];
 if(v){const p=v[pin&&v[1]?1:0];return p.startsWith('https://')?p:VLUX+p+'/'+btoa(k).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
 if(/^https:\/\/medias\.supermiro\.com\/images\//.test(u)&&(pin||!/\/(sq_ins_|events\/s\/)/.test(u)))return u.replace('.com/images/','.com/cdn-cgi/image/width='+(pin?96:640)+',quality=95,format=auto,anim=true/images/');
 if(u.startsWith('https://upload.wikimedia.org/'))return u.replace(/\/\d+px-(?=[^\/]+$)/,pin?'/120px-':'/500px-');
 if(pin&&u.startsWith('https://storage.googleapis.com/lu-echo-prod-experiences/'))return u.replace(/\/share_(?=[^\/]+$)/,'/card_');
 if(u.startsWith('https://static.wixstatic.com/media/')){const w=pin?120:600;return u.split('/v1/')[0]+'/v1/fit/w_'+w+',h_'+w+',q_85/photo.jpg'}
 if(u.startsWith('https://images.squarespace-cdn.com/'))return u.split('?')[0]+'?format='+(pin?100:500)+'w';
 return u}
// A smaller version that fails gives way to the original (data-o) before the photo counts as broken.
window.smErr=img=>{const o=img.dataset.o;if(!o||img.getAttribute('src')===o)return false;img.src=o;return true};

/* nap: parse "HH:MM", "HH:MM to HH:MM", "10:30, 14:30 or 16:30", "From 09:30" */
const mm=s=>{const m=s.match(/(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
function napOk(time){
 if(!st.nap.on)return true;
 const na=mm(st.nap.a),nb=mm(st.nap.b);if(na==null||nb==null||nb<=na)return true;
 const opts=[];
 const r=time.match(/(\d{1,2}:\d{2})\s*to\s*(\d{1,2}:\d{2})/);
 if(r)opts.push([mm(r[1]),mm(r[2])]);
 else{const all=time.match(/\d{1,2}:\d{2}/g);if(!all)return true;
  if(/^from/i.test(time))opts.push([mm(all[0]),mm(all[0])+240]);else all.forEach(s=>opts.push([mm(s),mm(s)+60]))}
 return opts.some(([s,e])=>{const len=Math.min(60,e-s);return e<=na||s>=nb||Math.min(e,na)-s>=len&&len>=60||e-Math.max(s,nb)>=len&&len>=60});
}
const pd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3]):null};
function win(){if(st.when==='we'){const s=addD(TODAY,(6-TODAY.getDay()+7)%7);return[s,addD(s,1)]}
 if(st.when==='tm'){const s=addD(TODAY,1);return[s,s]}
 if(st.when==='cu'){let s=pd(st.cd[0])||TODAY,e=pd(st.cd[1])||addD(s,6);if(s<TODAY)s=TODAY;if(e<s)e=s;if(e>addD(s,365))e=addD(s,365);return[s,e]}
 return[TODAY,addD(TODAY,+st.when)]}
function wins(time){const r=time.match(/(\d{1,2}:\d{2})\s*to\s*(\d{1,2}:\d{2})/);if(r)return[[mm(r[1]),mm(r[2])]];
 const all=time.match(/\d{1,2}:\d{2}/g);if(!all)return null;if(/^from/i.test(time))return[[mm(all[0]),mm(all[0])+240]];return all.map(s=>[mm(s),mm(s)+60])}
const nowMin=()=>{const n=new Date();return key(n)===key(TODAY)?n.getHours()*60+n.getMinutes():-1};
const autoNow=()=>st.trAuto&&st.when==='0'&&nowMin()>=0;  // Today + start not set by hand: start = now
const trStart=()=>autoNow()?Math.min(Math.floor(nowMin()/30)/2,st.tr[1]-0.5):st.tr[0];  // shown on the slider, rounded down to the half hour
const endedToday=time=>{const n=nowMin();if(n<0)return false;const w=wins(time||'');return!!w&&w.every(([,e])=>e<=n)};  // every session of the day is over
// Opening days and hours read from a place's hours text ("Tue to Fri 10:00 to 19:00, Sat 10:00 to 18:00"),
// used when a session has no explicit dow. Returns {days:Set, win:{dow:[[start,end],...]}} or null when no day is named.
const DN={sun:0,mon:1,tue:2,wed:3,thu:4,fri:5,sat:6};
function openHours(text){
 if(!text)return null;
 let t=String(text).replace(/\([^)]*\)/g,m=>/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)/i.test(m)&&!/\d{1,2}\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i.test(m)?' '+m.slice(1,-1)+' ':' ');
 const segs=t.split(/;/).filter(s=>!/\b\d{1,2}(\s*(–|-|and)\s*\d{1,2})?\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i.test(s)||/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*\s+\d{1,2}:\d{2}/i.test(s));
 const win={},days=new Set(),closed=new Set();let any=false;
 const add=(set,w)=>set.forEach(d=>{(win[d]=win[d]||[]).push(w.slice())});
 for(const seg of segs){
  const re=new RegExp(String.raw`\b(closed\s+)?(daily|every day|weekends?|DW(?:\s*(?:to|–|-)\s*DW)?)\b|(?:from\s*)?(\d{1,2}:\d{2})(?:\s*or\s*\d{1,2}:\d{2})?(?:\s*(?:to|until|–|-)\s*(\d{1,2}:\d{2}))?|\b(?:to|until)\s*(\d{1,2}:\d{2})`.replace(/DW/g,'(?:mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs(?:day)?)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)'),'gi');
  let pend=null,last=null,lastOpen=null,closing=false,m;
  while((m=re.exec(seg))){
   if(m[2]){const w=m[2].toLowerCase();let ds=[];
    if(/^(daily|every day)/.test(w))ds=[0,1,2,3,4,5,6];else if(/^weekend/.test(w))ds=[6,0];
    else{const p=w.split(/\s*(?:to|–|-)\s*/).map(x=>DN[x.slice(0,3)]);if(p.length===2){for(let d=p[0];;d=(d+1)%7){ds.push(d);if(d===p[1])break}}else ds=[p[0]]}
    if(m[1]||closing){ds.forEach(d=>closed.add(d));closing=true;continue}
    closing=false;any=true;
    if(!pend||last){pend=new Set();last=null}
    ds.forEach(d=>{pend.add(d);days.add(d)});
   }else if(m[3]){closing=false;if(!pend)continue;const s=mm(m[3]);let e=m[4]?mm(m[4]):s+60;if(/^from/i.test(m[0])&&!m[4])e=1440;if(e<=s)e+=1440;add(pend,[s,e]);last=pend;lastOpen=s}
   else if(m[5]&&pend&&!last&&lastOpen!=null){let e=mm(m[5]);if(e<=lastOpen)e+=1440;add(pend,[lastOpen,e]);last=pend}
  }
 }
 if(!any)return null;
 // "Thu until 20:00" after "Tue to Sun 10:00 to 18:00": the later, more specific line wins for that day
 closed.forEach(d=>{days.delete(d);delete win[d]});
 return{days,win};
}
const OH=new Map(),ohOf=s=>{if(!OH.has(s))OH.set(s,openHours(s.time));return OH.get(s)};
// 19 Dec (Bernardo): a place is not listed on a day its hours say it is closed (the City library on a Sunday),
// nor for today once that day's hours are over (the library at 19:30 on a Saturday)
function placeShut(s,d,k){const h=ohOf(s);if(!h)return false;const g=d.getDay();if(!h.days.has(g))return true;
 if(k!==key(TODAY))return false;const n=nowMin(),w=h.win[g];return n>=0&&!!w&&w.every(([,e])=>e<=n)}
// with the automatic "now" start, events already under way stay; ended ones are dropped by endedToday
function timeOk(time){const a=autoNow()?0:st.tr[0]*60,b=st.tr[1]*60;if(a<=0&&b>=1440)return true;const w=wins(time);if(!w)return true;return w.some(([s,e])=>s>=a&&s<b)}
function nextOcc(it,a,b,nap){
 for(let d=a;d<=b;d=addD(d,1)){const k=key(d);
  for(const s of it.s){if(k<s.from||k>s.to)continue;if(s.dow&&!s.dow.includes(d.getDay()))continue;if(s.except&&s.except.includes(k))continue;if(it.kind==='place'&&!s.dow&&placeShut(s,d,k))continue;
   if(it.kind==='event'&&!timeOk(s.time))continue;if(it.kind==='event'&&k===key(TODAY)&&endedToday(s.time))continue;if(nap&&it.kind==='event'&&!napOk(s.time))continue;return{d,time:s.time}}}
 return null;
}
const rainy=d=>{const i=Math.round((d-TODAY)/864e5);const w=WX[i];return!!w&&w[3]>=50};
/* Activity language (x.lang: codes such as "LU FR", "No words", or empty when the organiser gives none). A picked language keeps
   what is held in it plus shows without words; listings with no language stay out unless the box (st.lu) is ticked. The chips
   come from the listings, so a new language appears by itself. Names are in the language itself, so parents spot their own. */
const LAN={LU:'Lëtzebuergesch',FR:'Français',DE:'Deutsch',EN:'English',PT:'Português',IT:'Italiano',ES:'Español',AR:'العربية',NL:'Nederlands',RU:'Русский',UK:'Українська',PL:'Polski',CA:'Català',EL:'Ελληνικά',HR:'Hrvatski',RO:'Română',SK:'Slovenčina',ZH:'中文'};
const langsOf=x=>{const l=x.lang||'';return l==='No words'?['0']:l.split(' ').filter(c=>/^[A-Z]{2}$/.test(c))};
// a language not in LAN gets its own name from the browser ("Hrvatski"), or its code if the browser has none
const lanName=c=>{if(c==='0')return t('laNo');if(!LAN[c]){let n=c;try{const l=c.toLowerCase();n=new Intl.DisplayNames([l],{type:'language'}).of(l)||c;n=n===l?c:n[0].toLocaleUpperCase(l)+n.slice(1)}catch(e){}LAN[c]=n}return LAN[c]};
const LANH=['LU','FR','DE'];  // Luxembourg's own languages: always listed, first (29 Dec, Bernardo)
const LANGS=(()=>{const n={};LANH.forEach(c=>n[c]=0);ITEMS.forEach(x=>langsOf(x).forEach(c=>n[c]=(n[c]||0)+1));const o=Object.keys(LAN),i=c=>c==='0'?999:o.includes(c)?o.indexOf(c):99;return Object.keys(n).sort((a,b)=>i(a)-i(b))})();
st.la=(Array.isArray(st.la)?st.la:[]).filter(c=>LANGS.includes(c));
const langOk=x=>{if(!st.la.length)return true;const l=langsOf(x);return l.length?l.includes('0')||l.some(c=>st.la.includes(c)):!!st.lu};
/* What both language lists (chip and More filters) offer under the current filters: languages with no activity are left out
   (27 Dec), except LANH, which stay but greyed out (29 Dec). A picked one always stays tappable so it can be unticked.
   n = how many activities that language alone would show, wordless ones included; 0 when nothing is held in it. */
function lanOpts(R){const base=R.filter(x=>x.okL&&fxPass(x)).map(langsOf);
 return LANGS.map(c=>{const on=st.la.includes(c),has=base.some(l=>l.includes(c));
  return{c,on,has,dis:!has&&!on,n:has?base.filter(l=>l.includes(c)||l.includes('0')).length:0}}).filter(o=>o.has||o.on||LANH.includes(o.c))}
function renderLangs(){
 $('laL').textContent=t('laT');$('laAnyL').textContent=t('laAny');$('laAny').checked=!!st.lu;$('laAnyW').hidden=!st.la.length;
 const h='<button type="button" data-la="" aria-pressed="'+!st.la.length+'">'+esc(t('allc'))+'</button>'
  +lanOpts(LAST).map(({c,on,dis})=>'<button type="button" data-la="'+c+'" aria-pressed="'+on+'"'+(dis?' disabled':'')+(c==='0'?'':' lang="'+(c==='LU'?'lb':c.toLowerCase())+'"')+'>'+esc(lanName(c))+'</button>').join('');
 if($('las').innerHTML!==h){const f=document.activeElement&&document.activeElement.dataset.la;$('las').innerHTML=h;const b=f!=null&&$('las').querySelector('[data-la="'+f+'"]');if(b)b.focus()}
}
function compute(){
 if(st.mode==='car')crRequest();
 const h=home(),[a,b]=win();
 CNT={};GCNT={};
 return ITEMS.map(it=>{
  const k=km(h.lat,h.lon,it.lat,it.lon),tt=trip(k),occ=nextOcc(it,a,b,true),any=occ||nextOcc(it,a,b,false);
  let mins=tt[st.mode];
  if(crReady()){let m=crAt(it.lat,it.lon);if(m!=null&&m>=900)m=null;tt.car=m==null?'90+':Math.round(m);if(st.mode==='car')mins=m==null?999:m}  // real driving time from the road network
  const ageOk=ageFits(it.a,st.age,st.age2!=null?st.age2:st.age)&&!(st.age>=TEEN&&notForTeens(it)),near=mins<=st.max,ioOk=st.io==='auto'||st.io===it.io,laOk=langOk(it);
  const okI=!!occ&&ageOk&&near&&laOk,ok=okI&&ioOk,okL=!!occ&&ageOk&&near&&ioOk;if(ok)CNT[it.sc]=(CNT[it.sc]||0)+1;
  return{...it,k,tt,mins,occ:occ||any,napHit:!occ&&!!any,ageOk,near,ioOk,ok,okI,okL};
 }).map(x=>{if(x.ok&&fxPass(x))GCNT[x.cat]=(GCNT[x.cat]||0)+1;return x}).filter(it=>!st.off.includes(it.sc)).map(x=>{x.ok0=x.ok;x.ok=x.ok&&fxPass(x);return x});
}
/* Quick chips above the list (19 Dec, Bernardo picked design B): parents cast a wide net with the filters, then narrow
   the results in one tap. Each chip shows how many results remain if it is added; they combine (Events/Places exclude
   each other). They only narrow what the filters already show, and Reset to default clears them. */
const FX=[
 ['free','💶','fxFree',x=>bracket(x.price)===0],
 ['in','🏠','fxIn',x=>x.io==='in'],
 // 30 Dec (Bernardo): one tap hides what must be booked; an activity whose page doesn't mention booking stays (the note on the card says what is known)
 ['bkh','🎟️',()=>pw('bkF'),x=>x.book!=='yes',null,()=>pw('bkG')]];  // 27 Dec (Bernardo): Starts soon and Under 10 min removed, everything on one row. 30 Dec (Bernardo): No booking required added, Language ▾ moved out, it is only under More filters now
// 20 Dec (Bernardo): Events and Places chips removed ("they don't really make sense"); a Categories ▾ dropdown sits in the row instead
// The Indoors chip has no state of its own: it shows and sets st.io, the same as Inside or out under More filters.
const fxHas=k=>k==='in'?st.io==='in':st.fx.includes(k);
const fxOn=()=>{if(!Array.isArray(st.fx))st.fx=[];st.fx=st.fx.filter(k=>k!=='in'&&FX.some(f=>f[0]===k));return FX.filter(f=>fxHas(f[0])&&(!f[4]||f[4]()))};
const fxPass=x=>fxOn().every(f=>f[3](x));
function renderFx(R){
 const el=$('fx');if(!el)return;
 const on=fxOn(),base=R.filter(x=>x.ok0),baseI=R.filter(x=>x.okI);  // Indoors replaces an Outdoors pick, so its count ignores st.io
 el.innerHTML=catChip()+FX.filter(f=>!f[4]||f[4]()).map(f=>{const a=fxHas(f[0]);
   const n=a?0:(f[0]==='in'?baseI:base).filter(x=>on.filter(o=>!(f[0]==='ev'&&o[0]==='pl'||f[0]==='pl'&&o[0]==='ev')).every(o=>o[3](x))&&f[3](x)).length;
   return '<button type="button" class="fxc'+(a?' on':'')+'" data-fx="'+f[0]+'" aria-pressed="'+a+'"'+(!a&&!n?' disabled':'')+'><span aria-hidden="true">'+f[1]+'</span> '+(f[5]?'<span class="fxl">'+esc(f[2]())+'</span><span class="fxs">'+esc(f[5]())+'</span>':esc(t(f[2])))+' <small>'+(a?'✓':n)+'</small></button>'}).join('')+
  svChip();
 el.setAttribute('aria-label',t('fxL'));
 fxFit();
 if($('catPop')&&!$('catPop').hidden)renderCatPop();
}
/* 20 Dec (Bernardo): a Categories ▾ chip in the quick row opens a small checklist of the 10 categories (same st.off as
   the category chips under More filters), so parents can adjust categories without opening the filters.
   30 Dec (Bernardo): each tick box has the colour of that category's pins on the map (COL), so the list doubles as the map key. */
const catsOn=()=>CATS.filter(g=>gState(g)!=='off');
function catChip(){const n=catsOn().length,all=n===CATS.length,o=$('catPop')&&!$('catPop').hidden;
 return '<button type="button" class="fxc fxcat'+(all?'':' on')+'" id="catB" aria-haspopup="true" aria-expanded="'+o+'" aria-controls="catPop"><span aria-hidden="true">🧩</span> '+esc(t('cats'))+(all?'':' <small>'+n+'/'+CATS.length+'</small>')+' <span class="car" aria-hidden="true">▾</span></button>'}
function renderCatPop(){let p=$('catPop');if(!p){p=document.createElement('div');p.className='catpop';p.id='catPop';p.hidden=true;p.setAttribute('role','group');document.body.appendChild(p);
  p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
   if(d.all){st.off=d.all==='1'?[]:SUBS.slice()}
   else if(d.g){const ss=subsOf(d.g),on=gState(d.g)!=='on';st.off=st.off.filter(k=>!ss.includes(k));if(!on)st.off=st.off.concat(ss)}
   render()})}
 const all=catsOn().length===CATS.length;
 p.setAttribute('aria-label',t('cats'));
 p.innerHTML='<button type="button" class="cpa" data-all="'+(all?'0':'1')+'">'+esc(t(all?'selNone':'selAll'))+'</button>'
  +CATS.map(g=>{const s=gState(g);return '<button type="button" class="cpr '+s+'" style="--c:'+COL[g]+'" data-g="'+g+'" role="checkbox" aria-checked="'+(s==='on'?'true':s==='mixed'?'mixed':'false')+'"><i aria-hidden="true">'+(s==='on'?'✓':s==='mixed'?'–':'')+'</i><span aria-hidden="true">'+(GE[g]||'')+'</span> '+esc(cn(g))+' <small>'+(GCNT[g]||0)+'</small></button>'}).join('');
 popPlace('cat')}
/* keep the chips on one row: drop the emoji, then the counts, then tighten, only as far as this width needs */
function fxFit(){const el=$('fx');for(let i=0;i<6;i++){el.dataset.fit=i;if(el.scrollWidth<=el.clientWidth)break}}
const POPS={cat:()=>renderCatPop()};
function popPlace(k){const b=$(k+'B'),p=$(k+'Pop');if(!b||!p||p.hidden)return;const r=b.getBoundingClientRect();
 const below=innerHeight-r.bottom-12,above=r.top-12,up=below<240&&above>below;
 p.style.maxHeight=Math.max(160,up?above:below)+'px';
 p.style.top=up?'':(r.bottom+6)+'px';p.style.bottom=up?(innerHeight-r.top+6)+'px':'';
 p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+'px'}
function popSet(k,o){if(o)POPS[k]();const p=$(k+'Pop');if(!p)return;p.hidden=!o;const b=$(k+'B');if(b)b.setAttribute('aria-expanded',o);if(o)popPlace(k)}
const popOpen=k=>!!$(k+'Pop')&&!$(k+'Pop').hidden;
document.addEventListener('click',e=>{for(const k in POPS)if(popOpen(k)&&!e.composedPath().some(n=>n.id===k+'B'||n.id===k+'Pop'))popSet(k,false)});  // composedPath: the tapped row is rebuilt by render()
document.addEventListener('scroll',e=>{for(const k in POPS)if(e.target!==$(k+'Pop'))popSet(k,false)},{capture:true,passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const k in POPS)if(popOpen(k)){popSet(k,false);$(k+'B')&&$(k+'B').focus()}});
addEventListener('resize',()=>{for(const k in POPS)popSet(k,false);fxFit()});
if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',()=>fxFit());  // widths change once the web font arrives
/* ---------- map ---------- */
let map,popup,homeMk,markers={};
// 28 Dec (Bernardo): an open card never covers its pin. The card sits under, above or beside the pin (about 44x54 px, standing on
// its point), and the pin of the open card is always shown on its own, on top, even when it belongs to a group bubble.
const POFF={top:[0,8],'top-left':[0,8],'top-right':[0,8],bottom:[0,-58],'bottom-left':[0,-58],'bottom-right':[0,-58],left:[27,-27],right:[-27,-27],center:[0,0]};
function pinOpen(){for(const k in markers)markers[k].getElement().classList.toggle('op',popup.isOpen()&&popup._key===k);clusterSync()}
const isDark=()=>{const t=document.documentElement.dataset.theme;return t==='dark'};  // 18 Dec (Bernardo): always light, even on phones set to dark mode
const PAL={
 light:{abroad:'#e7ede3',land:'#f3f7ec',forest:'#b4d9a0',grass:'#d4ebc4',park:'#a3da8a',urban:'#eef1e6',ind:'#e9e7ef',water:'#8dd3f5',wline:'#5fbbe8',road:'#ffffff',casing:'#d9dccf',minor:'#ffffff',major:'#fff3c4',majorC:'#e5cf8c',mway:'#ffd08a',mwayC:'#e3aa5c',rail:'#a59fa8',bld:'#e3e7da',bldO:'#d2d7c8',label:'#3e5045',halo:'#ffffff',border:'#8a6f9e',town:'#1f3326'},
 dark:{abroad:'#0d1419',land:'#1b2620',forest:'#1f3a28',grass:'#1e3124',park:'#21452b',urban:'#26282a',ind:'#2a2630',water:'#1b4a6b',wline:'#2a6f9b',road:'#3d4a54',casing:'#11181d',minor:'#323e47',major:'#8b6d2c',majorC:'#11181d',mway:'#d1882a',mwayC:'#11181d',rail:'#5a5560',bld:'#2c3338',bldO:'#3a434a',label:'#c8d3da',halo:'#0d1419',border:'#b493d1',town:'#eef4f8'}};
function style(){
 const c=PAL[isDark()?'dark':'light'];
 const w=(a,b,cz)=>['interpolate',['exponential',1.6],['zoom'],8,a,16,b];
 const R=(k)=>['==',['get','k'],k];
 const L=[
  {id:'bg',type:'background',paint:{'background-color':c.abroad}},
  {id:'lux',type:'fill',source:'t','source-layer':'lux',paint:{'fill-color':c.land}},
  {id:'lc',type:'fill',source:'t','source-layer':'landcover',paint:{'fill-color':['match',['get','k'],'forest',c.forest,c.grass],'fill-opacity':['match',['get','k'],'forest',.9,.45]}},
  {id:'lu',type:'fill',source:'t','source-layer':'landuse',paint:{'fill-color':['match',['get','k'],['park','recreation_ground','playground','garden','zoo','theme_park','nature_reserve','golf_course','pitch','grass','meadow'],c.park,['forest','wood'],c.forest,'residential',c.urban,['industrial','commercial','retail'],c.ind,c.urban],'fill-opacity':['match',['get','k'],['farmland'],0,.85]}},
  {id:'water',type:'fill',source:'t','source-layer':'water',paint:{'fill-color':c.water}},
  {id:'wway',type:'line',source:'t','source-layer':'waterway',paint:{'line-color':c.wline,'line-width':['interpolate',['linear'],['zoom'],8,['match',['get','k'],'river',1.6,.4],14,['match',['get','k'],'river',6,2]]}},
  {id:'bld',type:'fill',source:'b','source-layer':'building',minzoom:14,paint:{'fill-color':c.bld,'fill-outline-color':c.bldO}},
  {id:'rail',type:'line',source:'t','source-layer':'rail',paint:{'line-color':c.rail,'line-width':['interpolate',['linear'],['zoom'],9,.8,15,2.5],'line-dasharray':[3,2]}},
  {id:'minorC',type:'line',source:'t','source-layer':'road',filter:['in',['get','k'],['literal',['residential','living_street','unclassified']]],minzoom:12,layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':c.casing,'line-width':w(.5,14)}},
  {id:'minor',type:'line',source:'t','source-layer':'road',filter:['in',['get','k'],['literal',['residential','living_street','unclassified']]],minzoom:12,layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':c.minor,'line-width':w(.3,11)}},
  {id:'majC',type:'line',source:'t','source-layer':'road',filter:['in',['get','k'],['literal',['trunk','primary','secondary','tertiary']]],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':c.majorC,'line-width':w(1.4,20)}},
  {id:'maj',type:'line',source:'t','source-layer':'road',filter:['in',['get','k'],['literal',['trunk','primary','secondary','tertiary']]],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':['match',['get','k'],['trunk','primary'],c.major,c.road],'line-width':w(.8,16)}},
  {id:'mwC',type:'line',source:'t','source-layer':'road',filter:R('motorway'),layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':c.mwayC,'line-width':w(2.6,24)}},
  {id:'mw',type:'line',source:'t','source-layer':'road',filter:R('motorway'),layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':c.mway,'line-width':w(1.6,18)}},
  {id:'border',type:'line',source:'t','source-layer':'border',paint:{'line-color':c.border,'line-width':['interpolate',['linear'],['zoom'],7,1.5,14,4],'line-dasharray':[2,2],'line-opacity':.7}},
  {id:'reach',type:'fill',source:'reach',paint:{'fill-color':['match',['get','m'],'car','#3b82f6','#2a9d8f'],'fill-opacity':['match',['get','m'],'car',.24,.1]}},
  {id:'reachG',type:'line',source:'reach',filter:['==',['get','m'],'car'],layout:{'line-join':'round'},paint:{'line-color':'#3b82f6','line-width':14,'line-blur':12,'line-opacity':.45}},
  {id:'reachC',type:'line',source:'reach',filter:['==',['get','m'],'car'],layout:{'line-join':'round'},paint:{'line-color':'#2c6fd1','line-width':1.4,'line-opacity':.6}},
  {id:'reachL',type:'line',source:'reach',filter:['!=',['get','m'],'car'],paint:{'line-color':'#2a9d8f','line-width':3,'line-dasharray':[2,1.5]}},
  {id:'pinsx',type:'circle',source:'pins',paint:{'circle-radius':1,'circle-opacity':0}},
  {id:'rlabel',type:'symbol',source:'t','source-layer':'road',minzoom:13,filter:['has','n'],layout:{'symbol-placement':'line','text-field':['get','n'],'text-font':['Noto Sans Regular'],'text-size':12},paint:{'text-color':c.label,'text-halo-color':c.halo,'text-halo-width':1.6}},
  {id:'wlabel',type:'symbol',source:'t','source-layer':'waterway',minzoom:11,filter:['all',['has','n'],['==',['get','k'],'river']],layout:{'symbol-placement':'line','text-field':['get','n'],'text-font':['Noto Sans Italic'],'text-size':13,'text-letter-spacing':.1},paint:{'text-color':c.wline,'text-halo-color':c.halo,'text-halo-width':1.5}},
  {id:'places',type:'symbol',source:'t','source-layer':'place',filter:['all',['has','n'],['>',['get','r'],0]],layout:{'text-field':['get','n'],'text-font':['Noto Sans Medium'],'text-size':['match',['get','r'],1,18,2,15,3,14,4,12,11],'symbol-sort-key':['get','r'],'text-padding':4},paint:{'text-color':c.town,'text-halo-color':c.halo,'text-halo-width':2}}
 ];
 return{version:8,glyphs:'pm://fonts/{fontstack}/{range}',
  sources:{t:{type:'vector',tiles:['pm://t/{z}/{x}/{y}'],minzoom:5,maxzoom:13,attribution:'© OpenStreetMap contributors, Overture Maps'},b:{type:'vector',tiles:['pm://b/{z}/{x}/{y}'],minzoom:14,maxzoom:14},reach:{type:'geojson',data:reachGeo()},pins:{type:'geojson',data:PINGEO,cluster:true,clusterRadius:48,clusterMaxZoom:13,clusterProperties:{n:['+',['get','n']]}},pg:{type:'geojson',data:pgData()}},layers:L.concat(pgLayers())};
}
function reachGeo(){
 if(st.mode==='car')return crReady()?crContour(CR.shown):{type:'FeatureCollection',features:[]};  // nothing until the real area is ready
 const h=home(),r=kmFor(st.max,st.mode),pts=[];for(let i=0;i<=72;i++){const a=i/72*2*Math.PI;pts.push([h.lon+r*Math.cos(a)/(111.32*Math.cos(h.lat*Math.PI/180)),h.lat+r*Math.sin(a)/110.57])}return{type:'Feature',properties:{m:st.mode},geometry:{type:'Polygon',coordinates:[pts]}}}

/* ---------- car reach: the area you can really drive to ----------
   reach-worker.js routes over the road network (data/roads.bin.gz, OpenStreetMap via Overture Maps) from the home pin and
   sends back a grid of driving minutes (~250 m). Here it becomes the blue area (contour at the slider's minutes, animated
   as the slider moves) and each pin's car time. No traffic, so times are estimates; public transport keeps the radius. */
const CR={g:null,key:'',want:'',req:0,shown:0,target:null,anim:0,mode:null,failed:false,wk:null};
const crKey=()=>{const h=home();return h.lat.toFixed(5)+','+h.lon.toFixed(5)};
const crReady=()=>!!CR.g&&CR.key===crKey();
const VER=(()=>{try{return new URL(document.currentScript.src).searchParams.get('v')||''}catch(e){return''}})();
function crRequest(){
 if(CR.failed||!window.Worker||!window.DecompressionStream)return;  // very old browser: car times stay straight-line estimates
 const k=crKey();if(k===CR.want)return;CR.want=k;
 // default start point: a small pre-computed grid (data/reach0.bin.gz, ~130 KB, built at deploy) instead of the 1.5 MB road network
 if(k==='49.60000,6.13400'&&!CR.d0){CR.d0=1;const id=++CR.req;
  fetch('data/reach0.bin.gz?v='+VER).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(async b=>{let u=new Uint8Array(b);
   if(u[0]===0x1f&&u[1]===0x8b)u=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
   const dv=new DataView(u.buffer,u.byteOffset,u.byteLength);if(String.fromCharCode(u[0],u[1],u[2],u[3])!=='LWR1')throw 0;
   const f=i=>dv.getFloat64(4+8*i,true),W=dv.getUint16(52,true),H=dv.getUint16(54,true),g=new Float32Array(W*H);let c=0;
   for(let i=0;i<W*H;i++){c=(c+u[56+i])&255;g[i]=c===255?999:c<=200?c/2:100+(c-200)*2}
   crGot({data:{id,lat:f(0),lon:f(1),x0:f(2),y0:f(3),dx:f(4),dy:f(5),W,H,grid:g}})})
  .catch(()=>{CR.want='';if(id===CR.req)crRequest()});  // missing or unreadable: compute it from the roads as before
  return}
 if(!CR.wk){CR.wk=new Worker('reach-worker.js?v='+VER);CR.wk.onmessage=crGot;CR.wk.onerror=()=>{CR.failed=true}}
 const h=home();CR.wk.postMessage({id:++CR.req,lat:h.lat,lon:h.lon,url:new URL('data/roads.bin.gz?v='+VER,location.href).href});
}
function crGot(ev){
 const d=ev.data;if(d.error){console.warn('car reach:',d.error);CR.failed=true;return}
 if(d.id!==CR.req)return;
 const g=d.grid,W=d.W,H=d.H,rmin=new Float32Array(H).fill(Infinity),cmin=new Float32Array(W).fill(Infinity);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=g[j*W+i];if(v<rmin[j])rmin[j]=v;if(v<cmin[i])cmin[i]=v}
 CR.g={...d,rmin,cmin};CR.key=d.lat.toFixed(5)+','+d.lon.toFixed(5);CR.target=null;CR.shown=0;
 render();
}
function crAt(lat,lon){
 const{grid:g,W,H,x0,y0,dx,dy}=CR.g,x=(lon-x0)/dx,y=(lat-y0)/dy,i=Math.floor(x),j=Math.floor(y);
 if(i<0||j<0||i>=W-1||j>=H-1)return null;
 const fx=x-i,fy=y-j,a=g[j*W+i],b=g[j*W+i+1],c=g[(j+1)*W+i],d=g[(j+1)*W+i+1];
 const v=(a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy;
 if(isFinite(v))return v;const m=Math.min(a,b,c,d);return isFinite(m)?m:null;  // 999 = off the map's road data
}
// marching squares on the minutes grid -> rings with the reachable side on the left (outer CCW, holes CW)
function crContour(thr){
 const{grid:g,W,H,x0,y0,dx,dy,rmin,cmin}=CR.g;
 let j0=H,j1=-1,i0=W,i1=-1;for(let j=0;j<H;j++)if(rmin[j]<=thr){if(j<j0)j0=j;j1=j}for(let i=0;i<W;i++)if(cmin[i]<=thr){if(i<i0)i0=i;i1=i}
 const fc={type:'Feature',properties:{m:'car'},geometry:{type:'MultiPolygon',coordinates:[]}};
 if(j1<0)return fc;
 const V=(i,j)=>i<0||j<0||i>=W||j>=H?-1:Math.max(-50,thr-g[j*W+i]),W2=W+2,nxt=new Map(),pos=new Map();
 for(let j=j0-1;j<=j1;j++)for(let i=i0-1;i<=i1;i++){
  const bl=V(i,j),br=V(i+1,j),tr=V(i+1,j+1),tl=V(i,j+1),c=(bl>0)|(br>0)<<1|(tr>0)<<2|(tl>0)<<3;
  if(c===0||c===15)continue;
  const B=()=>{const k=2*((j+1)*W2+i+1);if(!pos.has(k))pos.set(k,[i+bl/(bl-br),j]);return k},
   T=()=>{const k=2*((j+2)*W2+i+1);if(!pos.has(k))pos.set(k,[i+tl/(tl-tr),j+1]);return k},
   L=()=>{const k=2*((j+1)*W2+i+1)+1;if(!pos.has(k))pos.set(k,[i,j+bl/(bl-tl)]);return k},
   R=()=>{const k=2*((j+1)*W2+i+2)+1;if(!pos.has(k))pos.set(k,[i+1,j+br/(br-tr)]);return k},
   s=(a,b)=>nxt.set(a(),b()),mid=bl+br+tr+tl>0;
  switch(c){case 1:s(B,L);break;case 2:s(R,B);break;case 3:s(R,L);break;case 4:s(T,R);break;
   case 5:if(mid){s(B,R);s(T,L)}else{s(B,L);s(T,R)}break;case 6:s(T,B);break;case 7:s(T,L);break;case 8:s(L,T);break;
   case 9:s(B,T);break;case 10:if(mid){s(R,T);s(L,B)}else{s(R,B);s(L,T)}break;case 11:s(R,T);break;case 12:s(L,R);break;
   case 13:s(B,R);break;case 14:s(L,B);break}
 }
 const outer=[],holes=[];let bb=[Infinity,Infinity,-Infinity,-Infinity];
 for(const[st0]of nxt){
  if(!nxt.has(st0))continue;let k=st0;const p=[];
  do{p.push(pos.get(k));const n=nxt.get(k);nxt.delete(k);k=n}while(k!==undefined&&k!==st0);
  if(p.length<3)continue;
  let area=0;for(let q=0;q<p.length;q++){const a=p[q],b=p[(q+1)%p.length];area+=a[0]*b[1]-b[0]*a[1]}area/=2;
  if(area>0?area<1:area>-400)continue;  // drop specks under one cell and gaps under ~25 km² (woods, or villages whose small streets the road file leaves out)
  let r=p;for(let it=0;it<2;it++){const o=[];for(let q=0;q<r.length;q++){const a=r[q],b=r[(q+1)%r.length];o.push([.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]],[.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]])}r=o}  // soften the grid steps
  const ll=r.map(([x,y])=>[+(x0+x*dx).toFixed(5),+(y0+y*dy).toFixed(5)]);ll.push(ll[0]);
  if(area>0){outer.push({ll,area,p});for(const[x,y]of ll){if(x<bb[0])bb[0]=x;if(y<bb[1])bb[1]=y;if(x>bb[2])bb[2]=x;if(y>bb[3])bb[3]=y}}else holes.push({ll,p});
 }
 const inside=(pt,ring)=>{let c=false;for(let a=0,b=ring.length-1;a<ring.length;b=a++){const[xa,ya]=ring[a],[xb,yb]=ring[b];if((ya>pt[1])!==(yb>pt[1])&&pt[0]<(xb-xa)*(pt[1]-ya)/(yb-ya)+xa)c=!c}return c};
 const polys=outer.map(o=>[o.ll]);
 for(const h of holes){let best=-1,ba=Infinity;outer.forEach((o,q)=>{if(o.area<ba&&inside(h.p[0],o.p)){best=q;ba=o.area}});if(best>=0)polys[best].push(h.ll)}
 fc.geometry.coordinates=polys;if(outer.length)fc.bbox=bb;
 return fc;
}
window.LWK_REACH={CR,contour:t=>crContour(t),last:()=>LAST};  // for checks from the console
function crDraw(){const src=map&&map.getSource('reach');if(src)src.setData(reachGeo())}
function crAnimate(){
 cancelAnimationFrame(CR.anim);const from=CR.shown,to=st.max,t0=performance.now(),dur=from===0?900:Math.min(500,180+Math.abs(to-from)*12);
 const step=now=>{const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);CR.shown=from+(to-from)*e;crDraw();CR.anim=p<1?requestAnimationFrame(step):0};
 CR.anim=requestAnimationFrame(step);
}
function reachSync(){
 if(st.mode==='car')crRequest();
 if(st.mode==='car'&&crReady()&&map){
  if(CR.mode!=='car'){CR.shown=0;CR.target=null}  // coming from public transport: grow from the pin
  CR.mode='car';
  if(CR.target!==st.max){CR.target=st.max;crAnimate();return}
  if(CR.anim)return;
 }else{CR.mode=st.mode==='car'?null:st.mode;cancelAnimationFrame(CR.anim);CR.anim=0}
 crDraw();
}

// Vector tiles are static PMTiles files read with HTTP range requests (only the tiles in view are downloaded).
const BASE=new URL('.',location.href).href;
const TILES={t:new pmtiles.PMTiles(BASE+'tiles/t.pmtiles'),b:new pmtiles.PMTiles(BASE+'tiles/b.pmtiles')};
maplibregl.addProtocol('pm',async(p)=>{
 const u=p.url;
 if(u.startsWith('pm://fonts/')){const k=u.slice(11).split('/').map(decodeURIComponent).join('/').split(',')[0].replace(/ /g,'-');const r=await fetch(BASE+'fonts/'+k+'.pbf');return{data:r.ok?await r.arrayBuffer():new ArrayBuffer(0)}}
 const m=u.match(/^pm:\/\/(\w+)\/(\d+)\/(\d+)\/(\d+)/);
 const t=await TILES[m[1]].getZxy(+m[2],+m[3],+m[4]);
 return{data:t?t.data:new ArrayBuffer(0)};
});

function initMap(){
 map=new maplibregl.Map({container:'map',style:style(),bounds:boundsFor(),fitBoundsOptions:{padding:fpad(40)},maxBounds:[[4.9,48.5],[7.5,50.8]],minZoom:7,maxZoom:17,attributionControl:{compact:true},dragRotate:false,pitchWithRotate:false});
 map.touchZoomRotate.disableRotation();
 map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
 popup=new maplibregl.Popup({offset:POFF,maxWidth:'300px',closeButton:true});
 popup.on('close',()=>{setTimeout(pinOpen,0);if(st.sel){st.sel=null;renderList()}setTimeout(()=>{if(SHARED&&!popup.isOpen())sharedEnd()},0)});
 const el=document.createElement('div');el.className='home';el.setAttribute('aria-label','Your starting point, drag to move');
 el.innerHTML='<svg width="50" height="60" viewBox="-21 -51 42 52"><path d="M0 0C-4-7-20-14-20-31A20 20 0 1 1 20-31C20-14 4-7 0 0z" fill="#f2604f" stroke="#fff" stroke-width="3"/><path d="M-10-29l10-9 10 9v10h-20z" fill="#fff"/><rect x="-3" y="-27" width="6" height="8" fill="#f2604f"/></svg><span id="homeL"></span>';
 homeMk=new maplibregl.Marker({element:el,anchor:'bottom',draggable:true}).setLngLat([home().lon,home().lat]).addTo(map);
 homeMk.on('dragend',()=>{const p=homeMk.getLngLat();st.home={name:'',lat:p.lat,lon:p.lng};locOn(false);render()});
 const mo=new MutationObserver(()=>{map.setStyle(style())});mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 pgControl();
 let cq=0;const cs=()=>{if(!cq)cq=requestAnimationFrame(()=>{cq=0;clusterSync()})};
 map.on('moveend',cs);map.on('styledata',()=>{const ps=map.getSource('pins');if(ps&&ps._data!==PINGEO){ps.setData(PINGEO);ps._data=PINGEO}});map.on('sourcedata',e=>{if(e.sourceId==='pins'&&e.isSourceLoaded)cs()});
 
 $('grp').onclick=()=>{st.ng=!st.ng;render();clusterSync()};
}
// All public playgrounds (OpenStreetMap via Overture, schools left out): a map-only layer the user can switch on.
const PG_URL=window.PG_DATA||'data/playgrounds.geojson';
// the layer is off by default, so its file is only downloaded once it is first switched on
let PGL=false;const pgData=()=>(PGL=PGL||!!st.pg)?PG_URL:{type:'FeatureCollection',features:[]};
const PGTX={en:['Show small local playgrounds','Hide small local playgrounds','Small local playground','Small public playground mapped on OpenStreetMap. No photo or other details yet.','Small local playgrounds'],
 fr:['Afficher les petites aires de jeux de quartier','Masquer les petites aires de jeux de quartier','Petite aire de jeux de quartier','Petite aire de jeux publique cartographiée sur OpenStreetMap. Pas encore de photo ni d’autres détails.','Petites aires de jeux de quartier'],
 de:['Kleine Spielplätze in der Nähe zeigen','Kleine Spielplätze ausblenden','Kleiner Spielplatz','Kleiner öffentlicher Spielplatz laut OpenStreetMap. Noch kein Foto und keine weiteren Details.','Kleine Spielplätze in der Nähe'],
 lb:['Kleng Spillplazen an der Géigend weisen','Kleng Spillplazen verstoppen','Klenge Spillplaz','Klengen ëffentleche Spillplaz op OpenStreetMap. Nach kee Foto an keng aner Detailer.','Kleng Spillplazen an der Géigend'],
 pt:['Mostrar pequenos parques infantis próximos','Ocultar pequenos parques infantis','Pequeno parque infantil','Pequeno parque infantil público assinalado no OpenStreetMap. Ainda sem fotografia nem outras informações.','Pequenos parques infantis próximos'],
 es:['Mostrar pequeños parques infantiles cercanos','Ocultar pequeños parques infantiles','Pequeño parque infantil','Pequeño parque infantil público que aparece en OpenStreetMap. Todavía sin foto ni más información.','Pequeños parques infantiles cercanos'],
 it:['Mostra i piccoli parchi gioco vicini','Nascondi i piccoli parchi gioco','Piccolo parco giochi','Piccolo parco giochi pubblico segnalato su OpenStreetMap. Ancora senza foto né altri dettagli.','Piccoli parchi gioco vicini'],
 ru:['Показать небольшие детские площадки рядом','Скрыть небольшие детские площадки','Небольшая детская площадка','Небольшая общественная детская площадка, отмеченная в OpenStreetMap. Фото и подробностей пока нет.','Небольшие детские площадки рядом'],
 zh:['显示附近的小型游乐场','隐藏小型游乐场','小型游乐场','OpenStreetMap 上标注的小型公共游乐场，暂无照片或其他信息。','附近的小型游乐场']};
const pgt=i=>(PGTX[st.lang]||PGTX.en)[i];
function pgLayers(){const v=st.pg?'visible':'none';return[
 {id:'pg',type:'circle',source:'pg',layout:{visibility:v},paint:{'circle-color':'#2e9e5b','circle-stroke-color':'#fff','circle-stroke-width':1.5,
  'circle-radius':['interpolate',['linear'],['zoom'],8,['case',['has','b'],3.5,2.5],13,['case',['has','b'],7,5.5],16,9],'circle-opacity':.9}},
 {id:'pgl',type:'symbol',source:'pg',minzoom:14,filter:['has','n'],layout:{visibility:v,'text-field':['get','n'],'text-font':['Noto Sans Regular'],'text-size':11,'text-offset':[0,1.1],'text-anchor':'top'},paint:{'text-color':'#1f7a45','text-halo-color':'#fff','text-halo-width':1.4}}]}
let pgSync=()=>{},pgSet=()=>{};
function pgControl(){
 const b=document.createElement('button');b.type='button';b.className='pgbtn';
 b.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" style="vertical-align:-4px" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 21V5l9-2 9 2v16M7 5v6M17 5v6M5 11h4M15 11h4"/><path d="M12 3v7l-3 6M12 10l3 6"/></svg>';
 b.style.whiteSpace='nowrap';const sync=()=>{b.title=b.ariaLabel=pgt(st.pg?1:0);const sp=b.querySelector('span')||b.appendChild(document.createElement('span'));sp.textContent=($('map').clientWidth<860?'':' '+pgt(4));b.setAttribute('aria-pressed',!!st.pg);b.style.color=st.pg?'#2e9e5b':'';b.style.background=st.pg?'#e3f4ea':''};
 b.onclick=()=>{st.pg=!st.pg;sync();if(st.pg&&!PGL){const s=map.getSource('pg');if(s)s.setData(pgData())}for(const id of['pg','pgl'])if(map.getLayer(id))map.setLayoutProperty(id,'visibility',st.pg?'visible':'none');try{const o=JSON.parse(localStorage.getItem('lwk4')||'{}');o.pg=st.pg;localStorage.setItem('lwk4',JSON.stringify(o))}catch(e){}};
 pgSync=sync;
 pgSet=v=>{if(!!st.pg!==v)b.onclick()};sync();  // shown as the Playgrounds chip under More filters (off by default), not as a map button
 const pp=new maplibregl.Popup({offset:10,maxWidth:'240px'});
 map.on('click','pg',e=>{const f=e.features[0],p=f.properties,c=f.geometry.coordinates;
  pp.setLngLat(c).setHTML('<div class="pp"><h4>'+esc(p.n||pgt(2))+'</h4><div class="tn">'+esc(p.t||'')+'</div><p>'+esc(pgt(3))+'</p>'+goPanel({id:'playground',lat:c[1],lon:c[0],venue:p.n||pgt(2)},1)+'</div>').addTo(map)});
 map.on('mouseenter','pg',()=>map.getCanvas().style.cursor='pointer');map.on('mouseleave','pg',()=>map.getCanvas().style.cursor='');
}
// desktop: keep the map's focus clear of the floating panel on the left
function fpad(n){return matchMedia('(max-width:760px)').matches||document.body.classList.contains('pcol')?n:{top:n,bottom:n,right:n,left:n+520}}
function boundsFor(){if(st.mode==='car'&&crReady()){const b=crContour(st.max).bbox;if(b)return[[b[0],b[1]],[b[2],b[3]]]}const h=home(),r=Math.max(4,kmFor(st.max,st.mode))*1.08,dx=r/(111.32*Math.cos(h.lat*Math.PI/180)),dy=r/110.57;return[[h.lon-dx,h.lat-dy],[h.lon+dx,h.lat+dy]]}

// Nearby pins are grouped into numbered bubbles (MapLibre clustering on an invisible GeoJSON layer); the bubbles
// and the single pins are HTML markers, so only venues that are not inside a bubble get their badge pin.
let PINGEO={type:'FeatureCollection',features:[]},cmk=[];
function clusterSync(){
 const src=map&&map.getSource('pins');if(!src)return;
 const singles=new Set(),cl={};
 if(st.ng&&!MOB.matches)Object.keys(markers).forEach(k=>singles.add(k));  // grouping switched off: every pin, no bubbles
 else map.querySourceFeatures('pins').forEach(f=>{const p=f.properties;if(p.cluster)cl[p.cluster_id]=f;else singles.add(p.k)});
 for(const k in markers){const m=markers[k],on=singles.has(k)||popup&&popup.isOpen()&&popup._key===k;if(on&&!m._on){m.addTo(map);m._on=true}else if(!on&&m._on){m.remove();m._on=false}}
 cmk.forEach(m=>m.remove());cmk=[];
 for(const id in cl){const f=cl[id],n=f.properties.n,el=document.createElement('button');
  el.type='button';el.className='clu';el.textContent=n;el.title=String(n);
  const sz=n<10?38:n<50?46:n<150?54:62;el.style.width=el.style.height=sz+'px';
  el.addEventListener('click',ev=>{ev.stopPropagation();const go=z=>map.easeTo({center:f.geometry.coordinates,zoom:Math.min(z+.3,16)});
   const r=src.getClusterExpansionZoom(+id,(e,z)=>{if(!e)go(z)});if(r&&r.then)r.then(go)});
  cmk.push(new maplibregl.Marker({element:el}).setLngLat(f.geometry.coordinates).addTo(map))}
}
function drawMap(R){
 if(!map)return;
 reachSync();
 homeMk.setLngLat([home().lon,home().lat]);
 const vis=st.sv?SVL.filter(x=>x.occ):R.filter(x=>x.ok);  // map shows exactly what the list shows: in reach, in the chosen dates and hours, right age
 const groups={};vis.forEach(x=>{const k=x.lat.toFixed(4)+','+x.lon.toFixed(4);(groups[k]=groups[k]||[]).push(x)});
 for(const k in markers){if(!groups[k]){markers[k].remove();delete markers[k]}}
 for(const k in groups){
  const g=groups[k].sort((a,b)=>a.occ.d-b.occ.d),x=g[0],near=g.some(i=>i.near);
  let m=markers[k];
  if(!m){const el=document.createElement('div');m=markers[k]=new maplibregl.Marker({element:el,anchor:'bottom'}).setLngLat([x.lon,x.lat]);
   el.addEventListener('click',ev=>{ev.stopPropagation();openPop(k)})}
  const el=m.getElement();
  const h=pinPic(g)+'<i class="tp" style="border-top-color:'+COL[x.cat]+'"></i>'+(g.length>1?'<b>'+g.length+'</b>':'');
  if(m._h!==h){el.innerHTML=h;m._h=h}  // unchanged pins keep their photo
  el.classList.add('pin');el.classList.toggle('far',!near);el.classList.toggle('on',g.some(i=>i.id===st.sel));
  el.title=g.map(i=>L(i.t)).join(', ');
  m._items=g;
 }
 PINGEO={type:'FeatureCollection',features:Object.keys(groups).map(k=>{const x=groups[k][0];return{type:'Feature',geometry:{type:'Point',coordinates:[x.lon,x.lat]},properties:{k,n:groups[k].length}}})};
 const ps=map.getSource('pins');if(ps){ps.setData(PINGEO);ps._data=PINGEO}
 if(popup.isOpen()&&popup._key&&!groups[popup._key])popup.remove();
 else if(popup.isOpen()&&popup._key)popup.setHTML(popHtml(markers[popup._key]._items));
}
// Photos of one listing: the chosen card photo first, then the rest of its photos, then the extra ones (up to 5, deduped).
const PHMAX=5;
function phs(x){const a=[];[PHOTOS[x.id],...(x.photos||[]),...(MOREPH[x.id]||[])].forEach(p=>{if(p&&!a.includes(p))a.push(p)});if(!a.length&&/^ef\d/.test(x.id)&&PHOTOS.ef)a.push(PHOTOS.ef);return a.slice(0,PHMAX)}
// Map pin: the main photo of the place, the same one its card opens with (Bernardo, 30 Dec: never the logo of the site the
// information came from). Where several activities share a pin, the place's own listing goes first. A photo that fails gives
// way to the next one (data-n), and with none left the category drawing behind it shows.
function pinPic(g){
 const x=g[0],ps=[...new Set([...g].sort((a,b)=>(b.kind==='place')-(a.kind==='place')).flatMap(phs))].slice(0,PHMAX);
 return '<span class="bd fba a-'+artKey(x)+'" style="--c:'+COL[x.cat]+'">'+(ps.length?'<img alt="" decoding="async" loading="lazy" data-o="'+esc(ps[0])+'" data-n="'+esc(JSON.stringify(ps.slice(1)))+'" onerror="pinErr(this)" src="'+esc(sm(ps[0],1))+'">':'')+'</span>'}
window.pinErr=img=>{if(smErr(img))return;const n=JSON.parse(img.dataset.n),p=n.shift();if(!p){img.remove();return}
 img.dataset.n=JSON.stringify(n);img.dataset.o=p;img.src=sm(p,1)};
// Photo slider used on cards and in the pin card: swipe on touch screens, arrows and dots to click through.
// Broken photos drop out (with their dot); with none left the slider goes and the fallback behind it shows.
function slider(ps,cls,alt){  // alt: what the photos show (the activity or place name), read out by screen readers
 if(!ps.length)return'';
 const many=ps.length>1;
 return '<div class="sl '+cls+'"><div class="slt">'+ps.map((p,i)=>{const u=sm(p);return '<img alt="'+esc(alt?(i?alt+' · '+t('phA')+' '+(i+1):alt):'')+'" draggable="false" decoding="async" onerror="slErr(this)" onload="slOk(this)" data-o="'+esc(p)+'" '+(PHOK.has(u)||!i&&cls==='slp0'?'':'data-')+'src="'+esc(u)+'">'}).join('')+'</div>'+
 (many?'<button type="button" class="sla slp" aria-label="'+esc(t('phP'))+'">‹</button><button type="button" class="sla sln" aria-label="'+esc(t('phN'))+'">›</button><div class="sld" aria-hidden="true">'+ps.map((_,i)=>'<i'+(i?'':' class="on"')+'></i>').join('')+'</div>':'')+slCr(ps[0])+'</div>';
}
// Photos load when needed: the first one of a card shortly before it scrolls into view, the others when the visitor
// touches, points at or swipes the slider. Photos already fetched on this visit show at once when the list is redrawn.
const PHOK=new Set();
const phLoad=im=>{if(im&&im.dataset.src){im.src=im.dataset.src;im.removeAttribute('data-src')}};
window.slOk=img=>{PHOK.add(img.getAttribute('src'));if(img.closest('.pg'))phLoad(img.nextElementSibling)};  // pin card: the next photo follows
const phAll=e=>{const s=e.target.closest&&e.target.closest('.sl');if(s&&!s._all){s._all=1;s.querySelectorAll('img[data-src]').forEach(phLoad)}};
['pointerover','pointerdown','touchstart','focusin'].forEach(n=>document.addEventListener(n,phAll,{capture:true,passive:true}));
let phIO=null,phRaf=0;
function phWatch(){cancelAnimationFrame(phRaf);phRaf=requestAnimationFrame(phWatch0)}  // once the list is in place
function phWatch0(){
 if(phIO)phIO.disconnect();
 let r=$('cards');while(r&&r!==document.body&&!(/auto|scroll/.test(getComputedStyle(r).overflowY)&&r.scrollHeight>r.clientHeight+1))r=r.parentElement;  // the list scrolls inside the panel
 phIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){phIO.unobserve(e.target);phLoad(e.target.querySelector('img'))}}),{root:r&&r!==document.body?r:null,rootMargin:'700px 0px'});
 document.querySelectorAll('#cards .sl').forEach(s=>phIO.observe(s))}
matchMedia('(max-width:760px)').addEventListener('change',()=>phWatch());
// Photographer credit for the photo on show, linking to its page (author, licence).
function slCr(u){const c=PHCR[u];return c?'<a class="slc0" target="_blank" rel="noopener" href="'+esc(c[2])+'">© '+esc(c[0])+(c[1]?' · '+esc(c[1]):'')+'</a>':''}
const slDots=s=>{const tr=s.querySelector('.slt'),d=s.querySelector('.sld');if(!tr)return;const i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));if(d)[...d.children].forEach((e,j)=>e.classList.toggle('on',j===i));
 const im=tr.children[i],h=im?slCr(im.dataset.o):'',o=s.querySelector('.slc0');if(s._cr===h)return;s._cr=h;if(o)o.remove();if(h)s.insertAdjacentHTML('beforeend',h)};
window.slErr=img=>{if(smErr(img))return;const s=img.closest('.sl');if(!s){img.remove();return}const tr=img.parentNode,i=[...tr.children].indexOf(img);img.remove();const d=s.querySelector('.sld');if(d&&d.children[i])d.children[i].remove();
 const n=tr.children.length;if(n<2)s.querySelectorAll('.sla,.sld').forEach(e=>e.remove());if(!n)s.remove();else slDots(s)};
document.addEventListener('click',e=>{const b=e.target.closest('.sla');if(!b)return;e.preventDefault();e.stopPropagation();
 const s=b.closest('.sl'),tr=s.querySelector('.slt'),w=tr.clientWidth,n=tr.children.length,i=Math.round(tr.scrollLeft/Math.max(1,w));
 const j=(i+(b.classList.contains('sln')?1:-1)+n)%n;  // wraps round at both ends
 tr.scrollTo({left:j*w,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},true);
document.addEventListener('scroll',e=>{const tr=e.target;if(tr.classList&&tr.classList.contains('slt'))slDots(tr.parentNode)},true);
// Pin card photos: up to 5 of this place/event (the venue's items first, deduped); the category drawing shows when none load.
function gallery(g){
 const ps=[];
 g.forEach(i=>phs(i).forEach(p=>{if(!ps.includes(p)&&ps.length<PHMAX)ps.push(p)}));
 const x=g[0];
 const fb='<div class="pg0 fba a-'+artKey(x)+'" aria-hidden="true"></div>';
 return '<div class="pg">'+slider(ps,'slp0',x.venue)+fb+'</div>';
}
const EXT='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';  // external-link icon: opens the official page
// The pin card itself (popHtml, openPop) sits below, after the card icons.

/* ---------- list ---------- */
const dayTxt=d=>key(d)===key(TODAY)?t('today'):key(d)===key(addD(TODAY,1))?t('tomorrow'):fmt(d,{weekday:'short',day:'numeric',month:'short'});
// When it takes place: the day (or multi-day span) of the next date in the chosen window, its hours,
// and how many dates there are in total when it repeats. Places show their opening hours.
function whenTxt(x){
 const o=x.occ;if(!o)return'';if(x.kind==='place')return L(o.time)||'';
 const fd=s=>fmt(pd(s),{day:'numeric',month:'short'}),k=key(o.d);
 const s=x.s.find(s=>k>=s.from&&k<=s.to)||x.s[0];
 const weekly=x.s.some(z=>z.dow);  // e.g. open Wed to Mon: show the next day it is on, not the whole span
 let w=s.from!==s.to&&!weekly?fd(s.from)+' – '+fd(s.to):dayTxt(o.d);
 if(o.time&&!/see listing|see website/i.test(o.time))w+=', '+L(o.time).replace(/(\d{1,2}:\d{2})\s*to\s*(\d{1,2}:\d{2})/,'$1–$2');
 const last=x.s.reduce((m,s)=>s.to>m?s.to:m,'');
 if(weekly){if(last>k)w+=' · '+t('untilD')+fd(last)}
 else if(x.s.length>1)w+=' · '+t('nDates')(x.s.length)+fd(last)
 return w}
// Activity card ("H, listing style", picked by visitors' vote 17 Dec): photo on the left; category, title, venue;
// then one icon line each for when, indoor/outdoor, age and trip; the price large at the bottom with the link.
const GE={parents:'🧸',play:'🤸',out:'🌳',animals:'🐐',water:'🏊',sport:'⚽',culture:'🎭',create:'🎨',season:'🎄',shopping:'🛍️'};  // one emoji per category, shown on cards and filter chips
const CSV=p=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
// calendar drawing for the phone When chip (the 📅 emoji shows a fixed "July 17" on iPhones, which read oddly next to Today)
const QCAL='<svg class="qcal" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3.5" fill="#fff" stroke="#e0533d" stroke-width="1.8"/><path d="M3 8.5a3.5 3.5 0 0 1 3.5-3.5h11A3.5 3.5 0 0 1 21 8.5V10H3z" fill="#e0533d"/><path d="M8 3v4M16 3v4" stroke="#5c6b7a" stroke-width="2" stroke-linecap="round"/><g fill="#9aa5ad"><circle cx="8" cy="14" r="1.3"/><circle cx="12" cy="14" r="1.3"/><circle cx="16" cy="14" r="1.3"/><circle cx="8" cy="17.6" r="1.3"/><circle cx="12" cy="17.6" r="1.3"/></g></svg> ';
const CI={clock:CSV('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),in:CSV('<path d="M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-5h4v5"/>'),
 out:CSV('<path d="M12 3l6 9h-4l5 7H5l5-7H6z M12 19v3"/>'),age:CSV('<circle cx="12" cy="5" r="2.5"/><path d="M12 8v7M8 11h8M9 22l3-7 3 7"/>'),
 car:CSV('<path d="M5 16V11l2-5h10l2 5v5M3 16h18M7 19.5v-3M17 19.5v-3"/><circle cx="7.5" cy="13" r=".8"/><circle cx="16.5" cy="13" r=".8"/>'),
 bus:CSV('<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14M8 21v-3M16 21v-3"/>')};
/* Pin card (27 Dec, Bernardo: "too messy"): one activity at a time, always in the same order: what it is, when (only the
   chosen dates), price, trip time for the chosen transport, then Google Maps and the official page. Pins that hold
   several activities show a short list first; tapping one opens its card in place. */
const PW={
 en:{bkF:'No booking required',bkG:'No booking',bkL:'Booking',bkR:'Required',bkY:'Booking Required',bkN:'Just turn up',bkO:'Not required',shA:'Share',shM:'Email',shT:'Share this activity with',calA:'Add to calendar',calS:'Calendar',calDay:'Which day?',calB:'Start',calE:'End',calG:'Google Calendar',calI:'iPhone / Outlook',calAll:'All day',calFrom:'from ',hrs:'Opening hours',whn:'When',byCar:'By car',byPt:'By public transport',abt:'about ',shut:'Closed',allH:'All opening hours',last:'Last entry ',book:'Booking needed',hol:d=>d+' is a public holiday: hours may differ',moreD:n=>'+ '+n+' more dates',here:n=>n+' activities here',gm:'Google Maps',goT:'Open in',am:'Apple Maps',nt:'(opens in a new tab)'},
 fr:{bkF:'Sans réservation obligatoire',bkG:'Sans réservation',bkL:'Réservation',bkR:'Obligatoire',bkY:'Sur réservation',bkN:'Sans réservation',bkO:'Pas nécessaire',shA:'Partager',shM:'E-mail',shT:'Partager cette activité par',calA:'Ajouter au calendrier',calS:'Agenda',calDay:'Quel jour ?',calB:'Début',calE:'Fin',calG:'Google Agenda',calI:'iPhone / Outlook',calAll:'Toute la journée',calFrom:'dès ',hrs:'Horaires',whn:'Quand',byCar:'En voiture',byPt:'En transports en commun',abt:'environ ',shut:'Fermé',allH:'Tous les horaires',last:'Dernière entrée ',book:'Réservation nécessaire',hol:d=>d+' : jour férié, horaires à vérifier',moreD:n=>'+ '+n+' autres dates',here:n=>n+' activités ici',gm:'Google Maps',goT:'Ouvrir avec',am:'Apple Maps',nt:'(nouvel onglet)'},
 de:{bkF:'Ohne Anmeldepflicht',bkG:'Ohne Anmeldung',bkL:'Anmeldung',bkR:'Erforderlich',bkY:'Mit Anmeldung',bkN:'Ohne Anmeldung',bkO:'Nicht nötig',shA:'Teilen',shM:'E-Mail',shT:'Aktivität teilen per',calA:'Zum Kalender hinzufügen',calS:'Kalender',calDay:'Welcher Tag?',calB:'Beginn',calE:'Ende',calG:'Google Kalender',calI:'iPhone / Outlook',calAll:'Ganztägig',calFrom:'ab ',hrs:'Öffnungszeiten',whn:'Wann',byCar:'Mit dem Auto',byPt:'Mit Bus & Bahn',abt:'ca. ',shut:'Geschlossen',allH:'Alle Öffnungszeiten',last:'Letzter Einlass ',book:'Reservierung nötig',hol:d=>d+' ist Feiertag: Zeiten können abweichen',moreD:n=>'+ '+n+' weitere Termine',here:n=>n+' Aktivitäten hier',gm:'Google Maps',goT:'Öffnen mit',am:'Apple Maps',nt:'(neuer Tab)'},
 lb:{bkF:'Keng Umeldung néideg',bkG:'Ouni Umeldung',bkL:'Umeldung',bkR:'Obligatoresch',bkY:'Mat Umeldung',bkN:'Ouni Umeldung',bkO:'Net néideg',shA:'Deelen',shM:'E-Mail',shT:'Aktivitéit deelen iwwer',calA:'An de Kalenner setzen',calS:'Kalenner',calDay:'Wéieen Dag?',calB:'Ufank',calE:'Enn',calG:'Google Kalenner',calI:'iPhone / Outlook',calAll:'De ganzen Dag',calFrom:'vun ',hrs:'Ëffnungszäiten',whn:'Wéini',byCar:'Mam Auto',byPt:'Mam ëffentlechen Transport',abt:'ongeféier ',shut:'Zou',allH:'All Ëffnungszäiten',last:'Leschten Entrée ',book:'Reservatioun néideg',hol:d=>d+' ass Feierdag: Zäite kënnen anescht sinn',moreD:n=>'+ '+n+' weider Datumer',here:n=>n+' Aktivitéiten hei',gm:'Google Maps',goT:'Opmaache mat',am:'Apple Maps',nt:'(neien Tab)'},
 pt:{bkF:'Sem reserva obrigatória',bkG:'Sem reserva',bkL:'Reserva',bkR:'Obrigatória',bkY:'Com reserva',bkN:'Sem reserva',bkO:'Não é necessária',shA:'Partilhar',shM:'E-mail',shT:'Partilhar esta atividade por',calA:'Adicionar ao calendário',calS:'Calendário',calDay:'Que dia?',calB:'Início',calE:'Fim',calG:'Google Calendar',calI:'iPhone / Outlook',calAll:'Todo o dia',calFrom:'a partir das ',hrs:'Horário',whn:'Quando',byCar:'De carro',byPt:'De transportes públicos',abt:'cerca de ',shut:'Fechado',allH:'Horário completo',last:'Última entrada ',book:'Reserva necessária',hol:d=>d+' é feriado: o horário pode mudar',moreD:n=>'+ '+n+' outras datas',here:n=>n+' atividades aqui',gm:'Google Maps',goT:'Abrir com',am:'Apple Maps',nt:'(novo separador)'},
 es:{bkF:'Sin reserva obligatoria',bkG:'Sin reserva',bkL:'Reserva',bkR:'Obligatoria',bkY:'Con reserva',bkN:'Sin reserva',bkO:'No hace falta',shA:'Compartir',shM:'Correo',shT:'Compartir esta actividad por',calA:'Añadir al calendario',calS:'Calendario',calDay:'¿Qué día?',calB:'Inicio',calE:'Fin',calG:'Google Calendar',calI:'iPhone / Outlook',calAll:'Todo el día',calFrom:'desde las ',hrs:'Horario',whn:'Cuándo',byCar:'En coche',byPt:'En transporte público',abt:'unos ',shut:'Cerrado',allH:'Horario completo',last:'Última entrada ',book:'Reserva necesaria',hol:d=>d+' es festivo: el horario puede cambiar',moreD:n=>'+ '+n+' fechas más',here:n=>n+' actividades aquí',gm:'Google Maps',goT:'Abrir con',am:'Apple Maps',nt:'(se abre en otra pestaña)'},
 it:{bkF:'Senza prenotazione obbligatoria',bkG:'Senza prenot.',bkL:'Prenotazione',bkR:'Obbligatoria',bkY:'Su prenotazione',bkN:'Senza prenotazione',bkO:'Non necessaria',shA:'Condividi',shM:'E-mail',shT:'Condividi questa attività con',calA:'Aggiungi al calendario',calS:'Calendario',calDay:'Quale giorno?',calB:'Inizio',calE:'Fine',calG:'Google Calendar',calI:'iPhone / Outlook',calAll:'Tutto il giorno',calFrom:'dalle ',hrs:'Orari',whn:'Quando',byCar:'In auto',byPt:'Con i mezzi pubblici',abt:'circa ',shut:'Chiuso',allH:'Tutti gli orari',last:'Ultimo ingresso ',book:'Prenotazione necessaria',hol:d=>d+' è festivo: gli orari possono cambiare',moreD:n=>'+ '+n+' altre date',here:n=>n+' attività qui',gm:'Google Maps',goT:'Apri con',am:'Apple Maps',nt:'(si apre in una nuova scheda)'},
 ru:{bkF:'Без обязательной записи',bkG:'Без записи',bkL:'Запись',bkR:'Обязательна',bkY:'По записи',bkN:'Без записи',bkO:'Не нужна',shA:'Поделиться',shM:'Эл. почта',shT:'Поделиться через',calA:'Добавить в календарь',calS:'Календарь',calDay:'Какой день?',calB:'Начало',calE:'Конец',calG:'Google Календарь',calI:'iPhone / Outlook',calAll:'Весь день',calFrom:'с ',hrs:'Часы работы',whn:'Когда',byCar:'На машине',byPt:'На общественном транспорте',abt:'около ',shut:'Закрыто',allH:'Все часы работы',last:'Последний вход ',book:'Нужна запись',hol:d=>d+' — праздничный день: часы могут отличаться',moreD:n=>'+ ещё '+n+' '+ruN(n,'дата','даты','дат'),here:n=>'Здесь '+n+' '+ruN(n,'идея','идеи','идей'),gm:'Google Карты',goT:'Открыть в',am:'Apple Карты',nt:'(в новой вкладке)'},
 zh:{bkF:'无需预约',bkG:'无需预约',bkL:'预约',bkR:'需要',bkY:'需预约',bkN:'无需预约',bkO:'不需要',shA:'分享',shM:'电子邮件',shT:'分享此活动',calA:'添加到日历',calS:'日历',calDay:'哪一天？',calB:'开始',calE:'结束',calG:'Google 日历',calI:'iPhone / Outlook',calAll:'全天',calFrom:'从 ',hrs:'开放时间',whn:'时间',byCar:'开车',byPt:'公共交通',abt:'约',shut:'关闭',allH:'全部开放时间',last:'最后入场 ',book:'需要预约',hol:d=>d+'是公共假日：时间可能不同',moreD:n=>'另有 '+n+' 个日期',here:n=>'此处有 '+n+' 项活动',gm:'Google 地图',goT:'打开方式',am:'Apple 地图',nt:'（新标签页）'}};
const pw=k=>(PW[st.lang]||PW.en)[k];
// Strict reader for hours texts ("Tue to Fri 10:00 to 19:00, Sat 10:00 to 18:00; closed 25 Dec"), so the card can show just
// the chosen days. It must understand every word: anything it does not know returns null and the full text is shown instead.
const hoursFor=(()=>{
 const TM='\\d{1,2}:\\d{2}',D='(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)',DR=D+'(?: to '+D+')?',SEP='(?:, and |, | and )',M='(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*',
  DS='(?:Daily|daily|[Ww]eekends|'+DR+')(?:'+SEP+'(?:'+DR+'|holidays))*',
  DT1='\\d{1,2}(?:(?:–| and )\\d{1,2})? '+M+'(?: to \\d{1,2} '+M+')?',DT=DT1+'(?:'+SEP+DT1+')*',R=TM+' to '+TM,
  at=s=>new RegExp('^(?:'+s+')'),rx={dt:at('('+DT+') (?:until ('+TM+')|('+R+'))'),shut:at('closed (?:('+DS+')(?: and ('+DT+'))?|('+DT+'))(?![\\w ])'),closes:at('closes ('+TM+') on ('+DT+')'),
   days:at('('+DS+') (?:('+R+'(?: and '+R+')*)|(?:until|to) ('+TM+'))'),bare:at('('+R+')(?=$|[,;(])'),last:at('last (?:[a-z]+ )?entry ('+TM+')'),book:at('by reservation only|book ahead|book online')};
 const pad=s=>s.padStart(5,'0'),rs=s=>s.split(' and ').map(r=>r.split(' to ').map(pad)),MN='JanFebMarAprMayJunJulAugSepOctNovDec';
 const days=s=>{const o=new Set();let hol=false;s.split(/, and |, | and /).forEach(p=>{if(/^daily$/i.test(p))[0,1,2,3,4,5,6].forEach(d=>o.add(d));else if(/^weekends$/i.test(p)){o.add(6);o.add(0)}else if(p==='holidays')hol=true;
  else{const [a,b]=p.split(' to ').map(z=>DN[z.toLowerCase()]);o.add(a);if(b!=null)for(let d=a;d!==b;){d=(d+1)%7;o.add(d)}}});return[o,hol]};
 const dates=s=>{const o=[],md=(d,m)=>[MN.indexOf(m.slice(0,3))/3,+d];let m;const re=new RegExp('(\\d{1,2})(?:(–| and )(\\d{1,2}))? ('+M+')(?: to (\\d{1,2}) ('+M+'))?','g');
  while(m=re.exec(s)){const a=md(m[1],m[4]),b=m[5]?md(m[5],m[6]):m[2]==='–'?md(m[3],m[4]):a;
   for(let d=new Date(2026,a[0],a[1]),i=0;i<200;i++,d=addD(d,1)){o.push(d.getMonth()+'-'+d.getDate());if(d.getMonth()===b[0]&&d.getDate()===b[1])break}
   if(m[2]===' and ')o.push(a[0]+'-'+ +m[3])}return o};
 function read(text){
  let s=text.replace(/\((?:holiday closures not listed|2026 hours|big pool, weekends only|closed Mon and Tue)\)/g,'').replace(/^(?:Gallery|Games:|Food hall|Shops(?= daily)|Until 21 March 2027:|Winter \(to 31 March\):)\s+/,'').replace(/\s+/g,' ').trim();
  const h={win:{},hol:null,sp:{},last:'',book:false};let any=false,prev=null,m;
  while(s){
   if(m=rx.dt.exec(s))dates(m[1]).forEach(k=>h.sp[k]=m[2]?{to:pad(m[2])}:{w:rs(m[3])});
   else if(m=rx.closes.exec(s))dates(m[2]).forEach(k=>h.sp[k]={to:pad(m[1])});
   else if(m=rx.shut.exec(s)){if(m[1]){const [o,hd]=days(m[1]);o.forEach(d=>h.win[d]=[]);if(hd)h.hol=[]}if(m[2]||m[3])dates(m[2]||m[3]).forEach(k=>h.sp[k]={w:[]})}
   else if(m=rx.days.exec(s)){const [o,hd]=days(m[1]);any=true;
    if(m[2]){prev=rs(m[2]);o.forEach(d=>h.win[d]=prev);if(hd)h.hol=prev}
    else{if(!prev)return null;o.forEach(d=>{const b=h.win[d]&&h.win[d].length?h.win[d]:prev;h.win[d]=b.slice(0,-1).concat([[b[b.length-1][0],pad(m[3])]])})}}
   else if(!any&&(m=rx.bare.exec(s))){any=true;prev=rs(m[1]);for(let d=0;d<7;d++)h.win[d]=prev}
   else if(m=rx.last.exec(s))h.last=pad(m[1]);
   else if(m=rx.book.exec(s))h.book=true;
   else if(m=/^(closed|open) on (?:public )?holidays/.exec(s))h.hol=m[1]==='closed'?[]:prev;
   else return null;
   s=s.slice(m[0].length).trim();if(s&&!/^[,;]/.test(s))return null;s=s.replace(/^[,;]\s*/,'');
  }
  return any?h:null}
 const C=new Map();return text=>{if(!C.has(text))C.set(text,text?read(text):null);return C.get(text)}})();
// Public holidays (month-day, months from 0), with the movable ones of 2027
const HOLS=['0-1','4-1','4-9','5-23','7-15','10-1','11-25','11-26'],HOLM=['2027-03-29','2027-05-06','2027-05-17'];
const isHol=d=>HOLS.includes(d.getMonth()+'-'+d.getDate())||HOLM.includes(key(d));
function hoursOn(h,d){  // [[from,to],...] on that day; empty = closed
 const sp=h.sp[d.getMonth()+'-'+d.getDate()],b=isHol(d)&&h.hol||h.win[d.getDay()]||[];
 if(!sp)return b;if(sp.w)return sp.w;return b.filter(r=>r[0]<sp.to).map(r=>[r[0],r[1]>sp.to||r[1]<r[0]?sp.to:r[1]])}
// The opening hours or event times inside the chosen dates: rows of [days, text], plus notes.
function whenRows(x){
 const [a,b]=win(),place=x.kind==='place',D=[],raw=[],full=[];let last='',book=false,hol=null;
 const dash=s=>s.replace(/(\d{1,2}:\d{2})\s*(?:to|bis|à|a|至)\s*(\d{1,2}:\d{2})/g,'$1–$2');
 for(let d=a,i=0;d<=b;d=addD(d,1),i++){const k=key(d),out=[];let shut=false;
  for(const s of x.s){if(k<s.from||k>s.to)continue;
   if(s.dow&&!s.dow.includes(d.getDay())||s.except&&s.except.includes(k)){shut=true;continue}
   const h=hoursFor(s.time);
   if(!place&&(!timeOk(s.time)||k===key(TODAY)&&endedToday(s.time)||!napOk(s.time)))continue;
   if(!h||!place&&/^\d/.test(s.time)){if(place){if(!raw.includes(s.time))raw.push(s.time)}else out.push(dash(L(s.time)));continue}
   const w=hoursOn(h,d);if(!w.length){shut=true;continue}
   if(isHol(d)&&!h.hol&&!h.sp[d.getMonth()+'-'+d.getDate()])hol=hol||d;
   if(h.last)last=h.last;if(h.book)book=true;if(place&&!/^(Daily )?\d{1,2}:\d{2} to \d{1,2}:\d{2}$/i.test(s.time)&&!full.includes(s.time))full.push(s.time);
   out.push(w.map(r=>r.join('–')).join(', '))}
  if(out.length)D.push([d,[...new Set(out)].join(', ')]);else if(shut&&place)D.push([d,''])}
 const n=D.length,fd=d=>fmt(d,{day:'numeric',month:'short'}),wd=i=>fmt(new Date(2026,10,1+i),{weekday:'short'}),rows=[];let more=0;  // 1 Nov 2026 is a Sunday
 const span=a=>a.forEach(g=>rows.push([g.n===1?dayTxt(g.a):fd(g.a)+' – '+fd(g.b),g.t]));
 const runs=l=>{const o=[];l.forEach(([d,t])=>{const p=o[o.length-1];if(p&&p.t===t&&key(addD(p.b,1))===key(d)){p.b=d;p.n++}else o.push({a:d,b:d,t,n:1})});return o};
 if(place&&D.some(r=>r[1])){
  if((b-a)/864e5<7.5)span(runs(D));
  else{  // long range: the normal week, then the days that differ from it
   const wk={};D.forEach(([d,t])=>{const c=wk[d.getDay()]=wk[d.getDay()]||{};c[t]=(c[t]||0)+1});
   const nm={};for(const g in wk)nm[g]=Object.keys(wk[g]).sort((p,q)=>wk[g][q]-wk[g][p])[0];
   const o=[];[1,2,3,4,5,6,0].forEach(g=>{if(nm[g]==null)return;const p=o[o.length-1];if(p&&p.t===nm[g]&&p.b===(g+6)%7)p.b=g;else o.push({a:g,b:g,t:nm[g]})});
   o.forEach(g=>rows.push([g.a===g.b?wd(g.a):wd(g.a)+' – '+wd(g.b),g.t]));
   const od=runs(D.filter(([d,t])=>nm[d.getDay()]!==t));span(od.slice(0,3))}
 }else if(!place){const o=runs(D);span(o.slice(0,3));more=o.slice(3).reduce((s,g)=>s+g.n,0)}
 raw.forEach(s=>rows.push(['',L(s)]));
 if(!rows.length&&x.occ)rows.push([place?'':dayTxt(x.occ.d),dash(L(x.occ.time))]);
 const notes=[];if(last)notes.push(pw('last')+last);if(book)notes.push(pw('book'));if(hol&&n<=8)notes.push(pw('hol')(fmt(hol,{day:'numeric',month:'short'})));if(more)notes.push(pw('moreD')(more));
 return{rows,notes,full}}
// Google Maps: by name and street address when the listing has one (opens the venue's own page there), else the exact spot
const gmUrl=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
const gmFor=x=>gmUrl(/\d/.test((x.address||'').replace(/\b(L|F|D|B)-?\d{4,5}\b|\b\d{4,5}\b/g,''))?[x.venue,x.address,x.town,{LU:'Luxembourg',FR:'France',DE:'Germany',BE:'Belgium'}[x.country]].filter((p,i,a)=>p&&a.indexOf(p)===i).join(', '):x.lat+','+x.lon);
// Maps button (29 Dec, visitor feedback: not everyone uses Google Maps): a tap offers three apps. Waze starts the drive to the
// exact spot; Apple Maps shows a pin there with the venue's name (this older link form also works before iOS 18.4).
let GO=null;  // id of the activity whose maps choice is open
const goLinks=x=>{const ll=x.lat+','+x.lon;return[['google',pw('gm'),gmFor(x)],['waze','Waze','https://waze.com/ul?ll='+encodeURIComponent(ll)+'&navigate=yes'],['apple',pw('am'),'https://maps.apple.com/?q='+encodeURIComponent(x.venue||L(x.t))+'&ll='+encodeURIComponent(ll)]]};
const goBtn=x=>'<button type="button" class="pgm'+(GO===x.id?' on':'')+'" aria-expanded="'+(GO===x.id)+'">'+PINI+'<span>'+(st.lang==='zh'?'地图':'Maps')+'</span></button>';
const goPanel=(x,open)=>GO!==x.id&&!open?'':'<div class="pcal pgo"><small>'+esc(pw('goT'))+'</small><div class="pcb">'+goLinks(x).map(([k,n,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener" data-go="'+k+'" aria-label="'+esc(n+' '+pw('nt'))+'">'+esc(n)+'</a>').join('')+'</div></div>';
/* Share (30 Dec, Bernardo: discreet, one button): a small symbol beside the category opens WhatsApp, Telegram and email.
   The link opens this activity on the map; dates are written out, because "tomorrow" would be wrong when read later. */
let SH=null;  // id of the activity whose share choice is open
const shUrl=x=>'https://luxembourgwithkids.lu/?id='+encodeURIComponent(x.id);  // no language: it opens in the reader's own
function shLinks(x){const T=L(x.t),u=shUrl(x),wh=x.kind==='event'&&x.occ?[fmt(x.occ.d,{weekday:'long',day:'numeric',month:'long'}),L(x.occ.time)].filter(Boolean).join(', '):'',
  at=[x.venue,x.town].filter((p,i,a)=>p&&p!==T&&p!==x.t&&a.indexOf(p)===i).join(', '),txt=[T,wh,at].filter(Boolean).join('\n'),e=encodeURIComponent;
 return[['whatsapp','WhatsApp','https://wa.me/?text='+e(txt+'\n'+u)],['telegram','Telegram','https://t.me/share/url?url='+e(u)+'&text='+e(txt)],['email',pw('shM'),'mailto:?subject='+e(T)+'&body='+e((txt+'\n\n'+u).replace(/\n/g,'\r\n'))]]}
const SHI=CSV('<path d="M12 15V3.5M8 7l4-3.8L16 7M7.5 11H6a1.5 1.5 0 0 0-1.5 1.5V19A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-6.5A1.5 1.5 0 0 0 18 11h-1.5"/>');
const shBtn=x=>'<button type="button" class="psh'+(SH===x.id?' on':'')+'" aria-expanded="'+(SH===x.id)+'" title="'+esc(pw('shA'))+'" aria-label="'+esc(pw('shA'))+'">'+SHI+'</button>';
const shPanel=x=>SH!==x.id?'':'<div class="pshm" role="group" aria-label="'+esc(pw('shT'))+'">'+shLinks(x).map(([k,n,u])=>'<a href="'+esc(u)+'"'+(k==='email'?'':' target="_blank" rel="noopener"')+' data-sh="'+k+'" aria-label="'+esc(k==='email'?n:n+' '+pw('nt'))+'">'+esc(n)+'</a>').join('')+'</div>';
const PINI=CSV('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),EURI=CSV('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5a4.5 4.5 0 1 0 0 7M7 11h6M7 13.5h6"/>');
// icon row at the foot of the pin card (27 Dec, Bernardo picked design A): one symbol and one short word per action
const CALI=CSV('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M12 12.7v5M9.5 15.2h5"/>'),GLOBI=CSV('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.7 4 5.7 4 9s-1.3 6.3-4 9c-2.7-2.7-4-5.7-4-9s1.3-6.3 4-9z"/>');
const lnk=(cls,u,ic,txt,full)=>'<a class="'+cls+'" href="'+esc(u)+'" target="_blank" rel="noopener" aria-label="'+esc((full||txt)+' '+pw('nt'))+'">'+ic+'<span>'+esc(txt)+'</span></a>';
const tripTxt=x=>{const m=st.mode==='car'?x.tt.car:x.tt.pt;return(st.mode==='car'?'':pw('abt'))+m+' '+t('min')};
/* Add to calendar (27 Dec, Bernardo; design C6 + C2): the pin card shows the next dates. Start and end
   time are two menus (28 Dec, Bernardo), filled in from the listing (a place: 2 hours from opening), so one tap on
   Google or iPhone still adds it, and any other time of the day can be chosen.
   Google gets a pre-filled link, iPhone/Outlook a .ics file. Times are Luxembourg time, sent as UTC. */
let CAL=null;  // {id, d: date key, a, b: start and end minute, own: true once the visitor chose a time} while the calendar panel is open
function calDays(x){const o=[];for(let i=0,d=TODAY;i<60&&o.length<(x.kind==='place'?7:6);i++,d=addD(d,1)){const r=nextOcc(x,d,d,false);
  if(r)o.push({d,w:calWin(r.time,d)});else if(x.kind==='place'&&o.length)o.push({d,shut:1})}
 return o}
function calWin(time,d){const h=hoursFor(time||'');if(h){const w=hoursOn(h,d),n=v=>typeof v==='number'?v:mm(String(v));return w.length?[n(w[0][0]),n(w[w.length-1][1])]:null}
 const w=wins(time||'');return w&&w[0]?[w[0][0],w[0][1]]:null}
function luxUTC(d,m){  // Luxembourg wall clock (CET, CEST from the last Sunday of March to the last Sunday of October) to a UTC Date
 const y=d.getFullYear(),ls=mo=>{const e=new Date(Date.UTC(y,mo+1,0));return e.getUTCDate()-e.getUTCDay()},
  u=Date.UTC(y,d.getMonth(),d.getDate(),0,m),s=Date.UTC(y,2,ls(2),1),e=Date.UTC(y,9,ls(9),1);return new Date(u-((u-60*60e3>=s&&u-120*60e3<e)?2:1)*3600e3)}
const calZ=dt=>dt.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),calD=d=>key(d).replace(/-/g,'');
function calEvt(x,day,a,b){
 const det=[L(x.price),x.a[0]>0||!ageOpen(x.a)?ageRange(x.a):'',x.url||'','luxembourgwithkids.lu'].filter(Boolean).join('\n');
 return{t:L(x.t),loc:[x.venue,x.address||x.town].filter(Boolean).join(', '),det,d:day.d,a,b}}
function calLinks(e){const s=calZ(luxUTC(e.d,e.a)),f=calZ(luxUTC(e.d,e.b));
 const g='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(e.t)+'&dates='+s+'/'+f+'&details='+encodeURIComponent(e.det)+'&location='+encodeURIComponent(e.loc);
 const q=v=>String(v).replace(/\\/g,'\\\\').replace(/[,;]/g,m=>'\\'+m).replace(/\n/g,'\\n');
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//luxembourgwithkids//EN','BEGIN:VEVENT','UID:'+s+'-'+Math.random().toString(36).slice(2)+'@luxembourgwithkids.lu','DTSTAMP:'+calZ(new Date()),
  'DTSTART:'+s,'DTEND:'+f,'SUMMARY:'+q(e.t),'LOCATION:'+q(e.loc),'DESCRIPTION:'+q(e.det),
  'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+q(e.t),'TRIGGER:-PT1H','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 return{g,ics:'data:text/calendar;charset=utf-8,'+encodeURIComponent(ics)}}
const hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const calHm=m=>hm(m%1440);
// every quarter of an hour from lo to hi, plus the current value when the listing has an odd time such as 10:20
const calOpts=(lo,hi,v)=>{const o=[];for(let m=Math.ceil(lo/15)*15;m<=hi;m+=15)o.push(m);if(!o.includes(v))o.push(v);return o.sort((p,q)=>p-q).map(m=>'<option value="'+m+'"'+(m===v?' selected':'')+'>'+calHm(m)+'</option>').join('')};
const calEnds=()=>calOpts(CAL.a+15,Math.max(1440,CAL.b),CAL.b);
function calDay(x){  // the chosen day, with a start and end time set in CAL
 const D=calDays(x),day=D.find(o=>!o.shut&&key(o.d)===CAL.d)||D.find(o=>!o.shut);if(!day)return null;CAL.d=key(day.d);
 const w=day.w;if(CAL.own&&(!w||CAL.a>=w[0]&&CAL.b<=w[1]))return{D,day};  // own times stay when they also fit the new day
 if(CAL.a==null||CAL.d!==CAL.for){CAL.a=w?w[0]:600;CAL.b=w&&w[1]>w[0]?x.kind==='event'&&w[1]-w[0]<=240?w[1]:Math.min(CAL.a+120,w[1]):CAL.a+120;CAL.own=false}
 CAL.for=CAL.d;return{D,day}}
function calPanel(x){if(!CAL||CAL.id!==x.id)return '';
 const c=calDay(x);if(!c)return '';
 const k=calLinks(calEvt(x,c.day,CAL.a,CAL.b)),sel=(n,l,o)=>'<label><small>'+esc(pw(l))+'</small><select data-ct="'+n+'">'+o+'</select></label>';
 return '<div class="pcal"><small>'+esc(pw('calDay'))+'</small><div class="pchs">'+c.D.map(o=>'<button type="button" class="pch'+(o===c.day?' on':'')+'" data-cd="'+key(o.d)+'"'+(o.shut?' disabled':'')+'>'+esc(fmt(o.d,{weekday:'short',day:'numeric'}))+'</button>').join('')+'</div>'+
  '<div class="pct">'+sel('a','calB',calOpts(0,1425,CAL.a))+sel('b','calE',calEnds())+'</div>'+
  '<div class="pcb"><a class="pcg" href="'+esc(k.g)+'" target="_blank" rel="noopener" data-cal="g">'+esc(pw('calG'))+'</a><a class="pci" href="'+k.ics+'" download="'+esc((L(x.t)||'activity').replace(/[^\w\- ]+/g,'').trim().slice(0,40)||'activity')+'.ics" data-cal="i">'+esc(pw('calI'))+'</a></div></div>'}
// a new start moves the end along (same length); only the end menu and the two links change, so the menu keeps its focus
document.addEventListener('change',e=>{const s=e.target.closest('.pcal [data-ct]');if(!s||!CAL)return;
 const x=(st.sv?SVL:LAST).find(i=>i.id===CAL.id),p=s.closest('.pcal'),v=+s.value;if(!x)return;
 if(s.dataset.ct==='a'){CAL.b=Math.max(v+15,Math.min(v+CAL.b-CAL.a,1440));CAL.a=v;p.querySelector('[data-ct="b"]').innerHTML=calEnds()}else CAL.b=v;
 CAL.own=true;CAL.for=CAL.d;const k=calLinks(calEvt(x,{d:pd(CAL.d)},CAL.a,CAL.b));p.querySelector('.pcg').href=k.g;p.querySelector('.pci').href=k.ics});
/* Booking (30 Dec, Bernardo picked "in the facts"): listings carry book = 'yes' | 'no' | 'some' only when the official page
   says so. Cards show "Booking Required" or "Just turn up"; 'some' and unknown show nothing, never a guess. */
const BKI={yes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4M9 15l2.2 2.2L15.5 13"/></svg>',no:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'};
const bkTag=x=>BKI[x.book]?'<span class="bk '+x.book+'">'+BKI[x.book]+esc(pw(x.book==='yes'?'bkY':'bkN'))+'</span>':'';
// the pin card has its own Booking row, so "Free, registration needed" shrinks to "Free" there (when that has a translation)
const priceTxt=x=>{const p=x.book==='yes'?x.price.replace(/, (?:booking|registration) (?:needed|required)$/,''):x.price;return p!==x.price&&(st.lang==='en'||L(p)!==p)?L(p):L(x.price)};
function popOne(x,n){
 const car=st.mode==='car',W=whenRows(x),row=(ic,l,v,c)=>'<div class="pr'+(c||'')+'">'+ic+'<div><small>'+esc(l)+'</small>'+v+'</div></div>',where=[x.venue,x.town].filter((p,i,a)=>p&&p!==L(x.t)&&p!==x.t&&a.indexOf(p)===i).join(', ');
 return '<div class="pp" style="--c:'+COL[x.cat]+'">'+gallery([x])+(n>1?'<button type="button" class="pbk">‹ '+esc(pw('here')(n))+'</button>':'')+
 '<div class="hcat hsh"><span>'+(GE[x.cat]||'')+' '+esc(cn(x.cat))+'</span>'+shBtn(x)+'</div>'+shPanel(x)+'<h4>'+esc(L(x.t))+'</h4>'+(where?'<div class="tn">'+esc(where)+'</div>':'')+
 (x.d?'<p class="pd">'+esc(L(x.d))+'</p>':'')+
 '<div class="prs">'+row(CI.clock,pw(x.kind==='place'?'hrs':'whn'),
   W.rows.map(([d,v])=>'<div class="pwh'+(v?'':' shut')+'">'+(d?'<span>'+esc(d)+'</span>':'')+'<b>'+esc(v||pw('shut'))+'</b></div>').join('')+(W.notes.length?'<em>'+esc(W.notes.join(' · '))+'</em>':'')+
   (W.full.length?'<details><summary>'+esc(pw('allH'))+'</summary>'+W.full.map(s=>esc(L(s))).join('<br>')+'</details>':''))+
  row(EURI,t('priceL'),'<b>'+esc(priceTxt(x))+'</b>',' one')+(BKI[x.book]?row(BKI[x.book],pw('bkL'),'<b class="bk '+x.book+'">'+esc(pw(x.book==='yes'?'bkR':'bkO'))+'</b>',' one'):'')+row(CI[car?'car':'bus'],pw(car?'byCar':'byPt'),'<b>'+esc(tripTxt(x))+'</b>',' one')+'</div>'+
 calPanel(x)+goPanel(x)+'<div class="pir">'+saveBtn(x.id,1)+(calDays(x).length?'<button type="button" class="pcal0'+(CAL&&CAL.id===x.id?' on':'')+'" aria-expanded="'+!!(CAL&&CAL.id===x.id)+'" title="'+esc(pw('calA'))+'" aria-label="'+esc(pw('calA'))+'">'+CALI+'<span>'+esc(pw('calS'))+'</span></button>':'')+
  goBtn(x)+(x.url?lnk('pwb',x.url,GLOBI,t('site'),t(x.kind==='place'?'site':'page')):'')+'</div>'+repLink(x,'prep',1)+'</div>'}
function popHtml(g){
 const one=g.length===1?g[0]:g.find(i=>i.id===popup._id);if(one)return popOne(one,g.length);
 const x=g[0];
 return '<div class="pp">'+gallery(g)+'<h4>'+esc(x.venue)+'</h4><div class="tn">'+esc(x.town)+' · '+CI[st.mode==='car'?'car':'bus']+' '+esc(tripTxt(x))+'</div>'+
 '<div class="pn">'+esc(pw('here')(g.length))+'</div>'+
 g.map(i=>{const r=whenRows(i).rows.find(r=>r[1])||['',''];return '<button class="it" type="button" data-id="'+esc(i.id)+'"><b>'+esc(L(i.t))+'</b><span class="iw">'+esc([r[0],r[1]].filter(Boolean).join(', '))+'</span><span class="iw">'+esc(L(i.price))+'</span><i aria-hidden="true">›</i></button>'}).join('')+
 goPanel(x)+'<div class="pbs">'+goBtn(x)+'</div></div>';
}
// keep the whole card in view: nudge the map when it would run past an edge (or under the desktop panel)
function popFit(){if(!popup.isOpen())return;const e=popup.getElement(),c=e&&e.querySelector('.maplibregl-popup-content');if(!c)return;
 const r=c.getBoundingClientRect(),m=map.getContainer().getBoundingClientRect(),p=10,g=map.project(popup.getLngLat()),px=m.left+g.x,py=m.top+g.y;let l=m.left+p,tp=m.top+p,b=m.bottom-p;
 const R={left:Math.min(r.left,px-24),right:Math.max(r.right,px+24),top:Math.min(r.top,py-54),bottom:Math.max(r.bottom,py)};  // the card and its pin together
 if(MOB.matches){const q=document.querySelector('.qk'),s=document.querySelector('.res');if(q)tp=Math.max(tp,q.getBoundingClientRect().bottom+4);if(s){const y=s.getBoundingClientRect().top;if(y>tp+200)b=Math.min(b,y-4)}}
 else{const s=$('res').getBoundingClientRect();const f=m.right-s.right;if(f>=315)l=Math.max(l,s.right+Math.max(5,Math.min(22,f-310)))}  // clear of the panel and its tab
 const dx=R.left<l?R.left-l:R.right>m.right-p?R.right-m.right+p:0,dy=R.top<tp?R.top-tp:R.bottom>b?Math.min(R.bottom-b,R.top-tp):0;
 if(Math.abs(dx)>1||Math.abs(dy)>1)map.panBy([dx,dy],{duration:matchMedia('(prefers-reduced-motion:reduce)').matches?0:250})}
function popShow(id){const m=markers[popup._key];if(!m)return;popup._id=id;popup.setHTML(popHtml(m._items));
 const c=popup.getElement().querySelector('.maplibregl-popup-content');const q=c&&c.querySelector('.pcal');if(c)c.scrollTop=q?c.scrollHeight:0;popFit()}
const mapLeft=()=>Math.max(0,$('res').getBoundingClientRect().right-map.getContainer().getBoundingClientRect().left);  // desktop: where the panel ends and the free map begins
function openPop(k,below,id){const m=markers[k];if(!m)return;popup._key=k;popup._id=id||null;GO=null;SH=null;
 const g=map.project(m.getLngLat()),w=map.getContainer().clientWidth;let an;
 if(MOB.matches)an=below||g.y<map.getContainer().clientHeight*.45?'top':undefined;  // phones: below the pin when it is in the top half (it fits above the list there), else above it
 else{const x0=mapLeft();  // desktop: beside the pin, on the right unless only the left has room
  if(w-x0>=420)an=!below&&g.x+350>w&&g.x-350>x0?'right':'left';else if(below)an='top'}
 popup.options.anchor=an;popup.setOffset(POFF);
 popup.setLngLat(m.getLngLat()).setHTML(popHtml(m._items)).addTo(map);pinOpen();if(!below)popFit()}
document.addEventListener('click',e=>{const pp=e.target.closest('.pp');if(pp){const own=popup.isOpen()&&popup.getElement().contains(pp);  // false in the small playground pop-up, which has no activity
  const x=own&&(st.sv?SVL:LAST).find(i=>i.id===(popup._id||(markers[popup._key]&&markers[popup._key]._items[0].id)));
  const sv=e.target.closest('.svc');if(sv){toggleSave(sv.dataset.sv);return}
  if(x&&e.target.closest('.pcal0')){GO=SH=null;CAL=CAL&&CAL.id===x.id?null:{id:x.id};popShow(popup._id);if(CAL)gc('calendar-open/'+x.id);return}
  if(x&&e.target.closest('.pgm')){CAL=SH=null;GO=GO===x.id?null:x.id;popShow(popup._id);const b=popup.getElement().querySelector('.pgm');if(b)b.focus({preventScroll:true});return}
  if(x&&e.target.closest('.psh')){CAL=GO=null;SH=SH===x.id?null:x.id;popShow(popup._id);const b=popup.getElement().querySelector('.psh');if(b)b.focus({preventScroll:true});if(SH)gc('share-open/'+x.id);return}
  const sh=e.target.closest('[data-sh]');if(sh){if(x)gc('share-'+sh.dataset.sh+'/'+x.id,'Share: '+L(x.t));return}
  const go=e.target.closest('[data-go]');if(go){gc('maps-'+go.dataset.go+'/'+(x?x.id:'playground'),'Maps: '+(x?L(x.t):'playground'));return}
  const c=e.target.closest('[data-cd]');if(c&&CAL){CAL.d=c.dataset.cd;popShow(popup._id);return}
  const l=e.target.closest('[data-cal]');if(l&&x)gc('calendar-'+l.dataset.cal+'/'+x.id,'Add to calendar: '+L(x.t))}});
document.addEventListener('click',e=>{if(e.target.closest('.pp .pbk')){popShow(null);return}
 {const d=e.target.closest('.pp .pd');if(d){d.classList.toggle('x');return}}  // short screens cut the description: a tap shows it all
 const b=e.target.closest('.pp .it');if(!b)return;st.sel=b.dataset.id;renderList();popShow(st.sel);
 if(!MOB.matches){const c=document.querySelector('.card[data-id="'+b.dataset.id+'"]');if(c)c.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});
// Cards without a photo (or whose photos all fail to load) show a drawing for their category instead (Bernardo, 18 Dec).
// Each scene is drawn on a 120x120 square, set 20 down on a 120x160 canvas: 'lo' fills the strip below it (ground, floor)
// and 'hi' optionally the strip above it, so the picture still fills the tall, narrow photo spot on phones.
const S=(bg,body,lo,hi)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160"><rect width="120" height="160" fill="'+bg+'"/>'+(hi||'')+'<g transform="translate(0 20)">'+body+'</g><rect y="139" width="120" height="21" fill="'+lo+'"/></svg>';
const tree=(x,y,s,c)=>'<rect x="'+(x-1.5*s)+'" y="'+(y)+'" width="'+3*s+'" height="'+9*s+'" rx="1" fill="#7a5a3a"/><circle cx="'+x+'" cy="'+(y-4*s)+'" r="'+8*s+'" fill="'+c+'"/><circle cx="'+(x-4*s)+'" cy="'+(y-1*s)+'" r="'+5*s+'" fill="'+c+'"/><circle cx="'+(x+4*s)+'" cy="'+(y-1*s)+'" r="'+5*s+'" fill="'+c+'"/>';
const ART={  // one per category group, plus a few types where the group picture would be wrong (a carnival is not Christmas)
 parents:S('#fde4ef',
  '<circle cx="92" cy="22" r="10" fill="#fff" opacity=".7"/><rect y="88" width="120" height="32" fill="#f7c3d8"/>'+
  '<circle cx="46" cy="40" r="9" fill="#b07a4f"/><circle cx="74" cy="40" r="9" fill="#b07a4f"/><circle cx="46" cy="40" r="4.5" fill="#e8b98f"/><circle cx="74" cy="40" r="4.5" fill="#e8b98f"/>'+
  '<ellipse cx="60" cy="80" rx="22" ry="20" fill="#b07a4f"/><circle cx="60" cy="52" r="18" fill="#c48a5c"/><ellipse cx="60" cy="58" rx="8" ry="6" fill="#e8b98f"/><circle cx="53" cy="48" r="2.2" fill="#3a2a20"/><circle cx="67" cy="48" r="2.2" fill="#3a2a20"/><ellipse cx="60" cy="55" rx="2.6" ry="2" fill="#3a2a20"/>'+
  '<ellipse cx="60" cy="82" rx="12" ry="11" fill="#e8b98f"/><path d="M48 66l12 5 12-5-3 7h-18z" fill="#e5508f"/>'+
  '<rect x="10" y="78" width="18" height="18" rx="3" fill="#ffd166"/><text x="19" y="92" font-size="13" font-weight="800" text-anchor="middle" fill="#a0522d" font-family="sans-serif">A</text>'+
  '<rect x="92" y="80" width="17" height="17" rx="3" fill="#7fc8f8"/><text x="100.5" y="93" font-size="12" font-weight="800" text-anchor="middle" fill="#1d5d8c" font-family="sans-serif">B</text>','#f7c3d8'),
 play:S('#fde8d2',
  '<rect y="92" width="120" height="28" fill="#f6c89a"/>'+
  '<rect x="18" y="30" width="5" height="64" fill="#f08a24"/><rect x="38" y="30" width="5" height="64" fill="#f08a24"/>'+[40,52,64,76].map(y=>'<rect x="20" y="'+y+'" width="21" height="3" rx="1.5" fill="#c56a12"/>').join('')+
  '<rect x="14" y="26" width="34" height="6" rx="2" fill="#e5508f"/><path d="M14 26l17-14 17 14z" fill="#7b61e0"/>'+
  '<path d="M43 32c20 0 26 14 34 32s14 26 30 28v6c-20 0-26-12-34-30s-12-30-30-30z" fill="#14a38b"/>'+
  '<rect x="64" y="84" width="54" height="14" rx="4" fill="#fff" opacity=".6"/>'+
  [[70,88,'#e5508f'],[80,86,'#ffd166'],[90,89,'#0a96d6'],[100,86,'#2f8a50'],[110,89,'#f08a24'],[75,95,'#7b61e0'],[95,95,'#d6453d'],[85,95,'#0a96d6'],[105,95,'#ffd166']].map(([x,y,c])=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+c+'"/>').join(''),'#f6c89a'),
 out:S('#dff1e3',
  '<circle cx="92" cy="26" r="11" fill="#ffd166"/><path d="M0 74c30-22 60-22 120-6v52H0z" fill="#9fd3a7"/><path d="M0 92c40-16 80-14 120 0v28H0z" fill="#5fb376"/>'+
  '<path d="M52 120c6-14 16-22 30-28" stroke="#e9dcb5" stroke-width="7" fill="none" stroke-linecap="round"/>'+tree(26,70,1.3,'#2f8a50')+tree(96,62,1,'#3d9b5e')+tree(70,60,.8,'#2f8a50'),'#5fb376'),
 farm:S('#e8f4dc',
  '<circle cx="98" cy="22" r="10" fill="#ffd166"/><path d="M0 70c40-14 80-14 120 0v50H0z" fill="#8cc97a"/>'+
  '<rect x="14" y="42" width="36" height="32" fill="#c8453b"/><path d="M10 44l22-18 22 18z" fill="#8e2c25"/><rect x="25" y="56" width="14" height="18" fill="#fff"/><path d="M25 56l14 18M39 56l-14 18" stroke="#c8453b" stroke-width="2"/>'+
  '<g fill="#fff"><circle cx="76" cy="88" r="8"/><circle cx="86" cy="84" r="9"/><circle cx="96" cy="88" r="8"/><circle cx="86" cy="93" r="8"/></g><ellipse cx="104" cy="84" rx="5" ry="6" fill="#3a2a20"/><rect x="78" y="96" width="3" height="9" fill="#3a2a20"/><rect x="92" y="96" width="3" height="9" fill="#3a2a20"/>'+
  '<path d="M0 104h66M0 96h66" stroke="#a5784f" stroke-width="2.5"/>'+[6,22,38,54].map(x=>'<rect x="'+x+'" y="90" width="3" height="18" fill="#a5784f"/>').join(''),'#8cc97a'),
 water:S('#e3f4fc',
  '<circle cx="24" cy="22" r="10" fill="#ffd166"/><rect x="0" y="50" width="120" height="70" fill="#f4f1ea"/><rect x="8" y="58" width="104" height="62" rx="4" fill="#49b6ea"/>'+
  [70,84,98,112].map((y,i)=>'<path d="M8 '+y+'q8-5 16 0t16 0 16 0 16 0 16 0 16 0 16 0" stroke="#bfe8fb" stroke-width="2.5" fill="none" opacity="'+(.9-i*.15)+'"/>').join('')+
  '<path d="M92 34v40M104 34v40" stroke="#9aa5ad" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M92 34q0-6 6-6M104 34q0-6 6-6" stroke="#9aa5ad" stroke-width="3" fill="none"/><path d="M92 48h12M92 60h12" stroke="#9aa5ad" stroke-width="2.5"/>'+
  '<circle cx="42" cy="88" r="12" fill="none" stroke="#fff" stroke-width="7"/><circle cx="42" cy="88" r="12" fill="none" stroke="#d6453d" stroke-width="7" stroke-dasharray="9.4 9.4"/>','#f4f1ea'),
 sport:S('#d9f2ec',
  '<rect y="66" width="120" height="54" fill="#5cbf8f"/><path d="M0 66h120" stroke="#fff" stroke-width="2"/><ellipse cx="60" cy="96" rx="26" ry="9" fill="none" stroke="#fff" stroke-width="2"/>'+
  '<path d="M22 66V30h76v36" fill="none" stroke="#fff" stroke-width="4"/><g stroke="#b9e3d8" stroke-width="1">'+[30,40,50,60,70,80,90].map(x=>'<path d="M'+x+' 30v36"/>').join('')+[38,46,54,62].map(y=>'<path d="M22 '+y+'h76"/>').join('')+'</g>'+
  '<circle cx="60" cy="90" r="13" fill="#fff" stroke="#2b3a42" stroke-width="1.5"/><path d="M60 84l5.5 4-2 6.5h-7l-2-6.5z" fill="#2b3a42"/><path d="M60 84v-6M65.5 88l6-2M63.5 94.5l3.5 5M56.5 94.5l-3.5 5M54.5 88l-6-2" stroke="#2b3a42" stroke-width="1.3"/>','#5cbf8f'),
 culture:S('#2e2350',
  '<path d="M60 0L28 120h64z" fill="#fff6c9" opacity=".16"/><rect y="100" width="120" height="20" fill="#8a6a3a"/><rect y="98" width="120" height="4" fill="#a8844a"/>'+
  '<path d="M0 0h44c-4 30-2 70 4 100H0z" fill="#7b61e0"/><path d="M120 0H76c4 30 2 70-4 100h48z" fill="#7b61e0"/>'+
  '<path d="M10 0v100M22 0v100M34 0c-2 30 0 70 6 100" stroke="#5e46c2" stroke-width="3" fill="none"/><path d="M110 0v100M98 0v100M86 0c2 30 0 70-6 100" stroke="#5e46c2" stroke-width="3" fill="none"/>'+
  '<path d="M0 0h120v12c-20 6-40 6-60 0S20 18 0 12z" fill="#d6453d"/>'+
  '<g fill="#ffd166"><path d="M60 52l3 6 6.5 1-4.7 4.5 1.1 6.5-5.9-3.1-5.9 3.1 1.1-6.5-4.7-4.5 6.5-1z"/><circle cx="48" cy="40" r="1.5"/><circle cx="74" cy="44" r="1.5"/><circle cx="66" cy="34" r="1"/></g>','#8a6a3a','<rect width="120" height="22" fill="#d6453d"/>'),
 create:S('#fae3fc',
  '<rect y="92" width="120" height="28" fill="#e9bdf0"/><path d="M58 24c-26 0-44 16-44 35s16 33 38 33c9 0 9-6 7-11s1-10 9-10h14c12 0 20-7 20-17 0-18-20-30-44-30z" fill="#e2b98a"/>'+
  [[34,50,'#d6453d'],[50,38,'#ffd166'],[70,38,'#2f8a50'],[86,50,'#0a96d6'],[32,68,'#7b61e0']].map(([x,y,c])=>'<circle cx="'+x+'" cy="'+y+'" r="6.5" fill="'+c+'"/>').join('')+
  '<g transform="rotate(32 92 84)"><rect x="89" y="58" width="6" height="42" rx="3" fill="#8a5a2b"/><rect x="88" y="50" width="8" height="10" fill="#c9d1d8"/><path d="M88 50q-1-10 4-16 5 6 4 16z" fill="#c026d3"/></g>','#e9bdf0'),
 museum:S('#ece8fb',
  '<rect y="100" width="120" height="20" fill="#d4cdf1"/><path d="M18 42L60 18l42 24z" fill="#7b61e0"/><rect x="16" y="42" width="88" height="7" fill="#9b86ec"/>'+
  [26,42,58,74,90].map(x=>'<rect x="'+x+'" y="49" width="6" height="40" fill="#fff"/>').join('')+'<rect x="16" y="89" width="88" height="6" fill="#9b86ec"/><rect x="10" y="95" width="100" height="6" fill="#7b61e0"/><circle cx="60" cy="32" r="4" fill="#ffd166"/>','#d4cdf1'),
 books:S('#ece8fb',
  '<rect y="96" width="120" height="24" fill="#c9b48a"/><rect y="94" width="120" height="4" fill="#a8844a"/>'+
  '<rect x="14" y="44" width="14" height="50" rx="2" fill="#7b61e0"/><rect x="29" y="36" width="12" height="58" rx="2" fill="#e5508f"/><rect x="42" y="50" width="16" height="44" rx="2" fill="#0a96d6"/><g transform="rotate(14 66 94)"><rect x="60" y="44" width="13" height="50" rx="2" fill="#ffd166"/></g>'+
  '<path d="M18 54h6M33 46h4M46 60h8" stroke="#fff" stroke-width="2" opacity=".7"/>'+
  '<path d="M82 92q12-6 24 0V62q-12-6-24 0z" fill="#fff"/><path d="M82 92q-12-6-24 0" fill="none"/><path d="M82 62v30" stroke="#d4cdf1" stroke-width="1.5"/><path d="M86 70q8-3 16 0M86 76q8-3 16 0M86 82q8-3 16 0" stroke="#c4bce8" stroke-width="1.5" fill="none"/>','#c9b48a'),
 season:S('#1f3550',
  [[14,18],[40,10],[100,14],[84,30],[24,44],[108,52],[8,70]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="1.6" fill="#fff" opacity=".85"/>').join('')+
  '<path d="M0 98c30-8 90-8 120 0v22H0z" fill="#f2f6fb"/><rect x="56" y="88" width="8" height="12" fill="#7a5a3a"/>'+
  '<path d="M60 24L82 58H38z M60 40L88 76H32z M60 56L94 92H26z" fill="#2f8a50"/><path d="M60 16l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.8-4.9 2.8 1.1-5.3-4-3.7 5.4-.6z" fill="#ffd166"/>'+
  [[52,50,'#d6453d'],[68,62,'#ffd166'],[48,72,'#7fc8f8'],[72,82,'#d6453d'],[58,84,'#ffd166'],[64,46,'#7fc8f8']].map(([x,y,c])=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="'+c+'"/>').join('')+
  '<rect x="82" y="88" width="16" height="12" fill="#d6453d"/><path d="M90 88v12M82 93h16" stroke="#ffd166" stroke-width="2"/>','#f2f6fb'),
 carnival:S('#fff0f6',
  [[22,'#e5508f',30],[46,'#ffd166',22],[78,'#0a96d6',28],[100,'#7b61e0',20]].map(([x,c,y])=>'<path d="M'+x+' '+(y+26)+'q-4 20 4 40" stroke="#9aa5ad" stroke-width="1" fill="none"/><ellipse cx="'+x+'" cy="'+y+'" rx="11" ry="13" fill="'+c+'"/><path d="M'+(x-2)+' '+(y+13)+'h4l-2 3z" fill="'+c+'"/><ellipse cx="'+(x-4)+'" cy="'+(y-5)+'" rx="2.5" ry="4" fill="#fff" opacity=".5"/>').join('')+
  [[12,70,'#0a96d6',20],[34,84,'#d6453d',-30],[58,74,'#2f8a50',45],[88,86,'#f08a24',10],[108,70,'#e5508f',-20],[70,100,'#7b61e0',30],[20,104,'#ffd166',60],[100,104,'#14a38b',-50],[46,108,'#e5508f',15]].map(([x,y,c,r])=>'<rect x="'+x+'" y="'+y+'" width="7" height="3.5" rx="1" fill="'+c+'" transform="rotate('+r+' '+x+' '+y+')"/>').join('')+
  '<path d="M52 118l8-30 8 30z" fill="#f08a24"/><path d="M55 106h10M57 98h6" stroke="#fff" stroke-width="2.5"/><circle cx="60" cy="87" r="3" fill="#ffd166"/>','#fff0f6'),
 markets:S('#fbe3e1',
  '<rect y="96" width="120" height="24" fill="#e8cfc0"/>'+
  [[4,'#d6453d'],[62,'#2f8a50']].map(([x,c])=>'<rect x="'+(x+4)+'" y="52" width="46" height="44" fill="#c49a6c"/><rect x="'+(x+8)+'" y="74" width="38" height="22" fill="#a77d52"/><path d="M'+x+' 52l6-18h42l6 18z" fill="#fff"/>'+[0,1,2,3,4,5].map(i=>i%2?'':'<path d="M'+(x+9*i)+' 52l'+(6-i*0+i*0)+' -18h9l'+(1)+' 18z" fill="'+c+'" transform="translate('+(1.5*i)+' 0)"/>').join('')+'<path d="M'+x+' 52q4.5 6 9 0t9 0 9 0 9 0 9 0 9 0" fill="#fff" stroke="'+c+'" stroke-width="1.5"/>').join('')+
  '<circle cx="18" cy="70" r="4" fill="#ffd166"/><circle cx="28" cy="70" r="4" fill="#d6453d"/><circle cx="38" cy="70" r="4" fill="#ffd166"/><path d="M74 66h24" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/>'+
  '<path d="M0 12q30 14 60 0t60 0" stroke="#5c6b7a" stroke-width="1" fill="none"/>'+[10,24,38,52,66,80,94,108].map((x,i)=>'<circle cx="'+x+'" cy="'+(14+Math.sin(i)*3)+'" r="2.5" fill="'+['#ffd166','#e5508f','#7fc8f8','#ffd166'][i%4]+'"/>').join(''),'#e8cfc0'),
 shopping:S('#e6ebf0',
  '<rect y="98" width="120" height="22" fill="#cfd7df"/><rect x="0" y="0" width="120" height="16" fill="#5c6b7a"/>'+[0,20,40,60,80,100].map((x,i)=>'<path d="M'+x+' 16h20l-2 10q-8 6-16 0z" fill="'+(i%2?'#fff':'#5c6b7a')+'"/>').join('')+
  '<rect x="16" y="56" width="34" height="42" rx="3" fill="#e5508f"/><path d="M25 56v-8a8 8 0 0 1 16 0v8" stroke="#a8326a" stroke-width="3" fill="none"/>'+
  '<rect x="44" y="48" width="36" height="50" rx="3" fill="#ffd166"/><path d="M53 48v-9a9 9 0 0 1 18 0v9" stroke="#c99a1c" stroke-width="3" fill="none"/><circle cx="62" cy="72" r="6" fill="#fff" opacity=".7"/>'+
  '<rect x="76" y="62" width="30" height="36" rx="3" fill="#0a96d6"/><path d="M84 62v-6a7 7 0 0 1 14 0v6" stroke="#06628d" stroke-width="3" fill="none"/>','#cfd7df','<rect width="120" height="22" fill="#5c6b7a"/>')
};
const ARTSUB={farm:'farm',museum:'museum',books:'books',carnival:'carnival',markets:'markets'};
const artKey=x=>ARTSUB[x.sc]||(ART[x.cat]?x.cat:'out');
{const s=document.createElement('style');s.textContent=Object.keys(ART).map(k=>'.fba.a-'+k+'{background-image:url("data:image/svg+xml,'+encodeURIComponent(ART[k])+'")}').join('');document.head.appendChild(s)}
// "Report a problem": opens a WhatsApp chat with the activity already named, so parents can flag wrong hours, prices or
// closures. Hidden until REPORT_WA holds the number (international format, digits only, e.g. '352621000000').
const REPORT_WA='';
const FLAG='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>';
function repHref(x){
 const u=location.origin+location.pathname.replace(/[^/]*$/,'')+'?id='+encodeURIComponent(x.id);
 return 'https://wa.me/'+REPORT_WA+'?text='+encodeURIComponent(t('repM')+'\n'+L(x.t)+' ('+x.venue+', '+x.town+')\n'+u+'\n\n'+t('repW')+' ')}
const repLink=(x,cls,txt)=>REPORT_WA?'<a class="'+cls+'" href="'+esc(repHref(x))+'" target="_blank" rel="noopener" title="'+esc(t('rep'))+'"'+(txt?'':' aria-label="'+esc(t('rep'))+'"')+'>'+FLAG+(txt?' '+esc(t('rep')):'')+'</a>':'';
/* Saved activities (27 Dec, Bernardo): a green Save button on each card and a "Saved activities" view in the list
   pane. Saved ids stay in this browser (localStorage 'lwkSaved', newest first): no account, no database. */
let SAVED=[],SVL=[];try{SAVED=JSON.parse(localStorage.getItem('lwkSaved')||'[]').filter(i=>typeof i==='string')}catch(e){}
// cards: a green bookmark ribbon at the top right (outline = not saved, filled = saved); pin card: the same icon with its label
const BMK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11v17l-5.5-4.2-5.5 4.2z"/></svg>';
function saveBtn(id,big){const on=SAVED.includes(id),lb=t(on?'svSaved':'svSave');
 return '<button type="button" class="'+(big?'svc psv':'svk')+(on?' on':'')+'" data-sv="'+esc(id)+'" aria-pressed="'+on+'" title="'+esc(lb)+'"'+(big?'':' aria-label="'+esc(lb)+'"')+'>'+BMK+(big?'<span>'+esc(lb)+'</span>':'')+'</button>'}
// 27 Dec (Bernardo, spot 2): the way in is a small bookmark chip at the end of the quick chips (only once something is
// saved); in the Saved view the chips hide and a "← All activities" button in the list header leads back.
const svChip=()=>SAVED.length?'<button type="button" class="fxc fxsv" id="svBtn" title="'+esc(t('svList'))+'" aria-label="'+esc(t('svList')+': '+SAVED.length)+'">'+BMK+'<small>'+SAVED.length+'</small></button>':'';
function svSync(){const b=$('svBack');if(!b)return;b.hidden=!st.sv;b.textContent='← '+t('svBack');$('res').classList.toggle('svmode',!!st.sv)}
function toggleSave(id){const i=SAVED.indexOf(id);if(i<0){SAVED.unshift(id);gc('save/'+id,'Save: '+id)}else SAVED.splice(i,1);
 try{localStorage.setItem('lwkSaved',JSON.stringify(SAVED))}catch(e){}
 if(st.sv){renderList();drawMap(LAST);if(popup&&popup.isOpen()&&popup._key&&markers[popup._key])popShow(popup._id);return}
 document.querySelectorAll('#cards .svk[data-sv="'+CSS.escape(id)+'"]').forEach(b=>b.outerHTML=saveBtn(id));renderFx(LAST);if(popup&&popup.isOpen())popShow(popup._id)}
// Saved items whatever the filters say (dates, trip, age, categories): next date within a year, ended events last.
function savedList(){const o=st.off;st.off=[];const A=compute();st.off=o;const by={};for(const x of A)by[x.id]=x;
 const l=SAVED.map(id=>by[id]).filter(Boolean).map(x=>{if(!x.occ){const it=ITEMS.find(i=>i.id===x.id);x.occ=it&&nextOcc(it,TODAY,addD(TODAY,366),false)}x.ended=!x.occ;x.ok=true;return x});
 return l.filter(x=>!x.ended).sort((p,q)=>p.occ.d-q.occ.d||p.mins-q.mins).concat(l.filter(x=>x.ended))}
function renderSaved(){SVL=savedList();svSync();
 $('count').textContent=t('svList')+' ('+SVL.length+')';$('hidden').innerHTML='';
 $('cards').innerHTML=(SVL.length?SVL.map(card).join(''):'<div class="empty">'+esc(t('svEmpty'))+'</div>')+'<p class="svnote">'+esc(t('svNote'))+'</p>';phWatch()}
function card(x){
 const B=bracket(x.price),car=st.mode==='car';
 return '<article class="card hc'+(x.id===st.sel?' sel':'')+(x.ok?'':' dim')+(x.ended?' ended':'')+'" data-id="'+x.id+'" tabindex="0" style="--c:'+COL[x.cat]+'">'+
 '<div class="hph"><div class="fba a-'+artKey(x)+'" aria-hidden="true"></div>'+slider(phs(x),'slc',L(x.t))+'</div>'+saveBtn(x.id)+
 repLink(x,'hrep')+'<div class="hb"><div class="hcat">'+(GE[x.cat]||'')+' '+esc(cn(x.cat))+'</div><h3>'+esc(L(x.t))+'</h3>'+
 '<div class="hl" title="'+esc(x.venue+', '+x.town)+'">'+(x.kind==='place'?'':esc(x.venue)+', ')+esc(x.town)+'</div>'+  // places: town only, the title already names the venue (30 Dec); the pin card shows both
 '<div class="hl hwh" title="'+esc(whenTxt(x))+'">'+CI.clock+'<span>'+esc(x.ended?t('svEnded'):whenTxt(x))+'</span></div>'+
 // one fact line: trip time · inside/out · ages
 '<div class="hf"><span class="'+(x.near?'':'over')+'" title="'+t(car?'car':'bus')+'">'+CI[car?'car':'bus']+(car?x.tt.car:x.tt.pt)+' '+t('min')+'</span>'+
 '<span>'+t(x.io)+'</span><span>'+ageRange(x.a)+'</span></div>'+
 // bottom row: price always at the left, link at the right; the booking note follows the price, and goes above it when there is no room
 '<div class="hbt"><div class="hpr"><b class="b'+B+'" title="'+esc(t('priceL')+': '+L(x.price))+'">'+BR[st.lang][B]+'</b>'+bkTag(x)+'</div>'+
 (x.url?'<a class="hgo" href="'+esc(x.url)+'" target="_blank" rel="noopener">'+t(x.kind==='place'?'site':'page')+' <span aria-hidden="true">↗</span></a>':'')+'</div></div>'+
 timeLeft(x)+'</article>';
}
// Start of the next occurrence in minutes after midnight, for the Time sort: the first session that is still on
// in the chosen hours; something already running (or a place already open) counts from now. Places with no
// readable hours go last on their day.
function startMin(x){
 const o=x.occ;if(!o)return 1440;
 const today=key(o.d)===key(TODAY),n=today?nowMin():-1,lo=autoNow()&&today?0:st.tr[0]*60;
 if(/always open|24\s*h|toujours ouvert|immer ge|ëmmer op/i.test(o.time||''))return Math.max(lo,n);  // open all the time: from the start of the chosen hours, or now
 const w=wins(o.time||'');if(!w)return x.kind==='place'?1439:1438;
 const live=w.filter(([s,e])=>(n<0||e>n)&&(x.kind==='place'||s>=lo||autoNow()&&today)).sort((a,b)=>a[0]-b[0]);
 if(!live.length)return 1439;  // e.g. a place whose hours today are already over
 return Math.max(live[0][0],x.kind==='place'?lo:0,n)}
const byTrip=(p,q)=>p.mins-q.mins;
/* Order of "Always there" (30 Dec, Bernardo): the best fit for this family comes first, not simply the nearest. Every factor is counted in
   minutes of driving and the lowest total wins; ties go to the nearer one. Days still come first, so today's options are above tomorrow's.
   The short-time section has its own order (see sections). */
// Hidden gems: niche, fun places most parents don't know. Picked by hand, never paid for; to add or drop one, edit this list of ids.
const GEMS=new Set(`pl-tram vg-pfaffenthal-lift pk-kirchberg pk-kaltreis smp-bauerenhaff smp-maisonnature in-laborartorium vl-bei-de-minettsdaepp vl-schlammwiss-nature-reserve pl-iletait smp-giolabs vl-lankelz-miniature-trains vg-minieresbunn vg-train1900 vl-miniaturetrain-millebunn ok-noerdange-train smp-barefoot pl-sennes vl-motorikpark vg-kaweechelcherspad vg-maerchewee vg-mam-robi vg-joffer-margot vl-ball-run-mullerthal pk-martbusch pk-bech pk-ehnen vg-ansembourg-gardens vg-solar-boat vg-vianden-chairlift vl-copper-mine-museum-stolzembourg pl-ardoise pl-papillons smp-vitarium smp-alpaka vl-haff-om-bechel vl-iesel-an-ponyhaff-op-der-weschheck vl-tourist-center-robbesscheier vl-kalborn-mill vl-aquarium-wasserbillig vg-plomm vg-aquatower vg-tudor-museum smp-kulturhuef ok-pompjees-wiltz ok-matchbox vg-clervaux-models ok-greifvogelpark ok-dinopark ok-toboggan-saarburg`.split(/\s+/));
const TODDLER=/toddler|\bbab(y|ies)\b(?! carrier)|under[- ]3|under 4|0 to 3|little ones|youngest/i,NOTTOD=/older toddlers|toddlers to storm/gi;  // the listing says it has something for under 3s
const ALWAYSOPEN=/^always open|day and night|^open all year$|^daily$|^public outdoor space|^freely accessible/i;
const MUSTBOOK=/appointment|on request|only with a booking|by booking/i;
// Types that feel alike to a parent, so that never three of them follow each other
const ALIKE={};Object.entries({museum:'museum|art centre|cultural centre|digital art|casemates|science gallery|industrial heritage|interactive|castle',playground:'playground|park and playground|outdoors',
 pool:'pool|swimming pool',wheels:'skatepark|skate|bike',play:'indoor play|indoor playground|trampoline park|play café|role-play city'}).forEach(([k,v])=>v.split('|').forEach(s=>ALIKE[s]=k));
const alike=x=>ALIKE[x.sub]||x.sub||x.sc;
// 0 when open on arrival with an hour left, more when it opens later, closes soon, needs a booking or gives no hours
function openCost(x){
 const tm=x.occ.time||'';
 if(MUSTBOOK.test(tm))return 20;
 if(ALWAYSOPEN.test(tm))return 0;
 const h=x.kind==='place'?ohOf(x.occ):null,w=h?h.win[x.occ.d.getDay()]:wins(tm);
 if(!w)return 10;
 const n=key(x.occ.d)===key(TODAY)?nowMin():-1;
 if(n<0&&st.trAuto)return 0;  // another day, no start time chosen: any opening will do
 const arr=Math.max(n<0?0:n+x.mins,st.trAuto?0:st.tr[0]*60);
 if(w.some(([s,e])=>s<=arr&&e-arr>=60))return 0;
 const next=Math.min(...w.filter(([s,e])=>s>arr&&e-s>=45).map(([s])=>s));
 return next===Infinity?20:next-arr<=60?5:15}
function fitCost(x){
 let n=Math.max(0,Math.ceil(x.mins/10)-1)*10+openCost(x);  // trip time in steps: 4 and 9 minutes count the same
 if(!ageOpen(x.a)||st.age<36&&TODDLER.test((x.d+' '+x.t).replace(NOTTOD,'')))n-=15;else if(x.a[0]>0)n-=5;  // made for this age; only a minimum age says less
 if(st.io==='auto'&&WXLIVE){  // only with a real forecast
  const w=WX[Math.round((x.occ.d-TODAY)/864e5)];
  if(rainy(x.occ.d)){if(x.io==='out')n+=30}
  else if(w&&(w[2]==='sun'||w[2]==='part')&&w[0]>=12&&x.io==='in')n+=10}
 return GEMS.has(x.id)?n-10:n}
// Gems that score the same swap places every week, so parents who come back see something new
const gemTurn=id=>{let h=Math.imul(Math.floor((Math.round(TODAY/864e5)+3)/7),2654435761)>>>0;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h};
function byFit(list){
 const L=list.map(x=>({x,d:x.occ.d.getTime(),g:GEMS.has(x.id),n:fitCost(x)}))
  .sort((p,q)=>p.d-q.d||p.n-q.n||p.x.mins-q.x.mins);
 for(let i=0,j;i<L.length;i=j){for(j=i+1;j<L.length&&L[j].d===L[i].d&&L[j].n===L[i].n;)j++;  // gems with the same total trade places among themselves
  const at=[];for(let a=i;a<j;a++)if(L[a].g)at.push(a);
  const turn=at.map(a=>L[a]).sort((p,q)=>gemTurn(p.x.id)-gemTurn(q.x.id));at.forEach((a,m)=>L[a]=turn[m])}
 const out=[];
 while(L.length){  // variety: never three alike in a row, at most two gems in the first five
  const k=out.length,rep=r=>k>1&&alike(out[k-1].x)===alike(r.x)&&alike(out[k-2].x)===alike(r.x),many=r=>k<5&&r.g&&out.filter(o=>o.g).length>1,day=r=>r.d===L[0].d;
  let i=L.findIndex(r=>day(r)&&!rep(r)&&!many(r));if(i<0)i=L.findIndex(r=>day(r)&&!many(r));
  out.push(L.splice(Math.max(i,0),1)[0])}
 return out.map(o=>o.x)}
/* Two sections (27 Dec, Bernardo picked design A): activities that are only on for a short time come first, soonest to end
   at the top; places and regular groups follow, best fit first (byFit). Short time = an event, unless it is a regular group
   (3 or more dates over at least 3 weeks, or a parents'/swimming course running that long) or it runs for over 4 months. */
const TL={
 en:{h:'Only for a short time',p:'Always there',end:'Ending soonest first',pl:'Places and regular groups',all:n=>'Show all '+n,few:'Show fewer',today:'Today only',last:'Last day',left:n=>n===1?'1 day left':n+' days left',until:d=>'Until '+d,only:d=>'Only '+d,dates:n=>n+' dates left'},
 fr:{h:'Pour peu de temps',p:'Toujours possible',end:'Bientôt terminé d’abord',pl:'Lieux et groupes réguliers',all:n=>'Tout afficher ('+n+')',few:'Afficher moins',today:'Aujourd’hui seulement',last:'Dernier jour',left:n=>n===1?'Encore 1 jour':'Encore '+n+' jours',until:d=>'Jusqu’au '+d,only:d=>'Le '+d+' seulement',dates:n=>'Encore '+n+' dates'},
 de:{h:'Nur für kurze Zeit',p:'Immer da',end:'Was bald endet, zuerst',pl:'Orte und regelmäßige Gruppen',all:n=>'Alle '+n+' zeigen',few:'Weniger zeigen',today:'Nur heute',last:'Letzter Tag',left:n=>n===1?'Noch 1 Tag':'Noch '+n+' Tage',until:d=>'Bis '+d,only:d=>'Nur am '+d,dates:n=>'Noch '+n+' Termine'},
 lb:{h:'Nëmme fir kuerz Zäit',p:'Ëmmer do',end:'Wat geschwënn ophält, als éischt',pl:'Plazen a reegelméisseg Gruppen',all:n=>'All '+n+' weisen',few:'Manner weisen',today:'Nëmmen haut',last:'Leschten Dag',left:n=>n===1?'Nach 1 Dag':'Nach '+n+' Deeg',until:d=>'Bis '+d,only:d=>'Nëmmen '+d,dates:n=>'Nach '+n+' Datumer'},
 pt:{h:'Só por pouco tempo',p:'Sempre disponível',end:'O que acaba mais cedo primeiro',pl:'Locais e grupos regulares',all:n=>'Mostrar todas ('+n+')',few:'Mostrar menos',today:'Só hoje',last:'Último dia',left:n=>n===1?'Falta 1 dia':'Faltam '+n+' dias',until:d=>'Até '+d,only:d=>'Só a '+d,dates:n=>'Mais '+n+' datas'},
 es:{h:'Solo por poco tiempo',p:'Siempre disponible',end:'Primero lo que acaba antes',pl:'Lugares y grupos regulares',all:n=>'Ver las '+n,few:'Ver menos',today:'Solo hoy',last:'Último día',left:n=>n===1?'Queda 1 día':'Quedan '+n+' días',until:d=>'Hasta el '+d,only:d=>'Solo el '+d,dates:n=>n===1?'Queda 1 fecha':'Quedan '+n+' fechas'},
 it:{h:'Solo per poco tempo',p:'Sempre disponibile',end:'Prima ciò che finisce presto',pl:'Luoghi e gruppi regolari',all:n=>'Mostra tutte ('+n+')',few:'Mostra meno',today:'Solo oggi',last:'Ultimo giorno',left:n=>n===1?'Ancora 1 giorno':'Ancora '+n+' giorni',until:d=>'Fino al '+d,only:d=>'Solo il '+d,dates:n=>n===1?'Ancora 1 data':'Ancora '+n+' date'},
 ru:{h:'Успейте сходить',p:'Доступно всегда',end:'Сначала то, что скоро закончится',pl:'Места и постоянные группы',all:n=>'Показать все ('+n+')',few:'Показать меньше',today:'Только сегодня',last:'Последний день',left:n=>ruN(n,'Остался ','Осталось ','Осталось ')+n+' '+ruN(n,'день','дня','дней'),until:d=>'До '+d,only:d=>'Только '+d,dates:n=>'Ещё '+n+' '+ruN(n,'дата','даты','дат')},
 zh:{h:'限时活动',p:'随时可去',end:'即将结束的优先',pl:'场所与定期小组',all:n=>'显示全部 '+n+' 项',few:'收起',today:'仅限今天',last:'最后一天',left:n=>'还剩 '+n+' 天',until:d=>'至'+d,only:d=>'仅'+d,dates:n=>'还有 '+n+' 场'}};
const tl=()=>TL[st.lang]||TL.en;
const dayGap=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const lastDay=x=>x.s.reduce((m,s)=>s.to>m?s.to:m,'');
function shortTime(x){
 if(x.kind!=='event'||!x.s.length)return false;
 const span=dayGap(x.s.reduce((m,s)=>s.from<m?s.from:m,'9'),lastDay(x));
 return!(span>120||span>=21&&(x.s.length>=3||(x.cat==='parents'||x.cat==='water')&&x.s.some(s=>dayGap(s.from,s.to)>=21)))}
// Label on the photo: how long there is left, counted from today whatever dates are chosen in the filters
function timeLeft(x){
 if(!shortTime(x))return'';
 const T0=key(TODAY),W=tl(),S=x.s.filter(s=>s.to>=T0).sort((a,b)=>a.from<b.from?-1:1);if(!S.length)return'';
 const end=lastDay(x),n=dayGap(T0,end),d=fmt(pd(end),{day:'numeric',month:'short'}),hot=n<=6;
 const apart=S.some((s,i)=>i&&dayGap(S[i-1].to,s.from)>7);  // separate dates, not one run
 const txt=n===0?(x.s.length===1&&x.s[0].from===end?W.today:W.last):apart&&S.every(s=>s.from===s.to)?W.dates(S.length)
  :S.length===1&&S[0].from===end?W.only(d):hot&&S[0].from<=T0?W.left(n):W.until(d);
 return'<span class="tleft'+(hot?' hot':'')+'">'+esc(txt)+'</span>'}
const TOPN=3;let topAll=false;  // the short-time box shows 3 until "Show all" is tapped
function sections(ok,extra){
 const W=tl(),top=ok.filter(shortTime),rest=byFit(ok.filter(x=>!shortTime(x))).concat(extra);
 if(!top.length)return rest.map(x=>card(x)).join('');
 top.sort((p,q)=>{const a=lastDay(p),b=lastDay(q);return a<b?-1:a>b?1:byTrip(p,q)});
 const fold=top.length>TOPN+1,open=topAll||!fold||top.slice(TOPN).some(x=>x.id===st.sel);  // a pin tapped on the map must find its card
 const head=(c,e,h,sub,n)=>'<div class="sech '+c+'"><i aria-hidden="true">'+e+'</i><div><h3>'+esc(h)+'</h3>'+'<p>'+esc(sub)+'</p>'+'</div><b>'+n+'</b></div>';
 return'<section class="short">'+head('','✨',W.h,W.end,top.length)+(open?top:top.slice(0,TOPN)).map(x=>card(x)).join('')+
  (fold?'<button type="button" class="topall" aria-expanded="'+open+'">'+esc(open?W.few:W.all(top.length))+'</button>':'')+'</section>'+
  (rest.length?head('alw','🏡',W.p,W.pl,rest.length)+rest.map(x=>card(x)).join(''):'')}
let LAST=[];
// A shared link (?id=) may widen the dates, trip length or categories to show its activity. Those wider settings are only
// for viewing it: they are never saved, and closing it puts the visitor's own filters back (unless they changed them meanwhile).
let SHARED=null;
const sharedKeep=o=>{if(SHARED)for(const k in SHARED.own)if(JSON.stringify(st[k])===JSON.stringify(SHARED.wide[k]))o[k]=SHARED.own[k];return o};
function sharedEnd(){if(!SHARED)return;sharedKeep(st);SHARED=null;render()}
/* "Missing something? Suggest an activity" (30 Dec, visitor feedback): one quiet line at the end of the list that opens an
   email with the fields ready to fill in. Every suggestion is checked by hand before it goes on the site. */
const SUGG_TO='luxwithkids@gmail.com';
const SG={ // q question, a link, s email subject, f fields: name, place, date, link
 en:{q:'Missing something?',a:'Suggest an activity',s:'Activity suggestion',f:['Name of the activity','Place','Date and time','Link']},
 fr:{q:'Il manque quelque chose ?',a:'Proposer une activité',s:'Proposition d’activité',f:['Nom de l’activité','Lieu','Date et heure','Lien']},
 de:{q:'Fehlt etwas?',a:'Aktivität vorschlagen',s:'Vorschlag für eine Aktivität',f:['Name der Aktivität','Ort','Datum und Uhrzeit','Link']},
 lb:{q:'Feelt eppes?',a:'Aktivitéit virschloen',s:'Virschlag fir eng Aktivitéit',f:['Numm vun der Aktivitéit','Plaz','Datum an Auerzäit','Link']},
 pt:{q:'Falta alguma coisa?',a:'Sugerir uma atividade',s:'Sugestão de atividade',f:['Nome da atividade','Local','Data e hora','Link']},
 es:{q:'¿Falta algo?',a:'Proponer una actividad',s:'Propuesta de actividad',f:['Nombre de la actividad','Lugar','Fecha y hora','Enlace']},
 it:{q:'Manca qualcosa?',a:'Suggerisci un’attività',s:'Suggerimento di attività',f:['Nome dell’attività','Luogo','Data e ora','Link']},
 ru:{q:'Чего-то не хватает?',a:'Предложить идею',s:'Предложение для сайта',f:['Название','Место','Дата и время','Ссылка']},
 zh:{q:'没找到想要的？',a:'推荐一个活动',s:'活动推荐',f:['活动名称','地点','日期和时间','链接']}};
function suggLine(){const W=SG[st.lang]||SG.en,c=st.lang==='zh'?'：':st.lang==='fr'?' : ':': ';
 return'<p class="svnote sugg">'+esc(W.q)+' <a href="'+esc('mailto:'+SUGG_TO+'?subject='+encodeURIComponent(W.s)+'&body='+encodeURIComponent(W.f.map(f=>f+c).join('\r\n\r\n')))+'" title="'+SUGG_TO+'">'+esc(W.a)+'</a></p>'}
function renderList(){
 if(st.sv){renderSaved();return}
 svSync();
 const R=LAST,h=home();
 const ok=R.filter(x=>x.ok);
 const base=x=>x.occ&&x.ioOk;
 const far=R.filter(x=>base(x)&&!x.napHit&&x.ageOk&&!x.near).length,ag=R.filter(x=>base(x)&&!x.ageOk).length,np=R.filter(x=>base(x)&&x.napHit&&x.ageOk).length;
 {const all=R.filter(x=>st.io==='in'?x.okI:x.ok0).length;$('count').textContent=fxOn().length?t('ofN')(ok.length,all):t('ideas')(ok.length)}renderFx(R);$('mShow').textContent=t('see')(ok.length);
 const bits=[];if(far)bits.push(far+' '+t('far'));if(np)bits.push(np+' '+t('nap'));if(ag)bits.push(ag+' '+t('ages'));
 const late=st.when==='0'&&(nowMin()>=18*60||nowMin()>=16*60&&ok.filter(x=>x.kind==='event'&&/\d:\d\d/.test(x.occ&&x.occ.time||'')).length<3);  // evening: most places close and few timed events are left
 $('hidden').innerHTML=(late?'<span class="late">🌙 '+esc(t('late'))+' · <button class="linkbtn" id="seeTm" type="button">'+esc(t('seeTm'))+'</button></span>':'');
 const extra=st.all?R.filter(x=>!x.ok&&x.occ).sort((p,q)=>p.mins-q.mins):[];
 $('cards').innerHTML=(ok.length||extra.length?sections(ok,extra):'<div class="empty">'+t(st.la.length?'laNone':'nothing')+'</div>')+suggLine();
 phWatch();
}
// Cyrillic letters of the site font: only fetched when the site is shown in Russian
function ruFont(){if(st.lang!=='ru'||$('ruFont'))return;const l=document.createElement('link');l.id='ruFont';l.rel='stylesheet';l.href='fonts/nunito/nunito-ru.css';document.head.appendChild(l)}
function words(){
 ruFont();
 document.documentElement.lang=st.lang==='zh'?'zh-CN':st.lang==='pt'?'pt-PT':st.lang;
 pgSync();
 document.querySelectorAll('[data-t]').forEach(e=>{const v=t(e.dataset.t);if(typeof v==='string')e.textContent=v});
 {const g=$('grp');if(g){g.setAttribute('aria-pressed',!st.ng);g.querySelector('span').textContent=t('grp');g.title=g.ariaLabel=t(st.ng?'grp0':'grp1')}}
 document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder='you@example.com');
 const w=WX[0];
 {const T=v=>String(v).replace('-','\u2212')+'°C';
 // weather: today only; tapping it opens the next 3 days in a small drop-down
 const wo=$('wx').classList.contains('open'),day=(d,i)=>{const dt=addD(TODAY,i);return fmt(dt,{weekday:'long'})+': '+t('hi')+' '+T(d[0])+' · '+t('lo')+' '+T(d[1])};
 $('wx').innerHTML='<button type="button" class="wt" aria-expanded="'+wo+'" aria-controls="wxPop" title="'+esc(t('today')+' · '+day(WX[0],0)+' · '+t('wx3'))+'">'+ICON[WX[0][2]]+'<b>'+T(WX[0][0])+'<i>/ '+T(WX[0][1])+'</i></b><span class="wcar" aria-hidden="true">▾</span></button>'
  ; let wp=$('wxPop');if(!wp){wp=document.createElement('div');wp.className='wxpop';wp.id='wxPop';wp.hidden=true;document.body.appendChild(wp)}
 wp.innerHTML='<small class="wxh">'+esc(t('wx3'))+'</small>'+WX.slice(1,4).map((d,j)=>{const i=j+1,dt=addD(TODAY,i);
   return '<div class="wpd" title="'+esc(day(d,i))+'"><small>'+esc(fmt(dt,{weekday:'short'}).replace(/\.$/,''))+'</small>'+ICON[d[2]]+'<b>'+T(d[0])+'<i>/ '+T(d[1])+'</i></b>'+(d[3]>=50?'<em>'+d[3]+'%</em>':'')+'</div>'}).join('')}
 if($('wx').classList.contains('open'))requestAnimationFrame(()=>{const r=$('wx').getBoundingClientRect(),p=$('wxPop');p.style.top=(r.bottom+6)+'px';p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+'px'});
 $('wxPop').title=WXLIVE?'Forecast: Open-Meteo':t('sample');
 $('catBtn').textContent=$('more').hidden?t('more')+' ▾':t('fewer')+' ▴';  // one toggle: More filters ▾ / Fewer filters ▴
 $('catsL').textContent=t('cats');
 // settings save themselves (localStorage); Reset to default only shows once something differs from the defaults
 {const J=JSON.stringify,ch=VIEWK.some(k=>k!=='tr'&&k!=='trAuto'&&J(st[k]??DEF[k]??null)!==J(DEF[k]??null))||(!st.trAuto&&J(st.tr)!==J(DEF.tr));$('vReset').hidden=!ch;$('vReset').textContent='↺ '+t('vReset')}
 const hm=h=>String(Math.floor(h)).padStart(2,'0')+':'+(h%1?'30':'00');const t0=trStart();$('trA').value=t0;$('trB').value=st.tr[1];$('trV').textContent=t0<=0&&st.tr[1]>=24?t('anyT'):hm(t0)+'–'+hm(st.tr[1]);$('trFill').style.cssText='left:'+(t0/24*100)+'%;right:'+(100-st.tr[1]/24*100)+'%';
 if(window.LWK_PT)LWK_PT();$('hint').textContent=t('drag');{const mf=$('mFil');if(mf)mf.setAttribute('aria-label',t('filters'))}  // phones show only the icon
 $('addr').placeholder=st.home&&st.home.gps?'📍 '+t('near'):st.home&&st.home.name||t('addr');{const al=$('aLoc');if(al)al.setAttribute('aria-label',t('near'))}
 if(window.LWK_QP)window.LWK_QP();  // phones: show the time slider under the chips on Today
 const hl=$('homeL');if(hl)hl.textContent=st.home?t('home'):ORIGINS[0][0];  // default start point is Luxembourg-Gare, labelled as such
}
function render(){trLoad();setTimeout(()=>{try{qkSync()}catch(e){}},0);
 words();
 {const R2=st.age2!=null;$('ageV').textContent=R2?kidsTxt(st.age,st.age2):ageTxt(st.age);$('ageL').textContent=t(R2?'kidsAges':'age');$('kids').textContent=t(R2?'kidOne':'kidAdd');$('age').hidden=R2;$('ageR').hidden=!R2;$('ageV').classList.toggle('ev',!R2);$('ageV').tabIndex=R2?-1:0;if(R2)$('ageV').removeAttribute('role');else $('ageV').setAttribute('role','button');
  if(R2){$('agA').value=st.age;$('agB').value=st.age2;$('agFill').style.cssText='left:'+(st.age/AGEMAX*100)+'%;right:'+(100-st.age2/AGEMAX*100)+'%'}}$('maxV').textContent=st.max+' '+t('min');
 $('age').value=st.age;$('max').value=st.max;$('when').value=st.when;{const cu=st.when==='cu';$('cdates').hidden=!cu;$('cdA').setAttribute('aria-label',t('cdA'));$('cdB').setAttribute('aria-label',t('cdB'));if(cu){const[s,e]=win();$('cdA').value=key(s);$('cdB').value=key(e);$('cdA').min=key(TODAY);$('cdB').min=key(s)}}{const f=document.activeElement,k=f&&f.closest&&f.closest('#whenB')?f.dataset.v:null;$('whenB').innerHTML=[...$('when').options].map(o=>'<button type="button" data-v="'+o.value+'" aria-pressed="'+(o.value===st.when)+'">'+(o.value==='cu'?QCAL:'')+esc(o.text)+'</button>').join('');if(k){const b=$('whenB').querySelector('[data-v="'+k+'"]');if(b)b.focus()}}  // keep keyboard focus on the button just used
 if($('from'))$('from').value=st.home?'':st.from;
 $('napOn').checked=st.nap.on;$('napA').value=st.nap.a;$('napB').value=st.nap.b;$('napA').disabled=$('napB').disabled=!st.nap.on;
 for(const g of['mode','io','lang'])for(const btn of $(g).children)btn.setAttribute('aria-pressed',btn.dataset.v===st[g]);if($('langSel'))$('langSel').value=st.lang;
 LAST=compute();renderCats();renderLangs();renderList();drawMap(LAST);
 try{localStorage.setItem('lwk4',JSON.stringify(sharedKeep({from:st.from,home:st.home,age:st.age,age2:st.age2,mode:st.mode,io:st.io,max:st.max,when:st.when,cd:st.cd,v:st.v,nap:st.nap,off:st.off,tr:st.tr,trAuto:st.trAuto,pg:st.pg,ng:st.ng,fx:st.fx,la:st.la,lu:st.lu})))}catch(e){}
}
function selCard(id){
 st.sel=st.sel===id?null:id;renderList();drawMap(LAST);
 if(!st.sel||!map)return;
 const x=(st.sv?SVL:LAST).find(i=>i.id===id);if(!x)return;
 // phones: the list drops to its peek height and the pin goes near the top, under the chips, so its card opens
 // below the pin in the free map area instead of behind the list
 let off=[0,0];if(MOB.matches){const q=document.querySelector('.qk'),top=(q&&q.getBoundingClientRect().bottom||140)+60;off=[0,Math.round(top-map.getContainer().clientHeight/2)]}
 // desktop: the pin and the card beside it share the free part of the map; with no room beside it, the card hangs below a pin near the top
 else{const c=map.getContainer(),w=c.clientWidth,x0=mapLeft(),f=w-x0;off=f>=420?[Math.round(x0+Math.max(50,(f-354)/2+24)-w/2),0]:[Math.round(x0+f/2-w/2),Math.round(200-c.clientHeight/2)]}
 map.flyTo({center:[x.lon,x.lat],zoom:Math.max(map.getZoom(),13),offset:off,essential:true});
 const k=x.lat.toFixed(4)+','+x.lon.toFixed(4);if(markers[k]){openPop(k,true,id);if(!MOB.matches)map.once('moveend',popFit)}
 if(MOB.matches)setSheet(0);else $('map').scrollIntoView({block:'nearest'});
}

{const o=[];for(let m=9*60;m<=17*60;m+=30)o.push(String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0'));for(const id of['napA','napB'])$(id).innerHTML=o.map(v=>'<option>'+v+'</option>').join('')}
if($('from'))$('from').innerHTML=ORIGINS.map((o,i)=>'<option value="'+i+'">'+o[0]+'</option>').join('')+'<option value="" hidden>Pin</option>';
$('fx').addEventListener('click',e=>{const b=e.target.closest('.fxc');if(!b||b.disabled||b.id==='svBtn')return;const k=b.dataset.fx;
 if(!k)st.fx=[];else if(k==='in')st.io=st.io==='in'?'auto':'in';else if(st.fx.includes(k))st.fx=st.fx.filter(v=>v!==k);else st.fx=st.fx.filter(v=>!(k==='ev'&&v==='pl'||k==='pl'&&v==='ev')).concat(k);
 render()});
$('fx').addEventListener('click',e=>{for(const k in POPS)if(e.target.closest('#'+k+'B')){e.stopImmediatePropagation();for(const j in POPS)popSet(j,j===k&&!popOpen(k))}},true);
const refit=()=>{if(map)map.fitBounds(boundsFor(),{padding:fpad(40)})};
if($('from'))$('from').addEventListener('change',e=>{if(e.target.value==='')return;st.from=+e.target.value;st.home=null;locOn(false);render();refit()});
/* 27 Dec (Bernardo picked design A): the day is a set of buttons, in the panel under the day chip and on the phone's filter page.
   The hidden #when select only holds the choices and their translated names. */
$('whenB').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.when=b.dataset.v;if(st.when==='0')st.trAuto=true;
 if(st.when!=='cu'&&qpOpen==='when')qpOpen=null;render()});  // a choice closes the panel; Pick dates keeps it open for the two date fields
for(const id of['cdA','cdB'])$(id).addEventListener('change',()=>{st.cd=[$('cdA').value,$('cdB').value];if(st.cd[1]&&st.cd[0]>st.cd[1])st.cd[1]=st.cd[0];render()});
$('age').addEventListener('input',e=>{st.age=+e.target.value;render()});
/* Several kids: "+ Another child" turns the age slider into a youngest-to-oldest range; activities that suit at least one of the kids show */
$('kids').addEventListener('click',()=>{if(st.age2!=null){st.age2=null}else{st.age=Math.min(st.age,AGEMAX-36);st.age2=st.age+36}render()});
for(const id of['agA','agB'])$(id).addEventListener('input',e=>{let v=+e.target.value;if(id==='agA'){v=Math.min(v,st.age2);st.age=v}else{v=Math.max(v,st.age);st.age2=v}e.target.value=v;render()});
$('max').addEventListener('input',e=>{st.max=+e.target.value;render()});
$('max').addEventListener('change',refit);
/* exact numbers: tap the value next to Child's age / Max trip, type, Enter (or click away) applies; kept within the slider's range */
function edOpen(k){const v=$(k+'V'),e=$(k+'E'),n=$(k+'N');if(k==='age'&&st.age2!=null)return;
 if(k==='age'){const y=st.age>=24&&st.age%12===0;$('ageU').options[0].text=t('mos');$('ageU').options[1].text=t('yrs');$('ageU').value=y?'y':'m';n.value=y?st.age/12:st.age;n.max=y?AGEMAX/12:AGEMAX}
 else{n.value=st.max;$('maxU').textContent=t('min')}
 v.hidden=true;e.hidden=false;n.focus();n.select()}
function edDone(k,apply){const v=$(k+'V'),e=$(k+'E'),n=$(k+'N');if(e.hidden)return;
 if(apply&&n.value!==''){const x=Math.round(+n.value);if(isFinite(x)){
  if(k==='age')st.age=Math.max(0,Math.min(AGEMAX,$('ageU').value==='y'?x*12:x));else st.max=Math.max(10,Math.min(75,x))}}
 e.hidden=true;v.hidden=false;render();if(k==='max')refit()}
for(const k of['age','max']){const v=$(k+'V'),e=$(k+'E'),n=$(k+'N');
 v.addEventListener('click',ev=>{ev.preventDefault();edOpen(k)});v.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();edOpen(k)}});
 n.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();edDone(k,true)}if(ev.key==='Escape')edDone(k,false)});
 e.addEventListener('focusout',()=>setTimeout(()=>{if(!e.contains(document.activeElement))edDone(k,true)},0))}
$('ageU').addEventListener('change',()=>{const n=$('ageN');n.max=$('ageU').value==='y'?AGEMAX/12:AGEMAX;n.focus()});
$('cards').addEventListener('click',e=>{if(!e.target.closest('.topall'))return;const open=e.target.getAttribute('aria-expanded')==='true';topAll=!open;if(open)st.sel=null;renderList();
 const b=document.querySelector('.topall');if(b){b.focus({preventScroll:true});if(open)b.scrollIntoView({block:'center'})}});
$('napOn').addEventListener('change',e=>{st.nap.on=e.target.checked;render()});
for(const id of['napA','napB'])$(id).addEventListener('change',e=>{st.nap[id==='napA'?'a':'b']=e.target.value;render()});
/* Visitor stats (GoatCounter + Umami, cookieless): count language picks and clicks on a listing's Event page / Website link */
const gc=(path,title)=>{try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:path,title:title||path,event:true})}catch(e){}try{if(window.umami&&window.umami.track)window.umami.track(path.split('/')[0],{id:path,title:(title||path).slice(0,500)})}catch(e){}};
$('cards').addEventListener('click',e=>{if(e.target.closest('.sugg a'))gc('suggest','Suggest an activity')});
$('langSel').addEventListener('change',e=>{st.lang=e.target.value;LWKLANG.pick(st.lang);gc('lang-'+st.lang,'Language: '+st.lang);render()});
for(const g of['mode','io','lang'])$(g).addEventListener('click',e=>{const v=e.target.closest('button')?.dataset.v;if(v){if(g==='lang'){LWKLANG.pick(v);if(v!==st.lang)gc('lang-'+v,'Language: '+v)}st[g]=v;render();if(g==='mode')refit()}});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a.go');if(!a)return;const id=a.closest('[data-id]')?.dataset.id,x=id&&ITEMS.find(y=>String(y.id)===id);
 gc((x&&x.kind==='place'?'website':'event-page')+'/'+(id||'?'),(x?x.t+' → ':'')+a.href)},true);
/* Reset to default (settings themselves are kept in this browser only, localStorage, no account or database) */
function applyView(o){o=Object.assign({},o);const pg=!!o.pg;delete o.pg;Object.assign(st,JSON.parse(JSON.stringify(o)),{sel:null,all:false});st.off=(st.off||[]).filter(c=>SUBS.includes(c));pgSet(pg);st.pg=pg;
 const a=$('addr');if(a)a.value='';render();refit()}
$('vReset').addEventListener('click',()=>{const o={};VIEWK.forEach(k=>o[k]=DEF[k]);applyView(o)});
const moreSet=o=>{$('more').hidden=!o;$('catBtn').setAttribute('aria-expanded',o);try{localStorage.setItem('lwkMore',o?'1':'')}catch(e){}};  // remembered in this browser
{const wxSet=o=>{const w=$('wx');w.classList.toggle('open',o);$('wxPop').hidden=!o;w.querySelector('.wt').setAttribute('aria-expanded',o);if(o)wxPlace()};
 const wxPlace=()=>{const r=$('wx').getBoundingClientRect(),p=$('wxPop');p.style.top=(r.bottom+6)+'px';p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+'px'};
 $('wx').addEventListener('click',e=>{if(e.target.closest('.wt'))wxSet(!$('wx').classList.contains('open'))});
 document.addEventListener('click',e=>{if(!e.target.closest('#wx,#wxPop')&&$('wx').classList.contains('open'))wxSet(false)});
 addEventListener('scroll',e=>{if($('wx').classList.contains('open')&&!e.target.closest?.('.wxpop'))wxSet(false)},true);addEventListener('resize',()=>{if($('wx').classList.contains('open'))wxPlace()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('wx').classList.contains('open')){wxSet(false);$('wx').querySelector('.wt').focus()}})}
$('catBtn').addEventListener('click',()=>{moreSet($('more').hidden);words()});
try{if(localStorage.getItem('lwkMore'))moreSet(true);localStorage.removeItem('lwkFc')}catch(e){}
for(const id of['trA','trB'])$(id).addEventListener('input',e=>{let v=+e.target.value;if(id==='trA'){v=Math.min(v,st.tr[1]-1);st.tr=[v,st.tr[1]];st.trAuto=false}else{v=Math.max(v,trStart()+1);st.tr=[st.tr[0],v]}e.target.value=v;render()});
/* address search: Photon, limited to LU + border bbox, Luxembourg results first, pick from suggestions */
let geoT=0,geoRes=[],geoSeq=0;
const geoLabel=p=>[[p.street||p.name,p.housenumber].filter(Boolean).join(' '),[p.postcode,p.city||p.district||p.county].filter(Boolean).join(' '),p.countrycode&&p.countrycode!=='LU'?p.countrycode:''].filter(Boolean).join(', ');
/* Photon guesses the postcode when OpenStreetMap has none for a house or street, and in Luxembourg the guess is often a neighbouring street's.
   lib/postcodes.json (official address register, CC0, via Overture Maps) maps street name -> [postcode, lon*1e4, lat*1e4, ...]; the nearest point within 1 km wins.
   Loaded on first use; without it Photon's postcodes stay as they are. */
let geoPc=null;
const geoNorm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(Boolean).join(' ');
const geoPcLoad=()=>geoPc||(geoPc=fetch('lib/postcodes.json?v='+VER).then(r=>r.ok?r.json():Promise.reject(r.status)).catch(()=>{geoPc=null;return {}}));
function geoFix(x,T){const p=x.p,k=geoNorm(p.street||p.name),a=p.countrycode==='LU'&&Object.hasOwn(T,k)?T[k]:[];let best=1,pc=0;
 for(let i=0;i<a.length;i+=3){const d=Math.hypot((a[i+1]/1e4-x.lon)*72.2,(a[i+2]/1e4-x.lat)*111.2);if(d<best){best=d;pc=a[i]}}
 if(pc)p.postcode=String(pc);return x}
function geoSearch(q){const my=++geoSeq;
 return Promise.all([fetch('https://photon.komoot.io/api/?limit=20&lat=49.61&lon=6.13&location_bias_scale=0.6&bbox=5.6,49.3,6.7,50.25&q='+encodeURIComponent(q)).then(r=>r.json()),geoPcLoad()]).then(([j,T])=>{if(my!==geoSeq)return geoRes;
  const seen=new Set();geoRes=(j.features||[]).map(f=>({lon:f.geometry.coordinates[0],lat:f.geometry.coordinates[1],p:f.properties||{}})).map(x=>geoFix(x,T)).filter(x=>{const k=geoLabel(x.p);if(!k||seen.has(k))return false;seen.add(k);return true})
   .map((x,i)=>(x.i=i,x));geoRes=geoRank(q,geoRes).slice(0,5);return geoRes})}
const geoRank=(q,r)=>r.map(x=>(x.s=(x.p.countrycode==='LU'?0:1000)-geoMatch(q,x.p)*10+x.i,x)).sort((x,y)=>x.s-y.s);
/* how well a result matches what was typed: house number, postcode, street words, exact name. Keeps Photon's own order as the tie-break (not distance from the city centre, which pushed exact addresses down) */
function geoMatch(q,p){const n=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),tk=n(q).split(/[^a-z0-9]+/).filter(Boolean),has=w=>tk.includes(n(w)),nums=tk.filter(w=>/^\d/.test(w));let m=0;
 if(p.housenumber){if(has(p.housenumber))m+=3;else if(nums.some(w=>w!==n(p.postcode)&&w.length<4))m-=2}else if(nums.some(w=>w!==n(p.postcode)&&w.length<4))m-=1;
 if(p.postcode&&has(p.postcode))m+=2;
 const sw=n(p.street||p.name).split(/[^a-z0-9]+/).filter(w=>w.length>2);if(sw.length)m+=3*sw.filter(w=>tk.includes(w)).length/sw.length;
 if(p.city&&n(p.city).split(/[^a-z0-9]+/).every(w=>tk.includes(w)))m+=1;
 if(n(p.name)===n(q))m+=2;return m}
function geoShow(){const L=$('addrL');L.innerHTML=geoRes.map((r,i)=>'<li role="option" data-i="'+i+'">'+esc(geoLabel(r.p))+'</li>').join('');L.hidden=!geoRes.length}
function geoPick(r){$('addrL').hidden=true;$('addr').value='';$('addr').placeholder=geoLabel(r.p);st.home={name:geoLabel(r.p),lat:r.lat,lon:r.lon};locOn(false);render();if(map)map.easeTo({center:[r.lon,r.lat],zoom:Math.max(map.getZoom(),10)})}
$('addr').addEventListener('focus',geoPcLoad);
$('addr').addEventListener('input',()=>{clearTimeout(geoT);$('addr').classList.remove('bad');const q=$('addr').value.trim();if(q.length<3){$('addrL').hidden=true;return}if(geoRes.length&&!$('addrL').hidden){geoRes=geoRank(q,geoRes);geoShow()}geoT=setTimeout(()=>geoSearch(q).then(geoShow).catch(()=>{}),300)});
$('addrL').addEventListener('mousedown',e=>{const li=e.target.closest('li');if(li){e.preventDefault();geoPick(geoRes[+li.dataset.i])}});
$('addr').addEventListener('blur',()=>setTimeout(()=>{$('addrL').hidden=true},150));
$('addrF').addEventListener('submit',e=>{e.preventDefault();const q=$('addr').value.trim();if(!q)return;clearTimeout(geoT);
 geoSearch(q).then(r=>{if(!r.length)throw 0;if(r.length>1&&r[0].p.countrycode===r[1].p.countrycode&&geoLabel(r[0].p).split(',')[0]===geoLabel(r[1].p).split(',')[0]&&geoLabel(r[0].p)!==geoLabel(r[1].p)){geoShow();return}geoPick(r[0])})
 .catch(()=>{$('addr').classList.add('bad');$('addr').value='';$('addr').placeholder=t('notF')})});
/* ---------- categories: group chips (inside More filters; Quick pick strip removed 15 Dec after user feedback) ---------- */
const cn=k=>(CATN[st.lang]||CATN.en)[k]??CATN.en[k];
const gState=g=>{const ss=subsOf(g),n=ss.filter(k=>!st.off.includes(k)).length;return n===ss.length?'on':n?'mixed':'off'};
function renderCats(){
 $('cats').innerHTML='<button type="button" class="ca" data-all="1">'+esc(t('selAll'))+'</button><button type="button" class="ca" data-all="0">'+esc(t('selNone'))+'</button>'
  +CATS.map(g=>{const s=gState(g);return '<button type="button" class="gc '+s+'" data-g="'+g+'" aria-pressed="'+(s!=='off')+'"><i style="--c:'+COL[g]+'"></i>'+(GE[g]||'')+' '+esc(cn(g))+'</button>'}).join('')
  +'<button type="button" data-c="pg" aria-pressed="'+!!st.pg+'"><i style="--c:#2e9e5b"></i>'+esc(pgt(4))+' <small>('+esc(cn('map'))+')</small></button>'
  ;
 $('legend').innerHTML=CATS.map(c=>'<span><i style="border-color:'+COL[c]+'"></i>'+esc(cn(c))+'</span>').join('');
}
$('cats').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.all){st.off=d.all==='1'?[]:SUBS.slice();pgSet(d.all==='1');render();return}
 if(d.c==='pg'){pgSet(!st.pg);render();return}
 if(d.q){  // first tap shows only that type; later taps add or remove types; nothing left means everything again
  if(SUBS.every(k=>!st.off.includes(k)))st.off=SUBS.filter(k=>k!==d.q);
  else{st.off=st.off.includes(d.q)?st.off.filter(x=>x!==d.q):st.off.concat(d.q);if(st.off.length===SUBS.length)st.off=[]}
  render();return}
 if(d.g){const ss=subsOf(d.g),on=gState(d.g)!=='on';st.off=st.off.filter(k=>!ss.includes(k));if(!on)st.off=st.off.concat(ss);render()}});
function lanPick(c){st.la=!c?[]:st.la.includes(c)?st.la.filter(x=>x!==c):st.la.concat(c);if(c&&st.la.includes(c))gc('activity-lang/'+c,'Activity language: '+c);render()}
$('las').addEventListener('click',e=>{const b=e.target.closest('button');if(b)lanPick(b.dataset.la)});
$('laAny').addEventListener('change',e=>{st.lu=e.target.checked;render()});
$('hidden').addEventListener('click',e=>{if(e.target.id==='all'){st.all=!st.all;renderList()}if(e.target.id==='seeTm'){st.when='tm';render()}});
setInterval(()=>{if(autoNow())render()},5*60*1000);  // keep "now" fresh while the page stays open
document.addEventListener('click',e=>{if(!e.target.closest('#svBtn,#svBack'))return;st.sv=!st.sv;st.sel=null;if(popup)popup.remove();if(st.sv)gc('saved-view','Saved activities');renderList();drawMap(LAST);$('res').scrollTop=0});
$('cards').addEventListener('click',e=>{const sv=e.target.closest('.svk');if(sv){e.stopPropagation();toggleSave(sv.dataset.sv);return}if(e.target.closest('a'))return;const c=e.target.closest('.card');if(c)selCard(c.dataset.id)});
$('cards').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.target.closest('.svk')){const c=e.target.closest('.card');if(c)selCard(c.dataset.id)}});
if($('dg'))$('dg').addEventListener('submit',e=>{e.preventDefault();$('dgNote').style.fontWeight='800'});
if($('dg'))$('dg').querySelector('.wa').addEventListener('click',()=>{$('dgNote').style.fontWeight='800'});
/* real forecast (Open-Meteo, no key); falls back to the sample where fetch is blocked */
let WXLIVE=false;
function wmo(c){return c===0?'sun':c<=2?'part':c<=48?'cloud':(c>=71&&c<=77)||c===85||c===86?'snow':'rain'}
(function getWx(){const h=home();
 fetch('https://api.open-meteo.com/v1/forecast?latitude='+h.lat.toFixed(2)+'&longitude='+h.lon.toFixed(2)+'&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FLuxembourg&forecast_days=7')
 .then(r=>r.ok?r.json():Promise.reject(r.status)).then(j=>{const d=j.daily;if(!d||!d.time)return;
  const off=Math.round((new Date(d.time[0]+'T00:00')-TODAY)/864e5);
  d.time.forEach((_,i)=>{const k=i+off;if(k<0||k>=WX.length)return;WX[k]=[Math.round(d.temperature_2m_max[i]),Math.round(d.temperature_2m_min[i]),wmo(d.weather_code[i]),d.precipitation_probability_max[i]??0]});
  WXLIVE=true;render()}).catch(()=>{});
})();
TILES.t.getHeader().then(()=>{$('load').hidden=true}).catch(e=>{$('load').textContent='Map could not load: '+e.message});
try{initMap()}catch(e){$('load').textContent='Map could not start: '+e.message}
render();
/* ---------- phone layout: full-screen map, bottom sheet, filter panel, menu ---------- */
const MOB=matchMedia('(max-width:760px)');
const SHEET=[148,1];let sheetI=0;  // two heights on phones: peek or full (no half step, Bernardo 19 Dec)
const SFULL=SHEET.length-1;
function sheetPx(i){const H=$('res').offsetHeight||innerHeight;const v=SHEET[i];return v>1?v:Math.round(H*v)}
/* the sheet follows the finger at most once per frame: touchmove can fire 2x per frame on 120 Hz phones, and each write restyles the sheet */
let sheetY=null,sheetRaf=0;
function sheetMove(y){sheetY=y;if(!sheetRaf)sheetRaf=requestAnimationFrame(()=>{sheetRaf=0;if(sheetY!=null)$('res').style.transform='translateY('+sheetY+'px)'})}
function setSheet(i){sheetY=null;sheetI=Math.max(0,Math.min(SFULL,i));const r=$('res');r.style.transition='';r.style.transform=MOB.matches?'translateY('+(r.offsetHeight-sheetPx(sheetI))+'px)':'';r.classList.toggle('full',sheetI===SFULL);if(sheetI<SFULL)r.scrollTop=0}
(function(){const r=$('res');let rH=0,y0=null,t0=0,base=0,moved=false,tgt=null;
 const down=e=>{if(!MOB.matches||e.target.closest('.fx'))return;y0=e.clientY;tgt=e.target;moved=false;rH=r.offsetHeight;base=rH-sheetPx(sheetI);t0=Date.now();r.style.transition='none'};
 const move=e=>{if(y0==null)return;const dy=e.clientY-y0;if(Math.abs(dy)>6)moved=true;if(!moved)return;e.preventDefault();sheetMove(Math.max(0,Math.min(rH-SHEET[0],base+dy)))};
 const up=e=>{if(y0==null)return;const dy=e.clientY-y0;y0=null;if(!moved){if(tgt&&tgt.closest('.grab'))setSheet(sheetI===SFULL?0:sheetI+1);else setSheet(sheetI);return}
  snap(dy,base,t0)};
 /* after a drag: with only two heights, the direction decides. A drag of 30 px or more (or any quick flick) goes one step that way;
    a smaller one springs back. (Nearest-height snapping made a short swipe up from the peek fall back, so it took several tries.) */
 function snap(dy,b,t){const fast=Math.abs(dy)/(Date.now()-t)>0.5;if(fast||Math.abs(dy)>=30)setSheet(sheetI+(dy<0?1:-1));else setSheet(sheetI)}
 /* mouse and pen (narrow desktop windows): drag by the handle or the title bar. Touch goes through the touch handlers below. */
 for(const el of [$('grab'),r.querySelector('.sum')])el.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')down(e)});
 addEventListener('pointermove',move,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up);
 /* touch anywhere on the sheet drags it up or down: handle, title, chips row, list.
    Peek height, or a touch on the handle/title bar: any vertical swipe moves the sheet. The touchmove is cancelled from the very first
    move so iOS Safari never claims the gesture for itself; only on sideways scrollers (chips row, photo strips) we first wait a few px
    to see which way the finger goes, and leave sideways swipes to them.
    Full height, in the list: the list scrolls, and pulling down once it is at the top drags the sheet down (as in Maps). */
 let ty=null,tx=0,tdrag=false,tt0=0,tbase=0,tlast=0,tbar=false,thz=false,tgrab=false,tfar=false,tid=null;
 const tstart=(p,g)=>{tid=p.identifier;ty=p.clientY;tx=p.clientX;tdrag=false;tfar=false;tt0=Date.now();rH=r.offsetHeight;tbase=rH-sheetPx(sheetI);
  tgrab=!!g.closest('.grab');tbar=sheetI<SFULL||!!g.closest('.grab,.sum');thz=!!g.closest('.fx,.slt')};
 r.addEventListener('touchstart',e=>{if(!MOB.matches||e.touches.length>1){ty=null;tid=e.touches[0].identifier;return}tstart(e.touches[0],e.target)},{passive:true});
 r.addEventListener('touchmove',e=>{if(!MOB.matches)return;const p=e.touches[0];
  // iOS sends no touchstart for a touch that lands while the list still glides or bounces: start from its first move instead
  if(p.identifier!==tid&&e.touches.length===1)tstart(p,e.target);
  if(ty==null)return;if(e.touches.length>1){ty=null;return}const dy=p.clientY-ty,dx=p.clientX-tx;
  if(Math.abs(dx)>10||Math.abs(dy)>10)tfar=true;
  if(!tdrag){
   if(tbar){
    if(thz){if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;if(Math.abs(dx)>Math.abs(dy)){ty=null;return}}
    if(e.cancelable)e.preventDefault();if(Math.abs(dy)<4)return}
   else{
    // full list: scrolling up/away is native; a pull-down with the list at the top (scrollTop can be a fraction on iPhones)
    // is ours from 4 px, before iOS starts its own bounce (whose animation swallowed the next few swipes; see also overscroll-behavior)
    if(Math.abs(dx)>6&&Math.abs(dx)>Math.abs(dy)){ty=null;return}
    if(dy>-3&&dy<4)return;  // slow starts wobble: don't judge the direction on a px or two
    if(dy<0||r.scrollTop>1){ty=null;return}
   }
   tdrag=true;ty=p.clientY;tt0=Date.now();r.style.transition='none'}
  if(e.cancelable)e.preventDefault();sheetMove(Math.max(0,Math.min(rH-SHEET[0],tbase+p.clientY-ty)))},{passive:false});
 const tend=e=>{if(ty==null){return}if(!tdrag){ty=null;if(e.type==='touchend'&&tgrab&&!tfar){tlast=Date.now();setSheet(sheetI===SFULL?0:sheetI+1)}return}
  const dy=e.changedTouches[0].clientY-ty;ty=null;tdrag=false;tlast=Date.now();snap(dy,tbase,tt0)};
 r.addEventListener('touchend',tend);r.addEventListener('touchcancel',tend);
 /* only a real tap opens a card. Selecting one drops the list to its peek height and moves the map, so a stray one wrecks a scroll.
    No card opens after: a drag of the sheet, a touch that moved more than a few px, a touch while the list or a photo strip scrolled,
    or the tap that stops a list still coasting after a flick (iOS Safari sends a click for that one, often with NO touchstart first,
    so the touch guards alone miss it: hence also "the list scrolled since the last touch we saw" and "it scrolled in the last 300 ms"). */
 let gS=0,gE=0,gX=0,gY=0,gBad=false,lastScr=0;
 r.addEventListener('scroll',()=>{lastScr=Date.now()},{capture:true,passive:true});  // capture: also the photo strips inside cards
 r.addEventListener('touchstart',e=>{const p=e.touches[0];gS=Date.now();gX=p.clientX;gY=p.clientY;gBad=e.touches.length>1||gS-lastScr<200},{capture:true,passive:true});
 r.addEventListener('touchmove',e=>{const p=e.touches[0];if(Math.abs(p.clientX-gX)>10||Math.abs(p.clientY-gY)>10)gBad=true},{capture:true,passive:true});
 r.addEventListener('touchend',()=>{gE=Date.now();if(lastScr>gS)gBad=true},{capture:true,passive:true});
 r.addEventListener('click',e=>{const now=Date.now(),touch=gS>0;  // touch: this device has used touch here (mouse clicks on a narrow desktop window are left alone)
  if(now-tlast<400||(gBad&&now-gE<800)||(touch&&(lastScr>gS||now-lastScr<300))){e.stopPropagation();e.preventDefault()}},true);
})();
const fopen=o=>{document.body.classList.toggle('fopen',o);$('mFil').setAttribute('aria-expanded',o);if(o){$('ctl').scrollTop=0;if(!MOB.matches)PANEL.scrollTo({top:0})}if(typeof qpSync==='function')qpSync()};
$('mFil').addEventListener('click',()=>fopen(MOB.matches||!document.body.classList.contains('fopen')));$('mFilX').addEventListener('click',()=>fopen(false));$('mShow').addEventListener('click',()=>{fopen(false);setSheet(SFULL)});
$('lang').addEventListener('click',()=>{if(MOB.matches)document.querySelector('.top').classList.remove('open')});
let meMk=null;
/* a short message under the top bar, so a blocked or failed location is never silent (the map tip is hidden on phones) */
function toast(msg,ms){let el=$('toast');if(!el){el=document.createElement('div');el.id='toast';el.className='toast';el.setAttribute('role','status');el.addEventListener('click',()=>{el.hidden=true});document.body.appendChild(el)}
 el.textContent=msg;el.hidden=false;clearTimeout(toast._t);toast._t=setTimeout(()=>{el.hidden=true},ms||7000)}
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const MAC=!IOS&&/Mac/.test(navigator.platform);
/* a computer has no GPS: ask for the quick Wi-Fi position first, and try once more, because Macs often answer "unknown" the first time */
function getPos(ok,fail){const g=navigator.geolocation,hi={enableHighAccuracy:true,timeout:15000,maximumAge:60000};
 if(MOB.matches||IOS){g.getCurrentPosition(ok,fail,hi);return}
 g.getCurrentPosition(ok,e=>{if(e&&e.code===1)fail(e);else setTimeout(()=>g.getCurrentPosition(ok,fail,hi),700)},{enableHighAccuracy:false,timeout:10000,maximumAge:300000})}
function locate(){if(!navigator.geolocation||window.isSecureContext===false){toast(t('locFail'));return}locBusy(true);getPos(p=>{locBusy(false);locOn(true);const ll=[p.coords.longitude,p.coords.latitude];st.home={name:t('near'),lat:ll[1],lon:ll[0],gps:1};const a=$('addr');a.value='';$('addrL').hidden=true;render();if(map){if(!meMk){const el=document.createElement('div');el.className='me';el.setAttribute('aria-label',t('near'));meMk=new maplibregl.Marker({element:el})}meMk.setLngLat(ll).addTo(map);map.easeTo({center:ll,zoom:Math.max(map.getZoom(),12)})}},e=>{locBusy(false);locOn(false);const no=e&&e.code===1,how=MAC?t('locMac'):IOS&&no?t('locIos'):'';toast(t(no?'locErr':'locFail')+(how?' '+how:''),how?12000:7000)})}
/* the one locate button, inside the address field on phones and computers (30 Dec: the round one on the map is gone) */
const LOCB=[$('aLoc')];
function locOn(o){LOCB.forEach(b=>b.classList.toggle('on',o))}
function locBusy(o){LOCB.forEach(b=>b.classList.toggle('busy',o))}
LOCB.forEach(b=>b.addEventListener('click',e=>{e.preventDefault();locate()}));
/* Meadow layout: on desktop the header, weather, filters and list share one floating panel over a full-screen map;
   a row of quick chips (when / age / trip / time) sits under the header, on phones over the map, on desktop inside the panel. */
const PANEL=document.createElement('div');PANEL.className='lwpanel';
const FBAR=document.createElement('div');FBAR.className='fbar';  // desktop: the chips, the filter button and the open slider
const MFIL=$('mFil'),MFILMK=document.createComment('mfil');MFIL.before(MFILMK);
const HOMES=['.top','.hero','.ctl','.res'].map(q=>{const el=document.querySelector(q),mk=document.createComment(q);el.before(mk);return[el,mk]});
const LANG=$('lang'),LANGMK=document.createComment('lang');LANG.before(LANGMK);
const LSEL=$('langSel'),LSELMK=document.createComment('lsel');LSEL.before(LSELMK);
const ABTN=document.querySelector('.top .abtn'),ABMK=document.createComment('abtn');ABTN.before(ABMK);  // Who am I photo button
const FTR=document.createElement('div');FTR.className='ftr';  // desktop: Who am I + language dropdown, top right of the page
const ADDR=$('addrF'),ADDRMK=document.createComment('addr');ADDR.before(ADDRMK);
/* 19 Dec (Bernardo picked design A): on phones one bar holds weather, address and the filter button; language and Who am I sit in the filter page header */
function panelize(){if(MOB.matches){HOMES.forEach(([el,mk])=>mk.after(el));LANGMK.after(LANG);MFILMK.after(MFIL);document.body.append(QK,QP);FTR.remove();PANEL.remove();
  const top=document.querySelector('.top'),hero=document.querySelector('.hero');top.prepend(hero);hero.after(ADDR);document.querySelector('.mhead b').after(ABTN,LSEL)}
 else{ADDRMK.after(ADDR);document.body.appendChild(PANEL);HOMES.forEach(([el])=>PANEL.appendChild(el));FBAR.append(QK,MFIL,QP);$('ctl').before(FBAR);FTR.append(ABTN,LSEL);document.body.appendChild(FTR);LANG.classList.add('flang')}
 LANG.classList.toggle('flang',!MOB.matches)}
const QK=document.createElement('div');QK.className='qk';QK.innerHTML='<button type="button" data-f="when"><span id="qkW"></span> <i>▾</i></button><button type="button" data-f="age"><span id="qkA"></span> <i>▾</i></button><button type="button" data-f="max"><span id="qkT"></span> <i>▾</i></button><button type="button" data-f="tod" id="qkTb"><span id="qkR"></span> <i>▾</i></button>';
document.body.appendChild(QK);
/* 19 Dec (Bernardo): the age, trip and time chips open a small slider right under the chips instead of the filter page
   (on phones the time chip only shows on Today). 27 Dec: desktop works the same way; its filter button unfolds the rest (inside/out, nap, categories). The real controls move in and out, so they keep working the same. */
const QP=document.createElement('div');QP.className='qp';QP.hidden=true;document.body.appendChild(QP);
const QPF={};['f-age','f-trip','f-mode','f-tod','f-when'].forEach(c=>{const el=document.querySelector('.ctl>.'+c),mk=document.createComment(c);el.before(mk);QPF[c]=[el,mk]});
let qpOpen=null;  // 'age', 'max', 'tod', 'when' or null
function qpSync(){const show=!MOB.matches||!document.body.classList.contains('fopen'),noT=MOB.matches&&st.when!=='0';
 if(qpOpen==='tod'&&noT)qpOpen=null;$('qkTb').hidden=noT;  // phones: the time chip only shows on Today
 const want=!show?[]:qpOpen==='age'?['f-age']:qpOpen==='max'?['f-trip','f-mode']:qpOpen==='tod'?['f-tod']:qpOpen==='when'?['f-when']:[];
 const cur=[...QP.children].map(e=>[...e.classList].find(c=>c in QPF));
 if(cur.join()!==want.join()){for(const c in QPF){const[el,mk]=QPF[c];if(el.parentNode===QP&&!want.includes(c))mk.after(el)}want.forEach(c=>QP.appendChild(QPF[c][0]))}
 QP.hidden=!want.length;QK.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.f===qpOpen);b.setAttribute('aria-expanded',b.dataset.f===qpOpen)});
 document.documentElement.style.setProperty('--qph',QP.hidden?'0px':(QP.offsetHeight+8)+'px')}
QK.addEventListener('click',e=>{const b=e.target.closest('button');if(b){qpOpen=qpOpen===b.dataset.f?null:b.dataset.f;qpSync()}});
window.LWK_QP=qpSync;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&qpOpen){const b=QK.querySelector('[data-f='+qpOpen+']');qpOpen=null;qpSync();if(b)b.focus()}});
document.addEventListener('pointerdown',e=>{if(qpOpen&&!e.target.closest('.qp,.qk')){qpOpen=null;qpSync()}});
function qkSync(){const w=$('when'),o=w.options[w.selectedIndex];
 let wt=o?o.text:'';if(st.when==='cu'){const[a,b]=win(),f=d=>fmt(d,{day:'numeric',month:'short'});wt=f(a)===f(b)?f(a):f(a)+' – '+f(b)}  // picked dates show on the chip
 $('qkW').innerHTML=QCAL+esc(wt);{const y=m=>Math.floor(m/12);$('qkA').textContent='👶 '+(st.age2!=null?(st.age>=24&&st.age2>=24?y(st.age)+'–'+y(st.age2)+' '+yrsW(y(st.age2)):kidsTxt(st.age,st.age2)):st.age<24?ageTxt(st.age):y(st.age)+' '+yrsW(y(st.age)))}/* compact on the chip so all four chips fit */$('qkT').textContent=(st.mode==='car'?'🚗 ':'🚌 ')+$('maxV').textContent;
 /* 30 Dec (Bernardo): the time chip keeps one size. data-w is the day's usual text and sets the width; the real text sits on top, and a from-to range stacks its two times beside the clock */
 {const all=trStart()<=0&&st.tr[1]>=24,td=st.when==='0',v=$('trV').textContent.replace(/–24:00$/,''),r=$('qkR'),rg=!all&&v.includes('–');
  r.dataset.w='🕘 '+(td?'00:00':t('anyT'));r.innerHTML='<b'+(rg?' class="rg"':'')+'>🕘 '+(rg?'<span>'+esc(v).replace('–','–<br>')+'</span>':esc(all&&td?'24 h':v))+'</b>'}
 MFIL.classList.toggle('dot',st.io!==DEF.io||!!st.nap.on||st.off.length>0||st.la.length>0);}  // a dot when a filter behind the button is in use
{const mo=new MutationObserver(qkSync),o={subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-pressed']};mo.observe($('ctl'),o);mo.observe(QP,o)}
function layout(){panelize();qkSync();qpSync();const f=document.querySelector('footer');if(f&&f.parentNode!==$('res'))$('res').appendChild(f);  // footer (credits, legal links) always ends the results list
 if(!MOB.matches)document.querySelector('.top').classList.remove('open');setSheet(sheetI);if(map)setTimeout(()=>map.resize(),50)}
/* 27 Dec (Bernardo): desktop, a small tab on the panel's edge folds the whole panel away for a full map, and brings it back.
   Every visit starts with the panel open. The map itself stays where it is; only an open pin card is nudged clear of the returning panel. */
const PTAB=document.createElement('button');PTAB.type='button';PTAB.className='ptab';
PTAB.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
function ptabSync(){const c=document.body.classList.contains('pcol');PTAB.title=t(c?'pnShow':'pnHide');PTAB.setAttribute('aria-label',PTAB.title);PTAB.setAttribute('aria-expanded',!c)}
PTAB.addEventListener('click',()=>{const c=document.body.classList.toggle('pcol');ptabSync();gc(c?'panel-hide':'panel-show');if(!c&&map)setTimeout(popFit,300)});
document.body.appendChild(PTAB);window.LWK_PT=ptabSync;ptabSync();
/* desktop: the whole panel scrolls; the chips and the results bar stay on top, with a shadow once the header has scrolled away */
new IntersectionObserver(es=>{for(const e of es)PANEL.classList.toggle('past',!e.isIntersecting&&!MOB.matches)},{root:PANEL,threshold:0}).observe(document.querySelector('.top'));
MOB.addEventListener('change',()=>{qpOpen=null;fopen(false);layout();if(map)clusterSync()});addEventListener('resize',()=>{if(MOB.matches)setSheet(sheetI)});layout();
/* Links from the browse pages: ?lang=xx sets the language (read in lang.js), ?id=<listing> opens that listing on the map
   (widening the dates or trip length, or showing hidden results, only when it would otherwise be filtered out). */
(function(){const q=new URLSearchParams(location.search);if(!q.has('id')&&!q.has('lang'))return;
 const id=q.get('id'),x=id&&ITEMS.find(i=>String(i.id)===id);
 const own=x?JSON.parse(JSON.stringify({off:st.off||[],when:st.when,max:st.max,all:!!st.all,io:st.io,fx:st.fx||[],la:st.la})):null;
 if(x&&shortTime(x))topAll=true;  // its card may sit behind "Show all": unfold the list at once, not only when the map has loaded
 if(x){st.off=(st.off||[]).filter(c=>c!==x.cat&&c!==x.sc);st.fx=[];st.la=[];if(st.io!==x.io)st.io='auto';render();let r=LAST.find(i=>i.id===x.id);
  if(!r||!r.occ){st.when='120';render();r=LAST.find(i=>i.id===x.id)}
  if(r&&!r.near&&r.tt){st.max=Math.min(75,Math.max(st.max,Math.ceil((st.mode==='car'?r.tt.car:r.tt.pt)/5)*5));render();r=LAST.find(i=>i.id===x.id)}
  if(r&&!r.ok)st.all=true;
  const wide=JSON.parse(JSON.stringify({off:st.off,when:st.when,max:st.max,all:!!st.all,io:st.io,fx:st.fx,la:st.la}));
  if(JSON.stringify(wide)!==JSON.stringify(own))SHARED={own,wide}}
 render();
 try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}
 if(x){const go=()=>{st.sel=null;selCard(x.id);const c=document.querySelector('.card[data-id="'+x.id+'"]');if(c&&!MOB.matches)c.scrollIntoView({block:'center'})};
  if(map&&!map.loaded())map.once('load',()=>setTimeout(go,50));else setTimeout(go,50)}
})();
/* installable app: offline cache, only where service workers are allowed */
if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
