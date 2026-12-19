#!/usr/bin/env python3
"""Builds the public pages of the site from the labs Mar chose (December 2026).

Each public page is its lab, as it is, with three changes only:
  - its relative addresses become absolute, so it works from its public address (the code it uses stays in labs/downtown);
  - its <title> and the sharing tags are the site's (no 'noindex');
  - a first line says which lab it comes from.
Each film's page (/films/<slug>/) is View Films with that film open; see films().

To change a page, change its lab and run this again from the site's folder:  python3 labs/downtown/integrar.py
"""
import os, re, html, json, hashlib

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = 'https://mardelcorral.com'
OLD_SITE = 'https://javieroran.github.io'
CARD = SITE + '/media/social/home-card.jpg'
# Each description says only what the site itself says (About, View Films, Photo, Fragile and Contact, Dec 2026).
PAGES = [
    # lab, public folder, title, description, og image, image alt
    ('enter/1b-p', '', 'Mar del Corral — Director & Writer',
     'Mar del Corral is a Spanish-Dominican director and writer, based in Madrid and working worldwide. '
     'Her debut feature, Fragile, is in development.', CARD, 'Mar del Corral — director & writer'),
    ('view/1', 'work', 'View Films — Mar del Corral',
     'Films directed by Mar del Corral for Grey Goose × Idris Elba, adidas, Volkswagen, Freda and Spain’s Ministry of '
     'Equality, and For Hemma, a Vimeo Staff Pick.', CARD, 'Mar del Corral — films'),
    ('about/3', 'about', 'About — Mar del Corral',
     'Mar del Corral is a Spanish-Dominican director and writer. Her work has been recognised at Cannes Lions, CICLOPE '
     'and the Gerety Awards, alongside a Vimeo Staff Pick.', CARD, 'Mar del Corral — director & writer'),
    ('archive/2', 'photo', 'Photo — Mar del Corral',
     'Photographs by Mar del Corral, in fourteen series: Underneath, Exchanges, Public Life, After Hours, Refractions, '
     'Winter Light, In Transit and more.', CARD, 'Mar del Corral — photographs'),
    ('fragiles/t2', 'fragiles', 'Fragile — A Feature Film by Mar del Corral',
     'One summer night in Usera, Madrid, Léonie and Javi find themselves looking after a little girl. '
     'Mar del Corral’s debut feature, in development with producer Maite Miqueo.',
     SITE + '/media/social/fragiles-card.jpg', 'Fragile — a feature film by Mar del Corral'),
    ('contact/2', 'contact', 'Contact — Mar del Corral',
     'Contact Mar del Corral, director and writer: hello@mardelcorral.com. Represented in Spain by ROMA; fiction with '
     'MAMMA TEAM.', CARD, 'Mar del Corral — director & writer'),
    # The site's fine print, reached from Contact and from the cookies banner: served, but kept out of search results
    # and out of the sitemap (NOINDEX).
    ('privacy/1', 'privacy', 'Privacy & cookies — Mar del Corral',
     'How mardelcorral.com treats your data: what the site keeps without asking, the films on Vimeo, and Google '
     'Analytics, only with your consent.', CARD, 'Mar del Corral — director & writer'),
    # The page GitHub Pages gives for any address that is not on the site: not indexed, no sharing card.
    ('404', '404.html', 'Out of frame — Mar del Corral', None, None, None),
]

NOINDEX = {'privacy'}
ANALYTICS = True
if not ANALYTICS:
    PAGES = [p for p in PAGES if p[1] != 'privacy']


