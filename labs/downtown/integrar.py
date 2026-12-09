#!/usr/bin/env python3
"""Builds the public pages of the site from the labs Mar chose (December 2026).

Each public page is its lab, as it is, with three changes only:
  - its relative addresses become absolute, so it works from its public address (the code it uses stays in labs/downtown);
  - its <title> and the sharing tags are the site's (no 'noindex');
  - a first line says which lab it comes from.
The old film pages (/films/<slug>/) stay whole (View Films reads their texts and credits) and send visitors to the film in View Films.

To change a page, change its lab and run this again from the site's folder:  python3 labs/downtown/integrar.py
"""
import os, re, html

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = 'https://javieroran.github.io'
CARD = SITE + '/media/social/site-card.jpg'
DESC = 'Director and writer based in Madrid, working worldwide.'

PAGES = [
    # lab, public folder, title, description, og image, image alt
    ('entrance/3', '', 'Mar del Corral — Director & Writer', 'Mar del Corral — Director & Writer. ' + DESC, CARD, 'Mar del Corral — director & writer'),
    ('view/1', 'work', 'View Films — Mar del Corral', 'Mar del Corral — View Films. ' + DESC, CARD, 'Mar del Corral — films'),
    ('about/3', 'about', 'About — Mar del Corral', 'Mar del Corral — About. ' + DESC, CARD, 'Mar del Corral — director & writer'),
    ('archive/2', 'archive', 'Archive — Mar del Corral', 'Mar del Corral — Archive. ' + DESC, CARD, 'Mar del Corral — photographs'),
    ('fragiles/t2', 'fragiles', 'Fragile — A Feature Film by Mar del Corral',
     'One summer night in Usera, Madrid, Léonie and Javi find themselves looking after a little girl. '
     'A feature film in development by Mar del Corral, selected for CIMA Impulsa VII.',
     SITE + '/media/social/fragiles-card.jpg', 'Fragile — a feature film by Mar del Corral'),
    ('contact/2', 'contact', 'Contact — Mar del Corral', 'Mar del Corral — Contact. ' + DESC, CARD, 'Mar del Corral — director & writer'),
]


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
        f'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{image}">',
    ])


def absolute(src, lab):
    base = '/labs/downtown/' + lab + '/'
    def fix(m):
        q, path = m.group(1), m.group(2)
        return q + os.path.normpath(base + path).replace('\\', '/') + ('/' if path.endswith('/') else '') + q
    # Quoted relative addresses: "../x.css", './y.js', `../z/`.
    return re.sub(r'(["\'`])(\.\.?/[^"\'`\s$]*)\1', fix, src)


def build(lab, folder, title, desc, image, alt):
    src = open(os.path.join(ROOT, 'labs/downtown', lab, 'index.html'), encoding='utf-8').read()
    out = absolute(src, lab)
    out = re.sub(r'<meta name="robots" content="noindex">\s*', '', out)
    out, n = re.subn(r'<title>.*?</title>', lambda m: head_tags(folder, title, desc, image, alt), out, count=1, flags=re.S)
    assert n == 1, lab
    out = re.sub(r'<!DOCTYPE html>|<!doctype html>', f'<!DOCTYPE html>\n<!-- Built from labs/downtown/{lab} by labs/downtown/integrar.py. Edit the lab, then run it again. -->', out, count=1)
    left = re.findall(r'["\'`]\.\.?/', out)
    assert not left, (lab, left)
    path = os.path.join(ROOT, folder, 'index.html')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(out)
    print('  /' + (folder + '/' if folder else ''), '<-', lab)


# The old film pages stay whole: View Films reads each film's words, moments and credits from them. A visitor who
# arrives at one is sent on to the film in View Films; the page's own sharing tags stay as they are.
GO = '<script data-to-view>location.replace("/work/#{slug}")</script>'


def films():
    d = os.path.join(ROOT, 'films')
    for slug in sorted(os.listdir(d)):
        path = os.path.join(d, slug, 'index.html')
        if not os.path.isfile(path):
            continue
        s = open(path, encoding='utf-8').read()
        if 'data-to-view' not in s:
            s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + GO.format(slug=slug), 1)
            assert 'data-to-view' in s, slug
            open(path, 'w', encoding='utf-8').write(s)
        print('  /films/' + slug + '/ -> /work/#' + slug)


if __name__ == '__main__':
    for p in PAGES:
        build(*p)
    films()
