/* ============================================================
 * 星际求知号 - 状态存储与调度
 * localStorage 单机持久化；Leitner 盒子间隔复习；连击与护盾
 * ============================================================ */

const Store = (() => {
  const KEY = 'star-english-v1';
  const todayStr = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  function addDays(s, n) {
    const [y, m, d] = s.split('-').map(Number);
    return todayStr(new Date(y, m - 1, d + n));
  }
  function diffDays(a, b) {
    const [y1, m1, d1] = a.split('-').map(Number);
    const [y2, m2, d2] = b.split('-').map(Number);
    return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86400000);
  }
  function weekKey(d = new Date()) {
    const start = new Date(d.getFullYear(), 0, 1);
    const day = Math.floor((d - start) / 86400000);
    return `${d.getFullYear()}-${Math.floor((day + start.getDay()) / 7)}`;
  }

  /* 万圣节活动窗口（v41）：每年 10/25 ~ 11/7 自动生效，过期自动消失。
   * 期间：限定装扮从南瓜星盒掉落（掉率翻倍）、主题皮肤、糖果彩蛋；
   * 已获得的限定装扮永久保留（学宝可梦：限时限得，绝不绝版都收得安心） */
  function isHalloween() {
    const d = todayStr();
    const mm = d.slice(5, 7), dd = d.slice(8, 10);
    return (mm === '10' && dd >= '25') || (mm === '11' && dd <= '07');
  }

  function freshState() {
    return {
      v: 1,
      settings: { dailyNew: 4, dailyReview: 10, sessionLimitMin: 20, soundOff: false, pin: '1234', activePacks: null, grade: 4, range: 'below', warmupPerDay: 1, theme: 'auto', dailyCoinCap: 150, challengePerDay: 1 },
      coins: 0,
      pet: { name: '小星', kind: 'bot', kinds: ['bot'], fed: 0, feds: { bot: 0 }, outfits: { owned: [], worn: {} } },
      streak: { count: 0, best: 0, lastDone: null, shields: 2, shieldWeek: null },
      srs: {},        // id -> {box, due, ok, bad, wrongStreak, learnedAt}
      album: {},      // id -> {at, gold}
      today: { date: todayStr(), newDone: 0, revDone: 0, minutes: 0, questDone: false, mistakes: 0, enDone: false, mathDone: false, cnRounds: 0, coinsEarned: 0, tripleDone: false, mint: {}, capHit: false, capToastShown: false, boxOpened: 0, enReadDone: false, eyeRemindedAt: 0 },
      subjects: { science: subjFresh(), daofa: subjFresh() },
      shop: { rewards: [], pending: [], history: [] },
      history: {},    // date -> {done, minutes, news, revs, shieldUsed}
      custom: [],     // 自定义词（cat:'custom'）
      rankIdx: 0,     // 当前段位
      pendingPromotion: null, // 待展示的晋升弹窗 {name, reward}
      boss: { week: null, done: false, best: 0 }, // 每周 BOSS 挑战
      badges: {},            // 徽章 id -> 获得日期
      pendingBadges: [],     // 待展示的徽章 id 队列
      dictations: [],        // 听写测验记录 {at, correct, total}
      spoken: {},            // 跟读过的词 id -> 日期（奖励每词一次）
      math: { wrong: [], wrongP: [], best: 0, runs: [], planets: 0, goodRuns: 0, level: 2, seconds: 60 },
      chinese: { stars: {}, reads: [], wrong: [], guwen: [] },
      phonics: { rounds: 0 }, // 词族拼读累计轮数
      enRead: { reads: [] }, // 已读完的英语短文 id
      sentence: { runs: 0, done: [], best: 0, layout: 'abc', hard: {} }, // 句子默写：轮数/已默写句子 id/最好成绩/键盘排列(abc|qwerty)/难词复现计数
      junior: { seen: {} },  // 每日一星：已收下的初中知识卡 id -> 日期
      writing: { entries: [] }, // 小练笔工坊（v38）：作品 {at,id,title,emoji,open,mid,end,photo,stars,note,reviewed}
      ketwords: { learned: {}, wrong: [] }, // KET 词汇站（v44）：已学词 id -> 日期 · 待复习错词
      enKp: { fams: [], dlgs: [], sents: [], scenes: [] }, // 英语知识点错题池（v45）：拼读词族/KET对话/句子默写/场景词卡 {id, kp}
      scene: { words: {} }, // 场景词卡（v45 P1-C）：点读过的词 -> 日期
      arena: { spell: { best: 0, plays: 0 }, clue: { best: 0, plays: 0 }, idiom: { best: 0, plays: 0 }, roo: { best: 0, plays: 0 }, flower: { best: 0, plays: 0, ocean: false }, hanzi: { best: 0, plays: 0 } }, // 竞技场纪录（v38+v40+v45海洋开关）
      td: { stars: {}, wrong: [], plays: 0 },  // 单词保卫战（v48）：关卡星级/错词池/累计场次
      geo: { lit: {}, best: {}, plays: 0 },    // 环球求知号（v48）：已点亮国家/省份 -> 日期 · 各模式最佳星级
      cubes: { plays: 0, firstTry: 0, rounds: 0, best: {}, wrong: {}, perfectHard: 0, diff: 'easy' }, // 立体建造舱（3D 首发模块）：关卡数/首次答对数/局数/各难度最佳/答错题型池/困难全对次数/上次难度
      battle: { plays: 0, wins: 0, draws: 0 },   // 城堡攻防战（3D 小样）：局数/胜局数/平局数
      cinder: { plays: 0, wins: 0, best: 0, stars: {}, subj: {} },   // 信标远征（3D 塔防）：subj 按大陆存 局数/通关/最好波次
      items: { hints: 2 },                     // 道具（v48）：锦囊数量（首次赠送 2 个试玩）
      ket: { done: [] },   // KET补全对话（v40）：已练过的对话 id
      kpCheck: {},         // 知识点小测结果（v42）：id -> {at, ok, total, verdict}
      stats: { drillsDone: 0, thinkDone: 0, boxesOpened: 0 }
    };
  }

  let state = freshState();

  /* 存档迁移（避免老存档被新数值回退，并补齐新增字段） */
  function migrate() {
    if (!state.badges) state.badges = {};
    if (!state.pendingBadges) state.pendingBadges = [];
    if (!state.dictations) state.dictations = [];
    if (!state.spoken) state.spoken = {};
    if (!state.math) state.math = { wrong: [], best: 0, runs: [], planets: 0, goodRuns: 0, level: 2, seconds: 60 };
    if (state.math.wrong === undefined) state.math.wrong = [];
    if (state.math.wrongP === undefined) state.math.wrongP = [];
    if (state.math.level === undefined) state.math.level = 2;
    if (state.math.seconds === undefined) state.math.seconds = 60;
    if (!state.chinese) state.chinese = { stars: {}, reads: [], wrong: [] };
    if (!state.chinese.stars) state.chinese.stars = {};
    if (!state.chinese.reads) state.chinese.reads = [];
    if (!state.chinese.wrong) state.chinese.wrong = [];
    if (!state.chinese.guwen) state.chinese.guwen = [];
    if (!state.chinese.learned) state.chinese.learned = {}; /* v23：诗词"已学习"记录 */
    if (!state.phonics) state.phonics = { rounds: 0 };
    if (!state.shop) state.shop = { rewards: [], pending: [], history: [] };
    if (state.today && state.today.coinsEarned === undefined) state.today.coinsEarned = 0;
    if (!state.ketwords) state.ketwords = { learned: {}, wrong: [] }; /* v44：KET 词汇站 */
    if (state.today && state.today.cnRounds === undefined) state.today.cnRounds = 0;
    if (state.today && state.today.mint === undefined) state.today.mint = {};
    if (state.today && state.today.capHit === undefined) state.today.capHit = false;
    if (state.today && state.today.capToastShown === undefined) state.today.capToastShown = false;
    if (state.today && state.today.boxOpened === undefined) state.today.boxOpened = 0;
    if (state.today && state.today.enReadDone === undefined) state.today.enReadDone = false;
    if (state.today && state.today.eyeRemindedAt === undefined) state.today.eyeRemindedAt = 0; /* v36 护眼提醒 */
    if (state.settings.eyeRestMin === undefined) state.settings.eyeRestMin = 25;
    if (state.hweenGift === undefined) state.hweenGift = false; /* v41：万圣节礼包（南瓜头套）是否已领 */
    if (!state.enRead) state.enRead = { reads: [] };
    if (!state.junior) state.junior = { seen: {} }; /* v26：每日一星知识卡 */
    if (!state.writing) state.writing = { entries: [] }; /* v38：小练笔工坊 */
    if (!state.arena) state.arena = { spell: { best: 0, plays: 0 }, clue: { best: 0, plays: 0 }, idiom: { best: 0, plays: 0 }, roo: { best: 0, plays: 0 } }; /* v38：竞技场 */
    ['spell', 'clue', 'idiom', 'roo', 'flower', 'hanzi'].forEach(k => { if (!state.arena[k]) state.arena[k] = { best: 0, plays: 0 }; });
    if (!state.ket) state.ket = { done: [] }; /* v40：KET补全对话 */
    if (!state.sentence) state.sentence = { runs: 0, done: [], best: 0 }; /* v30：句子默写 */
    if (state.sentence.layout === undefined) state.sentence.layout = 'abc'; /* v31：键盘排列，默认字母序 */
    if (!state.sentence.hard) state.sentence.hard = {}; /* v31：句中难词复现计数 */
    if (!state.sentence.newWords) state.sentence.newWords = {}; /* v32：句子默写生词本 */
    if (!state.kpCheck) state.kpCheck = {}; /* v42：知识点小测结果 */
    if (!state.enKp) state.enKp = { fams: [], dlgs: [], sents: [], scenes: [] }; /* v45：英语知识点错题池 */
    ['fams', 'dlgs', 'sents', 'scenes'].forEach(k => { if (!Array.isArray(state.enKp[k])) state.enKp[k] = []; });
    if (!state.scene) state.scene = { words: {} }; /* v45：场景词卡 */
    if (!state.pet.outfits) state.pet.outfits = { owned: [], worn: {} };
    if (!Array.isArray(state.pet.kinds)) state.pet.kinds = ['bot']; /* v36：多物种伙伴 */
    if (!state.pet.kind || !state.pet.kinds.includes(state.pet.kind)) state.pet.kind = 'bot';
    /* v38：每只伙伴各自记喂食进度（pet.feds）。老存档共享的 pet.fed 记到当时出战的
     * 伙伴名下，其他已招募伙伴从蛋壳重新养（新招募的伙伴一律从 0 开始）。
     * state.pet.fed 保留，始终等于"当前伙伴"的进度，喂食条/徽章照常读它 */
    if (!state.pet.feds) {
      state.pet.feds = {};
      state.pet.feds[state.pet.kind] = state.pet.fed || 0;
    }
    if (state.sentence.showIpa === undefined) state.sentence.showIpa = false; /* v36：生词本音标开关 */
    if (state.stats && !state.stats.thinkDone) state.stats.thinkDone = 0;
    if (state.stats && !state.stats.boxesOpened) state.stats.boxesOpened = 0;
    if (state.settings.dailyCoinCap === undefined) state.settings.dailyCoinCap = 150;
    if (state.settings.challengePerDay === undefined) state.settings.challengePerDay = 1;
    /* eco3（v21 金币收紧）：旧默认上限 200 一并降到 150；家长手调过的值不动 */
    if (!state.settings.eco3) {
      state.settings.eco3 = true;
      if (state.settings.dailyCoinCap === 200) state.settings.dailyCoinCap = 150;
    }
    /* 新增挑战星系后，老存档的 activePacks 里可能没有它，补上 */
    if (Array.isArray(state.settings.activePacks) && !state.settings.activePacks.includes('challenge')) state.settings.activePacks.push('challenge');
    if (!state.stats) state.stats = { drillsDone: 0 };
    if (state.today && state.today.mistakes === undefined) state.today.mistakes = 0;
    if (state.settings.warmupPerDay === undefined) state.settings.warmupPerDay = 1;
    if (!state.settings.theme) state.settings.theme = 'auto';
    if (state.today && state.today.tripleDone === undefined) state.today.tripleDone = false;
    if (!state.subjects) state.subjects = {};
    ['science', 'daofa'].forEach(id => {
      if (!state.subjects[id]) state.subjects[id] = subjFresh();
      const sj = state.subjects[id];
      if (!sj.done) sj.done = {};
      if (!sj.wrong) sj.wrong = [];
    });
    if (state.streak.best === undefined) state.streak.best = state.streak.count || 0;
    if (!state.settings.eco2) {
      state.settings.eco2 = true;
      if (state.pet.fed >= 30) state.pet.fed = Math.max(state.pet.fed, 60); // 旧满级机甲伙伴保级
      // 10~29 次喂食在新阈值下仍是小机器人，无需处理
    }
    if (!state.td) state.td = { stars: {}, wrong: [], plays: 0 }; /* v48：单词保卫战 */
    if (!state.td.stars) state.td.stars = {};
    if (!Array.isArray(state.td.wrong)) state.td.wrong = [];
    if (!state.geo) state.geo = { lit: {}, best: {}, plays: 0 }; /* v48：环球求知号 */
    if (!state.geo.lit) state.geo.lit = {};
    if (!state.geo.best) state.geo.best = {};
    if (!state.cubes) state.cubes = { plays: 0, firstTry: 0, rounds: 0, best: {}, wrong: {}, perfectHard: 0, diff: 'easy' }; /* 立体建造舱（3D 首发模块） */
    if (!state.cubes.best) state.cubes.best = {};
    if (!state.cubes.wrong) state.cubes.wrong = {};
    if (!state.battle) state.battle = { plays: 0, wins: 0, draws: 0 }; /* 城堡攻防战（3D 小样） */
    if (!state.cinder) state.cinder = { plays: 0, wins: 0, best: 0, stars: {}, subj: {} }; /* 信标远征（3D 塔防） */
    if (!state.cinder.subj) state.cinder.subj = {}; /* v51：按大陆分科存成绩 */
    if (!state.items) state.items = { hints: 2 }; /* v48：锦囊（老存档首次迁移也赠送 2 个） */
    if (state.stats && state.stats.hintUsed === undefined) state.stats.hintUsed = 0;
    let r = 0;
    RANKS.forEach((x, i) => { if (learnedCount() >= x.need) r = i; });
    if (state.rankIdx === undefined || state.rankIdx === null || r > state.rankIdx) state.rankIdx = r;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && obj.v === 1) state = Object.assign(freshState(), obj);
      }
    } catch (e) { state = freshState(); }
    ensureToday();
    rollDay();
    migrate();
    save();
    return state;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 存储满等异常忽略 */ }
  }

  function ensureToday() {
    const t = todayStr();
    if (state.today.date !== t) state.today = { date: t, newDone: 0, revDone: 0, minutes: 0, questDone: false, mistakes: 0, enDone: false, mathDone: false, cnRounds: 0, coinsEarned: 0, tripleDone: false, mint: {}, capHit: false, capToastShown: false, boxOpened: 0, enReadDone: false, eyeRemindedAt: 0 };
  }

  /* 护盾周补：新的一周把持有数补到至少 2 张（金币兑换来的盾不被清掉）；返回是否补过 */
  function topUpShields(st) {
    if (st.shieldWeek !== weekKey()) { st.shieldWeek = weekKey(); st.shields = Math.max(st.shields || 0, 2); return true; }
    return false;
  }

  /* 翻页结算（跨天/漏学）：从最近一天往前逐天补漏学，每漏一天自动消耗一张护盾，
   * 护盾用完为止；全部补上才续连击（有漏学没补上时连击照断）。
   * 返回消耗张数（0 表示没有漏学或没有护盾可用）。
   * 除了首次加载，PWA 从后台回来时也要调（见 app.js 的 visibilitychange），
   * 否则应用一直开着不关闭时永远不会结算，护盾既不扣、连击也不保。 */
  function rollDay() {
    const st = state.streak, t = todayStr();
    ensureToday();
    const topped = topUpShields(st);
    if (!st.lastDone) { if (topped) save(); return 0; }
    const gap = diffDays(st.lastDone, t); /* gap-1 = 漏学天数 */
    if (gap < 2) { if (topped) save(); return 0; }
    const use = Math.min(gap - 1, st.shields);
    for (let d = 1; d <= use; d++) {
      const missed = addDays(t, -d); /* 从最近一天往前补，日历上盾标连成一片 */
      if (!state.history[missed]) state.history[missed] = {};
      state.history[missed].shieldUsed = true;
    }
    st.shields -= use;
    if (use === gap - 1) st.lastDone = addDays(t, -1); /* 漏的全补上，连击才续得上 */
    save();
    return use;
  }

  /* ---------- 词库 ---------- */
  function allPacks() {
    const packs = TEXTBOOK_PACKS.concat(WORD_PACKS).slice();
    if (state.custom.length) {
      packs.push({ id: 'custom', name: '我的星系', emoji: '✨', color: '#ffd166', desc: '家长自定义词库', words: state.custom });
    }
    return packs;
  }
  function isActive(packId) {
    const ap = state.settings.activePacks;
    return !ap || ap.includes(packId);
  }
  function activePacks() { return allPacks().filter(p => isActive(p.id)); }
  function findWord(id) {
    for (const p of allPacks()) {
      const w = p.words.find(w => w.word.toLowerCase() === id);
      if (w) return Object.assign({ cat: p.id, packName: p.name, packColor: p.color }, w);
    }
    return null;
  }

  /* 词汇范围过滤：current=只学当前年级 below=当前+低年级 all=全部（自定义词始终可用） */
  function gradeOk(w) {
    if (!w.grade) return true;
    const { grade, range } = state.settings;
    if (range === 'all') return true;
    if (range === 'current') return w.grade === grade;
    return w.grade <= grade;
  }

  /* 新词池：当前年级词为主，低年级温故词 + 高年级挑战词每天限量穿插，教材包优先 */
  function newPool(cap) {
    const grade = state.settings.grade;
    const queues = activePacks().map(p => ({
      textbook: !!p.textbook,
      take: p.textbook ? 2 : 1,
      ws: p.words
        .filter(w => !state.srs[w.word.toLowerCase()] && gradeOk(w))
        .sort((a, b) => a.level - b.level || a.word.localeCompare(b.word))
    })).filter(q => q.ws.length);
    queues.sort((a, b) => (b.textbook ? 1 : 0) - (a.textbook ? 1 : 0));
    const seq = [];
    let more = true;
    while (more) {
      more = false;
      for (const q of queues) {
        for (let k = 0; k < q.take; k++) {
          const w = q.ws.shift();
          if (w) { more = true; seq.push(w.word.toLowerCase()); }
        }
      }
    }
    /* 分池：当前年级（含自定义词）为主池，其它年级为温故池 */
    const main = seq.filter(id => { const w = findWord(id); return !w.grade || w.grade === grade; });
    const other = seq.filter(id => !main.includes(id))
      .sort((a, b) => (findWord(a).grade || grade) - (findWord(b).grade || grade));

    /* 挑战池：高年级词无视词汇范围限量混入（学有余力也够得着） */
    const warmN = Math.min(cap, other.length, Math.max(0, state.settings.warmupPerDay == null ? 1 : state.settings.warmupPerDay));
    const chN = Math.min(Math.max(0, state.settings.challengePerDay == null ? 1 : state.settings.challengePerDay), Math.max(0, cap - warmN));
    const chIds = [];
    if (chN > 0) {
      const cand = [];
      activePacks().forEach(p => p.words.forEach(w => {
        const id = w.word.toLowerCase();
        if (w.grade && w.grade > grade && !state.srs[id] && !main.includes(id) && !other.includes(id)) cand.push(id);
      }));
      cand.sort((a, b) => (findWord(a).grade - findWord(b).grade) || ((findWord(a).level || 1) - (findWord(b).level || 1)));
      chIds.push(...cand.slice(0, chN));
    }

    /* 组合：把温故/挑战词均匀撒进队列 */
    const spice = other.slice(0, warmN).concat(chIds);
    const spiceIdx = new Set();
    for (let j = 0; j < spice.length; j++) spiceIdx.add(Math.min(cap - 1, Math.floor((j + 0.5) * cap / spice.length)));
    const out = [];
    const mainQ = main.slice(), spiceQ = spice.slice(), otherQ = other.slice(warmN);
    for (let i = 0; i < cap; i++) {
      if (spiceIdx.has(i) && spiceQ.length) out.push(spiceQ.shift());
      else if (mainQ.length) out.push(mainQ.shift());
      else if (spiceQ.length) out.push(spiceQ.shift());
      else if (otherQ.length) out.push(otherQ.shift());
      else break;
    }
    return out;
  }

  /* 到期待复习词：错题优先出现 */
  function dueList() {
    const t = todayStr();
    return Object.keys(state.srs)
      .filter(id => state.srs[id].due <= t && findWord(id))
      .sort((a, b) =>
        state.srs[a].due.localeCompare(state.srs[b].due) ||
        weaknessScore(b) - weaknessScore(a) ||
        state.srs[a].box - state.srs[b].box
      );
  }

  /* ---------- 学习记录 ---------- */
  /* 新词首次拼对：进入 SRS + 发贴纸；高年级挑战词金币加成（提示改为直接花金币，不再扣奖励） */
  function masterWord(id, hintsUsed, hadWrong) {
    const t = todayStr();
    const rec = state.srs[id] || { box: 0, ok: 0, bad: 0 };
    rec.box = Math.min(BOX_INTERVALS.length, rec.box + 1);
    rec.due = addDays(t, BOX_INTERVALS[rec.box - 1]);
    rec.ok++;
    if (hadWrong) { rec.bad = (rec.bad || 0) + 1; rec.wrongStreak = 1; rec.lastWrong = t; }
    else rec.wrongStreak = 0;
    rec.learnedAt = rec.learnedAt || t;
    state.srs[id] = rec;
    state.today.newDone++;
    let gold = false, newSticker = false;
    if (!state.album[id]) {
      gold = Math.random() < GOLD_RATE;
      state.album[id] = { at: t, gold };
      newSticker = true;
    }
    const w = findWord(id);
    const isChallenge = !!(w && w.grade && w.grade > state.settings.grade);
    const reward = earn(Math.max(2, COIN_NEW + (isChallenge ? COIN_CHALLENGE_NEW : 0) - (hadWrong ? 2 : 0)));
    if (hadWrong) addMistake();
    const promo = checkRank();
    checkBadges();
    save();
    return { gold, newSticker, reward, promo };
  }

  /* 复习结果；挑战词复习答对小加成 */
  function reviewWord(id, correct) {
    const t = todayStr();
    const rec = state.srs[id];
    if (!rec) return 0;
    if (correct) {
      rec.box = Math.min(BOX_INTERVALS.length, rec.box + 1);
      rec.ok++;
      rec.due = addDays(t, BOX_INTERVALS[rec.box - 1]);
      rec.wrongStreak = 0;
    } else {
      rec.box = Math.max(1, rec.box - 1);
      rec.bad = (rec.bad || 0) + 1;
      rec.wrongStreak = (rec.wrongStreak || 0) + 1;
      rec.lastWrong = t;
      rec.due = addDays(t, 1);
      addMistake();
    }
    state.today.revDone++;
    let reward = 0;
    if (correct) {
      const w = findWord(id);
      const isChallenge = !!(w && w.grade && w.grade > state.settings.grade);
      reward = earn(COIN_REVIEW + (isChallenge ? COIN_CHALLENGE_REVIEW : 0));
    } else reward = earn(1);
    save();
    return reward;
  }

  /* ---------- 错题本 ---------- */
  /* 弱词判定：还在连错中，或错误数多于正确数（连续答对会自然"洗白"） */
  function isWeak(id) {
    const rec = state.srs[id];
    if (!rec) return false;
    return (rec.wrongStreak || 0) > 0 || (rec.bad || 0) > rec.ok;
  }
  function weaknessScore(id) {
    const rec = state.srs[id];
    if (!rec) return 0;
    return (rec.wrongStreak || 0) * 3 + (rec.bad || 0);
  }
  function weakList(cap = 10) {
    return Object.keys(state.srs)
      .filter(id => isWeak(id) && findWord(id))
      .sort((a, b) => weaknessScore(b) - weaknessScore(a))
      .slice(0, cap);
  }

  /* ---------- 版本更新提示 ----------
   * "看过哪一版"单独存一个 key（不混在游戏存档里，家长重置存档不影响） */
  const VER_KEY = 'star-english-seen-ver';
  function seenVersion() { try { return localStorage.getItem(VER_KEY) || ''; } catch (e) { return ''; } }
  function markVersionSeen(v) { try { localStorage.setItem(VER_KEY, v || ''); } catch (e) { /* 存储异常忽略 */ } }

  /* ---------- 金币经济 ----------
   * earn(n, opts): 唯一入账口。受每日上限约束（opts.ignoreCap 可豁免，用于段位/BOSS 等里程碑），
   * 返回实际入账数（触顶时可能小于 n）。入账后立刻刷新顶栏金币。
   * earnScaled(type, base): 可重复活动专用——当天第 1 次全额、第 2 次四折、第 3 次起 1 枚，
   * 引导"首刷"而不是刷重复内容。 */
  function earn(n, opts) {
    let added = Math.max(0, Math.round(n));
    const cap = Math.max(0, state.settings.dailyCoinCap || 0);
    const already = state.today.coinsEarned || 0;
    if (cap > 0 && !(opts && opts.ignoreCap) && already + added > cap) {
      added = Math.max(0, cap - already);
      state.today.capHit = true;
      if (!state.today.capToastShown) {
        state.today.capToastShown = true;
        try { toast(`🪙 今日金币已达上限 ${cap}，明天继续加油！`); } catch (e) { /* UI 未就绪时忽略 */ }
      }
    }
    if (added > 0) {
      state.coins += added;
      state.today.coinsEarned = already + added;
      try { if (typeof updateTop === 'function') updateTop(); } catch (e) { /* UI 未就绪时忽略 */ }
    }
    return added;
  }
  function earnScaled(type, base) {
    if (!state.today.mint) state.today.mint = {};
    const n = state.today.mint[type] || 0;
    state.today.mint[type] = n + 1;
    const mult = n === 0 ? 1 : (n === 1 ? 0.4 : 0);
    const amt = n >= 2 ? 1 : Math.round(base * mult);
    return earn(amt);
  }
  /* 花金币（提示、星盒、装扮）：钱不够返回 false */
  function spend(n) {
    if (state.coins < n) return false;
    state.coins -= n;
    try { if (typeof updateTop === 'function') updateTop(); } catch (e) { /* UI 未就绪时忽略 */ }
    save();
    return true;
  }
  function addCoins(n, opts) { const got = earn(n, opts); save(); return got; }

  /* 护眼提醒（v36）：当天累计用时每跨过一个"护眼间隔"（默认 25 分钟）弹一次休息提醒 */
  function addMinutes(min) {
    const before = state.today.minutes || 0;
    state.today.minutes = Math.min(180, before + min);
    const gap = Math.max(10, state.settings.eyeRestMin || 25);
    const last = state.today.eyeRemindedAt || 0;
    if (state.today.minutes >= last + gap && before < last + gap) {
      state.today.eyeRemindedAt = state.today.minutes;
      setTimeout(() => {
        try {
          if (typeof showModal === 'function' && typeof Sound !== 'undefined') {
            Sound.tap();
            showModal({
              title: '👀 眼睛要休息啦！',
              dismissable: true,
              build(el) {
                el.appendChild(h('div', { class: 'center', style: 'line-height:2' },
                  h('div', { style: 'font-size:56px;margin:6px 0' }, '👀'),
                  h('div', {}, '已经学习 ' + state.today.minutes + ' 分钟啦，眼睛辛苦了！'),
                  h('div', { class: 'tiny', style: 'margin-top:8px;line-height:1.9' },
                    '去窗边看看远处 20 秒，再闭上眼睛数 20 下；' + String.fromCharCode(10) + '站起来伸个懒腰，喝口水再回来。'),
                  h('div', { class: 'tiny', style: 'margin-top:6px;color:var(--gold)' }, '“护眼小卫士 ' + state.pet.name + ' 提示你”')
                ));
              },
              actions: [{ label: '休息好啦，继续！', cls: 'btn-main' }]
            });
          }
        } catch (e) { /* UI 未就绪忽略 */ }
      }, 600);
    }
    save();
  }

  /* ---------- 完成每日任务 ---------- */
  function completeQuest() {
    rollDay(); /* 先结算漏学护盾，连击判定才能用上最新的 lastDone */
    if (state.today.questDone) return;
    const st = state.streak, t = state.today.date;
    state.today.questDone = true;
    earn(COIN_QUEST_BONUS);
    topUpShields(st);
    if (st.lastDone === t) { /* 今天已完成过 */ }
    else if (st.lastDone && diffDays(st.lastDone, t) === 1) st.count++;
    else st.count = 1;
    st.best = Math.max(st.best || 0, st.count);
    st.lastDone = t;
    state.history[t] = { done: true, minutes: state.today.minutes, news: state.today.newDone, revs: state.today.revDone, coins: state.today.coinsEarned || 0 };
    /* 🎃 万圣节糖果彩蛋（v41）：当天首次完成任务 → 南瓜灯爆糖果 + 一整阵糖果雨 + 加餐金币 */
    if (isHalloween()) {
      try {
        const el = document.querySelector('.finish-stamp');
        if (el && typeof burst === 'function') {
          const c = centerOf(el);
          burst(c.x, c.y, { count: 26, emojis: ['🍬', '🎃', '🪙', '👻'], power: 150 });
          floatText(c.x, c.y + 70, '🎃 Trick or Treat! +10 🪙', '#ffb347');
        }
        if (typeof candyRain === 'function') candyRain(24);
      } catch (e) { /* 动画失败不影响入账 */ }
      earn(10);
    }
    checkBadges();
    save();
  }

  /* ---------- 段位与 BOSS ---------- */
  function learnedCount() {
    return Object.keys(state.srs).filter(id => findWord(id)).length;
  }
  function checkRank() {
    let r = 0;
    RANKS.forEach((x, i) => { if (learnedCount() >= x.need) r = i; });
    if (r > (state.rankIdx || 0)) {
      state.rankIdx = r;
      const reward = RANKS[r].reward || 0;
      earn(reward, { ignoreCap: true }); // 段位晋升是里程碑奖励，不受每日上限影响
      state.pendingPromotion = { name: RANKS[r].name, reward, idx: r };
      return state.pendingPromotion;
    }
    return null;
  }
  function rankInfo() {
    const idx = state.rankIdx || 0;
    return { idx, name: RANKS[idx].name, next: RANKS[idx + 1] || null, learned: learnedCount() };
  }
  function bossInfo() {
    const wk = weekKey();
    if (state.boss.week !== wk) state.boss = { week: wk, done: false, best: 0 };
    return state.boss;
  }
  function bossComplete(score, total, passed) {
    const b = bossInfo();
    if (score > (b.best || 0)) { b.best = score; b.total = total; }
    if (passed) b.done = true;
    checkBadges();
    save();
  }
  /* 击伤奖励每周只发一次；返回 true 表示本次是本周第一次击伤 */
  function bossHurtReward() {
    const b = bossInfo();
    if (b.hurtWeek === weekKey()) return false;
    b.hurtWeek = weekKey();
    save();
    return true;
  }

  /* ---------- 金币兑换连击护盾（大额出口） ----------
   * 500 🪙 换一张护盾；持有上限 SHIELD_MAX，每周自动补的 2 张也计入上限。 */
  function buyShield() {
    const st = state.streak;
    topUpShields(st);
    if (st.shields >= SHIELD_MAX) return { ok: false, msg: `护盾已满 ${SHIELD_MAX} 张，先留着用吧` };
    if (!spend(SHIELD_COST)) return { ok: false, msg: '金币还不够' };
    st.shields++;
    checkBadges();
    save();
    return { ok: true, shields: st.shields };
  }

  /* ---------- 成就徽章 ---------- */
  function addMistake() {
    state.today.mistakes = (state.today.mistakes || 0) + 1;
  }
  function markEnglishDone() { state.today.enDone = true; save(); }

  /* ---------- 语文星系 ---------- */
  /* v35 再平衡：语文各模块单价上调（诗词全对 12→16、阅读 3→4/题+全对奖 5→6、
  * 词语 3→4/题、古文 4→4/题+全对奖 5→8），让"一轮语文"和英语核心的收入差距从
  * 5~7 倍缩到 3~4 倍；英语核心（新词 10→8、复习 3→2、任务奖 20→15）同步下调 */
  function markCnStar(poemId, allOk) {
    if (allOk) state.chinese.stars[poemId] = todayStr();
    const got = earnScaled('poem', allOk ? 16 : 5);
    checkBadges();
    save();
    return got;
  }
  function markCnRead(passageId) {
    if (!state.chinese.reads.includes(passageId)) state.chinese.reads.push(passageId);
    save();
  }
  /* 阅读训练营一轮结束统一入账（原来每题发一次，改为整轮一次） */
  function finishCnRead(passageId, correct, total) {
    const got = earnScaled('cnread', correct * 4 + (correct === total ? 6 : 0));
    markCnRead(passageId);
    checkBadges();
    save();
    return got;
  }
  function finishCnWords(correct) {
    const got = earnScaled('cnwords', correct * 4);
    checkBadges();
    save();
    return got;
  }
  /* 小古文一篇读完（原文+3 题），难度高于普通阅读 */
  function finishCnGuwen(passageId, correct, total) {
    if (!state.chinese.guwen.includes(passageId)) state.chinese.guwen.push(passageId);
    const got = earnScaled('guwen', correct * 4 + (correct === total ? 8 : 0));
    checkBadges();
    save();
    return got;
  }
  /* 词族拼读一轮结束 */
  function markPhonicsRound(correct, total) {
    if (!state.phonics) state.phonics = { rounds: 0 };
    state.phonics.rounds = (state.phonics.rounds || 0) + 1;
    const got = earnScaled('phonics', correct * 4 + (correct === total ? 5 : 0));
    checkBadges();
    save();
    return got;
  }
  function addCnWrong(q) {
    const w = state.chinese.wrong;
    if (w.some(x => x.q === q.q)) return;
    /* kind/line 一并存档：诗词填空（kind:'tiles'）复习时仍是字块界面
     * kp（v42）：知识点 id，家长端「知识地图」按它归类；老存档没有这个字段也不影响 */
    w.push({ q: q.q, opts: q.opts, ans: q.ans, tip: q.tip || '', kind: q.kind || '', line: q.line || '', kp: q.kp || '' });
    if (w.length > 20) state.chinese.wrong = w.slice(-20);
    save();
  }
  /* 错题闭环（v40）：语文错题在练习里答对即出本 */
  function clearCnWrong(qText) {
    state.chinese.wrong = (state.chinese.wrong || []).filter(x => x.q !== qText);
    save();
  }
  /* ---------- KET补全对话（v40） ---------- */
  function markKetDone(id) {
    if (!state.ket) state.ket = { done: [] };
    if (!state.ket.done.includes(id)) state.ket.done.push(id);
    save();
  }
  /* ---------- 知识点小测（v42 C 期） ---------- */
  function kpCheckSave(id, ok, total, verdict) {
    if (!state.kpCheck) state.kpCheck = {};
    state.kpCheck[id] = { at: todayStr(), ok, total, verdict };
    save();
  }
  function kpCheckGet(id) { return (state.kpCheck && state.kpCheck[id]) || null; }
  function finishKet(correct, total) {
    const got = earnScaled('ket', correct * 4 + (correct === total ? 6 : 0));
    checkBadges();
    save();
    return got;
  }
  /* ---------- KET 词汇站（v44，词库 CC BY 4.0 来自 Word Atlas） ---------- */
  /* 首学新词：收进图鉴，答对 +2、看过 +1（重学已学词不再发币） */
  function markKetWord(id, ok) {
    if (!state.ketwords) state.ketwords = { learned: {}, wrong: [] };
    if (state.ketwords.learned[id]) return 0;
    state.ketwords.learned[id] = todayStr();
    const got = earnScaled('ketword', ok ? 2 : 1);
    checkBadges();
    save();
    return got;
  }
  function addKetWrong(id) {
    if (!state.ketwords) state.ketwords = { learned: {}, wrong: [] };
    const w = state.ketwords.wrong;
    if (!w.includes(id)) w.push(id);
    if (w.length > 60) state.ketwords.wrong = w.slice(-60);
    save();
  }
  function clearKetWrong(id) {
    const w = (state.ketwords && state.ketwords.wrong) || [];
    const i = w.indexOf(id);
    if (i >= 0) w.splice(i, 1);
    save();
  }
  function finishKetWords(correct, total) {
    const got = earnScaled('ketword', correct === total && total > 0 ? 5 : 0);
    checkBadges();
    save();
    return got;
  }
  /* ---------- 英语知识点错题池（v45）：kind = fams 拼读词族 / dlgs KET对话 / sents 句子默写 ---------- */
  function addEnWrong(kind, id, kp) {
    if (!state.enKp) state.enKp = { fams: [], dlgs: [], sents: [] };
    const pool = state.enKp[kind];
    if (!pool) return;
    if (!pool.some(x => x.id === id)) {
      pool.push({ id, kp: kp || '' });
      if (pool.length > 40) pool.splice(0, pool.length - 40); /* 只留最近 40 条 */
      save();
    }
  }
  function clearEnWrong(kind, id) {
    const pool = state.enKp && state.enKp[kind];
    if (!pool) return;
    const next = pool.filter(x => x.id !== id);
    if (next.length !== pool.length) { state.enKp[kind] = next; save(); }
  }
  /* ---------- 场景词卡（v45 P1-C） ---------- */
  function markSceneWord(w) {
    if (!state.scene) state.scene = { words: {} };
    state.scene.words[w] = todayStr();
    save();
  }
  function finishSceneQuiz(correct, total) {
    const got = earnScaled('scene', correct * 2 + (correct === total && total > 0 ? 3 : 0));
    checkBadges();
    save();
    return got;
  }
  function checkBadges() {
    const t = todayStr();
    ACHIEVEMENTS.forEach(a => {
      if (state.badges[a.id]) return;
      let ok = false;
      try { ok = a.cond(state, { allPacks }); } catch (e) { ok = false; }
      if (ok) {
        state.badges[a.id] = t;
        state.pendingBadges.push(a.id);
      }
    });
  }
  function popPendingBadge() {
    return state.pendingBadges.length ? state.pendingBadges.shift() : null;
  }
  function noteDictation(correct, total) {
    state.dictations.push({ at: todayStr(), correct, total });
    if (state.dictations.length > 10) state.dictations = state.dictations.slice(-10);
    checkBadges();
    save();
  }
  /* ---------- 数学星系 ---------- */
  function addMathWrong(q, a, kp) {
    const m = state.math;
    if (m.wrong.some(x => x.q === q)) return;
    /* kp（v42）：知识点 id，家长端「知识地图」按它归类 */
    m.wrong.push({ q, a, kp: kp || '' });
    if (m.wrong.length > 20) m.wrong = m.wrong.slice(-20);
    save();
  }
  function clearMathWrong(q) {
    state.math.wrong = state.math.wrong.filter(x => x.q !== q);
    save();
  }
  function finishMathRun(correct, seconds, wrongList) {
    ensureToday();
    /* 难度加成：挑战档（两步混合）金币 ×1.5；首刷全额、重刷递减 */
    const lv = state.math.level || 2;
    const base = correct * 1 + (correct >= 15 ? 8 : correct >= 8 ? 4 : 0);
    const coinsGain = earnScaled('sprint', Math.round(base * (lv === 3 ? 1.5 : 1)));
    state.today.mathDone = true;
    const m = state.math;
    const isNewBest = correct > (m.best || 0);
    if (isNewBest) m.best = correct;
    m.runs = m.runs || [];
    m.runs.push({ at: todayStr(), correct, seconds });
    if (m.runs.length > 10) m.runs = m.runs.slice(-10);
    let planetLit = false;
    if (correct >= 10) {
      m.goodRuns = (m.goodRuns || 0) + 1;
      const target = Math.min(10, Math.ceil(m.goodRuns / 2));
      if (target > (m.planets || 0)) { m.planets = target; planetLit = true; }
    }
    completeQuest();
    checkBadges();
    save();
    return { coinsGain, planetLit, planets: m.planets || 0, isNewBest };
  }
  function setMath(k, v) { state.math[k] = v; save(); }
  function addPracticeWrong(item) {
    const m = state.math;
    if (m.wrongP.some(x => x.q === item.q)) return;
    m.wrongP.push({ q: item.text, a: item.ans, tip: item.tip || '', kp: item.kp || '' });
    if (m.wrongP.length > 20) m.wrongP = m.wrongP.slice(-20);
    save();
  }
  function clearPracticeWrong(q) {
    state.math.wrongP = state.math.wrongP.filter(x => x.q !== q);
    save();
  }
  /* 练习场一组结束统一入账（原来每题发一次） */
  function finishPracticeRun(correct) {
    const got = earnScaled('practice', correct * 4);
    save();
    return got;
  }
  /* 次科（科学/道法）一轮结束统一入账（v35 再平衡：3→4/题，全对奖 5→6） */
  function finishSubjectRound(id, correct, total) {
    subjectAddRound(id);
    const got = earnScaled(id, correct * 4 + (correct === total ? 6 : 0));
    save();
    return got;
  }
  /* 数学思维挑战一组结束 */
  function finishThinkRun(correct, total) {
    ensureToday();
    const got = earnScaled('think', correct * 5 + (correct === total ? 8 : 0));
    state.stats.thinkDone = (state.stats.thinkDone || 0) + 1;
    checkBadges();
    save();
    return got;
  }

  /* ---------- 机器伙伴装扮（长期金币出口） ---------- */
  function outfitState() {
    if (!state.pet.outfits) state.pet.outfits = { owned: [], worn: {} };
    return state.pet.outfits;
  }
  function buyOutfit(id) {
    const item = PET_OUTFITS.find(o => o.id === id);
    if (!item) return { ok: false, msg: '没有这个装扮' };
    const o = outfitState();
    if (o.owned.includes(id)) return { ok: false, msg: '已经拥有啦' };
    if (state.coins < item.price) return { ok: false, msg: '金币还不够' };
    state.coins -= item.price;
    o.owned.push(id);
    checkBadges();
    save();
    return { ok: true, item };
  }
  function wearOutfit(cat, id) {
    const o = outfitState();
    if (id) {
      if (!o.owned.includes(id)) return;
      o.worn[cat] = id;
    } else delete o.worn[cat];
    save();
  }
  /* ---------- 神秘星盒（每天限 2 个，概率掉落装扮/金币） ----------
   * 万圣节期间变「南瓜星盒」（v41）：装扮掉率 12% → 25%（普通18%/稀有7%），
   * 限定装扮（hween）只能在此掉落，且掉中装扮时优先 50% 出限定款；过期后限定款绝版 */
  function openStarBox() {
    if ((state.today.boxOpened || 0) >= 2) return { ok: false, msg: '今天已经开过 2 个星盒啦，明天再来！' };
    if (!spend(STAR_BOX_COST)) return { ok: false, msg: '金币还不够' };
    ensureToday();
    state.today.boxOpened = (state.today.boxOpened || 0) + 1;
    state.stats.boxesOpened = (state.stats.boxesOpened || 0) + 1;
    const hw = isHalloween();
    const o = outfitState();
    /* 限定款只在活动期进掉落池；过期后已拥有的保留、未拥有的绝版 */
    const unowned = tier => PET_OUTFITS.filter(x => (tier === 'gold' ? !!x.gold : !x.gold) && !o.owned.includes(x.id) && (!x.hween || hw));
    const roll = Math.random();
    let drop;
    const anyLeft = unowned('normal').length || unowned('gold').length;
    /* v35：装扮掉率 45% → 12%（家长反馈"很快就集齐"）。
     * 普通款 9% / 稀有款 3%，其余 88% 掉金币；装扮池同步扩到 15 件放慢收集节奏。
     * v41：南瓜星盒期间掉率翻倍到 25%（普通18% / 稀有7%） */
    const outfitRate = hw ? 0.25 : 0.12;
    if (!anyLeft || roll < 1 - outfitRate) {
      const c = Math.floor(Math.random() * 36) + 5;
      earn(c, { ignoreCap: true });
      drop = { kind: 'coins', n: c };
    } else {
      const rareN = hw ? 0.07 : 0.03;
      const tier = roll < 1 - outfitRate + rareN ? 'normal' : 'gold';
      let pool = null;
      /* 限定款加权：活动期掉中装扮时一半概率从限定池出 */
      if (hw) {
        const hweenLeft = PET_OUTFITS.filter(x => x.hween && !o.owned.includes(x.id));
        if (hweenLeft.length && Math.random() < 0.5) pool = hweenLeft;
      }
      if (!pool) pool = unowned(tier);
      if (!pool.length) pool = unowned(tier === 'gold' ? 'normal' : 'gold');
      if (pool.length) {
        const item = pool[Math.floor(Math.random() * pool.length)];
        o.owned.push(item.id);
        drop = { kind: 'outfit', item };
      } else {
        earn(40, { ignoreCap: true });
        drop = { kind: 'coins', n: 40 };
      }
    }
    checkBadges();
    save();
    return { ok: true, drop, hween: hw };
  }
  /* 万圣节礼包（v41）：活动期内首次打开 App 弹卡领取南瓜头套；只送一次 */
  function claimHweenGift() {
    if (state.hweenGift) return { ok: false };
    state.hweenGift = true;
    const o = outfitState();
    if (!o.owned.includes('pumpkin')) o.owned.push('pumpkin');
    checkBadges();
    save();
    return { ok: true };
  }
  /* ---------- 英语每日短文 ---------- */
  function markEnRead(pid) {
    if (!state.enRead) state.enRead = { reads: [] };
    if (!state.enRead.reads.includes(pid)) state.enRead.reads.push(pid);
    state.today.enReadDone = true;
    checkBadges();
    save();
  }

  /* ---------- 英语句子默写 ----------
   * 每默写完一句记一个 id（供抽题时优先出新句）；一轮结束后记轮数与最好成绩。 */
  function markSentence(sid) {
    if (!state.sentence) state.sentence = { runs: 0, done: [], best: 0 };
    if (!state.sentence.done.includes(sid)) {
      state.sentence.done.push(sid);
      save();
    }
  }
  function bumpSentenceRun(perfect) {
    if (!state.sentence) state.sentence = { runs: 0, done: [], best: 0 };
    state.sentence.runs = (state.sentence.runs || 0) + 1;
    state.sentence.best = Math.max(state.sentence.best || 0, perfect || 0);
    save();
  }
  /* 句子默写键盘排列：abc=字母顺序（低年级找字母快）/ qwerty=和电脑一致 */
  function setSentenceLayout(layout) {
    if (!state.sentence) state.sentence = {};
    state.sentence.layout = layout === 'qwerty' ? 'qwerty' : 'abc';
    save();
  }
  /* 生词本练习里是否默认展开音标（孩子/家长可切，全练习共用） */
  function setSentenceShowIpa(on) {
    if (!state.sentence) state.sentence = {};
    state.sentence.showIpa = !!on;
    save();
  }
  /* 句中拼错的词计入难词表：之后抽句优先出含这些词的句子，及时复现 */
  function bumpSentenceHard(words) {
    if (!state.sentence) state.sentence = {};
    if (!state.sentence.hard) state.sentence.hard = {};
    words.forEach(w => { state.sentence.hard[w] = (state.sentence.hard[w] || 0) + 1; });
    /* 只留最有价值的 60 个，防止无限增长 */
    const keys = Object.keys(state.sentence.hard);
    if (keys.length > 60) {
      keys.sort((a, b) => state.sentence.hard[b] - state.sentence.hard[a]);
      state.sentence.hard = Object.fromEntries(keys.slice(0, 60).map(k => [k, state.sentence.hard[k]]));
    }
    save();
  }

  /* ---------- 句子默写生词本（v32） ----------
   * 孩子求助过或手动收进的词：{ n: 求助次数, at: 收录日期, from: 来源句子 id,
   * zh: 词库中文释义（库外词为空，界面用原句中文兜底）, ok: 练习拼对次数 }。
   * 练习拼对 2 次算掌握，自动移出本子。 */
  function sentenceNewAdd(word, from) {
    if (!state.sentence) state.sentence = {};
    if (!state.sentence.newWords) state.sentence.newWords = {};
    const k = String(word || '').toLowerCase();
    if (!k) return;
    const nw = state.sentence.newWords;
    if (!nw[k]) {
      const w = findWord(k);
      /* v38：新句库的词多数不在主词库，中文释义依次查句库补充表、拼读词典 */
      const zh = w ? w.zh : ((typeof SENT_WORD_ZH !== 'undefined' && SENT_WORD_ZH[k]) || (typeof phZh !== 'undefined' && phZh(k)) || '');
      nw[k] = { n: 1, at: todayStr(), from: from || '', zh, ok: 0 };
      /* 封顶 60 个：先请出快掌握的（ok 多）里最旧的 */
      const keys = Object.keys(nw);
      if (keys.length > 60) {
        keys.sort((a, b) => ((nw[a].ok || 0) - (nw[b].ok || 0)) || nw[a].at.localeCompare(nw[b].at));
        delete nw[keys[0]];
      }
    } else {
      nw[k].n++;
      const w = findWord(k);
      if (!nw[k].zh) nw[k].zh = (w && w.zh) || (typeof SENT_WORD_ZH !== 'undefined' && SENT_WORD_ZH[k]) || (typeof phZh !== 'undefined' && phZh(k)) || '';
    }
    save();
  }
  function sentenceNewList() {
    const nw = (state.sentence && state.sentence.newWords) || {};
    return Object.keys(nw).map(k => Object.assign({ word: k }, nw[k]))
      .sort((a, b) => b.n - a.n || a.word.localeCompare(b.word));
  }

  /* ---------- 小练笔工坊（v38）：完成给奖励，家长点评另加小奖 ---------- */
  function writingList() { return (state.writing && state.writing.entries) || []; }
  function saveWriting(entry) {
    if (!state.writing) state.writing = { entries: [] };
    state.writing.entries.push(entry);
    /* 作品墙只留最近 30 篇（照片 base64 占空间，防爆 localStorage） */
    if (state.writing.entries.length > 30) state.writing.entries = state.writing.entries.slice(-30);
    const got = earnScaled('writing', 12);
    checkBadges();
    save();
    return got;
  }
  function reviewWriting(idx, stars, note, texts) {
    const e = state.writing && state.writing.entries[idx];
    if (!e) return 0;
    e.stars = stars || e.stars || 0;
    if (note) e.note = note;
    /* 家长誊写（v38.2）：听录音/看照片后帮孩子把文字写进作品（只更新有新内容的格） */
    if (texts && texts.length === 3) {
      ['open', 'mid', 'end'].forEach((k, i) => { if (texts[i]) e[k] = texts[i]; });
    }
    let bonus = 0;
    if (!e.reviewed) { e.reviewed = true; bonus = earnScaled('writing', 2); }
    save();
    return bonus;
  }

  /* ---------- 竞技场（v38）：纪录与奖励，破纪录另有加奖 ---------- */
  function arenaFinish(kind, score) {
    const rec = state.arena[kind] || (state.arena[kind] = { best: 0, plays: 0 });
    rec.plays++;
    const isBest = score > (rec.best || 0);
    if (isBest) rec.best = score;
    const got = earnScaled('arena', Math.max(2, Math.round(score / 2)) + (isBest ? 5 : 0));
    save();
    return { got, isBest };
  }
  /* 练习拼对一次；2 次算掌握并移出本子 */
  function sentenceNewOk(word) {
    const nw = state.sentence.newWords || {};
    const k = String(word || '').toLowerCase();
    const rec = nw[k];
    if (!rec) return { ok: 0, mastered: false };
    rec.ok = (rec.ok || 0) + 1;
    const mastered = rec.ok >= 2;
    if (mastered) delete nw[k];
    save();
    return { ok: rec.ok, mastered };
  }
  function sentenceNewRemove(word) {
    if (!state.sentence || !state.sentence.newWords) return;
    delete state.sentence.newWords[String(word || '').toLowerCase()];
    save();
  }
  /* 生词本练习结算：每掌握一词 +2 币（走 earnScaled 递减体系） */
  function finishSentenceBook(mastered) {
    const got = earnScaled('sbook', Math.max(0, mastered || 0) * 2);
    checkBadges();
    save();
    return got;
  }

  /* ---------- 每日一星（初中知识浸润卡） ----------
   * 每天只发一张：点"看懂了"记入 seen 并 +1 金币（受每日上限约束）。
   * 当天领过后首页只显示"已收下"，防止一天连刷；全部看完后随机重温。 */
  function juniorClaimedToday() {
    const t = todayStr();
    const seen = (state.junior && state.junior.seen) || {};
    return Object.keys(seen).some(id => seen[id] === t);
  }
  function nextJuniorCard() {
    if (typeof JUNIOR_CARDS === 'undefined' || !JUNIOR_CARDS.length) return null;
    const seen = (state.junior && state.junior.seen) || {};
    if (juniorClaimedToday()) {
      const id = Object.keys(seen).find(k => seen[k] === todayStr());
      return JUNIOR_CARDS.find(c => c.id === id) || JUNIOR_CARDS[0];
    }
    return JUNIOR_CARDS.find(c => !seen[c.id]) || JUNIOR_CARDS[Math.floor(Math.random() * JUNIOR_CARDS.length)];
  }
  function markJuniorSeen(id) {
    if (!state.junior) state.junior = { seen: {} };
    if (!state.junior.seen) state.junior.seen = {};
    if (state.junior.seen[id] || juniorClaimedToday()) return { ok: false, already: true };
    state.junior.seen[id] = todayStr();
    earn(1);
    checkBadges();
    save();
    return { ok: true };
  }

  /* ---------- 兑换商店 ---------- */
  function addShopReward(emoji, name, cost) {
    state.shop.rewards.push({ id: 'rw' + Date.now(), emoji: emoji || '🎁', name, cost: Math.max(1, cost) });
    save();
  }
  function removeShopReward(id) {
    state.shop.rewards = state.shop.rewards.filter(r => r.id !== id);
    save();
  }
  function redeemReward(id) {
    const r = state.shop.rewards.find(x => x.id === id);
    if (!r) return { ok: false, msg: '奖励不存在' };
    if (state.shop.pending.some(p => p.rewardId === id)) return { ok: false, msg: '这个奖励已在兑现队列里啦' };
    if (state.coins < r.cost) return { ok: false, msg: '金币还不够' };
    state.coins -= r.cost;
    state.shop.pending.push({ id: 'pd' + Date.now(), rewardId: id, name: r.name, emoji: r.emoji, cost: r.cost, at: todayStr() });
    try { if (typeof updateTop === 'function') updateTop(); } catch (e) { /* UI 未就绪时忽略 */ }
    save();
    return { ok: true };
  }
  function approveRedeem(pid) {
    const p = state.shop.pending.find(x => x.id === pid);
    if (!p) return;
    state.shop.pending = state.shop.pending.filter(x => x.id !== pid);
    state.shop.history.unshift({ at: todayStr(), name: p.name, emoji: p.emoji, cost: p.cost });
    if (state.shop.history.length > 20) state.shop.history = state.shop.history.slice(0, 20);
    save();
  }
  function rejectRedeem(pid) {
    const p = state.shop.pending.find(x => x.id === pid);
    if (!p) return;
    state.shop.pending = state.shop.pending.filter(x => x.id !== pid);
    state.coins += p.cost; // 退还金币
    save();
  }
  function tomorrowDueCount() {
    const t = addDays(todayStr(), 1);
    return Object.keys(state.srs).filter(id => state.srs[id].due === t && findWord(id)).length;
  }

  /* 跟读奖励：每个词只奖一次 +3 金币 */
  function markSpoken(id) {
    if (state.spoken[id]) return { first: false };
    state.spoken[id] = todayStr();
    earn(3);
    checkBadges();
    save();
    return { first: true };
  }
  function markDrillDone() {
    state.stats.drillsDone = (state.stats.drillsDone || 0) + 1;
    checkBadges();
    save();
  }

  /* ---------- 宠物 ---------- */
  function petStage() {
    let idx = 0;
    PET_STAGES.forEach((s, i) => { if (state.pet.fed >= s.need) idx = i; });
    return idx;
  }
  function petKind() {
    const k = (typeof PET_KINDS !== 'undefined') && PET_KINDS.find(x => x.id === state.pet.kind);
    return k || PET_KINDS[0];
  }
  /* 当前物种 + 当前阶段的形态名（v38 起每只伙伴进度独立，pet.fed 即当前伙伴的） */
  function petStageInfo() {
    const kind = petKind();
    return kind.stages[Math.min(petStage(), kind.stages.length - 1)];
  }
  /* 招募新伙伴（金币一次性买断），招募后自动切换为当前伙伴。
   * v38：新伙伴从蛋壳期从零开始养，不再继承别的伙伴的喂食进度 */
  function buyPetKind(id) {
    const k = (typeof PET_KINDS !== 'undefined') && PET_KINDS.find(x => x.id === id);
    if (!k) return { ok: false, msg: '没有这个伙伴' };
    if (state.pet.kinds.includes(id)) return { ok: false, msg: '已经拥有啦' };
    if (state.coins < k.price) return { ok: false, msg: '金币还不够' };
    state.coins -= k.price;
    state.pet.kinds.push(id);
    state.pet.kind = id;
    state.pet.feds[id] = 0;
    state.pet.fed = 0;
    checkBadges();
    save();
    return { ok: true, kind: k };
  }
  /* 已拥有的伙伴之间随时免费切换（各自的喂食进度跟着走） */
  function setPetKind(id) {
    if (!state.pet.kinds.includes(id)) return false;
    state.pet.kind = id;
    state.pet.fed = petFedOf(id);
    save();
    return true;
  }
  function feedPet() {
    if (state.coins < FEED_COST) return null;
    const before = petStage();
    state.coins -= FEED_COST;
    state.pet.fed++;
    state.pet.feds[state.pet.kind] = state.pet.fed;
    const after = petStage();
    checkBadges();
    save();
    return { evolved: after > before, stage: after };
  }
  /* 某只伙伴的喂食进度（没记录过就是 0） */
  function petFedOf(kindId) {
    const feds = state.pet.feds || {};
    return feds[kindId] !== undefined ? feds[kindId] : 0;
  }
  /* 某只伙伴的进化阶段号（衣柜预览各伙伴用） */
  function petStageOf(kindId) {
    let idx = 0;
    PET_STAGES.forEach((s, i) => { if (petFedOf(kindId) >= s.need) idx = i; });
    return idx;
  }
  /* 家长面板：把某只伙伴的成长清零（默认当前伙伴），重新体验进化 */
  function resetPetProgress(kindId) {
    const k = kindId || state.pet.kind;
    if (state.pet.feds) state.pet.feds[k] = 0;
    if (k === state.pet.kind) state.pet.fed = 0;
    save();
  }

  /* ---------- 设置与数据管理 ---------- */
  function setSetting(k, v) { state.settings[k] = v; save(); }

  function addCustomWords(list) {
    let added = 0;
    for (const w of list) {
      const id = w.word.toLowerCase();
      if (findWord(id)) continue;
      if (state.custom.some(c => c.word.toLowerCase() === id)) continue;
      state.custom.push(Object.assign({ cat: 'custom' }, w));
      added++;
    }
    save();
    return added;
  }
  function removeCustomWord(id) {
    state.custom = state.custom.filter(c => c.word.toLowerCase() !== id);
    save();
  }

  function exportJSON() { return JSON.stringify(state, null, 2); }
  function importJSON(text) {
    const obj = JSON.parse(text);
    if (!obj || obj.v !== 1 || !obj.settings) throw new Error('文件格式不对');
    state = Object.assign(freshState(), obj);
    ensureToday();
    save();
  }
  function resetProgress() {
    /* 只清学习记录（图鉴/连击/错题/成长数据），保留设置、词库、金币、兑换商店和宠物装扮 */
    const keep = {
      settings: state.settings,
      pet: { name: state.pet.name, kind: state.pet.kind || 'bot', kinds: state.pet.kinds || ['bot'], fed: 0, feds: {}, outfits: state.pet.outfits || { owned: [], worn: {} } },
      custom: state.custom,
      coins: state.coins,
      shop: state.shop
    };
    state = Object.assign(freshState(), keep);
    save();
  }
  function factoryReset() {
    localStorage.removeItem(KEY);
    state = freshState();
    save();
  }

  /* ---------- 单词保卫战（v48）：教材词塔防 ---------- */
  function finishTdLevel(levelId, stars) {
    state.td.plays = (state.td.plays || 0) + 1;
    const prev = state.td.stars[levelId] || 0;
    if (stars > prev) state.td.stars[levelId] = stars;
    const got = earnScaled('td', 6 + stars * 3);
    checkBadges();
    save();
    return got;
  }
  /* 答错的词进塔防错词池（下一局同册混合时自动加练，答对当场清零） */
  function addTdWrong(item) {
    if (!state.td.wrong.some(x => x.w === item.w)) state.td.wrong.push(item);
    if (state.td.wrong.length > 40) state.td.wrong = state.td.wrong.slice(-40);
    save();
  }
  function clearTdWrong(w) {
    state.td.wrong = state.td.wrong.filter(x => x.w !== w);
    save();
  }

  /* ---------- 环球求知号（v48）：地理新学科 ---------- */
  function finishGeoRound(mode, stars, litNames) {
    state.geo.plays = (state.geo.plays || 0) + 1;
    state.geo.best[mode] = Math.max(state.geo.best[mode] || 0, stars);
    (litNames || []).forEach(n => { if (!state.geo.lit[n]) state.geo.lit[n] = todayStr(); });
    const got = earnScaled('geo', 5 + stars * 3);
    checkBadges();
    save();
    return got;
  }

  /* ---------- 立体建造舱（3D 首发模块）：观察物体 ---------- */
  /* 一关结束：首次答对才有金币（earnScaled 防通胀）；没答对的记下题型，下一局优先再出 */
  function finishCubesLevel(diff, mode, firstTry) {
    const c = state.cubes;
    c.plays = (c.plays || 0) + 1;
    if (firstTry) c.firstTry = (c.firstTry || 0) + 1;
    else c.wrong[mode] = (c.wrong[mode] || 0) + 1;
    const got = firstTry ? earnScaled('cubes', CUBES_COIN[diff] || 4) : 0;
    checkBadges();
    save();
    return got;
  }
  /* 一局结束：记局数、各难度最佳；困难局全对记一次（配"火眼金睛"徽章） */
  function finishCubesRound(diff, firstTryCount, n) {
    const c = state.cubes;
    c.rounds = (c.rounds || 0) + 1;
    c.diff = diff;
    c.best[diff] = Math.max(c.best[diff] || 0, firstTryCount);
    if (diff === 'hard' && firstTryCount >= n) c.perfectHard = (c.perfectHard || 0) + 1;
    checkBadges();
    save();
  }
  /* 下一局排题用：取出错得最多的题型（最多 take 个），取走的从池里扣掉，没排上的留给以后的局 */
  function cubesWrongModes(take) {
    const w = state.cubes.wrong;
    const modes = Object.keys(w).filter(m => w[m] > 0).sort((a, b) => w[b] - w[a]).slice(0, take);
    modes.forEach(m => { w[m] -= 1; });
    save();
    return modes;
  }

  /* ---------- 城堡攻防战（3D 小样）：答题出兵的实时攻防 ---------- */
  /* 一局结束：胜 6 / 平 3 / 负 1（家长 2026-12-06 拍板，走 earnScaled 防通胀）；认输离场的不算局、不给币 */
  function finishBattle(result) {
    const b = state.battle;
    b.plays = (b.plays || 0) + 1;
    if (result === 'win') b.wins = (b.wins || 0) + 1;
    else if (result === 'draw') b.draws = (b.draws || 0) + 1;
    const got = earnScaled('battle', BATTLE_COIN[result] || 1);
    save();
    return got;
  }

  /* ---------- 游戏模块每日次数（2026-12-13）：防沉迷 ----------
   * 上限在 data.js 的 GAME_DAILY。开局即计 1 次（中途退出/认输也算），按当天日期存，
   * 随 today 一起在零点清零（ensureToday）。到数返回 false 且不计数。 */
  function gameStart(id) {
    ensureToday();
    if (!state.today.game) state.today.game = {};
    const n = state.today.game[id] || 0;
    if (n >= (typeof GAME_DAILY !== 'undefined' ? (GAME_DAILY[id] || 0) : 0)) return false;
    state.today.game[id] = n + 1;
    save();
    return true;
  }
  /* 这个模块今天还剩几次 */
  function gameLeft(id) {
    ensureToday();
    const max = typeof GAME_DAILY !== 'undefined' ? (GAME_DAILY[id] || 0) : 0;
    return Math.max(0, max - ((state.today.game && state.today.game[id]) || 0));
  }

  /* ---------- 锦囊道具（v48）：金币购买，Boss战/竞技场/塔防/地球仪中移除错误项 ---------- */
  function buyHint() {
    if ((state.items.hints || 0) >= ITEM_HINT_MAX) return 'full';
    if (!spend(ITEM_HINT_COST)) return 'poor';
    state.items.hints++;
    checkBadges();
    save();
    return 'ok';
  }
  function useHint() {
    if (!(state.items.hints > 0)) return false;
    state.items.hints--;
    if (state.stats) state.stats.hintUsed = (state.stats.hintUsed || 0) + 1;
    checkBadges();
    save();
    return true;
  }

  /* 首次启动检测 */
  function isFirstRun() { return !localStorage.getItem('star-english-greeted'); }
  function markGreeted() { localStorage.setItem('star-english-greeted', '1'); }

  /* ---------- 次科（科学/道法）：周任务与题库状态 ---------- */
  function subjFresh() { return { week: null, rounds: 0, done: {}, wrong: [] }; }
  function subjectState(id) {
    if (!state.subjects[id]) state.subjects[id] = subjFresh();
    const sj = state.subjects[id];
    if (!sj.done) sj.done = {};
    if (!sj.wrong) sj.wrong = [];
    return sj;
  }
  /* 本周完成轮数（跨周自动归零） */
  function subjectWeek(id) {
    const sj = subjectState(id);
    const wk = weekKey();
    if (sj.week !== wk) { sj.week = wk; sj.rounds = 0; }
    return sj.rounds;
  }
  function subjectAddRound(id) {
    const sj = subjectState(id);
    subjectWeek(id);
    sj.rounds++;
    save();
    return sj.rounds;
  }
  function subjectMarkDone(id, lessonId) {
    const sj = subjectState(id);
    sj.done[lessonId] = (sj.done[lessonId] || 0) + 1;
    save();
  }
  function subjectWrong(id) { return subjectState(id).wrong; }
  function subjectAddWrong(id, q) {
    const sj = subjectState(id);
    if (!sj.wrong.some(x => x.q === q.q)) sj.wrong.push(q);
    save();
  }
  function subjectClearWrong(id, q) {
    const sj = subjectState(id);
    sj.wrong = sj.wrong.filter(x => x.q !== q.q);
    save();
  }

  return {
    get state() { return state; },
    load, save, todayStr, addDays, diffDays,
    allPacks, activePacks, isActive, findWord, newPool, dueList,
    masterWord, reviewWord, addMinutes, completeQuest,
    isWeak, weakList, addCoins,
    earnScaled, spend, buyShield, rollDay,
    rankInfo, checkRank, learnedCount, bossInfo, bossComplete, bossHurtReward,
    addMistake, markEnglishDone, checkBadges, popPendingBadge, noteDictation, markDrillDone, markSpoken,
    addMathWrong, clearMathWrong, finishMathRun, setMath, addPracticeWrong, clearPracticeWrong,
    finishPracticeRun, finishSubjectRound, finishThinkRun,
    markCnStar, markCnRead, addCnWrong, clearCnWrong, finishCnRead, finishCnWords, finishCnGuwen, markPhonicsRound,
    markKetDone, finishKet, markKetWord, addKetWrong, clearKetWrong, finishKetWords,
    addEnWrong, clearEnWrong, markSceneWord, finishSceneQuiz,
    kpCheckSave, kpCheckGet,
    subjectWeek, subjectAddRound, subjectMarkDone, subjectWrong, subjectAddWrong, subjectClearWrong,
    addShopReward, removeShopReward, redeemReward, approveRedeem, rejectRedeem, tomorrowDueCount,
    petStage, petStageInfo, petKind, petFedOf, petStageOf, buyPetKind, setPetKind, feedPet, resetPetProgress, setSetting,
    buyOutfit, wearOutfit, openStarBox, claimHweenGift, isHalloween, markEnRead,
    markSentence, bumpSentenceRun, setSentenceLayout, setSentenceShowIpa, bumpSentenceHard,
    sentenceNewAdd, sentenceNewList, sentenceNewOk, sentenceNewRemove, finishSentenceBook,
    writingList, saveWriting, reviewWriting,
    arenaFinish,
    finishTdLevel, addTdWrong, clearTdWrong, finishGeoRound, buyHint, useHint,
    finishCubesLevel, finishCubesRound, cubesWrongModes,
    finishBattle, gameStart, gameLeft,
    nextJuniorCard, markJuniorSeen,
    addCustomWords, removeCustomWord,
    exportJSON, importJSON, resetProgress, factoryReset,
    isFirstRun, markGreeted, FEED_COST, ITEM_HINT_COST, ITEM_HINT_MAX, seenVersion, markVersionSeen
  };
})();
