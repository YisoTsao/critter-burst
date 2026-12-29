// 虛擬搖桿的判讀：把拇指位置變成八個方向。不碰畫面，瀏覽器和 Node 測試共用。
(function (root) {
const G = root.G = root.G || {}, { L, R, U, D } = G.BTN;
// 八個方向的扇形（度，右 0、下 90、順時針）。四個正方向寬一點，拇指畫圈才轉得到底；右上左上窄一點，免得轉過頭就跳起來。
const SEC = [[-38, 29, R], [29, 57, R | D], [57, 123, D], [123, 151, L | D], [151, 218, L], [218, 244, L | U], [244, 296, U], [296, 322, R | U]];
const ring = [R, R | D, D, L | D, L, L | U, U, R | U], HYS = 4;
class Stick {
  constructor() { this.dead = .25; this.reset(); }
  reset() { this.cur = 0; this.q = []; this.x = this.y = 0; this.on = false; }
  // x、y 以搖桿半徑為 1，y 往下為正
  move(x, y) {
    this.on = true; this.x = x; this.y = y; const l = Math.hypot(x, y); let m = 0;
    if (l > (this.cur ? this.dead * .8 : this.dead)) {
      let a = Math.atan2(y, x) * 180 / Math.PI; if (a < -38) a += 360;
      const hit = SEC.find(s => a >= s[0] && a < s[1]) || SEC[0]; m = hit[2];
      const old = SEC.find(s => s[2] === this.cur); if (old && old !== hit) { let c = (old[0] + old[1]) / 2, d = Math.abs(((a - c) % 360 + 540) % 360 - 180); if (d < (old[1] - old[0]) / 2 + HYS) m = this.cur; } // 邊界上抖動不換方向
    }
    this.put(m);
  }
  up() { this.on = false; this.x = this.y = 0; this.put(0); }
  put(m) {
    if (m === this.cur) return;
    const i = ring.indexOf(this.cur), j = ring.indexOf(m);
    if (i >= 0 && j >= 0) { let d = (j - i + 8) % 8; if (d > 4) d -= 8; if (Math.abs(d) === 2) this.q.push(ring[(i + d / 2 + 8) % 8]); } // 手指太快跳過斜角就補上
    this.q.push(m); this.cur = m; while (this.q.length > 4) this.q.shift();
  }
  // 每格拿一個方向；快速轉過的方向一格一個，不會漏掉
  next() { if (this.q.length) return this.last = this.q.shift(); return this.last = this.cur; }
}
G.Stick = Stick;
if (typeof module !== 'undefined') module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
