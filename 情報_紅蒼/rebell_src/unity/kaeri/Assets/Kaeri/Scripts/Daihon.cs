using System.Collections.Generic;
using UnityEngine;

namespace Kaeri
{
    /// <summary>六つの場面の中身。数字は「道のり m, 左右, 上下」</summary>
    public sealed partial class Bamen
    {
        static readonly string[] IWA = { "rock1h", "rock2h", "rock3h", "rock4h" }, KABE = { "slab0", "slab1" }, KUZU = { "oWreck1", "oWreck2", "slab0", "slab1" };
        static readonly Color AKA = new Color(5f, 0.55f, 0.30f, 0), HINO = new Color(5f, 1.7f, 0.35f, 0);

        // ---------- 1 崩れる基地（息がつまる） ----------
        void Kichi()
        {
            kabe = Kabe.Tsuro; haya = 158; honoo = true; m = new Michi(Vector3.zero, Quaternion.identity); m.Nobasu(1000).Nobasu(700, 0.00055f).Nobasu(600, -0.0003f, 0.0004f).Nobasu(900, -0.0007f).Nobasu(500, 0, -0.0005f).Nobasu(800, 0.0006f, 0.0003f).Nobasu(900, -0.0004f, 0.0004f).Nobasu(900, 0.0007f, -0.0002f).Nobasu(700, -0.0007f).Nobasu(3200); owari = 8700;
            TsuroKata(s => s < 2400 ? (int)(s / 48) % 5 == 4 ? 1 : 0 : s < 5300 ? (int)(s / 48) % 3 == 1 ? 0 : 1 : (int)(s / 48) % 4 == 3 ? 0 : 2);
            hi = new Vector3(0.1f, 0.2f, -1f); hiC = new Color(0.9f, 0.34f, 0.12f) * 1.1f; soraU = new Color(0.050f, 0.055f, 0.085f); soraD = new Color(0.075f, 0.040f, 0.032f); kasumi = new Vector4(0.13f, 0.045f, 0.030f, 0.0021f); kasumi0 = 60; sora = new Vector4(0.7f, 0.5f, 1, 0); tsuki = Muki(-80, 10, 1.05f, 1);
            // すれすれを覚える
            G(0, 0, 0); G(700, 0, 0); G(950, -9, 2); Hari("girder", 950, 78, -12); G(1130, 9, 0); Hari("girder", 1130, 100, 12); G(1310, 0, 9); Hari("girder", 1310, 8, -11.5f); G(1480, 2, -10); Hari("duct", 1480, -10, 13.5f); G(1640, 0, 0); Wa(1640, 18, 30);
            // 落ちてくる
            G(1830, -10, -4); Hari("girder", 1830, 35, 12, true); G(1990, 9, -8); Hari("girder", 1990, -30, 12, true); G(2150, 8, 8); Hari("duct", 2150, 64, 13.5f, true); G(2290, -8, 6); Hari("girder", 2290, 120, 11.5f, true); Hari("girder", 2290, 15, -13);
            G(2470, 0, -6); Tobira(2470, 19); G(2620, 10, 2); Gareki(2620, 5, 15.5f, 19, KABE, 0.8f, 1.1f, 40); G(2800, -14, 0); Hane(2800, 46); G(2990, 0, 11); Hari("girder", 2990, 0, -11.5f); Hari("girder", 3030, 90, 15, true); G(3160, 11, -8); Hane(3160, -52);
            G(3330, -4, 3); Wa(3330, 18, 200); G(3430, 4, -3); Wa(3430, 26, 10); G(3530, -4, -3); Wa(3530, -20, 120); G(3700, 0, 7); Tobira(3700, 20.5f, 90); G(3860, -10, -7); Hari("duct", 3860, 45, 13.5f, true); G(4000, 11, -5); Hari("girder", 4000, 110, 11.5f, true); Hari("girder", 4030, 20, 12.5f); tsugi.Add(4150);
            G(4180, 0, 0); G(4380, 0, -9); Tobira(4380, 16); G(4530, 12, 7); Hane(4530, 60); G(4690, -12, 7); Hane(4690, -60); G(4850, 0, -10); Kousen(4850, 8, 8, 3.6f, HINO); G(4980, -9, 4); Kousen(4980, 80, -9.5f, 3.6f, HINO); G(5110, 9, 5); Kousen(5110, -40, -8, 3.6f, HINO);
            // 燃える通路
            G(5300, 0, 0); G(5440, -11, -3); Gareki(5440, 6, 11, 16, KABE, 0.8f, 1.2f, 50); G(5590, 9, -9); Hari("girder", 5590, 40, 11.5f, true); Hari("girder", 5620, -50, -12); G(5740, 9, 9); Hari("duct", 5740, -35, -13, true); G(5880, -8, 9); Tobira(5880, 18, 45); G(6020, -10, -6); Hari("girder", 6020, 95, -12.5f, true); Kousen(6060, 10, 9, 3.6f, HINO); G(6180, 6, 0); Wa(6180, 30, 45); G(6310, -12, 6); Hane(6310, 70); G(6440, 10, -4); Hari("girder", 6440, 60, 11, true); Hari("girder", 6470, 150, 11, true);
            G(6590, 0, 9); Tobira(6590, 15); G(6720, 0, -9); Tobira(6720, 14.5f); G(6860, -10, 2); Gareki(6860, 6, 10.5f, 15, KABE, 0.9f, 1.3f, 50); G(7000, 10, 2); Hari("duct", 7000, 80, 13, true); Kousen(7040, -20, -8.5f, 3.6f, HINO); G(7160, -6, -9); Hari("girder", 7160, 10, 11, true); G(7290, 8, 7); Hari("girder", 7290, -15, -11, true); G(7440, 0, 0); Tobira(7440, 19, 90); G(7600, 0, 0); Tobira(7600, 13.5f, 0, 14); G(8700, 0, 0);
            Hi(1480, -7, -5); Hi(3430, 9, 7); Hi(5740, -8, -3); Hi(7160, 7, 5);
            Iu(60, "a1"); Iu(820, "a2"); Iu(1700, "a3"); Iu(2420, "a4"); Iu(3240, "a5"); Iu(4180, "a6"); Iu(5250, "a7"); Iu(6520, "a8"); Iu(7500, "a9"); K(8050, "deguchi"); for (int i = 0; i < 19; i++) K(1750 + i * (i < 8 ? 480 : 330), "hibiki", i);
        }

