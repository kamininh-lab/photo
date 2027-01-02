using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using UnityEngine;

namespace Akari
{
    /// <summary>入れ物（Packs）を読む所。家・道・街灯・目じるしの場所と、Blender で作った形</summary>
    public sealed class Shiryo
    {
        public struct Oku { public string na; public Vector3 p; public float muki, s; }
        public struct Mura { public Vector3 p; public float r; public int n; public string na; }
        public struct Nami { public float x, z, s; public int t; } /// <summary>並木（場所の決まった木）</summary>
        public readonly List<Nami> namiki = new List<Nami>(); public int kuruN; byte[] kuru;
        // 車と舟：空中写真に写っている場所。10 の列：場所 x, z（0.25 m）、向き、長さ × 6 + 舟 << 7、色
        int C(int i, int k) { return kuru[i + kuruN * k]; } public Vector2 KuP(int i) { return new Vector2((C(i, 0) | C(i, 1) << 8 | C(i, 2) << 16) * 0.25f, (C(i, 3) | C(i, 4) << 8 | C(i, 5) << 16) * 0.25f); } public float KuA(int i) { return C(i, 6) * Mathf.PI / 256; } public float KuL(int i) { return (C(i, 7) & 127) / 6f; } public bool Fune(int i) { return C(i, 7) > 127; } public Color KuC(int i) { int c = C(i, 8) | C(i, 9) << 8; return new Color((c >> 11) / 31f, (c >> 5 & 63) / 63f, (c & 31) / 31f, 0.25f); }
        // ブロック塀と生け垣：9 の列（まん中の場所 x, z、長さ × 4、向き、高さ × 40 + 生け垣 << 7）
        public int heiN; byte[] hei; int H(int i, int k) { return hei[i + heiN * k]; } public Vector2 HeP(int i) { return new Vector2((H(i, 0) | H(i, 1) << 8 | H(i, 2) << 16) * 0.25f, (H(i, 3) | H(i, 4) << 8 | H(i, 5) << 16) * 0.25f); } public float HeL(int i) { return H(i, 6) * 0.25f; } public float HeA(int i) { return H(i, 7) * Mathf.PI / 256; } public float HeH(int i) { return (H(i, 8) & 127) / 40f; } public bool Ike(int i) { return H(i, 8) > 127; }
        public int ieN; public byte[] ie; public int[] michiN; public float[] michiW; public int[] michiAt; public float[] michiXY; public byte[] michiK; public int tomoN; public ushort[] tomo; public readonly List<Oku> oku = new List<Oku>(); public readonly List<Mura> mura = new List<Mura>(); public readonly Dictionary<string, Mesh> kata = new Dictionary<string, Mesh>();
        public static byte[] Hodoku(byte[] b) { using (var i = new MemoryStream(b)) using (var z = new DeflateStream(i, CompressionMode.Decompress)) using (var o = new MemoryStream(b.Length * 4)) { z.CopyTo(o); return o.ToArray(); } }
        static byte[] Hako(string n) { var b = Host.Pack(n); if (b == null) throw new System.Exception("無い " + n); return b; } static byte[] Yomu(string n) { var b = Hako(n); return n.EndsWith(".bin") ? Hodoku(b) : b; }
        public static void Sora() { Tenki.Yomu(Yomu("sora.bin")); } public static Chiri Chiri(int min) { return new Chiri(Hako("taka.bin"), Hako("kishi.bin"), min); }
/// <summary>電話など、軽くする機械</summary>
        public static bool karui; public static Texture E(string n, bool kuri) { return Host.E(n, kuri, n.StartsWith("kumo") ? 1 : 8, karui ? 2048 : 4096); }

        // 家の箱 1 つ（国土地理院の地図の、本物の家の形。入りくんだ家は、続けて並ぶ 2〜5 個の箱）。14 の列：場所 x, z（0.25 m）、長さ、幅、向き（東から反時計回り）、軒の高さ、しるし、村、屋根の色（空中写真から）
        int B(int i, int k) { return ie[i + ieN * k]; } static float Naga(int b) { return b < 192 ? b * 0.25f : 48 + (b - 192) * 2.75f; }
        public float X(int i) { return (B(i, 0) | B(i, 1) << 8 | B(i, 2) << 16) * 0.25f; } public float Z(int i) { return (B(i, 3) | B(i, 4) << 8 | B(i, 5) << 16) * 0.25f; } public float Nagasa(int i) { return Naga(B(i, 6)); } public float Haba(int i) { return Naga(B(i, 7)); } public float Kaku(int i) { return B(i, 8) * Mathf.PI / 256; } public float Take(int i) { return B(i, 9) / 6f; } public int MuraNo(int i) { return B(i, 11); }
        /// <summary>0 家、1 コンクリートの建物、2 壁のない小屋・温室</summary>
        public int Shu(int i) { return B(i, 10) & 3; } /// <summary>屋根の形：0 平ら、1 切妻、2 寄棟、3 片流れ</summary>
        public int Yane(int i) { return B(i, 10) >> 3 & 3; } /// <summary>屋根の材：0 金物、1 かわら、2 コンクリート</summary>
        public int Zai(int i) { return B(i, 10) >> 5 & 3; } /// <summary>灯りのつく家（1 けんに 1 つ）</summary>
        public bool Tomoru(int i) { return (B(i, 10) & 4) == 0; } /// <summary>この箱の家の、主の箱</summary>
        public int Omo(int i) { while (i > 0 && (B(i, 10) & 128) != 0) i--; return i; } public Color Iro(int i) { int c = B(i, 12) | B(i, 13) << 8; return new Color((c >> 11) / 31f, (c >> 5 & 63) / 63f, (c & 31) / 31f, 0); }
        /// <summary>家ごとに決まっている、ばらつきの数（0〜1）</summary>
        public static float R(int i, int k) { uint h = (uint)i * 374761393u + (uint)k * 668265263u; h = (h ^ h >> 13) * 1274126177u; return ((h ^ h >> 16) & 0xffff) / 65536f; }

