using System.Collections.Generic;
using UnityEngine;

namespace Saiten
{
    /// <summary>採点する人（？？？）の見える姿。決まり（Otoko）→ しぐさ（Shigusa）→ 体（Karada）→ 描く（Hero）を、毎コマつなぐ。工房と遊びの両方が使う</summary>
    public sealed class OtokoView
    {
        public static readonly string[] KAO = { "egao", "surudoi", "kangaeru", "warai", "itami", "me" }; static readonly Dictionary<string, Texture2D> kao = new Dictionary<string, Texture2D>(); static HeroModel model; static RigDef def; static Pack clips; static ClipSet set;
        public readonly Otoko o; public readonly Karada b; public readonly Shigusa s; public readonly Hero h; string ima = "";
        public OtokoView(Otoko o, Shader sh)
        {
            this.o = o; if (def == null) { def = new RigDef(new Pack(Host.Pack("tate_rig.tpk")).head); clips = new Pack(Host.Pack("tate_clips.tpk")); set = new ClipSet(clips, def); } if (model == null || model.Dead) model = new HeroModel(Host.Pack("tate.bytes"), sh);
            b = new Karada(def, set, clips); s = new Shigusa(o, b); h = new Hero(model, b.rig); Mon(false); foreach (var n in KAO) if (!kao.TryGetValue(n, out var t) || t == null) { t = new Texture2D(2, 2, TextureFormat.RGBA32, true) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = 4, hideFlags = HideFlags.HideAndDontSave, name = "顔 " + n }; var d = Host.Pack("kao_" + n + ".jpg"); if (d != null) t.LoadImage(d, false); kao[n] = t; }
        }
        /// <summary>襟の紋と、盾の紋。物語の終わりの朝日の中でだけ、見せる</summary>
        public void Mon(bool on) { foreach (var n in new[] { "mon_mune", "mon_tate", "lens" }) if (on) h.kakusu.Remove(n); else h.kakusu.Add(n); h.kakusu.Add("lens"); if (on) h.kakusu.Add("ooi"); else h.kakusu.Remove("ooi"); }
        public void Tick(float dt) { s.Tick(dt); Utsusu(); }
        public void Utsusu() { h.Upload(); if (ima != s.kao || KAO.Length == 0) { ima = s.kao; if (kao.TryGetValue(ima, out var t) && t != null) h.Model.FaceTexture(1, t); } }
        public void Release() { h.Release(); }
    }
}
