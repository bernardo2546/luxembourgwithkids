#!/usr/bin/env python3
"""Build crawlable browse pages from site/data/listings.json.

The map app needs JavaScript, so search engines and AI assistants see little of it. This script writes
plain HTML pages in English, French, German, Luxembourgish, Portuguese (as spoken in Portugal), Spanish, Italian
and Russian:

  <lang>/                      hub: things to do with kids in Luxembourg
  <lang>/<category>/           one page per kind of activity
  <lang>/<list>/               this weekend, rainy day, free, babies and toddlers, older kids, outdoors
  <lang>/town/<town>/          one page per town with at least 3 listings
  <lang>/a/<activity>/         one page per place or upcoming event, with schema.org JSON-LD

plus sitemap.xml, llms.txt and card thumbnails in img/t/. It only shows what the data says: missing
facts are left out, never filled in. Run at deploy (see .github/workflows/pages.yml) and daily, so
past events drop off and "this weekend" stays current.

Usage: python3 .github/scripts/build_pages.py site
Env: LWK_UPD (unix time of last data update, optional), LWK_V (cache-busting version, optional)
"""
import base64, datetime as dt, html, json, os, re, shutil, sys, unicodedata
from collections import Counter, defaultdict

SITE = sys.argv[1] if len(sys.argv) > 1 else 'site'
try:
    from zoneinfo import ZoneInfo
    TZ = ZoneInfo('Europe/Luxembourg')
except Exception:  # no tz database: fall back to CET
    TZ = dt.timezone(dt.timedelta(hours=1))
NOW = dt.datetime.now(TZ)
TODAY = NOW.date()
DOMAIN = (open(os.path.join(SITE, 'CNAME')).read().strip() if os.path.exists(os.path.join(SITE, 'CNAME')) else 'luxembourgwithkids.lu')
BASE = 'https://' + DOMAIN + '/'
V = os.environ.get('LWK_V', '')[:7]
try:
    UPD = dt.datetime.fromtimestamp(int(os.environ.get('LWK_UPD', '')), TZ).date()
except ValueError:
    UPD = TODAY
LANGS = ['en', 'fr', 'de', 'lb', 'pt', 'es', 'it', 'ru']
# hreflang 'pt' (not pt-PT) so Portuguese speakers anywhere, e.g. in Luxembourg, are matched; the text is pt-PT
HREFLANG = {'en': 'en', 'fr': 'fr', 'de': 'de', 'lb': 'lb', 'pt': 'pt', 'es': 'es', 'it': 'it', 'ru': 'ru'}
HTML_LANG = {'en': 'en', 'fr': 'fr', 'de': 'de', 'lb': 'lb', 'pt': 'pt-PT', 'es': 'es', 'it': 'it', 'ru': 'ru'}
GEN_DIRS = LANGS + [os.path.join('img', 't')]

ITEMS = json.load(open(os.path.join(SITE, 'data', 'listings.json'), encoding='utf-8'))
PHOTOS = json.load(open(os.path.join(SITE, 'data', 'photos.json'), encoding='utf-8')) if os.path.exists(os.path.join(SITE, 'data', 'photos.json')) else {}
TR = {}
for l in LANGS[1:]:
    p = os.path.join(SITE, 'data', 'i18n', l + '.json')
    TR[l] = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}

# ---------------------------------------------------------------- words
CAT = {  # data category -> colour, slug and name per language
 'parents': ('#e5508f', {'en': ('playgroups-baby-classes', 'Playgroups, baby classes and parent meetups'),
                         'fr': ('groupes-de-jeu-cours-bebe', 'Groupes de jeu, cours bébé et rencontres de parents'),
                         'de': ('spielgruppen-babykurse', 'Spielgruppen, Babykurse und Elterntreffs'),
                         'lb': ('spillgruppen-bebeecoursen', 'Spillgruppen, Bëbeecoursen an Elterentreffen'),
                         'pt': ('grupos-de-brincadeira-aulas-bebe', 'Grupos de brincadeira, aulas para bebés e encontros de pais'),
                         'es': ('grupos-de-juego-clases-bebe', 'Grupos de juego, clases para bebés y encuentros de padres'),
                         'it': ('gruppi-di-gioco-corsi-bebe', 'Gruppi di gioco, corsi per bebè e incontri per genitori'),
                         'ru': ('igrovye-gruppy-zanyatiya', 'Игровые группы, занятия для малышей и встречи родителей')}),
 'play': ('#f08a24', {'en': ('indoor-play', 'Indoor play centres and trampoline parks'),
                      'fr': ('aires-de-jeux-couvertes', 'Aires de jeux couvertes et trampolines'),
                      'de': ('indoor-spielplaetze', 'Indoor-Spielplätze und Trampolinparks'),
                      'lb': ('indoor-spillplazen', 'Indoor-Spillplazen an Trampolinsparken'),
                      'pt': ('parques-infantis-cobertos', 'Parques infantis cobertos e parques de trampolins'),
                      'es': ('parques-infantiles-cubiertos', 'Parques infantiles cubiertos y camas elásticas'),
                      'it': ('parchi-gioco-al-coperto', 'Parchi gioco al coperto e trampolini'),
                      'ru': ('krytye-igrovye-ploshchadki', 'Крытые игровые площадки и батутные парки')}),
 'animals': ('#2f8a50', {'en': ('parks-playgrounds-farms', 'Parks, playgrounds, farms and nature'),
                         'fr': ('parcs-aires-de-jeux-fermes', 'Parcs, aires de jeux, fermes et nature'),
                         'de': ('parks-spielplaetze-bauernhoefe', 'Parks, Spielplätze, Bauernhöfe und Natur'),
                         'lb': ('parken-spillplazen-bauerenhaff', 'Parken, Spillplazen, Bauerenhäff an Natur'),
                         'pt': ('parques-jardins-quintas', 'Parques, parques infantis, quintas e natureza'),
                         'es': ('parques-granjas-naturaleza', 'Parques, zonas de juego, granjas y naturaleza'),
                         'it': ('parchi-fattorie-natura', 'Parchi, aree gioco, fattorie e natura'),
                         'ru': ('parki-ploshchadki-fermy', 'Парки, детские площадки, фермы и природа')}),
 'museum': ('#7b61e0', {'en': ('museums', 'Museums and workshops for kids'),
                        'fr': ('musees', 'Musées et ateliers pour enfants'),
                        'de': ('museen', 'Museen und Workshops für Kinder'),
                        'lb': ('museeen', 'Muséeën an Atelieren fir Kanner'),
                        'pt': ('museus', 'Museus e oficinas para crianças'),
                        'es': ('museos', 'Museos y talleres para niños'),
                        'it': ('musei', 'Musei e laboratori per bambini'),
                        'ru': ('muzei', 'Музеи и мастер-классы для детей')}),
 'music': ('#7b61e0', {'en': ('shows-concerts', 'Shows, concerts and cinema for kids'),
                       'fr': ('spectacles-concerts', 'Spectacles, concerts et cinéma pour enfants'),
                       'de': ('theater-konzerte', 'Theater, Konzerte und Kino für Kinder'),
                       'lb': ('spektakelen-concerten', 'Spektakelen, Concerten a Kino fir Kanner'),
                       'pt': ('espetaculos-concertos', 'Espetáculos, concertos e cinema para crianças'),
                       'es': ('espectaculos-conciertos', 'Espectáculos, conciertos y cine para niños'),
                       'it': ('spettacoli-concerti', 'Spettacoli, concerti e cinema per bambini'),
                       'ru': ('spektakli-kontserty', 'Спектакли, концерты и кино для детей')}),
 'library': ('#7b61e0', {'en': ('libraries-story-time', 'Libraries and story time'),
                         'fr': ('bibliotheques', 'Bibliothèques et heures du conte'),
                         'de': ('bibliotheken', 'Bibliotheken und Vorlesestunden'),
                         'lb': ('bibliothéiken', 'Bibliothéiken a Geschichtestonnen'),
                         'pt': ('bibliotecas', 'Bibliotecas e hora do conto'),
                         'es': ('bibliotecas', 'Bibliotecas y cuentacuentos'),
                         'it': ('biblioteche', 'Biblioteche e letture animate'),
                         'ru': ('biblioteki', 'Библиотеки и чтение сказок')}),
 'xmas': ('#7b61e0', {'en': ('christmas-markets', 'Christmas markets and winter fun'),
                      'fr': ('marches-de-noel', 'Marchés de Noël et animations d’hiver'),
                      'de': ('weihnachtsmaerkte', 'Weihnachtsmärkte und Winterspaß'),
                      'lb': ('chreschtmaert', 'Chrëschtmäert a Wanterspaass'),
                      'pt': ('mercados-de-natal', 'Mercados de Natal e diversão de inverno'),
                      'es': ('mercados-de-navidad', 'Mercados de Navidad y diversión de invierno'),
                      'it': ('mercatini-di-natale', 'Mercatini di Natale e divertimento invernale'),
                      'ru': ('rozhdestvenskie-yarmarki', 'Рождественские ярмарки и зимние развлечения')}),
 'party': ('#7b61e0', {'en': ('carnival-festivals', 'Carnival and family festivals'),
                       'fr': ('carnaval-fetes', 'Carnaval et fêtes familiales'),
                       'de': ('karneval-feste', 'Karneval und Familienfeste'),
                       'lb': ('fuesent-fester', 'Fuesent a Familljefester'),
                       'pt': ('carnaval-festas', 'Carnaval e festas em família'),
                       'es': ('carnaval-fiestas', 'Carnaval y fiestas en familia'),
                       'it': ('carnevale-feste', 'Carnevale e feste per famiglie'),
                       'ru': ('karnaval-prazdniki', 'Карнавал и семейные праздники')}),
 'fair': ('#7b61e0', {'en': ('fairs-flea-markets', 'Fairs and flea markets'),
                      'fr': ('foires-brocantes', 'Foires et brocantes'),
                      'de': ('messen-floh-maerkte', 'Messen und Flohmärkte'),
                      'lb': ('foiren-flomaert', 'Foiren a Flomaarten'),
                      'pt': ('feiras-feiras-da-ladra', 'Feiras e feiras da ladra'),
                      'es': ('ferias-mercadillos', 'Ferias y mercadillos'),
                      'it': ('fiere-mercatini', 'Fiere e mercatini delle pulci'),
                      'ru': ('yarmarki-bloshinye-rynki', 'Ярмарки и блошиные рынки')}),
 'swim': ('#0a96d6', {'en': ('swimming-pools', 'Swimming pools and baby swimming'),
                      'fr': ('piscines', 'Piscines et bébés nageurs'),
                      'de': ('schwimmbaeder', 'Schwimmbäder und Babyschwimmen'),
                      'lb': ('schwemmen', 'Schwämme a Bëbeeschwammen'),
                      'pt': ('piscinas', 'Piscinas e natação para bebés'),
                      'es': ('piscinas', 'Piscinas y natación para bebés'),
                      'it': ('piscine', 'Piscine e nuoto per bebè'),
                      'ru': ('basseyny', 'Бассейны и плавание для малышей')}),
 'sport': ('#0a96d6', {'en': ('climbing-sport', 'Climbing, ice rinks and sport'),
                       'fr': ('escalade-sport', 'Escalade, patinoires et sport'),
                       'de': ('klettern-sport', 'Klettern, Eislaufen und Sport'),
                       'lb': ('kloteren-sport', 'Kloteren, Äispisten a Sport'),
                       'pt': ('escalada-desporto', 'Escalada, pistas de gelo e desporto'),
                       'es': ('escalada-deporte', 'Escalada, pistas de hielo y deporte'),
                       'it': ('arrampicata-sport', 'Arrampicata, piste di pattinaggio e sport'),
                       'ru': ('skalolazanie-sport', 'Скалолазание, катки и спорт')}),
 'shopping': ('#5c6b7a', {'en': ('shopping-centres', 'Shopping centres'),
                          'fr': ('centres-commerciaux', 'Centres commerciaux'),
                          'de': ('einkaufszentren', 'Einkaufszentren'),
                          'lb': ('akafszentren', 'Akafszentren'),
                          'pt': ('centros-comerciais', 'Centros comerciais'),
                          'es': ('centros-comerciales', 'Centros comerciales'),
                          'it': ('centri-commerciali', 'Centri commerciali'),
                          'ru': ('torgovye-tsentry', 'Торговые центры')}),
}
CAT_ORDER = ['parents', 'play', 'swim', 'animals', 'museum', 'music', 'library', 'sport', 'xmas', 'party', 'fair', 'shopping']
LISTS = {  # id -> slug and name per language
 'weekend': {'en': ('this-weekend', 'Things to do with kids this weekend'), 'fr': ('ce-week-end', 'Que faire avec les enfants ce week-end'),
             'de': ('dieses-wochenende', 'Was mit Kindern am Wochenende machen'), 'lb': ('dese-weekend', 'Wat mat Kanner dëse Weekend maachen'), 'pt': ('este-fim-de-semana', 'O que fazer com crianças este fim de semana'),
             'es': ('este-fin-de-semana', 'Qué hacer con niños este fin de semana'),
             'it': ('questo-weekend', 'Cosa fare con i bambini questo weekend'),
             'ru': ('eti-vyhodnye', 'Куда пойти с детьми в эти выходные')},
 'rainy': {'en': ('rainy-day-indoor', 'Rainy day: indoor things to do with kids'), 'fr': ('jour-de-pluie', 'Jour de pluie : activités en intérieur avec les enfants'),
           'de': ('regentag-drinnen', 'Regentag: drinnen mit Kindern'), 'lb': ('reendag-bannen', 'Reendag: bannen mat Kanner'), 'pt': ('dia-de-chuva', 'Dia de chuva: atividades em espaços cobertos com crianças'),
           'es': ('dia-de-lluvia', 'Día de lluvia: planes a cubierto con niños'),
           'it': ('giorno-di-pioggia', 'Giorno di pioggia: attività al coperto con i bambini'),
           'ru': ('dozhdlivyy-den', 'Дождливый день: чем заняться с детьми в помещении')},
 'free': {'en': ('free', 'Free things to do with kids'), 'fr': ('gratuit', 'Sorties gratuites avec les enfants'),
          'de': ('kostenlos', 'Kostenlos mit Kindern unterwegs'), 'lb': ('gratis', 'Gratis mat Kanner ënnerwee'), 'pt': ('gratis', 'Atividades gratuitas com crianças'),
          'es': ('gratis', 'Planes gratis con niños'),
          'it': ('gratis', 'Attività gratuite con i bambini'),
          'ru': ('besplatno', 'Бесплатно с детьми')},
 'babies': {'en': ('babies-toddlers', 'Activities for babies and toddlers'), 'fr': ('bebes-tout-petits', 'Activités pour bébés et tout-petits'),
            'de': ('babys-kleinkinder', 'Aktivitäten für Babys und Kleinkinder'), 'lb': ('bebeeen-kleng-kanner', 'Aktivitéite fir Bëbeeën a kleng Kanner'), 'pt': ('bebes-criancas-pequenas', 'Atividades para bebés e crianças pequenas'),
            'es': ('bebes-ninos-pequenos', 'Actividades para bebés y niños pequeños'),
            'it': ('bebe-bimbi-piccoli', 'Attività per bebè e bimbi piccoli'),
            'ru': ('dlya-malyshey', 'Занятия для младенцев и малышей')},
 'older': {'en': ('older-kids', 'Things to do with older kids (6 to 16)'), 'fr': ('grands-enfants', 'Sorties pour les plus grands (6 à 16 ans)'),
           'de': ('aeltere-kinder', 'Ausflüge mit älteren Kindern (6 bis 16)'), 'lb': ('mei-grouss-kanner', 'Fir méi grouss Kanner (6 bis 16 Joer)'), 'pt': ('criancas-mais-velhas', 'Atividades para crianças mais velhas (6 a 16 anos)'),
           'es': ('ninos-mayores', 'Planes con niños mayores (6 a 16 años)'),
           'it': ('bambini-piu-grandi', 'Attività per bambini più grandi (6-16 anni)'),
           'ru': ('deti-postarshe', 'Для детей постарше (6–16 лет)')},
 'outdoors': {'en': ('outdoors', 'Outdoor ideas with kids'), 'fr': ('plein-air', 'Idées en plein air avec les enfants'),
              'de': ('draussen', 'Draußen mit Kindern'), 'lb': ('dobaussen', 'Dobaussen mat Kanner'), 'pt': ('ao-ar-livre', 'Ideias ao ar livre com crianças'),
              'es': ('al-aire-libre', 'Ideas al aire libre con niños'),
              'it': ('all-aperto', 'Idee all’aperto con i bambini'),
              'ru': ('na-svezhem-vozduhe', 'Идеи на свежем воздухе с детьми')},
}
LIST_ORDER = ['weekend', 'rainy', 'free', 'babies', 'older', 'outdoors']
OLDER_SUBS = {'bowling', 'laser game', 'minigolf', 'escape room', 'skatepark', 'karting', 'arcade games', 'climbing', 'trampoline park', 'ice rink', 'immersive games'}
LUXCITY = {'en': 'Luxembourg City', 'fr': 'Luxembourg-Ville', 'de': 'Luxemburg-Stadt', 'lb': 'Stad Lëtzebuerg', 'pt': 'Cidade do Luxemburgo', 'es': 'Ciudad de Luxemburgo', 'it': 'Lussemburgo città', 'ru': 'Город Люксембург'}
COUNTRY = {'DE': {'en': 'Germany', 'fr': 'Allemagne', 'de': 'Deutschland', 'lb': 'Däitschland', 'pt': 'Alemanha', 'es': 'Alemania', 'it': 'Germania', 'ru': 'Германия'},
           'BE': {'en': 'Belgium', 'fr': 'Belgique', 'de': 'Belgien', 'lb': 'Belsch', 'pt': 'Bélgica', 'es': 'Bélgica', 'it': 'Belgio', 'ru': 'Бельгия'},
           'FR': {'en': 'France', 'fr': 'France', 'de': 'Frankreich', 'lb': 'Frankräich', 'pt': 'França', 'es': 'Francia', 'it': 'Francia', 'ru': 'Франция'}}
