// 音樂：鐘錶的滴答當節拍，蒸氣當小鼓，箏跟口哨輪流唱。D 小調，全部即時合成，沒有音檔。
(function (root) {
const G = root.G, A = G.Audio.prototype, hz = m => 440 * Math.pow(2, (m - 69) / 12);
const CH = [[50, 57, 62, 65], [50, 57, 62, 65], [46, 58, 62, 65], [48, 55, 60, 64], [50, 57, 62, 65], [53, 57, 60, 65], [43, 58, 62, 67], [45, 57, 61, 64]]; // 低音和和弦
const M1 = [[[0, 69, 3], [3, 74, 3], [6, 77, 4], [10, 76, 2], [12, 74, 4]], [[0, 69, 3], [3, 72, 3], [6, 74, 8]], [[0, 70, 3], [3, 74, 3], [6, 77, 4], [10, 79, 2], [12, 77, 4]], [[0, 76, 6], [6, 72, 4], [10, 67, 6]], [[0, 69, 3], [3, 74, 3], [6, 81, 4], [10, 79, 2], [12, 77, 4]], [[0, 72, 3], [3, 77, 3], [6, 81, 6], [12, 79, 4]], [[0, 82, 4], [4, 81, 4], [8, 79, 4], [12, 77, 4]], [[0, 76, 6], [6, 73, 4], [10, 69, 6]]];
const M2 = [[[0, 86, 2], [2, 84, 2], [4, 81, 4], [10, 77, 2], [12, 79, 2], [14, 81, 2]], [[0, 74, 6], [8, 77, 2], [10, 76, 2], [12, 74, 4]], [[0, 82, 3], [3, 81, 3], [6, 77, 4], [12, 74, 4]], [[0, 76, 3], [3, 79, 3], [6, 84, 6], [12, 79, 4]], [[0, 86, 2], [2, 84, 2], [4, 81, 4], [10, 84, 2], [12, 86, 4]], [[0, 84, 6], [6, 81, 4], [12, 77, 4]], [[0, 79, 3], [3, 82, 3], [6, 86, 4], [12, 82, 4]], [[0, 85, 8], [8, 81, 4], [12, 76, 4]]];
A.sched = function () { const c = this.c; if (!c || c.state !== 'running' || !this.mvol || this.hush || root.document && document.hidden) return; if (this.next < c.currentTime) this.next = c.currentTime + .05; const s16 = 60 / (this.mode === 'menu' ? 100 : 138) / 4; while (this.next < c.currentTime + .18) { this.play16(this.step++, this.next - c.currentTime, s16); this.next += s16; } };
A.music = function (mode) { if (this.mode !== mode) { this.step = 0; this.mode = mode; } if (this.tm) return; this.next = 0; this.tm = setInterval(() => this.sched(), 60); };
A.pluckK = function (at, m, g) { const b = this.mus, f = hz(m); this.t({ w: 'triangle', f0: f * 1.012, f1: f, fd: .03, d: .5, g, at, bus: b }); this.t({ w: 'sine', f0: f * 2, d: .22, g: g * .45, at, bus: b }); this.n({ type: 'highpass', f0: 5000, d: .012, g: g * .7, at, bus: b }); };
A.play16 = function (n, at, s) {
  const b = this.mus, i = n % 16, bar = (n / 16 | 0) % 8, sec = (n / 128 | 0) % 4, menu = this.mode === 'menu', C = CH[bar], hot = !menu && sec > 0;
  // 滴、答
  if (i % 2 === 0) this.t({ w: 'square', f0: i % 4 ? 2350 : 3100, d: .016, g: menu ? .05 : .045, at, bus: b }); if (!menu && i % 4 === 3) this.n({ type: 'highpass', f0: 7600, d: .03, g: .05, at, bus: b });
  if (menu) { // 選單：慢慢的，低音加箏的分散和弦
    if (i === 0) { this.t({ w: 'triangle', f0: hz(C[0] - 0), d: s * 13, g: .42, at, bus: b }); } if (i === 8) this.t({ w: 'triangle', f0: hz(C[1] - 12), d: s * 7, g: .24, at, bus: b }); if (i % 2 === 0) this.pluckK(at, C[[1, 2, 3, 2, 1, 3, 2, 3][i / 2]] + (i > 7 ? 12 : 0), .09); if (sec % 2) for (const [p, m, l] of M1[bar]) if (p === i) this.pluckK(at, m + 12, .16); return;
  }
  if (i === 0 || i === 10 || i === 6 && bar % 2) this.t({ f0: 150, f1: 46, fd: .09, d: .24, g: .9, at, bus: b }); // 大鼓
  if (i === 4 || i === 12) { this.n({ type: 'highpass', f0: 4200, f1: 1800, d: .16, g: .3, at, bus: b }); this.t({ w: 'triangle', f0: 240, f1: 130, d: .09, g: .3, at, bus: b }); } if (bar === 7 && i > 11) this.t({ w: 'triangle', f0: 200 + (i - 12) * 60, f1: 110, d: .1, g: .42, at, bus: b });
  if (i % 2 === 0) this.t({ w: 'sawtooth', f0: hz(C[0] - (i % 4 ? 0 : 12)), d: s * 1.8, g: .27, lp: 720, at, bus: b }); // 低音
  if (i === 0 || i === 3 || i === 6) for (const m of C.slice(1)) this.t({ w: 'sawtooth', f0: hz(m), d: i ? .1 : .16, g: .05, lp: 2600, a: .008, at, bus: b }); // 銅管的短和弦
  if (hot && i % 2 === 1) this.pluckK(at, C[1 + (i >> 1) % 3] + 12, .07);
  const mel = sec === 0 ? null : sec === 2 ? M2 : M1; if (mel) for (const [p, m, l] of mel[bar]) if (p === i) { if (sec === 2) { this.t({ w: 'square', f0: hz(m) * .985, f1: hz(m), fd: .04, d: s * l * .95 + .06, g: .07, lp: 3400, a: .012, at, bus: b }); this.t({ w: 'triangle', f0: hz(m), d: s * l + .1, g: .13, a: .015, at, bus: b }); } else { this.pluckK(at, m, .24); this.t({ w: 'triangle', f0: hz(m), d: s * l * .9 + .05, g: .09, a: .02, at, bus: b }); } }
};
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);
