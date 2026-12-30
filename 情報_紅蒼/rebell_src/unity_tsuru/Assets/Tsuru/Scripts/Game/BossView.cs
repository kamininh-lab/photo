using UnityEngine;

namespace Tsuru
{
    /// <summary>留守居の体。場所の形の中に入っている部品（b_body など）を、決まりの側の数字で動かす</summary>
    public sealed class BossView
    {
        Transform body, head; readonly Transform[] hand = new Transform[2], arm = new Transform[2]; readonly Transform[] plate = new Transform[12]; readonly Vector3[] home = new Vector3[12]; Vector3 b0, h0; StageView st; readonly float[] rx = new float[2]; float t, nod; bool on;
        public void Bind(StageView s) { st = s; body = s.Find("b_body"); head = s.Find("b_head"); hand[0] = s.Find("b_handL"); hand[1] = s.Find("b_handR"); arm[0] = s.Find("b_armL"); arm[1] = s.Find("b_armR"); for (int i = 0; i < 12; i++) { plate[i] = s.Find("b_plate" + i); if (plate[i] != null) home[i] = plate[i].localPosition; } on = body != null; if (on) { b0 = body.localPosition; h0 = head.localPosition; var mp = new MaterialPropertyBlock(); mp.SetFloat("_Near", 5.0f); foreach (var q in new[] { hand[0], hand[1], arm[0], arm[1], body, head }) if (q != null && q.TryGetComponent<MeshRenderer>(out var r)) r.SetPropertyBlock(mp); } }
        public void Tick(World w, float dt)
        {
            if (!on) return; var r = w.rusui; t += dt; bool show = r.on; body.gameObject.SetActive(show); head.gameObject.SetActive(show); for (int i = 0; i < 2; i++) { hand[i].gameObject.SetActive(show); if (arm[i] != null) arm[i].gameObject.SetActive(show); } if (!show) { foreach (var p in plate) if (p != null) p.gameObject.SetActive(false); return; }
            float k = r.lean, br = Mathf.Sin(t * 1.1f) * 0.05f; body.localPosition = b0 + new Vector3(0, -1.1f * k + br, -2.4f * k); body.localRotation = Quaternion.Euler(-34 * k - 2, 0, Mathf.Sin(t * 0.6f) * 1.2f); var hp = body.localRotation * (h0 - b0); nod = Mathf.Lerp(nod, k > 0.5f ? 24 : 0, 1 - Mathf.Exp(-5 * dt)); var look = Hero.U(w.hero.p) - (body.localPosition + hp); float yw = Mathf.Clamp(Mathf.Atan2(-look.x, -look.z) * Mathf.Rad2Deg, -24, 24); head.localPosition = body.localPosition + hp; head.localRotation = body.localRotation * Quaternion.Euler(-nod * 0.4f, yw * (1 - k), Mathf.Sin(t * 0.8f) * 2 + (r.flash > 0 ? Random.Range(-3f, 3f) * r.flash : 0));
            for (int i = 0; i < 2; i++) { var h = r.hand[i]; var p = Hero.U(h.p); hand[i].localPosition = p; float side = i == 0 ? -1 : 1; float grip = h.st == 6 || h.st == 5 ? 1 : 0; float tilt = h.st == 1 ? -22 : h.st == 3 || h.st == 2 || h.st == 7 ? 0 : -10 - 6 * Mathf.Sin(t + i); rx[i] = Mathf.Lerp(rx[i], tilt, 1 - Mathf.Exp((h.st == 2 ? -60 : -12) * dt)); hand[i].localRotation = Quaternion.Euler(rx[i], 0, grip * side * -82); float sh = h.flash > 0 ? 1 + 0.06f * h.flash : 1; hand[i].localScale = Vector3.one * sh; if (arm[i] != null) { var s = body.localPosition + body.localRotation * new Vector3(side * 3.1f, 4.2f, -0.3f); var d = p + new Vector3(0, 0.5f, 1.2f) - s; arm[i].localPosition = s; arm[i].localRotation = Quaternion.LookRotation(d.sqrMagnitude > 0.01f ? d : Vector3.back); arm[i].localScale = new Vector3(1, 1, d.magnitude / 6f); } }
            for (int i = 0; i < 12; i++) if (plate[i] != null) { bool a = i < r.plates; if (plate[i].gameObject.activeSelf != a) plate[i].gameObject.SetActive(a); if (!a) continue; float s = Mathf.Sin(t * 1.7f + i * 1.3f) * (5 + 9 * k); plate[i].localPosition = body.localPosition + body.localRotation * (home[i] - b0); plate[i].localRotation = body.localRotation * Quaternion.Euler(s, 0, s * 0.6f); }
        }
    }
}
