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
 * ============================================================ */

/* 攒 3 个火种换 1 颗星火；最多存 3 颗 */
const SPARK_COST = 3, SPARK_MAX = 3;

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
 * 出题：语文按波次递进
 *   tier 1（第 1~2 波）  字形辨析 / 量词
 *   tier 2（第 3~4 波）  五言接龙
 *   tier 3（首领波）     七言接龙
 * 数学同样按波次递进（出题器在 ui-math.js，见下面的 mathQuestion）
 *   tier 1（第 1~2 波）  口算
 *   tier 2（第 3~4 波）  竖式 / 单位换算 / 周长面积 / 一步应用题
 *   tier 3（首领波）     两步应用题
 * 科学（见下面的 sciQuestion）
 *   tier 1（第 1~2 波）  判断题
 *   tier 2（第 3~4 波）  四选一
 *   tier 3（首领波）     四选一
 * ============================================================ */
function makeQuestion(landId, tier, avoid) {
  if (landId === 'cn') {
    if (tier === 1) {
      const bank = Math.random() < 0.65 ? (typeof CN_TRAPS !== 'undefined' ? CN_TRAPS : null)
        : (typeof CN_WORDFIT !== 'undefined' ? CN_WORDFIT : null);
      return pickBankQuestion(bank) || poemQuestion(5);
    }
    if (tier === 2) return poemQuestion(5) || poemQuestion(7) || pickBankQuestion(typeof CN_TRAPS !== 'undefined' ? CN_TRAPS : null);
    return poemQuestion(7) || poemQuestion(5) || pickBankQuestion(typeof CN_IDIOMS !== 'undefined' ? CN_IDIOMS : null);
  }
  if (landId === 'math') return mathQuestion(tier);
  if (landId === 'sci') return sciQuestion(tier, avoid);
  return enQuestion();
}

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
  const pool = [];
  (MATH_KP_DATA.units || []).forEach(u => (u.lessons || []).forEach(l => (l.qs || []).forEach(q => {
    if (q && q.kind !== 'steps' && !avoid.has(q.q)) pool.push(q);
  })));
  const q = pickOne(pool);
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
    if (!u || !u.q || avoid.has(u.q) || !Array.isArray(u.opts) || !(u.ans >= 0 && u.ans < u.opts.length)) return false;
    return selfContained(u) || ![...String(u.opts[u.ans])].some(ch => p.title.includes(ch));
  });
  const p = pickOne(pool);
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
  const b = pickOne(CN_IDIOMS.filter(x => x && x.q && !avoid.has(x.q)));
  if (!b) return null;
  const c = bankCard(b, '语文', '成语');
  if (c) avoid.add(b.q);
  return c;
}
/* 作者与朝代：错误选项是别的诗人，并告诉他这位诗人写的是哪一首（佚名、民歌没有作者，不用） */
function mixPoemAuthor(avoid) {
  const poems = learnedPoems().filter(p => p.author && p.dynasty && !/佚名|民歌|无名/.test(p.author));
  const p = pickOne(poems.filter(x => !avoid.has(x.title)));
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
    this.mixPlan = null; this.mixWrong = []; this.mixAsked = new Set(); this.mixLast = {}; this.mixBossBag = null; this.askWave = 0;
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
      this._askedThisWave = true;
      this.onWaveClear(k);
    }
    if (!this._lastSpawn && spawning) this._askedThisWave = false;
    this._lastSpawn = spawning;
    if (G.phase === 'defeat' && !this._defeated) { this._defeated = true; this.onDefeat(); }
    /* 通关结算（一关一局）：游戏本体打完本关首领会自动换地形进下一关，这里在它换之前结算掉 */
    if (G.phase === 'clear' && !this._won) { this._won = true; setTimeout(() => { if (this.win) this.gameOver(true); }, 2200); }
    if (this.btnSpark) this.syncSparkBtn();
  },

  onWaveStart(k) {
    const lv = (this.G && this.G.level) || 0;
    const wave = lv * WAVES + k;                 /* 总波数：第 2 关从第 6 波数起，第 3 关从第 11 波 */
    const st = this.st();
    if (wave > (st.best || 0)) { st.best = wave; Store.save && Store.save(); }
    if (k % WAVES === 0) {
      this.hint(`⚔️ 第 ${wave} 波 · 首领来了！连答 3 题削它`, 3200);
      this.bossLeft = 3;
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
      if (performance.now() < (this.holdUntil || 0)) {
        this._bossT = setTimeout(() => this.waitBossThenAsk(tries + 1), 400);
        return;
      }
      if (!this.pending) this.askQuestion('boss');
      return;
    }
    if (tries > 30) return;                 /* 约 9 秒还没出来就放弃这轮题 */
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

  /* 当前该考哪一档：语文、数学按波次递进 */
  tierNow(kind) {
    if (this.land && this.land.id === 'cn') {
      if (kind === 'boss') return 3;
      const k = (this.G && this.G.k) || 1;
      return k <= 2 ? 1 : k <= 4 ? 2 : 3;
    }
    if (this.land && this.land.id === 'math') {
      if (kind === 'boss') return 3;
      const k = (this.G && this.G.k) || 1;
      return k <= 2 ? 1 : 2;
    }
    if (this.land && this.land.id === 'sci') {
      if (kind === 'boss') return 3;
      const k = (this.G && this.G.k) || 1;
      return k <= 2 ? 1 : 2;
    }
    return 0;
  },

  /* ---------- 群英台地出题 ----------
   * 波间 4 题：四科各一道，顺序是本关开局时打乱的 plan。
   * 首领 3 题：先把本局答错的题各再考一次（还没再考的优先），不够的从四科里不重复地抽。 */
  mixQuestion(kind) {
    const plan = this.mixPlan || (this.mixPlan = shuffle(['math', 'cn', 'en', 'sci']));
    const asked = this.mixAsked || (this.mixAsked = new Set());
    const last = this.mixLast || (this.mixLast = {});
    let subj;
    if (kind === 'boss') {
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
  askQuestion(kind) {
    if (!this.win || !this.qRoot || this.pending) return;
    const lid = this.land && this.land.id;
    /* 第三个参数是"本局已出过的题号"，只有科学题用（同一局不重复） */
    const q = lid === 'mix' ? this.mixQuestion(kind)
      : makeQuestion(lid || 'en', this.tierNow(kind), this.sciAsked || (this.sciAsked = new Set()));
    if (!q) return;
    this.pending = true;
    this.G.paused = true;
    const box = this.qRoot;
    box.innerHTML = '';
    const card = h('div', { class: 'cd-qcard' });
    /* 抬头：群英台地写"科目 · 题型"（首领波再考的题加 🔁），别的大陆写"答对赚金币" */
    const MIX_EMOJI = { math: '🔢', cn: '📖', en: '💡', sci: '🔬' };
    const head = lid === 'mix'
      ? (kind === 'boss'
        ? `⚔️ 削首领 · 还剩 ${this.bossLeft} 题 · ${MIX_EMOJI[q.subj] || ''}${q.subj}${q.re ? ' 🔁' : ''}`
        : `${MIX_EMOJI[q.subj] || ''}${q.subj} · ${q.type}${q.re ? ' 🔁' : ''}`)
      : kind === 'boss'
        ? `⚔️ 削首领 · 还剩 ${this.bossLeft} 题`
        : (lid === 'cn' ? '📖 答对赚金币'
          : lid === 'math' ? '🔢 答对赚金币'
            : lid === 'sci' ? '🔬 答对赚金币' : '💡 答对赚金币');
    card.appendChild(h('div', { class: 'cd-qhead' },
      h('span', {}, head),
      h('span', { class: 'cd-qstreak' }, this.sparks ? `✨ 星火 ${this.sparks}` : `火种 ${this.sparkFuel}/${SPARK_COST}`)));
    /* 题干：英语是单词（大号 + 🔊），纯算式也是大号（没有 🔊），语文和数学应用题是句子（中号可换行） */
    if (q.stemKind === 'word') {
      card.appendChild(h('div', { class: 'cd-qword' }, q.stem,
        h('button', { class: 'btn small', onclick: () => { Sound.stopSpeak(); Sound.speakWord(q.stem); } }, '🔊')));
    } else if (q.stemKind === 'calc') {
      card.appendChild(h('div', { class: 'cd-qword' }, q.stem));
    } else {
      card.appendChild(h('div', { class: 'cd-qstem' }, q.stem));
    }
    /* 找错题的选项是"451 − 146 = 305"这样的算式：字数超过 8 个但很窄，照常排两列 */
    const oneCol = this.longOpts(q) && !(lid === 'mix' && q.type === '找错');
    const opts = h('div', { class: 'cd-qopts' + (oneCol ? ' one-col' : '') + (q.judge ? ' judge' : '') });
    q.opts.forEach(o => {
      const btn = h('button', { class: 'cd-qopt', 'data-ok': o.ok ? '1' : '0' }, o.t);
      btn.onclick = () => this.answer(q, o, btn, card, kind);
      opts.appendChild(btn);
    });
    card.appendChild(opts);
    card.appendChild(h('div', { class: 'cd-qskip tiny' },
      h('span', {}, '也可以直接继续看戏 '),
      h('button', { class: 'btn small', onclick: () => this.skip(kind) }, '跳过')));
    box.appendChild(card);
    /* 只有英语朗读；语文诗句读出来等于给答案 */
    if (q.speak) Sound.speakWord(q.speak);
  },

  /* 选项里有超过 8 个字的（成语题）→ 单列排版 */
  longOpts(q) {
    let max = 0;
    q.opts.forEach(o => { max = Math.max(max, [...String(o.t)].length); });
    return max > 8;
  },

  answer(q, o, btn, card, kind) {
    if (!this.win || !this.pending) return;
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
      /* 星火 = 攒够 3 个火种。不能"答一题 = 一次清屏"：
         5 波一共才 7 道题，那样塔防就成了答题附赠的动画。 */
      let gotSpark = false;
      if (this.sparks >= SPARK_MAX) {
        /* 已经存满：火种停在满格不清零，等用掉一颗后下一次答对立刻兑换，
           不能让"满仓时答对"变成一次白答 */
        this.sparkFuel = SPARK_COST;
      } else {
        this.sparkFuel++;
        if (this.sparkFuel >= SPARK_COST) { this.sparkFuel = 0; this.sparks++; gotSpark = true; }
      }
      this.syncSparkBtn();
      this.hint(gotSpark
        ? `答对！✨ 星火到手 · 还有 ${this.sparks} 颗`
        : `答对！火种 ${this.sparkFuel}/${SPARK_COST} · 星火 ${this.sparks} 颗`, 2200);
    } else {
      Sound.wrong();
      btn.classList.add('wrong');
      const right = card.querySelector('.cd-qopt[data-ok="1"]');
      if (right) right.classList.add('right');
      this.miss++;
      this.G.gold += 12;
      if (kind === 'boss') this.bossLeft--;
      this.hint(q.tip ? `答案：${right ? right.textContent : ''}` : '再想想～下次一定行', 2200);
      /* 群英台地答错：记下来，首领波再考一次；卡上先写"选了这个为什么错"，再写正确思路 */
      const lid = this.land && this.land.id;
      if (lid === 'mix') {
        if (!q.re) (this.mixWrong || (this.mixWrong = [])).push({ q, again: false });
        const tip = h('div', { class: 'cd-qtip' });
        if (o.why) tip.appendChild(h('div', {}, `❌ ${o.why}`));
        if (q.tip) tip.appendChild(h('div', {}, `💡 ${q.tip}`));
        if (tip.childNodes.length) card.appendChild(tip);
        hold = o.why && q.tip ? 7500 : 5000;
      } else if ((lid === 'math' || lid === 'sci') && q.tip) {
        card.appendChild(h('div', { class: 'cd-qtip' }, q.tip));
        hold = lid === 'math' ? 6500 : 4500;       /* 数学是分步过程，要看得久一点 */
      }
    }
      this.holdUntil = performance.now() + hold;      /* 讲解要停到什么时候：首领题等过了这个点再出 */
      setTimeout(() => {
        if (!this.win) return;
        if (this.qRoot) this.qRoot.innerHTML = '';
        if (kind === 'boss' && this.bossLeft > 0) {
        this.askQuestion('boss');
      } else {
        this.G.paused = false;
      }
    }, hold);
  },

  skip(kind) {
    if (!this.win) return;
    this.pending = false;
    if (this.qRoot) this.qRoot.innerHTML = '';
    if (kind === 'boss' && this.bossLeft > 0) this.bossLeft--;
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
      h('div', { class: 'tiny' }, `答对 ${this.ok} 题 · 答错 ${this.miss} 题`),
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
    document.body.classList.remove('cd-playing');
    if (typeof Sound !== 'undefined') Sound.stopSpeak();
  },
};

window.CinderUI = CinderUI;
window.__Cinder = CinderUI;   /* 瓦片入口走模块默认导出，这里统一挂一份便于排查 */
export default CinderUI;
