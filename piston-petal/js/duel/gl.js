// 用顯示卡畫角色：整個人是一片一片的網格，一次交給 WebGL，不用一格一格 drawImage。
// 兩個角色並排畫在同一張 GL 畫布上，主畫面再貼過去。沒有 WebGL 的機器回到原本的 2D 畫法（G.gl.ok 是 false）。
(function (root) {
const G = root.G;
const VS = `precision highp float;
attribute vec2 p; attribute vec2 uv; attribute vec4 wa; attribute vec4 wb;
uniform vec2 J[8]; uniform float A[8]; uniform mat3 M; uniform vec4 S; uniform vec4 SO; uniform vec4 B; uniform vec4 BO; uniform vec2 off; uniform vec2 ts;
varying vec2 v;
vec2 bend(vec2 q, float i, vec2 j, float an, float w) { // 繞一個關節轉；第 S.x 節順便拉長
  if (abs(i - S.x) < .5) q += S.yz * clamp(dot(q - SO.xy, S.yz), SO.z, SO.w) * S.w * w; float t = an * w, c = cos(t), s = sin(t); vec2 d = q - j; return j + vec2(c * d.x - s * d.y, s * d.x + c * d.y); }
void main() { vec2 q = p;
  ${[7, 6, 5, 4, 3, 2, 1, 0].map(i => `q = bend(q, ${i}., J[${i}], A[${i}], ${i < 4 ? 'wa' : 'wb'}.${'xyzw'[i % 4]});`).join(' ')}
  q += B.xy * clamp(dot(q - BO.xy, B.xy), 0., BO.z) * B.z + off;
  gl_Position = vec4((M * vec3(q, 1.)).xy, 0., 1.); v = uv / ts;
}`;
// 圖比畫面大三倍左右，四點平均才不會有毛邊；不用縮圖鏈，旁邊的部位才不會滲過來
const FS = `precision mediump float; varying highp vec2 v; uniform sampler2D T; uniform highp vec2 px;
void main() { gl_FragColor = .25 * (texture2D(T, v + px) + texture2D(T, v - px) + texture2D(T, v + vec2(px.x, -px.y)) + texture2D(T, v + vec2(-px.x, px.y))); }`;
const VQ = `attribute vec2 p; varying vec2 v; uniform vec4 R; void main() { v = p; gl_Position = vec4(R.xy + p * R.zw, 0., 1.); }`;
// 貼到畫布上：蓋色、邊緣光、單色剪影、描線
const FQ = `precision highp float; varying vec2 v; uniform sampler2D T; uniform vec4 ov; uniform vec2 ro; uniform vec4 rc; uniform vec4 flat_; uniform float line; uniform vec2 px;
float L(vec2 o) { vec4 c = texture2D(T, v + o * px); return dot(c.rgb, vec3(.35, .5, .15)) + (1. - c.a) * .9; }
void main() { vec4 c = texture2D(T, v);
  if (flat_.a > 0.) { gl_FragColor = vec4(flat_.rgb, 1.) * c.a; return; }
  if (line > 0.) { float g = abs(L(vec2(1., 0.)) - L(vec2(-1., 0.))) + abs(L(vec2(0., 1.)) - L(vec2(0., -1.))); float a = max(clamp((g - .063) * 5.2, 0., .92), c.a * .12); gl_FragColor = vec4(.886, .945, 1., 1.) * a; return; }
  vec3 k = c.rgb * ov.a + ov.rgb * c.a; k += rc.rgb * rc.a * c.a * (1. - texture2D(T, v + ro).a); gl_FragColor = vec4(k, c.a);
}`;
// 手機的畫面最多 720 線，原寸的動作圖用不完，兩個人要多吃一百多 MB。G.texK 小於 1 時先縮小再交給顯示卡；座標照原圖寫，lw、lh 記原本多大
G.texK = 1; G.shrink = im => { const k = G.texK; if (k >= 1 || im.lw || Math.max(im.width, im.height) < 1200) return im; const c = G.mk(Math.round(im.width * k), Math.round(im.height * k)), x = c.getContext('2d'); x.imageSmoothingQuality = 'medium'; x.drawImage(im, 0, 0, c.width, c.height); c.lw = im.width; c.lh = im.height; return c; };
const Z8 = new Float32Array(8), Z16 = new Float32Array(16);
class Body {
  constructor(cv, ctx) {
    this.cv = cv; const o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
    this.gl = ctx || cv && (cv.getContext('webgl', o) || cv.getContext('experimental-webgl', o)); this.ok = !!this.gl; this.N = 0; this.tex = new Map(); this.mesh = new Map(); this.rec = new Rec(this);
    if (cv && cv.addEventListener) { cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; if (G.dropTints) G.dropTints(); }); cv.addEventListener('webglcontextrestored', () => { this.tex.clear(); this.mesh.clear(); this.N = 0; try { this.init(); this.ok = true; } catch (x) { this.ok = false; } }); }
    if (this.ok) try { this.init(); } catch (e) { this.ok = false; this.err = e; }
  }
  init() {
    const g = this.gl, sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(o)); return o; };
    const prog = (v, f, at) => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, v)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); at.forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(g.getProgramInfoLog(p)); const u = {}, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = g.getUniformLocation(p, a.name); } return { p, u }; };
    this.P = prog(VS, FS, ['p', 'uv', 'wa', 'wb']); this.Q = prog(VQ, FQ, ['p']); this.quad = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.quad); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); this.fbo = g.createFramebuffer(); this.ft = g.createTexture(); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.disable(g.DEPTH_TEST); g.disable(g.CULL_FACE);
    this.big = !!g.getExtension('OES_element_index_uint');
  }
  size(N) { // 一個角色一格 N×N，並排兩格
    if (this.N === N) return; const g = this.gl; this.N = N; if (this.cv && this.cv.width != null) { this.cv.width = N * 2; this.cv.height = N; } g.bindTexture(g.TEXTURE_2D, this.ft); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, N, N, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    g.bindFramebuffer(g.FRAMEBUFFER, this.fbo); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.ft, 0); g.bindFramebuffer(g.FRAMEBUFFER, null);
  }
  free(im) { const t = this.tex.get(im); if (t) { this.gl.deleteTexture(t.t); this.tex.delete(im); this.im = null; } } // 不在場上的角色把貼圖還回去，要用時再傳
  image(im) { let t = this.tex.get(im); if (t) return t; const g = this.gl, I = G.shrink(im); t = { t: g.createTexture(), w: im.lw || im.width, h: im.lh || im.height }; g.bindTexture(g.TEXTURE_2D, t.t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); if (G.texData) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, im.width, im.height, 0, g.RGBA, g.UNSIGNED_BYTE, G.texData(im)); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, I); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); if (I !== im) I.width = I.height = 1; if (im.once) { im.lw = t.w; im.lh = t.h; im.width = im.height = 1; } /* 顯示卡有一份就好 */ this.tex.set(im, t); return t; }
  part(P, sc) { // 一塊部位的網格：[x, y, u, v, 八個權重]，格子往外多一像素，接縫才不會透光
    let m = this.mesh.get(P); if (m) return m; const g = this.gl, C = P.c && P.c.length ? P.c : [[0, 0, P.a[2] / sc, P.a[3] / sc]], n = C.length, V = new Float32Array(n * 48), I = new Uint16Array(n * 6), [ax, ay, aw, ah] = P.a, [ox, oy] = P.o; let k = 0;
    C.forEach((c, i) => { const [x0, y0, x1, y1] = c, e = 1 / sc, X0 = Math.max(0, x0 - e), Y0 = Math.max(0, y0 - e), X1 = Math.min(aw / sc, x1 + e), Y1 = Math.min(ah / sc, y1 + e); [[X0, Y0, c[4]], [X1, Y0, c[5]], [X1, Y1, c[6]], [X0, Y1, c[7]]].forEach(([x, y, w]) => { V[k++] = x + ox; V[k++] = y + oy; V[k++] = ax + x * sc; V[k++] = ay + y * sc; for (let j = 0; j < 8; j++) V[k++] = w && w[j] || 0; }); I.set([0, 1, 3, 1, 2, 3].map(v => v + i * 4), i * 6); });
    m = { v: g.createBuffer(), i: g.createBuffer(), n: n * 6 }; g.bindBuffer(g.ARRAY_BUFFER, m.v); g.bufferData(g.ARRAY_BUFFER, V, g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, m.i); g.bufferData(g.ELEMENT_ARRAY_BUFFER, I, g.STATIC_DRAW); this.mesh.set(P, m); return m;
  }
  // 開始畫一個人。draw(rec) 裡照原本的順序呼叫部位；k 縮放、face 面向、cx cy 腳底在格子裡的位置（像素）
  begin(k, face, cx, cy) { const g = this.gl, N = this.N; g.bindFramebuffer(g.FRAMEBUFFER, this.fbo); g.viewport(0, 0, N, N); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(this.P.p); for (let i = 0; i < 4; i++) g.enableVertexAttribArray(i); this.rec.reset(k * face, 0, 0, -k, cx, cy); this.k = k; this.im = null; g.activeTexture(g.TEXTURE0); g.uniform1i(this.P.u.T, 0); return this.rec; }
  // 畫好的那張圖。整張搬成點陣圖只搬一次；直接拿 GL 畫布去貼的話，每貼一次瀏覽器就要複製一次
  pic() { if (!this.cv.transferToImageBitmap || this.slow) return this.cv; if (this.bm) this.bm.close(); this.bm = null; try { return this.bm = this.cv.transferToImageBitmap(); } catch (e) { this.ok = false; return this.cv; } } // 手機把顯示卡收走的那一格：先當作沒有 WebGL，下一格改用 2D 畫，還回來再接上
  // 收進畫布的第 slot 格。o：ov 蓋色、ro 邊緣光方向、rc 邊緣光顏色、flat 剪影、line 描線
  end(slot, o) { const g = this.gl, u = this.Q.u, N = this.N; for (let i = 1; i < 4; i++) g.disableVertexAttribArray(i); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(slot * N, 0, N, N); g.enable(g.SCISSOR_TEST); g.scissor(slot * N, 0, N, N); g.clear(g.COLOR_BUFFER_BIT); g.disable(g.SCISSOR_TEST); g.useProgram(this.Q.p); g.bindTexture(g.TEXTURE_2D, this.ft); this.im = null; g.bindBuffer(g.ARRAY_BUFFER, this.quad); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.uniform1i(u.T, 0); g.uniform4f(u.R, -1, -1, 2, 2); g.uniform4fv(u.ov, o.ov || [0, 0, 0, 1]); g.uniform2fv(u.ro, o.ro || [0, 0]); g.uniform4fv(u.rc, o.rc || [0, 0, 0, 0]); g.uniform4fv(u.flat_, o.flat || [0, 0, 0, 0]); g.uniform1f(u.line, o.line ? 1 : 0); g.uniform2f(u.px, 1 / N, 1 / N); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
}
// 假的 2D 畫布：只記變換，部位畫到這裡就變成一次 GL 呼叫
class Rec {
  constructor(b) { this.b = b; this.isRec = true; this.st = []; this.m = [1, 0, 0, 1, 0, 0]; this.M9 = new Float32Array(9); }
  reset(...m) { this.m = m; this.st.length = 0; } save() { this.st.push(this.m); } restore() { this.m = this.st.pop() || this.m; }
  transform(a, b, c, d, e, f) { const m = this.m; this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; }
  translate(x, y) { this.transform(1, 0, 0, 1, x, y); } scale(x, y) { this.transform(x, 0, 0, y, 0, 0); } rotate(a) { const c = Math.cos(a), s = Math.sin(a); this.transform(c, s, -s, c, 0, 0); }
  // P 部位、sc 每單位幾個貼圖像素、m 部位的矩陣、js 關節、A 角度、o：S [第幾節, 方向x, 方向y, 倍率, 原點x, 原點y, 下限, 上限]、B [方向x, 方向y, 倍率, 原點x, 原點y, 長度]、off
  mesh(I, P, sc, m, js, A, o) {
    const b = this.b, g = b.gl, u = b.P.u, T = b.image(I), M = b.part(P, sc), N = b.N, w = this.m, q = m || [1, 0, 0, 1, 0, 0], k = 2 / N, r = this.M9; if (b.im !== T) { g.bindTexture(g.TEXTURE_2D, T.t); g.uniform2f(u.ts, T.w, T.h); b.im = T; }
    const a0 = w[0] * q[0] + w[2] * q[1], a1 = w[1] * q[0] + w[3] * q[1], a2 = w[0] * q[2] + w[2] * q[3], a3 = w[1] * q[2] + w[3] * q[3], a4 = w[0] * q[4] + w[2] * q[5] + w[4], a5 = w[1] * q[4] + w[3] * q[5] + w[5]; r[0] = a0 * k; r[1] = -a1 * k; r[3] = a2 * k; r[4] = -a3 * k; r[6] = a4 * k - 1; r[7] = 1 - a5 * k; r[8] = 1; g.uniformMatrix3fv(u.M, false, r);
    const e = Math.min(1.6, Math.max(.25, .3 * sc / Math.sqrt(Math.abs(a0 * a3 - a1 * a2)))); g.uniform2f(u.px, e / T.w, e / T.h); Z8.fill(0); Z16.fill(0); if (js) for (let i = 0; i < js.length && i < 8; i++) { Z8[i] = A[i] || 0; Z16[i * 2] = js[i][0]; Z16[i * 2 + 1] = js[i][1]; } g.uniform1fv(u.A, Z8); g.uniform2fv(u.J, Z16);
    const S = o && o.S, B = o && o.B, f = o && o.off; g.uniform4f(u.S, S ? S[0] : -9, S ? S[1] : 0, S ? S[2] : 0, S ? S[3] : 0); if (S) g.uniform4f(u.SO, S[4], S[5], S[6], S[7]); g.uniform4f(u.B, B ? B[0] : 0, B ? B[1] : 0, B ? B[2] : 0, 0); g.uniform4f(u.BO, B ? B[3] : 0, B ? B[4] : 0, B ? B[5] : 0, 0); g.uniform2f(u.off, f ? f[0] : 0, f ? f[1] : 0);
    g.bindBuffer(g.ARRAY_BUFFER, M.v); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, M.i); for (const [i, n, s] of ATT) g.vertexAttribPointer(i, n, g.FLOAT, false, 48, s); g.drawElements(g.TRIANGLES, M.n, g.UNSIGNED_SHORT, 0);
  }
}
const ATT = [[0, 2, 0], [1, 2, 8], [2, 4, 16], [3, 4, 32]];
G.Body = Body;
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);
