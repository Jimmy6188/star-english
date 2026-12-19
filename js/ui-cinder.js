/* ============================================================
 * 信标远征（学习层）—— 嵌入 Cinderwatch 本体（MIT），加中文学习机制
 *
 * 为什么这么接：参考项目的 3D 画面、光影、后处理、怪物和波次是一整套
 * 打磨过的引擎，自己重写只会做得更差。这里不改它的渲染，只在同源 iframe
 * 外面加一层学习 UI，通过它自己暴露的 window.__cw 读写战局。
 *
 * 家长 2026-12-07 拍板：
 *   · 五片大陆 = 五学科；先开两片：英语·霜落雪原（frost）、语文·萤火沼泽（fen）
 *   · 语文题型按波次递进：第 1~2 波 字形/量词 → 第 3~4 波 五言接龙 → 首领波 七言接龙
 *   · 语文不朗读（诗句读出来等于给答案）；英语保留 🔊
 *   · 资源引擎：答对赚金币，AI 拿去建塔；答错也给一点，不惩罚
 *   · 答对 3 题 → 1 颗星火（最多 3 颗）：全场击落
 *   · 首领波连出 3 题，每答对 1 题削 1/3 血
 *   2026-12-13 拍板「一关一局」：游戏本体是每关 5 波、打完自动进下一关的无尽模式，
 *   学习层在本关首领倒下时结算，不再让第 5 波一结束就"全部通关"。每片大陆 3 关共 15 波，
 *   守住第 N 关才解锁第 N+1 关，三关全守 = 征服这片大陆。
 *   2026-12-13 拍板「数字峡谷」：开放的大陆再加一片 = 数学，出题器共用 ui-math.js。
 *   第 1~2 波口算（固定核心档）、第 3~4 波竖式/单位换算/周长面积/一步应用题、首领波两步应用题；
 *   四选一，干扰项里有"只算一步"的错法；答错把分步讲解写在卡上；不朗读；三关题型分段相同。
 *   2026-12-13 拍板「星尘火山」：第四片 = 科学，题库就是科学星系那份（data-science.js）。
 *   第 1~2 波判断题（对/错两个大按钮）、第 3~4 波和首领波四选一；先出科学星系里做过的课，
 *   做过的课这一档没题了才用没做过的补；一局之内不重复；步骤排序题不用；答错显示题库讲解。
 *   2026-12-13 拍板「群英台地」：第五片不做地理，改成四科混合拔高。
 *   波间 4 题四科各一道（顺序每关打乱），首领 3 题；每科几种题型轮换，错误选项按真实错因编并写明错在哪；
 *   本局答错的题，首领波优先换着花样再考一次。
 *
 * 2026-12-19 家长拍板「加题量、加难度」（孩子反馈"题少、没难度"）。
 * 实测一关 173 秒只有 7 题，前 4 题隔 25~43 秒才出一道，首领 3 题挤在 3 秒里，再干等 49 秒结算。改为：
 *   · 节奏：每波中途弹一道「快问」——游戏不暂停、10 秒倒计时、答对放支援炮火打最前面的怪；
 *     首领的三题答完后，剩下的时间连续出快问（「扫尾连问」）直到本关结算。每关约 7 题 → 15 题左右，局长不变。
 *   · 难度：四片大陆各分三档题型（第 N 关从第 N 档起步），再加自适应——连对 3 题升一档、连错 2 题降一档，
 *     升降档记在存档里（subj[大陆].off）。英语大陆从一种题型扩到五种（看词选义 / 听音选义 / 中→英 / 补全单词 / 语境选词）。
 *   · 错题来袭：远征里答错的题会再出现；语文、数学、科学、KET 对话、单词保卫战的错题池也接进来，答对当场出本 +1🪙。
 *   快问只奖不罚；波尾和首领题照旧不限时、答错不扣东西。
 * ============================================================ */

/* 攒 3 个火种换 1 颗星火；最多存 3 颗 */
const SPARK_COST = 3, SPARK_MAX = 3;

/* 快问：开打多少秒后出、两道快问之间至少隔多少秒、限时多少秒
 * （三档的题更费脑子，反而少给两秒——难在题上，不在时间上拧） */
const QUICK_DELAY = 5, QUICK_GAP = 12, QUICK_TIME = { 1: 10, 2: 10, 3: 8 };
/* 答对几道快问才顶 1 个火种：快问多了，汇率调慢，整局能拿的星火和以前差不多（星火是清屏大招，不能太多） */
const QUICK_FUEL = 4;

/* 玩法说明里各大陆通用的几条，接在每片大陆自己的说明后面 */
const HOW_EXTRA = [
  '每波开打几秒后会弹一道「⚡ 快问」：游戏不暂停，倒计时内答对，支援炮火帮你打掉最前面的怪',
  '首领的三道题答完后会一直出快问，直到这一关结算——所以一关大约有 15 道题',
  '题目分三档，一关比一关难；连对 3 题再升一档，连错 2 题就降一档',
  '你答错过的题（还有语文、数学、科学、英语星系里的错题）会在这里再出现，答对就清零，另得 1 🪙',
];

/* 每片大陆 3 关、每关 5 波（第 5 波是首领）。一关一局：靠 URL 的 level 参数让游戏本体直接从第 N 关开局 */
const LEVELS = 3, WAVES = 5;

/* 五片大陆 */
const LANDS = [
  {
    id: 'en', name: '霜落雪原', gameName: '冰原信标', emoji: '❄️', biome: 'frost', open: true,
    color: '#6ad0ff', tag: '英语 · 外研四上词汇',
    how: [
      '电脑指挥会自己建塔、自己打怪，你只要看戏',
      '每波结束会出一道英语题：答对给一大笔金币',
      '金币越多，电脑就能建更多、更强的塔',
      `答对 ${SPARK_COST} 题攒 1 颗 ✨星火（最多 ${SPARK_MAX} 颗）：点它击落全场的怪`,
      '每关第 5 波是首领：连答 3 题削它血量',
    ],
  },
  {
    id: 'cn', name: '萤火沼泽', gameName: '萤火信标', emoji: '🌿', biome: 'fen', open: true,
    color: '#7bd88f', tag: '语文 · 诗句 · 字形 · 量词',
    how: [
      '电脑指挥会自己建塔、自己打怪，你只要看戏',
      '每波结束出一道语文题：答对给一大笔金币',
      '题目会越来越难：先考字形量词，再考五言诗，首领考七言诗',
      `答对 ${SPARK_COST} 题攒 1 颗 ✨星火（最多 ${SPARK_MAX} 颗）：点它击落全场的怪`,
      '每关第 5 波是首领：连答 3 题削它血量',
    ],
  },
  {
    id: 'math', name: '数字峡谷', gameName: '峡谷信标', emoji: '🔢', biome: 'ashen', open: true,
    color: '#ffb457', tag: '数学 · 口算 · 竖式 · 应用题',
    how: [
      '电脑指挥会自己建塔、自己打怪，你只要看戏',
      '每波结束出一道数学题：答对给一大笔金币',
      '题目分三段：第 1~2 波口算，第 3~4 波竖式、单位换算、周长面积和应用题',
      `答对 ${SPARK_COST} 题攒 1 颗 ✨星火（最多 ${SPARK_MAX} 颗）：点它击落全场的怪`,
      '每关第 5 波是首领：连答 3 道两步应用题削它血量',
    ],
  },
  {
    id: 'sci', name: '星尘火山', gameName: '火山信标', emoji: '🌋', biome: 'ember', open: true,
    color: '#ff7a5c', tag: '科学 · 判断 · 选择',
    how: [
      '电脑指挥会自己建塔、自己打怪，你只要看戏',
      '每波结束出一道科学题：答对给一大笔金币',
      '题目分两段：第 1~2 波判断对错，第 3 波起四选一；先出你在科学星系做过的课',
      `答对 ${SPARK_COST} 题攒 1 颗 ✨星火（最多 ${SPARK_MAX} 颗）：点它击落全场的怪`,
      '每关第 5 波是首领：连答 3 道选择题削它血量',
    ],
  },
  {
    id: 'mix', name: '群英台地', gameName: '群英信标', emoji: '👑', biome: 'dunes', open: true,
    color: '#ffd35c', tag: '综合 · 四科拔高',
    how: [
      '电脑指挥会自己建塔、自己打怪，你只要看戏',
      '每波结束出一道题：数学、语文、英语、科学轮着来，答对给一大笔金币',
      '题型经常换：知识点、口算、找错、诗句、成语、作者、单词拼写、科学拔高',
      '选错了会告诉你错在哪、再讲一遍正确思路；首领波会把答错的题再考一次',
      `答对 ${SPARK_COST} 题攒 1 颗 ✨星火（最多 ${SPARK_MAX} 颗）：点它击落全场的怪`,
      '每关第 5 波是首领：连答 3 题削它血量',
    ],
  },
  /* 五张卡：前四张两列，最后一张占满一整行 */
];
const landOf = id => LANDS.find(l => l.id === id) || LANDS[0];

/* ============================================================
 * 语文题库：诗句接龙
 *
 * 出题池分两档（2026-12-07 加）：
 *   核心池 = 四上必背（CN_POEMS p1~p36）+ 四下预习（p37~p42）—— 孩子肯定学过
 *   扩展池 = 必背榜（EXTRA x1~x41）里孩子点过星的那几首
 * 必背榜跨一到六年级（石灰吟、竹石都是六下），没学过就出题等于让他瞎猜，
 * 所以没点亮的必背榜诗不参与出题。干扰项可以从全池取，不影响。
 * ============================================================ */
let POEM_POOL = null;
function poemPool() {
  if (POEM_POOL) return POEM_POOL;
  const core = [], extraAll = [], extraLit = [];
  const push = (arr, into) => { if (Array.isArray(arr)) into.push(...arr); };
  push(typeof CN_POEMS !== 'undefined' ? CN_POEMS : null, core);
  push(typeof CN_POEMS_NEXT !== 'undefined' ? CN_POEMS_NEXT : null, core);
  const extra = (typeof CN_POEMS_EXTRA !== 'undefined' && Array.isArray(CN_POEMS_EXTRA)) ? CN_POEMS_EXTRA : [];
  extraAll.push(...extra);
  let lit = {};
  try { lit = (Store.state.chinese && Store.state.chinese.stars) || {}; } catch (e) { lit = {}; }
  extraLit.push(...extra.filter(p => p && lit[p.id]));

  const collect = (list) => {
    const byLen = {};
    list.forEach(p => {
      if (!p || !Array.isArray(p.lines)) return;
      p.lines.forEach((line, i) => {
        if (i >= p.lines.length - 1) return;            /* 最后一句没有"下一句" */
        const n = [...String(line)].length;
        (byLen[n] = byLen[n] || []).push({ title: p.title, line, next: p.lines[i + 1] });
      });
    });
    return byLen;
  };
  POEM_POOL = {
    core: collect(core),          /* 出题主池 */
    lit: collect(extraLit),       /* 已点亮的必背榜，补充用 */
    all: collect(core.concat(extraAll)),  /* 干扰项池：越大越不容易被看穿 */
  };
  return POEM_POOL;
}

/* 一道接龙题：先从"学过"的池里抽，抽不到再从全池抽干扰项 */
function poemQuestion(len) {
  const P = poemPool();
  const corePool = P.core[len] || [];
  const litPool = P.lit[len] || [];
  const distPool = P.all[len] || [];
  if (distPool.length < 6) return null;
  /* 70% 核心池（本册），30% 已点亮的必背榜；必背榜一首没点亮就 100% 核心池 */
  let source = corePool;
  if (litPool.length && Math.random() < 0.3) source = litPool;
  if (!source.length) source = corePool.length ? corePool : litPool;
  if (!source.length) return null;
  const q = source[Math.floor(Math.random() * source.length)];
  const seen = new Set([q.next]);
  const opts = [{ t: q.next, ok: true }];
  let guard = 0;
  while (opts.length < 4 && guard++ < 500) {
    const d = distPool[Math.floor(Math.random() * distPool.length)].next;
    if (seen.has(d)) continue;
    seen.add(d);
    opts.push({ t: d, ok: false });
  }
  if (opts.length < 4) return null;
  return {
    stem: `「${q.line}」的下一句是？`,
    stemKind: 'sentence',
    opts: shuffle(opts),
    tip: `《${q.title}》`,
    speak: null,
  };
}

/* 现成的四选一题（字形辨析 / 量词）转成统一题形 */
function pickBankQuestion(bank) {
  if (!Array.isArray(bank) || !bank.length) return null;
  const q = bank[Math.floor(Math.random() * bank.length)];
  if (!q || !Array.isArray(q.opts)) return null;
  return {
    stem: q.q,
    stemKind: 'sentence',
    opts: shuffle(q.opts.map((t, i) => ({ t, ok: i === q.ans }))),
    tip: q.tip || '',
    speak: null,
  };
}

/* ============================================================
 * 英语题库：按当前册的词 + 中文四选一
 * ============================================================ */