WD = {'en': 'Mon Tue Wed Thu Fri Sat Sun', 'fr': 'lun. mar. mer. jeu. ven. sam. dim.', 'de': 'Mo. Di. Mi. Do. Fr. Sa. So.', 'lb': 'Méi. Dën. Mët. Don. Fre. Sam. Son.',
      'pt': 'seg. ter. qua. qui. sex. sáb. dom.',
      'es': 'lun. mar. mié. jue. vie. sáb. dom.',
      'it': 'lun. mar. mer. gio. ven. sab. dom.',
      'ru': 'пн вт ср чт пт сб вс'}
WDL = {'en': 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday', 'fr': 'lundi mardi mercredi jeudi vendredi samedi dimanche',
       'de': 'Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag', 'lb': 'Méindeg Dënschdeg Mëttwoch Donneschdeg Freideg Samschdeg Sonndeg',
       'pt': 'segunda-feira terça-feira quarta-feira quinta-feira sexta-feira sábado domingo',
       'es': 'lunes martes miércoles jueves viernes sábado domingo',
       'it': 'lunedì martedì mercoledì giovedì venerdì sabato domenica',
       'ru': 'понедельник вторник среда четверг пятница суббота воскресенье'}
MO = {'en': 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec', 'fr': 'janv. févr. mars avr. mai juin juil. août sept. oct. nov. déc.',
      'de': 'Jan. Feb. März Apr. Mai Juni Juli Aug. Sep. Okt. Nov. Dez.', 'lb': 'Jan. Feb. Mäe. Abr. Mee Juni Juli Aug. Sep. Okt. Nov. Dez.',
      'pt': 'jan. fev. mar. abr. mai. jun. jul. ago. set. out. nov. dez.',
      'es': 'ene. feb. mar. abr. may. jun. jul. ago. sept. oct. nov. dic.',
      'it': 'gen. feb. mar. apr. mag. giu. lug. ago. set. ott. nov. dic.',
      'ru': 'янв. февр. марта апр. мая июня июля авг. сент. окт. нояб. дек.'}
