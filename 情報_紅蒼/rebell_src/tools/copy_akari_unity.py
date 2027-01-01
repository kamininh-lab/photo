# -*- coding: utf-8 -*-
"""寄り道「島灯りの空」の Unity のプロジェクトを、rebell_src/unity/akari/ へ写す（Drive と GitHub に残すための写し）。

  動かす方・直す方は、Drive の外の UnityProjects/shimaakari。直したら、ここを 1 回走らせる。
  やり方は copy_ryugu_unity.py と同じで、場所だけがちがう。ページから渡すデータ（島・人・絵の箱）は写さない。README.md・.gitignore・Blender/ は、写しのほうにだけある（ここでは さわらない）。

  使い方:  python -X utf8 copy_akari_unity.py [--from プロジェクトのフォルダー] [--dry]
"""
import os
import copy_ryugu_unity as c

c.TO = os.path.normpath(os.path.join(c.HERE, '..', 'unity', 'akari')); c.FROM = os.path.join(os.path.expanduser('~'), 'UnityProjects', 'shimaakari')
c.FILES = ()


if __name__ == '__main__': c.main()