function enQuestion() {
  const books = (typeof TD_BOOKS !== 'undefined') ? TD_BOOKS.filter(b => b.current) : [];
  const src = books.length ? books : (typeof TD_BOOKS !== 'undefined' ? TD_BOOKS : []);
  const all = [];
  src.forEach(b => b.units.forEach(u => u.words.forEach(w => all.push({ w: w.w, zh: w.zh }))));
  if (!all.length) return null;
  const q = all[Math.floor(Math.random() * all.length)];
  const seen = new Set([q.zh]);
  const opts = [{ t: q.zh, ok: true }];
  let guard = 0;
  while (opts.length < 4 && guard++ < 400) {
    const d = all[Math.floor(Math.random() * all.length)];
    if (seen.has(d.zh) || d.w === q.w) continue;
    seen.add(d.zh);
    opts.push({ t: d.zh, ok: false });
  }
  if (opts.length < 4) return null;
  return { stem: q.w, stemKind: 'word', opts: shuffle(opts), tip: '', speak: q.w };
}

/* ============================================================
 * 出题表（v53）：每片大陆分三档题型，每一档再分「前两波 / 后两波 / 首领波 / 快问」四个位置。
 *   第 N 关从第 N 档起步（第 1 关 → 一档，第 3 关 → 三档），自适应再上下调一档。
 *   一档 = 以前的题（孩子已经做熟的那套），二、三档逐步换成更难的题型。
 *   数学和科学的出题器在下面（mathQuestion 系列 / sciQuestion），
 *   拔高题型（挑战口算、找错、知识点、诗句理解、作者、拔高…）原来是群英台地专用的，现在各大陆高档位也用。
 * ============================================================ */
const LAND_TYPES = {
  /* 英语：认得（看词选义）→ 听懂（听音选义）→ 会写会用（中→英、补全单词、语境选词） */
  en: {
    1: { early: ['看词选义'], late: ['看词选义'], boss: ['看词选义'], quick: ['看词选义'] },
    2: { early: ['看词选义', '听音选义'], late: ['中→英', '听音选义'], boss: ['中→英', '补全单词', '语境选词'], quick: ['看词选义', '听音选义'] },
    3: { early: ['听音选义', '语境选词'], late: ['中→英', '补全单词'], boss: ['语境选词', '补全单词', '中→英'], quick: ['听音选义', '中→英'] },
  },
  /* 语文：字形、词语 → 成语、诗句理解 → 作者、古文字词；接龙照旧由五言到七言 */
  cn: {
    1: { early: ['字形辨析', '词语运用'], late: ['五言接龙'], boss: ['七言接龙'], quick: ['字形辨析', '词语运用'] },
    2: { early: ['字形辨析', '成语'], late: ['诗句理解', '五言接龙'], boss: ['七言接龙', '作者', '诗句理解'], quick: ['字形辨析', '成语'] },
    3: { early: ['成语', '古文字词'], late: ['诗句理解', '作者'], boss: ['七言接龙', '古文字词', '诗句理解'], quick: ['成语', '古文字词'] },
  },
  /* 数学：口算 → 找错、知识点 → 挑战口算 */
  math: {
    1: { early: ['口算'], late: ['竖式应用'], boss: ['两步应用'], quick: ['口算'] },
    2: { early: ['口算', '找错'], late: ['竖式应用', '知识点'], boss: ['两步应用', '知识点'], quick: ['口算', '找错'] },
    3: { early: ['找错', '挑战口算'], late: ['知识点', '竖式应用'], boss: ['两步应用', '挑战口算', '找错'], quick: ['挑战口算', '找错'] },
  },
  /* 科学：判断、四选一 → 拔高题（学过的课优先） */
  sci: {
    1: { early: ['判断'], late: ['四选一'], boss: ['四选一'], quick: ['判断'] },
    2: { early: ['判断', '四选一'], late: ['四选一', '拔高'], boss: ['拔高', '四选一'], quick: ['判断', '四选一'] },
    3: { early: ['拔高'], late: ['拔高', '四选一'], boss: ['拔高'], quick: ['四选一', '拔高'] },
  },
};
const TIER_STARS = { 1: '★☆☆ 一档', 2: '★★☆ 二档', 3: '★★★ 三档' };
const LAND_EMJ = { en: '💡英语', cn: '📖语文', math: '🔢数学', sci: '🔬科学', mix: '👑四科' };

/* 现成的四选一题（字形辨析 / 词语运用 / 各科错题）转成题卡 */
function cnBankCard(bank, type, avoid) {
  if (!Array.isArray(bank) || !bank.length) return null;
  const rest = bank.filter(x => x && x.q && Array.isArray(x.opts) && !avoid.has(x.q));
  const q = pickOne(rest.length ? rest : bank);
  if (!q || !Array.isArray(q.opts)) return null;
  avoid.add(q.q);
  return { stem: q.q, stemKind: 'sentence', opts: shuffle(q.opts.map((t, i) => ({ t, ok: i === q.ans }))), tip: q.tip || '', speak: null, judge: false, type };
}
/* 诗句接龙：讲解里写明下一句和出处。本局出过的尽量不重复，学过的诗都出过了才允许重复（题池不大，不能出空题） */
function poemCard(len, avoid) {
  let q = null;
  for (let i = 0; i < 6; i++) {
    q = poemQuestion(len);
    if (!q || !avoid.has(q.stem)) break;
  }
  if (!q) return null;
  avoid.add(q.stem);
  const right = q.opts.find(o => o.ok);
  return Object.assign(q, { judge: false, type: len === 5 ? '五言接龙' : '七言接龙', tip: `下一句是「${right ? right.t : ''}」（出自${q.tip}）` });
}

/* ============================================================
 * 英语题库扩充（v53）：和单词保卫战共用当前册的词
 * ============================================================ */
/* 给一个词配中文释义的四选一。干扰项先挑同一单元的词（墙 / 地板 / 庭院这种同主题的，比全书乱抽难），
   同单元的不够再从全书补；去掉"包含关系"的词（warm 和 warm up、try 和 try your best 的意思孩子分不清） */
let TD_UNIT = null;
function tdUnitOf(w) {
  if (!TD_UNIT) {
    TD_UNIT = {};
    (typeof TD_BOOKS !== 'undefined' ? TD_BOOKS : []).forEach(b => (b.units || []).forEach(u => (u.words || []).forEach(x => { if (x && x.w) TD_UNIT[x.w] = u.id; })));
  }
  return TD_UNIT[w];
}
function meaningCard(w, type, listen) {
  const all = tdWords(), unit = tdUnitOf(w.w);
  const seen = new Set([w.zh]), opts = [{ t: w.zh, ok: true }];
  const take = (list, until) => { for (const d of list) { if (opts.length >= until) return; if (seen.has(d.zh) || d.w === w.w || d.w.includes(w.w) || w.w.includes(d.w)) continue; seen.add(d.zh); opts.push({ t: d.zh, ok: false }); } };
  const same = shuffle(all.filter(d => tdUnitOf(d.w) === unit));
  take(same, 3);          /* 同单元挑两个 */
  take(shuffle(all), 4);  /* 再从别的单元补一个 */
  take(same, 4);          /* 同单元不够两个也没关系，能凑齐四个就行 */
  if (opts.length < 4) return null;
  return { stem: listen ? '' : w.w, stemKind: listen ? 'listen' : 'word', opts: shuffle(opts),
    tip: `${w.w} 的意思是「${w.zh}」。`, speak: w.w, judge: false, type };
}
/* 看词选义 / 听音选义。avoid 是本局出过的单词，同一局尽量不重复 */
function enMeaningCard(listen, avoid) {
  const w = enPick(avoid, x => !/!/.test(x.w));
  if (!w) return null;
  const c = meaningCard(w, listen ? '听音选义' : '看词选义', listen);
  if (c) avoid.add(w.w);
  return c;
}
/* KET 对话题：整段对话挖空一句（和 KET 补全对话模块同一种题，搬进远征当错题来袭） */
function ketCard(d) {
  const stem = d.lines.map((ln, i) => (i === d.miss ? `${ln.who}: ＿＿＿＿＿` : `${ln.who}: ${ln.t}`)).join('\n');
  return { stem, stemKind: 'sentence', speak: null, judge: false, type: 'KET对话', tip: d.tip || '',
    opts: shuffle([{ t: d.answer, ok: true }].concat((d.opts || []).map(t => ({ t, ok: false })))) };
}
/* 中→英：错误选项挑拼写相近的词，并告诉他那个词的意思 */
function enZhCardX(w, all) {
  const seen = new Set([w.w]), decoys = [];
  const fits = d => d.w !== w.w && d.zh !== w.zh && !d.w.includes(w.w) && !w.w.includes(d.w);
  const take = list => { for (const d of list) { if (decoys.length >= 3) return; if (!seen.has(d.w) && fits(d)) { seen.add(d.w); decoys.push(d); } } };
  take(shuffle(all.filter(d => d.w[0].toLowerCase() === w.w[0].toLowerCase())));
  take(shuffle(all.filter(d => Math.abs(d.w.length - w.w.length) <= 1)));
  take(shuffle(all));
  if (decoys.length < 3) return null;
  return { stem: `「${w.zh}」用英语怎么说？`, stemKind: 'sentence', judge: false, type: '中→英', speak: null,
    opts: shuffle([{ t: w.w, ok: true }].concat(decoys.map(d => ({ t: d.w, ok: false, why: `${d.w} 的意思是「${d.zh}」` })))),
    tip: `「${w.zh}」就是 ${w.w}。` };
}
/* 语境选词：句子挖一个空，选最合适的词（题库在 data-exped.js，逐句手工核对过只有一个答案说得通） */
function enContextCard(avoid) {
  if (typeof EXPED_EN_CONTEXT === 'undefined' || !EXPED_EN_CONTEXT.length) return null;
  const rest = EXPED_EN_CONTEXT.filter(x => x && x.w && x.s && !avoid.has(x.w));
  const x = pickOne(rest.length ? rest : EXPED_EN_CONTEXT);
  if (!x) return null;
  avoid.add(x.w);
  const w = tdWords().find(d => d.w === x.w);
  const opts = shuffle([{ t: x.w, ok: true }].concat((x.opts || []).map(o => ({ t: o, ok: false }))));
  if (opts.length !== 4) return null;
  return { stem: x.s.replace('___', '＿＿＿'), stemKind: 'sentence', opts, speak: null, judge: false, type: '语境选词',
    tip: `填 ${x.w}（${w ? w.zh : ''}）。整句：${x.s.replace('___', x.w)}` };
}
/* 从当前册里挑一个本局还没出过的词 */
function enPick(avoid, pred) {
  const all = tdWords().filter(pred);
  const rest = all.filter(x => !avoid.has(x.w));
  return pickOne(rest.length ? rest : all) || null;
}

/* ============================================================
 * 古文字词（语文大陆三档题型）：《某篇》里「某字」是什么意思？
 * 题库在 data-exped.js（EXPED_GUWEN_WORDS），干扰项是逐题手配的。
 * （一开始试过从每篇的字词卡里随机抽意思当干扰项，抽出来的八竿子打不着——「恭勤」配"各位哥哥"，
 *   孩子靠排除就能选出来，练不到东西，所以改成手配。）
 * ============================================================ */
function guwenWordCard(avoid) {
  if (typeof EXPED_GUWEN_WORDS === 'undefined' || !EXPED_GUWEN_WORDS.length) return null;
  const rest = EXPED_GUWEN_WORDS.filter(x => x && x.t && x.w && x.a && !avoid.has(x.t + '|' + x.w));
  const x = pickOne(rest.length ? rest : EXPED_GUWEN_WORDS);
  if (!x || !Array.isArray(x.d) || x.d.length !== 3) return null;
  const opts = shuffle([{ t: x.a, ok: true }].concat(x.d.map(t => ({ t, ok: false }))));
  if (new Set(opts.map(o => o.t)).size !== 4) return null;
  avoid.add(x.t + '|' + x.w);
  return { stem: x.q || `《${x.t}》里「${x.w}」是什么意思？`, stemKind: 'sentence', opts,
    tip: `「${x.w}」在这里是「${x.a}」的意思。`, speak: null, judge: false, type: '古文字词' };
}