MOL = {'en': 'January February March April May June July August September October November December',
       'fr': 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre',
       'de': 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember',
       'lb': 'Januar Februar Mäerz Abrëll Mee Juni Juli August September Oktober November Dezember',
       'pt': 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro',
       'es': 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre',
       'it': 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre',
       'ru': 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'}

S = {
 'en': dict(q6='What can older kids (6 to 16) do in Luxembourg?', a6='{n} places and events suit children aged 6 and over, for example {ex}. Bowling, minigolf, laser game, escape rooms, climbing walls and ice rinks are all on the list.', withKids='with kids in Luxembourg', olderL='Bowling, laser game, minigolf, escape rooms, climbing and skateparks, plus workshops, shows and events for children aged 6 and over in the next 30 days.', brand='Luxembourg with kids', home='Things to do with kids', hubT='Things to do with kids in Luxembourg',
   hubD='Family outings in Luxembourg for babies, toddlers and children: {p} places and {e} events in the next 30 days, from playgroups and swimming pools to museums, farms and Christmas markets. Updated {d}.',
   hubL='{p} places to go and {e} family events in the next 30 days, from playgroups and baby swimming to museums, farms and Christmas markets. Every listing links to its official page.',
   openMap='Open the map', onMap='Show on the map with travel time from home', upd='Updated {d}', updL='Listings updated {d}',
   wk='This weekend', byType='Browse by type of activity', ideas='Ideas for every day', byTown='Browse by town', faq='Questions parents ask',
   evs='Upcoming events', pls='Places to go', allOnMap='See everything on the map, filtered by your child’s age and how far you want to travel.',
   when='When', where='Where', price='Price', age='Age', type='Type', hours='Opening hours', dates='Dates', more='and {n} more dates', org='Organiser',
   ein='Indoor', eout='Outdoor', page='Official event page', site='Official website', check='Always check the official page before you go: times and prices can change.',
   allAges='All ages', mos='months', yrs='years', to='to', plus='and up', every='every', moreIn='More: {x}', moreTown='More in {x}', places='places', events='events',
   catT='{x} in Luxembourg', catD='{x} for families in Luxembourg: {n} places and upcoming events with dates, prices and ages. Updated {d}.',
   townT='Things to do with kids in {x}', townD='Family activities in {x}: {n} places and upcoming events with dates, prices and ages. Updated {d}.',
   listD='{x} in Luxembourg: {n} ideas with dates, prices and ages. Updated {d}.', actD='{t} in {town}: {when}. {price}. Ages {age}.',
   wkL='Saturday and Sunday, {r}. Events first, then places that are open at the weekend.', wkLsun='Today, {r}. Events first, then places that are open today.',
   alsoOpen='Also open', noEv='No events listed for these dates yet.', rainyL='Indoor places and indoor events in the next two weeks.',
   freeL='Free places and free events in the next 30 days. Some need registration: check the official page.', babiesL='Events and places made for children under 6, many from birth, in the next 30 days.',
   outL='Parks, playgrounds, farms and outdoor events in the next 30 days.', foot='Listings come from public event agendas and official venue websites; always check the official page before you go.',
   legal='Legal notice', privacy='Privacy', langName='English',
   q1='What can we do with kids in Luxembourg this weekend?', a1='{r}: {n} family events are listed, for example {ex}. Indoor play centres, pools and museums are open too.',
   a1none='No family events are listed for {r} yet. Indoor play centres, pools and museums are open: see the lists below.',
   q2='Where can children play indoors on a rainy day in Luxembourg?', a2='Indoor play centres and trampoline parks such as {ex}, plus {sw} swimming pools and {mu} museums. See the rainy day list.',
   q3='What is free for kids in Luxembourg?', a3='{n} free places and events are listed in the next 30 days, for example {ex}. Some need registration.',
   q4='What can I do with a baby or toddler in Luxembourg?', a4='{n} playgroups, baby classes and parent meetups are listed in the next 30 days, for example {ex}. Most parks, pools and museums welcome babies too.',
   q5='How up to date are these listings?', a5='The pages are rebuilt every day and past events drop off automatically. Listings were last updated on {d}. Always check the official page before you go.'),
 'fr': dict(q6='Que faire avec des enfants plus grands (6 à 16 ans) au Luxembourg ?', a6='{n} lieux et événements conviennent aux enfants de 6 ans et plus, par exemple {ex}. Bowling, minigolf, laser game, escape games, murs d’escalade et patinoires figurent dans la liste.', withKids='avec enfants au Luxembourg', olderL='Bowling, laser game, minigolf, escape games, escalade et skateparks, ainsi que des ateliers, spectacles et événements pour les enfants de 6 ans et plus dans les 30 prochains jours.', brand='Luxembourg with kids', home='Sorties en famille', hubT='Que faire avec des enfants au Luxembourg',
   hubD='Sorties en famille au Luxembourg pour bébés, tout-petits et enfants : {p} lieux et {e} événements dans les 30 prochains jours, des groupes de jeu et piscines aux musées, fermes et marchés de Noël. Mis à jour le {d}.',
   hubL='{p} lieux à visiter et {e} événements en famille dans les 30 prochains jours, des groupes de jeu et bébés nageurs aux musées, fermes et marchés de Noël. Chaque fiche renvoie à sa page officielle.',
   openMap='Ouvrir la carte', onMap='Voir sur la carte avec le temps de trajet', upd='Mis à jour le {d}', updL='Fiches mises à jour le {d}',
   wk='Ce week-end', byType='Par type d’activité', ideas='Idées pour tous les jours', byTown='Par commune', faq='Questions des parents',
   evs='Événements à venir', pls='Lieux à visiter', allOnMap='Tout voir sur la carte, filtré selon l’âge de votre enfant et la distance.',
   when='Quand', where='Où', price='Prix', age='Âge', type='Type', hours='Horaires', dates='Dates', more='et {n} autres dates', org='Organisateur',
   ein='Intérieur', eout='Extérieur', page='Page officielle de l’événement', site='Site officiel', check='Vérifiez toujours la page officielle avant de partir : horaires et prix peuvent changer.',
   allAges='Tous âges', mos='mois', yrs='ans', to='à', plus='et plus', every='chaque', moreIn='Plus : {x}', moreTown='Plus à {x}', places='lieux', events='événements',
   catT='{x} au Luxembourg', catD='{x} en famille au Luxembourg : {n} lieux et événements avec dates, prix et âges. Mis à jour le {d}.',
   townT='Que faire avec des enfants à {x}', townD='Activités en famille à {x} : {n} lieux et événements avec dates, prix et âges. Mis à jour le {d}.',
   listD='{x} au Luxembourg : {n} idées avec dates, prix et âges. Mis à jour le {d}.', actD='{t} à {town} : {when}. {price}. Âge : {age}.',
   wkL='Samedi et dimanche, {r}. Les événements d’abord, puis les lieux ouverts le week-end.', wkLsun='Aujourd’hui, {r}. Les événements d’abord, puis les lieux ouverts aujourd’hui.',
   alsoOpen='Également ouverts', noEv='Aucun événement annoncé pour ces dates pour l’instant.', rainyL='Lieux couverts et événements en intérieur dans les deux prochaines semaines.',
   freeL='Lieux et événements gratuits dans les 30 prochains jours. Certains demandent une inscription : voir la page officielle.', babiesL='Événements et lieux pensés pour les moins de 6 ans, souvent dès la naissance, dans les 30 prochains jours.',
   outL='Parcs, aires de jeux, fermes et événements en plein air dans les 30 prochains jours.', foot='Les fiches proviennent d’agendas publics et des sites officiels des lieux ; vérifiez toujours la page officielle avant de partir.',
   legal='Mentions légales', privacy='Confidentialité', langName='Français',
   q1='Que faire avec des enfants au Luxembourg ce week-end ?', a1='{r} : {n} événements en famille sont annoncés, par exemple {ex}. Les aires de jeux couvertes, piscines et musées sont aussi ouverts.',
   a1none='Aucun événement en famille n’est encore annoncé pour {r}. Aires de jeux couvertes, piscines et musées sont ouverts : voir les listes ci-dessous.',
   q2='Où jouer en intérieur avec des enfants quand il pleut au Luxembourg ?', a2='Aires de jeux couvertes et trampolines comme {ex}, ainsi que {sw} piscines et {mu} musées. Voir la liste jour de pluie.',
   q3='Que faire gratuitement avec des enfants au Luxembourg ?', a3='{n} lieux et événements gratuits sont annoncés dans les 30 prochains jours, par exemple {ex}. Certains demandent une inscription.',
   q4='Que faire avec un bébé ou un tout-petit au Luxembourg ?', a4='{n} groupes de jeu, cours bébé et rencontres de parents sont annoncés dans les 30 prochains jours, par exemple {ex}. La plupart des parcs, piscines et musées accueillent aussi les bébés.',
   q5='Ces informations sont-elles à jour ?', a5='Les pages sont régénérées chaque jour et les événements passés disparaissent automatiquement. Dernière mise à jour des fiches : {d}. Vérifiez toujours la page officielle avant de partir.'),
 'de': dict(q6='Was können ältere Kinder (6 bis 16) in Luxemburg unternehmen?', a6='{n} Orte und Veranstaltungen passen für Kinder ab 6 Jahren, zum Beispiel {ex}. Bowling, Minigolf, Lasertag, Escape Rooms, Kletterwände und Eisbahnen sind dabei.', withKids='mit Kindern in Luxemburg', olderL='Bowling, Lasertag, Minigolf, Escape Rooms, Klettern und Skateparks, dazu Workshops, Shows und Veranstaltungen für Kinder ab 6 Jahren in den nächsten 30 Tagen.', brand='Luxembourg with kids', home='Ausflüge mit Kindern', hubT='Was mit Kindern in Luxemburg unternehmen',
   hubD='Familienausflüge in Luxemburg für Babys, Kleinkinder und Kinder: {p} Orte und {e} Veranstaltungen in den nächsten 30 Tagen, von Spielgruppen und Schwimmbädern bis zu Museen, Bauernhöfen und Weihnachtsmärkten. Aktualisiert am {d}.',
   hubL='{p} Ausflugsziele und {e} Familienveranstaltungen in den nächsten 30 Tagen, von Spielgruppen und Babyschwimmen bis zu Museen, Bauernhöfen und Weihnachtsmärkten. Jeder Eintrag verlinkt die offizielle Seite.',
   openMap='Karte öffnen', onMap='Auf der Karte zeigen, mit Fahrzeit ab Zuhause', upd='Aktualisiert am {d}', updL='Einträge aktualisiert am {d}',
   wk='Dieses Wochenende', byType='Nach Art der Aktivität', ideas='Ideen für jeden Tag', byTown='Nach Ort', faq='Häufige Fragen von Eltern',
   evs='Kommende Veranstaltungen', pls='Ausflugsziele', allOnMap='Alles auf der Karte sehen, gefiltert nach Alter deines Kindes und Fahrzeit.',
   when='Wann', where='Wo', price='Preis', age='Alter', type='Art', hours='Öffnungszeiten', dates='Termine', more='und {n} weitere Termine', org='Veranstalter',
   ein='Drinnen', eout='Draußen', page='Offizielle Veranstaltungsseite', site='Offizielle Webseite', check='Bitte vor dem Besuch immer die offizielle Seite prüfen: Zeiten und Preise können sich ändern.',
   allAges='Alle Altersgruppen', mos='Monate', yrs='Jahre', to='bis', plus='und älter', every='jeden', moreIn='Mehr: {x}', moreTown='Mehr in {x}', places='Orte', events='Veranstaltungen',
   catT='{x} in Luxemburg', catD='{x} für Familien in Luxemburg: {n} Orte und Veranstaltungen mit Terminen, Preisen und Alter. Aktualisiert am {d}.',
   townT='Mit Kindern in {x}', townD='Familienaktivitäten in {x}: {n} Orte und Veranstaltungen mit Terminen, Preisen und Alter. Aktualisiert am {d}.',
   listD='{x} in Luxemburg: {n} Ideen mit Terminen, Preisen und Alter. Aktualisiert am {d}.', actD='{t} in {town}: {when}. {price}. Alter: {age}.',
   wkL='Samstag und Sonntag, {r}. Zuerst Veranstaltungen, dann Orte, die am Wochenende geöffnet sind.', wkLsun='Heute, {r}. Zuerst Veranstaltungen, dann Orte, die heute geöffnet sind.',
   alsoOpen='Auch geöffnet', noEv='Für diese Tage sind noch keine Veranstaltungen eingetragen.', rainyL='Indoor-Orte und Veranstaltungen drinnen in den nächsten zwei Wochen.',
   freeL='Kostenlose Orte und Veranstaltungen in den nächsten 30 Tagen. Manche brauchen eine Anmeldung: siehe offizielle Seite.', babiesL='Veranstaltungen und Orte für Kinder unter 6 Jahren, oft ab Geburt, in den nächsten 30 Tagen.',
   outL='Parks, Spielplätze, Bauernhöfe und Veranstaltungen draußen in den nächsten 30 Tagen.', foot='Die Einträge stammen aus öffentlichen Veranstaltungskalendern und offiziellen Websites der Orte; bitte vor dem Besuch immer die offizielle Seite prüfen.',
   legal='Impressum', privacy='Datenschutz', langName='Deutsch',
   q1='Was kann man dieses Wochenende mit Kindern in Luxemburg machen?', a1='{r}: {n} Familienveranstaltungen sind eingetragen, zum Beispiel {ex}. Indoor-Spielplätze, Schwimmbäder und Museen sind auch geöffnet.',
   a1none='Für {r} sind noch keine Familienveranstaltungen eingetragen. Indoor-Spielplätze, Schwimmbäder und Museen sind geöffnet: siehe Listen unten.',
   q2='Wo können Kinder in Luxemburg bei Regen drinnen spielen?', a2='Indoor-Spielplätze und Trampolinparks wie {ex}, dazu {sw} Schwimmbäder und {mu} Museen. Siehe die Regentag-Liste.',
   q3='Was ist für Kinder in Luxemburg kostenlos?', a3='{n} kostenlose Orte und Veranstaltungen sind in den nächsten 30 Tagen eingetragen, zum Beispiel {ex}. Manche brauchen eine Anmeldung.',
   q4='Was kann man mit Baby oder Kleinkind in Luxemburg machen?', a4='{n} Spielgruppen, Babykurse und Elterntreffs sind in den nächsten 30 Tagen eingetragen, zum Beispiel {ex}. Die meisten Parks, Schwimmbäder und Museen sind auch für Babys offen.',
   q5='Wie aktuell sind die Einträge?', a5='Die Seiten werden täglich neu erstellt, vergangene Veranstaltungen fallen automatisch weg. Letzte Aktualisierung der Einträge: {d}. Bitte vor dem Besuch immer die offizielle Seite prüfen.'),
 'lb': dict(q6='Wat kënne méi grouss Kanner (6 bis 16) zu Lëtzebuerg maachen?', a6='{n} Plazen an Evenementer passe fir Kanner vu 6 Joer un, zum Beispill {ex}. Bowling, Minigolf, Laser Game, Escape Rooms, Klammmaueren an Äisbunne sinn op der Lëscht.', withKids='mat Kanner zu Lëtzebuerg', olderL='Bowling, Laser Game, Minigolf, Escape Rooms, Klammen a Skateparken, an och Atelieren, Spectacler an Evenementer fir Kanner vu 6 Joer un an den nächsten 30 Deeg.', brand='Luxembourg with kids', home='Mat Kanner ënnerwee', hubT='Wat mat Kanner zu Lëtzebuerg maachen',
   hubD='Ausflich mat der Famill zu Lëtzebuerg fir Bëbeeën, kleng Kanner a Kanner: {p} Plazen an {e} Evenementer an den nächsten 30 Deeg, vu Spillgruppen a Schwämmen bis Muséeën, Bauerenhäff a Chrëschtmäert. Aktualiséiert den {d}.',
   hubL='{p} Plazen an {e} Familljenevenementer an den nächsten 30 Deeg, vu Spillgruppen a Bëbeeschwammen bis Muséeën, Bauerenhäff a Chrëschtmäert. All Agank verlinkt op seng offiziell Säit.',
   openMap='Kaart opmaachen', onMap='Op der Kaart weisen, mat der Reeszäit vun doheem', upd='Aktualiséiert den {d}', updL='Agäng aktualiséiert den {d}',
   wk='Dëse Weekend', byType='No Aart vun Aktivitéit', ideas='Iddie fir all Dag', byTown='No Uertschaft', faq='Froen, déi Elteren stellen',
   evs='Nächst Evenementer', pls='Plazen', allOnMap='Alles op der Kaart gesinn, gefiltert nom Alter vun dengem Kand an der Reeszäit.',
   when='Wéini', where='Wou', price='Präis', age='Alter', type='Aart', hours='Öffnungszäiten', dates='Datumer', more='an {n} aner Datumer', org='Organisateur',
   ein='Bannen', eout='Dobaussen', page='Offiziell Säit vum Evenement', site='Offiziell Websäit', check='Kuckt ëmmer op déi offiziell Säit, ier Dir lass gitt: Zäiten a Präisser kënne sech änneren.',
   allAges='All Alter', mos='Méint', yrs='Joer', to='bis', plus='a méi', every='all', moreIn='Méi: {x}', moreTown='Méi zu {x}', places='Plazen', events='Evenementer',
   catT='{x} zu Lëtzebuerg', catD='{x} fir Famillen zu Lëtzebuerg: {n} Plazen an Evenementer mat Datumer, Präisser an Alter. Aktualiséiert den {d}.',
   townT='Mat Kanner zu {x}', townD='Aktivitéite fir Famillen zu {x}: {n} Plazen an Evenementer mat Datumer, Präisser an Alter. Aktualiséiert den {d}.',
   listD='{x} zu Lëtzebuerg: {n} Iddien mat Datumer, Präisser an Alter. Aktualiséiert den {d}.', actD='{t} zu {town}: {when}. {price}. Alter: {age}.',
   wkL='Samschdeg a Sonndeg, {r}. Fir d’éischt Evenementer, duerno Plazen, déi um Weekend op sinn.', wkLsun='Haut, {r}. Fir d’éischt Evenementer, duerno Plazen, déi haut op sinn.',
   alsoOpen='Och op', noEv='Fir dës Deeg sinn nach keng Evenementer agedroen.', rainyL='Plazen a Evenementer bannen an den nächsten zwou Wochen.',
   freeL='Gratis Plazen an Evenementer an den nächsten 30 Deeg. Verschiddener brauchen eng Umeldung: kuckt déi offiziell Säit.', babiesL='Evenementer a Plaze fir Kanner ënner 6 Joer, dacks vun der Gebuert un, an den nächsten 30 Deeg.',
   outL='Parken, Spillplazen, Bauerenhäff an Evenementer dobaussen an den nächsten 30 Deeg.', foot='D’Agäng kommen aus ëffentlechen Agendaen an offiziellen Websäite vun de Plazen; kuckt ëmmer op déi offiziell Säit, ier Dir lass gitt.',
   legal='Impressum', privacy='Dateschutz', langName='Lëtzebuergesch',
   q1='Wat kann ee mat Kanner dëse Weekend zu Lëtzebuerg maachen?', a1='{r}: {n} Familljenevenementer sinn agedroen, zum Beispill {ex}. Indoor-Spillplazen, Schwämmen a Muséeën sinn och op.',
   a1none='Fir {r} sinn nach keng Familljenevenementer agedroen. Indoor-Spillplazen, Schwämmen a Muséeën sinn op: kuckt d’Lëschten ënnendrënner.',
   q2='Wou kënne Kanner zu Lëtzebuerg bannen spillen, wann et reent?', a2='Indoor-Spillplazen an Trampolinsparke wéi {ex}, dobäi {sw} Schwämmen an {mu} Muséeën. Kuckt d’Reendag-Lëscht.',
   q3='Wat ass fir Kanner zu Lëtzebuerg gratis?', a3='{n} gratis Plazen an Evenementer sinn an den nächsten 30 Deeg agedroen, zum Beispill {ex}. Verschiddener brauchen eng Umeldung.',
   q4='Wat kann ee mat engem Bëbee oder klenge Kand zu Lëtzebuerg maachen?', a4='{n} Spillgruppen, Bëbeecoursen an Elterentreffen sinn an den nächsten 30 Deeg agedroen, zum Beispill {ex}. Déi meescht Parken, Schwämmen a Muséeë sinn och fir Bëbeeën.',
   q5='Wéi aktuell sinn dës Agäng?', a5='D’Säite ginn all Dag nei gemaach, an eriwwer Evenementer falen automatesch ewech. Lescht Aktualiséierung vun den Agäng: {d}. Kuckt ëmmer op déi offiziell Säit, ier Dir lass gitt.'),
 'pt': dict(q6='O que podem fazer crianças mais velhas (6 a 16 anos) no Luxemburgo?', a6='{n} locais e eventos são indicados para crianças a partir dos 6 anos, por exemplo {ex}. Bowling, minigolfe, laser game, escape rooms, paredes de escalada e pistas de gelo estão na lista.', withKids='com crianças no Luxemburgo', olderL='Bowling, laser game, minigolfe, escape rooms, escalada e skateparks, além de oficinas, espetáculos e eventos para crianças a partir dos 6 anos nos próximos 30 dias.', brand='Luxembourg with kids', home='Passeios com crianças', hubT='O que fazer com crianças no Luxemburgo',
   hubD='Passeios em família no Luxemburgo para bebés, crianças pequenas e crianças: {p} locais e {e} eventos nos próximos 30 dias, de grupos de brincadeira e piscinas a museus, quintas e mercados de Natal. Atualizado a {d}.',
   hubL='{p} locais a visitar e {e} eventos para famílias nos próximos 30 dias, de grupos de brincadeira e natação para bebés a museus, quintas e mercados de Natal. Cada atividade tem ligação para a sua página oficial.',
   openMap='Abrir o mapa', onMap='Ver no mapa com o tempo de viagem a partir de casa', upd='Atualizado a {d}', updL='Atividades atualizadas a {d}',
   wk='Este fim de semana', byType='Por tipo de atividade', ideas='Ideias para todos os dias', byTown='Por localidade', faq='Perguntas dos pais',
   evs='Próximos eventos', pls='Locais a visitar', allOnMap='Ver tudo no mapa, filtrado pela idade do teu filho e pela distância que queres percorrer.',
   when='Quando', where='Onde', price='Preço', age='Idade', type='Tipo', hours='Horário', dates='Datas', more='e mais {n} datas', org='Organizador',
   ein='Interior', eout='Exterior', page='Página oficial do evento', site='Site oficial', check='Confirma sempre a página oficial antes de ir: horários e preços podem mudar.',
   allAges='Todas as idades', mos='meses', yrs='anos', to='a', plus='ou mais', every='todas as', moreIn='Mais: {x}', moreTown='Mais em {x}', places='locais', events='eventos',
   catT='{x} no Luxemburgo', catD='{x} para famílias no Luxemburgo: {n} locais e eventos com datas, preços e idades. Atualizado a {d}.',
   townT='O que fazer com crianças em {x}', townD='Atividades para famílias em {x}: {n} locais e eventos com datas, preços e idades. Atualizado a {d}.',
   listD='{x} no Luxemburgo: {n} ideias com datas, preços e idades. Atualizado a {d}.', actD='{t} em {town}: {when}. {price}. Idade: {age}.',
   wkL='Sábado e domingo, {r}. Primeiro os eventos, depois os locais abertos ao fim de semana.', wkLsun='Hoje, {r}. Primeiro os eventos, depois os locais abertos hoje.',
   alsoOpen='Também abertos', noEv='Ainda não há eventos anunciados para estas datas.', rainyL='Locais e eventos em espaços cobertos nas próximas duas semanas.',
   freeL='Locais e eventos gratuitos nos próximos 30 dias. Alguns exigem inscrição: vê a página oficial.', babiesL='Eventos e locais pensados para crianças com menos de 6 anos, muitos desde o nascimento, nos próximos 30 dias.',
   outL='Parques, parques infantis, quintas e eventos ao ar livre nos próximos 30 dias.', foot='As atividades vêm de agendas públicas e dos sites oficiais dos locais; confirma sempre a página oficial antes de ir.',
   legal='Informação legal', privacy='Privacidade', langName='Português',
   q1='O que fazer com crianças no Luxemburgo este fim de semana?', a1='{r}: há {n} eventos para famílias anunciados, por exemplo {ex}. Os parques infantis cobertos, as piscinas e os museus também estão abertos.',
   a1none='Ainda não há eventos para famílias anunciados para {r}. Os parques infantis cobertos, as piscinas e os museus estão abertos: vê as listas abaixo.',
   q2='Onde podem as crianças brincar num espaço coberto num dia de chuva no Luxemburgo?', a2='Parques infantis cobertos e parques de trampolins como {ex}, além de {sw} piscinas e {mu} museus. Vê a lista para dias de chuva.',
   q3='O que é gratuito para crianças no Luxemburgo?', a3='Há {n} locais e eventos gratuitos anunciados nos próximos 30 dias, por exemplo {ex}. Alguns exigem inscrição.',
   q4='O que posso fazer com um bebé ou uma criança pequena no Luxemburgo?', a4='Há {n} grupos de brincadeira, aulas para bebés e encontros de pais anunciados nos próximos 30 dias, por exemplo {ex}. A maioria dos parques, piscinas e museus também recebe bebés.',
   q5='Estas informações estão atualizadas?', a5='As páginas são refeitas todos os dias e os eventos passados desaparecem automaticamente. As atividades foram atualizadas pela última vez a {d}. Confirma sempre a página oficial antes de ir.'),
 'es': dict(q6='¿Qué pueden hacer los niños mayores (6 a 16 años) en Luxemburgo?', a6='{n} lugares y eventos son adecuados para niños a partir de 6 años, por ejemplo {ex}. En la lista hay bolos, minigolf, laser game, escape rooms, rocódromos y pistas de hielo.', withKids='con niños en Luxemburgo', olderL='Bolos, laser game, minigolf, escape rooms, escalada y skateparks, además de talleres, espectáculos y eventos para niños a partir de 6 años en los próximos 30 días.', brand='Luxembourg with kids', home='Planes con niños', hubT='Qué hacer con niños en Luxemburgo',
   hubD='Salidas en familia en Luxemburgo para bebés, niños pequeños y mayores: {p} lugares y {e} eventos en los próximos 30 días, desde grupos de juego y piscinas hasta museos, granjas y mercados de Navidad. Actualizado el {d}.',
   hubL='{p} lugares para visitar y {e} eventos familiares en los próximos 30 días, desde grupos de juego y natación para bebés hasta museos, granjas y mercados de Navidad. Cada actividad enlaza a su página oficial.',
   openMap='Abrir el mapa', onMap='Ver en el mapa con el tiempo de trayecto desde casa', upd='Actualizado el {d}', updL='Actividades actualizadas el {d}',
   wk='Este fin de semana', byType='Por tipo de actividad', ideas='Ideas para cada día', byTown='Por localidad', faq='Preguntas de los padres',
   evs='Próximos eventos', pls='Lugares para visitar', allOnMap='Ver todo en el mapa, filtrado por la edad de tu hijo y la distancia que quieras recorrer.',
   when='Cuándo', where='Dónde', price='Precio', age='Edad', type='Tipo', hours='Horario', dates='Fechas', more='y {n} fechas más', org='Organizador',
   ein='Interior', eout='Exterior', page='Página oficial del evento', site='Web oficial', check='Consulta siempre la página oficial antes de ir: los horarios y los precios pueden cambiar.',
   allAges='Todas las edades', mos='meses', yrs='años', to='a', plus='o más', every='cada', moreIn='Más: {x}', moreTown='Más en {x}', places='lugares', events='eventos',
   catT='{x} en Luxemburgo', catD='{x} para familias en Luxemburgo: {n} lugares y eventos con fechas, precios y edades. Actualizado el {d}.',
   townT='Qué hacer con niños en {x}', townD='Actividades en familia en {x}: {n} lugares y eventos con fechas, precios y edades. Actualizado el {d}.',
   listD='{x} en Luxemburgo: {n} ideas con fechas, precios y edades. Actualizado el {d}.', actD='{t} en {town}: {when}. {price}. Edad: {age}.',
   wkL='Sábado y domingo, {r}. Primero los eventos, después los lugares abiertos el fin de semana.', wkLsun='Hoy, {r}. Primero los eventos, después los lugares abiertos hoy.',
   alsoOpen='También abiertos', noEv='Todavía no hay eventos anunciados para estas fechas.', rainyL='Lugares y eventos a cubierto en las próximas dos semanas.',
   freeL='Lugares y eventos gratuitos en los próximos 30 días. Algunos requieren inscripción: consulta la página oficial.', babiesL='Eventos y lugares pensados para menores de 6 años, muchos desde el nacimiento, en los próximos 30 días.',
   outL='Parques, zonas de juego, granjas y eventos al aire libre en los próximos 30 días.', foot='Las actividades proceden de agendas públicas y de las webs oficiales de los lugares; consulta siempre la página oficial antes de ir.',
   legal='Aviso legal', privacy='Privacidad', langName='Español',
   q1='¿Qué hacer con niños en Luxemburgo este fin de semana?', a1='{r}: hay {n} eventos familiares anunciados, por ejemplo {ex}. Los parques infantiles cubiertos, las piscinas y los museos también están abiertos.',
   a1none='Todavía no hay eventos familiares anunciados para {r}. Los parques infantiles cubiertos, las piscinas y los museos están abiertos: mira las listas de abajo.',
   q2='¿Dónde pueden jugar los niños a cubierto un día de lluvia en Luxemburgo?', a2='Parques infantiles cubiertos y de camas elásticas como {ex}, además de {sw} piscinas y {mu} museos. Mira la lista para días de lluvia.',
   q3='¿Qué es gratis para los niños en Luxemburgo?', a3='Hay {n} lugares y eventos gratuitos en los próximos 30 días, por ejemplo {ex}. Algunos requieren inscripción.',
   q4='¿Qué puedo hacer con un bebé o un niño pequeño en Luxemburgo?', a4='Hay {n} grupos de juego, clases para bebés y encuentros de padres en los próximos 30 días, por ejemplo {ex}. La mayoría de parques, piscinas y museos también reciben a bebés.',
   q5='¿Está actualizada esta información?', a5='Las páginas se rehacen cada día y los eventos pasados desaparecen automáticamente. Las actividades se actualizaron por última vez el {d}. Consulta siempre la página oficial antes de ir.'),
 'it': dict(q6='Cosa possono fare i bambini più grandi (6-16 anni) in Lussemburgo?', a6='{n} luoghi ed eventi sono adatti ai bambini dai 6 anni in su, per esempio {ex}. Nella lista ci sono bowling, minigolf, laser game, escape room, pareti di arrampicata e piste di pattinaggio.', withKids='con bambini in Lussemburgo', olderL='Bowling, laser game, minigolf, escape room, arrampicata e skatepark, più laboratori, spettacoli ed eventi per bambini dai 6 anni in su nei prossimi 30 giorni.', brand='Luxembourg with kids', home='Attività con i bambini', hubT='Cosa fare con i bambini in Lussemburgo',
   hubD='Gite in famiglia in Lussemburgo per bebè, bimbi piccoli e bambini: {p} luoghi e {e} eventi nei prossimi 30 giorni, da gruppi di gioco e piscine a musei, fattorie e mercatini di Natale. Aggiornato il {d}.',
   hubL='{p} luoghi da visitare e {e} eventi per famiglie nei prossimi 30 giorni, da gruppi di gioco e nuoto per bebè a musei, fattorie e mercatini di Natale. Ogni attività rimanda alla sua pagina ufficiale.',
   openMap='Apri la mappa', onMap='Vedi sulla mappa con il tempo di viaggio da casa', upd='Aggiornato il {d}', updL='Attività aggiornate il {d}',
   wk='Questo weekend', byType='Per tipo di attività', ideas='Idee per ogni giorno', byTown='Per località', faq='Domande dei genitori',
   evs='Prossimi eventi', pls='Luoghi da visitare', allOnMap='Vedi tutto sulla mappa, filtrato per età di tuo figlio e distanza che vuoi percorrere.',
   when='Quando', where='Dove', price='Prezzo', age='Età', type='Tipo', hours='Orari', dates='Date', more='e altre {n} date', org='Organizzatore',
   ein='Al coperto', eout='All’aperto', page='Pagina ufficiale dell’evento', site='Sito ufficiale', check='Controlla sempre la pagina ufficiale prima di partire: orari e prezzi possono cambiare.',
   allAges='Tutte le età', mos='mesi', yrs='anni', to='a', plus='e oltre', every='ogni', moreIn='Altro: {x}', moreTown='Altro a {x}', places='luoghi', events='eventi',
   catT='{x} in Lussemburgo', catD='{x} per famiglie in Lussemburgo: {n} luoghi ed eventi con date, prezzi ed età. Aggiornato il {d}.',
   townT='Cosa fare con i bambini a {x}', townD='Attività per famiglie a {x}: {n} luoghi ed eventi con date, prezzi ed età. Aggiornato il {d}.',
   listD='{x} in Lussemburgo: {n} idee con date, prezzi ed età. Aggiornato il {d}.', actD='{t} a {town}: {when}. {price}. Età: {age}.',
   wkL='Sabato e domenica, {r}. Prima gli eventi, poi i luoghi aperti nel weekend.', wkLsun='Oggi, {r}. Prima gli eventi, poi i luoghi aperti oggi.',
   alsoOpen='Aperti anche', noEv='Non ci sono ancora eventi annunciati per queste date.', rainyL='Luoghi ed eventi al coperto nelle prossime due settimane.',
   freeL='Luoghi ed eventi gratuiti nei prossimi 30 giorni. Alcuni richiedono l’iscrizione: controlla la pagina ufficiale.', babiesL='Eventi e luoghi pensati per i bambini sotto i 6 anni, molti fin dalla nascita, nei prossimi 30 giorni.',
   outL='Parchi, aree gioco, fattorie ed eventi all’aperto nei prossimi 30 giorni.', foot='Le attività provengono da agende pubbliche e dai siti ufficiali dei luoghi; controlla sempre la pagina ufficiale prima di partire.',
   legal='Note legali', privacy='Privacy', langName='Italiano',
   q1='Cosa fare con i bambini in Lussemburgo questo weekend?', a1='{r}: sono in programma {n} eventi per famiglie, per esempio {ex}. Anche parchi gioco al coperto, piscine e musei sono aperti.',
   a1none='Non ci sono ancora eventi per famiglie annunciati per {r}. Parchi gioco al coperto, piscine e musei sono aperti: vedi le liste qui sotto.',
   q2='Dove possono giocare i bambini al coperto in un giorno di pioggia in Lussemburgo?', a2='Parchi gioco al coperto e parchi di trampolini come {ex}, più {sw} piscine e {mu} musei. Vedi la lista per i giorni di pioggia.',
   q3='Cosa è gratis per i bambini in Lussemburgo?', a3='Ci sono {n} luoghi ed eventi gratuiti nei prossimi 30 giorni, per esempio {ex}. Alcuni richiedono l’iscrizione.',
   q4='Cosa posso fare con un bebè o un bimbo piccolo in Lussemburgo?', a4='Ci sono {n} gruppi di gioco, corsi per bebè e incontri per genitori nei prossimi 30 giorni, per esempio {ex}. La maggior parte di parchi, piscine e musei accoglie anche i bebè.',
   q5='Quanto sono aggiornate queste informazioni?', a5='Le pagine vengono ricreate ogni giorno e gli eventi passati spariscono da soli. Le attività sono state aggiornate l’ultima volta il {d}. Controlla sempre la pagina ufficiale prima di partire.'),
 # Russian: town names keep their Latin spelling, so they follow a colon instead of taking a case ending; counts follow a colon too
 'ru': dict(q6='Чем заняться в Люксембурге с детьми постарше (6–16 лет)?', a6='Мест и событий для детей от 6 лет: {n}, например {ex}. В списке есть боулинг, мини-гольф, лазертаг, квесты, скалодромы и катки.', withKids='с детьми в Люксембурге', olderL='Боулинг, лазертаг, мини-гольф, квесты, скалолазание и скейтпарки, а также мастер-классы, спектакли и события для детей от 6 лет в ближайшие 30 дней.', brand='Luxembourg with kids', home='Куда пойти с детьми', hubT='Куда пойти с детьми в Люксембурге',
   hubD='Семейный досуг в Люксембурге для малышей и детей постарше. Мест: {p}, событий в ближайшие 30 дней: {e}. Игровые группы, бассейны, музеи, фермы и рождественские ярмарки. Обновлено {d}.',
   hubL='Мест, куда можно пойти: {p}. Семейных событий в ближайшие 30 дней: {e}. Игровые группы и плавание для малышей, музеи, фермы и рождественские ярмарки. В каждой карточке есть ссылка на официальную страницу.',
   openMap='Открыть карту', onMap='Показать на карте со временем в пути от дома', upd='Обновлено {d}', updL='Данные обновлены {d}',
   wk='Эти выходные', byType='По виду занятий', ideas='Идеи на каждый день', byTown='По городам', faq='Вопросы родителей',
   evs='Ближайшие события', pls='Куда пойти', allOnMap='Посмотреть всё на карте с учётом возраста ребёнка и расстояния, которое вы готовы проехать.',
   when='Когда', where='Где', price='Цена', age='Возраст', type='Тип', hours='Часы работы', dates='Даты', more='и ещё дат: {n}', org='Организатор',
   ein='В помещении', eout='На улице', page='Официальная страница события', site='Официальный сайт', check='Перед поездкой всегда проверяйте официальную страницу: время и цены могут измениться.',
   allAges='Любой возраст', mos='мес.', yrs='лет', to='–', plus='и старше', every='каждый', moreIn='Ещё: {x}', moreTown='Ещё рядом: {x}', places='места', events='события',
   catT='{x} в Люксембурге', catD='{x} для семей в Люксембурге. Мест и событий: {n}, с датами, ценами и возрастом. Обновлено {d}.',
   townT='Куда пойти с детьми: {x}', townD='Семейный досуг: {x}. Мест и событий: {n}, с датами, ценами и возрастом. Обновлено {d}.',
   listD='{x} в Люксембурге. Идей: {n}, с датами, ценами и возрастом. Обновлено {d}.', actD='{t}, {town}: {when}. {price}. Возраст: {age}.',
   wkL='Суббота и воскресенье, {r}. Сначала события, затем места, открытые в выходные.', wkLsun='Сегодня, {r}. Сначала события, затем места, открытые сегодня.',
   alsoOpen='Также открыто', noEv='На эти даты событий пока нет.', rainyL='Места и события в помещении на ближайшие две недели.',
   freeL='Бесплатные места и события в ближайшие 30 дней. Иногда нужна запись: проверяйте официальную страницу.', babiesL='События и места для детей до 6 лет, многие с самого рождения, в ближайшие 30 дней.',
   outL='Парки, детские площадки, фермы и события на свежем воздухе в ближайшие 30 дней.', foot='События и места взяты из открытых афиш и с официальных сайтов; перед поездкой всегда проверяйте официальную страницу.',
   legal='Правовая информация', privacy='Конфиденциальность', langName='Русский',
   q1='Куда пойти с детьми в Люксембурге в эти выходные?', a1='{r}. Семейных событий в афише: {n}, например {ex}. Крытые игровые площадки, бассейны и музеи тоже открыты.',
   a1none='На {r} семейных событий пока нет. Крытые игровые площадки, бассейны и музеи открыты: смотрите списки ниже.',
   q2='Где детям поиграть в помещении в дождливый день в Люксембурге?', a2='Крытые игровые площадки и батутные парки, например {ex}. Кроме того, бассейнов: {sw}, музеев: {mu}. Смотрите список для дождливого дня.',
   q3='Что бесплатно для детей в Люксембурге?', a3='Бесплатных мест и событий в ближайшие 30 дней: {n}, например {ex}. Иногда нужна запись.',
   q4='Чем заняться в Люксембурге с младенцем или малышом?', a4='Игровых групп, занятий для малышей и встреч родителей в ближайшие 30 дней: {n}, например {ex}. В большинстве парков, бассейнов и музеев рады и малышам.',
   q5='Насколько актуальны эти данные?', a5='Страницы обновляются каждый день, прошедшие события исчезают автоматически. Последнее обновление данных: {d}. Перед поездкой всегда проверяйте официальную страницу.'),
}

# ---------------------------------------------------------------- helpers
esc = lambda s: html.escape(str(s), quote=True)
# price not published: same words as BR[lang][4] in site/app.js
UNKP = {'en': 'Price on website', 'fr': 'Prix sur le site', 'de': 'Preis auf der Webseite', 'lb': 'Präis op der Websäit', 'pt': 'Preço no site', 'es': 'Precio en la web', 'it': 'Prezzo sul sito', 'ru': 'Цена на сайте'}
def L(lang, s):
    if s and s.lower() in ('check website', 'check prices on the website'):
        return UNKP[lang]
    return s if lang == 'en' or not s else TR[lang].get(s, s)
def slugify(s):
    s = unicodedata.normalize('NFKD', s.replace('’', '').replace("'", '')).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')[:70].strip('-') or 'x'
for c in CAT.values():  # slugs must be plain ascii
    for l in LANGS:
        c[1][l] = (slugify(c[1][l][0]), c[1][l][1])
def pdate(s):
    try:
        return dt.date.fromisoformat(s)
    except (TypeError, ValueError):
        return None
def fdate(d, lang, long=False, wd=True):
    w = (WDL if long else WD)[lang].split()[d.weekday()]
    m = (MOL if long else MO)[lang].split()[d.month - 1]
    if lang == 'en':
        return (w + ' ' if wd else '') + f'{d.day} {m}' + (f' {d.year}' if long else '')
    if lang == 'ru':  # суббота, 20 декабря 2026 года / сб, 20 дек.
        return (w + ', ' if wd else '') + f'{d.day} {m}' + (f' {d.year} года' if long else '')
    if lang in ('pt', 'es'):  # sábado, 20 de dezembro de 2026 / sáb. 20 dez.
        if long:
            return (w + ', ' if wd else '') + f'{d.day} de {m} de {d.year}'
        return (w + ' ' if wd else '') + f'{d.day} {m}'
    day = f'{d.day}.' if lang in ('de', 'lb') else str(d.day)
    return (w + ' ' if wd else '') + f'{day} {m}' + (f' {d.year}' if long else '')
def hm(t):
    m = re.search(r'(\d{1,2}):(\d{2})', t or '')
    return (int(m.group(1)), int(m.group(2))) if m else None
def times(t):
    """(start, end) of a session's time text, or None when it gives no clock time."""
    if not t:
        return None
    r = re.search(r'(\d{1,2}:\d{2})\s*to\s*(\d{1,2}:\d{2})', t)
    if r:
        return hm(r.group(1)), hm(r.group(2))
    a = hm(t)
    return (a, None) if a else None
def occurrences(x, a, b):
    """Dates in [a, b] on which item x takes place, with the session's time text."""
    out = []
    for s in x.get('s') or []:
        f, t = pdate(s.get('from')), pdate(s.get('to'))
        if not f or not t:
            continue
        exc = set(s.get('except') or [])
        dow = s.get('dow')  # JavaScript getDay numbers: 0 = Sunday
        d = max(f, a)
        while d <= min(t, b):
            if d.isoformat() not in exc and (dow is None or (d.isoweekday() % 7) in dow):
                out.append((d, s.get('time') or ''))
            d += dt.timedelta(days=1)
    return sorted(out, key=lambda o: o[0])
def last_day(x):
    ds = [pdate(s.get('to')) for s in x.get('s') or []]
    ds = [d for d in ds if d]
    return max(ds) if ds else None
def town_of(x):
    t = (x.get('town') or '').strip()
    if t.startswith('Luxembourg-') or t in ('Luxembourg City', 'Luxembourg'):
        return '__luxcity'
    return re.sub(r'\s*\(.*\)$', '', t)
def town_name(t, lang):
    return LUXCITY[lang] if t == '__luxcity' else t
def is_free(p):
    return bool(re.match(r'free', p or '', re.I))
def yrs_txt(n, lang):
    if lang != 'ru':
        return f"{n} {S[lang]['yrs']}"
    few = n % 10 in (2, 3, 4) and n % 100 not in (12, 13, 14)  # 1 год, 2 года, 5 лет
    return f"{n} {'год' if n % 10 == 1 and n % 100 != 11 else 'года' if few else 'лет'}"
def age_open(a):
    """No upper age given: 144 or 192 and more. A real "up to 12" is stored as 155."""
    return a[1] == 144 or a[1] >= 192
def age_txt(a, lang):
    s = S[lang]
    lo, hi = a
    if lo == 0 and age_open(a):
        return s['allAges']
    f = lambda m: f"{m} {s['mos']}" if m < 24 else yrs_txt(m // 12, lang)
    if age_open(a):
        return f"{f(lo)} {s['plus']}"
    return f"{f(lo) if lo >= 24 or hi < 24 else str(lo) + ' ' + s['mos']} {s['to']} {f(hi)}"

# ---------------------------------------------------------------- choose what gets a page
H30, H14 = TODAY + dt.timedelta(days=30), TODAY + dt.timedelta(days=14)
FAR = TODAY + dt.timedelta(days=366)
LIVE = []
for x in ITEMS:
    if not x.get('id') or not x.get('t') or x.get('lat') is None:
        continue
    ld = last_day(x)
    if not ld or ld < TODAY:
        continue  # past events, closed-for-season places
    x['_occ'] = occurrences(x, TODAY, FAR)
    if not x['_occ']:
        continue
    x['_next'] = x['_occ'][0][0]
    x['_town'] = town_of(x)
    LIVE.append(x)
seen = set()
for x in sorted(LIVE, key=lambda x: str(x['id'])):
    base = slugify(x['t'] + ' ' + (town_name(x['_town'], 'en') if x['_town'] else ''))
    s = base
    if s in seen:
        s = base[:60] + '-' + slugify(str(x['id']))[-8:]
    while s in seen:
        s += '-x'
    seen.add(s)
    x['_slug'] = s
TOWNS = Counter(x['_town'] for x in LIVE if x['_town'])
TOWN_PAGES = sorted([t for t, n in TOWNS.items() if n >= 3], key=lambda t: (-TOWNS[t], t))
TOWN_SLUG = {t: ('luxembourg-city' if t == '__luxcity' else slugify(t)) for t in TOWN_PAGES}
BYCAT = defaultdict(list)
for x in LIVE:
    BYCAT[x.get('cat')].append(x)
CATS = [c for c in CAT_ORDER if BYCAT.get(c)]

# ---------------------------------------------------------------- paths
def p_hub(l): return f'{l}/'
def p_cat(l, c): return f'{l}/{CAT[c][1][l][0]}/'
def p_list(l, k): return f'{l}/{LISTS[k][l][0]}/'
def p_town(l, t): return f'{l}/town/{TOWN_SLUG[t]}/'
def p_act(l, x): return f'{l}/a/{x["_slug"]}/'
def rel(frm, to):
    return '../' * frm.count('/') + to
def thumb(x):
    """Card photo as a file in img/t/ (decoded from photos.json), or None."""
    p = PHOTOS.get(x['id']) or (re.match(r'^ef\d', str(x['id'])) and PHOTOS.get('ef'))
    if not p:
        return None
    m = re.match(r'data:image/(jpeg|jpg|png|webp);base64,(.*)$', p, re.S)
    if not m:
        return p if p.startswith('https://') else None
    ext = 'jpg' if m.group(1) in ('jpeg', 'jpg') else m.group(1)
    name = 'img/t/' + re.sub(r'[^A-Za-z0-9_-]', '_', 'ef' if not PHOTOS.get(x['id']) else str(x['id'])) + '.' + ext
    fp = os.path.join(SITE, name)
    if not os.path.exists(fp):
        with open(fp, 'wb') as f:
            f.write(base64.b64decode(m.group(2)))
    return name
def img_src(here, src):
    return src if src.startswith('https://') else rel(here, src)
def img_abs(src):
    return src if src.startswith('https://') else BASE + src

# ---------------------------------------------------------------- text bits
def when_txt(x, lang, frm=None):
    occ = [o for o in x['_occ'] if not frm or o[0] >= frm] or x['_occ']
    d, t = occ[0]
    if x['kind'] == 'place':
        return L(lang, t)
    s = fdate(d, lang)
    tt = times(t)
    if tt:
        s += ', ' + '%02d:%02d' % tt[0] + ('–%02d:%02d' % tt[1] if tt[1] else '')
    elif t and not re.search(r'see (listing|website)', t, re.I):
        s += ', ' + L(lang, t)
    return s
def price_tag(x, lang):
    p = x.get('price') or ''
    return f'<span class="tag{" free" if is_free(p) else ""}">{esc(L(lang, p))}</span>' if p else ''
PH_ERR = "this.replaceWith(Object.assign(document.createElement('span'),{className:'ph'}))"  # broken photo: keep the coloured tile
def card(here, x, lang, frm=None):
    c = CAT.get(x.get('cat'), ('#f2604f',))[0]
    th = thumb(x)
    img = f'<img class="ph" src="{esc(img_src(here, th))}" alt="" loading="lazy" width="96" height="72" onerror="{PH_ERR}">' if th else '<span class="ph"></span>'
    where = esc(x.get('venue') or '') + (', ' if x.get('venue') else '') + esc(town_name(x['_town'], lang))
    return (f'<li><a class="it" style="--c:{c}" href="{rel(here, p_act(lang, x))}">{img}<div><h3>{esc(L(lang, x["t"]))}</h3>'
            f'<p>{esc(when_txt(x, lang, frm))}</p><p>{where}</p><div class="tags">{price_tag(x, lang)}'
            f'<span class="tag">{esc(age_txt(x["a"], lang))}</span><span class="tag">{S[lang]["ein" if x["io"] == "in" else "eout"]}</span></div></div></a></li>')
def cards(here, xs, lang, frm=None):
    return '<ul class="list">' + ''.join(card(here, x, lang, frm) for x in xs) + '</ul>'
def ev_sort(xs, frm=None):
    return sorted(xs, key=lambda x: (next((o[0] for o in x['_occ'] if not frm or o[0] >= frm), x['_next']), hm(x['_occ'][0][1]) or (99, 0), x['t']))
def pl_sort(xs):
    return sorted(xs, key=lambda x: (CAT_ORDER.index(x['cat']) if x['cat'] in CAT_ORDER else 99, x['t'].lower()))
def within(x, a, b):
    return any(a <= o[0] <= b for o in x['_occ'])
def ex_names(xs, lang, n=3):
    out, seen_t = [], set()
    for x in xs:
        k = L(lang, x['t'])
        if k in seen_t:
            continue
        seen_t.add(k)
        tn = town_name(x['_town'], lang)
        out.append(k if tn.lower() in k.lower() or x['_town'].lower() in k.lower() else f'{k} ({tn})')
        if len(out) == n:
            break
    return ('; ' if any(',' in o for o in out) else ', ').join(out)

# ---------------------------------------------------------------- page shell
def clip(t, n=158):
    t = re.sub(r'\s+', ' ', t).strip()
    if len(t) <= n:
        return t
    t = t[:n - 1]
    return (t[:t.rfind(' ')] if ' ' in t[n // 2:] else t).rstrip(' ,;:.–-') + '…'
OG_LOCALE = {'en': 'en_GB', 'fr': 'fr_LU', 'de': 'de_LU', 'lb': 'lb_LU', 'pt': 'pt_PT', 'es': 'es_ES', 'it': 'it_IT', 'ru': 'ru_RU'}
def page(lang, path, title, desc, body, alts, ld=None, crumbs=None, image=None, doc_title=None):
    """alts: {lang: path} of this page in each language (for hreflang and the language switcher)."""
    s = S[lang]
    canon = BASE + path
    hl = ''.join(f'<link rel="alternate" hreflang="{HREFLANG[l]}" href="{BASE + p}">' for l, p in alts.items())
    hl += f'<link rel="alternate" hreflang="x-default" href="{BASE + alts.get("en", path)}">'
    CUR = ' aria-current="page"'
    sw = ''.join(f'<a href="{rel(path, p)}" hreflang="{l}" lang="{l}"{CUR if l == lang else ""}>{"LU" if l == "lb" else l.upper()}</a>' for l, p in alts.items())
    cr = ''
    if crumbs:
        cr = '<nav class="crumbs" aria-label="Breadcrumb">' + ' › '.join(f'<a href="{rel(path, p)}">{esc(n)}</a>' for n, p in crumbs) + '</nav>'
        bl = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': BASE + p} for i, (n, p) in enumerate(crumbs + [(title, path)])]}
        ld = (ld or []) + [bl]
    lds = ''.join('<script type="application/ld+json">' + json.dumps(j, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + '</script>' for j in (ld or []))
    nav = ''.join(f'<a href="{rel(path, p_cat(lang, c))}">{esc(CAT[c][1][lang][1])}</a>' for c in CATS)
    nav2 = ''.join(f'<a href="{rel(path, p_list(lang, k))}">{esc(LISTS[k][lang][1])}</a>' for k in LIST_ORDER)
    nav4 = ''.join(f'<a href="{rel(path, p_guide(lang, k))}">{esc(GUIDES[k]["t"][lang][1])}</a>' for k in GLIVE)
    nav3 = ''.join(f'<a href="{rel(path, p_town(lang, t))}">{esc(town_name(t, lang))}</a>' for t in TOWN_PAGES[:24])
    v = f'?v={V}' if V else ''
    ru_font = f'<link rel="stylesheet" href="{rel(path, "fonts/nunito/nunito-ru.css")}">' if lang == 'ru' else ''  # Cyrillic letters
    return f'''<!DOCTYPE html>
<html lang="{HTML_LANG[lang]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(doc_title or (title + ' · ' + s['brand'] if len(title) <= 46 else title))}</title>
<meta name="description" content="{esc(clip(desc))}">
<link rel="canonical" href="{canon}">{hl}
<meta property="og:type" content="website"><meta property="og:site_name" content="{esc(s['brand'])}"><meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(clip(desc, 200))}"><meta property="og:url" content="{canon}"><meta property="og:image" content="{esc(image or BASE + 'img/og.png?v=2')}">
<meta property="og:locale" content="{OG_LOCALE[lang]}">{''.join(f'<meta property="og:locale:alternate" content="{OG_LOCALE[l]}">' for l in alts if l != lang)}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fff8f0">
<meta name="color-scheme" content="only light">
<link rel="icon" type="image/png" sizes="192x192" href="{rel(path, 'icons/icon-192.png?v=2')}">
<link rel="apple-touch-icon" href="{rel(path, 'icons/apple-touch-icon.png?v=2')}">
<link rel="stylesheet" href="{rel(path, 'fonts/nunito/nunito.css')}">{ru_font}
<link rel="stylesheet" href="{rel(path, 'browse.css')}{v}">
{lds}
</head>
<body>
<div class="wrap">
<header class="top"><a class="logo" href="{rel(path, p_hub(lang))}"><img src="{rel(path, 'icons/icon-192.png?v=2')}" alt="" width="34" height="34">{esc(s['brand'])}</a>
<nav class="lang" aria-label="Language">{sw}</nav><a class="btn" href="{rel(path, '')}?lang={lang}">🗺️ {esc(s['openMap'])}</a></header>
{cr}
{body}
<footer>
<nav aria-label="{esc(s['byType'])}">{nav}</nav>
<nav aria-label="{esc(s['ideas'])}">{nav2}</nav>
<nav aria-label="{esc(s['byTown'])}">{nav3}</nav>
<nav aria-label="{esc(GT[lang]['guides'])}">{nav4}</nav>
<p>{esc(s['foot'])} {esc(s['updL'].format(d=fdate(UPD, lang, True, False)))}.</p>
<p><a href="{rel(path, p_about(lang))}">{esc(_ab(lang, 'abT'))}</a> · <a href="{rel(path, 'legal.html')}#imprint">{esc(s['legal'])}</a> · <a href="{rel(path, 'legal.html')}#privacy">{esc(s['privacy'])}</a></p>
</footer>
</div>
<script data-goatcounter="https://random2134521.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
<script defer src="https://cloud.umami.is/script.js" data-website-id="4ceccd8c-327b-4453-84e9-713bbf9d0961"></script>
</body>
</html>
'''

def item_list_ld(name, path, xs, lang):
    return {'@context': 'https://schema.org', '@type': 'ItemList', 'name': name, 'url': BASE + path, 'numberOfItems': len(xs),
            'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'url': BASE + p_act(lang, x), 'name': L(lang, x['t'])} for i, x in enumerate(xs[:100])]}

def hero(lang, path, title, lead):
    s = S[lang]
    return (f'<section class="hero"><h1>{esc(title)}</h1><p>{esc(lead)}</p>'
            f'<a class="btn" href="{rel(path, "")}?lang={lang}">🗺️ {esc(s["openMap"])}</a> '
            f'<span class="upd">{esc(s["upd"].format(d=fdate(UPD, lang, True, False)))}</span></section>')

PAGES = []  # (path, {lang: path}) for the sitemap
def write(path, content):
    fp = os.path.join(SITE, path, 'index.html')
    os.makedirs(os.path.dirname(fp), exist_ok=True)
    with open(fp, 'w', encoding='utf-8') as f:
        f.write(content)

# ---------------------------------------------------------------- weekend window (same rule as the map's "This weekend")
if TODAY.weekday() == 6:
    WK = [TODAY]
else:
    sat = TODAY + dt.timedelta(days=(5 - TODAY.weekday()) % 7)
    WK = [sat, sat + dt.timedelta(days=1)]
def wk_range(lang):
    return fdate(WK[0], lang) + (' – ' + fdate(WK[-1], lang) if len(WK) > 1 else '')

EVENTS = [x for x in LIVE if x['kind'] == 'event']
PLACES = [x for x in LIVE if x['kind'] != 'event']
def list_items(k):
    """(events, places, from-date) for one idea list."""
    if k == 'weekend':
        return ev_sort([x for x in EVENTS if within(x, WK[0], WK[-1])], WK[0]), pl_sort([x for x in PLACES if within(x, WK[0], WK[-1])]), WK[0]
    if k == 'rainy':
        return ev_sort([x for x in EVENTS if x['io'] == 'in' and within(x, TODAY, H14)]), pl_sort([x for x in PLACES if x['io'] == 'in' and x['cat'] != 'shopping']), None
    if k == 'free':
        return ev_sort([x for x in EVENTS if is_free(x.get('price')) and within(x, TODAY, H30)]), pl_sort([x for x in PLACES if is_free(x.get('price'))]), None
    if k == 'babies':
        f = lambda x: x['a'][0] <= 24 and x['a'][1] <= 72
        return ev_sort([x for x in EVENTS if f(x) and within(x, TODAY, H30)]), pl_sort([x for x in PLACES if f(x)]), None
    if k == 'older':
        f = lambda x: x['a'][0] >= 72 or (x.get('sub') or '') in OLDER_SUBS
        return ev_sort([x for x in EVENTS if f(x) and within(x, TODAY, H30)]), pl_sort([x for x in PLACES if f(x)]), None
    if k == 'outdoors':
        return ev_sort([x for x in EVENTS if x['io'] == 'out' and within(x, TODAY, H30)]), pl_sort([x for x in PLACES if x['io'] == 'out']), None
LISTX = {k: list_items(k) for k in LIST_ORDER}

# ---------------------------------------------------------------- guides and About page (19 Dec)
# Guides are ranked lists for the searches parents type ("indoor play Luxembourg"). Every line comes from the listing
# itself (description, hours, price, ages); nothing is guessed. Items with the most confirmed facts come first.
def _ab(lang, key):
    """Who am I texts, taken from the map app so both stay the same."""
    src = open(os.path.join(SITE, 'app.js'), encoding='utf-8').read()
    line = next((ln for ln in src.split('\n') if ln.startswith(lang + ':{')), '')
    m = re.search(key + r":'((?:[^'\\]|\\.)*)'", line)
    return m.group(1).replace("\\'", "'") if m else ''
EMAIL = 'luxwithkids@gmail.com'
ABOUT_SLUG = {'en': 'about', 'fr': 'a-propos', 'de': 'ueber-uns', 'lb': 'iwwer-eis', 'pt': 'sobre', 'es': 'quien-soy', 'it': 'chi-sono', 'ru': 'obo-mne'}
def p_about(l): return f'{l}/{ABOUT_SLUG[l]}/'
def p_guide(l, k): return f'{l}/guide/{GUIDES[k]["t"][l][0]}/'
GT = {  # shared guide and About strings
 'en': dict(guides='Guides for parents', town='Town', at='at a glance', n_ok='{n} places, with ages, prices and opening hours taken from each official page. Updated {d}.',
            n_okE='{n} places and events, with dates, ages and prices taken from each official page. Updated {d}.', site='Official website', map='Show on the map',
            q1='How many {nn} are there in Luxembourg?', a1='Luxembourg with kids lists {n} {nn}, for example {ex}.', q2='Where can I go with a baby?',
            a2='These welcome children from their first year: {ex}.', q3='What is there in Luxembourg City?', a3='{ex}.', by='By {who}, a dad in Luxembourg',
            mH='How the listings are made', m1='Every listing comes from a public event agenda or the venue’s own website, and links back to it.',
            m2='Nothing is guessed: if a page doesn’t give the hours, price or ages, the listing says so.',
            m3='Pages are rebuilt every night, so past events disappear and “this weekend” stays current.', m4='The site is free, with no ads and no paid listings.',
            contact='Contact and legal notice'),
 'fr': dict(guides='Guides pour les parents', town='Commune', at='en un coup d’œil', n_ok='{n} adresses, avec âges, prix et horaires repris de chaque page officielle. Mis à jour le {d}.',
            n_okE='{n} lieux et événements, avec dates, âges et prix repris de chaque page officielle. Mis à jour le {d}.', site='Site officiel', map='Voir sur la carte',
            q1='Combien de {nn} au Luxembourg ?', a1='Luxembourg with kids recense {n} {nn}, par exemple {ex}.', q2='Où aller avec un bébé ?',
            a2='Ces adresses accueillent les enfants dès leur première année : {ex}.', q3='Que trouver à Luxembourg-Ville ?', a3='{ex}.', by='Par {who}, papa au Luxembourg',
            mH='Comment les fiches sont faites', m1='Chaque fiche provient d’un agenda public ou du site officiel du lieu, et renvoie vers lui.',
            m2='Rien n’est deviné : si la page ne donne pas les horaires, le prix ou l’âge, la fiche le dit.',
            m3='Les pages sont refaites chaque nuit : les événements passés disparaissent et « ce week-end » reste à jour.', m4='Le site est gratuit, sans publicité et sans fiches payantes.',
            contact='Contact et mentions légales'),
 'de': dict(guides='Ratgeber für Eltern', town='Ort', at='auf einen Blick', n_ok='{n} Adressen, mit Alter, Preisen und Öffnungszeiten von der jeweiligen offiziellen Seite. Aktualisiert am {d}.',
            n_okE='{n} Orte und Veranstaltungen, mit Daten, Alter und Preisen von der jeweiligen offiziellen Seite. Aktualisiert am {d}.', site='Offizielle Website', map='Auf der Karte zeigen',
            q1='Wie viele {nn} gibt es in Luxemburg?', a1='Luxembourg with kids listet {n} {nn}, zum Beispiel {ex}.', q2='Wohin mit einem Baby?',
            a2='Diese Adressen empfangen Kinder schon im ersten Lebensjahr: {ex}.', q3='Was gibt es in Luxemburg-Stadt?', a3='{ex}.', by='Von {who}, Papa in Luxemburg',
            mH='Wie die Einträge entstehen', m1='Jeder Eintrag stammt aus einem öffentlichen Veranstaltungskalender oder von der Website des Ortes und verlinkt dorthin.',
            m2='Nichts wird geraten: Nennt die Seite keine Öffnungszeiten, Preise oder Altersangaben, steht das so im Eintrag.',
            m3='Die Seiten werden jede Nacht neu erstellt: vergangene Termine verschwinden und „dieses Wochenende“ bleibt aktuell.', m4='Die Seite ist kostenlos, ohne Werbung und ohne bezahlte Einträge.',
            contact='Kontakt und Impressum'),
 'lb': dict(guides='Guiden fir Elteren', town='Uertschaft', at='op ee Bléck', n_ok='{n} Adressen, mat Alter, Präisser an Öffnungszäiten vun der jeweileger offizieller Säit. Aktualiséiert den {d}.',
            n_okE='{n} Plazen an Evenementer, mat Datumer, Alter a Präisser vun der jeweileger offizieller Säit. Aktualiséiert den {d}.', site='Offiziell Websäit', map='Op der Kaart weisen',
            q1='Wéi vill {nn} gëtt et zu Lëtzebuerg?', a1='Luxembourg with kids weist {n} {nn}, zum Beispill {ex}.', q2='Wouhin mat engem Bëbee?',
            a2='Dës Adresse sinn och fir Kanner am éischte Joer: {ex}.', q3='Wat gëtt et an der Stad?', a3='{ex}.', by='Vum {who}, Papp zu Lëtzebuerg',
            mH='Wéi d’Fichen entstinn', m1='All Fiche kënnt aus engem ëffentlechen Agenda oder vun der Websäit vun der Plaz, a verlinkt dohin.',
            m2='Näischt gëtt geroden: wann d’Säit keng Öffnungszäiten, Präisser oder Alter nennt, steet dat an der Fiche.',
            m3='D’Säite ginn all Nuecht nei gemaach: vergaangen Evenementer verschwannen an „dëse Weekend“ bleift aktuell.', m4='De Site ass gratis, ouni Reklamm an ouni bezuelte Fichen.',
            contact='Kontakt an Impressum'),
 'pt': dict(guides='Guias para pais', town='Localidade', at='num relance', n_ok='{n} locais, com idades, preços e horários retirados de cada página oficial. Atualizado a {d}.',
            n_okE='{n} locais e eventos, com datas, idades e preços retirados de cada página oficial. Atualizado a {d}.', site='Site oficial', map='Ver no mapa',
            q1='Quantas opções há no Luxemburgo?', a1='O Luxembourg with kids lista {n} {nn}, por exemplo {ex}.', q2='Onde ir com um bebé?',
            a2='Estes locais recebem crianças desde o primeiro ano: {ex}.', q3='O que há na Cidade do Luxemburgo?', a3='{ex}.', by='Por {who}, pai no Luxemburgo',
            mH='Como as fichas são feitas', m1='Cada ficha vem de uma agenda pública ou do site oficial do local, com ligação para ele.',
            m2='Nada é adivinhado: se a página não indica horários, preço ou idades, a ficha diz isso.',
            m3='As páginas são refeitas todas as noites: os eventos passados desaparecem e «este fim de semana» está sempre atualizado.', m4='O site é gratuito, sem publicidade e sem fichas pagas.',
            contact='Contacto e informação legal'),
 'es': dict(guides='Guías para padres', town='Localidad', at='de un vistazo', n_ok='{n} lugares, con edades, precios y horarios tomados de cada página oficial. Actualizado el {d}.',
            n_okE='{n} lugares y eventos, con fechas, edades y precios tomados de cada página oficial. Actualizado el {d}.', site='Web oficial', map='Ver en el mapa',
            q1='¿Cuántas opciones hay en Luxemburgo?', a1='Luxembourg with kids recoge {n} {nn}, por ejemplo {ex}.', q2='¿Adónde ir con un bebé?',
            a2='Estos lugares reciben a niños desde su primer año: {ex}.', q3='¿Qué hay en la Ciudad de Luxemburgo?', a3='{ex}.', by='Por {who}, un padre en Luxemburgo',
            mH='Cómo se hacen las fichas', m1='Cada ficha procede de una agenda pública o de la web oficial del lugar, con un enlace a ella.',
            m2='Nada se adivina: si la página no indica el horario, el precio o la edad, la ficha lo dice.',
            m3='Las páginas se rehacen cada noche: los eventos pasados desaparecen y «este fin de semana» está siempre al día.', m4='El sitio es gratuito, sin publicidad ni fichas de pago.',
            contact='Contacto y aviso legal'),
 'it': dict(guides='Guide per genitori', town='Località', at='in sintesi', n_ok='{n} luoghi, con età, prezzi e orari presi da ogni pagina ufficiale. Aggiornato il {d}.',
            n_okE='{n} luoghi ed eventi, con date, età e prezzi presi da ogni pagina ufficiale. Aggiornato il {d}.', site='Sito ufficiale', map='Vedi sulla mappa',
            q1='Quante opzioni ci sono in Lussemburgo?', a1='Luxembourg with kids elenca {n} {nn}, per esempio {ex}.', q2='Dove andare con un bebè?',
            a2='Questi luoghi accolgono i bambini fin dal primo anno: {ex}.', q3='Cosa c’è a Lussemburgo città?', a3='{ex}.', by='Di {who}, un papà in Lussemburgo',
            mH='Come nascono le schede', m1='Ogni scheda proviene da un’agenda pubblica o dal sito ufficiale del luogo, con il link.',
            m2='Niente è inventato: se la pagina non indica orari, prezzo o età, la scheda lo dice.',
            m3='Le pagine vengono rifatte ogni notte: gli eventi passati spariscono e «questo weekend» è sempre aggiornato.', m4='Il sito è gratuito, senza pubblicità e senza schede a pagamento.',
            contact='Contatti e note legali'),
 'ru': dict(guides='Гиды для родителей', town='Город', at='коротко', n_ok='Мест: {n}, с возрастом, ценами и часами работы с официальных страниц. Обновлено {d}.',
            n_okE='Мест и событий: {n}, с датами, возрастом и ценами с официальных страниц. Обновлено {d}.', site='Официальный сайт', map='Показать на карте',
            q1='Какой выбор есть в Люксембурге?', a1='На Luxembourg with kids есть раздел «{nn}», мест в нём: {n}, например {ex}.', q2='Куда пойти с младенцем?',
            a2='Здесь рады детям с первого года жизни: {ex}.', q3='Что есть в городе Люксембург?', a3='{ex}.', by='Автор: {who}, папа из Люксембурга',
            mH='Как составляются карточки', m1='Каждая карточка основана на открытой афише или официальном сайте места и содержит ссылку на него.',
            m2='Мы ничего не додумываем: если на странице нет часов работы, цены или возраста, так и написано.',
            m3='Страницы обновляются каждую ночь: прошедшие события исчезают, а «эти выходные» всегда актуальны.', m4='Сайт бесплатный, без рекламы и платных карточек.',
            contact='Контакты и правовая информация'),
}
GUIDES = {
 'indoor': {'f': lambda x: x['kind'] != 'event' and x['cat'] == 'play' and x['io'] == 'in' and (x.get('sub') or '') in ('indoor play', 'indoor playground', 'trampoline park', 'play café', 'baby gym', 'role-play city', ''),
  't': {'en': ('indoor-play-centres', 'Indoor play centres in Luxembourg: a guide for parents'), 'fr': ('aires-de-jeux-couvertes', 'Aires de jeux couvertes au Luxembourg : le guide des parents'),
        'de': ('indoorspielplaetze', 'Indoorspielplätze in Luxemburg: ein Ratgeber für Eltern'), 'lb': ('indoor-spillplazen', 'Indoor-Spillplazen zu Lëtzebuerg: e Guide fir Elteren'),
        'pt': ('parques-infantis-cobertos', 'Parques infantis cobertos no Luxemburgo: guia para pais'),
        'es': ('parques-infantiles-cubiertos', 'Parques infantiles cubiertos en Luxemburgo: guía para padres'),
        'it': ('parchi-gioco-al-coperto', 'Parchi gioco al coperto in Lussemburgo: guida per genitori'),
        'ru': ('krytye-igrovye-ploshchadki', 'Крытые игровые площадки в Люксембурге: гид для родителей')},
  'nn': {'en': 'indoor play centres', 'fr': 'aires de jeux couvertes', 'de': 'Indoorspielplätze', 'lb': 'Indoor-Spillplazen', 'pt': 'parques infantis cobertos', 'es': 'parques infantiles cubiertos', 'it': 'parchi gioco al coperto', 'ru': 'крытые игровые площадки'},
  'i': {'en': 'Soft play, climbing frames, trampoline parks and play cafés for cold or rainy days, from toddlers up.',
        'fr': 'Structures de jeux, trampolines et cafés-jeux pour les jours froids ou pluvieux, dès les tout-petits.',
        'de': 'Spiellandschaften, Trampolinparks und Spielcafés für kalte oder verregnete Tage, schon für die Kleinsten.',
        'lb': 'Spilllandschaften, Trampolinsparken a Spillcafeeën fir kal oder verreent Deeg, och fir déi Klengst.',
        'pt': 'Estruturas de brincar, parques de trampolins e cafés para brincar, para dias frios ou chuvosos, desde os mais pequenos.',
        'es': 'Zonas de juego blando, parques de camas elásticas y cafés con juegos para días fríos o lluviosos, desde los más pequeños.',
        'it': 'Strutture gioco, parchi di trampolini e caffè con area giochi per le giornate fredde o piovose, fin dai più piccoli.',
        'ru': 'Игровые лабиринты, батутные парки и детские кафе для холодных и дождливых дней, даже для самых маленьких.'}},
 'playgrounds': {'f': lambda x: x['kind'] != 'event' and (x.get('sub') or '') in ('park and playground', 'playground'),
  't': {'en': ('playgrounds-parks', 'Playgrounds and parks in Luxembourg: a guide for parents'), 'fr': ('aires-de-jeux-parcs', 'Aires de jeux et parcs au Luxembourg : le guide des parents'),
        'de': ('spielplaetze-parks', 'Spielplätze und Parks in Luxemburg: ein Ratgeber für Eltern'), 'lb': ('spillplazen-parken', 'Spillplazen a Parken zu Lëtzebuerg: e Guide fir Elteren'),
        'pt': ('parques-infantis-jardins', 'Parques infantis e jardins no Luxemburgo: guia para pais'),
        'es': ('parques-infantiles-jardines', 'Parques infantiles y jardines en Luxemburgo: guía para padres'),
        'it': ('parchi-gioco-giardini', 'Parchi gioco e giardini in Lussemburgo: guida per genitori'),
        'ru': ('detskie-ploshchadki-parki', 'Детские площадки и парки в Люксембурге: гид для родителей')},
  'nn': {'en': 'playgrounds and parks', 'fr': 'aires de jeux et parcs', 'de': 'Spielplätze und Parks', 'lb': 'Spillplazen a Parken', 'pt': 'parques infantis e jardins', 'es': 'parques infantiles y jardines', 'it': 'parchi gioco e giardini', 'ru': 'детские площадки и парки'},
  'i': {'en': 'Public playgrounds, parks and farms where children can run, climb and see animals.',
        'fr': 'Aires de jeux publiques, parcs et fermes où les enfants peuvent courir, grimper et voir des animaux.',
        'de': 'Öffentliche Spielplätze, Parks und Bauernhöfe, wo Kinder rennen, klettern und Tiere sehen können.',
        'lb': 'Ëffentlech Spillplazen, Parken a Bauerenhäff, wou Kanner kënne lafen, klammen an Déiere gesinn.',
        'pt': 'Parques infantis públicos, jardins e quintas onde as crianças podem correr, trepar e ver animais.',
        'es': 'Parques infantiles públicos, jardines y granjas donde los niños pueden correr, trepar y ver animales.',
        'it': 'Parchi gioco pubblici, giardini e fattorie dove i bambini possono correre, arrampicarsi e vedere animali.',
        'ru': 'Общественные детские площадки, парки и фермы, где дети могут бегать, лазать и смотреть на животных.'}},
 'pools': {'f': lambda x: x['kind'] != 'event' and x['cat'] == 'swim',
  't': {'en': ('family-swimming-pools', 'Family swimming pools in Luxembourg: a guide for parents'), 'fr': ('piscines-familles', 'Piscines pour les familles au Luxembourg : le guide des parents'),
        'de': ('familienbaeder', 'Familienbäder in Luxemburg: ein Ratgeber für Eltern'), 'lb': ('schwemme-fir-familljen', 'Schwämme fir Familljen zu Lëtzebuerg: e Guide fir Elteren'),
        'pt': ('piscinas-familias', 'Piscinas para famílias no Luxemburgo: guia para pais'),
        'es': ('piscinas-familias', 'Piscinas para familias en Luxemburgo: guía para padres'),
        'it': ('piscine-famiglie', 'Piscine per famiglie in Lussemburgo: guida per genitori'),
        'ru': ('basseyny-dlya-semey', 'Бассейны для семей в Люксембурге: гид для родителей')},
  'nn': {'en': 'family swimming pools', 'fr': 'piscines familiales', 'de': 'Familienbäder', 'lb': 'Schwämme fir Familljen', 'pt': 'piscinas para famílias', 'es': 'piscinas para familias', 'it': 'piscine per famiglie', 'ru': 'бассейны для семей'},
  'i': {'en': 'Public and leisure pools for families, plus baby swimming.', 'fr': 'Piscines publiques et de loisirs pour les familles, et bébés nageurs.',
        'de': 'Öffentliche Schwimmbäder und Freizeitbäder für Familien, dazu Babyschwimmen.', 'lb': 'Ëffentlech Schwämmen a Fräizäitbieder fir Familljen, an och Bëbeeschwammen.',
        'pt': 'Piscinas públicas e de lazer para famílias, e natação para bebés.',
        'es': 'Piscinas públicas y de ocio para familias, además de natación para bebés.',
        'it': 'Piscine pubbliche e ricreative per famiglie, più il nuoto per bebè.',
        'ru': 'Общественные бассейны и аквапарки для семей, а также плавание для малышей.'}},
 'museums': {'f': lambda x: x['kind'] != 'event' and x['cat'] == 'museum' and bool(re.search(r'\bfree\b', x.get('price') or '', re.I)),
  't': {'en': ('museums-free-for-children', 'Museums free for children in Luxembourg'), 'fr': ('musees-gratuits-enfants', 'Musées gratuits pour les enfants au Luxembourg'),
        'de': ('museen-kostenlos-fuer-kinder', 'Museen mit freiem Eintritt für Kinder in Luxemburg'), 'lb': ('museeen-gratis-fir-kanner', 'Muséeën, gratis fir Kanner, zu Lëtzebuerg'),
        'pt': ('museus-gratis-criancas', 'Museus gratuitos para crianças no Luxemburgo'),
        'es': ('museos-gratis-ninos', 'Museos gratis para niños en Luxemburgo'),
        'it': ('musei-gratis-bambini', 'Musei gratuiti per bambini in Lussemburgo'),
        'ru': ('muzei-besplatno-dlya-detey', 'Музеи Люксембурга, бесплатные для детей')},
  'nn': {'en': 'museums free for children', 'fr': 'musées gratuits pour les enfants', 'de': 'Museen mit freiem Eintritt für Kinder', 'lb': 'Muséeën, déi fir Kanner gratis sinn', 'pt': 'museus gratuitos para crianças', 'es': 'museos gratis para niños', 'it': 'musei gratuiti per bambini', 'ru': 'музеи, бесплатные для детей'},
  'i': {'en': 'Museums where children get in free, as stated on each official page.', 'fr': 'Musées où l’entrée est gratuite pour les enfants, selon la page officielle de chacun.',
        'de': 'Museen, in denen Kinder laut offizieller Seite keinen Eintritt zahlen.', 'lb': 'Muséeën, wou Kanner laut der offizieller Säit gratis erakommen.',
        'pt': 'Museus onde as crianças entram de graça, segundo a página oficial de cada um.',
        'es': 'Museos donde los niños entran gratis, según la página oficial de cada uno.',
        'it': 'Musei in cui i bambini entrano gratis, secondo la pagina ufficiale di ciascuno.',
        'ru': 'Музеи, куда дети проходят бесплатно, согласно официальной странице каждого.'}},
 'xmas': {'f': lambda x: x['cat'] == 'xmas' and (x['kind'] != 'event' or within(x, TODAY, H30)),
  't': {'en': ('christmas-markets-with-kids', 'Christmas markets and winter fun with kids in Luxembourg'), 'fr': ('marches-de-noel-enfants', 'Marchés de Noël et plaisirs d’hiver avec les enfants au Luxembourg'),
        'de': ('weihnachtsmaerkte-mit-kindern', 'Weihnachtsmärkte und Winterspaß mit Kindern in Luxemburg'), 'lb': ('chreschtmaert-mat-kanner', 'Chrëschtmäert a Wanterspaass mat Kanner zu Lëtzebuerg'),
        'pt': ('mercados-de-natal-criancas', 'Mercados de Natal e diversão de inverno com crianças no Luxemburgo'),
        'es': ('mercados-de-navidad-ninos', 'Mercados de Navidad y diversión de invierno con niños en Luxemburgo'),
        'it': ('mercatini-di-natale-bambini', 'Mercatini di Natale e divertimento invernale con i bambini in Lussemburgo'),
        'ru': ('rozhdestvenskie-yarmarki-s-detmi', 'Рождественские ярмарки и зимние развлечения с детьми в Люксембурге')},
  'nn': {'en': 'Christmas markets and winter activities', 'fr': 'marchés de Noël et activités d’hiver', 'de': 'Weihnachtsmärkte und Winteraktivitäten', 'lb': 'Chrëschtmäert a Wanteraktivitéiten', 'pt': 'mercados de Natal e atividades de inverno', 'es': 'mercados de Navidad y actividades de invierno', 'it': 'mercatini di Natale e attività invernali', 'ru': 'рождественские ярмарки и зимние развлечения'},
  'i': {'en': 'Christmas markets, ice rinks and winter events that welcome children this season.', 'fr': 'Marchés de Noël, patinoires et événements d’hiver qui accueillent les enfants cette saison.',
        'de': 'Weihnachtsmärkte, Eisbahnen und Winterveranstaltungen für Kinder in dieser Saison.', 'lb': 'Chrëschtmäert, Äisbunnen a Wanterevenementer fir Kanner dës Saison.',
        'pt': 'Mercados de Natal, pistas de gelo e eventos de inverno para crianças nesta época.',
        'es': 'Mercados de Navidad, pistas de hielo y eventos de invierno para niños esta temporada.',
        'it': 'Mercatini di Natale, piste di pattinaggio ed eventi invernali per bambini in questa stagione.',
        'ru': 'Рождественские ярмарки, катки и зимние события для детей в этом сезоне.'}},
}
GUIDE_ORDER = ['indoor', 'playgrounds', 'pools', 'museums', 'xmas']
for g in GUIDES.values():
    for l in LANGS:
        g['t'][l] = (slugify(g['t'][l][0]), g['t'][l][1])
def _facts(x):  # how much the listing confirms: used to put the best-documented places first
    p = (x.get('price') or '').lower()
    h = (x['_occ'][0][1] or '').lower() if x['_occ'] else ''
    return (bool(x.get('d')) + bool(thumb(x)) + bool(p and 'check' not in p) + bool(h and 'not confirmed' not in h and 'check' not in h) + bool(x.get('url')))
GITEMS = {}
for k in GUIDE_ORDER:
    xs = [x for x in LIVE if GUIDES[k]['f'](x)]
    xs.sort(key=lambda x: (-_facts(x), x['kind'] == 'event', L('en', x['t']).lower()))
    if len(xs) >= 3:
        GITEMS[k] = xs
GLIVE = [k for k in GUIDE_ORDER if k in GITEMS]

# ---------------------------------------------------------------- build
for d in GEN_DIRS:
    shutil.rmtree(os.path.join(SITE, d), ignore_errors=True)
os.makedirs(os.path.join(SITE, 'img', 't'), exist_ok=True)

ev30 = [x for x in EVENTS if within(x, TODAY, H30)]
for lang in LANGS:
    s = S[lang]
    dlong = fdate(UPD, lang, True, False)
    # hub
    path = p_hub(lang)
    wk_ev = LISTX['weekend'][0]
    body = hero(lang, path, s['hubT'], s['hubL'].format(p=len(PLACES), e=len(ev30)))
    body += f'<h2>{esc(s["wk"])}: {esc(wk_range(lang))}</h2>'
    body += cards(path, wk_ev[:9], lang, WK[0]) if wk_ev else f'<p>{esc(s["noEv"])}</p>'
    if len(wk_ev) > 9:
        body += f'<p class="cta"><a class="btn ghost" href="{rel(path, p_list(lang, "weekend"))}">{esc(LISTS["weekend"][lang][1])} ({len(wk_ev)}) →</a></p>'
    body += f'<h2>{esc(s["byType"])}</h2><ul class="chips">' + ''.join(
        f'<li><a style="--c:{CAT[c][0]}" href="{rel(path, p_cat(lang, c))}"><i></i>{esc(CAT[c][1][lang][1])} <small>{len(BYCAT[c])}</small></a></li>' for c in CATS) + '</ul>'
    body += f'<h2>{esc(s["ideas"])}</h2><ul class="chips">' + ''.join(
        f'<li><a href="{rel(path, p_list(lang, k))}">{esc(LISTS[k][lang][1])} <small>{len(LISTX[k][0]) + len(LISTX[k][1])}</small></a></li>' for k in LIST_ORDER) + '</ul>'
    body += f'<h2>{esc(GT[lang]["guides"])}</h2><ul class="chips">' + ''.join(
        f'<li><a href="{rel(path, p_guide(lang, k))}">{esc(GUIDES[k]["t"][lang][1])} <small>{len(GITEMS[k])}</small></a></li>' for k in GLIVE) + '</ul>'
    body += f'<h2>{esc(s["byTown"])}</h2><ul class="chips">' + ''.join(
        f'<li><a href="{rel(path, p_town(lang, t))}">{esc(town_name(t, lang))} <small>{TOWNS[t]}</small></a></li>' for t in TOWN_PAGES) + '</ul>'
    # FAQ: every answer is worked out from the listings
    play_in = [x for x in PLACES if x['cat'] == 'play' and x['io'] == 'in']
    fr_ev, fr_pl, _ = LISTX['free']
    par = ev_sort([x for x in EVENTS if x['cat'] == 'parents' and within(x, TODAY, H30)])
    faq = [(s['q1'], (s['a1'] if wk_ev else s['a1none']).format(r=wk_range(lang), n=len(wk_ev), ex=ex_names(wk_ev, lang))),
           (s['q2'], s['a2'].format(ex=ex_names(play_in, lang, 4), sw=len(BYCAT['swim']), mu=len([x for x in PLACES if x['cat'] == 'museum']))),
           (s['q3'], s['a3'].format(n=len(fr_ev) + len(fr_pl), ex=ex_names(fr_pl + fr_ev, lang))),
           (s['q4'], s['a4'].format(n=len(par), ex=ex_names(par, lang))),
           (s['q6'], s['a6'].format(n=len(LISTX['older'][0]) + len(LISTX['older'][1]), ex=ex_names(LISTX['older'][1], lang, 4))),
           (s['q5'], s['a5'].format(d=dlong))]
    body += f'<h2>{esc(s["faq"])}</h2><div class="faq">' + ''.join(f'<details open><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faq) + '</div>'
    ld = [{'@context': 'https://schema.org', '@type': 'WebSite', 'name': s['brand'], 'url': BASE, 'inLanguage': HTML_LANG[lang]},
          {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]}]
    write(path, page(lang, path, s['hubT'], s['hubD'].format(p=len(PLACES), e=len(ev30), d=dlong), body, {l: p_hub(l) for l in LANGS}, ld))
    PAGES.append((path, {l: p_hub(l) for l in LANGS}, 'daily'))

    crumbs = [(s['home'], p_hub(lang))]
    # categories
    for c in CATS:
        path = p_cat(lang, c)
        name = CAT[c][1][lang][1]
        evs, pls = ev_sort([x for x in BYCAT[c] if x['kind'] == 'event']), pl_sort([x for x in BYCAT[c] if x['kind'] != 'event'])
        title = s['catT'].format(x=name)
        body = hero(lang, path, title, s['allOnMap'])
        if pls:
            body += f'<h2>{esc(s["pls"])} ({len(pls)})</h2>' + cards(path, pls, lang)
        if evs:
            body += f'<h2>{esc(s["evs"])} ({len(evs)})</h2>' + cards(path, evs, lang)
        alts = {l: p_cat(l, c) for l in LANGS}
        write(path, page(lang, path, title, s['catD'].format(x=name, n=len(pls) + len(evs), d=dlong), body, alts, [item_list_ld(title, path, pls + evs, lang)], crumbs))
        PAGES.append((path, alts, 'daily'))
    # idea lists
    for k in LIST_ORDER:
        path = p_list(lang, k)
        name = LISTS[k][lang][1]
        evs, pls, frm = LISTX[k]
        lead = {'weekend': (s['wkLsun'] if len(WK) == 1 else s['wkL']).format(r=wk_range(lang)), 'rainy': s['rainyL'], 'free': s['freeL'],
                'babies': s['babiesL'], 'older': s['olderL'], 'outdoors': s['outL']}[k]
        body = hero(lang, path, name, lead)
        body += f'<h2>{esc(s["evs"])} ({len(evs)})</h2>' + (cards(path, evs, lang, frm) if evs else f'<p>{esc(s["noEv"])}</p>')
        if pls:
            body += f'<h2>{esc(s["alsoOpen"] if k == "weekend" else s["pls"])} ({len(pls)})</h2>' + cards(path, pls, lang, frm)
        alts = {l: p_list(l, k) for l in LANGS}
        write(path, page(lang, path, name, s['listD'].format(x=name, n=len(evs) + len(pls), d=dlong), body, alts, [item_list_ld(name, path, evs + pls, lang)], crumbs))
        PAGES.append((path, alts, 'daily'))
    # towns
    for t in TOWN_PAGES:
        path = p_town(lang, t)
        tn = town_name(t, lang)
        xs = [x for x in LIVE if x['_town'] == t]
        cc = next((x.get('country') for x in xs if x.get('country')), 'LU')
        tlabel = tn + (f' ({COUNTRY[cc][lang]})' if cc in COUNTRY else '')
        evs, pls = ev_sort([x for x in xs if x['kind'] == 'event']), pl_sort([x for x in xs if x['kind'] != 'event'])
        title = s['townT'].format(x=tlabel)
        body = hero(lang, path, title, s['allOnMap'])
        if pls:
            body += f'<h2>{esc(s["pls"])} ({len(pls)})</h2>' + cards(path, pls, lang)
        if evs:
            body += f'<h2>{esc(s["evs"])} ({len(evs)})</h2>' + cards(path, evs, lang)
        alts = {l: p_town(l, t) for l in LANGS}
        write(path, page(lang, path, title, s['townD'].format(x=tlabel, n=len(xs), d=dlong), body, alts, [item_list_ld(title, path, pls + evs, lang)], crumbs))
        PAGES.append((path, alts, 'daily'))

# ---------------------------------------------------------------- activity pages
def iso(d, t):
    if not t:
        return d.isoformat()
    return dt.datetime(d.year, d.month, d.day, t[0] % 24, t[1], tzinfo=TZ).isoformat()
def offer(x):
    p = x.get('price') or ''
    if is_free(p):
        return {'@type': 'Offer', 'price': 0, 'priceCurrency': 'EUR', **({'url': x['url']} if x.get('url') else {})}
    m = re.fullmatch(r'€\s?(\d+(?:[.,]\d+)?)', p.strip())
    if m:
        return {'@type': 'Offer', 'price': float(m.group(1).replace(',', '.')), 'priceCurrency': 'EUR', **({'url': x['url']} if x.get('url') else {})}
    return None
PLACE_TYPE = {'museum': 'Museum', 'library': 'Library', 'shopping': 'ShoppingCenter', 'swim': 'PublicSwimmingPool'}
def place_ld(x):
    pl = {'@type': PLACE_TYPE.get(x['cat'], 'Playground' if 'playground' in (x.get('sub') or '') else 'TouristAttraction'), 'name': x.get('venue') or x['t'],
          'geo': {'@type': 'GeoCoordinates', 'latitude': x['lat'], 'longitude': x['lon']}}
    adr = {'@type': 'PostalAddress', 'addressLocality': re.sub(r'\s*\(.*\)$', '', x.get('town') or ''), 'addressCountry': x.get('country') or 'LU'}
    if x.get('address'):
        adr['streetAddress'] = x['address']
    pl['address'] = adr
    return pl
def age_ld(a):
    return f'{a[0] // 12}-' if age_open(a) else f'{a[0] // 12}-{a[1] // 12 if a[1] >= 24 else -(-a[1] // 12)}'

for x in LIVE:
    alts = {l: p_act(l, x) for l in LANGS}
    th = thumb(x)
    for lang in LANGS:
        s = S[lang]
        path = p_act(lang, x)
        title = L(lang, x['t'])
        tn = town_name(x['_town'], lang)
        cname = CAT.get(x['cat'], ('', {lang: ('', '')}))[1][lang][1]
        facts = []
        if x['kind'] == 'event':
            upc = x['_occ'][:12]
            lis = ''.join(f'<li>{esc(fdate(d, lang, True))}' + (f', {esc(L(lang, t))}' if t else '') + '</li>' for d, t in upc)
            more = len(x['_occ']) - len(upc)
            dates_html = f'<h2>{esc(s["dates"])}</h2><ul class="dates">{lis}</ul>' + (f'<p class="note">{esc(s["more"].format(n=more))}</p>' if more > 0 else '')
            facts.append((s['when'], when_txt(x, lang)))
        else:
            dates_html = f'<h2>{esc(s["hours"])}</h2><p>{esc(L(lang, x["_occ"][0][1]))}</p>'
        where = ', '.join(v for v in [x.get('venue'), x.get('address'), tn + (f' ({COUNTRY[x["country"]][lang]})' if x.get('country') in COUNTRY else '')] if v)
        facts += [(s['where'], where)]
        if x.get('price'):
            facts.append((s['price'], L(lang, x['price'])))
        facts += [(s['age'], age_txt(x['a'], lang)), (s['type'], f'{cname} · {s["ein" if x["io"] == "in" else "eout"]}')]
        if x.get('organiser'):
            facts.append((s['org'], x['organiser']))
        fl = ''.join(f'<dt>{esc(k)}</dt><dd>{esc(v)}</dd>' for k, v in facts)
        link = f'<a class="btn ghost" href="{esc(x["url"])}" rel="noopener" target="_blank">{esc(s["page" if x["kind"] == "event" else "site"])} →</a>' if x.get('url') else ''
        mapl = f'<a class="btn" href="{rel(path, "")}?id={esc(x["id"])}&amp;lang={lang}">🗺️ {esc(s["onMap"])}</a>'
        img = f'<img class="big" src="{esc(img_src(path, th))}" alt="" width="640" height="400" onerror="this.remove()">' if th else ''
        desc = L(lang, x.get('d') or '')
        same_c = [y for y in ev_sort([y for y in BYCAT[x['cat']] if y is not x])][:6]
        same_t = [y for y in LIVE if y['_town'] == x['_town'] and y is not x and y['cat'] != x['cat']][:6]
        rel_html = ''
        if same_c:
            rel_html += f'<h2>{esc(s["moreIn"].format(x=cname))}</h2>' + cards(path, same_c, lang) + f'<p><a href="{rel(path, p_cat(lang, x["cat"]))}">{esc(s["catT"].format(x=cname))} →</a></p>'
        if same_t and x['_town'] in TOWN_SLUG:
            rel_html += f'<h2>{esc(s["moreTown"].format(x=tn))}</h2>' + cards(path, same_t, lang) + f'<p><a href="{rel(path, p_town(lang, x["_town"]))}">{esc(s["townT"].format(x=tn))} →</a></p>'
        body = (f'<div class="detail"><div><section class="hero"><h1>{esc(title)}</h1><p>{esc(desc)}</p><div class="cta">{mapl}{link}</div></section>'
                f'<div class="box" style="margin-top:18px">{dates_html}</div></div>'
                f'<aside class="box">{img}<dl class="facts">{fl}</dl><p class="note">{esc(s["check"])}</p></aside></div>{rel_html}')
        # JSON-LD
        if x['kind'] == 'event':
            ld = []
            for d, t in x['_occ'][:10]:
                tt = times(t)
                e = {'@context': 'https://schema.org', '@type': 'Event', 'name': title, 'startDate': iso(d, tt and tt[0]), 'url': BASE + path,
                     'eventStatus': 'https://schema.org/EventScheduled', 'eventAttendanceMode': 'https://schema.org/OfflineEventAttendanceMode',
                     'location': place_ld(x), 'typicalAgeRange': age_ld(x['a']), 'inLanguage': HTML_LANG[lang]}
                if tt and tt[1]:
                    e['endDate'] = iso(d, tt[1])
                if desc:
                    e['description'] = desc
                if th:
                    e['image'] = [img_abs(th)]
                if x.get('organiser'):
                    e['organizer'] = {'@type': 'Organization', 'name': x['organiser']}
                o = offer(x)
                if o:
                    e['offers'] = o
                if is_free(x.get('price')):
                    e['isAccessibleForFree'] = True
                ld.append(e)
        else:
            pl = dict(place_ld(x), **{'@context': 'https://schema.org', 'url': BASE + path, 'name': title})
            if desc:
                pl['description'] = desc
            if th:
                pl['image'] = img_abs(th)
            if x.get('url'):
                pl['sameAs'] = x['url']
            if is_free(x.get('price')):
                pl['isAccessibleForFree'] = True
            ld = [pl]
        md = s['actD'].format(t=title, town=tn, when=when_txt(x, lang), price=L(lang, x.get('price') or ''), age=age_txt(x['a'], lang))
        if desc:
            md += ' ' + desc
        place_t = title if tn.lower() in title.lower() or not tn else f'{title}, {tn}'
        dtitle = f'{place_t} · {s["withKids"]}'
        if len(dtitle) > 65:  # keep the town; search results cut titles at about 60 characters
            dtitle = place_t if len(place_t) <= 65 else (clip(title, 63 - len(tn)) + ', ' + tn if place_t != title else clip(title, 65))
        write(path, page(lang, path, title, md, body, alts, ld, image=img_abs(th) if th else None, doc_title=dtitle, crumbs=[(s['home'], p_hub(lang)), (cname, p_cat(lang, x['cat']))] if x['cat'] in CAT else [(s['home'], p_hub(lang))]))
    PAGES.append((p_act('en', x), alts, 'weekly'))

# ---------------------------------------------------------------- guides and About pages
PERSON = {'@type': 'Person', 'name': 'Bernardo', 'image': BASE + 'img/bernardo.jpg', 'url': BASE + p_about('en')}
ORG = {'@type': 'Organization', 'name': 'Luxembourg with kids', 'url': BASE, 'logo': BASE + 'icons/icon-512.png?v=2', 'email': EMAIL, 'founder': PERSON}
for lang in LANGS:
    s, g = S[lang], GT[lang]
    dlong = fdate(UPD, lang, True, False)
    crumbs = [(s['home'], p_hub(lang))]
    # About
    path = p_about(lang)
    t = _ab(lang, 'abT') or 'About'
    paras = ''.join(f'<p>{esc(_ab(lang, k))}</p>' for k in ('ab1', 'ab2', 'ab3') if _ab(lang, k))
    paras += f'<p>{esc(_ab(lang, "abQ"))} <a href="mailto:{EMAIL}">{EMAIL}</a></p>'
    body = (f'<section class="hero about"><img class="me" src="{rel(path, "img/bernardo.jpg")}" alt="Bernardo" width="120" height="120">'
            f'<h1>{esc(_ab(lang, "abH") or t)}</h1>{paras}</section>'
            f'<div class="box" style="margin-top:18px"><h2>{esc(g["mH"])}</h2><ul>' + ''.join(f'<li>{esc(g[m])}</li>' for m in ('m1', 'm2', 'm3', 'm4')) + '</ul>'
            f'<p><a href="{rel(path, "legal.html")}#imprint">{esc(g["contact"])} →</a></p></div>')
    ld = [{'@context': 'https://schema.org', '@type': 'AboutPage', 'url': BASE + path, 'inLanguage': HTML_LANG[lang], 'name': t,
           'mainEntity': ORG, 'dateModified': UPD.isoformat()}]
    desc = _ab(lang, 'ab1') + ' ' + _ab(lang, 'ab2')
    write(path, page(lang, path, t, desc, body, {l: p_about(l) for l in LANGS}, ld, crumbs, image=BASE + 'img/bernardo.jpg', doc_title=f'{t}: Bernardo · {s["brand"]}'))
    PAGES.append((path, {l: p_about(l) for l in LANGS}, 'monthly'))
    # guides
    for k in GLIVE:
        G, xs = GUIDES[k], GITEMS[k]
        path = p_guide(lang, k)
        title = G['t'][lang][1]
        has_ev = any(x['kind'] == 'event' for x in xs)
        lead = G['i'][lang] + ' ' + g['n_okE' if has_ev else 'n_ok'].format(n=len(xs), d=dlong)
        rows = ''.join(f'<tr><td><a href="#g{i + 1}">{esc(L(lang, x["t"]))}</a></td><td>{esc(town_name(x["_town"], lang))}</td><td>{esc(age_txt(x["a"], lang))}</td>'
                       f'<td>{esc(L(lang, x.get("price") or ""))}</td><td>{esc(s["ein" if x["io"] == "in" else "eout"])}</td></tr>' for i, x in enumerate(xs))
        tbl = (f'<h2>{esc(title.split(":")[0].split(" :")[0])}: {esc(g["at"])}</h2><div class="tblw"><table class="gt"><thead><tr><th>{esc(G["nn"][lang][:1].upper() + G["nn"][lang][1:])}</th>'
               f'<th>{esc(g["town"])}</th><th>{esc(s["age"])}</th><th>{esc(s["price"])}</th><th>{esc(s["type"])}</th></tr></thead><tbody>{rows}</tbody></table></div>')
        items = ''
        for i, x in enumerate(xs):
            th = thumb(x)
            hrs = when_txt(x, lang) if x['kind'] == 'event' else L(lang, x['_occ'][0][1])
            facts = [(s['when'] if x['kind'] == 'event' else s['hours'], hrs), (s['age'], age_txt(x['a'], lang))]
            if x.get('price'):
                facts.append((s['price'], L(lang, x['price'])))
            where = ', '.join(v for v in [x.get('venue'), x.get('address'), town_name(x['_town'], lang)] if v)
            facts.append((s['where'], where))
            links = (f'<a class="btn" href="{rel(path, "")}?id={esc(x["id"])}&amp;lang={lang}">🗺️ {esc(g["map"])}</a> '
                     + (f'<a class="btn ghost" href="{esc(x["url"])}" target="_blank" rel="noopener">{esc(g["site"])} →</a>' if x.get('url') else ''))
            img = f'<img class="gimg" src="{esc(img_src(path, th))}" alt="" loading="lazy" width="160" height="110" onerror="this.remove()">' if th else ''
            items += (f'<article class="gi box" id="g{i + 1}">{img}<h3>{i + 1}. <a href="{rel(path, p_act(lang, x))}">{esc(L(lang, x["t"]))}</a></h3>'
                      + (f'<p>{esc(L(lang, x.get("d") or ""))}</p>' if x.get('d') else '')
                      + '<dl class="facts">' + ''.join(f'<dt>{esc(a)}</dt><dd>{esc(b)}</dd>' for a, b in facts) + f'</dl><p class="cta">{links}</p></article>')
        nn = G['nn'][lang]
        babies = [x for x in xs if x['a'][0] <= 12]
        city = [x for x in xs if x['_town'] == 'Luxembourg']
        faq = [(g['q1'].format(nn=nn), g['a1'].format(n=len(xs), nn=nn, ex=ex_names(xs, lang, 4)))]
        if babies:
            faq.append((g['q2'], g['a2'].format(ex=ex_names(babies, lang, 5))))
        if city:
            faq.append((g['q3'], g['a3'].format(ex=ex_names(city, lang, 6))))
        faq_html = f'<h2>{esc(s["faq"])}</h2><div class="faq">' + ''.join(f'<details open><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faq) + '</div>'
        others = ''.join(f'<li><a href="{rel(path, p_guide(lang, o))}">{esc(GUIDES[o]["t"][lang][1])}</a></li>' for o in GLIVE if o != k)
        body = (f'<section class="hero"><h1>{esc(title)}</h1><p>{esc(lead)}</p><p class="by">{esc(g["by"].format(who="Bernardo"))} · '
                f'<a href="{rel(path, p_about(lang))}">{esc(_ab(lang, "abT"))}</a></p>'
                f'<a class="btn" href="{rel(path, "")}?lang={lang}">🗺️ {esc(s["openMap"])}</a> <span class="upd">{esc(s["upd"].format(d=dlong))}</span></section>'
                f'{tbl}{items}{faq_html}<h2>{esc(g["guides"])}</h2><ul class="chips">{others}</ul>')
        ld = [{'@context': 'https://schema.org', '@type': 'Article', 'headline': title, 'description': lead, 'inLanguage': HTML_LANG[lang], 'url': BASE + path,
               'mainEntityOfPage': BASE + path, 'dateModified': UPD.isoformat(), 'author': PERSON, 'publisher': {k2: v for k2, v in ORG.items() if k2 != 'founder'}},
              item_list_ld(title, path, xs, lang),
              {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]}]
        alts = {l: p_guide(l, k) for l in LANGS}
        img0 = next((img_abs(thumb(x)) for x in xs if thumb(x)), None)
        write(path, page(lang, path, title, lead, body, alts, ld, crumbs, image=img0))
        PAGES.append((path, alts, 'daily'))

# ---------------------------------------------------------------- sitemap, llms.txt
seen_p = set()
with open(os.path.join(SITE, 'sitemap.xml'), 'w', encoding='utf-8') as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n')
    f.write(f'<url><loc>{BASE}</loc><lastmod>{UPD.isoformat()}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>\n')
    for _, alts, freq in PAGES:
        for l, p in alts.items():
            if p in seen_p:
                continue
            seen_p.add(p)
            al = ''.join(f'<xhtml:link rel="alternate" hreflang="{HREFLANG[k]}" href="{BASE + q}"/>' for k, q in alts.items())
            al += f'<xhtml:link rel="alternate" hreflang="x-default" href="{BASE + alts["en"]}"/>'
            pr = '0.9' if p.count('/') == 1 else '0.6' if '/a/' in p else '0.8'
            f.write(f'<url><loc>{BASE + p}</loc>{al}<lastmod>{UPD.isoformat()}</lastmod><changefreq>{freq}</changefreq><priority>{pr}</priority></url>\n')
    f.write('</urlset>\n')

s = S['en']
ll = [f'# {s["brand"]}', '',
      f'> A free, map-first guide to things to do with babies, toddlers and children in Luxembourg: {len(PLACES)} places and {len(ev30)} family events in the next 30 days, '
      'with dates, opening hours, prices, age ranges and a link to each official page. Available in English, French, German, Luxembourgish, Portuguese, Spanish, Italian and Russian. '
      f'Pages are rebuilt daily; listings last updated {UPD.isoformat()}.', '',
      'Every listing states only what its official page says; unknown hours or prices are marked as such. Parents should check the official page before going.', '',
      '## Start here', '',
      f'- [Things to do with kids in Luxembourg]({BASE}en/): overview, this weekend, FAQ',
      f'- [Que faire avec des enfants au Luxembourg]({BASE}fr/)', f'- [Was mit Kindern in Luxemburg unternehmen]({BASE}de/)',
      f'- [Wat mat Kanner zu Lëtzebuerg maachen]({BASE}lb/)', f'- [O que fazer com crianças no Luxemburgo]({BASE}pt/)',
      f'- [Qué hacer con niños en Luxemburgo]({BASE}es/)', f'- [Cosa fare con i bambini in Lussemburgo]({BASE}it/)', f'- [Куда пойти с детьми в Люксембурге]({BASE}ru/)', f'- [Interactive map]({BASE}): filter by age, date and travel time from home', '',
      '## Ideas', ''] + [f'- [{LISTS[k]["en"][1]}]({BASE + p_list("en", k)})' for k in LIST_ORDER] + ['', '## Guides for parents', ''] + [f'- [{GUIDES[k]["t"]["en"][1]}]({BASE + p_guide("en", k)}): {len(GITEMS[k])} places' for k in GLIVE] + \
     ['', f'- [About: who makes this site and how listings are checked]({BASE + p_about("en")})', ''] + ['', '## By type of activity', ''] + \
     [f'- [{CAT[c][1]["en"][1]} in Luxembourg]({BASE + p_cat("en", c)}): {len(BYCAT[c])} listings' for c in CATS] + ['', '## By town', ''] + \
     [f'- [Things to do with kids in {town_name(t, "en")}]({BASE + p_town("en", t)})' for t in TOWN_PAGES] + ['', '## Optional', '',
      f'- [Sitemap]({BASE}sitemap.xml): every activity page in {len(LANGS)} languages', '']
with open(os.path.join(SITE, 'llms.txt'), 'w', encoding='utf-8') as f:
    f.write('\n'.join(ll))
print(f'{len(LIVE)} listings ({len(PLACES)} places, {len(EVENTS)} events), {len(CATS)} categories, {len(TOWN_PAGES)} towns, {len(seen_p) + 1} URLs in sitemap')
