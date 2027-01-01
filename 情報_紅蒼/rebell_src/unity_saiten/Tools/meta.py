#!/usr/bin/env python3
# meta.py : Assets の中で .meta の無い物に、名前から決まる番号（GUID）の .meta を作る。いつ、どこで作っても同じ番号になる
import os, sys, hashlib
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def guid(p): return hashlib.md5(('saitenmaru/' + p.replace(os.sep, '/')).encode()).hexdigest()
def write(path, rel):
    m = path + '.meta'
    if os.path.exists(m): return
    g = guid(rel); e = os.path.splitext(path)[1].lower()
    if os.path.isdir(path): s = f'fileFormatVersion: 2\nguid: {g}\nfolderAsset: yes\nDefaultImporter:\n  externalObjects: {{}}\n  userData: \n  assetBundleName: \n  assetBundleVariant: \n'
    elif e == '.cs': s = f'fileFormatVersion: 2\nguid: {g}\n'
    elif e == '.asmdef': s = f'fileFormatVersion: 2\nguid: {g}\nAssemblyDefinitionImporter:\n  externalObjects: {{}}\n  userData: \n  assetBundleName: \n  assetBundleVariant: \n'
    elif e == '.shader': s = f'fileFormatVersion: 2\nguid: {g}\nShaderImporter:\n  externalObjects: {{}}\n  defaultTextures: []\n  nonModifiableTextures: []\n  userData: \n  assetBundleName: \n  assetBundleVariant: \n'
    elif e in ('.hlsl', '.cginc'): s = f'fileFormatVersion: 2\nguid: {g}\nShaderIncludeImporter:\n  externalObjects: {{}}\n  userData: \n  assetBundleName: \n  assetBundleVariant: \n'
    elif e in ('.bytes', '.txt', '.json'): s = f'fileFormatVersion: 2\nguid: {g}\nTextScriptImporter:\n  externalObjects: {{}}\n  userData: \n  assetBundleName: \n  assetBundleVariant: \n'
    elif e == '.asset': s = f'fileFormatVersion: 2\nguid: {g}\nNativeFormatImporter:\n  externalObjects: {{}}\n  mainObjectFileID: 11400000\n  userData: \n  assetBundleName: \n  assetBundleVariant: \n'
    elif e == '.jslib': s = f'''fileFormatVersion: 2
guid: {g}
PluginImporter:
  externalObjects: {{}}
  serializedVersion: 3
  iconMap: {{}}
  executionOrder: {{}}
  defineConstraints: []
  isPreloaded: 0
  isOverridable: 0
  isExplicitlyReferenced: 0
  validateReferences: 1
  platformData:
    Any:
      enabled: 0
      settings: {{}}
    Editor:
      enabled: 0
      settings:
        DefaultValueInitialized: true
    WebGL:
      enabled: 1
      settings: {{}}
  userData: 
  assetBundleName: 
  assetBundleVariant: 
'''
    else: s = f'fileFormatVersion: 2\nguid: {g}\nDefaultImporter:\n  externalObjects: {{}}\n  userData: \n  assetBundleName: \n  assetBundleVariant: \n'
    open(m, 'w', encoding='utf-8').write(s)
if __name__ == '__main__':
    n = 0
    for d, ds, fs in os.walk(os.path.join(root, 'Assets')):
        for x in ds + fs:
            if x.endswith('.meta') or x.startswith('.'): continue
            p = os.path.join(d, x); r = os.path.relpath(p, root)
            if not os.path.exists(p + '.meta'): write(p, r); n += 1
    print('new meta', n)
