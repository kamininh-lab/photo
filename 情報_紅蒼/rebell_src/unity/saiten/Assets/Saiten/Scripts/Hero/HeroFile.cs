using System;
using System.Collections.Generic;
using System.Text;
using UnityEngine;

namespace Saiten
{
    /// <summary>
    /// 紅・蒼のモデル（Tools/export_hero.js が作る .bytes）を読む。形・色・骨・動きの数字を、そのまま取り出すだけ。
    /// もとの数字は右手系（z が手前）なので、ここで左右の軸を裏返して Unity の左手系に直す。見た目は左右反対にならない。
    /// </summary>
    public sealed class HeroFile
    {
        public struct Node { public string name; public int parent; public Vector3 t; public Quaternion r; public Vector3 s; }

        /// <summary>塗り方の決まり。種類：0 布 1 肌 2 髪 3 金 4 つやのある黒 5 光る 6 銀 7 革 8 刃</summary>
        public sealed class Mat
        {
            public string name; public bool line, noShadow, noReceive, blend, twoSided; public int kind, face, tex;
            public float edge, gap, ao; public Vector3 s1, s2, hi, ink, tint;
        }

        /// <summary>同じ塗り方で 1 回に描ける面の組。lod・sil は、点を使いまわす粗い面</summary>
        public sealed class Group { public bool line, blend, twoSided, noReceive, noShadow; public int kind, face, tex; public int[] all, lod, sil; }

        public sealed class Part
        {
            public string name; public int node; public bool skinned; public int count;
            public Vector3[] pos, nor; public Vector2[] uv; public Color32[] col, gid, joint, weight; public byte[] mat, lift; public List<Group> groups = new List<Group>();
        }

        public struct Channel { public int node, path; public bool step; public float[] time, val; }

        public sealed class Motion
        {
            public string id; public float dur, pairGap; public bool loop; public float[] faceTime; public string[] face; public Vector3[] hips; public Vector3 mid; public Channel[] ch; public bool Pair { get { return pairGap > 0; } }
        }

        public string who;
        public Node[] nodes; public int[] joints; public Matrix4x4[] bind; public Mat[] mats; public Part[] parts;
        public readonly Dictionary<string, Motion> motions = new Dictionary<string, Motion>(); public byte[][] images;

        byte[] b; int p;

        public HeroFile(byte[] bytes, byte[] lift = null)
        {
            b = bytes; if (U32() != 0x31555952u) throw new Exception("紅・蒼のモデルの形ではありません"); if (U16() != 1) throw new Exception("モデルの版が違います"); who = S();
            nodes = new Node[U16()]; for (int i = 0; i < nodes.Length; i++) nodes[i] = new Node { name = S(), parent = I16(), t = Flip(V3()), r = Flip(Q()), s = V3() };
            joints = new int[U16()]; for (int i = 0; i < joints.Length; i++) joints[i] = U16(); bind = new Matrix4x4[joints.Length]; for (int i = 0; i < joints.Length; i++) bind[i] = Flip(M4());
            mats = new Mat[U8()]; for (int i = 0; i < mats.Length; i++) mats[i] = ReadMat();
            parts = new Part[U8()]; for (int i = 0; i < parts.Length; i++) { parts[i] = ReadPart(); if (lift != null && lift.Length == parts[i].count) parts[i].lift = lift; }
            int n = U16(); for (int i = 0; i < n; i++) { var m = ReadMotion(); motions[m.id] = m; }
            images = new byte[U8()][]; for (int i = 0; i < images.Length; i++) { int l = (int)U32(); images[i] = new byte[l]; Buffer.BlockCopy(b, p, images[i], 0, l); p += l; }
            if (p != b.Length) throw new Exception("モデルの終わりが合いません: " + p + " / " + b.Length); b = null;
        }

        public int Find(string name) { for (int i = 0; i < nodes.Length; i++) if (nodes[i].name == name) return i; return -1; }

