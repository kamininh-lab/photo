# -*- coding: utf-8 -*-
"""寄り道「ふたつの空席」の Unity のプロジェクトを、rebell_src/unity/kaeri/ へ写す（Drive と GitHub に残すための写し）。

  動かす方・直す方は、Drive の外の UnityProjects/kaeri。直したら、ここを 1 回走らせる。
  やり方は copy_ryugu_unity.py と同じで、場所だけがちがう。ページから渡すデータ（Packs。船・谷・艦隊・陸の形と絵）は写さない。README.md と .gitignore は、写しのほうにだけある（ここでは さわらない）。

  使い方:  python -X utf8 copy_kaeri_unity.py [--from プロジェクトのフォルダー] [--dry]
"""
import os
import copy_ryugu_unity as c

c.TO = os.path.normpath(os.path.join(c.HERE, '..', 'unity', 'kaeri')); c.FROM = os.path.join(os.path.expanduser('~'), 'UnityProjects', 'kaeri')
c.FILES = ()


if __name__ == '__main__': c.main()
