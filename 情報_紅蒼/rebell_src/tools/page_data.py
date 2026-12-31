# -*- coding: utf-8 -*-
"""組み立てに使う大きなデータ（school・climb・hiroba・sora・escape の data/ と、花札の札のシート）が手元に無いとき、組み上がったページから同じ物を取り出す。

どれもページに全部入っているので、GitHub に載せていない。GitHub から取った写しだけで組み立てるときは、make_school.py・make_climb.py・make_hiroba.py・make_sora.py・make_hanafuda.py・make_escape.py が、ここを通して、となりのページ（school_light.html など）の中のデータを読む。
取り出した物は、ファイルに残さない（残すと、あとでページのモデルが新しくなったときに、古いモデルで組み立ててしまう）。
"""
import base64, io, json, os, re

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
PAGES = {'school': 'school_light.html', 'climb': 'sky_climb.html', 'hiroba': 'hiroba.html', 'sora': 'sky_wind.html', 'hana': 'hanafuda.html', 'escape': 'hime_escape.html'}


def read(kind, name):
    """kind = school・climb・hiroba・sora・hana・escape ／ name = kurenai.kvz・bgm.m4a・bgm.json・hana-deck.webp など。中身（bytes）を返す"""
    page = os.path.join(ROOT, PAGES[kind])
    with io.open(page, 'r', encoding='utf-8', newline='') as f: html = f.read()
    stem = 'bgm' if name.startswith('bgm.') else ('dat_' if kind == 'school' else 'glb-') + name.rsplit('.', 1)[0]
    if kind == 'hana': m = re.search(r"HANA_ART\.deck='data:image/webp;(base64),([^']+)'", html)
    else: m = re.search(r'<script type="[^"]+" id="%s"([^>]*)>([^<]+)</script>' % re.escape(stem), html)
    if not m: raise SystemExit('%s が、手元にも %s の中にもありません' % (name, PAGES[kind]))
    print('%s は手元に無いので、%s から取り出しました' % (name, PAGES[kind]))
    if name == 'bgm.json':
        a, b = re.search(r'data-a="([^"]+)" data-b="([^"]+)"', m.group(1)).groups()
        return json.dumps({'loopStart': float(a), 'loopEnd': float(b)}).encode('ascii')
    return base64.b64decode(m.group(2))
