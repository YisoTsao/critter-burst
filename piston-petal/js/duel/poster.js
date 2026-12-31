// 選單後面的大畫面：左右兩邊各一位角色，站在自己的大招場景裡。開始畫面、選角、結算都用它，封面也是。
(function (root) {
const G = root.G, PI = Math.PI, W = 1280, H = 720, clamp = (v, a, b) => v < a ? a : v > b ? b : v, eo = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), FT = G.FT;
class Poster {
  constructor(view) { this.view = view; this.vw = { cam: { x: 0, y: 0, z: 1, gy: 640, sx: 0, sy: 0 }, t: 0 }; this.t = 0; this.k = [null, null]; this.sw = [0, 0]; this.mode = 'title'; }
  // k：兩邊是誰；st：各擺什麼姿勢（idle、intro、win）。one 有值就整個畫面都是那一位（結算）
  set(k, st, one) { const same = k[0] === k[1]; for (const i of [0, 1]) { if (this.k[i] !== k[i] || st[i] !== (this.st || [])[i] || this.same !== same) this.sw[i] = 0; } this.k = k; this.st = st; this.same = same; this.one = one == null ? null : one; if (same && !(G.hdPages && G.hdPages(k[0]).length)) FT[k[0]].needAlt(); this.s = new G.Duel(k[0], k[1], { training: true }); this.s.f.forEach((f, i) => { f.st = st[i]; f.t = st[i] === 'intro' ? 40 : 0; f.x = i ? 400 : -400; }); this.p = null; }
  tick() { this.t++; this.sw[0]++; this.sw[1]++; const P = []; this.p0 = this.p; this.s.f.forEach((f, i) => { f.t = this.st[i] === 'intro' ? 40 : f.t + 1; P.push(G.getPose(f, this.s, this.t + i * 47)); }); this.p = P; }
  back(x, i, a) { const F = FT[this.k[i]], v = this.vw; v.t = this.t; v.calm = this.view && this.view.calm; F.fx.backdrop(v, x, { a: 1, t: 96, T: this.t + (a || 0) + 300, f: this.s.f[i] }, W, H); if (this.same && i && this.one == null) { x.globalCompositeOperation = 'color'; x.fillStyle = 'rgba(70,120,170,.5)'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; } }
  // q：畫布倍率；a：兩格之間的位置
  draw(x, q, a, o) {
    if (!this.p) this.tick(); o = o || {}; const set = () => x.setTransform(q, 0, 0, q, 0, 0), B = G.body(); set(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.imageSmoothingQuality = 'low';
    const one = this.one, cut = o.cut || [[700, 0], [580, 720]];
    if (one != null) this.back(x, one, 0); else { x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(cut[0][0], 0); x.lineTo(cut[1][0], H); x.lineTo(0, H); x.clip(); x.translate(-150, 0); this.back(x, 0, 0); x.restore(); x.save(); x.beginPath(); x.moveTo(W, 0); x.lineTo(cut[0][0], 0); x.lineTo(cut[1][0], H); x.lineTo(W, H); x.clip(); x.translate(150, 0); this.back(x, 1, 200); x.restore();
      set(); for (const [w, c] of [[22, '#2a1c14'], [13, '#fff3dc'], [4, '#e0a452']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(cut[0][0] + 6, -40); x.lineTo(cut[1][0] - 6, H + 40); x.stroke(); } }
    // 腳邊暗一點，人才站得住
    { const g = x.createLinearGradient(0, 470, 0, H); g.addColorStop(0, 'rgba(34,18,20,0)'); g.addColorStop(1, 'rgba(34,18,20,.78)'); x.fillStyle = g; x.fillRect(0, 470, W, 250); }
    const S = o.s || (one != null ? 2.5 : 2.45), at = o.at || (one != null ? [[420, 690], [420, 690]] : [[262, 694], [1018, 694]]), N = Math.round(960 * q), T = this.t + (a == null ? 0 : a - 1);
    // 站姿用原寸的大張原畫；對打用的呼吸圖只有三分之一大，放到這裡會糊
    const big = (r, i, f, P, alt) => { if (this.st[i] !== 'win' && G.drawPortrait && G.drawPortrait(r, f.key, T + i * 47, alt)) return; G.drawFighter(r, f, P, {}, { alt }); };
    for (const i of [0, 1]) { if (one != null && i !== one) continue; const f = this.s.f[i], R = FT[f.key].rig, p0 = this.p0 && this.p0[i], p1 = this.p[i], P = a != null && a < .999 && p0 && R.tween ? R.tween(p0, p1, a) : p1, face = one != null ? 1 : i ? -1 : 1, e = eo(this.sw[i] / 16), dx = (1 - e) * (face > 0 ? -260 : 260), [X, Y] = at[i], alt = this.same && i === 1;
      set(); x.globalAlpha = .5 * e; x.fillStyle = '#1c0f14'; x.beginPath(); x.ellipse(X + dx, Y - 4, 190 * S / 2.4, 20, 0, 0, 7); x.fill(); x.globalAlpha = e;
      if (B && B.ok && !o.two) { B.size(N); const k = S * q, r = B.begin(k, face, N / 2, N * .9); G.drawFighter(r, f, P, {}, { alt }); B.end(i, { rc: [1, .93, .8, .4], ro: [-face * 1.7 * k / N, 1.3 * k / N] }); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(B.pic(), i * N, 0, N, N, Math.round((X + dx) * q - N / 2), Math.round(Y * q - N * .9), N, N); }
      else { x.translate(X + dx, Y); x.scale(S * face, -S); big(x, i, f, P, alt); } x.globalAlpha = 1; }
    set();
  }
}
G.Poster = Poster;
// 遊戲名字的字樣。畫在中心 (0, 0)、寬約 w；分兩行：英文第一個字一行、其餘一行，中文對半分。第一行配齒輪，第二行配櫻花。封面和開始畫面共用
G.logo = (x, w, t) => {
  const S = root.gameName(), zh = /[\u3000-\u9fff]/.test(S), N = S.toUpperCase().split(' '), F = G.FONT, L = zh ? [S.slice(0, S.length / 2), S.slice(S.length / 2)] : N.length > 1 ? [N[0], N.slice(1).join(' ')] : N, INK = '#2a1c14'; x.save(); x.letterSpacing = '2.5px'; x.scale(w / 520, w / 520); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.transform(1, -.05, -.1, 1, 0, 0);
  const P = L.map((s, i) => { x.font = `900 100px ${F}`; const z = Math.min(zh ? 160 : 150, 470 / x.measureText(s).width * 100); return { s, z, X: L.length > 1 ? (i ? 12 : -10) : 0, Y: 0 }; }); if (P[1]) { const h = (P[0].z + P[1].z) * .8; P[0].Y = -h / 2 + P[0].z * .4; P[1].Y = h / 2 - P[1].z * .4; if (zh) { P[0].Y = -P[0].z * .47; P[1].Y = P[1].z * .47; } }
  const put = (kind, X, Y, r, a, c) => { x.save(); x.translate(X, Y); x.rotate(a); for (const [k, s] of [[1.12, '#fff3dc'], [1, INK], [.86, c[0]], [.5, INK], [.42, c[1]]]) { if (k > .6) { G.badge(x, kind, r * k); } else { x.beginPath(); x.arc(0, 0, r * k * (kind === 'petal' ? .5 : 1), 0, 7); } x.fillStyle = s; x.fill(); } x.restore(); }; const e = P[0], f = P[P.length - 1]; put('gear', -236, e.Y - e.z * .34, 54, t * .02, ['#e0a452', '#fff0c4']); put('petal', 236, f.Y + f.z * .26, 56, -.2 + Math.sin(t * .03) * .16, ['#ff9ec0', '#fff0f6']);
  for (const [w0, c] of [[34, '#fff3dc'], [20, INK]]) for (const q of P) { x.font = `900 ${q.z}px ${F}`; x.lineWidth = w0; x.strokeStyle = c; x.strokeText(q.s, q.X, q.Y); }
  P.forEach((q, i) => { x.font = `900 ${q.z}px ${F}`; const g = x.createLinearGradient(0, q.Y - q.z * .4, 0, q.Y + q.z * .4), C = i ? ['#fff4f8', '#ffb3cf', '#e8588f'] : ['#fff6d6', '#ffc062', '#e2701f']; g.addColorStop(0, C[0]); g.addColorStop(.52, C[1]); g.addColorStop(.54, C[2]); g.addColorStop(1, C[1]); x.fillStyle = g; x.fillText(q.s, q.X, q.Y); }); x.restore();
};
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);
