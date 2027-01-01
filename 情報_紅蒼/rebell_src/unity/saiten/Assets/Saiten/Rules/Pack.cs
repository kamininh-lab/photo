using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace Saiten
{
    /// <summary>
    /// 作り物をまとめた入れ物（TPK1）。はじめに見出し（JSON）、うしろに数字の並び。形・動き・城・調整の数字を、みなこの形で渡す。
    /// 見出しの "$" に、並びの名前 → [種類, 場所, 個数] がある。種類: f32 f16 u8 i8 u16 i16 u32
    /// </summary>
    public sealed class Pack
    {
        public readonly Js head; readonly byte[] b; readonly int o; readonly Js at;
        public Pack(byte[] bytes)
        {
            b = bytes; if (b.Length < 8 || BitConverter.ToUInt32(b, 0) != 0x314B5054u) throw new Exception("入れ物の形がちがいます"); int n = BitConverter.ToInt32(b, 4); head = Js.Parse(Encoding.UTF8.GetString(b, 8, n)); o = 8 + n; at = head["$"];
        }
        public bool Has(string k) { return at.Has(k); }
        public int Count(string k) { return at[k][2].Int; }
        public float[] F(string k)
        {
            var e = at[k]; string t = e[0].Str; int p = o + e[1].Int, n = e[2].Int; var r = new float[n]; switch (t)
            {
                case "f32": Buffer.BlockCopy(b, p, r, 0, n * 4); break;
                case "f16": for (int i = 0; i < n; i++) r[i] = Half(BitConverter.ToUInt16(b, p + i * 2)); break;
                case "i16": { float a = e.Count > 3 ? e[3].Num : 1, c = e.Count > 4 ? e[4].Num : 0; for (int i = 0; i < n; i++) r[i] = BitConverter.ToInt16(b, p + i * 2) * a + c; break; }
                case "u16": { float a = e.Count > 3 ? e[3].Num : 1, c = e.Count > 4 ? e[4].Num : 0; for (int i = 0; i < n; i++) r[i] = BitConverter.ToUInt16(b, p + i * 2) * a + c; break; }
                case "u8": { float a = e.Count > 3 ? e[3].Num : 1, c = e.Count > 4 ? e[4].Num : 0; for (int i = 0; i < n; i++) r[i] = b[p + i] * a + c; break; }
                case "i8": { float a = e.Count > 3 ? e[3].Num : 1; for (int i = 0; i < n; i++) r[i] = (sbyte)b[p + i] * a; break; }
                default: throw new Exception(k + " は小数の並びではありません");
            }
            return r;
        }
        public byte[] B(string k) { var e = at[k]; var r = new byte[e[2].Int]; Buffer.BlockCopy(b, o + e[1].Int, r, 0, r.Length); return r; }
        public short[] S(string k) { var e = at[k]; var r = new short[e[2].Int]; Buffer.BlockCopy(b, o + e[1].Int, r, 0, r.Length * 2); return r; }
        public int[] I(string k)
        {
            var e = at[k]; string t = e[0].Str; int p = o + e[1].Int, n = e[2].Int; var r = new int[n]; for (int i = 0; i < n; i++) r[i] = t == "u8" ? b[p + i] : t == "u16" ? BitConverter.ToUInt16(b, p + i * 2) : t == "i16" ? BitConverter.ToInt16(b, p + i * 2) : BitConverter.ToInt32(b, p + i * 4); return r;
        }
        static float Half(int h) { int e = h >> 10 & 31, m = h & 1023; float v = e == 0 ? m * 5.9604645e-8f : e == 31 ? 0 : (1024 + m) * MathF.Pow(2, e - 25); return (h & 32768) != 0 ? -v : v; }
    }

    /// <summary>小さな JSON 読み</summary>
    public sealed class Js
    {
        enum K { Null, Bool, Num, Str, Arr, Obj }
        K k; double n; string s; List<Js> a; Dictionary<string, Js> o; public static readonly Js Null = new Js();
        public bool IsNull { get { return k == K.Null; } }
        public bool IsArray { get { return k == K.Arr; } }
        public bool IsString { get { return k == K.Str; } }
        public float Num { get { return (float)n; } }
        public int Int { get { return (int)Math.Round(n); } }
        public bool True { get { return k == K.Bool && n != 0 || k == K.Num && n != 0; } }
        public string Str { get { return k == K.Str ? s : k == K.Num ? n.ToString(CultureInfo.InvariantCulture) : ""; } }
        public int Count { get { return a != null ? a.Count : o != null ? o.Count : 0; } }
        public Js this[int i] { get { return a != null && i >= 0 && i < a.Count ? a[i] : Null; } }
        public Js this[string q] { get { return o != null && o.TryGetValue(q, out var v) ? v : Null; } }
        public bool Has(string q) { return o != null && o.ContainsKey(q); }
        public IEnumerable<string> Keys { get { return o != null ? (IEnumerable<string>)o.Keys : new string[0]; } }
        public float F(string q, float d = 0) { var v = this[q]; return v.k == K.Num ? (float)v.n : d; }
        public int I(string q, int d = 0) { var v = this[q]; return v.k == K.Num ? v.Int : d; }
        public string S(string q, string d = "") { var v = this[q]; return v.k == K.Str ? v.s : d; }
        public bool B(string q, bool d = false) { var v = this[q]; return v.k == K.Null ? d : v.True; }
        public float[] Floats { get { var r = new float[Count]; for (int i = 0; i < r.Length; i++) r[i] = this[i].Num; return r; } }
        public V3 V { get { return new V3(this[0].Num, this[1].Num, this[2].Num); } }

        public static Js Parse(string t) { int p = 0; var v = Read(t, ref p); return v; }
        static void Skip(string t, ref int p) { while (p < t.Length && (t[p] == ' ' || t[p] == '\n' || t[p] == '\r' || t[p] == '\t')) p++; }
        static Js Read(string t, ref int p)
        {
            Skip(t, ref p); if (p >= t.Length) return Null; char c = t[p]; if (c == '{')
            {
                var r = new Js { k = K.Obj, o = new Dictionary<string, Js>() }; p++; Skip(t, ref p); if (t[p] == '}') { p++; return r; }
                while (true) { Skip(t, ref p); string key = Text(t, ref p); Skip(t, ref p); p++; r.o[key] = Read(t, ref p); Skip(t, ref p); if (t[p++] == '}') return r; }
            }
            if (c == '[') { var r = new Js { k = K.Arr, a = new List<Js>() }; p++; Skip(t, ref p); if (t[p] == ']') { p++; return r; } while (true) { r.a.Add(Read(t, ref p)); Skip(t, ref p); if (t[p++] == ']') return r; } }
            if (c == '"') return new Js { k = K.Str, s = Text(t, ref p) };
            if (c == 't') { p += 4; return new Js { k = K.Bool, n = 1 }; } if (c == 'f') { p += 5; return new Js { k = K.Bool, n = 0 }; } if (c == 'n') { p += 4; return Null; }
            int q = p; while (p < t.Length && "+-0123456789.eE".IndexOf(t[p]) >= 0) p++; if (p == q) throw new Exception("JSON の形がちがいます: " + q); return new Js { k = K.Num, n = double.Parse(t.Substring(q, p - q), CultureInfo.InvariantCulture) };
        }
        static string Text(string t, ref int p)
        {
            var b = new StringBuilder(); p++; while (t[p] != '"') { char c = t[p++]; if (c == '\\') { c = t[p++]; if (c == 'n') c = '\n'; else if (c == 't') c = '\t'; else if (c == 'r') c = '\r'; else if (c == 'b') c = '\b'; else if (c == 'f') c = '\f'; else if (c == 'u') { c = (char)int.Parse(t.Substring(p, 4), NumberStyles.HexNumber); p += 4; } } b.Append(c); } p++; return b.ToString();
        }
    }
}