# Structured data (schema.org, JSON-LD): who Mar is, from About and Contact, word for word where it can be; the site;
# and Fragile as About and Fragile's cover describe it. Nothing that the site does not say.
PERSON_ID = SITE + '/#mar'
PERSON = {
    '@type': 'Person', '@id': PERSON_ID, 'name': 'Mar del Corral', 'url': SITE + '/',
    'jobTitle': 'Director & Writer', 'hasOccupation': [{'@type': 'Occupation', 'name': 'Film director'},
                                                       {'@type': 'Occupation', 'name': 'Screenwriter'}],
    'description': 'Mar del Corral is a Spanish-Dominican director and writer.',
    'birthPlace': {'@type': 'Place', 'name': 'Santo Domingo'},
    'homeLocation': {'@type': 'Place', 'name': 'Madrid, Spain'},
    'alumniOf': {'@type': 'CollegeOrUniversity', 'name': 'London Metropolitan University'},
    'email': 'mailto:hello@mardelcorral.com', 'image': CARD,
    'sameAs': ['https://www.instagram.com/mardelcorral/', 'https://vimeo.com/mardelcorral',
               'https://www.salveroma.tv/director/mar-del-corral/'],
    'award': ['Cannes Lions, Silver Lion · Sustainable Development Goals (2022)', 'Gerety Awards, Gold · Health Cut (2021)',
              'Shiny Awards, New Director Winner (2021)', 'CICLOPE Festival, Bronze · Production / Choreography (2019)',
              'Vimeo Staff Pick (2019)'],
}
WEBSITE = {'@type': 'WebSite', '@id': SITE + '/#site', 'name': 'Mar del Corral', 'url': SITE + '/', 'inLanguage': ['en', 'es'],
           'author': {'@id': PERSON_ID}}
FRAGILE = {
    '@type': 'Movie', 'name': 'Fragile', 'alternateName': 'Frágiles', 'url': SITE + '/fragiles/',
    'description': 'One summer night in Usera, Madrid, Léonie and Javi find themselves looking after a little girl.',
    'image': SITE + '/media/social/fragiles-card.jpg', 'creativeWorkStatus': 'In development',
    'countryOfOrigin': {'@type': 'Country', 'name': 'Spain'}, 'contentLocation': {'@type': 'Place', 'name': 'Usera, Madrid'},
    'director': {'@id': PERSON_ID}, 'author': {'@id': PERSON_ID}, 'producer': {'@type': 'Person', 'name': 'Maite Miqueo'},
    'award': 'CIMA Impulsa VII (2026–2027), Official Selection · Fiction Feature Film',
}
FILMS = json.load(open(os.path.join(ROOT, 'data/films.json'), encoding='utf-8'))
LD = {
    '': [WEBSITE, PERSON],
    'work': [{'@type': 'CollectionPage', '@id': SITE + '/work/', 'url': SITE + '/work/', 'name': 'View Films — Mar del Corral',
              'author': {'@id': PERSON_ID},
              'hasPart': [{'@id': SITE + '/films/' + f['slug'] + '/#film'} for f in FILMS]}, PERSON],
    'about': [{'@type': 'ProfilePage', 'url': SITE + '/about/', 'mainEntity': {'@id': PERSON_ID}}, PERSON],
    'fragiles': [FRAGILE, PERSON],
    'contact': [{'@type': 'ContactPage', 'url': SITE + '/contact/', 'about': {'@id': PERSON_ID}}, PERSON],
}


def ld(folder):
    if folder not in LD:
        return ''
    data = json.dumps({'@context': 'https://schema.org', '@graph': LD[folder]}, ensure_ascii=False, separators=(',', ':'))
    return '<script type="application/ld+json">' + data.replace('</', '<\\/') + '</script>'


def head_tags(folder, title, desc, image, alt, og_type='website', graph=None):
    url = SITE + '/' + (folder + '/' if folder else '')
    e = lambda s: html.escape(s, quote=True)
    if graph:
        data = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':'))
        jsonld = '<script type="application/ld+json">' + data.replace('</', '<\\/') + '</script>'
    else:
        jsonld = ld(folder)
    return '\n'.join([
        f'<title>{e(title)}</title>',
        f'<meta name="description" content="{e(desc)}">',
        '<link rel="icon" type="image/png" href="/assets/favicon.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">',
        f'<link rel="canonical" href="{url}">',
        f'<meta property="og:site_name" content="Mar del Corral"><meta property="og:type" content="{og_type}">',
        f'<meta property="og:url" content="{url}"><meta property="og:title" content="{e(title)}">',
        f'<meta property="og:description" content="{e(desc)}">',
        f'<meta property="og:image" content="{image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
        f'<meta property="og:image:alt" content="{e(alt)}">',
        '<meta property="og:locale" content="en_GB">',
        f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title)}">',
        f'<meta name="twitter:description" content="{e(desc)}">',
        f'<meta name="twitter:image" content="{image}"><meta name="twitter:image:alt" content="{e(alt)}">',
    ] + ([jsonld] if jsonld else []))


