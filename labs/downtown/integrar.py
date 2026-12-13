#!/usr/bin/env python3
"""Builds the public pages of the site from the labs Mar chose (December 2026).

Each public page is its lab, as it is, with three changes only:
  - its relative addresses become absolute, so it works from its public address (the code it uses stays in labs/downtown);
  - its <title> and the sharing tags are the site's (no 'noindex');
  - a first line says which lab it comes from.
The old film pages (/films/<slug>/) stay whole (View Films reads their texts and credits) and send visitors to the film in View Films.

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
    # The page GitHub Pages gives for any address that is not on the site: not indexed, no sharing card.
    ('404', '404.html', 'Out of frame — Mar del Corral', None, None, None),
]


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
LD = {
    '': [WEBSITE, PERSON],
    'about': [{'@type': 'ProfilePage', 'url': SITE + '/about/', 'mainEntity': {'@id': PERSON_ID}}, PERSON],
    'fragiles': [FRAGILE, PERSON],
    'contact': [{'@type': 'ContactPage', 'url': SITE + '/contact/', 'about': {'@id': PERSON_ID}}, PERSON],
}


def ld(folder):
    if folder not in LD:
        return ''
    data = json.dumps({'@context': 'https://schema.org', '@graph': LD[folder]}, ensure_ascii=False, separators=(',', ':'))
    return '<script type="application/ld+json">' + data.replace('</', '<\\/') + '</script>'


def head_tags(folder, title, desc, image, alt):
    url = SITE + '/' + (folder + '/' if folder else '')
    e = lambda s: html.escape(s, quote=True)
    return '\n'.join([
        f'<title>{e(title)}</title>',
        f'<meta name="description" content="{e(desc)}">',
        '<link rel="icon" type="image/png" href="/assets/favicon.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">',
        f'<link rel="canonical" href="{url}">',
        '<meta property="og:site_name" content="Mar del Corral"><meta property="og:type" content="website">',
        f'<meta property="og:url" content="{url}"><meta property="og:title" content="{e(title)}">',
        f'<meta property="og:description" content="{e(desc)}">',
        f'<meta property="og:image" content="{image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
        f'<meta property="og:image:alt" content="{e(alt)}">',
        '<meta property="og:locale" content="en_GB">',
        f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(title)}">',
        f'<meta name="twitter:description" content="{e(desc)}">',
        f'<meta name="twitter:image" content="{image}"><meta name="twitter:image:alt" content="{e(alt)}">',
    ] + ([ld(folder)] if ld(folder) else []))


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


def build(lab, folder, title, desc, image, alt):
    src = open(os.path.join(ROOT, 'labs/downtown', lab, 'index.html'), encoding='utf-8').read()
    out = absolute(src, lab)
    # The page gets its icons from here; a lab that already names them must not end up with them twice.
    out = re.sub(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>\n?', '', out)
    page = folder.endswith('.html')
    if page:
        tags = f'<title>{html.escape(title)}</title>\n<link rel="icon" type="image/png" href="/assets/favicon.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">'
    else:
        out = re.sub(r'<meta name="robots" content="noindex">\s*', '', out)
        tags = head_tags(folder, title, desc, image, alt)
    out, n = re.subn(r'<title>.*?</title>', lambda m: tags, out, count=1, flags=re.S)
    assert n == 1, lab
    out = re.sub(r'<!DOCTYPE html>|<!doctype html>', f'<!DOCTYPE html>\n<!-- Built from labs/downtown/{lab} by labs/downtown/integrar.py. Edit the lab, then run it again. -->', out, count=1)
    out, n = re.subn(r'(<meta charset="utf-8">)', lambda m: m.group(1) + '\n' + importmap(), out, count=1, flags=re.I)
    assert n == 1, lab
    out = stamp_styles(out)
    out = local_fonts(out, lab)
    left = re.findall(r'["\'`]\.\.?/', out)
    assert not left, (lab, left)
    path = os.path.join(ROOT, folder) if page else os.path.join(ROOT, folder, 'index.html')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(out)
    print('  /' + (folder + ('' if page else '/') if folder else ''), '<-', lab)


# The old film pages stay: View Films reads each film's words, moments and credits from them, and their addresses may
# have been shared. A visitor who arrives at one is sent on to the film in View Films (which opens its room and waits
# at Play film); without JavaScript, a refresh does the same. The page's own sharing tags stay as they are. What the
# old site needed to show them itself (its code in /app/, its fonts) is no longer asked for: nobody sees these pages.
GO = '<script data-to-view>location.replace("/work/#{slug}")</script><noscript><meta http-equiv="refresh" content="0;url=/work/#{slug}"></noscript>'
OLD = re.compile(r'<link rel="preload" href="/assets/(intertight|librecaslontext|anton)\.woff2"[^>]*>\s*'
                 r'|<link rel="stylesheet" href="/app/[^"]+">\s*|<script type="module" src="/app/[^"]+"></script>\s*')


def films():
    d = os.path.join(ROOT, 'films')
    for slug in sorted(os.listdir(d)):
        path = os.path.join(d, slug, 'index.html')
        if not os.path.isfile(path):
            continue
        s = open(path, encoding='utf-8').read()
        s = re.sub(r'<script data-to-view>.*?</script>(<noscript>.*?</noscript>)?', '', s, flags=re.S)
        s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + GO.format(slug=slug), 1)
        s = OLD.sub('', s)
        s = s.replace(OLD_SITE, SITE)
        assert 'data-to-view' in s and '/app/' not in s, slug
        open(path, 'w', encoding='utf-8').write(s)
        print('  /films/' + slug + '/ -> /work/#' + slug)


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
# (/films/<slug>/, /archive/, /feature-film/) are left out: a sitemap lists only pages that stay where they are.
def seo():
    import subprocess
    urls = []
    for lab, folder, *_ in PAGES:
        if folder.endswith('.html'):
            continue
        f = os.path.join(folder, 'index.html') if folder else 'index.html'
        day = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', f, 'labs/downtown/' + lab], cwd=ROOT,
                             capture_output=True, text=True).stdout.strip()
        urls.append((SITE + '/' + (folder + '/' if folder else ''), day))
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, day in urls:
        xml.append(f'  <url><loc>{loc}</loc>' + (f'<lastmod>{day}</lastmod>' if day else '') + '</url>')
    xml.append('</urlset>')
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(xml) + '\n')
    open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8').write(
        '# mardelcorral.com\n'
        'User-agent: *\n'
        '# The project\'s own notes, not part of the site.\n'
        'Disallow: /CAMBIOS-V012\n'
        'Allow: /\n\n'
        f'Sitemap: {SITE}/sitemap.xml\n')
    print('  /sitemap.xml (' + str(len(urls)) + ' pages), /robots.txt')


if __name__ == '__main__':
    for p in PAGES:
        build(*p)
    films()
    moved()
    seo()
