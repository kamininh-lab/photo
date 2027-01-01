# -*- coding: utf-8 -*-
"""寄り道「引き潮の宮」の Unity のプロジェクトを、rebell_src/unity/shio/ へ写す（Drive と GitHub に残すための写し）。

  動かす方・直す方は、Drive の外の UnityProjects/hikishio。直したら、ここを 1 回走らせる。
  やり方は copy_ryugu_unity.py と同じで、場所だけがちがう。ページから渡すデータ（Packs、約 9 MB。ルイの形・骨・動き）は写さない。README.md と .gitignore は、写しのほうにだけある（ここでは さわらない）。

  使い方:  python -X utf8 copy_shio_unity.py [--from プロジェクトのフォルダー] [--dry]
"""
import os
import copy_ryugu_unity as c

c.TO = os.path.normpath(os.path.join(c.HERE, '..', 'unity', 'shio')); c.FROM = os.path.join(os.path.expanduser('~'), 'UnityProjects', 'hikishio')
c.FILES = ()


if __name__ == '__main__': c.main()