/* 题型 → 出题函数。参数 avoid 是本局已出过的题（各题型自己往里加） */
const typed = (c, type) => (c ? Object.assign(c, { judge: !!c.judge, type }) : null);
function retryMake(make) { for (let i = 0; i < 8; i++) { const q = make(); if (q) return q; } return null; }
const TYPE_MAKE = {
  '看词选义': a => enMeaningCard(false, a),
  '听音选义': a => enMeaningCard(true, a),
  '中→英': a => { const w = enPick(a, x => !/!/.test(x.w)); if (!w) return null; const c = enZhCardX(w, tdWords()); if (c) a.add(w.w); return c; },
  '补全单词': a => {
    for (let i = 0; i < 6; i++) {
      const w = enPick(a, x => /^[a-zA-Z]{4,}$/.test(x.w));
      if (!w) return null;
      const c = enFillCard(w);
      if (c) { a.add(w.w); return c; }
    }
    return null;
  },
  '语境选词': a => enContextCard(a),
  '字形辨析': a => cnBankCard(typeof CN_TRAPS !== 'undefined' ? CN_TRAPS : null, '字形辨析', a),
  '词语运用': a => cnBankCard(typeof CN_WORDFIT !== 'undefined' ? CN_WORDFIT : null, '词语运用', a),
  '成语': a => mixIdiom(a),
  '诗句理解': a => mixPoemUnderstand(a),
  '作者': a => mixPoemAuthor(a),
  '五言接龙': a => poemCard(5, a),
  '七言接龙': a => poemCard(7, a),
  '古文字词': a => guwenWordCard(a),
  /* 程序生成的题偶尔配不齐四个选项（答案太小、错法撞车），多试几次 */
  '口算': () => typed(mathQuestion(1), '口算'),
  '竖式应用': () => typed(mathQuestion(2), '竖式应用'),
  '两步应用': () => typed(mathQuestion(3), '两步应用'),
  '挑战口算': () => typed(retryMake(() => mixCalc()), '挑战口算'),
  '找错': () => typed(mixFindError(), '找错'),
  '知识点': a => mixMathKp(a),
  '判断': a => typed(sciQuestion(1, a), '判断'),
  '四选一': a => typed(sciQuestion(2, a), '四选一'),
  '拔高': a => mixSciBoost(a),
};

/* ============================================================
 * 数学题：题干和答案来自数学星系 / 练习场 / 应用题专项的出题器，这里做两件事——
 *   1. 按波次选题型（分档见 makeQuestion 上面）；
 *   2. 把"答案是一个数"的题配成四选一：先放进出题器给的典型错法 wrong
 *      （两步应用题的第一个就是"只算一步"的那个结果），不够再用近似值补。
 * ============================================================ */
/* 正确答案 + 典型错法 + 近似值 = 四个不重复的非负整数；配不齐返回 null */
function numOpts(ans, wrong) {
  const seen = new Set([ans]), opts = [{ t: String(ans), ok: true }];
  const add = v => {
    if (opts.length >= 4 || !Number.isFinite(v) || v < 0 || Math.round(v) !== v || seen.has(v)) return;
    seen.add(v);
    opts.push({ t: String(v), ok: false });
  };
  (wrong || []).forEach(add);
  let guard = 0;
  while (opts.length < 4 && guard++ < 200) {
    const mode = Math.random();
    let d;
    if (mode < 0.45) d = ans + (1 + Math.floor(Math.random() * 12)) * (Math.random() < 0.5 ? -1 : 1);
    else if (mode < 0.75 && ans >= 100) d = ans + (10 + Math.floor(Math.random() * 90)) * (Math.random() < 0.5 ? -1 : 1);
    else d = ans + Math.max(1, Math.round(ans * 0.1)) * (Math.random() < 0.5 ? -1 : 1);
    add(d);
  }
  return opts.length === 4 ? shuffle(opts) : null;
}

/* 出题器的一套题 → 题卡。第一个典型错法恰好等于正确答案时（题目本身就退化了）换一道 */
function fromGen(g, stemKind) {
  if (!g || !Array.isArray(g.wrong) || g.wrong[0] === g.ans) return null;
  const opts = numOpts(g.ans, g.wrong);
  if (!opts) return null;
  return { stem: g.text, stemKind, opts, tip: g.tip, speak: null };
}

/* 口算的分步讲解：出题器只给算式和答案，这里按位值拆开写一步怎么算 */
function calcTip(q, ans) {
  const m = /^(\d+) ([+−×÷]) (\d+)$/.exec(q);
  if (!m) return `${q} = ${ans}`;
  const x = +m[1], y = +m[3], op = m[2];
  const parts = n => [1000, 100, 10, 1].map(p => Math.floor(n / p) % 10 * p).filter(v => v > 0);
  if (op === '+' || op === '−') {
    let cur = x;
    const steps = [];
    parts(y).forEach(v => { steps.push(`${cur} ${op} ${v} = ${op === '+' ? cur + v : cur - v}`); cur = op === '+' ? cur + v : cur - v; });
    return steps.join('，');
  }
  if (op === '×') {
    if (y % 10 === 0) return `${x} × ${y / 10} = ${x * y / 10}，再乘 10 = ${x * y}`;
    const ps = parts(x), prods = ps.map(p => p * y);
    if (ps.length === 1) return `${x} × ${y} = ${x * y}`;
    return ps.map((p, i) => `${p} × ${y} = ${prods[i]}`).join('，') + `，${prods.join(' + ')} = ${x * y}`;
  }
  if (y % 10 === 0) return `${x} ÷ ${y / 10} = ${x * 10 / y}，再 ÷ 10 = ${ans}`;
  const ps = parts(ans), prods = ps.map(p => y * p);
  if (ps.length === 1) return `${y} × ${ans} = ${x}，所以 ${x} ÷ ${y} = ${ans}`;
  return ps.map((p, i) => `${y} × ${p} = ${prods[i]}`).join('，') + `，${prods.join(' + ')} = ${x}，所以 ${x} ÷ ${y} = ${ans}`;
}

function calcQuestion() {
  if (typeof MathSprint === 'undefined') return null;
  const saved = MathSprint.level;
  MathSprint.level = 2;                 /* 口算固定核心档，不跟数学星系里选的档位走 */
  let g = null, vals = null;
  try { g = MathSprint.gen(); vals = MathSprint.options(g.a); } finally { MathSprint.level = saved; }
  if (!Array.isArray(vals) || vals.length !== 4) return null;
  return { stem: g.q, stemKind: 'calc', opts: vals.map(v => ({ t: String(v), ok: v === g.a })), tip: calcTip(g.q, g.a), speak: null };
}

/* 竖式题的分步讲解：练习场给的是一道横式和答案，这里补成竖式的过程（乘法两次部分积相加 / 除法逐位试商） */
function verticalTip(text, ans) {
  const m = /^(\d+) ([×÷]) (\d+)$/.exec(text);
  if (!m) return `${text} = ${ans}`;
  const a = +m[1], b = +m[3];
  if (m[2] === '×') {
    const hi = Math.floor(b / 10) * 10, lo = b % 10;
    if (hi && lo) return `${a} × ${lo} = ${a * lo}，${a} × ${hi} = ${a * hi}，两次乘得的数加起来：${a * lo} + ${a * hi} = ${a * b}`;
    return `${a} × ${b} = ${a * b}`;
  }
  const steps = [];
  let rem = 0, started = false;
  String(a).split('').forEach((d, i) => {
    const cur = rem * 10 + +d, qd = Math.floor(cur / b);
    rem = cur - qd * b;
    if (!started && qd === 0) return;                    /* 前几位不够除，商的 0 不写（余数要带着往下走） */
    started = true;
    steps.push(`${steps.length ? '落下一位得 ' : `先用前 ${i + 1} 位：`}${cur} ÷ ${b} 商 ${qd}，${qd} × ${b} = ${qd * b}，余 ${rem}`);
  });
  return steps.join('；') + `；商是 ${ans}`;
}

function drillQuestion() {
  if (typeof MathDrill === 'undefined') return null;
  /* 限定题型靠参数：不含两步应用题（那是首领波的） */
  const g = MathDrill.gen(['mul', 'div', 'unit', 'peri', 'area', 'app-price', 'app-qty', 'app-speed', 'app-times']) || {};
  if (!/^用竖式算：/.test(g.text || '')) return fromGen(g, 'sentence');
  /* 竖式题只留算式（"用竖式算："对选择题没意义），用大号字，讲解换成竖式过程 */
  const expr = g.text.slice('用竖式算：'.length);
  return fromGen(Object.assign({}, g, { text: expr, tip: verticalTip(expr, g.ans) }), 'calc');
}

function app2Question() {
  if (typeof MathDrill === 'undefined') return null;
  return fromGen(MathDrill.genApp2(), 'sentence');
}

function mathQuestion(tier) {
  const make = tier === 1 ? calcQuestion : tier === 2 ? drillQuestion : app2Question;
  for (let i = 0; i < 8; i++) {         /* 偶尔配不齐四个选项（答案太小、错法撞车）就换一道 */
    const q = make();
    if (q) return q;
  }
  return null;
}

/* ============================================================
 * 科学题：题库就是科学星系那份（data-science.js，每课 qs 里是 choice / judge / cloze / steps）
 *   tier 1（第 1~2 波）  判断题：对 / 错两个大按钮
 *   tier 2（第 3~4 波）  四选一（选择 + 选词填空）
 *   tier 3（首领波）     四选一
 * 先出孩子在科学星系做过的课；做过的课在这一档没题了，才用没做过的课补。
 * avoid 是本局已经出过的题号集合：同一局不重复，全都出过了才允许重复。
 * ============================================================ */
function sciBank() {
  if (typeof SCIENCE_DATA === 'undefined') return null;
  const done = ((Store.state.subjects || {}).science || {}).done || {};
  const learned = [], fresh = [];
  SCIENCE_DATA.units.forEach(u => (u.lessons || []).forEach(l => {
    (l.qs || []).forEach((q, i) => {
      if (!q || q.kind === 'steps' || !q.q || !q.tip) return;      /* 步骤排序题不适合题卡 */
      (done[l.id] ? learned : fresh).push({ q, key: `${l.id}#${i}` });
    });
  }));
  return { learned, fresh };
}

function sciQuestion(tier, avoid) {
  const bank = sciBank();
  if (!bank) return null;
  const judge = tier === 1;
  const fits = it => (it.q.kind === 'judge') === judge;
  const pick = list => (list.length ? list[Math.floor(Math.random() * list.length)] : null);
  for (let i = 0; i < 8; i++) {
    /* 做过的课（没出过）→ 没做过的课（没出过）→ 全出过了就允许重复 */
    const it = pick(bank.learned.filter(x => fits(x) && !avoid.has(x.key)))
      || pick(bank.fresh.filter(x => fits(x) && !avoid.has(x.key)))
      || pick(bank.learned.filter(fits)) || pick(bank.fresh.filter(fits));
    if (!it) return null;
    avoid.add(it.key);
    const q = it.q;
    if (judge) return { stem: q.q, stemKind: 'sentence', judge: true, opts: [{ t: '对', ok: q.ans === true }, { t: '错', ok: q.ans !== true }], tip: q.tip, speak: null };
    if (!Array.isArray(q.opts) || q.opts.length !== 4 || typeof q.ans !== 'number') continue;   /* 数据不全的题这一局跳过 */
    return { stem: q.q, stemKind: 'sentence', opts: shuffle(q.opts.map((t, j) => ({ t, ok: j === q.ans }))), tip: q.tip, speak: null };
  }
  return null;
}

/* ============================================================
 * 群英台地（四科混合拔高）
 *   波间 4 题：数学、语文、英语、科学各一道，顺序每关打乱；首领 3 题。
 *   每科几种题型轮换，题卡抬头写"科目 · 题型"。
 *   错误选项按真实错因编：程序生成的题每个错误选项带 why（"选了这个为什么错"）；
 *   选错后卡上先写 why，再写正确思路。题库里现成的题只有 tip。
 *   avoid 是本局已出过的题（题干），同一局不重复。
 * ============================================================ */
const pickOne = arr => (arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : null);
const rInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* 题库里现成的四选一 / 判断题 → 题卡 */
function bankCard(b, subj, type) {
  if (!b || !b.q || !b.tip) return null;
  if (b.kind === 'judge' || typeof b.ans === 'boolean') {
    return { stem: b.q, stemKind: 'sentence', judge: true, subj, type, tip: b.tip, speak: null,
      opts: [{ t: '对', ok: b.ans === true }, { t: '错', ok: b.ans !== true }] };
  }
  if (!Array.isArray(b.opts) || b.opts.length !== 4 || !(b.ans >= 0 && b.ans < 4)) return null;
  return { stem: b.q, stemKind: 'sentence', judge: false, subj, type, tip: b.tip, speak: null,
    opts: shuffle(b.opts.map((t, i) => ({ t, ok: i === b.ans }))) };
}

/* 孩子学过的诗：四上 + 四下 + 已点亮的必背榜（和语文大陆的出题池一致） */
function learnedPoems() {
  let lit = {};
  try { lit = (Store.state.chinese && Store.state.chinese.stars) || {}; } catch (e) { lit = {}; }
  const out = [];
  const add = list => (Array.isArray(list) ? list : []).forEach(p => { if (p && p.title && Array.isArray(p.lines)) out.push(p); });
  add(typeof CN_POEMS !== 'undefined' ? CN_POEMS : null);
  add(typeof CN_POEMS_NEXT !== 'undefined' ? CN_POEMS_NEXT : null);
  add((typeof CN_POEMS_EXTRA !== 'undefined' && Array.isArray(CN_POEMS_EXTRA)) ? CN_POEMS_EXTRA.filter(p => p && lit[p.id]) : null);
  return out;
}

/* ---- 数学 ---- */
/* 四上知识点题（题库现成） */
function mixMathKp(avoid) {
  if (typeof MATH_KP_DATA === 'undefined') return null;
  const pool = [], all = [];
  (MATH_KP_DATA.units || []).forEach(u => (u.lessons || []).forEach(l => (l.qs || []).forEach(q => {
    if (q && q.kind !== 'steps' && q.q) { all.push(q); if (!avoid.has(q.q)) pool.push(q); }
  })));
  const q = pickOne(pool) || pickOne(all);
  if (!q) return null;
  const c = bankCard(q, '数学', '知识点');
  if (c) avoid.add(q.q);
  return c;
}