        /// <summary>
        /// もう一人の動き id を、自分の体で動ける形にして name という名前でしまう。二人の骨は、名前も長さも同じなので、道すじをそのまま借りられる。
        /// 自分だけにある髪・帯・武器と、大きさの変化（しまった武器など）は、自分の id のまま
        /// </summary>
        public Motion Borrow(HeroFile other, string id, string name)
        {
            var mine = motions[id]; var from = other.motions[id]; var shared = new Dictionary<string, int>(); for (int i = 0; i < nodes.Length; i++) shared[nodes[i].name] = i; var known = new HashSet<string>(); foreach (var n in other.nodes) known.Add(n.name);
            var list = new List<Channel>(); foreach (var c in from.ch) if (c.path != 2 && shared.TryGetValue(other.nodes[c.node].name, out int k)) { var d = c; d.node = k; list.Add(d); } foreach (var c in mine.ch) if (c.path == 2 || !known.Contains(nodes[c.node].name)) list.Add(c);
            // 背たけも借りる（紅 160 cm・蒼 163 cm）。2 cm ほどのちがいで、つないだ手がずれるため
            int top = Find("hips"); while (nodes[top].parent >= 0) top = nodes[top].parent; var size = nodes[top].s * (other.Tall() / Tall()); list.RemoveAll(c => c.node == top && c.path == 2); list.Add(new Channel { node = top, path = 2, step = true, time = new[] { 0f }, val = new[] { size.x, size.y, size.z } });
            var m = new Motion { id = name, dur = from.dur, loop = from.loop, pairGap = from.pairGap, faceTime = from.faceTime, face = from.face, hips = from.hips, mid = from.mid, ch = list.ToArray() }; motions[name] = m; return m;
        }
        /// <summary>体ぜんたいの大きさの倍率（腰より上の骨にかかっている分）</summary>
        float Tall() { float s = 1; for (int i = nodes[Find("hips")].parent; i >= 0; i = nodes[i].parent) s *= nodes[i].s.y; return s; }

        // ---- 右手系 → 左手系（x を裏返す） ----
        static Vector3 Flip(Vector3 v) { v.x = -v.x; return v; }
        static Quaternion Flip(Quaternion q) { q.y = -q.y; q.z = -q.z; return q; }
        static Matrix4x4 Flip(Matrix4x4 m) { m.m01 = -m.m01; m.m02 = -m.m02; m.m03 = -m.m03; m.m10 = -m.m10; m.m20 = -m.m20; return m; }

        // ---- 読む ----
        int U8() { return b[p++]; }
        int U16() { int v = b[p] | b[p + 1] << 8; p += 2; return v; }
        int I16() { return (short)U16(); }
        uint U32() { uint v = BitConverter.ToUInt32(b, p); p += 4; return v; }
        float F() { float v = BitConverter.ToSingle(b, p); p += 4; return v; }
        Vector3 V3() { float x = F(), y = F(), z = F(); return new Vector3(x, y, z); }
        Quaternion Q() { float x = F(), y = F(), z = F(), w = F(); return new Quaternion(x, y, z, w); }
        string S() { int l = U8(); var t = Encoding.UTF8.GetString(b, p, l); p += l; return t; }
        Matrix4x4 M4() { var m = new Matrix4x4(); for (int i = 0; i < 16; i++) m[i] = F(); return m; }      // どちらも列が先

        static int Un(int z) { return (z & 1) != 0 ? -((z + 1) >> 1) : z >> 1; }
        void Plane16(int n, ushort[] o) { int v = 0; for (int i = 0; i < n; i++) { v = (v + Un(b[p + i] | b[p + n + i] << 8)) & 65535; o[i] = (ushort)v; } p += n * 2; }
        int[] Indices() { int n = (int)U32(), v = 0; var o = new int[n]; for (int i = 0; i < n; i++) { v += Un(b[p + i] | b[p + n + i] << 8 | b[p + 2 * n + i] << 16); o[i] = v; } p += n * 3; for (int i = 0; i + 2 < n; i += 3) { int t = o[i + 1]; o[i + 1] = o[i + 2]; o[i + 2] = t; } return o; }      // 軸を裏返したぶん、面の回りも逆に
        Color32[] Bytes4(int n) { var o = new Color32[n]; for (int i = 0; i < n; i++) o[i] = new Color32(b[p + i], b[p + n + i], b[p + 2 * n + i], b[p + 3 * n + i]); p += n * 4; return o; }

