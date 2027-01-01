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
        public int ieN; public byte[] ie; public int[] michiN; public float[] michiW; public int[] michiAt; public int[] michiXY; public int tomoN; public ushort[] tomo; public readonly List<Oku> oku = new List<Oku>(); public readonly List<Mura> mura = new List<Mura>(); public readonly Dictionary<string, Mesh> kata = new Dictionary<string, Mesh>();
        public static byte[] Hodoku(byte[] b) { using (var i = new MemoryStream(b)) using (var z = new DeflateStream(i, CompressionMode.Decompress)) using (var o = new MemoryStream(b.Length * 4)) { z.CopyTo(o); return o.ToArray(); } }
        static byte[] Yomu(string n) { var b = Host.Pack(n); if (b == null) throw new System.Exception("無い " + n); return n.EndsWith(".bin") ? Hodoku(b) : b; }
        public static Chiri Chiri(int min) { return new Chiri(Yomu("taka.bin"), Yomu("kishi.bin"), min); }
        public static Texture2D E(string n, bool kuri) { var t = new Texture2D(2, 2, TextureFormat.RGBA32, true, true) { name = n, hideFlags = HideFlags.HideAndDontSave, wrapMode = kuri ? TextureWrapMode.Repeat : TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = n.StartsWith("kumo") ? 1 : 8 }; var b = Host.Pack(n); if (b == null) throw new System.Exception("無い " + n); t.LoadImage(b, true); return t; }

        // 家 1 けん：世界の場所 x, z、向き（東から反時計回り）、長さ、幅、高さ、種類、村
        public float X(int i) { return ie[i] | ie[i + ieN] << 8; } public float Z(int i) { return ie[i + ieN * 2] | ie[i + ieN * 3] << 8; } public float Nagasa(int i) { return ie[i + ieN * 4]; } public float Haba(int i) { return ie[i + ieN * 5] * 0.5f; } public float Kaku(int i) { return ie[i + ieN * 6] * Mathf.PI / 256; } public float Take(int i) { return ie[i + ieN * 7] / 6f; } public int Shu(int i) { return ie[i + ieN * 8]; } public int MuraNo(int i) { return ie[i + ieN * 9]; }
        /// <summary>家ごとに決まっている、ばらつきの数（0〜1）</summary>
        public static float R(int i, int k) { uint h = (uint)i * 374761393u + (uint)k * 668265263u; h = (h ^ h >> 13) * 1274126177u; return ((h ^ h >> 16) & 0xffff) / 65536f; }

        public Shiryo()
        {
            var b = Yomu("ie.bin"); ieN = System.BitConverter.ToInt32(b, 0); ie = new byte[b.Length - 4]; System.Buffer.BlockCopy(b, 4, ie, 0, ie.Length);
            b = Yomu("michi.bin"); int n = System.BitConverter.ToInt32(b, 0), o = 4; michiN = new int[n]; michiW = new float[n]; michiAt = new int[n]; int sum = 0; for (int i = 0; i < n; i++) { michiW[i] = b[o] * 0.1f; michiN[i] = b[o + 1] | b[o + 2] << 8; michiAt[i] = sum; sum += michiN[i]; o += 3; }
            michiXY = new int[sum * 2]; for (int i = 0; i < n; i++) { int x = 0, y = 0, a = michiAt[i] * 2; for (int k = 0; k < michiN[i]; k++) { x += System.BitConverter.ToInt32(b, o); y += System.BitConverter.ToInt32(b, o + 4); o += 8; michiXY[a++] = x; michiXY[a++] = y; } }
            b = Yomu("tomo.bin"); tomoN = System.BitConverter.ToInt32(b, 0); tomo = new ushort[tomoN * 2]; System.Buffer.BlockCopy(b, 4, tomo, 0, tomoN * 4);
            foreach (var l in System.Text.Encoding.UTF8.GetString(Host.Pack("basho.txt")).Split('\n')) { var q = l.Trim().Split(' '); if (q.Length < 6) continue; float F(int i) { return float.Parse(q[i], CultureInfo.InvariantCulture); } if (q[0] == "o") oku.Add(new Oku { na = q[1], p = new Vector3(F(2), F(3), F(4)), muki = F(5), s = F(6) }); else mura.Add(new Mura { p = new Vector3(F(1), F(3), F(2)), r = F(4), n = (int)F(5), na = q.Length > 6 && q[6] != "-" ? q[6] : "" }); }
            b = Yomu("mono.bin"); int c = System.BitConverter.ToInt32(b, 0); o = 4; for (int i = 0; i < c; i++)
            {
                int l = b[o]; var na = System.Text.Encoding.UTF8.GetString(b, o + 1, l); o += 1 + l; int nv = System.BitConverter.ToInt32(b, o), ni = System.BitConverter.ToInt32(b, o + 4); o += 8; int on = o + nv * 12, oc = on + nv * 4, oi = oc + nv * 4; var k = new Kata(); Vector3 lo = Vector3.one * 9e9f, hi = -lo;
                for (int j = 0; j < nv; j++) { var p = new Vector3(System.BitConverter.ToSingle(b, o + j * 12), System.BitConverter.ToSingle(b, o + j * 12 + 4), System.BitConverter.ToSingle(b, o + j * 12 + 8)); lo = Vector3.Min(lo, p); hi = Vector3.Max(hi, p); k.Add(p, new Color32(b[on + j * 4], b[on + j * 4 + 1], b[on + j * 4 + 2], 255), new Color32(b[oc + j * 4], b[oc + j * 4 + 1], b[oc + j * 4 + 2], b[oc + j * 4 + 3]), p.x + p.z, p.y, 0.37f); }
                for (int j = 0; j < ni; j += 3) k.Tri(System.BitConverter.ToInt32(b, oi + j * 4), System.BitConverter.ToInt32(b, oi + j * 4 + 4), System.BitConverter.ToInt32(b, oi + j * 4 + 8)); o = oi + ni * 4; kata[na] = k.Make(na, new Bounds((lo + hi) / 2, hi - lo));
            }
        }
    }
}
