using System;
using System.Collections.Generic;
using UnityEngine;

namespace Saiten
{
    /// <summary>
    /// 舞台。決まり（Sekai・Shiken）と、見える物を 1 つにまとめる。
    /// 遊び（Boot）も、工房（Kobo）も、クラウドの写し（nise）も、これを使う。
    /// Tick = 決まりを dt だけ進める（1 コマに何度呼んでもよい）。Miru = いまの姿を見える物へうつす（1 コマに 1 度）
    /// </summary>
    public sealed class Butai
    {
        public readonly Sekai w; public readonly Shiken ex; public readonly KyoView kv; public readonly UmiView uv; public readonly KikanView iv; public readonly FuneView fv; public readonly OtokoView ov; public readonly KyushoView qv; public readonly KiheiView hv; public readonly Komono km; public readonly Fx fx; public float time; int kaisu; float susunda;
        /// <summary>音のために残す出来事。読んだ側が空にする</summary>
        public readonly List<Sekai.Koto> oto = new List<Sekai.Koto>();
        public Butai(Func<string, Shader> sh, Func<string, Texture2D> pic)
        {
            Kageboshi.r.Clear(); w = new Sekai(); ex = new Shiken(w); var mon = pic("mon.png"); var te = sh("Saiten/Tetsu"); kv = new KyoView(w.k, te, mon, true); uv = new UmiView(sh("Saiten/Umi")); iv = new KikanView(w.ki, w.a, te, mon); fv = new FuneView(w.fune, te, mon); ov = new OtokoView(w.o, sh("Saiten/Hero")); km = new Komono(24000, te, mon); qv = new KyushoView(w, kv, iv, km); hv = new KiheiView(w.tai, sh("Saiten/Kihei")); fx = new Fx(w, sh("Saiten/Fx"), new Pack(Host.Pack("fx.tpk")), pic("fx.png"), km) { hv = hv, ov = ov };
        }
        public void Tick(ref Te te, float lx, float ly, float dt)
        {
            bool t0 = w.tomari > 0; w.Tick(ref te, lx, ly, dt); if (!t0) susunda += dt * w.jikan; if (kaisu != ex.kaisu) { kaisu = ex.kaisu; if (!ex.tsudzuki) { fx.Clear(); qv.Kesu(); ov.s.Reset(); } } foreach (var e in w.koto) { fx.Koto(e); if (oto.Count < 96) oto.Add(e); } w.koto.Clear();
        }
        static readonly int KIRI = Shader.PropertyToID("_Kiri");
        /// <summary>見える物を進める。dt = ほんとうの秒（遊びの秒は、Tick が進めた分を使う）</summary>
        public void Miru(Camera cam, float dt)
        {
            float g = susunda; susunda = 0; time += g; var o = w.o; var k = w.kame; k.yoko = cam.aspect; Vector3 P = KyoView.U(k.pos), L = KyoView.U(k.look) - P; cam.transform.SetPositionAndRotation(P, Quaternion.LookRotation(L.sqrMagnitude > 1e-6f ? L : Vector3.forward)); cam.fieldOfView = cam.aspect < 1.2f ? Mathf.Min(82, k.fov * (1 + 0.36f * Mathf.InverseLerp(1.2f, 0.5f, cam.aspect))) : k.fov;
            { V3 m = o.j == Otoko.J.Noboru ? o.cTen + o.cN * Otoko.NOBORI + V3.up * 0.1f : o.Mi + V3.up * 1.05f; Shader.SetGlobalVector(KIRI, new Vector4(m.x, m.y, m.z, k.kiri)); }
            if (kv.root.activeSelf == w.naka) { kv.root.SetActive(!w.naka); uv.root.SetActive(!w.naka); } Yoru.naka = w.naka; Yoru.kageOn = !w.naka; Yoru.akegata = w.ake; Yoru.machi = w.machi; Yoru.mado = w.mado; Yoru.Tick(g); if (!w.naka) { kv.Sugata(w.u); kv.Hikari(time, w.hibi, w.me, w.koware, 0.30f + 0.5f * w.u.yure); Kageboshi.mid = new Vector3(w.u.pos.x, 52, w.u.pos.z + 6); }
            ov.Mon(w.mon); ov.h.shown = o.j != Otoko.J.Ochita && !w.inai; ov.h.gone = k.sukasu * 0.92f; if (w.naka) { float r = Yoru.ro; ov.h.ambient = new Color(0.92f, 0.76f + 0.02f * r, 0.74f); ov.h.hot = new Color(1.0f, 0.36f, 0.14f, 0.05f * r); } else { ov.h.ambient = Color.Lerp(new Color(0.80f, 0.84f, 1.0f), Color.white, w.ake); ov.h.hot = Color.clear; } ov.Tick(g);
            hv.Tick(time, g, P); hv.Atatameru(P + L.normalized * 30); iv.Tick(w, time, g); fv.Tick(time); fx.Akaru(g); km.Begin(); qv.Tick(g, P); fx.Tick(cam, g); km.End(time); Yoru.Set(time); Yoru.Fuchi(cam);
        }
    }
}
