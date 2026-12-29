// 在本機跑 Cloudflare 版的房間伺服器，開發和測試用。要先 npm i miniflare@4（或用 MF 指到裝好的地方）。
// node worker/dev.js [埠號]；環境變數 AWAY_MS、QUIET_MS、IDLE_MS 可以把等待時間縮短
const path = require('path'), { Miniflare } = require(process.env.MF || 'miniflare');
exports.start = async (port, vars = {}) => { const mf = new Miniflare({ port, host: '127.0.0.1', modules: true, scriptPath: path.join(__dirname, 'index.js'), compatibilityDate: '2026-08-06', durableObjects: { ROOM: { className: 'Room', useSQLite: true } }, ratelimits: { CONNS: { namespace_id: '1', simple: { limit: vars.conns || 60, period: 60 } }, MAKES: { namespace_id: '2', simple: { limit: vars.makes || 12, period: 60 } } }, bindings: { DEV: '1', ...vars.env } }); await mf.ready; return mf; };
if (require.main === module) { const env = {}; for (const k of ['AWAY_MS', 'QUIET_MS', 'IDLE_MS']) if (process.env[k]) env[k] = process.env[k]; const p = +process.argv[2] || 8787; exports.start(p, { conns: 1000, makes: 1000, env }).then(() => console.log('房間伺服器開在', p)); }