        Mat ReadMat()
        {
            var m = new Mat { name = S() }; int f = U8(); m.line = (f & 1) != 0; m.noShadow = (f & 2) != 0; m.noReceive = (f & 4) != 0; m.blend = (f & 8) != 0; m.twoSided = (f & 16) != 0; m.kind = U8(); m.face = U8(); m.tex = U8() - 1;
            m.edge = F(); m.gap = F(); m.ao = F(); m.s1 = V3(); m.s2 = V3(); m.hi = V3(); m.ink = V3(); m.tint = V3(); return m;
        }

        Part ReadPart()
        {
            var o = new Part { name = S(), node = U16(), skinned = U8() != 0, count = (int)U32() }; int n = o.count; var q = new ushort[n]; o.pos = new Vector3[n]; o.nor = new Vector3[n]; o.uv = new Vector2[n];
            for (int k = 0; k < 3; k++) { float a = F(), s = F(); Plane16(n, q); for (int i = 0; i < n; i++) o.pos[i][k] = a + q[i] * s; }
            var q2 = new ushort[n]; Plane16(n, q); Plane16(n, q2);
            for (int i = 0; i < n; i++) { float x = (q[i] - 2047) / 2047f, y = (q2[i] - 2047) / 2047f, z = 1 - Math.Abs(x) - Math.Abs(y), t = Math.Max(-z, 0); x += x >= 0 ? -t : t; y += y >= 0 ? -t : t; o.nor[i] = Flip(new Vector3(x, y, z).normalized); o.pos[i].x = -o.pos[i].x; }
            for (int k = 0; k < 2; k++) { float a = F(), s = F(); Plane16(n, q); for (int i = 0; i < n; i++) o.uv[i][k] = a + q[i] * s; }
            o.col = Bytes4(n); o.gid = Bytes4(n); if (o.skinned) { o.joint = Bytes4(n); o.weight = Bytes4(n); } o.mat = new byte[n]; Buffer.BlockCopy(b, p, o.mat, 0, n); p += n;
            int gs = U8(); for (int i = 0; i < gs; i++) { var g = new Group { line = U8() != 0, blend = U8() != 0, twoSided = U8() != 0, kind = U8(), face = U8(), noReceive = U8() != 0, noShadow = U8() != 0, tex = U8() - 1 }; g.all = Indices(); g.lod = Indices(); g.sil = Indices(); o.groups.Add(g); }
            return o;
        }

        Motion ReadMotion()
        {
            var m = new Motion { id = S(), dur = F(), loop = U8() != 0, pairGap = F() }; int nf = U8(); m.faceTime = new float[nf]; m.face = new string[nf]; for (int i = 0; i < nf; i++) { m.faceTime[i] = F(); m.face[i] = S(); }
            m.hips = new Vector3[U16()]; for (int i = 0; i < m.hips.Length; i++) { m.hips[i] = Flip(V3()); m.mid += m.hips[i] / m.hips.Length; }
            m.ch = new Channel[U16()]; for (int c = 0; c < m.ch.Length; c++)
            {
                var h = new Channel { node = U16() }; int f = U8(); h.path = f & 3; h.step = (f & 4) != 0; int n = U16(); var q = new ushort[n]; h.time = new float[n]; Plane16(n, q); for (int i = 0; i < n; i++) h.time[i] = q[i] / 65535f;
                int w = h.path == 1 ? 4 : 3; h.val = new float[n * w];
                for (int k = 0; k < w; k++) { float a = 0, s = 1f / 32767f; if (h.path != 1) { a = F(); s = F(); } Plane16(n, q); bool neg = h.path == 0 && k == 0 || h.path == 1 && (k == 1 || k == 2); for (int i = 0; i < n; i++) { float v = h.path == 1 ? (q[i] - 32768) * s : a + q[i] * s; h.val[i * w + k] = neg ? -v : v; } }
                m.ch[c] = h;
            }
            float d = F(); for (int c = 0; c < m.ch.Length; c++) for (int i = 0; i < m.ch[c].time.Length; i++) m.ch[c].time[i] *= d; return m;
        }
    }
}
