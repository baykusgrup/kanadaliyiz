#!/usr/bin/env python3
"""
Generate clean JSON datasets for the kanadaliyiz Next.js site from the
WordPress database dump parsed by parse_sql.py (wpdata.json).

Usage: python3 scripts/generate_content.py [path/to/wpdata.json]
The input file (and the raw SQL dump it came from) are NOT committed to the
repository: they contain user credentials and e-mail addresses.
Output: src/data/*.json (committed).
"""
import json, os, re, sys, html
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IN = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', '_work', 'wpdata.json')
OUT = os.path.join(ROOT, 'src', 'data')
os.makedirs(OUT, exist_ok=True)

d = json.load(open(IN, encoding='utf-8'))

POSTS = [p for p in d['posts'] if p['post_type'] in ('post', 'page') and p['post_status'] == 'publish']
ATTACHMENTS = {p['ID']: p for p in d['posts'] if p['post_type'] == 'attachment'}
META = {}
for m in d['postmeta']:
    META.setdefault(m['post_id'], {})[m['meta_key']] = m['meta_value']
USERS = {u['ID']: u['display_name'] for u in d['users']}
TERMS = {t['term_id']: t for t in d['terms']}
TAX = {t['term_taxonomy_id']: t for t in d['term_taxonomy']}

# object_id -> list of (taxonomy, term slug/name)
REL = {}
for r in d['term_relationships']:
    tx = TAX.get(r['term_taxonomy_id'])
    if not tx or tx['taxonomy'] not in ('category', 'post_tag'):
        continue
    t = TERMS[tx['term_id']]
    REL.setdefault(r['object_id'], []).append((tx['taxonomy'], t['slug'], t['name']))

# ---------- content cleaning ----------
WS = re.compile(r'\\r\\n|\\r|\\n')          # literal backslash escapes stored in DB
SHORTCODE = re.compile(r'\[/?(?:vc_|vc|td_|td|gallery|embed)[a-zA-Z0-9_]*[^\]]*\]', re.S)
WP_COMMENT = re.compile(r'<!--\s*(?:/)?wp:[^>]*?-->')
BLOCK_OPEN = re.compile(r'<(div|figure|table|blockquote|ul|ol|iframe|form)\b', re.I)
BLOCK_NAME = re.compile(r'</?(div|figure|table|blockquote|ul|ol|iframe|form)\b', re.I)

def unescape_ws(s: str) -> str:
    s = WS.sub('\n', s.replace('\\r\\n', '\n')).replace('\r', '')
    # the DB contains double-escaped quotes (e.g. Toronto\'da)
    s = s.replace("\\'", "'").replace('\\"', '"')
    return s

def strip_html(s: str) -> str:
    s = re.sub(r'<[^>]+>', ' ', s)
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()

def clean_content(raw: str) -> str:
    s = unescape_ws(raw)
    s = WP_COMMENT.sub('', s)
    s = SHORTCODE.sub('', s)
    # make our own absolute URLs relative
    s = re.sub(r'https?://(?:www\.)?kanadaliyiz\.com', '', s)
    s = re.sub(r'//(?:www\.)?kanadaliyiz\.com', '', s)
    s = s.replace('http://kanadaliyiz.com', '').replace('https://kanadaliyiz.com', '')

    blocks = re.split(r'\n\s*\n', s)
    out = []
    buf = None  # accumulated raw block while tags are unbalanced

    def emit(block: str):
        block = block.strip().strip('\t')
        if not block:
            return
        low = block.lower()
        if low.startswith(('<p', '<div', '<ul', '<ol', '<h1', '<h2', '<h3', '<h4', '<h5',
                           '<blockquote', '<figure', '<table', '<iframe', '<hr', '<form')):
            if low.startswith('<img'):
                block = '<p class="img-line">%s</p>' % block
            out.append(block)
        elif low.startswith('<img') or low.startswith('<strong><img') or low.startswith('<a href') and '<img' in low:
            out.append('<p class="img-line">%s</p>' % block)
        else:
            block = re.sub(r'\s*\n\s*', '<br />\n', block)
            out.append('<p>%s</p>' % block)

    for b in blocks:
        if buf is not None:
            buf += '\n' + b
        else:
            buf = b
        # balance check: count opens/closes of tracked block tags
        opens = [m.group(1).lower() for m in BLOCK_OPEN.finditer(buf)]
        closes = [m.group(1).lower() for m in re.finditer(r'</(div|figure|table|blockquote|ul|ol|iframe|form)\s*>', buf, re.I)]
        if len(opens) > len(closes):
            continue  # still open, accumulate
        emit(buf)
        buf = None
    if buf is not None:
        emit(buf)

    html_out = '\n'.join(out)
    # lazy-load images
    html_out = re.sub(r'<img(?![^>]*loading=)', '<img loading="lazy" decoding="async"', html_out)
    # wrap iframes for responsive embeds
    html_out = re.sub(r'<iframe', '<div class="embed"><iframe', html_out)
    html_out = re.sub(r'</iframe>', '</iframe></div>', html_out)
    # drop empty paragraphs / wrappers left over from stripped shortcodes
    html_out = re.sub(r'<p>\s*</p>', '', html_out)
    prev = None
    while prev != html_out:
        prev = html_out
        html_out = re.sub(r'<(figure|div)\b[^>]*>\s*</\1>', '', html_out)
    return html_out

