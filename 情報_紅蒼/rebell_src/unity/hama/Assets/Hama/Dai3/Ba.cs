// 場所（箱庭）ひとつ。歩ける所、明かり、描く物
using System;
using System.Collections.Generic;

namespace Hama
{
    public abstract class Ba
    {
        public readonly List<Kata> tatu = new List<Kata>(), mizu = new List<Kata>();
        public struct Kabe { public float x0, z0, x1, z1; } public readonly List<Kabe> kabe = new List<Kabe>();
        public struct Akari { public V3 p; public float r, tuyo, k, yure; public int rgb; public bool kasa, teikoku; public int kumi; } public readonly List<Akari> akari = new List<Akari>();
        public readonly float[] kumi = { 1, 1, 1, 1, 1, 1, 1, 1 };      // 明かりの組ごとの強さ（場面が変える）
        public float Ie_ = 1;      // 家のあかり
        protected void K(float x0, float z0, float x1, float z1) { kabe.Add(new Kabe { x0 = x0, z0 = z0, x1 = x1, z1 = z1 }); }
        /// <summary>歩く所の高さ</summary>
        public abstract float Taka(float x, float z);
        public virtual bool Tooru(float x, float z, float r_ = .28f) { foreach (var k in kabe) if (x > k.x0 - r_ && x < k.x1 + r_ && z > k.z0 - r_ && z < k.z1 + r_) return false; return true; }
        /// <summary>この 1 こまの明かりを置く。teikoku = 帝国の灯りの強さ</summary>
        public virtual void Tomosu(float t, float teikoku = 1)
        {
            Koma.tuti[3] = Ie_; Koma.teikoku = teikoku; for (int i = 0; i < akari.Count; i++)
            {
                var a = akari[i]; if (Math.Abs(a.p.x - Koma.cx) > 22 + a.r) continue; float k = (a.teikoku ? teikoku : a.yure > 0 ? Ie_ : 1) * kumi[a.kumi] * (1 + a.yure * (M.Mura(t * 7 + i * 13) - .5f) * 2); if (k <= 0) continue; Koma.Tomosu(a.p, a.r, a.rgb, a.tuyo * k, a.k);
                if (a.kasa) { Koma.Maru(a.p + new V3(0, .15f, 0), 1.5f, 0xffd890, .55f * k, 1); Koma.Maru(a.p + new V3(0, .15f, 0), .45f, 0xfff4d8, .8f * k, 1.6f); Koma.Suji(a.p + new V3(0, -.1f, .1f), a.p + new V3(0, -3.3f, .1f), .25f, 1.9f, 0xffd890, .10f * k, 1); }
            }
        }
    }
}
