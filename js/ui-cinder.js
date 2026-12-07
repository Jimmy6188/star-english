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
 * ============================================================ */

/* 攒 3 个火种换 1 颗星火；最多存 3 颗 */
const SPARK_COST = 3, SPARK_MAX = 3;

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
      '第 5/10/15 波是首领：连答 3 题削它血量',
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
      '第 5/10/15 波是首领：连答 3 题削它血量',
    ],
  },
  { id: 'math', name: '数字峡谷', emoji: '🔢', biome: 'ashen', open: false, color: '#ffb457', tag: '数学 · 待开' },
  { id: 'geo', name: '万国冻土', emoji: '🌍', biome: 'dunes', open: false, color: '#9d8cff', tag: '地理 · 待开' },
  { id: 'sci', name: '星尘火山', emoji: '🌋', biome: 'ember', open: false, color: '#ff7a5c', tag: '科学 · 待开' },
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
 * ============================================================ */
function makeQuestion(landId, tier) {
  if (landId === 'cn') {
    if (tier === 1) {
      const bank = Math.random() < 0.65 ? (typeof CN_TRAPS !== 'undefined' ? CN_TRAPS : null)
        : (typeof CN_WORDFIT !== 'undefined' ? CN_WORDFIT : null);
      return pickBankQuestion(bank) || poemQuestion(5);
    }
    if (tier === 2) return poemQuestion(5) || poemQuestion(7) || pickBankQuestion(typeof CN_TRAPS !== 'undefined' ? CN_TRAPS : null);
    return poemQuestion(7) || poemQuestion(5) || pickBankQuestion(typeof CN_IDIOMS !== 'undefined' ? CN_IDIOMS : null);
  }
  return enQuestion();
}