        // ---------- 2 裏側の谷（解き放たれ、すぐ狩られる） ----------
        void Tani()
        {
            kabe = Kabe.Tani; haya = 178; rx = 90; ry = 56; m = new Michi(Vector3.zero, Quaternion.identity); m.Nobasu(700).Nobasu(900, 0.0005f).Nobasu(900, -0.0008f).Nobasu(900, 0.0007f).Nobasu(800, 0.0003f).Nobasu(900, -0.0009f).Nobasu(900, 0.0008f).Nobasu(900, -0.0005f).Nobasu(900, 0.0009f).Nobasu(900, -0.0009f).Nobasu(900, 0.0006f).Nobasu(1100, -0.0006f).Nobasu(4200); m.Suihei(); owari = 12400;
            semai.Add(new Vector4(3000, 4300, 30, 0)); semai.Add(new Vector4(5600, 6900, 62, 1)); semai.Add(new Vector4(9000, 10600, 27, 0)); TaniKata();
            hi = new Vector3(-0.50f, 0.70f, 0.38f); hiC = new Color(1.0f, 0.80f, 0.66f) * 3.4f; soraU = new Color(0.20f, 0.14f, 0.26f); soraD = new Color(0.20f, 0.075f, 0.065f); kasumi = new Vector4(0.20f, 0.058f, 0.060f, 0.00055f); kasumi0 = 200; kasumiY = -36; kasumiK = 0.05f; sora = new Vector4(0.5f, 0.38f, 1, 0);
            float C(float s) { return Naka(s); } void T(float s, float x, float y) { G(s, C(s) + x, y); } void Tatsu(string n, float s, float x, float k, float yaw, float roll = 0) { float X = C(s) + x; Oku(n, s, X, Takasa(s, X) - 2, k, Quaternion.Euler(0, yaw, roll)); } void Mon(int i, float s, float k, float y = -46) { Oku("arch" + i, s, Mathf.Lerp(C(s), g.At(s).x, 0.85f), y, k * (i == 0 ? 1.45f : 2.05f), Quaternion.Euler(0, R(-14, 14), 0)); } void Hashi(float s, float y, float roll, float yaw = 0) { Oku("bridge", s, C(s), y, 1, Quaternion.Euler(0, yaw, roll)); }
            T(0, 0, 10); T(700, 0, 8); T(1000, -12, 0); Mon(0, 1000, 1.15f); T(1350, 14, -8); Mon(1, 1350, 1.25f); T(1700, -8, 12); Hashi(1700, -6, 4); T(1950, 10, -14); Hashi(1950, 4, -7); T(2200, -16, 0); Tatsu("tower", 2200, 20, 0.85f, 20); T(2450, 16, 4); Tatsu("tower", 2450, -18, 0.9f, 200); T(2700, 0, -12); Mon(0, 2700, 1.0f); Hashi(2760, 14, 0);
            T(3100, 0, 6); T(3350, -6, 14); Hashi(3350, -5, 12); T(3550, 6, -10); Hashi(3550, 8, -10); T(3750, -5, 14); Tatsu("spire", 3750, 16, 1.1f, 0, 8); T(3900, 8, 0); Tatsu("spire", 3900, -14, 1.2f, 90, -10); T(4060, -4, -12); Hashi(4060, 7, 0); tsugi.Add(4350);
            T(4450, 0, 10); T(4750, 14, 0); Mon(1, 4750, 1.2f); T(5050, -14, 6); Tatsu("trw1", 5050, 20, 1.1f, 0); T(5300, 12, -8); Tatsu("trw2", 5300, -22, 1.1f, 180); T(5600, 0, 30);
            // 分かれ道: まん中の岩。右は広く、左は細い（灯がある）
            T(5850, 36, 10); T(6150, 38, -6); Tatsu("pil", 6150, 24, 1, 0); T(6450, 36, 8); Hashi(6450, -12, 6); T(6750, 24, 12); T(7000, 0, 6);
            T(7250, -12, -10); Mon(0, 7250, 1.05f); T(7500, 12, 14); Tatsu("tower", 7500, -14, 0.8f, 130); T(7750, -10, -6); Hashi(7750, 12, 9); T(7950, 10, 16); Hashi(7950, -4, -8); T(8200, 0, 0); Mon(1, 8200, 1.15f); T(8450, -14, 10); Tatsu("trw3", 8450, 21, 1.1f, 20); tsugi.Add(8650); T(8800, 0, 12);
            T(9150, 0, 6); T(9330, 5, 16); Hashi(9330, -2, -14); T(9500, -5, -12); Hashi(9500, 7, 12); T(9660, 5, 12); Tatsu("spire", 9660, -13, 1.1f, 0, -6); T(9820, -6, 2); Tatsu("spire", 9820, 13, 1.1f, 60, 9); T(9980, 3, -14); Hashi(9980, 4, 5); T(10140, -3, 16); Hashi(10140, -3, -5); T(10300, 0, -6); Mon(1, 10300, 0.95f); T(10700, 0, 14);
            T(11000, -14, 0); Mon(0, 11000, 1.1f); T(11300, 10, 12); Hashi(11300, -6, 0); T(11700, 0, 30); T(12400, 0, 44); T(14000, 0, 50);
            Tatsu("dome", 1500, -75, 1.6f, 0); Tatsu("tower", 1250, 88, 1.4f, 0); Tatsu("tower", 3000, -84, 1.5f, 40); Tatsu("dome", 4600, 84, 1.8f, 0); Tatsu("tower", 7150, 90, 1.6f, 90); Tatsu("tower", 8700, -86, 1.7f, 10); Tatsu("dome", 10900, 84, 1.7f, 0);
            Hi(1950, 6, -5); Hi(3750, 7, 5); tomo.Add(new Tomoshibi { s = 6180, p = new Vector2(C(6180) - 36, -2) }); Hi(9820, 7, -3);
            Iu(150, "b1"); Iu(1150, "b2"); K(1500, "teki", 2); Iu(1600, "b3"); K(2000, "juu", 1); K(2350, "juu", 2); Iu(2600, "b4"); K(3000, "misa", 3); Iu(3050, "b5"); K(3650, "misa", 4); K(4450, "teki", 3); Iu(4480, "b6"); K(4800, "juu", 3); K(5200, "misa", 6); Iu(5620, "b7"); K(6250, "juu", 2); K(7050, "teki", 3); K(7150, "misa", 6); K(7600, "juu", 3); K(8050, "misa", 8); Iu(8700, "b8"); K(8900, "teki", 3); K(9250, "juu", 2); K(9750, "misa", 5); K(10500, "misa", 10); Iu(10650, "b9"); K(11100, "juu", 3); K(11500, "saru"); Iu(11750, "b10");
        }

