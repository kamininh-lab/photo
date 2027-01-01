using System.Collections.Generic;
using UnityEngine;
using Random = UnityEngine.Random;

namespace Saiten
{
    /// <summary>起きた事ごとの、光・けむり・しぶきの出し方</summary>
    public sealed partial class Fx
    {
        /// <summary>まわりへ広がる波の壁（踏みつけ・始まりの大波）。mae が 0 でなければ、その向きへ進む横一列の波</summary>
        struct NamiKabe { public Vector3 p, mae; public float r, v, t, life, h, w; } readonly List<NamiKabe> kabe = new List<NamiKabe>();
        /// <summary>円がずれた時の、しるし</summary>
        Vector3 chP, chQ; float chT = 9; float chR; float yureT, hikariT = 9; bool hikariAo; Vector3 hikariP;
        static bool Umi(Vector3 p) { return Shima.Take(p.x, p.z) < Shima.SUI - 0.02f; }
        /// <summary>砂けむり・ほこり</summary>
        void Hokori(Vector3 p, float r, int n, float al = 0.55f) { var c = w.naka ? new Color(0.44f, 0.34f, 0.36f) : Color.Lerp(new Color(0.52f, 0.56f, 0.74f), new Color(0.92f, 0.78f, 0.72f), w.ake); for (int i = 0; i < n; i++) { var d = Dir(Rn(0, 6.28f)); Moya(p + d * r * Rn(0.2f, 0.8f) + Vector3.up * r * 0.12f, d * r * Rn(1.0f, 2.2f) + Vector3.up * r * Rn(0.2f, 0.7f), r * 0.6f, r * Rn(1.3f, 2.2f), Rn(0.5f, 1.1f), c, al); } }
        /// <summary>巨人の足が着いた。水の中なら水柱、浜なら砂けむり</summary>
        void Ashi(Vector3 p, float r, float h, int n, float power) { if (Umi(p)) Mizubashira(p, r, h, n, power); else { p.y = Shima.Take(p.x, p.z); Hokori(p, r * 1.2f, n + 6, 0.8f); for (int i = 0; i < 12; i++) { var d = Dir(Rn(0, 6.28f)); Kemuri(p + d * r * 0.8f, d * r * 1.4f + Vector3.up * Rn(1, 4), r * 0.6f, r * Rn(1.2f, 1.9f), Rn(0.9f, 1.8f), Color.Lerp(new Color(0.46f, 0.48f, 0.66f), new Color(0.94f, 0.80f, 0.72f), w.ake), 0.75f); } Jimen(p, r * 1.4f, r * 4.4f, 0.9f, Mizu, 0.5f, "ring", 0.2f); } }
        /// <summary>金の火花</summary>
        void Hi(Vector3 p, Vector3 d, int n, float power, Color c, float s = 0.16f) { for (int i = 0; i < n; i++) Hibana(p, (d * Rn(0.4f, 1.2f) + Random.onUnitSphere * 0.7f) * power, s * Rn(0.6f, 1.5f), Rn(0.18f, 0.5f), i % 4 == 0 ? SHIRO : c, 2.0f); }
        void Butsukaru(Vector3 p, Vector3 d, Color c, float s) { Kira(p, s * 1.6f, s * 3.2f, 0.12f, SHIRO, 2.0f); Kira(p, s, s * 3.0f, 0.20f, c, 1.6f, "burst"); Hi(p, d, 9, s * 7, c, 0.12f * s + 0.05f); }

