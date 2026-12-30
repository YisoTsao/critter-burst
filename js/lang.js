// 語言。程式裡都寫中文，要顯示時用 G.T('中文') 換；英文對照在 EN。{0}{1} 是要填進去的字。
// 遊戲名字只在 G.TITLE 這裡設定：首頁、分頁標題、分享文字、封面程式都讀它。
(function (root) {
const G = root.G = root.G || {};
G.TITLE = { en: 'Soulfang', zh: '獸魄十絕' };
const EN = {
  // ---- 元素、難度 ----
  '火': 'Fire', '光': 'Light', '氣': 'Chi', '閃': 'Flash', '電': 'Volt', '冰': 'Ice', '花': 'Bloom', '岩': 'Stone', '星': 'Star', '毒': 'Venom',
  '輕鬆': 'Easy', '普通': 'Normal', '困難': 'Hard', '魔王': 'Boss',
  // ---- 角色 ----
  '燼牙': 'Ashfang', '橘貓': 'Orange cat', '全能進攻': 'All-rounder', '貼身連打，再用業火收尾。': 'Get in close, land a quick combo, then finish with fire.',
  '焚牙彈': 'Cinder Fang', '昇炎裂天': 'Skyburn Fist', '業火輪迴': 'Karmic Wheel', '鳳翼連裂': 'Phoenix Rend', '流星燼': 'Dying Star', '獄炎焚天': 'Hellkoi Inferno',
  '望舒': 'Moonveil', '月兔': 'Moon rabbit', '遠距壓制': 'Long range', '拉開距離放斷罪光，月鏡會把光分成三道。': 'Stay far away and fire beams. The Moon Mirror splits a beam into three.',
  '斷罪光': 'Verdict Ray', '月華展': 'Moonlit Fan', '照骨月鏡': 'Moon Mirror', '朔月輪': 'Crescent Disc', '墜月光': 'Falling Moonbeam', '滿月裁決': 'Full Moon Verdict',
  '玄穹': 'Monolith', '黑熊': 'Black bear', '近身重擊': 'Heavy hitter', '重擊能硬扛一下，貼近就用吞天摔。': 'Heavy attacks shrug off one hit. Up close, grab with Skyswallow.',
  '崩雲砲': 'Cloudbreaker', '吞天摔': 'Skyswallow', '裂山震': 'Mountain Split', '鐵山靠': 'Iron Shoulder', '鎮嶽': 'Mountain Seal', '山河俱滅': 'World-Ender Palm',
  '無明': 'Avidya', '黑狐': 'Black fox', '瞬移突襲': 'Teleport rushdown', '無光一閃會穿過對手，影葬直接出現在背後。': 'Lightless Cut dashes right through rivals. Shadow Burial puts you behind them.',
  '無光一閃': 'Lightless Cut', '逆月三斬': 'Reverse Moon', '影葬': 'Shadow Burial', '雙生影': 'Twin Shades', '斷月落': 'Moonfall Slash', '剎那千閃': 'Thousand-Cut Instant',
  '霆曉': 'Dawnbolt', '公雞': 'Rooster', '麻痺壓制': 'Shock pressure', '電招打中三次會引爆放電，空中可以再衝一次。': 'Three electric hits set off a big discharge. Can dash once more in the air.',
  '縛雷鎖': 'Chain Bolt', '昇雷牙': 'Rising Fulgur', '天罰': "Heaven's Wrath", '轟雷輪': 'Thunder Wheel', '墜雷': 'Thunder Dive', '破曉萬雷': 'Thunderous Dawn',
  '霜寂': 'Rime', '企鵝': 'Penguin', '滑行控場': 'Slippery zoner', '貼地滑行，能從飛行招底下鑽過去。': 'Slides so low that projectiles fly right over.',
  '寂霜晶': 'Silent Crystal', '凍天柱': 'Frozen Pillar', '冰川突進': 'Glacier Rush', '霜棘陣': 'Frost Thorns', '永凍墜': 'Permafrost Drop', '極夜永凍': 'Polar Night',
  '葬花': 'Requiem', '花鹿': 'Spotted deer', '長腿腳功': 'Kick specialist', '腿特別長。先用荊棘把人綁住，再踢一整串。': 'Very long legs. Tie them up with thorns, then kick away.',
  '葬花吹雪': 'Petal Dirge', '穿雲角': 'Cloudpiercer', '荊棘囚籠': 'Thorn Prison', '百花繚亂': 'Hundred Blossoms', '落英': 'Falling Bloom', '萬華葬送': 'Last Garden',
  '荒嶽': 'Craghorn', '犀牛': 'Rhino', '衝撞重裝': 'Charging tank', '衝過去可以硬扛一下。岩柱會留在場上擋飛行招。': 'The charge shrugs off one hit. Rock pillars stay up and block projectiles.',
  '碎星岩': 'Starcrusher', '破天角': 'Skybreaker Horn', '蠻荒衝撞': 'Savage Charge', '鎮魂碑': 'Grave Monolith', '隕嶽': 'Falling Peak', '山神崩拳': "Mountain God's Fists",
  '窺天': 'Orrery', '貓頭鷹': 'Owl', '飄浮佈陣': 'Floating trapper', '黑洞會把人吸過去再炸開，趁機從遠處補星星。': 'The Black Hole pulls rivals in and blows up. Add stars from afar.',
  '追命星': 'Fateseeker', '逆行天輪': 'Retrograde', '噬光穴': 'Black Hole', '凶星踢': 'Ill Comet', '墜星雨': 'Star Shower', '天機崩落': 'Heavenfall',
  '千相': 'Mirage', '變色龍': 'Chameleon', '放毒拉人': 'Poison puller', '舌頭能把遠處的人拉過來，中毒會慢慢扣血。': 'The tongue pulls in far rivals. Poison slowly eats health.',
  '縛魂舌': 'Soulbind Tongue', '妖蕈旋': 'Spore Spin', '迷魂瘴': 'Toxic Miasma', '蝕骨鞭': 'Bonegnaw Tail', '腐蝕液': 'Acid Spit', '千相妖林': 'Thousand-Face Grove',
  // ---- 稱號、來歷、主場 ----
  '焚夜獨焰': 'The Lone Flame', '燒掉整座城那夜，只有牠從灰裡走出來。': 'The night the city burned, only one thing walked out of the ash.', '焚夜熔爐': 'Midnight Furnace',
  '月亮看見一切罪，牠替月亮開口。': 'The moon sees every sin. Someone has to say it out loud.', '望舒月宮': 'Moon Palace',
  '不動山河': 'The Unmoved', '守山三百年，沒退過一步，也沒贏過寂寞。': 'Three hundred years on guard. Not one step back.', '懸空古寺': 'Hanging Temple',
  '無光之刃': 'The Lightless Blade', '閉上眼才看得見的那一刀，就是牠。': 'You only see this blade once your eyes are closed.', '千鳥居竹林': 'Thousand-Gate Grove',
  '破曉雷帝': 'Thunder Emperor of Dawn', '牠一啼，天就得亮。天不亮，就劈到亮。': 'One cry and the sun must rise. If not, the lightning will.', '雷帝天守': 'Storm Keep',
  '永凍王座': 'Frozen Throne', '國民都凍在牠腳下，牠還是每天巡視。': 'The kingdom froze long ago. The king still makes his rounds.',
  '每打倒一個對手，牠就替對方種一朵花。': 'For every rival that falls, one more flower is planted.', '萬華塚': 'Garden of Graves',
  '崩山蠻神': 'The Mountain Breaker', '角上的每道裂痕，都是一座倒下的山。': 'Every crack in that horn is a mountain that fell.', '遺骨角鬥場': 'Bone Colosseum',
  '觀星的罪人': 'The Stargazing Sinner', '牠偷看了自己的死期，從此不再眨眼。': 'It read the hour of its own death, and never blinked again.', '觀星廢塔': 'Ruined Observatory',
  '沒有人記得牠原本的顏色，連牠自己也忘了。': 'No one remembers its true color. Not even Mirage.', '蝕骨蕈林': 'Fungal Abyss',
  '月下審判者': 'Judge Beneath the Moon',
  '冰封亡君': 'King of the Frozen Dead',
  '萬花弔客': 'Mourner of Ten Thousand Flowers',
  '千面妖主': 'Master of a Thousand Faces',
  '灰燼裡，只需要一個王。': 'There is only room for one king in the ashes.', '月光照過了。你有罪。': 'The moonlight has seen you. Guilty.', '山，不必追人。': 'A mountain never has to chase.', '你看見刀的時候，已經結束了。': 'By the time you saw the blade, it was over.', '天亮了。跪下。': 'It is dawn. Kneel.', '別動。這樣比較不痛。': 'Stay still. It hurts less.', '這朵花，我替你種下了。': 'I planted this one for you.', '下一座山，在哪？': 'Where is the next mountain?', '這個結局，我三百年前就看過了。': 'I saw this ending three hundred years ago.', '你剛剛打的，是哪一個我？': 'Which one of me were you fighting?',
  // ---- 招式說明 ----
  '往前丟一顆火球': 'Throws a fireball forward', '隔著距離時先丟，逼對手跳': 'Use it from a distance to make them jump', '飛得更快': 'flies faster',
  '往上打三下，剛出手時打不到你': 'Hits three times going up. You can\'t be hit as it starts', '對手跳過來，或貼身壓著你打的時候': 'When they jump at you or crowd you', '跳得更高，落空也更危險': 'jumps higher, but riskier if it misses',
  '滾過去連撞三下': 'Rolls in and hits three times', '對手退到中距離，或接在拳腳後面': 'At mid range, or after a punch or kick', '滾得更遠': 'rolls farther',
  '邊往前走邊踢三腳，一腳比一腳高': 'Three kicks moving forward, each one higher', '打中輕手後接上去，最後一腳會把人踢飛': 'Right after a punch lands. The last kick sends them flying', '往前走得更遠': 'moves farther',
  '在空中斜著往下踢，蹲著擋不住': 'A diving kick from the air. Crouching can\'t block it', '跳過去時搶攻': 'To attack while jumping in',
  '喚出獄炎巨鯉，把人帶上天再砸下來': 'A giant fire koi carries them into the sky and slams them down', '貼近時，或接在打中的招式後面': 'Up close, or right after another hit',
  '射出一直線的光，馬上打到遠處': 'A straight beam that hits far away at once', '離得越遠越好用': 'The farther away, the better', '光比較粗，打兩下': 'thicker beam, hits twice',
  '往上展開光扇，剛出手時打不到你': 'Opens a fan of light above. You can\'t be hit as it starts', '對手跳過來的時候': 'When they jump at you',
  '立一面月鏡，光束射到就分成三道': 'Sets a mirror that splits your beam into three', '先立鏡再射斷罪光，也能彈回飛行招。再放一次就引爆': 'Place it, then fire Verdict Ray. It also bounces projectiles back. Use it again to blow it up', '鏡子立得更遠': 'placed farther away',
  '踢出一輪新月，飛出去再轉回來': 'Kicks a crescent that flies out and comes back', '對手跳過月輪時，回來那一趟會從背後打到': 'If they jump over it, it hits them from behind on the way back', '飛得更遠': 'flies farther',
  '在空中往斜下射光': 'Fires a beam down from the air', '跳起來躲招，順便反擊': 'Jump over an attack and shoot back', '月光照滿前方整排': 'Moonlight fills everything in front of you', '對手在正前方，遠近都可以': 'When they are in front of you, near or far',
  '推出又大又慢的氣團，會連打': 'Pushes out a big, slow ball that hits many times', '跟在氣團後面走過去': 'Walk in behind it', '把人吸過來摔，擋不住': 'Pulls them in and throws. Can\'t be blocked', '對手一直擋的時候。跳起來就躲得掉': 'When they keep blocking. Jumping escapes it',
  '跺地，震波沿地面跑，要蹲著擋': 'Stomps a wave along the ground. Must be blocked crouching', '對手站著擋或想往前走': 'When they block standing or walk forward', '震波跑得更遠': 'the wave goes farther',
  '用肩膀撞過去，能硬扛一下，把人撞到牆上': 'A shoulder charge that shrugs off one hit and slams them into the wall', '對手正要出招的時候': 'When they are about to attack', '衝得更遠': 'charges farther',
  '像山一樣從空中壓下去，蹲著擋不住': 'Drops from the air like a mountain. Crouching can\'t block it', '跳到對手頭上': 'When you are above them', '先吸過來，再一掌推到牆邊': 'Pulls them in, then one palm sends them to the wall', '起手慢，最好接在打中的重攻擊後面': 'Slow to start. Best right after a heavy hit',
  '一瞬間穿過對手，再補一刀': 'Dashes through the rival, then cuts', '中距離，或要穿過飛行招': 'At mid range, or to pass through projectiles', '往上連斬三刀，剛出手時打不到你': 'Three rising cuts. You can\'t be hit as it starts', '跳得更高': 'jumps higher',
  '消失，出現在對手背後': 'Vanishes and appears behind them', '對手丟飛行招或一直擋': 'When they throw projectiles or keep blocking', '改成出現在頭上': 'appears above them instead', '兩個影子先衝出去砍': 'Two shadows rush ahead and cut', '跟在影子後面一起進攻': 'Attack together with the shadows', '三個影子，距離短一點': 'three shadows, shorter range',
  '在空中消失一下再斜斬，蹲著擋不住': 'Vanishes in the air, then cuts down. Crouching can\'t block it', '對手一直蹲著擋的時候': 'When they keep crouching', '一瞬間斬過整排，再收刀': 'Cuts across the whole row in a blink', '中距離抓空檔': 'At mid range, when they leave an opening',
  '往前放一條電鏈，馬上打到中距離': 'An electric chain that hits mid range at once', '對手站在中距離': 'When they stand at mid range', '電鏈更長': 'longer chain', '折線往上衝，連打三下': 'Zigzags upward and hits three times',
  '雷打在對手剛才站的位置': 'Lightning strikes where they just stood', '對手站著不動': 'When they stand still', '改打對手正要走到的位置': 'strikes where they are heading instead', '橫著轉過去連踢四下，最後一下讓人麻痺': 'Spins forward with four kicks. The last one shocks them', '接在拳腳後面，湊滿三次麻痺就放電': 'After a punch or kick. Three shocks set off a discharge', '轉得更遠': 'spins farther',
  '從空中直劈下來，蹲著擋不住': 'Strikes straight down from the air. Crouching can\'t block it', '先在空中按 →→ 衝一次再劈': 'Dash in the air with → → first, then strike', '整個場地落雷，站哪裡都打得到': 'Lightning covers the whole arena. Nowhere is safe', '看到對手露出空檔': 'When you see an opening',
  '丟出越飛越快的大雪花': 'A big snowflake that keeps speeding up', '遠遠牽制，讓對手不敢亂跳': 'From far away, to keep them on the ground', '會把人凍住一下，可以走過去接招': 'freezes them for a moment, so you can walk in and combo', '腳下長出冰柱，把自己和對手一起頂上去': 'Ice shoots up under you and lifts you both',
  '貼著地面像冰川一樣滑過去，要蹲著擋': 'Slides low like a glacier. Must be blocked crouching', '對手丟飛行招時，從底下鑽過去': 'Slide under their projectiles', '滑得更快更遠': 'faster and farther', '往前連長三叢冰刺': 'Three ice spikes grow in a row', '對手在中距離想走過來': 'When they try to walk in from mid range', '長在更遠的地方': 'grows farther away',
  '抱著冰塊砸下來，蹲著擋不住': 'Slams down holding a block of ice. Crouching can\'t block it', '把人封進大冰晶，在極光下敲碎': 'Seals them in a giant crystal and shatters it under the aurora', '對手在前方地面上，離得有點遠也凍得到': 'When they are on the ground in front of you, even a bit far away',
  '吹出一團花瓣，會連打三下': 'Blows a cloud of petals that hits three times', '跟在花瓣後面跑過去': 'Run in behind the petals', '用開花的鹿角往上頂': 'Rams upward with blooming antlers', '地上長出藤蔓，把人綁住，要蹲著擋': 'Vines grab their feet. Must be blocked crouching', '綁住之後走過去，隨便你踢': 'Once they are tied up, walk in and kick away',
  '一口氣踢五腳': 'Five kicks in one breath', '荊棘綁住人之後，或接在輕腳後面': 'After Thorn Prison, or after a kick', '一路往前追著踢': 'keeps moving forward', '飛得更平更遠': 'flies flatter and farther', '讓一朵大花在對手腳下打開，花瓣把人捲上天': 'A giant flower opens under them and petals sweep them into the sky', '對手在前方，跳起來也打得到': 'When they are in front of you, even in the air',
  '丟一塊大石頭，落地還會彈一次': 'Throws a boulder that bounces once', '對手在中遠距離': 'At mid to long range', '丟得更遠': 'thrown farther', '低頭用角往上頂，非常痛': 'Rams upward with the horn. Hurts a lot', '對手跳過來，或貼身露出空檔': 'When they jump at you, or leave an opening up close', '往前踏得更多': 'steps farther forward',
  '一路衝過去，能硬扛一下': 'Charges across and shrugs off one hit', '對手想用飛行招或輕攻擊擋你': 'When they try to stop you with projectiles or light hits', '衝得更快更遠': 'faster and farther', '跺地升起岩柱，之後留在場上擋飛行招': 'Raises a rock pillar that stays and blocks projectiles', '先立岩柱，再慢慢走過去': 'Raise the pillar, then walk in slowly', '立在更遠的地方': 'raised farther away',
  '整個人像落石一樣砸下來，蹲著擋不住': 'Crashes down like a boulder. Crouching can\'t block it', '山神在背後站起來，連砸四拳再合掌一擊': 'The Mountain God rises behind you, lands four punches and claps',
  '放出一顆會自己轉彎的星星': 'Releases a star that chases the rival', '放完跟著往前走，或配黑洞': 'Walk in behind it, or pair it with Black Hole', '讓星星繞著身體轉，前後都打得到': 'Stars circle around you and hit on both sides', '被近身或被跳到背後的時候': 'When they get close or jump behind you',
  '放一個黑洞，把人吸過去再炸開，也會吸掉光束': 'A black hole that pulls them in, then explodes. It swallows beams too', '對手站在中距離。黑洞在的時候趁機補招': 'At mid range. Attack while it is up', '放得更遠': 'placed farther away', '拖著彗星尾巴橫著踢過去': 'Flies across with a comet tail', '抓對手的空檔，或接在重攻擊後面': 'When they leave an opening, or after a heavy hit', '踢得更快更遠': 'faster and farther',
  '在空中往下撒三顆星星': 'Drops three stars from the air', '跳起來就撒，落地前還能再衝一次': 'Use it as you jump. You can still dash before landing', '撒得更遠': 'lands farther away', '整條銀河倒下來，流星打滿全場': 'The whole galaxy pours down and meteors fill the arena', '看到對手露出空檔，站哪裡都打得到': 'When you see an opening. It hits anywhere',
  '舌頭彈很遠，打中就把人拉到面前': 'A long tongue that pulls the rival right to you', '中距離最好用，拉過來馬上接拳': 'Best at mid range. Punch as soon as they arrive', '先往前踏一步再彈': 'steps forward first', '轉著往上打三下，最後一下有毒': 'Spins up and hits three times. The last hit is poison', '吐一團毒霧留在場上，碰到就中毒': 'Leaves a poison cloud. Touching it poisons them', '放在對手想走的路上': 'Put it where they want to go',
  '先掃腳再甩尾巴，第一下要蹲著擋': 'A low sweep, then a tail slap. Block the first hit crouching', '對手習慣站著擋的時候': 'When they like to block standing', '往前走得更多': 'moves farther', '在空中往下吐毒液，地上會留一灘': 'Spits poison down from the air and leaves a puddle', '不想靠近又想施壓的時候': 'To keep up the pressure from a safe distance', '吐得更遠': 'spits farther',
  '隱身在發光的森林裡，用舌頭從四面八方打，最後大蘑菇炸開': 'Hides in a glowing forest, strikes from every side, and ends with an exploding mushroom', '對手在前方，離得有點遠也可以': 'When they are in front of you, even a bit far away',
  // ---- 基本動作 ----
  '擋': 'Block', '往後拉。掃腿要蹲著擋（推後下），跳攻擊要站著擋': 'Hold away from the rival. Block low hits crouching (down and back) and jumping hits standing', '連段': 'Combo', '輕的最多三下，再接重的，再轉一招，最後可以接超必殺': 'Up to three light hits, then a heavy, then a special, and even a super at the end',
  '下段踢': 'Low kick', '對手沒蹲著擋就會中': 'Hits anyone who isn\'t crouch blocking', '掃倒': 'Sweep', '比較慢，打中會讓對手倒地': 'Slower, but knocks them down', '挑空': 'Launcher', '打中時推 ↑，跳上去追打': 'When it hits, push ↑ to jump after them', '摔': 'Throw', '兩顆一起按，貼近時用，擋不住。對手摔你時馬上按也能拆掉': 'Press both together up close. Can\'t be blocked. Do it right as they throw you to break free', '衝刺、後跳': 'Dash and hop back', '同一個方向連推兩下。後跳是 ←←': 'Push the same direction twice. Hop back with ← ←',
  // ---- 按鍵 ----
  '輕手': 'Punch', '輕腳': 'Kick', '重手': 'Heavy punch', '重腳': 'Heavy kick', '任一拳腳鍵': 'Any attack', '方向鍵': 'Arrows', '空中': 'In air ', '或': ' or ', '重：': 'Heavy: ', '用法：': 'Tip: ', '。': '. ', '，': ', ', '　': '  ', '、': ', ', '・': ' · ', '＋': '+',
  '必殺技': 'Special', '移動': 'Move', '往後拉＝擋': 'Hold back = block', '空中 L': 'L in air', '四連擊以上': 'Combo of 4 or more', '玩家一 ': 'P1 ', '玩家二 ': 'P2 ',
  // ---- 對打畫面 ----
  '反擊！': 'COUNTER!', '硬扛': 'ARMOR', '拆摔': 'THROW BREAK', '放電！': 'DISCHARGE!', '反射': 'REFLECT', '時間到': 'TIME UP', '第 {0} 回合': 'ROUND {0}', '開打！': 'FIGHT!', '獸魄還沒滿': 'Soul gauge not full yet', '爆燈！': 'BURST!', '獸魄解放': 'UNLEASH', '連擊': 'HITS', '傷害 {0}': 'Damage {0}', '練': '∞',
  '玩家一': 'Player 1', '玩家二': 'Player 2', '你': 'You', '電腦': 'CPU', '電腦・{0}': 'CPU · {0}', '木人': 'Dummy', '朋友': 'Friend', '你 ▼': 'YOU ▼',
  // ---- 提示 ----
  '點攻擊鍵跳過開場': 'Tap an attack button to skip', '按攻擊鍵 {0} 跳過開場': 'Press {0} to skip',
  '搖桿轉 {0} 馬上按 {1}：{2}，按 {3}：{4}': 'Roll the stick {0} then {1}: {2}, or {3}: {4}',
  '這場都要轉招：{0} 再按 {1}（面向右邊時）': 'This match needs motions: {0} then {1} (facing right)',
  // ---- 練習場 ----
  '站著': 'Stand', '擋住': 'Block', '跳': 'Jump', '還手': 'Fight back', '上一招': 'Previous move', '下一招': 'Next move', '示範': 'Show me', '木人：{0}': 'Dummy: {0}', '都放一次看看': 'Try each move once', '完成': 'Done',
  // ---- 首頁 ----
  '十隻背負獸魄的猛獸，只有一個能站到最後。': 'Ten beasts carry ten souls. Only one is left standing.', '選對手、難度和場地': 'Pick rival, level, stage', '十絕之路': 'Path of Ten', '闖過九個主場': 'Nine rivals, nine homes', '必殺全開，連打五場': 'Supers on, five fights', '傳連結就能打': 'Fight a friend by link', '同鍵盤或兩支手把': 'Shared keyboard or pads', '走完十絕之路': 'Cleared the Path of Ten',
  '主場': 'Home', '對手主場': "Rival's home", '我的主場': 'My home', '爆燈塔': 'Lantern tower', '場地：{0}': 'Stage: {0}', '九個對手都在自己的主場等你，中途離開會記住進度': 'Nine rivals wait on their home stages. Progress is saved', '十絕制霸': 'Path cleared!', '九個主場都倒在{0}腳下。獸魄歸一。': 'All nine homes have fallen to {0}. The souls are one.',
  
  '單挑電腦': 'Quick Fight', '爆燈擂台': 'Lantern Arena', '連線對戰': 'Play Online', '雙人對打': 'Two Players', '練習場': 'Training', '先來這裡練轉招式': 'Practise the moves here', '超必殺隨時放': 'Supers any time',
  '招式表': 'Move list', '設定': 'Settings', '全螢幕': 'Full screen', '點亮 {0}/10': 'Lanterns lit: {0}/10', '每個角色打贏爆燈擂台，就能點亮塔上一盞燈': 'Win the Lantern Arena with a fighter to light theirs',
  // ---- 選角 ----
  '體力': 'Health', '速度': 'Speed', '拳腳長度': 'Reach', '力道': 'Power', '超必殺': 'Super', '選好了': 'Ready', '就選{0}': 'Pick {0}', '玩家二，選角色': 'Player 2, pick a fighter', '選對手': 'Pick your rival', '玩家一，選角色': 'Player 1, pick a fighter', '選你的角色': 'Pick your fighter', '離開房間': 'Leave room', '返回': 'Back', '難度': 'Level', '木人可以站著、擋住、跳，或還手': 'The dummy can stand, block, jump or fight back', '隨機': 'Random', '{0}，{1}，{2}': '{0}, {1}, {2}',
  // ---- 結果 ----
  '平手': 'Draw', '兩邊同時倒下，再分一次高下。': 'Both went down together. Settle it with one more.', '{0}贏了': '{0} wins', '{0}拿下這一場。': '{0} takes the match.', '你贏了': 'You win!', '{0}站到了最後。': '{0} is the last one standing.', '輸了': 'You lost', '{0}這次比較快。': '{0} was faster this time.', '五連勝': 'Champion!', '燈籠全亮了，整座山都看見{0}了。你打完全部五場。': "You beat all five rivals! {0}'s lantern now shines on the tower for good.", '換角色再來': 'Try another fighter', '回首頁': 'Home', '贏了 {0} 場，下一位是{1}。': 'Won {0}. Next up: {1}.', '下一場': 'Next fight', '再挑戰一次': 'Try again', '再打一場': 'Rematch', '換角色': 'Change fighter', '最長連段 {0} 下。': 'Best combo: {0} hits.',
  '暫停': 'Pause', '繼續': 'Resume', '這場重來': 'Restart match', '選單': 'Menu',
  // ---- 招式表頁 ----
  '鍵盤': 'Keyboard', '手把': 'Gamepad', '{0} 或方向鍵移動，': '{0} or arrow keys to move, ', 'X 輕手、A 輕腳、Y 重手、B 重腳、RB 必殺技、RT 超必殺、LB 摔（PlayStation 是 □、✕、△、○、R1、R2、L1）': 'X punch, A kick, Y heavy punch, B heavy kick, RB special, RT super, LB throw (PlayStation: □, ✕, △, ○, R1, R2, L1)', '超必殺，獸魄要全滿': 'Super, needs a full soul gauge', '或按 ': 'or press ', '基本動作': 'Basics', '關閉': 'Close', '方向是面向右邊時的轉法，面向左邊就左右相反。': 'Directions are for facing right. Facing left, swap left and right.', '搖桿轉完馬上按攻擊鍵。': 'Roll the stick, then hit the button right away.',
  // ---- 設定 ----
  '音效': 'Sound', '音樂': 'Music', '畫面震動': 'Screen shake', '閃白': 'Flashes', '好了': 'Done', '語言': 'Language', '隱私說明': 'Privacy',
  // ---- 連線 ----
  '兩個人各用一台，手機或電腦都可以。不用註冊。': 'Each player uses their own phone or computer. No sign-up.', '開房間': 'Create room', '把連結傳給朋友': 'Send the link to a friend', '有代碼？': 'Have a code?', '四個字': '4 letters', '加入': 'Join', '兩台會盡量直接連線，這樣比較快。朋友的裝置會看到你的網路位址（IP）。': 'The two devices connect directly when they can, which is faster. Your friend\'s device can then see your IP address.', '代碼是四個英文字母或數字。': 'A code has four letters or numbers.', '取消': 'Cancel',
  '不讓對方看到我的 IP（會慢一點）': 'Hide my IP from my friend (a bit slower)', '等朋友進來': 'Waiting for your friend', '房間代碼': 'Room code', '傳連結給朋友': 'Send link', '複製連結': 'Copy link', '朋友點開就會進來': 'They tap it and they are in', '可以先切去別的 App 傳訊息，房間會留十分鐘。': 'You can switch apps to send it. The room stays open for ten minutes.', '也可以按 CrazyGames 的邀請鍵找朋友。': 'You can also use the CrazyGames invite button.', '關掉房間': 'Close room', '來打一場！房間代碼 {0}': 'Fight me! Room code {0}', '複製好了，貼給朋友': 'Copied! Paste it to your friend',
  '朋友離開了。': 'Your friend left.', '連線斷了，正在接回去…': 'Connection lost. Reconnecting…', '朋友暫時離線，先等一下。': 'Your friend is offline for now. Hang on.', '等朋友按再打一場…': 'Waiting for your friend…', '朋友想再打一場！': 'Your friend wants a rematch!', '你選好了，等朋友選。': 'You\'re ready. Waiting for your friend.', '朋友選好了，換你。': 'Your friend is ready. Your turn.', '朋友切出去了，先等一下。': 'Your friend switched away. Hang on.', '兩邊都選好就開打。': 'The fight starts when you have both picked.', '有人用手機，這場招式都要用轉的。': 'One of you is on a phone, so specials need motions.', '兩邊都用鍵盤或手把，可以用一鍵必殺技。': 'One-button specials are on.', '{0} 毫秒': '{0} ms', '再傳一次連結': 'Send the link again',
  '連線中': 'Connecting', '正在找對戰伺服器…': 'Finding the server…', '改用備用伺服器': 'Using the backup server', '它要先醒來。通常等十幾秒，最久一分鐘，之後就很快。': 'It has to wake up first. This takes up to a minute.', '兩邊畫面對不上，這一場重打': 'The two screens got out of step. Restarting this match', '連線對戰不會暫停，朋友還在打。': 'Online matches don\'t pause. Your friend is still fighting.', '繼續打': 'Keep fighting', '離開，這場算輸': 'Leave and lose this match',
  '你的連線斷了，正在接回去（{0} 秒）': 'You lost connection. Reconnecting ({0} s)', '朋友斷線了，再等 {0} 秒': 'Your friend lost connection. Waiting {0} s', '朋友切出去了，再等 {0} 秒': 'Your friend switched away. Waiting {0} s', '準備，繼續打！': 'Get ready!', '網路卡住了，等一下…': 'Network hiccup…', '斷線': 'Offline', '偏慢': 'Slow', '順': 'Good',
  '這場不算': 'No contest', '朋友太久沒回來，這場算你贏。': 'Your friend was away too long. You win.', '兩邊都離開太久了。': 'Both of you were away too long.', '離開太久，這場算朋友贏。': 'You were away too long. Your friend wins.', '朋友重新打開了網頁，這場算你贏。': 'Your friend reloaded the game. You win.', '兩邊畫面一直對不上。兩個人都重新整理網頁再試。': 'The two screens keep getting out of step. Both of you, please reload the game.', '兩邊同時倒下。': 'Both went down together.', '目前 {0} 比 {1}。': 'Score {0} to {1}.',
  '找不到這個房間。代碼打錯了，或房間已經關了。如果代碼沒錯，請朋友重新整理網頁再開一間。': 'Room not found. The code may be wrong, or the room has closed. If the code is right, ask your friend to open a new room.', '這個房間已經有兩個人了。': 'This room already has two players.', '你們兩邊的遊戲版本不一樣。兩個人都重新整理網頁，再試一次。': 'You have different versions of the game. Both of you, please reload and try again.', '試太多次了，過幾分鐘再來。': 'Too many tries. Please wait a few minutes.', '現在房間滿了，晚一點再開。': 'All rooms are taken right now. Please try again later.', '這個房間放太久，已經關了。再開一間就好。': 'This room was open too long and has closed. Just open a new one.', '伺服器剛剛重新啟動，房間不見了。再開一間就好。': 'The server just restarted and the room is gone. Just open a new one.', '房間已經關了。再開一間就好。': 'The room has closed. Just open a new one.', '連不上對戰伺服器。看一下網路，再試一次。': 'Can\'t reach the game server. Check your connection and try again.', '對戰伺服器今天的免費額度用完了。再按一次開房間，會改用備用的伺服器。': 'The game server is full for today. Try again to use the backup server.', '今天的連線房間都用完了，明天再來。其他玩法照常可以玩。': 'Online rooms are full for today. Please come back tomorrow. Everything else still works.', '這個房間在另一個分頁打開了。': 'This room was opened in another tab.',
  // ---- 第一次玩的教學 ----
  '左右移動': 'Move', '出拳、出腳': 'Punch and kick', '放必殺技': 'Special move', '獸魄滿了，放超必殺！': 'Your soul gauge is full. Super!', '把對手打倒！往後拉可以擋': 'Now win! Hold away to block', '推搖桿移動': 'Push the stick to move', '跳過教學': 'Skip', '再按 {0}': 'then {0}',
  // ---- 橫拿 ----
  '把手機轉成橫的': 'Turn your phone sideways', '這個遊戲只能橫著玩，轉過來就可以開始。': 'This game is played sideways. Rotate your phone to start.', '轉了沒反應？改用橫向畫面': 'Nothing happened? Force sideways view', '方向搖桿': 'Direction stick', '{0}對戰畫面': '{0} arena'
};
G.EN = EN; let cur = 'zh', T;
// 換語言：角色、元素、難度、招式表的字也一起換（原文收在 zh 裡）
const keep = new WeakMap(), swap = (o, ks) => { let z = keep.get(o); if (!z) keep.set(o, z = {}); for (const k of ks) { if (!(k in z)) z[k] = o[k]; o[k] = Array.isArray(z[k]) ? z[k].map(q => typeof q === 'string' ? T(q) : q.map(T)) : z[k] && T(z[k]); } };
T = G.T = (s, ...a) => { let r = cur === 'zh' ? s : EN[s] === undefined ? s : EN[s]; if (a.length) r = r.replace(/\{(\d)\}/g, (_, i) => a[i]); return r; };
G.setLang = l => {
  cur = G.LANG = l === 'zh' ? 'zh' : 'en'; for (const k of G.ORDER || []) { const c = G.CH[k]; swap(c, ['name', 'title', 'lore', 'home', 'say', 'animal', 'elName', 'style', 'tip']); swap(c.sup, ['name']); for (const i in c.sp) swap(c.sp[i], ['name']); if (G.EL && G.EL[k]) swap(G.EL[k], ['name']); if (G.MOVES) for (const m of G.MOVES[k]) swap(m, ['name', 'b', 'what', 'when', 'heavy']); }
  for (const q of G.LEVELS || []) swap(q, ['name']); for (const q of G.COMMON || []) swap(q, [0, 1, 2]);
  if (G.fonts) G.FONT = G.fonts[cur]; if (typeof document !== 'undefined') { document.documentElement.lang = cur === 'zh' ? 'zh-Hant' : 'en'; document.title = G.TITLE[cur]; for (const e of document.querySelectorAll('[data-t]')) e.textContent = T(e.dataset.t); for (const e of document.querySelectorAll('[data-al]')) e.setAttribute('aria-label', T(e.dataset.al, G.TITLE[cur])); }
};
// 玩家自己選過就用那個；不然看平台的語言；自己的網站看瀏覽器會的語言裡有沒有中文，沒有就用英文
G.guessLang = (saved, loc) => saved === 'zh' || saved === 'en' ? saved : (loc ? [loc] : typeof navigator === 'undefined' ? [] : navigator.languages || [navigator.language]).some(l => /^zh\b/i.test(l || '')) ? 'zh' : 'en';
// 元素的圖示：英文版的燈籠、血條和選角用它代替漢字。畫在 -12 到 12 的格子裡，y 往下
G.ICON = {
  fire: 'M1-11C2-6 8-4 8 3A8 8 0 0 1-8 4C-8 0-6-2-4-5C-4-2-2-1-1-2C1-4-1-8 1-11Z',
  light: 'M0-5A5 5 0 1 0 0 5A5 5 0 1 0 0-5ZM-1.5-12H1.5V-7.5H-1.5ZM-1.5 7.5H1.5V12H-1.5ZM-12-1.5H-7.5V1.5H-12ZM7.5-1.5H12V1.5H7.5ZM-9.5-7.4L-7.4-9.5L-4.2-6.3L-6.3-4.2ZM9.5 7.4L7.4 9.5L4.2 6.3L6.3 4.2ZM9.5-7.4L7.4-9.5L4.2-6.3L6.3-4.2ZM-9.5 7.4L-7.4 9.5L-4.2 6.3L-6.3 4.2Z',
  qi: 'M0-11A11 11 0 0 1 11 0C11 7 5 10 0 9C-5 8-7 4-6 0C-5-3-2-5 1-4C4-3 5 0 3 2C2 3.5 0 3.5-1 2.5C1 2.5 1.6 1 1-.2C0-2-3-1-3 1.4C-3 4.4 0 6 3 5C6.5 4 7.5 1 7 -1C6-5 3-7 0-7C-5-7-8-3-8 1C-11-5-6-11 0-11Z',
  flash: 'M-11 7C-4 5 4-2 9-11C10-2 2 9-11 7ZM-6 11C0 11 8 6 11-1C12 7 3 13-6 11Z',
  volt: 'M3-12L-8 2H-1L-4 12L8-3H1Z',
  ice: 'M-1.4-12H1.4V-8L4-10L5.4-8L1.4-5V-2.4L3.7-3.7L4-8.6L6.6-8.2L6.2-5.2L9.7-7.2L11-4.8L7.6-2.8L10.4-1.6L9.3.8L5 -1.2L2.8 0L5 1.2L9.3-.8L10.4 1.6L7.6 2.8L11 4.8L9.7 7.2L6.2 5.2L6.6 8.2L4 8.6L3.7 3.7L1.4 2.4V5L5.4 8L4 10L1.4 8V12H-1.4V8L-4 10L-5.4 8L-1.4 5V2.4L-3.7 3.7L-4 8.6L-6.6 8.2L-6.2 5.2L-9.7 7.2L-11 4.8L-7.6 2.8L-10.4 1.6L-9.3-.8L-5 1.2L-2.8 0L-5-1.2L-9.3.8L-10.4-1.6L-7.6-2.8L-11-4.8L-9.7-7.2L-6.2-5.2L-6.6-8.2L-4-8.6L-3.7-3.7L-1.4-2.4V-5L-5.4-8L-4-10L-1.4-8Z',
  bloom: 'M0-12C4-12 5-8 3-4C6-8 11-7 11-3C11 0 7 2 4 1C8 3 8 8 5 9.6C2 11 0 8 0 4C0 8-2 11-5 9.6C-8 8-8 3-4 1C-7 2-11 0-11-3C-11-7-6-8-3-4C-5-8-4-12 0-12ZM0-2.4A2.6 2.6 0 1 0 0 2.8A2.6 2.6 0 1 0 0-2.4Z',
  stone: 'M-12 9L-6-2L-3 2L2-10L8-3L12 9ZM2-6L-1 2L3 0L6 3Z',
  star: 'M0-12L3.3-4L12-3.4L5.3 2.2L7.4 10.6L0 6L-7.4 10.6L-5.3 2.2L-12-3.4L-3.3-4Z',
  venom: 'M0-12C3-6 8-2 8 4A8 8 0 0 1-8 4C-8-2-3-6 0-12ZM-3.6 2A1.8 2.2 0 1 0-3.6 6.4A1.8 2.2 0 1 0-3.6 2ZM3.6 2A1.8 2.2 0 1 0 3.6 6.4A1.8 2.2 0 1 0 3.6 2Z'
};
const paths = {}; // 在畫布上畫元素：中文畫字，英文畫圖示。size 是字的大小
G.glyph = (x, k, X, Y, size, col) => { if (cur === 'zh') { x.font = `900 ${size}px ${G.FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(G.EL[k].name, X, Y); return; } const p = paths[k] || (paths[k] = new Path2D(G.ICON[k])), s = size / 28; x.save(); x.translate(X, Y); x.scale(s, s); x.fillStyle = col; x.fill(p, 'evenodd'); x.restore(); };
G.glyphHTML = k => cur === 'zh' ? G.EL[k].name : `<svg class="el" viewBox="-13 -13 26 26" aria-hidden="true"><path fill-rule="evenodd" d="${G.ICON[k]}"/></svg>`;
if (typeof module !== 'undefined') module.exports = G;
})(typeof globalThis !== 'undefined' ? globalThis : this);
