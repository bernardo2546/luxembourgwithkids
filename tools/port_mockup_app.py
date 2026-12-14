"""Port the mock-up's app.js (artifact version) to the live site's app.js.

The artifact ships base64 map tiles and data.js; the live site reads range-requested
PMTiles and JSON files, and has a footer link to sources.html. Usage:
    python3 tools/port_mockup_app.py path/to/mockup/app.js site/app.js
"""
import sys

SRC_LINK = {'en': 'Sources and method', 'fr': 'Sources et méthode', 'de': 'Quellen und Methode',
            'lb': 'Quellen a Method', 'zh': '来源与方法'}

TILES = r'''// Vector tiles are static PMTiles files read with HTTP range requests (only the tiles in view are downloaded).
const BASE=new URL('.',location.href).href;
const TILES={t:new pmtiles.PMTiles(BASE+'tiles/t.pmtiles'),b:new pmtiles.PMTiles(BASE+'tiles/b.pmtiles')};
maplibregl.addProtocol('pm',async(p)=>{
 const u=p.url;
 if(u.startsWith('pm://fonts/')){const k=u.slice(11).split('/').map(decodeURIComponent).join('/').split(',')[0].replace(/ /g,'-');const r=await fetch(BASE+'fonts/'+k+'.pbf');return{data:r.ok?await r.arrayBuffer():new ArrayBuffer(0)}}
 const m=u.match(/^pm:\/\/(\w+)\/(\d+)\/(\d+)\/(\d+)/);
 const t=await TILES[m[1]].getZxy(+m[2],+m[3],+m[4]);
 return{data:t?t.data:new ArrayBuffer(0)};
});

'''


EXTRA_CATS = {'library': ('#9a6a2f', {'en': 'Libraries', 'fr': 'Bibliothèques', 'de': 'Bibliotheken', 'lb': 'Bibliothéiken', 'zh': '图书馆'}),
              'sport': ('#4b5bd6', {'en': 'Sport', 'fr': 'Sport', 'de': 'Sport', 'lb': 'Sport', 'zh': '运动'}),
              'shopping': ('#5c6b7a', {'en': 'Shopping centres', 'fr': 'Centres commerciaux', 'de': 'Einkaufszentren',
                                       'lb': 'Akafszentren', 'zh': '购物中心'})}


def add_categories(s):
    # Categories that the crawl has but the mock-up's colour table and legends may lack.
    import re
    for cat, (col, names) in EXTRA_CATS.items():
        m = re.search(r"const COL=\{[^}]*\}", s)
        if cat + ':' not in m.group(0):
            s = s[:m.end() - 1] + ",%s:'%s'" % (cat, col) + s[m.end() - 1:]
        lang = None
        lines = s.split('\n')
        for i, line in enumerate(lines):
            m2 = re.match(r"(?:const T=\{)?\s*(en|fr|de|lb|zh):\{", line)
            if m2:
                lang = m2.group(1)
            j = line.find('legend:{')
            if j >= 0 and lang in names:
                k = line.index('}', j)
                if (cat + ':') not in line[j:k]:
                    line = line[:k] + ",%s:'%s'" % (cat, names[lang]) + line[k:]
                lines[i] = line
        s = '\n'.join(lines)
    return s


def port(s):
    s = add_categories(s)
    # Hide the event-page button when an item has no verified official URL.
    old = "'<a class=\"go\" href=\"'+esc(x.url)+'\" target=\"_blank\" rel=\"noopener\">'+t(x.kind==='place'?'site':'page')+' <span aria-hidden=\"true\">→</span></a></div>'"
    if old in s:
        s = s.replace(old, "(x.url?'<a class=\"go\" href=\"'+esc(x.url)+'\" target=\"_blank\" rel=\"noopener\">'+t(x.kind==='place'?'site':'page')+' <span aria-hidden=\"true\">→</span></a>':'')+'</div>'")
    else:
        print('warning: event-page link pattern not found')
    # Photos and logos are remote URLs on the live site; hide any that fail to load.
    s = s.replace('<img alt="" src=', '<img alt="" onerror="this.remove()" src=')
    s = s.replace('<img alt="" loading="lazy" src=', '<img alt="" onerror="this.remove()" loading="lazy" src=')
    a = s.index('const FILES={},SIZES=')
    b = s.index('function initMap(){')
    s = s[:a] + TILES + s[b:]
    old = "load('low',true).then(()=>{$('load').hidden=true;load('hi');load('b')})"
    assert old in s, 'tile loader call not found'
    s = s.replace(old, "TILES.t.getHeader().then(()=>{$('load').hidden=true})")
    s = s.replace('const ITEMS=window.LWK_DATA,', 'const ITEMS=window.LWK_DATA||[],')
    # Add the footer link label to every language block that lacks one.
    out = []
    lang = None
    for line in s.split('\n'):
        for code in SRC_LINK:
            if line.startswith(code + ':{') or line.startswith(' ' + code + ':{') or line.startswith('const T={' + code + ':{'):
                lang = code
        if line.startswith(' foot:') and lang and 'srcLink' not in block_of(out, lang):
            line = " srcLink:'" + SRC_LINK[lang] + "'," + line
        out.append(line)
    return '\n'.join(out)


def block_of(lines, lang):
    # Text from the start of the current language block to now.
    for i in range(len(lines) - 1, -1, -1):
        if (lang + ':{') in lines[i]:
            return '\n'.join(lines[i:])
    return ''


if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    open(dst, 'w').write(port(open(src).read()))