        // ---------- 3 帝国の艦隊（のみこまれる大きさ） ----------
        void Kantai()
        {
            kabe = Kabe.Sora; haya = 196; rx = 74; ry = 50; m = new Michi(Vector3.zero, Quaternion.identity); m.Nobasu(2400, 0, 0.00008f).Nobasu(3000, 0.00012f).Nobasu(3000, -0.00012f).Nobasu(12600); owari = 16900;
            hi = new Vector3(-0.62f, 0.46f, -0.52f); hiC = new Color(1.0f, 0.93f, 0.85f) * 3.6f; soraU = new Color(0.10f, 0.12f, 0.20f); soraD = new Color(0.20f, 0.040f, 0.050f); kasumi = new Vector4(0.030f, 0.014f, 0.030f, 0.00007f); kasumi0 = 800; tsuki = Muki(-50, 160, 1.28f, 1); tsukiMawari = new Vector3(10, 40, 0); chikyu = Muki(7, 14, 9f, 1.3f); chikyuMawari = new Vector3(20, -150, 8); sora = new Vector4(0.5f, 0.38f, 1, 0);
            G(0, 0, 0); G(500, 0, 0); for (int i = 0; i < 9; i++) { float s = 800 + i * 190; G(s, i % 2 == 0 ? -20 : 20, R(-14, 14)); Gareki(s, 7, 12, 46, i % 3 == 0 ? KUZU : IWA, i % 3 == 0 ? 1.2f : 5, i % 3 == 0 ? 2.2f : 13, 90); }
            // 護衛艦の列
            G(2700, 0, 0); for (int i = 0; i < 6; i++) { float s = 3050 + i * 420; int e = i % 2 == 0 ? 1 : -1; G(s, -26 * e, i % 3 == 1 ? 16 : -10); Kan("escort", s, 56 * e, R(-14, 10), 2.1f, R(-3, 3), 6 * e); Kan("escort", s + 180, -150 * e, R(-40, 60), 2.3f, R(-4, 4)); } Kousen(3260, 76, 13.5f, 5, AKA); Kousen(3680, -70, -13.5f, 5, AKA); Kousen(4100, 12, 13.5f, 5, AKA); Kousen(4520, 65, -13.5f, 5, AKA); Kousen(4940, -8, -13.5f, 5, AKA); Kousen(5330, 40, 13.5f, 5, AKA);
            // 戦列艦の腹と背のあいだ
            tsugi.Add(5600); G(5650, 0, 0); G(6150, 10, 6); Kan("blockade", 6250, 10, -96, 2.2f, 0); Kan("blockade", 6420, -30, 84, 2.3f, 4); Kousen(6250, 84, 16f, 5, AKA); G(6480, -14, -6); Kousen(6480, -80, 13.5f, 5, AKA); G(6800, 24, 10); Kan("blockade", 7150, 112, 0, 2.2f, 0, 80); Kan("escort", 7020, -66, 16, 2.2f, 2, -10); G(7150, -6, -8); Kousen(7150, 10, 13.5f, 5, AKA); G(7400, 10, 14); Kousen(7400, -12, -13.5f, 5, AKA); Kan("escort", 7560, -50, -40, 2.1f, -3, 14); G(7560, 16, 14); G(7900, 0, 0); Kan("blockade", 8050, -130, -30, 2.5f, 0, -20); Kan("blockade", 8300, 150, 60, 2.6f, 0, 20);
            G(8700, 0, 0); G(9300, 0, 0); tsugi.Add(9350);
            // 旗艦の下
            G(9700, 0, -14); G(10000, 0, -22); Kan("cetusH", 10750, 0, 138, 3.1f, 0); for (int i = 0; i < 6; i++) { float s = 10180 + i * 190; int e = i % 2 == 0 ? 1 : -1; G(s, 20 * e, -16 - 6 * (i % 3)); var q = Oku("tower", s, -12 * e, 52, 0.85f, Quaternion.Euler(0, 40 * i, 180)); q.kage = false; Kousen(s + 95, 18 * e, -13, 5, AKA); } G(11420, 0, -24);
            G(11800, 0, 0); tsugi.Add(11900); for (int i = 0; i < 5; i++) { float s = 12100 + i * 170; G(s, i % 2 == 0 ? 20 : -20, i % 3 * 12 - 12); Gareki(s, 7, 11, 40, KUZU, 1.2f, 2.4f, 80); }
            // 閉じていく包囲
            G(13100, 0, 0); for (int i = 0; i < 4; i++) { float s = 13500 + i * 640; bool tate = i % 2 == 1; float d = 117 - i * 3; var a = Kan("blockade", s, tate ? 0 : d + 8, tate ? d - 14 : 0, 2.1f, 0, tate ? 180 : 90); var b = Kan("blockade", s, tate ? 0 : -d - 8, tate ? -d - 6 : 0, 2.1f, 0, tate ? 0 : -90); a.u = b.u = Mono.U.Ugoku; a.v = (tate ? Vector3.up : Vector3.right) * 7; b.v = -a.v; G(s, 0, 0); Kousen(s + 30, tate ? 86 : 4, i % 2 == 0 ? 13 : -13, 4.5f, AKA); Kousen(s + 210, tate ? -80 : -12, i % 2 == 0 ? -13 : 13, 4.5f, AKA); G(s + 320, 0, 0); }
            G(16200, 0, 0); G(18000, 0, 0); Kan("escort", 2300, -260, 90, 3, 20); Kan("blockade", 2900, 330, -60, 3, -8); Kan("cetusH", 6800, -820, 190, 3.2f, 10); Kan("blockade", 9000, 420, 150, 3, -10); Kan("blockade", 12600, -440, -120, 3, 8); Kan("escort", 12300, 260, 120, 3, 0);
            Hi(1370, 8, 8); Hi(6480, -10, -7); Hi(10560, 11, 6);
            Iu(100, "c1"); Iu(1500, "c2"); K(2500, "shuho", 2); Iu(2450, "c3"); K(4300, "misak", 8); Iu(5600, "c4"); K(6900, "misak", 10); K(8500, "shuho", 3); Iu(8350, "c5"); K(8900, "misak", 16); Iu(9650, "c6"); K(11500, "shuho", 3); Iu(11850, "c7"); K(12300, "misak", 10); Iu(13050, "c8"); K(15300, "misak", 14); Iu(16100, "c9"); K(16400, "baku");
        }
        static Vector4 Muki(float ue, float yoko, float d, float w) { var v = Quaternion.Euler(-ue, yoko, 0) * Vector3.forward * d; return new Vector4(v.x, v.y, v.z, w); }

