# -*- coding: utf-8 -*-
"""寄り道「名を呼ぶ城」の Unity のプロジェクトを、rebell_src/unity/tsuru/ へ写す（Drive と GitHub に残すための写し）。

  動かす方・直す方は、Drive の外の UnityProjects/rebell-tsurumaru。直したら、ここを 1 回走らせる。
  やり方は copy_ryugu_unity.py と同じで、場所と、写す台本の名前だけがちがう。ページから渡すデータ（Packs、約 36 MB）は写さない。README.md と .gitignore は、写しのほうにだけある（ここでは さわらない）。

  使い方:  python -X utf8 copy_tsuru_unity.py [--from プロジェクトのフォルダー] [--dry]
"""
import os
import copy_ryugu_unity as c

c.TO = os.path.normpath(os.path.join(c.HERE, '..', 'unity', 'tsuru')); c.FROM = os.path.join(os.path.expanduser('~'), 'UnityProjects', 'rebell-tsurumaru')
c.FILES = ('AgentScripts/Tour.cs', 'AgentScripts/tour.txt')


if __name__ == '__main__': c.main()