        public Shiryo()
        {
            var b = Yomu("ie.bin"); ieN = System.BitConverter.ToInt32(b, 0); ie = new byte[b.Length - 4]; System.Buffer.BlockCopy(b, 4, ie, 0, ie.Length);
            // 道：幅（0.1 m）、点の数 | 国道・県道 << 13 | 橋 << 15。点は 0.25 m ごと（初めの点、そのあとは差）
            b = Yomu("michi.bin"); int n = System.BitConverter.ToInt32(b, 0), o = 4; michiN = new int[n]; michiW = new float[n]; michiAt = new int[n]; michiK = new byte[n]; int sum = 0; for (int i = 0; i < n; i++) { michiW[i] = b[o] * 0.1f; int q = b[o + 1] | b[o + 2] << 8; michiN[i] = q & 0x1fff; michiK[i] = (byte)(q >> 13); michiAt[i] = sum; sum += michiN[i]; o += 3; }
            michiXY = new float[sum * 2]; int r = sum - n, p0 = o, p1 = o + n * 6, m = 0; int D(int at, int len, int k) { int v = b[at + k] | b[at + len + k] << 8 | b[at + len * 2 + k] << 16; return v >> 1 ^ -(v & 1); } for (int i = 0; i < n; i++) { int x = D(p0, n, i), y = D(p0 + n * 3, n, i), a = michiAt[i] * 2; michiXY[a++] = x * 0.25f; michiXY[a++] = y * 0.25f; for (int k = 1; k < michiN[i]; k++, m++) { x += D(p1, r, m); y += D(p1 + r * 3, r, m); michiXY[a++] = x * 0.25f; michiXY[a++] = y * 0.25f; } }
            b = Yomu("tomo.bin"); tomoN = System.BitConverter.ToInt32(b, 0); tomo = new ushort[tomoN * 2]; System.Buffer.BlockCopy(b, 4, tomo, 0, tomoN * 4);
            foreach (var l in System.Text.Encoding.UTF8.GetString(Host.Pack("basho.txt")).Split('\n')) { var q = l.Trim().Split(' '); if (q.Length < 5) continue; float F(int i) { return float.Parse(q[i], CultureInfo.InvariantCulture); } if (q[0] == "o") oku.Add(new Oku { na = q[1], p = new Vector3(F(2), F(3), F(4)), muki = F(5), s = F(6) }); else if (q[0] == "k") namiki.Add(new Nami { x = F(1), z = F(2), t = (int)F(3), s = F(4) }); else mura.Add(new Mura { p = new Vector3(F(1), F(3), F(2)), r = F(4), n = (int)F(5), na = q.Length > 6 && q[6] != "-" ? q[6] : "" }); }
            b = Yomu("kuruma.bin"); kuruN = System.BitConverter.ToInt32(b, 0); kuru = new byte[b.Length - 4]; System.Buffer.BlockCopy(b, 4, kuru, 0, kuru.Length);
            b = Host.Pack("hei.bin"); if (b != null) { b = Hodoku(b); heiN = System.BitConverter.ToInt32(b, 0); hei = new byte[b.Length - 4]; System.Buffer.BlockCopy(b, 4, hei, 0, hei.Length); }
            b = Yomu("mono.bin"); int c = System.BitConverter.ToInt32(b, 0); o = 4; for (int i = 0; i < c; i++)
            {
                int l = b[o]; var na = System.Text.Encoding.UTF8.GetString(b, o + 1, l); o += 1 + l; int nv = System.BitConverter.ToInt32(b, o), ni = System.BitConverter.ToInt32(b, o + 4); o += 8; int on = o + nv * 12, oc = on + nv * 4, oi = oc + nv * 4; var k = new Kata(); Vector3 lo = Vector3.one * 9e9f, hi = -lo;
                for (int j = 0; j < nv; j++) { var p = new Vector3(System.BitConverter.ToSingle(b, o + j * 12), System.BitConverter.ToSingle(b, o + j * 12 + 4), System.BitConverter.ToSingle(b, o + j * 12 + 8)); lo = Vector3.Min(lo, p); hi = Vector3.Max(hi, p); k.Add(p, new Color32(b[on + j * 4], b[on + j * 4 + 1], b[on + j * 4 + 2], (byte)(na == "eki" ? 0 : 255)), new Color32(b[oc + j * 4], b[oc + j * 4 + 1], b[oc + j * 4 + 2], b[oc + j * 4 + 3]), p.x + p.z, p.y, 0.37f); }
                for (int j = 0; j < ni; j += 3) k.Tri(System.BitConverter.ToInt32(b, oi + j * 4), System.BitConverter.ToInt32(b, oi + j * 4 + 4), System.BitConverter.ToInt32(b, oi + j * 4 + 8)); o = oi + ni * 4; kata[na] = k.Make(na, new Bounds((lo + hi) / 2, hi - lo));
            }
        }
    }
}