        // ---------- 4 月のふち（音が消える） ----------
        void Fuchi()
        {
            kabe = Kabe.Sora; haya = 72; rx = 30; ry = 20; shizuka = true; m = new Michi(Vector3.zero, Quaternion.identity); m.Nobasu(4600); owari = 2750; hi = new Vector3(0.80f, 0.30f, 0.52f); hiC = new Color(1.0f, 0.95f, 0.88f) * 3.2f; soraU = new Color(0.045f, 0.070f, 0.150f); soraD = new Color(0.120f, 0.020f, 0.030f); tsuki = Muki(-72, 30, 1.055f, 1); tsukiMawari = new Vector3(30, 10, 20); chikyu = Muki(-9, 4, 5.2f, 1.25f); chikyuMawari = new Vector3(24, -140, 0); sora = new Vector4(0.7f, 0.5f, 1, 0);
            G(0, 0, 0); for (int i = 1; i < 12; i++) G(i * 240, Mathf.Sin(i * 1.3f) * 12, Mathf.Cos(i * 0.9f) * 6); G(3000, 0, 0); for (int i = 0; i < 9; i++) { float s = 300 + i * 240; Gareki(s, 3, 22, 60, KUZU, 0.35f, 0.9f, 100); } foreach (var q in mono) { q.v *= 0.2f; q.w *= 0.3f; q.atari = false; }
            Hi(1250, 0, 0); Iu(40, "d1"); Iu(560, "d2"); Iu(1000, "d3"); Iu(1420, "d4"); Iu(1900, "d5"); K(2350, "hinoko"); Iu(2360, "d6");
        }