def absolute(src, lab):
    base = '/labs/downtown/' + lab + '/'
    def fix(m):
        q, path = m.group(1), m.group(2)
        return q + os.path.normpath(base + path).replace('\\', '/') + ('/' if path.endswith('/') else '') + q
    # Quoted relative addresses: "../x.css", './y.js', `../z/`.
    return re.sub(r'(["\'`])(\.\.?/[^"\'`\s$]*)\1', fix, src)


# GitHub Pages lets browsers keep every file for 10 minutes. After a new version is published, a returning visitor
# could get the new page with some of the old code (or the reverse), and code split over several files that no longer
# match can stop a page altogether. So each public page carries an import map: every module of labs/downtown is asked
# for with a mark of its contents (?v=...), and a changed file is always fetched again, never mixed with an old one.
# The same mark goes on the page's own style sheets.
def version(path):
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:10]


def importmap():
    base = os.path.join(ROOT, 'labs/downtown')
    imports = {}
    for d, _, files in os.walk(base):
        for n in sorted(files):
            if n.endswith('.js'):
                p = os.path.join(d, n)
                url = '/' + os.path.relpath(p, ROOT).replace(os.sep, '/')
                imports[url] = url + '?v=' + version(p)
    return '<script type="importmap">' + json.dumps({'imports': dict(sorted(imports.items()))}, separators=(',', ':')) + '</script>'


# Loading (Dec 2026): a page's modules are asked for all at once, as soon as the page arrives (modulepreload), instead
# of one step of imports after another (the Home's went four deep: persiana, corte, doors, routes, each waiting for the
# one before). The same files, by the same addresses as the import map, so nothing is fetched twice.
IMPORT = re.compile(r'''(?:import|export)\s*(?:[^'"`;]*?\sfrom\s*)?['"]([^'"]+\.js)['"]''')


def graph(code, base):
    seen, todo = [], [(code, base)]
    while todo:
        text, at = todo.pop()
        for spec in IMPORT.findall(text):
            if spec.startswith('/'):
                url = spec
            elif spec.startswith('.'):
                url = os.path.normpath(os.path.join(os.path.dirname(at), spec)).replace(os.sep, '/')
            else:
                continue
            f = os.path.join(ROOT, url.lstrip('/'))
            if url in seen or not os.path.isfile(f) or not url.startswith('/labs/downtown/'):
                continue
            seen.append(url)
            todo.append((open(f, encoding='utf-8').read(), url))
    return seen


# And what a page cannot start without, asked for with its modules: the Home's catalogue of photographs and its first
# shot (the edit opens on It's Not a Place, on a phone and on a computer); View Films' list of films, and on a film's
# own address its still, which is the one in front.
FILMS_JSON = '<link rel="preload" href="/data/films.json" as="fetch" crossorigin>'


def first_needs(folder):
    if folder == '':
        return ('<link rel="preload" href="/media/archive/catalog.json" as="fetch" crossorigin>'
                '<link rel="preload" href="/media/films/no-es-un-lugar/frame-29-small.webp" as="image" fetchpriority="high">')
    if folder == 'work':
        return FILMS_JSON
    if folder.startswith('films/'):
        slug = folder.split('/')[1]
        poster = next(f['poster'] for f in json.load(open(os.path.join(ROOT, 'data/films.json'), encoding='utf-8')) if f['slug'] == slug)
        return FILMS_JSON + f'<link rel="preload" href="{poster}" as="image" fetchpriority="high">'
    return ''


def preload_modules(out, folder=''):
    code = ''.join(re.findall(r'<script type="module">(.*?)</script>', out, flags=re.S))
    mods = graph(code, '/index.html')
    tags = ''.join(f'<link rel="modulepreload" href="{u}?v={version(os.path.join(ROOT, u.lstrip("/")))}">' for u in mods)
    tags += first_needs(folder)
    return out.replace('</script>', '</script>' + tags, 1) if tags else out


def stamp_styles(out):
    def fix(m):
        url = m.group(2)
        p = os.path.join(ROOT, url.lstrip('/'))
        return m.group(1) + url + ('?v=' + version(p) if os.path.isfile(p) else '') + m.group(3)
    return re.sub(r'(<link rel="stylesheet" href=")(/labs/downtown/[^"?]+\.css)(")', fix, out)


