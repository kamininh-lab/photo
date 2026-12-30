#!/usr/bin/env python3
# scene.py : 場面（Assets/Tsuru/Scenes/Tsuru.unity）を書く。カメラと「Web」（ページの言いつけを受ける物。Boot も付いている）の 2 つだけ。塗り方とデータの一覧は、フォルダーの中身からそろえる
import os, re, glob
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(R)
def g(p): return re.search(r'guid: (\w+)', open(p + '.meta', encoding='utf-8').read()).group(1)
src = open('Tools/scene_head.txt', encoding='utf-8').read()
sh = sorted(glob.glob('Assets/Tsuru/Shaders/*.shader')); da = sorted(glob.glob('Assets/Tsuru/Data/*.bytes'))
shaders = ''.join(f'\n  - {{fileID: 4800000, guid: {g(p)}, type: 3}}' for p in sh) or ' []'
packs = ''.join(f'\n  - {{fileID: 4900000, guid: {g(p)}, type: 3}}' for p in da) or ' []'
def go(id, name, comps): return f'''--- !u!1 &{id}
GameObject:
  m_ObjectHideFlags: 0
  m_CorrespondingSourceObject: {{fileID: 0}}
  m_PrefabInstance: {{fileID: 0}}
  m_PrefabAsset: {{fileID: 0}}
  serializedVersion: 6
  m_Component:
''' + ''.join(f'  - component: {{fileID: {c}}}\n' for c in comps) + f'''  m_Layer: 0
  m_Name: {name}
  m_TagString: Untagged
  m_Icon: {{fileID: 0}}
  m_NavMeshLayer: 0
  m_StaticEditorFlags: 0
  m_IsActive: 1
'''
def tr(id, own): return f'''--- !u!4 &{id}
Transform:
  m_ObjectHideFlags: 0
  m_CorrespondingSourceObject: {{fileID: 0}}
  m_PrefabInstance: {{fileID: 0}}
  m_PrefabAsset: {{fileID: 0}}
  m_GameObject: {{fileID: {own}}}
  serializedVersion: 2
  m_LocalRotation: {{x: 0, y: 0, z: 0, w: 1}}
  m_LocalPosition: {{x: 0, y: 1.4, z: -4}}
  m_LocalScale: {{x: 1, y: 1, z: 1}}
  m_ConstrainProportionsScale: 0
  m_Children: []
  m_Father: {{fileID: 0}}
  m_LocalEulerAnglesHint: {{x: 0, y: 0, z: 0}}
'''
def mb(id, own, guid, cls, body): return f'''--- !u!114 &{id}
MonoBehaviour:
  m_ObjectHideFlags: 0
  m_CorrespondingSourceObject: {{fileID: 0}}
  m_PrefabInstance: {{fileID: 0}}
  m_PrefabAsset: {{fileID: 0}}
  m_GameObject: {{fileID: {own}}}
  m_Enabled: 1
  m_EditorHideFlags: 0
  m_Script: {{fileID: 11500000, guid: {guid}, type: 3}}
  m_Name: 
  m_EditorClassIdentifier: {cls}
{body}'''
cam = open('Tools/scene_camera.txt', encoding='utf-8').read()
s = src + go(1000, 'Main Camera', [1001, 1002, 1003]) + tr(1001, 1000) + cam + go(2000, 'Web', [2001, 2002] + ([2003] if os.path.exists('Assets/Tsuru/Scripts/Web/Web.cs') else [])) + tr(2001, 2000)
s += mb(2002, 2000, g('Assets/Tsuru/Scripts/Game/Boot.cs'), 'Tsuru::Tsuru.Boot', f'  cam: {{fileID: 1002}}\n  shaders:{shaders}\n  packs:{packs}\n')
if os.path.exists('Assets/Tsuru/Scripts/Web/Web.cs'): s += mb(2003, 2000, g('Assets/Tsuru/Scripts/Web/Web.cs'), 'Tsuru::Tsuru.Web', '')
s += '--- !u!1660057539 &9223372036854775807\nSceneRoots:\n  m_ObjectHideFlags: 0\n  m_Roots:\n  - {fileID: 1001}\n  - {fileID: 2001}\n'
open('Assets/Tsuru/Scenes/Tsuru.unity', 'w', encoding='utf-8').write(s); print('scene', len(sh), 'shaders', len(da), 'packs')