/* 正确答案 + 三种真实错算（各带原因）。错算的结果撞在一起、凑不满四个就返回空，让调用方换一题 */
function calcOpts(val, wrong, subj, type, tip, extra) {
  const seen = new Set([val]), opts = [{ t: String(val), ok: true }];
  const add = (v, why) => {
    if (opts.length >= 4 || !Number.isFinite(v) || v < 0 || seen.has(v)) return;
    seen.add(v);
    opts.push({ t: String(v), ok: false, why });
  };
  wrong.forEach(w => add(w[0], w[1]));
  if (opts.length < 4) return null;
  return Object.assign({ stemKind: 'calc', judge: false, subj, type, tip, speak: null, opts: shuffle(opts) }, extra || {});
}

/* 挑战档口算：两步混合运算、两位数 × 两位数。
 * 每道题配三种真实错算，每个错误选项的数都是按它写的那句话真的算错会得到的数：
 *   ① 只算了第一步就停了  ② 先算了后面一步（运算顺序错）或看错符号  ③ 进退位出错 / 漏乘 */
function mixCalc() {
  const t = pickOne(['mix', 'mix2', 'mix3', 'mul22']);
  let expr, val, first, second, wrong;
  if (t === 'mix') {                              /* x × y + z */
    const x = rInt(12, 25), y = rInt(3, 6), z = rInt(10, Math.min(90, x * y - 10));
    first = `${x} × ${y} = ${x * y}`; second = `${x * y} + ${z} = ${x * y + z}`;
    expr = `${x} × ${y} + ${z}`; val = x * y + z;
    wrong = [[x * y, `只算了 ${x} × ${y} 就停了，忘了再加 ${z}`],
      [x * (y + z), `先算了 ${y} + ${z}，算成了 ${x} × ${y + z}。有乘有加，要先算乘法`],
      [x * y - z, `把加号看成了减号，算成了 ${x} × ${y} − ${z}`]];
  } else if (t === 'mix2') {                      /* (y × c) ÷ y − z */
    /* c 取 (y − z) 的倍数：这样"先算减法"的错法 (y × c) ÷ (y − z) 正好除得尽，是个真的会算出来的数 */
    const y = rInt(4, 9), z = rInt(2, y - 2), d = y - z;
    const m = rInt(Math.ceil((z + 10) / d), Math.floor(40 / d)), c = d * m;
    first = `${y * c} ÷ ${y} = ${c}`; second = `${c} − ${z} = ${c - z}`;
    expr = `${y * c} ÷ ${y} − ${z}`; val = c - z;
    wrong = [[c, `只算了 ${y * c} ÷ ${y} 就停了，忘了再减 ${z}`],
      [y * m, `先算了后面的减法，算成了 ${y * c} ÷ ${y - z}。有除有减，要先算除法`],
      [c + z, `把减号看成了加号，算成了 ${c} + ${z}`]];
  } else if (t === 'mix3') {                      /* x + y − z（x、y 个位都 ≥ 5：第一步一定进位） */
    const a = rInt(1, 8), c = rInt(1, 7), b = rInt(0, 9);
    let d = rInt(0, 9);
    if (b + d === 9) d = (d + 1) % 10;            /* 十位上两个数相加正好是 9 的话，少进一位差的是 90 不是 10，避开 */
    const x = a * 100 + b * 10 + rInt(5, 9), y = c * 100 + d * 10 + rInt(5, 9), z = rInt(100, Math.max(110, Math.min(690, x + y - 20)));
    first = `${x} + ${y} = ${x + y}`; second = `${x + y} − ${z} = ${x + y - z}`;
    expr = `${x} + ${y} − ${z}`; val = x + y - z;
    wrong = [[x + y, `只算了 ${x} + ${y} 就停了，忘了再减 ${z}`],
      [x + y + z, `把减号看成了加号，算成了 ${x} + ${y} + ${z}`],
      [val - 10, `第一步个位相加满十，忘了向十位进一，把 ${x} + ${y} 算成了 ${x + y - 10}`]];
  } else {                                        /* x × y（两位数 × 两位数） */
    const x = rInt(21, 89), y = pickOne([11, 12, 15, 21, 25]), tens = Math.floor(y / 10) * 10;
    first = `${x} × ${y % 10} = ${x * (y % 10)}`; second = `${x} × ${tens} = ${x * tens}，两次的得数加起来是 ${x * y}`;
    expr = `${x} × ${y}`; val = x * y;
    wrong = [[x * (y % 10), `只乘了个位：算了 ${x} × ${y % 10}，忘了再乘十位上的 ${tens / 10}`],
      [x * y - x * 9 * Math.floor(y / 10), `乘十位上的 ${tens / 10} 时，得数忘记退一位（少写了一个 0）`],
      [x * (y + 1), `把 ${y} 看成了 ${y + 1}，算成了 ${x} × ${y + 1}`]];
  }
  return calcOpts(val, wrong, '数学', '口算', `先算 ${first}，再算 ${second}`,
    { stem: expr, remake: () => mixCalc() });
}

/* 找错题：四道一步算式里只有一道算错了，把它找出来（错因是按算法真实构造的） */
function mixFindError() {
  const one = t => {
    if (t === 'add') {                            /* 个位相加满十，忘了向十位进一 → 少 10 */
      const a = rInt(15, 89) * 10 + rInt(5, 9), b = rInt(12, 78) * 10 + rInt(5, 9);
      return { e: `${a} + ${b}`, v: a + b, wv: a + b - 10, why: '个位相加满十，忘了向十位进一' };
    }
    if (t === 'sub') {                            /* 个位向十位借了 1，算十位时忘了减 → 多 10 */
      const a = rInt(30, 95) * 10 + rInt(0, 4), b = rInt(11, Math.floor(a / 10) - 6) * 10 + rInt(5, 9);
      return { e: `${a} − ${b}`, v: a - b, wv: a - b + 10, why: '个位向十位借了 1，算十位时忘了减去这个 1' };
    }
    if (t === 'mul') {                            /* 把一位数的乘数看大了 1 */
      const a = rInt(102, 399), b = rInt(3, 8);
      return { e: `${a} × ${b}`, v: a * b, wv: a * (b + 1), why: `把 ${b} 看成了 ${b + 1}` };
    }
    if (t === 'mulT') {                           /* 整十数看大了 10 */
      const a = rInt(21, 89), b = pickOne([20, 30, 40, 50]);
      return { e: `${a} × ${b}`, v: a * b, wv: a * (b + 10), why: `把 ${b} 看成了 ${b + 10}` };
    }
    const y = rInt(3, 9), c = rInt(15, 60);       /* 商多了 10 */
    return { e: `${y * c} ÷ ${y}`, v: c, wv: c + 10, why: '商多算了 10' };
  };
  const types = shuffle(['add', 'sub', 'mul', 'mulT', 'div']).slice(0, 4);
  const items = types.map(one), bad = rInt(0, 3);
  const opts = items.map((it, i) => ({ t: `${it.e} = ${i === bad ? it.wv : it.v}`, ok: i === bad, why: i === bad ? '' : `这道题算对了：${it.e} = ${it.v}` }));
  const b = items[bad];
  return { stem: '火眼金睛：下面四道题里，哪一道算错了？', stemKind: 'sentence', judge: false, subj: '数学', type: '找错', speak: null,
    opts: shuffle(opts), tip: `${b.e} 算错了：${b.why}。正确结果是 ${b.v}。`, remake: () => mixFindError() };
}

