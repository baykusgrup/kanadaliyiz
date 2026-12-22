#!/usr/bin/env python3
"""
Copy only the media files referenced by the generated content (plus every
size-variant of each referenced file) from the WordPress backup into
public/wp-content/uploads.

Usage: python3 scripts/copy_uploads.py /path/to/httpdocs/wp-content/uploads
"""
import json, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else None
if not SRC or not os.path.isdir(SRC):
    sys.exit('usage: copy_uploads.py /path/to/wp-content/uploads')
DST = os.path.join(ROOT, 'public', 'wp-content', 'uploads')

items = json.load(open(os.path.join(ROOT, 'src', 'data', 'items.json')))
refs = set()
pat = re.compile(r'(?:https?://[^"\s]*)?/wp-content/uploads/([^"\'\s?)]+)')
for it in items:
    if it.get('image'):
        refs.add(it['image'].split('/wp-content/uploads/')[-1])
    for m in pat.finditer(it['content']):
        refs.add(m.group(1))

def base_name(f):
    d = os.path.dirname(f)
    b = os.path.basename(f)
    return os.path.join(d, re.sub(r'-\d+x\d+(\.\w+)$', r'\1', b))

bases = {base_name(f) for f in refs}
copied = skipped = 0
for root, _, files in os.walk(SRC):
    for fn in files:
        full = os.path.join(root, fn)
        rel = os.path.relpath(full, SRC)
        if base_name(rel) not in bases:
            continue
        dest = os.path.join(DST, rel)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        if not os.path.exists(dest):
            shutil.copy2(full, dest)
            copied += 1
        else:
            skipped += 1
total = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(DST) for f in fs)
print(f'copied {copied} files ({skipped} already present), total {total/1e6:.0f} MB')
