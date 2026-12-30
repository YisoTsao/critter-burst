// 兩種語言。程式裡直接寫中文，G.tr('中文') 在英文時換成下面這張表的字；test/text.js 會檢查有沒有漏翻的。
(function (root) {
const G = root.G = root.G || {};
const EN = {
  // 角色和招式
  '機師': 'MECHANIC', '小羽': 'KOHANE',
  '蒸氣直拳': 'Steam Straight', '齒輪升踢': 'Gear Riser', '火花掃腿': 'Spark Sweep', '活塞飛踢': 'Piston Dive', '全壓解放': 'FULL PRESSURE',
  '羽落連踢': 'Feather Flurry', '昇羽': 'Rising Plume', '旋羽': 'Plume Whirl', '花吹雪': 'Petal Storm', '落羽': 'Feather Drop', '千羽繚亂': 'THOUSAND FEATHERS',
  '過肩摔': 'Shoulder Throw', '羽旋摔': 'Plume Throw',
  '重的會再頂第二下，把人撞到牆上': 'Heavy: a second blast slams them into the wall', '重的踢三下，跳得更高': 'Heavy: three kicks and more height', '重的滑完再往上踢一道火': 'Slides low. Heavy: ends in a rising fire kick', '重的先蓄力再衝，會撞牆': 'In the air. Heavy: charges, then smashes into the wall',
  '重的踢六下，最後一腳把人撞到牆上': 'Heavy: six kicks, the last one hits the wall', '重的踢四下，跳得更高': 'Heavy: four kicks and more height', '重的轉四圈': 'Heavy: four full spins', '唯一的遠距離招，重的打兩下、飛得快': 'Hits from far away. Heavy: faster, hits twice', '從空中斜斜踩下來，要站著擋': 'In the air. Must be blocked standing',
  '氣滿了才能放，一次打掉三成多血': 'Needs a full gauge. Takes about a third of a health bar', '近身重拳型：一拳推開，再撞牆追打': 'Heavy hitter: blast them back, then chase them off the wall', '腿長連踢型：踢得遠、跳得高，還有遠距離招': 'Long legs, fast kicks, and a move that hits from range',
  // 畫面上的字
  '反擊！': 'COUNTER!', '硬扛': 'ARMOR', '拆摔': 'THROW BREAK', '時間到': 'TIME UP', '開打！': 'FIGHT!', '氣還沒滿': 'GAUGE NOT FULL', '・重': '', '大招': 'SUPER', '完美！': 'PERFECT!', '同歸於盡': 'DOUBLE K.O.', '最後一回合': 'FINAL ROUND',
  '傷害': 'DAMAGE', '連擊': 'HITS', '蒸氣　MAX': 'STEAM  MAX', '比例　1：1': 'SCALE  1:1', '有效行程': 'STROKE',
  '你': 'YOU', '電腦': 'CPU', '玩家一': 'P1', '玩家二': 'P2', '輕鬆': 'Easy', '普通': 'Normal', '困難': 'Hard', '魔王': 'Boss',
  // 選單
  '開打': 'FIGHT', '馬上打一場': 'Jump right in', '選角色': 'CHOOSE FIGHTERS', '自己挑兩邊的角色和難度': 'Pick both sides and the level', '五連戰': 'FIVE-FIGHT RUN', '越後面的對手越強': 'Every opponent is tougher', '雙人對打': 'TWO PLAYERS', '同一個鍵盤或兩支手把': 'One keyboard or two gamepads',
  '招式表': 'Move list', '設定': 'Settings', '返回': 'Back', '關閉': 'Close', '隨機': 'Random', '難度': 'Level', '對手': 'OPPONENT', '選好了，開打': 'FIGHT!',
  '暫停': 'PAUSED', '繼續': 'Resume', '這場重來': 'Restart match', '換角色': 'Change fighters', '回首頁': 'Main menu',
  '你贏了': 'YOU WIN', '你輸了': 'YOU LOSE', '平手': 'DRAW', '贏了': 'WINS', '再打一場': 'Rematch', '再挑戰一次': 'Try again', '下一場': 'Next fight', '五場全勝': 'RUN COMPLETE', '最長連擊': 'Best combo', '最大連擊傷害': 'Best combo damage', '用掉的時間': 'Match time', '第': 'Fight', '下': ' hits', '秒': 's',
  '音效': 'Sound', '音樂': 'Music', '少閃光': 'Fewer flashes', '畫面不閃白、不搖晃': 'No white flashes, less shaking', '語言': 'Language', '開': 'On', '關': 'Off', '好了': 'Done',
  '請把手機轉橫': 'Turn your phone sideways', '這款遊戲只能橫著玩。': 'This game is played in landscape.', '方向鎖住了轉不過來？直接橫著玩': 'Screen rotation locked? Play sideways anyway', '載入中': 'Loading', '圖檔沒有載完，請重新整理': 'Some art failed to load. Please refresh the page', '重新整理': 'Refresh',
  // 按鍵和操作
  '輕手': 'Light punch', '輕腳': 'Light kick', '重手': 'Heavy punch', '重腳': 'Heavy kick', '摔': 'Throw', '手': 'Punch', '腳': 'Kick', '輕拳': 'L. Punch', '重拳': 'H. Punch', '輕踢': 'L. Kick', '重踢': 'H. Kick', '空中': 'In air', '或': 'or',
  '移動、跳、蹲': 'Move, jump, crouch', '往後拉': 'Hold back', '擋': 'Block', '必殺技': 'Special move', '重的必殺技': 'Heavy special', '基本動作': 'Basics', '跳過': 'Skip',
  '同一個方向連推兩下': 'Tap twice', '衝刺、後跳': 'Dash / backstep', '貼近時按，擋不住': 'Up close. Cannot be blocked', '往後拉就會擋。掃腿要蹲著擋，跳攻擊要站著擋': 'Hold away from the opponent. Crouch-block sweeps, stand-block jump attacks', '輕的最多連三下，接一下重的，再接必殺，最後接大招': 'Up to three lights, then a heavy, then a special, then the super', '連段': 'Combo', '輕攻擊': 'Light attacks', '重攻擊': 'Heavy attacks', '出得快，可以連按': 'Fast. Can be chained', '比較慢，比較痛。蹲著的重手能把人打上天，蹲著的重腳會絆倒人': 'Slower, hits harder. Crouching heavy punch launches, crouching heavy kick trips',
  '方向是面向右邊時的轉法，面向左邊就左右相反。': 'Directions assume you face right. Mirror them when facing left.', '鍵盤可以只按一個鍵出招：配合 ←、↓、→ 換招式。': 'On keyboard one key is enough: hold ←, ↓ or → to pick the move.', '玩家一的鍵': 'P1 keys', '玩家二的鍵': 'P2 keys', '手把': 'Gamepad', 'X、Y 是手，A、B 是腳，RB 必殺，RT 大招，LB 摔': 'X, Y punch. A, B kick. RB special, RT super, LB throw',
  '出手': 'attack', '走到對手面前，按任何一個攻擊鍵': 'Walk up and press any attack button', '出一招必殺技': 'Do a special move', '氣滿了！放大招': 'Gauge full! Unleash your super', '對手出手時往後拉，就擋得住': 'Hold away from attacks to block', '轉完馬上按': 'then',
  // 教學和練習
  '教學': 'Tutorial', '練習': 'PRACTICE', '練': 'TR', '木人不還手，連段和格數都看得到': 'Free training with frame data', '木人': 'DUMMY', '準備角色': 'Getting fighters ready', '圖沒載完，這場用簡化畫風': 'Art still loading: simple style for this fight',
  '走到對手面前': 'Walk up to the opponent', '打中對手': 'Land both', '用必殺技打中': 'Land a special', '對手會跳過來踢：按住': 'A jump kick is coming. Hold', '站著擋': 'to block standing', '對手會掃腿：按住': 'A sweep is coming. Hold', '蹲著擋': 'to block low', '做到了！': 'NICE!', '再試一次': 'Try again', '重來': 'Retry', '跳過教學': 'Skip tutorial', '教學完成': 'TUTORIAL DONE', '自由練習': 'Practice', '再學一次': 'Again', '教學重來': 'Restart tutorial',
  '練習設定': 'Practice settings', '重設位置': 'Reset', '距離': 'Distance', '血一直補滿': 'Refill health', '氣一直是滿的': 'Always full gauge', '顯示判定框': 'Show hit boxes', '綠：會被打到　紅叉：攻擊　藍虛線：推擠　黃點：手腳': 'Green: can be hit. Red X: attack. Blue dashes: body. Yellow: hands and feet', '顯示格數和輸入': 'Show frames and inputs', '速度': 'Speed', 'M 停住或繼續　N 前進一格': 'M: freeze or resume. N: next frame', '正常': 'Normal', '一半': 'Half', '四分之一': 'Quarter',
  '站著': 'Stand', '一直跳': 'Jump', '站擋': 'Block high', '蹲擋': 'Block low', '近': 'Close', '中': 'Mid', '遠': 'Far', '對手在牆角': 'Foe cornered', '自己在牆角': 'Me cornered', '招式': 'Move', '出手 / 有效 / 收招': 'Startup / active / recovery', '被擋之後': 'On block', '打中之後': 'On hit', '格': 'f', '傷害比例': 'Damage scaling', '中間有空隙': 'Gap', '真連段': 'True combo', '蹲': 'Crouch',
  '畫面震動': 'Screen shake', '簡易觸控': 'Easy touch', '多出必殺和大招的按鈕，用轉的也可以': 'Adds special and super buttons. Motions still work', '必殺按鈕': 'Special button', '輕': 'Light', '重': 'Heavy', '兩顆': 'Both', '一個鍵就能出招：配合前、下、後換招式。': 'One button. Hold forward, down or back to pick the move.', '比較慢、比較痛，被擋的空檔也比較大': 'Slower, hits harder, riskier when blocked'
};
let lang = 'en';
G.setLang = l => { lang = G.lang = l === 'zh' ? 'zh' : 'en'; G.langN = (G.langN || 0) + 1; if (root.document) root.document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en'; return lang; };
G.tr = s => lang === 'zh' ? (s[s.length - 1] === '！' ? s.slice(0, -1) + '!' : s[0] === '・' ? '·' + s.slice(1) : s) : EN[s] !== undefined ? EN[s] : s; G.EN = EN; G.lang = lang; G.langN = 0;
G.roundText = (n, last) => last ? G.tr('最後一回合') : lang === 'zh' ? '第 ' + '一二三四五六七'[n - 1] + ' 回合' : 'ROUND ' + n;
// 招名大字怎麼排：中文一個字一格；英文照字寬排，長的分成兩行。傳回 [{ c 字, x, y, s 字級 }]，(x, y) 是字的中心
const CJK = /[\u3000-\u9fff]/;
G.layName = (x, name, pitch, size, fam) => {
  if (CJK.test(name)) return [...name].map((c, i) => ({ c, x: i * pitch + pitch / 2, y: i % 2 ? 1 : -1, s: size })); const W = pitch * 4, L = name.split(' '), fit = L.map(w => { x.font = `900 100px ${fam}`; return Math.min(size * (L.length > 1 ? .72 : .9), W / x.measureText(w).width * 100); }), s = Math.min(...fit), O = [];
  L.forEach((w, k) => { x.font = `900 ${s}px ${fam}`; let p = 0; for (let i = 0; i < w.length; i++) { const a = x.measureText(w.slice(0, i)).width, b = x.measureText(w.slice(0, i + 1)).width; O.push({ c: w[i], x: (a + b) / 2 + k * s * .5, y: 0, dy: (k - (L.length - 1) / 2) * s * 1.02, s }); p = b; } }); return O;
};
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);
