# -*- coding: utf-8 -*-
"""JS をテンプレートに埋め込み、1 ファイルの HTML を作る。
使い方:  python build.py [出力]   （書かなければ、作業フォルダーの school_light.html）
"""
import os, sys

here = os.path.dirname(os.path.abspath(__file__))
parts = ["a_core.js", "a2_materials.js", "b_build.js", "c_school1.js", "d_school2.js", "e_site.js", "e2_seishun.js", "e3_boards.js", "e4_photo.js", "e5_rooms.js", "e6_green.js", "e7_dress.js", "e8_gakuen.js", "g_tex.js", "g_vol.js", "g_shaders.js", "g_env.js", "g_render.js", "g_audio.js", "g_sfx.js", "g_sfx2.js", "t_face.js", "h_words.js", "k_nav.js",
         "m_data.js", "m_bone.js", "m_model.js", "m_face.js", "m_face_b.js", "m_marks.js", "m_kfx.js", "m_kfx2.js", "m_kv.js", "m_chara.js", "m_hero.js", "m_cel.js", "k_fx.js", "k_foe.js", "k_alert.js", "k_boss.js", "k_duo.js", "k_body.js", "k_mate.js", "k_cam.js", "k_lens.js", "k_snipe.js", "k_obj.js", "k_trap.js", "k_acts.js", "k_talk.js", "k_story.js", "k_codec.js", "k_club.js", "k_memo.js", "k_scene.js", "k_steps.js", "k_yane.js", "k_mission.js", "m_boy.js", "k_hud.js", "k_input.js", "f_game.js"]
js = []
for p in parts:
    q = os.environ.get("ALT_" + p.split(".")[0], os.path.join(here, p))      # 検査のときだけ、1 つを別のファイルに替えられる
    with open(q, encoding="utf-8") as f:
        js.append("// ===== %s =====\n%s" % (p, f.read().replace("'use strict';", "", 1)))
code = "'use strict';\n" + "\n".join(js)
assert "</script" not in code
with open(os.path.join(here, "page.html"), encoding="utf-8") as f:
    html = f.read().replace("/*__JS__*/", code)
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, "..", "..", "..", "..", "school_light.html")
import base64
def kvz(i):
    p = os.path.join(here, "..", "data", i + ".kvz")
    if os.path.exists(p): return open(p, "rb").read()
    sys.path.insert(0, os.path.join(here, "..", "..", "..", "tools"))      # GitHub から取った写しには data/ が無い。組み上がったページから取り出す
    import page_data
    return page_data.read("school", i + ".kvz")
dat = "".join('<script type="text/plain" id="dat_%s">%s</script>\n' % (i, base64.b64encode(kvz(i)).decode()) for i in ("kurenai", "aoi", "shikaku"))
k = html.rindex("<script>"); html = html[:k] + dat + html[k:]
with open(out, "w", encoding="utf-8", newline="\n") as f:
    f.write(html)
print("built:", os.path.abspath(out), len(html) // 1024, "KB")