/* ---- 语文 ---- */
/* 诗句理解：考诗句里字词的意思（题库现成，只出学过的诗） */
function mixPoemUnderstand(avoid) {
  /* 题库里有些理解题写的是"这首诗…"，离开诗的页面就不知道是哪首 → 题干前面补上诗名。
     诗名里带着答案的（比如《风》的谜底是"风"）补不了，这种题在台地上不出 */
  const selfContained = u => /["“《]/.test(u.q);
  const pool = learnedPoems().filter(p => {
    const u = p.understand;
    if (!u || !u.q || !Array.isArray(u.opts) || !(u.ans >= 0 && u.ans < u.opts.length)) return false;
    return selfContained(u) || ![...String(u.opts[u.ans])].some(ch => p.title.includes(ch));
  });
  const p = pickOne(pool.filter(x => !avoid.has(x.understand.q))) || pickOne(pool);   /* 本局都出过了才允许重复 */
  if (!p) return null;
  const c = bankCard(p.understand, '语文', '诗句理解');
  if (!c) return null;
  avoid.add(p.understand.q);
  if (!selfContained(p.understand)) c.stem = `《${p.title}》${/^(这首诗|诗中)/.test(p.understand.q) ? '' : '：'}${p.understand.q}`;
  c.tip = `${c.tip}（出自《${p.title}》）`;
  return c;
}
/* 七言接龙：和语文大陆首领波同一个出题器（讲解补上下一句，群英台地答错要写在卡上）。
   诗的句池里混着几句词（"醉里吴音相媚好"的下一句"白发谁家翁媪"是六个字），抽到就重抽 */
function mixPoemNext() {
  const len = s => [...String(s)].length;
  let q = null;
  for (let i = 0; i < 8; i++) {
    q = poemQuestion(7);
    if (q && len(q.stem) > 0 && q.opts.every(o => len(o.t) === 7)) break;
    q = null;
  }
  if (!q) return null;
  const right = q.opts.find(o => o.ok);
  return Object.assign(q, { judge: false, subj: '语文', type: '七言接龙', tip: `下一句是「${right ? right.t : ''}」（出自${q.tip}）` });
}
/* 成语解释（题库现成） */
function mixIdiom(avoid) {
  if (typeof CN_IDIOMS === 'undefined') return null;
  const b = pickOne(CN_IDIOMS.filter(x => x && x.q && !avoid.has(x.q))) || pickOne(CN_IDIOMS.filter(x => x && x.q));
  if (!b) return null;
  const c = bankCard(b, '语文', '成语');
  if (c) avoid.add(b.q);
  return c;
}
/* 作者与朝代：错误选项是别的诗人，并告诉他这位诗人写的是哪一首（佚名、民歌没有作者，不用） */
function mixPoemAuthor(avoid) {
  const poems = learnedPoems().filter(p => p.author && p.dynasty && !/佚名|民歌|无名/.test(p.author));
  const p = pickOne(poems.filter(x => !avoid.has(x.title))) || pickOne(poems);
  if (!p) return null;
  const byAuthor = {};
  poems.forEach(x => { if (!byAuthor[x.author]) byAuthor[x.author] = x.title; });
  const others = shuffle(Object.keys(byAuthor).filter(a => a !== p.author)).slice(0, 3);
  if (others.length < 3) return null;
  avoid.add(p.title);
  return { stem: `《${p.title}》的作者是谁？`, stemKind: 'sentence', judge: false, subj: '语文', type: '作者', speak: null,
    opts: shuffle([{ t: p.author, ok: true }].concat(others.map(a => ({ t: a, ok: false, why: `${a}写的是《${byAuthor[a]}》` })))),
    tip: `《${p.title}》是${p.dynasty}代诗人${p.author}写的。` };
}

/* ---- 英语（四上词汇，不出朗读，免得报答案） ---- */
function tdWords() {
  if (typeof TD_BOOKS === 'undefined' || !Array.isArray(TD_BOOKS)) return [];
  const cur = TD_BOOKS.filter(b => b.current);
  const src = cur.length ? cur : TD_BOOKS, all = [];
  src.forEach(b => (b.units || []).forEach(u => (u.words || []).forEach(w => { if (w && w.w && w.zh) all.push(w); })));
  return all;
}
/* 看中文选英文：错误选项挑拼写相近的词，并告诉他那个词的意思 */
function enZhCard(w, all) {
  const seen = new Set([w.w]), decoys = [];
  const take = list => list.forEach(d => { if (decoys.length < 3 && !seen.has(d.w) && d.zh !== w.zh) { seen.add(d.w); decoys.push(d); } });
  take(shuffle(all.filter(d => d.w[0].toLowerCase() === w.w[0].toLowerCase())));
  take(shuffle(all.filter(d => Math.abs(d.w.length - w.w.length) <= 1)));
  take(shuffle(all));
  if (decoys.length < 3) return null;
  return { stem: `「${w.zh}」用英语怎么说？`, stemKind: 'sentence', judge: false, subj: '英语', type: '中→英', speak: null,
    opts: shuffle([{ t: w.w, ok: true }].concat(decoys.map(d => ({ t: d.w, ok: false, why: `${d.w} 的意思是「${d.zh}」` })))),
    tip: `「${w.zh}」就是 ${w.w}。` };
}
function mixEnZh2En(avoid) {
  const all = tdWords().filter(x => !/\s/.test(x.w));
  const w = pickOne(all.filter(x => !avoid.has(x.w)));
  if (!w) return null;
  const c = enZhCard(w, all);
  if (!c) return null;
  avoid.add(w.w);
  /* 再考时换成"补全单词"（这个词没法挖字母就还用原问法） */
  return Object.assign(c, { remake: () => (/^[a-zA-Z]{4,}$/.test(w.w) && enFillCard(w)) || c });
}
/* 补全单词：单词中间少了两个字母，选出缺的字母 */
function enFillCard(w) {
  const i = 1 + Math.floor(Math.random() * (w.w.length - 3));      /* 保留首尾字母，挖掉中间相邻两个 */
  const pair = w.w.slice(i, i + 2), pre = w.w.slice(0, i), post = w.w.slice(i + 2);
  const all = tdWords().filter(x => /^[a-zA-Z]{4,}$/.test(x.w));
  const real = new Set(all.map(x => x.w));
  const seen = new Set([pair]), decoys = [];
  /* 填回去要是别的真单词（比如答案是 salt，干扰项拼出 sort），孩子会不服，这种不要 */
  const add = d => {
    if (d.length !== 2 || seen.has(d) || decoys.length >= 3 || real.has(pre + d + post)) return;
    seen.add(d); decoys.push(d);
  };
  for (let j = 1; j < w.w.length - 2; j++) if (j !== i) add(w.w.slice(j, j + 2));
  add(pair[1] + pair[0]);
  shuffle(all).some(x => {
    for (let j = 1; j < x.w.length - 2; j++) if (x.w[j] === pair[0] || x.w[j] === pair[1]) add(x.w.slice(j, j + 2));
    return decoys.length >= 3;
  });
  if (decoys.length < 3) return null;
  const spaced = pre.split('').join(' ') + ' ＿ ＿ ' + post.split('').join(' ');
  return { stem: `${spaced}　（${w.zh}）`, stemKind: 'sentence', judge: false, subj: '英语', type: '补全单词', speak: null,
    opts: shuffle([{ t: pair, ok: true }].concat(decoys.map(d => ({ t: d, ok: false, why: d === pair[1] + pair[0] ? '这两个字母写反了' : `放进 ${d} 拼不出「${w.zh}」这个单词` })))),
    tip: `正确拼写是 ${w.w.split('').join(' ')}，意思是「${w.zh}」。` };
}
function mixEnFill(avoid) {
  const w = pickOne(tdWords().filter(x => /^[a-zA-Z]{4,}$/.test(x.w) && !avoid.has(x.w)));
  if (!w) return null;
  const c = enFillCard(w);
  if (!c) return null;
  avoid.add(w.w);
  /* 再考时换成"看中文选英文" */
  return Object.assign(c, { remake: () => enZhCard(w, tdWords().filter(x => !/\s/.test(x.w))) || c });
}

/* ---- 科学：拔高题（题库现成，学过的课优先），每个错误选项带"为什么错" ---- */
function mixSciBoost(avoid) {
  if (typeof SCIENCE_BOOST === 'undefined' || !Array.isArray(SCIENCE_BOOST)) return null;
  let done = {};
  try { done = ((Store.state.subjects || {}).science || {}).done || {}; } catch (e) { done = {}; }
  const fresh = SCIENCE_BOOST.filter(x => x && !avoid.has(x.q));
  const q = pickOne(fresh.filter(x => done[x.lesson])) || pickOne(fresh) || pickOne(SCIENCE_BOOST);
  if (!q) return null;
  avoid.add(q.q);
  if (q.kind === 'judge') {
    return { stem: q.q, stemKind: 'sentence', judge: true, subj: '科学', type: '拔高', tip: q.tip, speak: null,
      opts: [{ t: '对', ok: q.ans === true, why: q.ans === true ? '' : q.why }, { t: '错', ok: q.ans !== true, why: q.ans !== true ? '' : q.why }] };
  }
  return { stem: q.q, stemKind: 'sentence', judge: false, subj: '科学', type: '拔高', tip: q.tip, speak: null,
    opts: shuffle(q.opts.map((t, i) => ({ t, ok: i === q.ans, why: i === q.ans ? '' : (q.why || [])[i] || '' }))) };
}

/* 每科的题型表；lastType 是这一科上一次出的题型，尽量不连着出同一种 */
const MIX_TYPES = {
  math: ['知识点', '口算', '找错'],
  cn: ['诗句理解', '七言接龙', '成语', '作者'],
  en: ['中→英', '补全单词'],
  sci: ['拔高'],
};
const MIX_MAKE = {
  '知识点': a => mixMathKp(a), '口算': () => mixCalc(), '找错': () => mixFindError(),
  '诗句理解': a => mixPoemUnderstand(a), '七言接龙': () => mixPoemNext(), '成语': a => mixIdiom(a), '作者': a => mixPoemAuthor(a),
  '中→英': a => mixEnZh2En(a), '补全单词': a => mixEnFill(a), '拔高': a => mixSciBoost(a),
};
/* 出一道这科的题。题型轮换：每种题型记着用过几次，优先出用得最少的那种（记在存档里，跨局也轮换）；
   lastType 是这科上一题的题型，尽量不连着出同一种 */
function mixMake(subj, avoid, lastType) {
  const all = MIX_TYPES[subj] || [];
  if (!all.length) return null;
  let use = {};
  try { use = Store.state.cinder.mixUse || (Store.state.cinder.mixUse = {}); } catch (e) { use = {}; }
  const key = t => `${subj}|${t}`;
  const cands = all.filter(t => t !== lastType);
  const pool = (cands.length ? cands : all).slice();
  for (let i = 0; i < 10 && pool.length; i++) {
    const lo = Math.min(...pool.map(t => use[key(t)] || 0));
    const t = pickOne(pool.filter(x => (use[key(x)] || 0) === lo));
    const q = MIX_MAKE[t](avoid);
    if (q) {
      use[key(t)] = (use[key(t)] || 0) + 1;
      Store.save && Store.save();
      return q;
    }
    pool.splice(pool.indexOf(t), 1);      /* 这种题型出不了（题用完了），换下一种 */
  }
  return null;
}

const CinderUI = {
  frame: null, win: null, G: null, raf: 0,
  qRoot: null, toastEl: null, btnSpark: null,
  land: null,
  level: 0,      /* 本局是第几关（从 0 数，和游戏本体的 G.level 一致） */
  lastWave: 0, lastPhase: '', asked: 0, ok: 0, miss: 0,
  pending: false, sparks: 0, sparkFuel: 0, bossLeft: 0,

  /* ---------- 存档 ---------- */
  st(landId) {
    const s = Store.state;
    if (!s.cinder) s.cinder = { plays: 0, wins: 0, best: 0, stars: {}, subj: {} };
    if (!s.cinder.subj) {
      /* 老档迁移：原来的平铺字段都是英语大陆的 */
      s.cinder.subj = { en: { plays: s.cinder.plays || 0, wins: s.cinder.wins || 0, best: s.cinder.best || 0 } };
    }
    const id = landId || (this.land && this.land.id) || 'en';
    if (!s.cinder.subj[id]) s.cinder.subj[id] = { plays: 0, wins: 0, best: 0 };
    const st = s.cinder.subj[id];
    /* 老档：以前"守住了"就是打完了第 1 关（那时一局只有第 1 关），算第 1 关已通过 */
    if (st.cleared === undefined) st.cleared = (st.wins || 0) > 0 ? 1 : 0;
    /* v53：自适应难度档（-1 / 0 / +1）和这片大陆的错题池 */
    if (typeof st.off !== 'number') st.off = 0;
    if (!Array.isArray(st.wrong)) st.wrong = [];
    return st;
  },

  /* 大陆卡上的进度：已征服 / 正在守第几关 / 最远打到第几波 */
  progress(st) {
    const c = st.cleared || 0;
    if (c >= LEVELS) return `🏆 已征服 · 可以重打任意一关`;
    return `${st.plays ? '正在守' : '点击开始守'}第 ${c + 1}/${LEVELS} 关${st.best ? ` · 最远第 ${st.best} 波` : ''}`;
  },

  /* ---------- 首页：大陆选择 ---------- */
  start() {
    setQuestSub('var(--cyan, #6ad0ff)');
    showScreen('quest');
    const root = $('#quest-root');
    root.innerHTML = '';
    root.appendChild(h('div', { class: 'card cd-home' },
      h('div', { class: 'math-head' },
        h('span', { class: 'math-emoji' }, '🔥'),
        h('div', { class: 'math-info' },
          h('div', { style: 'font-weight:800;font-size:18px' }, '信标远征'),
          h('div', { class: 'tiny' }, '五片大陆 · 四科 + 综合拔高 · 答题养塔')),
        h('button', { class: 'btn small', onclick: () => { Sound.tap(); this.howTo(this.land || LANDS[0]); } }, '❓玩法')),
      h('div', { class: 'cd-lands' }, LANDS.map((l, i) => {
        const card = this.landCard(l);
        if (i === LANDS.length - 1 && LANDS.length % 2) card.style.gridColumn = '1 / -1';
        return card;
      })),
      h('button', { class: 'btn', style: 'margin-top:12px;width:100%',
        onclick: () => { Sound.tap(); showScreen('home'); } }, '🏠 回首页')));
  },

  landCard(l) {
    const st = l.open ? this.st(l.id) : null;
    const full = l.open && Store.gameLeft('cinder') <= 0; /* 每日次数用完：大陆卡变淡，点了弹"明天再来" */
    return h('button', {
      class: 'cd-land' + (l.open ? ' on' : ' locked'),
      style: `--land:${l.color}` + (full ? ';opacity:.55' : ''),
      onclick: () => {
        if (!l.open) { Sound.tap(); toast(`${l.name} 还没开通～先把前面四片大陆守住吧`); return; }
        if (full) { Sound.tap(); return dailyFull('cinder', () => this.start()); }
        Sound.tap();
        this.land = l;
        this.howTo(l);
      },
    },
      h('div', { class: 'cd-land-e' }, l.emoji),
      h('div', { class: 'cd-land-n' }, l.name),
      h('div', { class: 'cd-land-t tiny' }, l.tag),
      h('div', { class: 'cd-land-s tiny' }, l.open
        ? (full ? dailyText('cinder') : `${this.progress(st)} · ${dailyText('cinder')}`)
        : '🔒 待开'));
  },

  howTo(l) {
    this.land = l;
    Sound.tap();
    const cleared = this.st(l.id).cleared || 0;
    const go = lv => close => { close(); this.play(l.id, lv); };
    showModal({
      title: `${l.emoji} ${l.name}`,
      build: c => c.appendChild(h('div', { style: 'text-align:left;line-height:1.95;font-size:15px' },
        l.how.map((t, i) => h('div', {}, `${i + 1}️⃣ ${t}`)),
        HOW_EXTRA.map((t, i) => h('div', {}, `${l.how.length + i + 1}️⃣ ${t}`)),
        h('div', { class: 'tiny', style: 'margin-top:6px' },
          `一共 ${LEVELS} 关，每关 ${WAVES} 波、换一块新地形，首领一关比一关强；三关都守住就征服这片大陆`,
          cleared ? `（已守住 ${cleared}/${LEVELS} 关）` : ''))),
      /* 默认进"还没守住的那一关"；三关都守过后可以挑任意一关重打 */
      actions: cleared >= LEVELS
        ? Array.from({ length: LEVELS }, (_, i) => ({ label: `▶ 第 ${i + 1} 关`, cls: i === LEVELS - 1 ? 'btn-main big' : 'big', onClick: go(i) }))
        : [{ label: `出发！第 ${Math.min(cleared, LEVELS - 1) + 1} 关`, cls: 'btn-main big', onClick: go(Math.min(cleared, LEVELS - 1)) }],
    });
  },

  /* ---------- 开局 ---------- */
  play(landId, level) {
    if (!Store.gameStart('cinder')) return dailyFull('cinder', () => this.start()); /* 每日次数到数：不开局 */
    this.teardown();
    const land = landOf(landId || (this.land && this.land.id));
    this.land = land;
    this.level = level || 0;
    this.sciAsked = new Set();           /* 科学题：本局已出过的题号，同一局不重复 */
    /* 群英台地：本关四科的出题顺序、本局答错的题（首领波再考）、本局已出过的题、各科上一题的题型 */
    this.mixPlan = null; this.mixWrong = []; this.mixAsked = new Set(); this.mixLast = {}; this.mixBossBag = null; this.askWave = 0; this.mixQuickN = 0;
    const st = this.st(land.id);
    st.plays = (st.plays || 0) + 1;
    Store.save && Store.save();

    setQuestSub(land.color);
    showScreen('quest');
    const root = $('#quest-root');
    root.innerHTML = '';
    document.body.classList.add('cd-playing');

    const wrap = h('div', { class: 'cd-full' });
    const frame = h('iframe', {
      class: 'cd-frame',
      /* biome、第几关、大陆名都走 hash（游戏只读 location.hash），?v= 用来破 CDN/缓存 */
      src: `vendor/cinderwatch/index.html?v=${typeof APP_VERSION !== 'undefined' ? APP_VERSION : '50'}`
        + `#biome=${land.biome}&level=${this.level}&name=${encodeURIComponent(land.gameName || land.name)}`,
      allow: 'autoplay',
      title: land.name,
    });
    wrap.appendChild(frame);
    root.appendChild(wrap);
    this.frame = frame;

    const overlay = h('div', { class: 'cd-overlay' });
    const qBox = h('div', { class: 'cd-qbox' });
    const toastEl = h('div', { class: 'cd-toast' });
    const quit = h('button', { class: 'btn small cd-quit', onclick: () => this.confirmQuit() }, '✖️');
    const spark = h('button', { class: 'cd-spark', onclick: () => this.castSpark() }, `✨ 火种 0/${SPARK_COST}`);
    this.btnSpark = spark;
    overlay.append(qBox, quit, spark, toastEl);
    wrap.appendChild(overlay);
    this.qRoot = qBox;
    this.toastEl = toastEl;

    frame.addEventListener('load', () => this.onFrameLoad());
    this.asked = 0; this.ok = 0; this.miss = 0;
    /* v53 新增的本局状态 */
    this.seen = new Set();                 /* 本局出过的题（出题器各自往里加，同一局尽量不重复） */
    this.typeN = {}; this.typeOff = {};    /* 每个位置出到第几种题型了；开局随机错开，每局顺序不同 */
    this.gameWrong = [];                   /* 本局答错的题：首领波先换着花样再考一次 */
    this.hot = 0; this.cold = 0;           /* 连对 / 连错：连对 3 题升一档，连错 2 题降一档 */
    this.cleared = 0;                      /* 这一局清掉的错题数 */
    this.quick = null;                     /* 正在显示的快问（没有就是 null） */
    this.quickOk = 0; this.quickStreak = 0; this.quickBest = 0; this.quickFuel = 0;
    this.bossPhase = '';                   /* 首领波：wait 等首领上路 → ask 连答三题 → done 可以出扫尾快问 */
    this._waveT0 = 0; this._nextQuick = 0; this._lastT = 0;
    this.lastWave = 0; this.lastPhase = '';
    this._lastSpawn = false; this._askedThisWave = false; this._defeated = false; this._won = false;
    this.pending = false; this.sparks = 0; this.sparkFuel = 0; this.bossLeft = 0;
    this.hint(`正在点亮${land.name}…`, 3000);
  },

  /* ---------- iframe 加载完成：接上战局 ---------- */
  onFrameLoad() {
    const tries = () => {
      if (!this.frame) return;
      try {
        const w = this.frame.contentWindow;
        if (w && w.__cw && w.__cw.G) {
          this.win = w;
          this.G = w.__cw.G;
          this.hint(`信标已点亮！第 ${(this.level || 0) + 1} 关 · 守住 ${WAVES} 波`, 2600);
          this.tick();
          return;
        }
      } catch (e) { /* 还没好 */ }
      this._frameT = setTimeout(tries, 200);
    };
    tries();
  },

  /* ---------- 主循环：盯波次，出题 ---------- */
  tick() {
    if (!this.win || !this.G) return;
    const sess = this.G;
    const step = () => {
      if (!this.win || this.G !== sess) return;
      this.raf = requestAnimationFrame(step);
      this.watch();
    };
    this.raf = requestAnimationFrame(step);
  },

  /* 每帧看一眼战局：波次、出题时机、通关/失败。单独成一个方法，自动化测试可以直接调 */
  watch() {
    if (!this.win || !this.G) return;
    const G = this.G;
    /* 波次判定不能用 phase：phase 只在关卡之间变（play/clear/crumble/rise），
       同一关里 5 个波次全程都是 'play'。改用 k 和 spawning。 */
    const k = G.k || 0;
    const spawning = !!G.spawning;
    if (k !== this.lastWave) {
      this.lastWave = k;
      this._askedThisWave = false;      /* 新的一波，允许再出一次题 */
      if (k > 0) this.onWaveStart(k);
    }
    /* 出题时机：下一波即将开始前的空档（nextIn 掉到 3 秒以内）。
       不能只看 spawning=false：那时怪才刚放完、还在路上，弹题会打断战斗。 */
    const gap = !spawning && G.nextIn > 0 && G.nextIn <= 3.0;
    if (gap && k > 0 && !this._askedThisWave) {
      /* 快问还没收掉就到了波尾：先把游戏停住，等快问答完（或超时）再出波尾题——不然这道波尾题会被快问挡掉 */
      if (this.quick) { this.quick.defer = true; G.paused = true; return this.tickQuick(); }
      this._askedThisWave = true;
      this.onWaveClear(k);
    }
    if (!this._lastSpawn && spawning) this._askedThisWave = false;
    this._lastSpawn = spawning;
    if (G.phase === 'defeat' && !this._defeated) { this._defeated = true; this.onDefeat(); }
    /* 通关结算（一关一局）：游戏本体打完本关首领会自动换地形进下一关，这里在它换之前结算掉 */
    if (G.phase === 'clear' && !this._won) { this._won = true; setTimeout(() => { if (this.win) this.gameOver(true); }, 2200); }
    if (this.btnSpark) this.syncSparkBtn();
    this.tickQuick();
    this.maybeQuick();
  },

  /* ---------- 快问（v53）：游戏不暂停、限时、只奖不罚 ---------- */
  /* 倒计时按真实时间走；游戏被暂停时（孩子按了暂停、或到了波尾等出题）倒计时也停住 */
  tickQuick() {
    const Q = this.quick;
    if (!Q) return;
    const now = performance.now(), dt = Math.min(0.25, (now - (this._lastT || now)) / 1000);
    this._lastT = now;
    /* 游戏被暂停时倒计时停住；但如果是"到了波尾、为了等这道快问才暂停的"，停留必须照走，否则两边互相等，卡死 */
    if (!this.G.paused || Q.defer) Q.left -= dt;
    if (Q.done) { if (Q.left <= 0) this.closeQuick(); return; }
    if (Q.bar) {
      Q.bar.style.width = Math.max(0, Q.left / Q.limit * 100) + '%';
      Q.bar.parentNode.classList.toggle('low', Q.left < Q.limit * 0.3);
    }
    if (Q.left <= 0) this.finishQuick(null, null);
  },
  /* 时机：普通波开打几秒后（怪已经在路上）就可以出，两道快问之间隔够 QUICK_GAP 秒，怪太少不出；
     首领波的三题答完后一直出到本关结算（扫尾连问）。首领波出题前不出，免得和削首领的题挤在一起 */
  maybeQuick() {
    if (!this.win || !this.G || this.pending || this.quick || this.G.phase !== 'play') return;
    const G = this.G, k = G.k || 0;
    if (G.t < this._nextQuick) return;
    const alive = (G.mons || []).filter(m => !m.dead && m.hp > 0);
    if (G.bossWave) {
      if (this.bossPhase !== 'done' || !alive.length) return;
      return this.startQuick('tail');
    }
    if (!k || G.t - this._waveT0 < QUICK_DELAY) return;
    if (alive.filter(m => !(m.def && m.def.boss)).length < 2) return;
    this.startQuick('wave');
  },
  startQuick(origin) {
    if (!this.win || !this.qRoot || this.pending || this.quick) return;
    const q = this.makeCard('quick');
    if (!q) return;
    /* 小紫人伙伴的天赋「星云缓流」给快问倒计时加秒（ui-pets.js）；没带它是 0 */
    const bonus = (typeof PetExtra !== 'undefined') ? PetExtra.quickBonus() : 0;
    const limit = (QUICK_TIME[this.tier()] || 10) + bonus;
    const card = this.buildCard(q, 'quick');
    if (bonus) card.insertBefore(h('div', { class: 'tiny', style: 'text-align:left;color:#c9b6ff' }, `🌀 星云缓流：倒计时 +${bonus} 秒`), card.children[1] || null);
    const bar = h('i');
    card.insertBefore(h('div', { class: 'cd-qtimer' }, bar), card.children[1] || null);
    this.qRoot.innerHTML = '';
    this.qRoot.appendChild(card);
    this.quick = { q, origin, card, bar, limit, left: limit, done: false, defer: false };
    if (q.speak) Sound.speakWord(q.speak);
  },
  /* o 为 null 是超时。答对：支援炮火打最靠前的怪（剩的时间过半算"手速快"，多打一只）+ 金币 */
  finishQuick(o, btn) {
    const Q = this.quick;
    if (!Q || Q.done || !this.win) return;
    Q.done = true;
    const q = Q.q, card = Q.card;
    card.querySelectorAll('.cd-qopt').forEach(b => { b.disabled = true; });
    const right = card.querySelector('.cd-qopt[data-ok="1"]');
    if (o && o.ok) {
      Sound.correct();
      btn.classList.add('right');
      const fast = Q.left >= Q.limit * 0.5;
      const n = this.strike(fast ? 2 : 1);
      this.G.gold += 15;
      this.quickOk++;
      this.quickStreak++;
      this.quickBest = Math.max(this.quickBest, this.quickStreak);
      /* 快问的火种攒得慢：答对 QUICK_FUEL 道才顶 1 个火种 */
      this.quickFuel++;
      const gotSpark = this.quickFuel >= QUICK_FUEL ? (this.quickFuel = 0, this.addFuel()) : false;
      this.syncSparkBtn();
      const said = this.noteResult(true);       /* 升降档的提示优先，别被下面那句盖掉 */
      Q.left = 0.9;
      card.classList.add('good');
      if (!said) this.hint(n ? `⚡ 支援炮火！打掉 ${n} 只${gotSpark ? ' · ✨ 星火到手' : fast ? ' · 手速真快' : ''}`
        : `✅ 答对！${gotSpark ? '✨ 星火到手 · ' : ''}+15 金币`, 1800);
    } else {
      if (o) { Sound.wrong(); btn.classList.add('wrong'); }
      if (right) right.classList.add('right');
      this.quickStreak = 0;
      const said = this.noteResult(false);      /* 降档提示优先 */
      this.rememberWrong(q);
      Q.left = 2.4;
      card.classList.add('bad');
      const tip = h('div', { class: 'cd-qtip' }, o ? `再想想～ 答案：${right ? right.textContent : ''}${q.tip ? ' · ' + q.tip : ''}`
        : `时间到～ 答案：${right ? right.textContent : ''}${q.tip ? ' · ' + q.tip : ''}`);
      card.appendChild(tip);
      if (!said) this.hint(o ? '差一点！游戏没停，接着来' : '时间到！游戏没停，接着来', 1600);
    }
  },
  /* 快问收掉：如果是因为到了波尾才停住游戏的，这里接着出波尾题 */
  closeQuick() {
    const Q = this.quick;
    if (!Q) return;
    this.quick = null;
    if (this.qRoot) this.qRoot.innerHTML = '';
    /* 扫尾快问一道接一道；普通波里的快问隔久一点，留出看塔防的时间 */
    this._nextQuick = ((this.G && this.G.t) || 0) + (Q.origin === 'tail' ? 1.5 : QUICK_GAP);
    if (Q.defer && this.win && this.G) {
      this._askedThisWave = true;
      this.askWave = this.G.k || 0;
      this.askQuestion('wave');                               /* 游戏本来就已经暂停，题目接上就行 */
    }
  },
  /* 支援炮火：打最靠前的 n 只怪（普通怪直接打掉，首领削 12% 血）。返回打中几只 */
  strike(n) {
    let hit = 0;
    try {
      const w = this.win, G = this.G;
      const alive = (G.mons || []).filter(m => !m.dead && m.hp > 0).sort((a, b) => (b.s || 0) - (a.s || 0));
      for (const m of alive) {
        if (hit >= n) break;
        const boss = !!(m.def && m.def.boss);
        w.__cw.hitMonster(m, boss ? m.maxHp * 0.12 : m.maxHp * 3 + 50, 'blast');
        hit++;
      }
      if (hit) w.__cw.FX.shake = Math.max(w.__cw.FX.shake || 0, 0.5);
    } catch (e) { /* 游戏接口偶尔抽风不影响答题 */ }
    return hit;
  },

  onWaveStart(k) {
    const lv = (this.G && this.G.level) || 0;
    const wave = lv * WAVES + k;                 /* 总波数：第 2 关从第 6 波数起，第 3 关从第 11 波 */
    this._waveT0 = (this.G && this.G.t) || 0;   /* 这一波开打的时刻：快问从这以后数 */
    const st = this.st();
    if (wave > (st.best || 0)) { st.best = wave; Store.save && Store.save(); }
    if (k % WAVES === 0) {
      this.hint(`⚔️ 第 ${wave} 波 · 首领来了！连答 3 题削它`, 3200);
      this.bossLeft = 3;
      this.bossPhase = 'wait';
      this.waitBossThenAsk(0);       /* 首领约 2 秒后才走到路上 */
    } else if (k === 1 && lv > 0) {
      this.hint(`🏰 第 ${lv + 1} 关 · 第 ${wave}~${lv * WAVES + WAVES} 波，怪更硬、首领更强`, 2600);
    } else {
      this.hint(`第 ${wave} 波`, 1500);
    }
  },

  waitBossThenAsk(tries) {
    if (!this.win) return;
    const boss = this.G.mons.find(m => m.def && m.def.boss && !m.dead);
    if (boss) {
      /* 上一题答错后的讲解还没停够：先等它看完再出首领题（首领走过来还要一会儿，不差这一两秒） */
      if (performance.now() < (this.holdUntil || 0) || this.quick) {
        this._bossT = setTimeout(() => this.waitBossThenAsk(tries + 1), 400);
        return;
      }
      if (!this.pending) this.askQuestion('boss');
      return;
    }
    /* 约 9 秒还没等到首领（或者塔已经把它打掉了）：这轮首领题作废，首领波可以直接出扫尾快问 */
    if (tries > 30) { this.bossPhase = 'done'; return; }
    this._bossT = setTimeout(() => this.waitBossThenAsk(tries + 1), 300);
  },

  onWaveClear(k) {
    setTimeout(() => {
      if (!this.win || this.pending) return;
      if (this.G.phase !== 'play') return;        /* 已经通关/失败就不再弹题 */
      this.askWave = k;                           /* 这道题属于刚打完的第 k 波（群英台地按波次定科目） */
      this.askQuestion('wave');
    }, 350);
  },

  onDefeat() {
    const st = this.st();
    const wave = this.waveNow();
    if (wave > (st.best || 0)) { st.best = wave; Store.save && Store.save(); }
    this.hint('信标熄灭了…', 3000);
    setTimeout(() => { if (this.win) this.gameOver(false); }, 2600);
  },

  /* ---------- 难度档（v53）----------
   * 第 N 关从第 N 档起步，再按这片大陆存档里的自适应偏移上下调一档，夹在 1~3 之间。 */
  tier() {
    const off = (this.st().off || 0);
    return Math.max(1, Math.min(3, (this.level || 0) + 1 + off));
  },
  /* 出一道题：按「大陆 × 档位 × 位置」查出题表。同一位置的几种题型轮着出，每局开头随机错开；
     这一种出不了（题库暂时用完等）就试下一种，这一档全出不了就退一档再试 */
  makeCard(kind) {
    const land = this.land && this.land.id;
    if (land === 'mix') return this.mixQuestion(kind);
    const phase = kind === 'boss' ? 'boss' : kind === 'wave' ? ((this.askWave || 1) <= 2 ? 'early' : 'late') : 'quick';
    const table = LAND_TYPES[land] || LAND_TYPES.en;
    for (let t = this.tier(); t >= 1; t--) {
      const types = (table[t] && table[t][phase]) || table[1].early;
      const key = `${land}|${t}|${phase}`;
      const n = (this.typeN[key] = (this.typeN[key] || 0) + 1);
      if (this.typeOff[key] === undefined) this.typeOff[key] = rInt(0, 2);
      for (let i = 0; i < types.length; i++) {
        const type = types[(n + this.typeOff[key] + i) % types.length];
        const q = TYPE_MAKE[type] ? TYPE_MAKE[type](this.seen) : null;
        if (q) return q;
      }
    }
    return null;
  },
  /* 自适应难度：连对 3 题升一档，连错 2 题降一档。升降档记在这片大陆的存档里，下次进来接着用。
     档位夹在一、三档之间时偏移变了、实际档位没变，就不吭声（免得"题目升级"喊了题却没变）。
     返回这次有没有喊过升降档——喊过的话，紧跟在后面的"答对了"那句提示就让路 */
  noteResult(ok) {
    const before = this.tier();
    if (ok) {
      this.hot++; this.cold = 0;
      if (this.hot >= 3 && this.st().off < 1) { this.st().off++; this.hot = 0; }
    } else {
      this.cold++; this.hot = 0;
      if (this.cold >= 2 && this.st().off > -1) { this.st().off--; this.cold = 0; }
    }
    if (this.tier() === before) return false;
    Store.save && Store.save();
    this.hint(ok ? `🔥 连对三题，题目升级！现在是${TIER_STARS[this.tier()]}` : `题目调简单一点，稳住！现在是${TIER_STARS[this.tier()]}`, 2800);
    return true;
  },
  /* 答错的题记进这片大陆的错题池（最多 30 道，再出时答对才拿掉）。程序生成的题存成固定的一道题 */
  rememberWrong(q) {
    const st = this.st();
    const card = {};
    Object.keys(q).forEach(k => { if (typeof q[k] !== 'function') card[k] = q[k]; });
    delete card.re;
    st.wrong = (st.wrong || []).filter(x => x.stem !== card.stem || x.type !== card.type);
    st.wrong.push(card);
    if (st.wrong.length > 30) st.wrong.shift();
    Store.save && Store.save();
  },
  /* 错题池里来的题答对了：从池子里拿掉 +1🪙（和别的模块"老错题清零"同一个规矩） */
  clearWrong(src) {
    try { src.clear(); } catch (e) { /* 池子已经被别处清掉了也不要紧 */ }
    this.cleared++;
    const got = Store.addCoins(1);
    this.hint(got ? '🔁 错题清零！+1 🪙' : '🔁 错题清零！', 2400);
  },
  /* 错题来袭的来源：各科错题池在前，远征自己的错题在后（取的时候从后面取：自己的、最近错的优先） */
  wrongSources() {
    const out = [], s = Store.state, land = this.land && this.land.id;
    const want = sub => land === 'mix' || land === sub;
    const push = (q, clear) => { if (q && Array.isArray(q.opts) && q.opts.length === 4) out.push({ q: Object.assign({}, q, { re: true }), clear }); };
    try {
      if (want('cn')) (s.chinese.wrong || []).forEach(x => {
        if (x.kind !== 'tiles') push(cnBankCard([x], '语文错题', new Set()), () => Store.clearCnWrong(x.q));
      });
      if (want('math') && typeof MathSprint !== 'undefined') (s.math.wrong || []).forEach(x => {
        if (x.q && typeof x.a === 'number') push(typed({ stem: x.q, stemKind: 'calc', speak: null,
          opts: MathSprint.options(x.a).map(v => ({ t: String(v), ok: v === x.a })), tip: calcTip(x.q, x.a) }, '口算错题'),
        () => Store.clearMathWrong(x.q));
      });
      if (want('sci')) (Store.subjectWrong('science') || []).forEach(x =>
        push(bankCard(x, '科学', '科学错题'), () => Store.subjectClearWrong('science', x)));
      if (want('en')) {
        (s.enKp && s.enKp.dlgs || []).forEach(x => {
          const d = (typeof KET_DIALOGUES !== 'undefined' ? KET_DIALOGUES : []).find(k => k.id === x.id);
          if (d) push(ketCard(d), () => Store.clearEnWrong('dlgs', d.id));
        });
        (s.td && s.td.wrong || []).forEach(x => {
          const w = tdWords().find(d => d.w === x.w);
          if (w) push(meaningCard(w, '保卫战错词'), () => Store.clearTdWrong(x.w));
        });
      }
    } catch (e) { /* 存档里缺字段不影响出题 */ }
    (this.st().wrong || []).forEach(q => push(Object.assign({}, q, { re: true }), () => {
      const st = this.st();
      st.wrong = (st.wrong || []).filter(x => x.stem !== q.stem || x.type !== q.type);
    }));
    return out;
  },

  /* ---------- 群英台地出题 ----------
   * 波间 4 题：四科各一道，顺序是本关开局时打乱的 plan。
   * 首领 3 题：先把本局答错的题各再考一次（还没再考的优先），不够的从四科里不重复地抽。
   * 快问：四科轮着来。 */
  mixQuestion(kind) {
    const plan = this.mixPlan || (this.mixPlan = shuffle(['math', 'cn', 'en', 'sci']));
    const asked = this.mixAsked || (this.mixAsked = new Set());
    const last = this.mixLast || (this.mixLast = {});
    let subj;
    if (kind === 'quick') {
      this.mixQuickN = ((this.mixQuickN || 0) + 1) % plan.length;
      subj = plan[this.mixQuickN];
    } else if (kind === 'boss') {
      const again = (this.mixWrong || []).find(e => !e.again);
      if (again) {
        again.again = true;
        /* 换花样：程序生成的题（口算、找错、单词）重新生成一道同类型的；题库题原题再问一遍、选项换个位置 */
        const q = again.q.remake ? (again.q.remake() || again.q)
          : Object.assign({}, again.q, { opts: shuffle(again.q.opts.slice()) });
        return q ? Object.assign({}, q, { re: true }) : null;
      }
      if (!this.mixBossBag || !this.mixBossBag.length) this.mixBossBag = shuffle(plan.slice());
      subj = this.mixBossBag.pop();
    } else {
      /* 第 1~4 波各出一科：按"刚打完的是第几波"定科目（onWaveClear 记下的 askWave），不现读 G.k */
      subj = plan[((this.askWave || (this.G && this.G.k) || 1) - 1) % plan.length];
    }
    const q = mixMake(subj, asked, last[subj]);
    if (q) last[subj] = q.type;
    return q;
  },

  /* ---------- 出题 ---------- */
  /* kind：wave 波尾题 / boss 首领题。出题时游戏暂停 */
  askQuestion(kind) {
    if (!this.win || !this.qRoot || this.pending || this.quick) return;
    const lid = this.land && this.land.id;
    let q = null, src = null;
    if (kind === 'boss' && lid !== 'mix') {
      /* 首领题：先把本局答错的题换着花样再考一次（群英台地在 mixQuestion 里自己做了） */
      const again = this.gameWrong.find(e => !e.again);
      if (again) {
        again.again = true;
        q = again.q.remake ? (again.q.remake() || again.q) : Object.assign({}, again.q, { opts: shuffle(again.q.opts.slice()) });
        q = Object.assign({}, q, { re: true });
      }
    }
    if (!q && kind === 'wave' && this.askWave === 2) {
      /* 错题来袭：第二道波尾题出这片大陆关联的错题（远征自己的 + 各科错题池），没有就照常出 */
      src = this.wrongSources().pop() || null;
      if (src) q = src.q;
    }
    if (!q) q = this.makeCard(kind);
    if (!q) return;
    this.pending = true;
    this._src = src;
    this.G.paused = true;
    if (kind === 'boss') this.bossPhase = 'ask';
    this.qRoot.innerHTML = '';
    this.qRoot.appendChild(this.buildCard(q, kind));
    /* 只有英语朗读；语文诗句读出来等于给答案 */
    if (q.speak) Sound.speakWord(q.speak);
  },

  /* 题卡：抬头（难度 · 科目 · 题型）+ 题干 + 选项。kind 是 wave / boss / quick */
  buildCard(q, kind) {
    const lid = this.land && this.land.id;
    const MIX_EMOJI = { math: '🔢', cn: '📖', en: '💡', sci: '🔬' };
    const who = lid === 'mix' ? `${MIX_EMOJI[q.subj] || ''}${q.subj || ''}` : (LAND_EMJ[lid] || '');
    const star = lid === 'mix' ? '' : `${TIER_STARS[this.tier()]} · `;
    const head = kind === 'quick' ? `⚡ 快问 · ${star}`
      : kind === 'boss' ? `⚔️ 削首领 · 还剩 ${this.bossLeft} 题 · ${star}` : star;
    const card = h('div', { class: 'cd-qcard' + (kind === 'quick' ? ' quick' : '') });
    card.appendChild(h('div', { class: 'cd-qhead' },
      h('span', {}, `${head}${who}${q.type ? ' · ' + q.type : ''}${q.re ? ' 🔁' : ''}`),
      h('span', { class: 'cd-qstreak' }, this.sparks ? `✨ 星火 ${this.sparks}` : `火种 ${this.sparkFuel}/${SPARK_COST}`)));
    /* 题干：英语是单词（大号 + 🔊），纯算式也是大号（没有 🔊），语文和数学应用题是句子（中号可换行）；
       听音选义只给一个"再听一次"的按钮（开场已经自动读了一遍） */
    if (q.stemKind === 'word') {
      card.appendChild(h('div', { class: 'cd-qword' }, q.stem,
        h('button', { class: 'btn small', onclick: () => { Sound.stopSpeak(); Sound.speakWord(q.stem); } }, '🔊')));
    } else if (q.stemKind === 'calc') {
      card.appendChild(h('div', { class: 'cd-qword' }, q.stem));
    } else if (q.stemKind === 'listen') {
      card.appendChild(h('div', { class: 'cd-qword' }, h('button', { class: 'btn small', onclick: () => { Sound.stopSpeak(); Sound.speakWord(q.speak); } }, '🔊 再听一次')));
    } else {
      const stem = h('div', { class: 'cd-qstem' }, q.stem);
      if (/\n/.test(q.stem)) stem.style.whiteSpace = 'pre-line';      /* KET 对话题是多行 */
      card.appendChild(stem);
    }
    /* 找错题的选项是"451 − 146 = 305"这样的算式：字数超过 8 个但很窄，照常排两列 */
    const oneCol = this.longOpts(q) && !(q.type === '找错');
    const opts = h('div', { class: 'cd-qopts' + (oneCol ? ' one-col' : '') + (q.judge ? ' judge' : '') });
    q.opts.forEach(o => {
      const btn = h('button', { class: 'cd-qopt', 'data-ok': o.ok ? '1' : '0' }, o.t);
      btn.onclick = () => { if (kind === 'quick') this.finishQuick(o, btn); else this.answer(q, o, btn, card, kind); };
      opts.appendChild(btn);
    });
    card.appendChild(opts);
    if (kind !== 'quick') {
      card.appendChild(h('div', { class: 'cd-qskip tiny' },
        h('span', {}, '也可以直接继续看戏 '),
        h('button', { class: 'btn small', onclick: () => this.skip(kind) }, '跳过')));
    }
    return card;
  },

  /* 选项里有超过 8 个字的（成语题）→ 单列排版 */
  longOpts(q) {
    let max = 0;
    q.opts.forEach(o => { max = Math.max(max, [...String(o.t)].length); });
    return max > 8;
  },

  /* 答对一题攒一个火种，攒够 3 个换 1 颗星火（最多存 3 颗）。返回这次有没有换来星火。
     星火不能"答一题 = 一次清屏"，所以是 3 个火种换一颗，满仓时火种停在满格不清零（用掉一颗后下一次答对立刻兑换） */
  addFuel() {
    if (this.sparks >= SPARK_MAX) { this.sparkFuel = SPARK_COST; return false; }
    this.sparkFuel++;
    if (this.sparkFuel >= SPARK_COST) { this.sparkFuel = 0; this.sparks++; return true; }
    return false;
  },
  /* 首领题答完（或者被跳过了）：首领波可以开始出扫尾快问 */
  bossEnd() {
    this.bossPhase = 'done';
    this._nextQuick = ((this.G && this.G.t) || 0) + 2.5;      /* 缓两秒半再出 */
  },

  answer(q, o, btn, card, kind) {
    if (!this.win || !this.pending) return;
    const src = this._src; this._src = null;
    const lid = this.land && this.land.id;
    card.querySelectorAll('.cd-qopt').forEach(b => { b.disabled = true; });
    this.pending = false;
    this.asked++;
    let hold = 1400;                     /* 答完题卡停留多久 */
    if (o.ok) {
      Sound.correct();
      btn.classList.add('right');
      this.ok++;
      this.G.gold += 25;                       /* 小钱顺手给，AI 会花掉 */
      if (kind === 'boss') { this.bossLeft--; this.damageBoss(0.34); }
      const gotSpark = this.addFuel();
      this.syncSparkBtn();
      const said = this.noteResult(true);      /* 升降档的提示优先 */
      if (!said) this.hint(gotSpark
        ? `答对！✨ 星火到手 · 还有 ${this.sparks} 颗`
        : `答对！火种 ${this.sparkFuel}/${SPARK_COST} · 星火 ${this.sparks} 颗`, 2200);
      if (src) this.clearWrong(src);          /* 错题池里来的题，答对就清掉 */
    } else {
      Sound.wrong();
      btn.classList.add('wrong');
      const right = card.querySelector('.cd-qopt[data-ok="1"]');
      if (right) right.classList.add('right');
      this.miss++;
      this.G.gold += 12;
      if (kind === 'boss') this.bossLeft--;
      const said = this.noteResult(false);      /* 降档提示优先，别被"答案"那句盖掉 */
      /* 记下来：首领波先换着花样再考一次；群英台地在 mixQuestion 里读 mixWrong，别的大陆读 gameWrong */
      if (!q.re) {
        this.gameWrong.push({ q, again: false });
        if (lid === 'mix') (this.mixWrong || (this.mixWrong = [])).push({ q, again: false });
      }
      this.rememberWrong(q);
      if (!said) this.hint(q.tip ? `答案：${right ? right.textContent : ''}` : '再想想～下次一定行', 2200);
      /* 卡上先写"选了这个为什么错"，再写正确思路。群英台地错因最详细、数学是分步过程，停得久一点 */
      const tip = h('div', { class: 'cd-qtip' });
      if (o.why) tip.appendChild(h('div', {}, `❌ ${o.why}`));
      if (q.tip) tip.appendChild(h('div', {}, `💡 ${q.tip}`));
      if (tip.childNodes.length) card.appendChild(tip);
      else hold = 1400;
      if (o.why && q.tip) hold = 7500;
      else if (q.tip) hold = lid === 'math' ? 6500 : lid === 'sci' ? 4500 : 4000;
    }
    this.holdUntil = performance.now() + hold;      /* 讲解要停到什么时候：首领题等过了这个点再出 */
    setTimeout(() => {
      if (!this.win) return;
      if (this.qRoot) this.qRoot.innerHTML = '';
      if (kind === 'boss' && this.bossLeft > 0) {
        this.askQuestion('boss');
      } else {
        this.G.paused = false;
        if (kind === 'boss') this.bossEnd();
      }
    }, hold);
  },

  skip(kind) {
    if (!this.win) return;
    this.pending = false;
    this._src = null;
    if (this.qRoot) this.qRoot.innerHTML = '';
    if (kind === 'boss') { if (this.bossLeft > 0) this.bossLeft--; this.bossEnd(); }
    this.G.paused = false;
  },

  damageBoss(frac) {
    try {
      const w = this.win;
      const boss = this.G.mons.find(m => m.def && m.def.boss && !m.dead);
      if (!boss) return;
      w.__cw.hitMonster(boss, boss.maxHp * frac, 'blast');
    } catch (e) { /* 忽略 */ }
  },

  /* 星火：孩子自己点的杀手锏 —— 全场怪物直接击落（首领削 1/3 血）+ 一袋金币 */
  castSpark() {
    if (!this.win || this.sparks <= 0) { this.hint(`答对 ${SPARK_COST} 题攒 1 颗星火（现在 ${this.sparkFuel}/${SPARK_COST}）`, 2000); return; }
    this.sparks--;
    /* 满仓时攒下的满格火种，用掉一颗就立刻兑换 */
    if (this.sparkFuel >= SPARK_COST && this.sparks < SPARK_MAX) { this.sparkFuel = 0; this.sparks++; }
    this.syncSparkBtn();
    Sound.correct();
    const w = this.win, G = this.G;
    let killed = 0;
    try {
      G.gold += 45;
      /* 逐个"打到超杀"：hitMonster 内部会走它自己的死亡流程（骨骼炸开、掉金币、清场判定）。
         普通怪按 maxHp*3 直接秒；首领只削 1/3，别让一颗星火秒掉首领。 */
      for (const m of G.mons.slice()) {
        if (m.dead) continue;
        const isBoss = !!(m.def && m.def.boss);
        const dmg = isBoss ? m.maxHp * 0.34 : m.maxHp * 3 + 50;
        w.__cw.hitMonster(m, dmg, 'blast');
        if (!isBoss) killed++;
      }
      /* 借用它自己的屏幕震动，给一个"真的发生了大事"的反馈 */
      try { w.__cw.FX.shake = 1.2; } catch (e) { /* 忽略 */ }
      this.hint(killed
        ? `✨ 星火降临！击落 ${killed} 只 · 还剩 ${this.sparks} 颗`
        : `✨ 星火降临！首领被重创 · 还剩 ${this.sparks} 颗`, 2400);
    } catch (e) {
      this.hint('✨ 星火降临！', 1600);
    }
  },
  syncSparkBtn() {
    if (!this.btnSpark) return;
    this.btnSpark.textContent = this.sparks > 0
      ? `✨ 星火 ×${this.sparks} · ${this.sparkFuel}/${SPARK_COST}`
      : `✨ 火种 ${this.sparkFuel}/${SPARK_COST}`;
    this.btnSpark.classList.toggle('ready', this.sparks > 0);
  },

  /* ---------- 提示条 ---------- */
  hint(text, ms) {
    if (!this.toastEl) return;
    this.toastEl.textContent = text;
    this.toastEl.classList.add('show');
    clearTimeout(this._hintT);
    this._hintT = setTimeout(() => this.toastEl && this.toastEl.classList.remove('show'), ms || 2000);
  },

  /* ---------- 结束 ---------- */
  /* 本局打到的总波数（1~15）：第 2 关从第 6 波数起，第 3 关从第 11 波 */
  waveNow() {
    const G = this.G;
    return ((G && G.level) || 0) * WAVES + Math.max(1, (G && G.k) || 1);
  },

  gameOver(win) {
    if (!this.win) return;
    const k = this.G.k || 0;
    const lv = this.level || 0, wave = this.waveNow(), last = lv === LEVELS - 1;
    const land = this.land || LANDS[0];
    const st = this.st();
    st.best = Math.max(st.best || 0, wave);
    const wasDone = (st.cleared || 0) >= LEVELS;    /* 进这一局之前，三关是不是已经都守过 */
    if (win) {
      st.wins = (st.wins || 0) + 1;
      st.cleared = Math.max(st.cleared || 0, lv + 1); /* 关卡按顺序解锁：守住第 N 关才开第 N+1 关 */
    }
    const first = last && !wasDone;                 /* 第一次征服这片大陆（之后重打第 3 关不再报"征服"） */
    const coins = Store.addCoins(win ? 10 : Math.min(8, 2 + k));
    Store.addMinutes(4);
    Store.save && Store.save();
    if (win) Sound.gold(); else Sound.stamp();
    const root = $('#quest-root');
    document.body.classList.remove('cd-playing');
    root.innerHTML = '';
    root.appendChild(h('div', { class: 'card finish-card cd-settle' },
      h('div', { class: 'cd-settle-emoji' }, win ? (first ? '🏆' : land.emoji) : '💨'),
      h('div', { style: 'font-weight:800;font-size:20px;margin-top:2px' },
        win ? (first ? `三关全部守住，${land.name}征服啦！` : `守住了${land.name} · 第 ${lv + 1} 关！`) : `信标熄灭 · 守到第 ${wave} 波`),
      win
        ? h('div', { class: 'tiny', style: 'margin-top:2px;color:var(--gold)' },
            first ? `第 ${LEVELS} 关的首领也被你打倒了 · 这片大陆安全了`
              : wasDone ? `这片大陆已经征服 · 想练就接着重打`
              : `还剩 ${LEVELS - lv - 1} 关 · 下一关换新地形，首领更强`)
        : h('div', { class: 'tiny', style: 'margin-top:2px' }, `第 ${lv + 1} 关没守住，再试一次吧`),
      h('div', { class: 'tiny' }, `答对 ${this.ok} 题 · 答错 ${this.miss} 题 · 其中快问答对 ${this.quickOk} 题`),
      h('div', { class: 'tiny' }, (land.id !== 'mix' ? `难度 ${TIER_STARS[this.tier()]} · ` : '')
        + `快问最长连对 ${this.quickBest}${this.cleared ? ` · 🔁 错题清零 ${this.cleared} 题` : ''}`),
      h('div', { class: 'tiny' }, coins ? `入账 ${coins}🪙` : ''),
      h('div', { class: 'modal-actions', style: 'margin-top:14px' },
        h('button', {
          class: 'btn btn-main big',
          /* 守住就进下一关（最后一关守住后是重打第 3 关）；没守住从本关重来 */
          onclick: () => { Sound.tap(); this.play(land.id, win ? Math.min(lv + 1, LEVELS - 1) : lv); },
        }, win ? (last ? `🔁 再守第 ${LEVELS} 关` : `▶ 进入第 ${lv + 2} 关`) : `🔁 再守第 ${lv + 1} 关`),
        h('button', { class: 'btn big', onclick: () => { Sound.tap(); this.start(); } }, '🧭 回地图'))));
    this.teardown(true);
  },

  confirmQuit() {
    if (!this.win) return this.start();
    const land = this.land || LANDS[0];
    this.G.paused = true;
    showModal({
      title: `离开${land.name}？`,
      build: c => c.appendChild(h('div', { style: 'line-height:2' }, '离开的话这一局的成绩就不算啦～')),
      actions: [
        { label: '继续守', cls: 'btn-main big', onClick: close => { close(); if (this.win) this.G.paused = false; } },
        { label: '离开', cls: 'big', onClick: close => {
          close();
          const k = (this.G && this.G.k) || 0;
          if (k > 2) {
            const st = this.st();
            st.best = Math.max(st.best || 0, this.waveNow());
            Store.addCoins(Math.min(6, 1 + k));
            Store.save && Store.save();
          }
          this.teardown();
          this.start();
        } },
      ],
    });
  },

  teardown(keepScreen) {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    clearTimeout(this._frameT);
    clearTimeout(this._hintT);
    clearTimeout(this._bossT);
    if (this.frame) {
      try { this.frame.src = 'about:blank'; } catch (e) { /* 忽略 */ }
      this.frame.remove();
      this.frame = null;
    }
    this.win = null; this.G = null;
    this.qRoot = null; this.toastEl = null; this.btnSpark = null;
    this.holdUntil = 0;                     /* 答错后讲解的停留截止时间（首领题会让它先停够） */
    this.pending = false; this.sparks = 0; this.sparkFuel = 0;
    this.quick = null; this._src = null; this._nextQuick = 0; this._lastT = 0;   /* 没答完的快问直接作废 */
    document.body.classList.remove('cd-playing');
    if (typeof Sound !== 'undefined') Sound.stopSpeak();
  },
};

window.CinderUI = CinderUI;
window.__Cinder = CinderUI;   /* 瓦片入口走模块默认导出，这里统一挂一份便于排查 */
export default CinderUI;