# The fonts are served by the site itself: each page keeps exactly the faces it asked Google for (assets/fonts/<key>.css
# is the same style sheet with the same files, saved once), so nothing about the type changes, and no visit asks Google
# for anything. The Latin files of Syne and of Caslon (upright and italic) are asked for at once, before the page needs
# them.
PRELOAD = ['syne-8vIH7w4qzmVxm2BL9G78HEY.woff2', 'librecaslontext-DdT878IGsGw1aF1JU10PUbTvNNaDMfq41-JJHRO0.woff2',
           'librecaslontext-DdT678IGsGw1aF1JU10PUbTvNNaDMfq95-BDGjG2u9s.woff2']


def local_fonts(out, lab):
    out = re.sub(r'<link rel="preconnect" href="https://fonts\.(googleapis|gstatic)\.com"( crossorigin)?>\s*', '', out)
    def fix(m):
        url = html.unescape(m.group(1) or m.group(2))
        key = hashlib.sha1(url.encode()).hexdigest()[:8]
        css = os.path.join(ROOT, 'assets/fonts', key + '.css')
        assert os.path.isfile(css), (lab, url)
        pre = ''.join(f'<link rel="preload" href="/assets/fonts/{n}" as="font" type="font/woff2" crossorigin>' for n in PRELOAD)
        return pre + f'<link rel="stylesheet" href="/assets/fonts/{key}.css?v={version(css)}">'
    google = r'(https://fonts\.googleapis\.com/css2\?[^"]+)'
    out, n = re.subn(r'<link (?:rel="stylesheet" href="' + google + r'"|href="' + google + r'" rel="stylesheet")>', fix, out)
    assert n == 1 and 'fonts.g' not in out, (lab, n)
    return out


# The shared art direction (approved Dec 2026: B — Cinematic Cohesion on A's editorial base, with the final review's
# decisions), in labs/downtown/cohesion. Before anything is drawn, each public page is marked with what it is (its
# section) and how it was reached (by the cut from another section, or entering), which the direction's style sheet
# and code read; then the style sheet and the code are linked.
COHESION_MARK = ("<script>(function(){try{var inFrame=window.top!==window,h=document.documentElement;"
    r"function key(p){return p==='/'?'home':/^\/(work|films)\//.test(p)?'work':/^\/(photo|archive)\//.test(p)?'photo':/^\/about\//.test(p)?'about':/^\/fragiles\//.test(p)?'fragile':/^\/contact\//.test(p)?'contact':/^\/privacy\//.test(p)?'privacy':'other'}"
    "var ORDER={home:-1,work:0,about:1,photo:2,fragile:3,contact:4,privacy:5,other:5};"
    "h.dataset.expDir='u';h.dataset.expPage=key(location.pathname);if(inFrame)h.dataset.expFrame='1';h.classList.add('exp-a','exp-b','exp-u');"
    "window.__expCut=function(){var f=null;try{var a=window.navigation&&navigation.activation&&navigation.activation.from;if(a&&a.url)f=new URL(a.url)}catch(e){}"
    "try{if(!f&&document.referrer)f=new URL(document.referrer)}catch(e){}"
    "if(!f||f.origin!==location.origin)return null;var A=key(f.pathname),B=key(location.pathname);"
    "if(A==='home')return null;if(B==='home')return inFrame?'down':null;if(A===B)return null;return ORDER[B]>ORDER[A]?'fwd':'back'};"
    "h.dataset.expArrive=window.__expCut()?'cut':'enter'}catch(e){}})();</script>"
    '<link rel="stylesheet" href="/labs/downtown/cohesion/cohesion.css">'
    "<script type=\"module\">import '/labs/downtown/cohesion/cohesion.js';</script>")


