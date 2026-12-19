"""Tell Bing (and the other IndexNow engines, which feed ChatGPT search and Copilot) which pages changed.

Run after deploy: python3 .github/scripts/indexnow.py site
Sends every hub, type, idea and town page (they change daily) plus activity pages that are new since the
previous deploy (compared with the sitemap that was live before this deploy, saved to /tmp/old-sitemap.xml). Never fails the workflow.
"""
import json, os, re, sys, urllib.request

KEY = '377b48ca850773065196091384f7fb9d'
SITE = sys.argv[1] if len(sys.argv) > 1 else 'site'
HOST = open(os.path.join(SITE, 'CNAME')).read().strip()
LOC = re.compile(r'<loc>([^<]+)</loc>')

def main():
    new = LOC.findall(open(os.path.join(SITE, 'sitemap.xml'), encoding='utf-8').read())
    try:  # saved by the workflow before this deploy replaced it
        old = set(LOC.findall(open(os.environ.get('OLD_SITEMAP', '/tmp/old-sitemap.xml'), encoding='utf-8').read()))
        if not old:
            raise ValueError('empty')
    except Exception as e:
        print('previous sitemap not readable, sending all pages:', e)
        old = set()
    urls = [u for u in new if '/a/' not in u or u not in old][:10000]
    if not urls:
        print('nothing to send'); return
    body = json.dumps({'host': HOST, 'key': KEY, 'keyLocation': f'https://{HOST}/{KEY}.txt', 'urlList': urls}).encode()
    req = urllib.request.Request('https://api.indexnow.org/indexnow', data=body, headers={'Content-Type': 'application/json; charset=utf-8'})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            print('IndexNow', r.status, len(urls), 'URLs')
    except Exception as e:
        print('IndexNow failed (not fatal):', e)

if __name__ == '__main__':
    main()