COMMENTS = {}
for c in d['comments']:
    if c['comment_approved'] != '1' or c['comment_type'] not in ('', 'comment'):
        continue
    COMMENTS.setdefault(c['comment_post_ID'], []).append({
        'author': html.unescape(c['comment_author']).strip(),
        'date': c['comment_date'],
        'content': unescape_ws(c['comment_content']),
    })

def clean_text(s: str) -> str:
    s = html.unescape(s)
    s = s.replace("\\'", "'").replace('\\"', '"')
    return re.sub(r'\s+', ' ', s).strip()

def attachment_url(pid) -> str:
    f = META.get(pid, {}).get('_wp_attached_file')
    if not f:
        return None
    return '/wp-content/uploads/' + f

items = []
for p in POSTS:
    cats = [x for x in REL.get(p['ID'], []) if x[0] == 'category']
    tags = [x for x in REL.get(p['ID'], []) if x[0] == 'post_tag']
    content = clean_content(p['post_content'])
    feat = None
    tid = META.get(p['ID'], {}).get('_thumbnail_id')
    if tid and tid in ATTACHMENTS:
        feat = attachment_url(tid)
    if not feat:
        m = re.search(r'<img[^>]+src="(\/wp-content\/uploads\/[^"]+)"', content)
        if m:
            feat = m.group(1)
    excerpt = p['post_excerpt'].strip()
    if not excerpt:
        excerpt = strip_html(re.sub(r'<img[^>]*>', '', content))[:200]
    try:
        views = int(META.get(p['ID'], {}).get('post_views_count', 0) or 0)
    except ValueError:
        views = 0
    items.append({
        'id': int(p['ID']),
        'slug': p['post_name'],
        'type': p['post_type'],
        'title': clean_text(p['post_title']),
        'date': p['post_date'].replace(' ', 'T') + '+00:00' if len(p['post_date']) == 19 else p['post_date'],
        'author': USERS.get(p['post_author'], 'KANADALIYIZ'),
        'excerpt': clean_text(excerpt),
        'image': feat,
        'views': views,
        'categories': [{'slug': c[1], 'name': c[2]} for c in cats],
        'tags': [{'slug': t[1], 'name': t[2]} for t in tags],
        'content': content,
        'commentCount': len(COMMENTS.get(p['ID'], [])),
    })

# 'news' (Anasayfa) page is replaced by the real front page
items = [x for x in items if x['slug'] != 'news']
items.sort(key=lambda x: x['date'], reverse=True)

# categories/tags with real counts
cat_map, tag_map = {}, {}
for it in items:
    if it['type'] != 'post':
        continue
    for c in it['categories']:
        e = cat_map.setdefault(c['slug'], {'slug': c['slug'], 'name': c['name'], 'count': 0})
        e['count'] += 1
    for t in it['tags']:
        e = tag_map.setdefault(t['slug'], {'slug': t['slug'], 'name': t['name'], 'count': 0})
        e['count'] += 1
cats = sorted(cat_map.values(), key=lambda x: -x['count'])
tags = sorted(tag_map.values(), key=lambda x: -x['count'])

search = [{
    'id': it['id'], 'slug': it['slug'], 'type': it['type'], 'title': it['title'],
    'date': it['date'], 'image': it['image'],
    'categories': [c['name'] for c in it['categories']],
    'text': strip_html(it['content'])[:3000],
} for it in items]

site = {
    'name': html.unescape(d['options'].get('blogname', 'KANADALIYIZ')),
    'description': html.unescape(d['options'].get('blogdescription', '')),
    'url': 'https://kanadaliyiz.com',
    'email': 'info@kanadaliyiz.com',
}

def dump(name, obj):
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    print(name, round(os.path.getsize(os.path.join(OUT, name)) / 1024), 'KB')

dump('items.json', items)
dump('categories.json', cats)
dump('tags.json', tags)
dump('comments.json', COMMENTS)
dump('search.json', search)
dump('site.json', site)
print('posts:', sum(1 for i in items if i['type'] == 'post'), 'pages:', sum(1 for i in items if i['type'] == 'page'))