        // ---------- 5 大気圏（たえる） ----------
        void Taiki()
        {
            kabe = Kabe.Sora; haya = 226; rx = 52; ry = 34; netsu = true; m = new Michi(Vector3.zero, Quaternion.identity); m.Nobasu(16000); owari = 12300; hi = new Vector3(0.35f, 0.16f, 0.92f); hiC = new Color(1.0f, 0.80f, 0.60f) * 3.0f; soraU = new Color(0.07f, 0.09f, 0.20f); soraD = new Color(0.12f, 0.16f, 0.30f); chikyu = Muki(-84, 0, 1.045f, 0.85f); chikyuMawari = new Vector3(-20, 140, 180); sora = new Vector4(0.5f, 0.35f, 1, 0); kasumi = new Vector4(0.5f, 0.16f, 0.06f, 0.00022f); kasumi0 = 300;
            G(0, 0, 0); G(500, 0, 0); for (int i = 0; i < 26; i++) { float s = 800 + i * 420; G(s, 27 * Mathf.Sin(i * 1.9f + 0.4f), 15 * Mathf.Sin(i * 1.27f)); } G(12000, 0, 0); G(15000, 0, 0);
            for (int i = 0; i < 30; i++) { float s = 1400 + i * 330; Gareki(s, i < 10 ? 2 : 3, 13, 42, i % 3 == 0 ? KUZU : IWA, i % 3 == 0 ? 1.0f : 3, i % 3 == 0 ? 1.7f : 7, 130); }
            Hi(5840, 0, 9); tsugi.Add(6400); Iu(60, "e1"); Iu(1300, "e2"); Iu(3300, "e3"); Iu(5400, "e4"); Iu(7600, "e5"); Iu(9700, "e6"); Iu(11600, "e7");
        }