def build(lab, folder, title, desc, image, alt, og_type='website', graph=None, post=None):
    src = open(os.path.join(ROOT, 'labs/downtown', lab, 'index.html'), encoding='utf-8').read()
    out = absolute(src, lab)
    # The page gets its icons from here; a lab that already names them must not end up with them twice.
    out = re.sub(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>\n?', '', out)
    page = folder.endswith('.html')
    if page:
        tags = f'<title>{html.escape(title)}</title>\n<link rel="icon" type="image/png" href="/assets/favicon.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">'
    else:
        if folder not in NOINDEX:
            out = re.sub(r'<meta name="robots" content="noindex">\s*', '', out)
        tags = head_tags(folder, title, desc, image, alt, og_type, graph)
    out, n = re.subn(r'<title>.*?</title>', lambda m: tags, out, count=1, flags=re.S)
    assert n == 1, lab
    out = re.sub(r'<!DOCTYPE html>|<!doctype html>', f'<!DOCTYPE html>\n<!-- Built from labs/downtown/{lab} by labs/downtown/integrar.py. Edit the lab, then run it again. -->', out, count=1)
    # Analytics (only on mardelcorral.com, only with consent: see analytics.js), first of the page's modules, so that
    # it knows the address the visit arrived at. Public pages only: the labs never carry it.
    # Off since 14 Dec 2026, at the client's request: the experience comes before any measuring. ANALYTICS = True puts it
    # back (and the page Privacy & cookies with it); all the work is kept (analytics.js, privacy/1).
    out, n = re.subn(r'(<meta charset="utf-8">)', lambda m: m.group(1) + '\n' + importmap()
                     + ('<script type="module">import \'/labs/downtown/analytics.js\';</script>' if ANALYTICS else '')
                     + COHESION_MARK,
                     out, count=1, flags=re.I)
    assert n == 1, lab
    out = preload_modules(out, '' if page else folder)
    out = stamp_styles(out)
    out = local_fonts(out, lab)
    left = re.findall(r'["\'`]\.\.?/', out)
    assert not left, (lab, left)
    if post:
        out = post(out)
    path = os.path.join(ROOT, folder) if page else os.path.join(ROOT, folder, 'index.html')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(out)
    print('  /' + (folder + ('' if page else '/') if folder else ''), '<-', lab)


# Each film has its own address, /films/<slug>/ (Dec 2026): it is View Films itself, built from the same lab, which
# opens that film's room on arrival and waits at Play film, exactly as a film chosen on the wheel. While a film is
# open, View Films shows that address; closing it returns to /work/. So a film can be shared, reloaded, found by
# Google and reached with Back and Forward, and nothing in the way the films are seen changes.
# Each film's words, moments and credits are kept in _films/<slug>.html (the old film page; not published, as nothing
# whose name starts with _ is). They go into the film's page as it is written there, hidden (the page shows them in
# the film's room, which View Films reads from the page); search engines read them there.
# Upload dates and lengths: Mar's own Vimeo (vimeo.com/api/oembed.json), checked on 13 Dec 2026.
VIMEO_DATE = {'altius': '2024-10-12', 'for-hemma': '2019-05-21', 'just-ball': '2024-01-11', 'meet-cycle': '2021-04-24',
              'no-es-un-lugar': '2025-08-07', 'the-del-pieros': '2023-06-02', 'where-dreams-find-their-way': '2024-10-12'}
VIMEO_SECONDS = {'altius': 45, 'for-hemma': 281, 'just-ball': 95, 'meet-cycle': 114, 'no-es-un-lugar': 69,
                 'the-del-pieros': 66, 'where-dreams-find-their-way': 93}
OLD = re.compile(r'<link rel="preload" href="/assets/(intertight|librecaslontext|anton)\.woff2"[^>]*>\s*'
                 r'|<link rel="stylesheet" href="/app/[^"]+">\s*|<script type="module" src="/app/[^"]+"></script>\s*')


def films():
    order = json.load(open(os.path.join(ROOT, 'data/films.json'), encoding='utf-8'))
    pages = []
    for f in order:
        slug = f['slug']
        src = open(os.path.join(ROOT, '_films', slug + '.html'), encoding='utf-8').read().replace(OLD_SITE, SITE)
        meta = lambda prop, attr='property': html.unescape(re.search(r'<meta ' + attr + '="' + prop + '" content="([^"]*)"', src).group(1))
        title = html.unescape(re.search(r'<title>(.*?)</title>', src).group(1))
        desc, image, alt = meta('description', 'name'), meta('og:image'), meta('og:image:alt')
        embed = re.search(r'data-vimeo="([^"]+)"', src).group(1)
        body = src.split('<body>', 1)[1]
        text = body[body.index('<section class="film-opening">'):body.index('<div class="return-back"')]
        text = re.sub(r'<nav class="film-nav".*?</nav>', '', text, flags=re.S)
        text = re.sub(r'\s(?:id|style)="[^"]*"', '', text)
        text = re.sub(r'<img(?![^>]*loading=)', '<img loading="lazy"', text)
        head = re.search(r'<div class="inside-title"><h1>(.*?)</h1><p>(.*?)</p></div>', text)
        name, client = head.group(1), head.group(2)
        text = text.replace(head.group(0), f'<div class="inside-title"><p class="name">{name}</p><p>{client}</p></div>', 1)
        url = SITE + '/films/' + slug + '/'
        video = {'@type': 'VideoObject', '@id': url + '#film', 'name': html.unescape(name), 'url': url,
                 'description': desc, 'thumbnailUrl': image, 'uploadDate': VIMEO_DATE[slug],
                 'duration': 'PT%dM%dS' % divmod(VIMEO_SECONDS[slug], 60), 'embedUrl': embed,
                 'director': {'@id': PERSON_ID}, 'isPartOf': {'@id': SITE + '/work/'}}

        def post(out, name=name, client=client, text=text):
            out, n = re.subn(r'<h1 class="sr">[^<]*</h1>', f'<h1 class="sr">{name} — {client}</h1>', out, count=1)
            assert n == 1
            out, n = re.subn(r'</body>', f'<div class="film-source" hidden>{text}</div>\n</body>', out, count=1)
            assert n == 1
            return out
        build('view/1', 'films/' + slug, title, desc, image, alt, 'video.other', [video, PERSON], post)
        pages.append((url, html.unescape(name)))
    return pages


# Addresses a page has left: they stay, and send the visitor on to where the page is now, with what followed the
# address (?... or #...) kept. Not indexed; the canonical is the new address.
MOVED = [('archive', '/photo/', 'Photo — Mar del Corral')]


def moved():
    for old, new, title in MOVED:
        path = os.path.join(ROOT, old, 'index.html')
        os.makedirs(os.path.dirname(path), exist_ok=True)
        open(path, 'w', encoding='utf-8').write(
            '<!doctype html><meta charset="utf-8">'
            f'<script>location.replace("{new}"+location.search+location.hash)</script>'
            f'<meta http-equiv="refresh" content="0;url={new}"><meta name="robots" content="noindex">'
            f'<link rel="canonical" href="{SITE}{new}"><title>{html.escape(title)}</title><a href="{new}">{html.escape(title)}</a>\n')
        print('  /' + old + '/ -> ' + new)


# What search engines are given. The sitemap lists the public pages only, at their own addresses. The labs are not
# shut out in robots.txt, because the public pages run on their code (Google must be able to fetch it to see a page);
# instead every lab page says noindex, and nothing public links to one. The old addresses that send visitors on
# (/archive/, /feature-film/) are left out: a sitemap lists only pages that stay where they are.
def seo():
    import subprocess
    urls = []
    for lab, folder, *_ in PAGES:
        if folder.endswith('.html') or folder in NOINDEX:
            continue
        f = os.path.join(folder, 'index.html') if folder else 'index.html'
        day = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', f, 'labs/downtown/' + lab], cwd=ROOT,
                             capture_output=True, text=True).stdout.strip()
        urls.append((SITE + '/' + (folder + '/' if folder else ''), day))
    for f in FILMS:
        lab = 'view/1'
        day = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', 'films/' + f['slug'], '_films/' + f['slug'] + '.html',
                              'labs/downtown/' + lab], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        urls.append((SITE + '/films/' + f['slug'] + '/', day))
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, day in urls:
        xml.append(f'  <url><loc>{loc}</loc>' + (f'<lastmod>{day}</lastmod>' if day else '') + '</url>')
    xml.append('</urlset>')
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(xml) + '\n')
    open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8').write(
        '# mardelcorral.com\n'
        'User-agent: *\n'
        'Allow: /\n\n'
        f'Sitemap: {SITE}/sitemap.xml\n')
    print('  /sitemap.xml (' + str(len(urls)) + ' pages), /robots.txt')


if __name__ == '__main__':
    for p in PAGES:
        build(*p)
    films()
    moved()
    seo()
