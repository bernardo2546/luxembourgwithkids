"""Build site/sources.html from data/sources.md (English) and tools/sources_zh.json (Chinese).

    python3 tools/build_sources.py
"""
import html, json, os, re

ROOT = os.path.join(os.path.dirname(__file__), '..')
md = open(f'{ROOT}/data/sources.md', encoding='utf-8').read()
zh = json.load(open(f'{ROOT}/tools/sources_zh.json', encoding='utf-8'))


def cell(c):
    c = c.strip()
    if c.startswith('https://'):
        label = re.sub(r'^https://(www\.)?', '', c).rstrip('/')
        return '<a href="%s" rel="noopener">%s</a>' % (html.escape(c), html.escape(label))
    return html.escape(c)


def table(heads, rows):
    th = ''.join('<th scope="col">%s</th>' % html.escape(h) for h in heads)
    trs = '\n'.join('<tr>' + ''.join(('<th scope="row">%s</th>' if i == 0 else '<td>%s</td>') % cell(c)
                                     for i, c in enumerate(r)) + '</tr>' for r in rows)
    return '<div class="tbl"><table>\n<thead><tr>%s</tr></thead>\n<tbody>\n%s\n</tbody></table></div>' % (th, trs)


# Parse the markdown: tables, "## " headings and paragraphs, in order.
en_parts, tbl = [], None
for line in md.splitlines() + ['']:
    if line.startswith('|'):
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if tbl is None:
            tbl = [cells, []]
        elif not set(''.join(cells)) <= set('-: '):
            tbl[1].append(cells)
        continue
    if tbl:
        en_parts.append(table(*tbl)); tbl = None
    if line.startswith('# ') or not line.strip():
        continue
    if line.startswith('## '):
        en_parts.append('<h2>%s</h2>' % html.escape(line[3:]))
    else:
        en_parts.append('<p>%s</p>' % html.escape(line))

en = ('<div class="wrap" lang="en" data-l="en">\n<a class="back" href="./">&larr; Back to the map</a>\n<h1>Sources and method</h1>\n'
      '<p>Every listing on Luxembourg with kids comes from a public source. These tables show what was crawled on 14 December 2026, '
      'what each source covers and how it was read.</p>\n' + '\n'.join(en_parts) + '\n</div>')
zhp = ('<div class="wrap" lang="zh-CN" data-l="zh" hidden>\n<a class="back" href="./">&larr; %s</a>\n<h1>%s</h1>\n<p>%s</p>\n%s\n<p>%s</p>\n<h2>%s</h2>\n%s\n<p>%s</p>\n</div>'
       % (zh['back'], zh['title'], html.escape(zh['intro']), table(zh['heads'], zh['rows']), html.escape(zh['total']),
          html.escape(zh['h2']), table(zh['heads2'], zh['rows2']), html.escape(zh['notes'])))

page = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sources and method · Luxembourg with kids</title>
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff8f0,#17130f);--ink:light-dark(#2d2420,#f6ece3);--mute:light-dark(#76665c,#b9a99c);--card:light-dark(#ffffff,#221c17);--line:light-dark(#f0dfcc,#3a3027);--coral:light-dark(#f2604f,#ff7d6d)}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 ui-rounded,"SF Pro Rounded","Nunito","Segoe UI",system-ui,sans-serif}
.wrap{max-width:1100px;margin:0 auto;padding:24px max(16px,4vw) 48px}
.back{font-weight:800;color:var(--coral);text-decoration:none}
h1{font-size:clamp(28px,4vw,40px);line-height:1.1;margin:18px 0 8px;font-weight:900;letter-spacing:-.02em}
h2{font-size:22px;margin:36px 0 0;font-weight:900}
p{color:var(--mute);max-width:70ch}
.tbl{overflow-x:auto;background:var(--card);border:1px solid var(--line);border-radius:20px;margin-top:20px}
table{border-collapse:collapse;width:100%;font-size:14px}
th,td{text-align:left;vertical-align:top;padding:12px 14px;border-bottom:1px solid var(--line)}
thead th{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--mute)}
tbody tr:last-child>*{border-bottom:0}
tbody th{font-weight:800;min-width:180px}
td{overflow-wrap:anywhere}
a{color:inherit}
</style>
</head>
<body>
''' + en + '\n' + zhp + '''
<script>
// Show the language picked on the map page (saved there), or ?lang=xx. Languages without a version fall back to English.
(()=>{let l=new URLSearchParams(location.search).get('lang');try{l=l||JSON.parse(localStorage.getItem('lwk4')||'{}').lang}catch(e){}
const pick=document.querySelector('[data-l="'+l+'"]');if(!pick)return;
document.querySelectorAll('[data-l]').forEach(e=>e.hidden=e!==pick);document.documentElement.lang=pick.lang;document.title=pick.querySelector('h1').textContent+' · Luxembourg with kids'})();
</script>
</body>
</html>
'''
open(f'{ROOT}/site/sources.html', 'w', encoding='utf-8').write(page)
print('wrote site/sources.html')