        // ---------- 6 夜明けの志布志湾（ほどける） ----------
        public const float SX = 95 * 0.28f, SZ = 111 * 0.28f;
        public static Vector3 Chizu(float lon, float lat, float y) { return new Vector3((lon - 1110) * SX, y, (lat - 452) * SZ); }
        void Wan()
        {
            kabe = Kabe.Sora; haya = 285; rx = 60; ry = 36; shizuka = true; Vector3 a = Chizu(575, 618, 1150), b = Chizu(1085, 436, 1150); m = new Michi(a, Quaternion.LookRotation(b - a)); m.Nobasu(1200).Nobasu(1100, 0, -0.000095f).Nobasu(2600).Nobasu(1100, 0, 0.000095f).Nobasu(2600).Nobasu(900, 0, -0.00015f).Nobasu(2000).Nobasu(900, 0, 0.00015f).Nobasu(5000); m.Suihei(); owari = 14000;
            hi = Quaternion.Euler(-5.5f, 108, 0) * Vector3.forward; hiC = new Color(1.0f, 0.60f, 0.32f) * 3.3f; soraU = new Color(0.15f, 0.20f, 0.42f); soraD = new Color(0.30f, 0.20f, 0.20f); kasumi = new Vector4(0.62f, 0.34f, 0.30f, 0.000085f); kasumi0 = 900; kasumiY = 0; sora = new Vector4(0, 0, 1, 1);
            G(0, 0, 0); for (int i = 1; i < 20; i++) G(i * 800, Mathf.Sin(i * 1.1f) * 16, Mathf.Cos(i * 0.8f) * 8); Iu(700, "f1"); Iu(3000, "f2"); Iu(5600, "f3"); Iu(8700, "f4"); Iu(11600, "f5"); RikuKata();
        }
        /// <summary>山の、とがりをならす</summary>
        static int[] Narasu(int[] a, int n, int st, int r) { var o = new int[a.Length]; int s2 = st == 1 ? n : 1; for (int q = 0; q < n; q++) { int b0 = q * s2; for (int i = 0; i < n; i++) { int t = 0; for (int d = -r; d <= r; d++) t += a[b0 + Mathf.Clamp(i + d, 0, n - 1) * st]; o[q * n + i] = a[b0 + i * st] < 600 && t / (2 * r + 1) > 600 ? a[b0 + i * st] : t / (2 * r + 1); } } if (st != 1) { var z = new int[a.Length]; for (int q = 0; q < n; q++) for (int i = 0; i < n; i++) z[i * n + q] = o[q * n + i]; return z; } return o; }
        void RikuKata()
        {
            var pk = new Pack(Host.Pack("land.pack")); var box = pk.head["box"].Floats; var h = pk.I("h"); var tw = pk.B("t"); const int N = 1024, ST = 2, B = 64; for (int k = 0; k < 2; k++) { h = Narasu(h, N, 1, 2); h = Narasu(h, N, N, 2); } for (int by = 0; by < N; by += B * ST) for (int bx = 0; bx < N; bx += B * ST)
                {
                    int nn = B + 1; float top = 0; for (int j = 0; j < nn; j++) for (int i = 0; i < nn; i++) top = Mathf.Max(top, h[Mathf.Min(N - 1, by + j * ST) * N + Mathf.Min(N - 1, bx + i * ST)] / 30f - 20); if (top < 1) continue; if (rh == null) { rh = h; rb = box; } float H(int x, int y) { x = Mathf.Clamp(x, 0, N - 1); y = Mathf.Clamp(y, 0, N - 1); return (h[y * N + x] / 30f - 20) * 0.28f * 1.75f; }
                    var v = new Unity.Collections.NativeArray<Ten>(nn * nn, Unity.Collections.Allocator.Temp); float px = (box[1] - box[0]) / N, pz = (box[3] - box[2]) / N; for (int j = 0; j < nn; j++) for (int i = 0; i < nn; i++)
                        {
                            int x = bx + i * ST, y = by + j * ST; var p = Chizu(box[0] + x * px, box[2] + y * pz, H(x, y)); var n = new Vector3((H(x - ST, y) - H(x + ST, y)) / (2 * ST * px * SX), 1, (H(x, y - ST) - H(x, y + ST)) / (2 * ST * pz * SZ)).normalized; float t = Mathf.Clamp01((p.y - 430) / 300) * 0.6f, z = Mathf.Clamp01((1 - n.y) * 2.6f - 0.35f) * 0.8f; var c = Color.Lerp(Color.Lerp(new Color(0.34f, 0.44f, 0.24f), new Color(0.20f, 0.36f, 0.21f), Mathf.Clamp01(p.y / 160)), new Color(0.38f, 0.37f, 0.27f), Mathf.Max(t, z)); if (p.y < 6) c = new Color(0.60f, 0.54f, 0.43f); var c3 = (Color32)c; c3.a = 6; int q = Mathf.Min(N - 1, y) * N + Mathf.Min(N - 1, x); if (tw[q] > 120 && p.y > 0 && machi.Count < 260 && (x / ST + y / ST) % 2 == 0) machi.Add(p + Vector3.up * 3); v[j * nn + i] = new Ten(p, n, 1, c3);
                        }
                    var ix = new int[B * B * 6]; int e = 0; for (int j = 0; j < B; j++) for (int i = 0; i < B; i++) { int k = j * nn + i; ix[e++] = k; ix[e++] = k + nn; ix[e++] = k + nn + 1; ix[e++] = k; ix[e++] = k + nn + 1; ix[e++] = k + 1; }
                    var me = Kata.Make("tani", v, ix); var go = new GameObject("riku") { hideFlags = HideFlags.DontSave }; go.transform.SetParent(oya, false); go.AddComponent<MeshFilter>().sharedMesh = me; var rd = go.AddComponent<MeshRenderer>(); rd.sharedMaterial = mat; rd.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                }
            var um = new Mesh { name = "tani", hideFlags = HideFlags.HideAndDontSave }; um.vertices = new[] { new Vector3(-60000, 0, -60000), new Vector3(-60000, 0, 60000), new Vector3(60000, 0, 60000), new Vector3(60000, 0, -60000) }; um.triangles = new[] { 0, 1, 2, 0, 2, 3 }; um.RecalculateBounds(); var g2 = new GameObject("umi") { hideFlags = HideFlags.DontSave }; g2.transform.SetParent(oya, false); g2.AddComponent<MeshFilter>().sharedMesh = um; var r2 = g2.AddComponent<MeshRenderer>(); r2.sharedMaterial = umi; r2.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
        }
        int[] rh; float[] rb; /// <summary>地面の高さ（湾の場面）</summary>
        public float Riku(Vector3 p) { if (rh == null) return 0; int x = (int)((p.x / SX + 1110 - rb[0]) / (rb[1] - rb[0]) * 1024), y = (int)((p.z / SZ + 452 - rb[2]) / (rb[3] - rb[2]) * 1024); return x < 0 || y < 0 || x > 1023 || y > 1023 ? 0 : (rh[y * 1024 + x] / 30f - 20) * 0.28f * 1.75f; }
        public static Material umi; public readonly List<Vector3> machi = new List<Vector3>();
    }
}
