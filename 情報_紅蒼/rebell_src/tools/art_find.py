# -*- coding: utf-8 -*-
"""art/source の素材を、名前だけで探す。

  使い方:  Image.open(art_find.find('龍_ドット絵.png'))

どのフォルダーに入っていても見つかるので、素材をほかのフォルダーへ移しても、台本を直さなくてよい。
（2026-12-24 より前は、台本ごとにフォルダーまで書いてあり、素材を整理するたびに台本が止まっていた）
art/ は公開していないので、公開リポジトリだけでは動かない。
"""
import os, unicodedata

SOURCE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'art', 'source')


def find(name):
    """素材の場所を返す。見つからないとき・同じ名前が 2 つ以上あるときは、わけを出して止まる"""
    want = unicodedata.normalize('NFC', name)      # スマホや Mac から来た名前は「ガ」が 2 文字に分かれていることがある
    got = [os.path.join(d, f) for d, _, fs in os.walk(SOURCE) for f in fs if unicodedata.normalize('NFC', f) == want]
    if len(got) != 1:
        raise SystemExit('素材が見つかりません: %s（%s の中）' % (name, SOURCE) if not got else '同じ名前の素材が 2 つ以上あります: ' + ' / '.join(got))
    return got[0]