const CinderUI = {
  frame: null, win: null, G: null, raf: 0,
  qRoot: null, toastEl: null, btnSpark: null,
  land: null,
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
    return s.cinder.subj[id];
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
          h('div', { class: 'tiny' }, '五片大陆 · 每片一科 · 答题养塔')),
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
    return h('button', {
      class: 'cd-land' + (l.open ? ' on' : ' locked'),
      style: `--land:${l.color}`,
      onclick: () => {
        if (!l.open) { Sound.tap(); toast(`${l.name} 还没开通～先把英语和语文守住吧`); return; }
        Sound.tap();
        this.land = l;
        this.howTo(l);
      },
    },
      h('div', { class: 'cd-land-e' }, l.emoji),
      h('div', { class: 'cd-land-n' }, l.name),
      h('div', { class: 'cd-land-t tiny' }, l.tag),
      h('div', { class: 'cd-land-s tiny' }, l.open
        ? (st.plays ? `已打 ${st.plays} 局 · 到第 ${st.best || 0} 波` : '点击开始')
        : '🔒 待开'));
  },

  howTo(l) {
    this.land = l;
    Sound.tap();
    showModal({
      title: `${l.emoji} ${l.name}`,
      build: c => c.appendChild(h('div', { style: 'text-align:left;line-height:1.95;font-size:15px' },
        l.how.map((t, i) => h('div', {}, `${i + 1}️⃣ ${t}`)),
        h('div', { class: 'tiny', style: 'margin-top:6px' }, '信标被推倒就结束，看你守到第几波'))),
      actions: [
        { label: '出发！', cls: 'btn-main big', onClick: close => { close(); this.play(l.id); } },
      ],
    });
  },

  /* ---------- 开局 ---------- */
  play(landId) {
    this.teardown();
    const land = landOf(landId || (this.land && this.land.id));
    this.land = land;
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
      /* biome 和大陆名都走 hash（游戏只读 location.hash），?v= 用来破 CDN/缓存 */
      src: `vendor/cinderwatch/index.html?v=${typeof APP_VERSION !== 'undefined' ? APP_VERSION : '50'}`
        + `#biome=${land.biome}&name=${encodeURIComponent(land.gameName || land.name)}`,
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
          this.hint('信标已点亮！守到第几波？', 2600);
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
    const G = this.G;
    const sess = this.G;

    const step = () => {
      if (!this.win || this.G !== sess) return;
      this.raf = requestAnimationFrame(step);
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
      if (G.phase === 'clear' && !this._won) { this._won = true; setTimeout(() => { if (this.win) this.gameOver(true); }, 2200); }
      if (this.btnSpark) this.syncSparkBtn();
    };
    this.raf = requestAnimationFrame(step);
  },

  onWaveStart(k) {
    const st = this.st();
    if (k > (st.best || 0)) { st.best = k; Store.save && Store.save(); }
    if (k % 5 === 0) {
      this.hint(`⚔️ 第 ${k} 波 · 首领来了！连答 3 题削它`, 3200);
      this.bossLeft = 3;
      this.waitBossThenAsk(0);       /* 首领约 2 秒后才走到路上 */
    } else {
      this.hint(`第 ${k} 波`, 1500);
    }
  },

  waitBossThenAsk(tries) {
    if (!this.win) return;
    const boss = this.G.mons.find(m => m.def && m.def.boss && !m.dead);
    if (boss) {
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
      this.askQuestion('wave');
    }, 350);
  },

  onDefeat() {
    const st = this.st();
    if ((this.G.k || 0) > (st.best || 0)) { st.best = this.G.k; Store.save && Store.save(); }
    this.hint('信标熄灭了…', 3000);
    setTimeout(() => { if (this.win) this.gameOver(false); }, 2600);
  },

  /* 当前该考哪一档：语文按波次递进 */
  tierNow(kind) {
    if (this.land && this.land.id === 'cn') {
      if (kind === 'boss') return 3;
      const k = (this.G && this.G.k) || 1;
      return k <= 2 ? 1 : k <= 4 ? 2 : 3;
    }
    return 0;
  },

  /* ---------- 出题 ---------- */
  askQuestion(kind) {
    if (!this.win || !this.qRoot || this.pending) return;
    const tier = this.tierNow(kind);
    const q = makeQuestion(this.land ? this.land.id : 'en', tier);
    if (!q) return;
    this.pending = true;
    this.G.paused = true;
    const box = this.qRoot;
    box.innerHTML = '';
    const card = h('div', { class: 'cd-qcard' });
    const head = kind === 'boss'
      ? `⚔️ 削首领 · 还剩 ${this.bossLeft} 题`
      : (this.land && this.land.id === 'cn' ? '📖 答对赚金币' : '💡 答对赚金币');
    card.appendChild(h('div', { class: 'cd-qhead' },
      h('span', {}, head),
      h('span', { class: 'cd-qstreak' }, this.sparks ? `✨ 星火 ${this.sparks}` : `火种 ${this.sparkFuel}/${SPARK_COST}`)));
    /* 题干：英语是单词（大号），语文是句子（中号可换行） */
    if (q.stemKind === 'word') {
      card.appendChild(h('div', { class: 'cd-qword' }, q.stem,
        h('button', { class: 'btn small', onclick: () => { Sound.stopSpeak(); Sound.speakWord(q.stem); } }, '🔊')));
    } else {
      card.appendChild(h('div', { class: 'cd-qstem' }, q.stem));
    }
    const opts = h('div', { class: 'cd-qopts' + (this.longOpts(q) ? ' one-col' : '') });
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
    }
    setTimeout(() => {
      if (!this.win) return;
      if (this.qRoot) this.qRoot.innerHTML = '';
      if (kind === 'boss' && this.bossLeft > 0) {
        this.askQuestion('boss');
      } else {
        this.G.paused = false;
      }
    }, 1400);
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
  gameOver(win) {
    if (!this.win) return;
    const k = this.G.k || 0;
    const land = this.land || LANDS[0];
    const st = this.st();
    st.best = Math.max(st.best || 0, k);
    if (win) st.wins = (st.wins || 0) + 1;
    const coins = Store.addCoins(win ? 10 : Math.min(8, 2 + k));
    Store.addMinutes(4);
    Store.save && Store.save();
    if (win) Sound.gold(); else Sound.stamp();
    const root = $('#quest-root');
    document.body.classList.remove('cd-playing');
    root.innerHTML = '';
    root.appendChild(h('div', { class: 'card finish-card cd-settle' },
      h('div', { class: 'cd-settle-emoji' }, win ? land.emoji : '💨'),
      h('div', { style: 'font-weight:800;font-size:20px;margin-top:2px' },
        win ? `守住了${land.name}！` : `守到第 ${k} 波`),
      win ? h('div', { class: 'tiny', style: 'margin-top:2px;color:var(--gold)' }, '全部波次清空 · 这片大陆暂时安全') : '',
      h('div', { class: 'tiny' }, `答对 ${this.ok} 题 · 答错 ${this.miss} 题`),
      h('div', { class: 'tiny' }, coins ? `入账 ${coins}🪙` : ''),
      h('div', { class: 'modal-actions', style: 'margin-top:14px' },
        h('button', { class: 'btn btn-main big', onclick: () => { Sound.tap(); this.play(land.id); } }, '🔁 再来一局'),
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
            st.best = Math.max(st.best || 0, k);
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
    this.pending = false; this.sparks = 0; this.sparkFuel = 0;
    document.body.classList.remove('cd-playing');
    if (typeof Sound !== 'undefined') Sound.stopSpeak();
  },
};

window.CinderUI = CinderUI;
window.__Cinder = CinderUI;   /* 瓦片入口走模块默认导出，这里统一挂一份便于排查 */
export default CinderUI;