        public void Koto(in Sekai.Koto e)
        {
            var p = V(e.p); var q = V(e.q); var up = Vector3.up; switch (e.k)
            {
                // ---------- 人 ----------
                case "o_chakuchi": case "o_chakuchi_o": { bool o2 = e.k == "o_chakuchi_o"; if (!w.naka && w.o.bone < 0 && p.y < Shima.SUI + 0.3f) { Kosibuki(p, o2 ? 26 : 12, o2 ? 6.5f : 3.8f, 0.45f); if (o2) Mizubashira(p, 0.5f, 1.5f, 6, 0.12f); else Jimen(new Vector3(p.x, Shima.SUI, p.z), 0.7f, 2.4f, 0.5f, Mizu, 0.8f, "ringThin", 0.4f); } else { Hokori(p, o2 ? 0.8f : 0.42f, o2 ? 9 : 5, 0.45f); if (o2) Jimen(p, 0.6f, 3.4f, 0.32f, SHIRO, 0.6f, "ringThin"); } break; }
                case "o_tobu": if (!w.naka && w.o.bone < 0 && p.y < Shima.SUI + 0.3f) Kosibuki(p, 9, 3.4f, 0.3f); else Hokori(p, 0.3f, 3, 0.35f); break;
                case "o_kawasu": { var d = -V(w.o.v).normalized; if (d.sqrMagnitude < 0.1f) d = -V(w.o.Mae); if (!w.naka && w.o.bone < 0 && p.y < Shima.SUI + 0.3f) Kosibuki(p, 14, 3.2f, 0.4f); else Hokori(p, 0.45f, 5, 0.4f); for (int i = 0; i < 6; i++) Hibana(p + up * Rn(0.3f, 1.6f) + Random.insideUnitSphere * 0.3f, -d * Rn(5, 11), 0.10f, Rn(0.14f, 0.26f), SHIRO, 0.9f, 0); break; }
                case "o_tsukamu": case "o_tsuita": case "o_tobitsuku": Hokori(V(w.o.cTen), 0.3f, 4, 0.4f); break;
                case "o_furiotosu": Hi(V(w.o.Mune), up, 5, 3, KURE); break;
                case "o_kamae": Kira(p + up * 1.2f + V(w.o.Mae) * 0.5f, 0.5f, 1.3f, 0.16f, SHIRO, 1.0f); break;
                case "o_noru": case "s_noru": if (e.k == "s_noru") { Kona(p + up * 2.0f, up, 10, 3, 0.4f); Kira(p + up * 2.0f, 0.6f, 1.8f, 0.2f, SHIRO, 1.4f); } break;
                case "o_ochita": if (w.naka) { for (int i = 0; i < 12; i++) Kemuri(p + Random.insideUnitSphere, up * Rn(2, 6), 1.4f, 3.6f, Rn(0.8f, 1.6f), KEMU, 0.8f); for (int i = 0; i < 20; i++) Hibana(p, up * Rn(4, 12) + Random.insideUnitSphere * 4, 0.2f, Rn(0.5f, 1.2f), DAI, 2.2f, 5); } else Mizubashira(p, 0.9f, 4.2f, 8, 0.3f); break;
                case "o_modoru": Kona(p + up * 1.4f, up, 8, 3); break;
                // ---------- 巨人 ----------
                case "u_0": Ashi(p, 5.8f, 14, 14, 1.0f); break;
                case "u_1": Ashi(p, 6.8f, 21, 18, 1.6f); if (Umi(p)) kabe.Add(new NamiKabe { p = new Vector3(p.x, Shima.SUI, p.z), r = 7, v = 26, life = 0.80f, h = 2.3f }); break;
                case "u_4": Ashi(p, 9, 27, 22, 2.0f); if (Umi(p)) kabe.Add(new NamiKabe { p = new Vector3(p.x, Shima.SUI, p.z), r = 7, v = 26, life = 0.80f, h = 2.8f }); break;
                case "u_2": Ashi(p, 8, 22, 18, 1.8f); break;
                case "u_7": for (int i = 0; i < 4; i++) Ashi(p + Dir(i * 1.57f + 0.4f) * 12, 7, 15 + i * 2, 11, 1.8f); break;
                case "u_8": if (Umi(p)) Ashi(p, 6, 7, 10, 1.0f); break;
                case "u_3": { Kira(p, 6, 13, 0.2f, SHIRO, 2.0f); Kira(p + up * 0.6f, 3, 11, 0.34f, KIN, 1.8f, "burst"); Hi(p + up * 0.4f, up * 1.2f, 34, 15, KIN, 0.34f); Men(p, up, 4.6f, 5.2f, 6, YAMI, 1, "ware", 0.95f); Jimen(p, 3, 15, 0.45f, KIN, 1.0f, "ring"); for (int i = 0; i < 8; i++) Kemuri(p + Dir(i * 0.785f) * 1.6f, Dir(i * 0.785f) * 5 + up * 2, 1.2f, 3.0f, Rn(0.6f, 1.2f), KEMU, 0.7f); Kakera(p, 7, 9, 0.35f, up); Hikaru(p + up, KIN * 2.2f, 18, 0.5f); break; }
                case "u_5": yureT = 3.2f; break;
                case "u_9": Yuge(p, -up, 10, 5, 1.6f); break;
                case "u_11": for (int i = 0; i < 14; i++) Hibana(p + Random.insideUnitSphere * 3, Dir(w.u.yaw + 1.5708f) * Rn(-14, -6), 0.5f, Rn(0.2f, 0.4f), SHIRO, 0.6f, 0); break;
                // ---------- チョーク ----------
                case "c_nageru": Kona(p, V(w.o.Mae), 5, 3, 0.25f); Kira(p, 0.4f, 1.1f, 0.12f, SHIRO, 1.3f); break;
                case "c_sasaru": { var m = w.c.hon; var n = up; float t = 9; for (int i = 0; i < 3; i++) if (m[i].s == Choku.S.Sasaru && m[i].t < t && (V(m[i].p) - p).sqrMagnitude < 0.5f) { t = m[i].t; n = m[i].to.byo != null ? V(m[i].to.byo.N) : V(w.a.OutD(m[i].to.bone, m[i].to.n)); } Kona(p, n, 9, 4.0f, 0.34f); Kira(p + n * 0.2f, 1.2f, 3.4f, 0.14f, SHIRO, 1.5f); Men(p + n * 0.1f, n, 0.6f, 3.0f, 0.30f, SHIRO, 1.0f, "ring"); Hikaru(p + n * 1.2f, SHIRO * 0.45f, 5, 0.22f); break; }
                case "c_ataru": Kona(p, (eye - p).normalized, 10, 4, 0.4f); Kira(p, 0.8f, 2.4f, 0.14f, SHIRO, 1.6f); break;
                case "c_sen": { float L = (q - p).magnitude; int n = Mathf.Clamp((int)(L / 0.8f), 4, 40); for (int i = 0; i < n; i++) { var x = Vector3.Lerp(q, p, (i + Random.value) / n); Add(new Part { p = x, v = Random.insideUnitSphere * 0.8f + Vector3.down * 0.4f, s0 = 0.22f, s1 = 0.7f, life = Rn(0.4f, 1.1f), c = SHIRO, k = 0.9f, over = 0.55f, tile = T("mist" + (i & 1)), drag = 2, grav = 0.5f, rot = Rn(0, 6), wide = 1 }); } break; }
                case "c_en": { var k = w.c.hon[0].to.byo?.k; if (k == null) break; var n = V(k.N); Kira(p + n, 2.0f, 7, 0.22f, SHIRO, 1.2f, "burst"); Men(p + n * 0.3f, n, k.R * 1.2f, k.R * 4.4f, 0.55f, KURE, 1.2f, "ring"); Hikaru(p + n * 2.5f, new Color(1, 0.45f, 0.55f) * 0.9f, 12, 0.5f); for (int i = 0; i < 30; i++) { var a = V(w.a.Out(k.bone, k.Wa(i / 30f * 6.2832f, out var nn))); Kona(a, V(w.a.OutD(k.bone, nn)), 1, 2.4f, 0.45f); } break; }
                case "c_chigau": chP = p; chQ = q; chT = 0; { var b = w.c.hon[0].to.byo; chR = b == null ? 2 : (V(b.P) - p).magnitude; } Kira(p, 1.5f, 4, 0.2f, KURE, 1.2f); break;
                case "c_sora": Kona(p, (eye - p).normalized, 7, 3, 0.4f); break;
                case "c_modoru": Kira(p, 0.2f, 0.7f, 0.12f, SHIRO, 0.8f); break;
                // ---------- 機兵 ----------
                case "k_okiru": Kira(p + up * 2.3f, 0.7f, 2.4f, 0.25f, HEI, 1.6f); break;
                case "k_furi": Kira(p + up * 2.7f, 0.6f, 1.6f, 0.22f, SHIRO, 1.2f); break;
                case "k_utsu": Butsukaru(p, q, KURE, 0.7f); Hikaru(p, KURE * 1.0f, 7, 0.18f); break;
                case "k_naguru": if (!w.naka && Umi(p) && p.y < 1.2f) Mizubashira(p, 0.7f, 2.4f, 7, 0.2f); else { Hokori(p, 0.9f, 8, 0.6f); Jimen(p, 0.6f, 3.6f, 0.28f, SHIRO, 0.8f, "ringThin"); Hi(p + up * 0.2f, up, 8, 5, KIN); } break;
                case "k_hajiku": case "k_kaesu": Butsukaru(p, q, KIN, 1.0f); Hikaru(p, KIN * 0.8f, 8, 0.25f); break;
                case "k_fusegu": Butsukaru(p, q, SHIRO, 0.6f); break;
                case "k_kaeshi_ataru": Baku(p, 1.0f, KIN, q, 6); break;
                case "k_tama_kabe": Butsukaru(p, q, KURE, 0.45f); break;
                case "k_tama_mizu": Mizubashira(p, 0.35f, 1.8f, 5, 0.12f); break;
                case "k_tama_hito": Butsukaru(p, q, KURE, 0.9f); break;
                case "k_ataru": Butsukaru(p, q, SHIRO, 0.8f); Hi(p, q, 9, 7, KIN); break;
                case "k_kowareru": Baku(p, 1.15f, HEI, q * 0.7f, 9); break;
                case "k_ochi_mizu": Mizubashira(p, 1.0f, 4.4f, 9, 0.35f); break;
                case "k_tsuku": Hokori(p, 1.0f, 8, 0.6f); Jimen(p, 0.8f, 4, 0.35f, SHIRO, 0.6f, "ringThin"); break;
                // ---------- 世界 ----------
                case "s_chokuKihei": Hi(p, (p - V(w.o.p)).normalized, 6, 5, SHIRO); break;
                case "s_shikake": Kona(p, (eye - p).normalized, 10, 4); Kira(p, 1.0f, 3.2f, 0.2f, KIN, 1.6f); break;
                case "s_ara": Kira(p, 1.2f, 3.4f, 0.4f, KURE, 1.4f, "burst"); break;
                case "s_furi": break;
                case "s_tsuki": Butsukaru(p, q, SHIRO, e.v > 1.5f ? 1.1f : 0.8f); Hi(p, q, 12, 9, KIN); break;
                case "s_itai": { Butsukaru(p, q, KURE, 1.0f); Kira(p, 1.4f, 4.4f, 0.22f, KURE, 1.4f, "ring"); break; }
                case "s_nami": if (!w.naka) { Kosibuki(p, 24, 6, 0.6f); Mizubashira(p, 0.8f, 2.4f, 7, 0.2f); } break;
                case "s_kaze": for (int i = 0; i < 12; i++) Hibana(p + up * Rn(0.2f, 2) + Random.insideUnitSphere, (p - V(w.yariP)).normalized * Rn(8, 16), 0.16f, Rn(0.15f, 0.3f), SHIRO, 0.8f, 0); break;
                case "s_kaeshi": { var c = p + q * 0.75f; Kira(c, 2.4f, 5.6f, 0.13f, SHIRO, 2.6f); Kira(c, 1.2f, 5.4f, 0.24f, KIN, 1.8f, "ring"); Hi(c, q, 20, 9, KIN, 0.18f); kakuT = 0; kakuP = c; kakuN = -q; Hikaru(c, KIN * 1.0f, 9, 0.3f); break; }
                case "s_sukui": Kona(p + up, (q - p).normalized, 8, 5); Kira(q, 1.2f, 3.8f, 0.25f, SHIRO, 1.6f); break;
                case "s_kime": Kira(p, 0.8f, 2.8f, 0.25f, KURE, 1.2f); break;
                case "s_sasu": { Kira(p, 1.8f, 4.2f, 0.12f, SHIRO, 1.8f); Kira(p + q * 0.2f, 1.2f, 4.6f, 0.28f, KURE, 1.5f, "burst"); Hi(p + q * 0.2f, q, 34, 13, KIN, 0.24f); Men(p + q * 0.2f, q, 0.8f, 6.0f, 0.4f, KURE, 1.5f, "ring"); Hikaru(p + q * 2.5f, new Color(1, 0.30f, 0.44f) * 1.3f, 13, 0.4f); break; }
                case "s_hajike": { Baku(p + q * 0.7f, 2.7f, KURE, q, 22); for (int i = 0; i < 16; i++) { float a = i / 16f * 6.283f; var k = Quaternion.FromToRotation(Vector3.up, q) * Dir(a); Hibana(p + q * 0.6f + k, k * Rn(14, 24) + q * 4, 0.7f, Rn(0.35f, 0.6f), i % 2 == 0 ? KURE : SHIRO, 2.4f, 2); } for (int i = 0; i < 12; i++) Kemuri(p + Random.insideUnitSphere * 1.5f, q * Rn(5, 11) + Random.insideUnitSphere * 3 + up * 1.5f, 1.8f, Rn(4.5f, 7.5f), Rn(1.4f, 2.8f), i % 2 == 0 ? MURA * 0.55f : YAMI, 0.9f); Men(p + q * 0.35f, q, 2, 15, 0.5f, SHIRO, 0.9f, "ringThin"); Men(p + q * 0.35f, q, 1.5f, 11, 0.6f, KURE, 0.9f, "ring"); Hikaru(p + q * 4, new Color(1, 0.28f, 0.44f) * 1.9f, 30, 0.7f); break; }
                case "s_wa": Men(p + q * 0.3f, q, 2, 9, 0.6f, KURE, 1.2f, "ring"); break;
                case "s_me": { Kira(p, 8, 24, 0.55f, KURE, 2.0f); Kira(p, 10, 42, 0.8f, KURE, 1.0f, "ring"); Hikaru(p + V(w.u.Mae) * 6, KURE * 3, 40, 0.8f); break; }
                case "s_kieru": Kira(p, 14, 4, 0.9f, KURE, 1.2f); break;
                case "s_hikari": hikariT = 0; hikariP = p; hikariAo = !hikariAo; break;
                case "s_zun": { for (int i = 0; i < 26; i++) { var a = p + new Vector3(Rn(-9, 9), 0, Rn(-6, 9)); a.y = Shima.SUI; Kosibuki(a, 1, 1.6f + 2.4f * e.v, 0.1f); } Yoru.Hamon(new Vector3(p.x, 0, p.z - 14), 0.5f * e.v); break; }
                case "s_onami": { kabe.Add(new NamiKabe { p = new Vector3(p.x, Shima.SUI, p.z), mae = q, r = 0, v = 7.5f, life = 1.7f, h = 3.4f, w = 26 }); for (int i = 0; i < 9; i++) Mizubashira(p + Vector3.Cross(up, q) * ((i - 4) * 2.4f) + q * Rn(3.5f, 5.0f), 1.0f, Rn(3.0f, 5.5f), 5, 0.25f); break; }
                case "s_fukaku": { Kira(p, 8, 18, 0.25f, SHIRO, 2.4f); Hi(p, up * 1.3f, 46, 19, KIN, 0.42f); Men(p + up * 0.05f, up, 7, 8, 30, YAMI, 1, "ware", 0.95f); for (int i = 0; i < 12; i++) Kemuri(p + Dir(i * 0.52f) * 2, Dir(i * 0.52f) * 6 + up * 3, 1.6f, 4.4f, Rn(0.8f, 1.8f), KEMU, 0.8f); Kakera(p, 14, 13, 0.5f, up); Hikaru(p + up * 2, KIN * 3, 26, 0.7f); break; }
                case "s_udeochi": { Baku(p, 4.6f, DAI, -up * 0.3f, 16); for (int i = 0; i < 14; i++) Kemuri(p + Random.insideUnitSphere * 4, Random.insideUnitSphere * 6, 3, 9, Rn(1.4f, 2.8f), YAMI, 0.9f); break; }
                case "s_fukidasu": Yuge(p, V(w.o.v).sqrMagnitude > 1 ? V(w.o.v).normalized : up, 26, 13, 2.2f); for (int i = 0; i < 18; i++) Hibana(p, up * Rn(8, 20) + Random.insideUnitSphere * 6, 0.24f, Rn(0.3f, 0.8f), DAI, 2.0f); break;
                case "s_baku": Baku(p + up * 1.5f - V(w.o.Mae) * 6, 4.4f, DAI, V(w.o.Mae), 18); break;
                case "s_jou": Butsukaru(p, up, KIN, 1.4f); Kira(p, 2, 6, 0.4f, KIN, 1.4f, "ring"); Hikaru(p, KIN * 2, 12, 0.5f); break;
                case "s_mon": for (int s = -1; s <= 1; s += 2) Yuge(p + new Vector3(s * 5, 0.5f, -0.6f), new Vector3(-s * 0.4f, 0.2f, -1), 10, 7, 1.6f); break;
                case "s_jouki": Yuge(p + up * 0.3f, up, e.i == 9 ? 12 : 8, 9, 1.3f); break;
                case "s_kusari": { Kira(p, 3, 10, 0.16f, SHIRO, 2.2f); Kira(p, 2, 8, 0.28f, KIN, 1.6f, "burst"); Hi(p, up * 0.8f, 30, 17, KIN, 0.40f); Kakera(p, 5, 11, 0.5f, up); Hikaru(p, KIN * 2.0f, 26, 0.4f); var s0 = new Vector3(p.x, Shima.SUI, p.z); Mizubashira(s0, 1.6f, 10, 7, 0.5f); break; }
                case "s_kudake": Kudakeru(); nureT = 9; break;
                case "s_yose": for (int i = -2; i <= 2; i++) { for (int j = 0; j < 3; j++) Hashira(new Vector3(p.x + i * 11 + Rn(-5, 5), 0, p.z - 30 - Mathf.Abs(i) * 2), Rn(12, 26) * (1 - 0.16f * Mathf.Abs(i)), 1); if (i == 0) Yoru.Hamon(p + new Vector3(0, 0, -30), 0.9f); } break;
                case "s_sazanami": sazaT = 0; sazaP = p; Yoru.Hamon(p + new Vector3(-3, 0, -15), 0.42f); Yoru.Hamon(p + new Vector3(4, 0, -22), 0.36f); break;
                case "s_fuda": FudaTobu(); break;
                case "s_mon_hikaru": { var m = Eri(0.07f); Kira(m, 0.10f, 0.52f, 1.0f, KIN, 2.2f); Kira(m, 0.07f, 0.26f, 1.5f, new Color(1, 0.26f, 0.38f), 2.0f, "glow"); Kira(m, 0.06f, 0.34f, 0.7f, KIN, 1.2f, "ringThin"); for (int i = 0; i < 9; i++) Hibana(m, (R * Rn(-1, 1) + U * Rn(-0.7f, 1)) * 0.35f, 0.012f, Rn(0.5f, 1.1f), i % 3 == 0 ? KURE : KIN, 1.6f, 0); break; }
            }
        }
        float kakuT = 9; Vector3 kakuP, kakuN;
    }
}
