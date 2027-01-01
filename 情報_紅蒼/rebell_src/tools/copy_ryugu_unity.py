# -*- coding: utf-8 -*-
"""寄り道「竜宮の海へ」の Unity のプロジェクトを、rebell_src/unity/ryugu/ へ写す（Drive と GitHub に残すための写し）。

  動かす方・直す方は、Drive の外の UnityProjects/rebell-side-trips。直したら、ここを 1 回走らせる。
  作り直せる物（Library・Temp・Logs・Builds・Shots・UserSettings）と、試しの台本は写さない。写しのほうにだけ残った古いファイルは、名前を出して消す（消すのは rebell_src/unity/ryugu/ の中だけ）。

  使い方:  python -X utf8 copy_ryugu_unity.py [--from プロジェクトのフォルダー] [--dry]
"""
import argparse, filecmp, os, shutil

HERE = os.path.dirname(os.path.abspath(__file__)); TO = os.path.normpath(os.path.join(HERE, '..', 'unity', 'ryugu'))
FROM = os.path.join(os.path.expanduser('~'), 'UnityProjects', 'rebell-side-trips')
DIRS = ('Assets', 'Packages', 'ProjectSettings', 'Tools'); FILES = ('README.md', '.gitignore', 'AgentScripts/Play.cs', 'AgentScripts/Wild.cs', 'AgentScripts/LookShots.cs', 'AgentScripts/EyeCheck.cs', 'AgentScripts/play.txt', 'AgentScripts/wild.txt', 'AgentScripts/eye.txt')


def files(top):
    L = [f for f in FILES if os.path.isfile(os.path.join(top, f))]
    for d in DIRS:
        for p, _, names in os.walk(os.path.join(top, d)): L += [os.path.relpath(os.path.join(p, n), top).replace('\\', '/') for n in names]
    return set(L)


def main():
    a = argparse.ArgumentParser(); a.add_argument('--from', dest='src', default=FROM); a.add_argument('--dry', action='store_true'); o = a.parse_args()
    if not os.path.isfile(os.path.join(o.src, 'ProjectSettings', 'ProjectVersion.txt')): raise SystemExit('Unity のプロジェクトが見つかりません: ' + o.src)
    new = files(o.src); old = files(TO) if os.path.isdir(TO) else set(); n = size = 0
    for f in sorted(new):
        s, t = os.path.join(o.src, f), os.path.join(TO, f); size += os.path.getsize(s)
        if os.path.isfile(t) and filecmp.cmp(s, t, False): continue
        n += 1; print('  写す  ' + f) if f in old else None
        if not o.dry: os.makedirs(os.path.dirname(t), exist_ok=True); shutil.copyfile(s, t)
    for f in sorted(old - new):
        print('  消す  ' + f)
        if not o.dry: os.remove(os.path.join(TO, f))
    print('%s: %d ファイル・%.1f MB（写したのは %d、消したのは %d）' % (TO, len(new), size / 1e6, n, len(old - new)))


if __name__ == '__main__': main()
