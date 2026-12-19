/* ============================================================
 * 星际求知号 - 伙伴新玩法（2026-12-19）：星光等级 + 每日委托 + 伙伴天赋 + 伙伴故事
 * 全部放在这个文件里，不改 store.js / data.js 的老代码；用到的存档字段第一次用到时再补（老存档无缝）。
 *  · 星光等级：最终形态后继续喂能量块，每 STAR_NEED 次点亮一颗星，不封顶；给称号 + 身上发光
 *  · 每日委托：每天 3 件学习小事（按日期抽，当天固定），做到了自动发现，奖亲密度 + 少量金币
 *  · 伙伴天赋：每种伙伴一个常驻小本领；伙伴自己长到最终形态升 2 级、点亮 3 颗星升 3 级
 *  · 伙伴故事：亲密度到了就解锁一章（每种伙伴 8 章），让它不只是个会说话的图标
 * 挂载：ui-screens.js 的 renderHome 调 PetExtra.settle()/renderHome()；app.js 之后加载的模块按需调用
 * ============================================================ */

const STAR_NEED = 8;                                    /* 满级后每喂 8 次点亮一颗星 */
const STAR_TITLES = ['微光', '新星', '闪亮', '耀眼', '璀璨', '辉煌', '星河', '传说', '永恒'];
const BOND_STEPS = [0, 5, 15, 30, 50, 80, 120, 180];    /* 亲密度达到即升到对应称号，并解锁对应章节 */
const BOND_NAMES = ['初识', '熟悉', '信任', '默契', '挚友', '知己', '灵魂伙伴', '永恒羁绊'];

const PET_TALENTS = {
  bot:   { emoji: '💡', name: '灵感天线', id: 'dailyHint', vals: [1, 2, 3],
           what: n => `每天打开时，锦囊不足 ${n} 个会自动补到 ${n} 个` },
  cat:   { emoji: '🛡️', name: '猫爪护佑', id: 'weeklyShield', vals: [1, 1, 2],
           what: n => `每周护盾补充时，额外多 ${n} 张` },
  dino:  { emoji: '🔥', name: '龙息节能', id: 'freeFeed', vals: [6, 5, 4],
           what: n => `每喂 ${n} 次能量块，下一次免费` },
  alien: { emoji: '🌀', name: '星云缓流', id: 'quickTime', vals: [3, 5, 8],
           what: n => `信标远征「⚡ 快问」的倒计时多 ${n} 秒` }
};

const PET_STORIES = {
  bot: [
    '「出发」小星是在一颗蓝色星球的车库里被拼好的。第一次亮灯的时候，它对着满地的螺丝钉说："以后就由我来陪你吧。"',
    '「第一次导航」小星第一次领航就迷了路，绕了三圈才找到回家的星轨。它把那条错路也画进地图，标注：走过的路都不白走。',
    '「螺丝钉」小星发现自己少了一颗螺丝钉，走起来吱呀响。它没有难过，反而给自己系了条围巾："听，现在响声变成了歌。"',
    '「星尘收集瓶」小星有一个玻璃瓶，每天捡一粒星尘放进去。日子久了，瓶底渐渐亮起来，像一小片银河。',
    '「暴风雨夜」流星雨砸坏了天线，小星用备用零件修了整整一夜。天亮时它伸了个懒腰："坏了没关系，能修好就很棒。"',
    '「地图背面」小星发现星图的背面还有一整片没人去过的星域。它没有害怕，掏出笔在空白处写下三个字："下一站。"',
    '「小老师」小星开始教更小的探测球认星星。它这才发现：把学会的东西讲给别人听，自己会懂得更牢。',
    '「回家的灯」无论飞多远，小星总留着一盏最亮的灯，朝着那颗蓝色星球。它说："有人等着的地方，就叫家。"'
  ],
  cat: [
    '「喷气背包」星际猫原本只是一只爱睡觉的普通猫。有一天它追一只蝴蝶，一头钻进了一台喷气背包——从此天空成了它家的院子。',
    '「稳稳落地」猫从高处掉下来总能四脚着地。它认真数过，自己已经稳稳落地九十九次了："第一百次的时候要格外小心。"',
    '「尾巴指南针」星际猫的尾巴会朝着有鱼干的星球轻轻摆动。它坚持说这不是嘴馋，这叫"导航天赋"。',
    '「午睡星云」猫找到一朵软软的星云，在上面睡了一整个下午。醒来时身上沾满了亮晶晶的星星，抖一抖就是一场小雨。',
    '「追光」有颗彗星跑得飞快，猫追了三条星轨都没追上。它蹲在原地喘气，忽然笑了："原来追不上也很好玩。"',
    '「捡到一个枕头」猫捡到一台迷路的小探测球，把它揣进喷气背包带回空间站。从那天起，它睡觉时多了一个会发光的枕头。',
    '「胡须雷达」猫的胡须能感觉到很远地方的宇宙风。它用这个本领提醒大家："明天有流星雨，记得关好舱门。"',
    '「月圆之夜」每到月圆，猫都会跳到最高的桅杆上，对着月亮长长地叫一声。没人知道它在说什么，但月亮好像听懂了。'
  ],
  dino: [
    '「破壳」机械小恐龙顶破蛋壳探出头的那一刻，背鳍闪了三下。它说的第一句话是："外面……好亮呀！"',
    '「第一口」小龙咬下第一口能量块，牙齿"叮"的一声。从那天起它记住了：好吃的东西也要慢慢嚼。',
    '「背鳍灯」夜里，小龙的背鳍会一节一节地亮起来，像一串小灯笼。迷路的飞船看见它，就知道空间站在哪里。',
    '「勇敢的记号」小龙追流星时摔了一跤，尾巴歪了。它自己把尾巴掰正，还在上面贴了一颗星星："这是勇敢的记号。"',
    '「长大以后」小龙发现自己的影子一天比一天长，担心长得太大挤不进舱门。后来它发现，大一点的抱抱更暖和。',
    '「吼一声」小龙第一次学着吼，声音又小又哑，像打嗝。它没有放弃，每天对着陨石练习，终于吼出了一圈圆圆的声浪。',
    '「火山口」小龙站在火山口边上，看见自己的影子里映着火光。它挺起背鳍："原来我看起来这么威风！"',
    '「龙王的秘密」大家都叫它深空龙王，可它心里清楚：再威风的龙，也还是喜欢睡前听一个故事。'
  ],
  alien: [
    '「迷路」小紫人坐着小飞碟出门买星云棉花糖，一拐弯就迷了路。它索性把迷路当成旅行，一路画了好几张地图。',
    '「满格的一天」小紫人的触角吸满星光会变成淡紫色。它拍了拍触角宣布："今天是满格的一天！"',
    '「学说话」小紫人刚来时只会说"哔——"。它把听到的每个词都存进小飞碟，现在会说最长的句子是："谢谢你，我的朋友。"',
    '「换个方向」小紫人喜欢倒挂在飞碟边上，倒着看星星："换个方向看，一切都变得很新鲜。"',
    '「紫色的味道」小紫人用星云做了一团棉花糖，分给每个伙伴一口。大家都说没什么味道，只有它咂着嘴说："这是紫色的味道。"',
    '「想家」有一天小紫人躲进飞碟里不肯出来。伙伴们轮流去敲门，它才探出头："我有点想家。"那天大家陪它看了整夜的星星。',
    '「翻译星」小紫人发明了翻译星，能把"哔——"翻译成心里话。第一次用，它听到自己说的是："能遇到你们真好。"',
    '「星云使者」大家叫它星云使者。它把这个词翻译了很多遍，最后确定：意思就是"从很远的地方来，然后留了下来的朋友"。'
  ]
};

/* 每日委托池：get 读的都是存档里现成的"今天做了什么"，到了就自动算完成 */
const COMMISSIONS = [
  { id: 'ket', emoji: '💬', name: '练一组 KET 对话', get: s => (s.today.mint.ket || 0) >= 1 },
  { id: 'read', emoji: '📖', name: '读一篇语文阅读', get: s => (s.today.mint.cnread || 0) >= 1 },
  { id: 'guwen', emoji: '🧧', name: '读一篇小古文', get: s => (s.today.mint.guwen || 0) >= 1 },
  { id: 'poem', emoji: '🕯️', name: '学一首古诗', get: s => (s.today.mint.poem || 0) >= 1 },
  { id: 'enread', emoji: '📚', name: '读一篇英语短文', get: s => !!s.today.enReadDone },
  { id: 'sprint', emoji: '🪐', name: '完成一次口算冲刺', get: s => !!s.today.mathDone },
  { id: 'words', emoji: '🚀', name: '学会今天的新单词', get: s => s.today.newDone >= (s.settings.dailyNew || 1) },
  { id: 'ketword', emoji: '🔤', name: 'KET 词汇站学几个词', get: s => (s.today.mint.ketword || 0) >= 1 },
  { id: 'scene', emoji: '🖼️', name: '场景词卡小测一轮', get: s => (s.today.mint.scene || 0) >= 1 },
  { id: 'voice', emoji: '🗣️', name: '口语星系跟读一轮', get: s => (s.today.mint.voiceread || 0) >= 1 },
  { id: 'think', emoji: '🧠', name: '思维挑战场一轮', get: s => (s.today.mint.think || 0) >= 1 },
  { id: 'geo', emoji: '🌍', name: '环球求知号一轮', get: s => (s.today.mint.geo || 0) >= 1 },
  { id: 'sudoku', emoji: '🔢', name: '数独挑战一题', get: s => (s.today.mint.sudoku || 0) >= 1 },
  { id: 'cinder', emoji: '🔥', name: '打一局信标远征', get: s => ((s.today.game || {}).cinder || 0) >= 1 },
  { id: 'td', emoji: '🛡️', name: '守一局单词保卫战', get: s => ((s.today.game || {}).td || 0) >= 1 },
  /* 每日一星：存档里记着"今天收下的那张卡"（juniorClaimedToday 没有对外导出，这里照它的口径自己判） */
  { id: 'junior', emoji: '🌟', name: '收下今日一星', get: s => {
    const seen = (s.junior && s.junior.seen) || {};
    return Object.keys(seen).some(id => seen[id] === s.today.date);
  } }
];

const PetExtra = {
  /* 存档里的新字段：pet.bond 每只伙伴的亲密度 / pet.quest 当日委托 / pet.talent 天赋的"今天/本周已结算"标记 */
  _pet() {
    const p = Store.state.pet;
    if (!p.bond) p.bond = {};
    if (!p.quest) p.quest = {};
    if (!p.talent) p.talent = {};
    return p;
  },

  /* ---------- 星光等级 ---------- */
  starLv(kindId) {
    const base = PET_STAGES[PET_STAGES.length - 1].need;
    const fed = Store.petFedOf(kindId);
    return fed >= base ? Math.floor((fed - base) / STAR_NEED) : 0;
  },
  starTitle(lv) { return lv <= 0 ? '' : (STAR_TITLES[lv - 1] || `${STAR_TITLES[STAR_TITLES.length - 1]} ${lv}`); },
  starInfo(kindId) {
    const base = PET_STAGES[PET_STAGES.length - 1].need;
    const fed = Store.petFedOf(kindId);
    const lv = this.starLv(kindId);
    const into = fed >= base ? (fed - base) % STAR_NEED : 0;
    return { lv, title: this.starTitle(lv), into, need: STAR_NEED, left: STAR_NEED - into,
      glow: lv <= 0 ? 0 : lv <= 2 ? 1 : lv <= 5 ? 2 : lv <= 8 ? 3 : 4 };   /* 光环档位 */
  },

  /* ---------- 伙伴天赋 ---------- */
  talentTier(kindId) {
    return (Store.petStageOf(kindId) >= PET_STAGES.length - 1 ? 1 : 0) + (this.starLv(kindId) >= 3 ? 1 : 0);
  },
  talentVal(kindId) {
    const t = PET_TALENTS[kindId];
    return t ? t.vals[this.talentTier(kindId)] : 0;
  },
  talentLine(kindId) {
    const t = PET_TALENTS[kindId];
    if (!t) return '';
    return `${t.emoji} 天赋「${t.name}」Lv${this.talentTier(kindId) + 1}：${t.what(this.talentVal(kindId))}`;
  },
  /* 信标远征快问倒计时加成（ui-cinder.js 调）：当前伙伴不是小紫人就是 0 */
  quickBonus() {
    const k = Store.state.pet.kind;
    return (PET_TALENTS[k] && PET_TALENTS[k].id === 'quickTime') ? this.talentVal(k) : 0;
  },

  /* ---------- 亲密度 / 伙伴故事 ---------- */
  bond(kindId) { return (this._pet().bond[kindId]) || 0; },
  bondInfo(kindId) {
    const pts = this.bond(kindId);
    let lv = 0;
    BOND_STEPS.forEach((v, i) => { if (pts >= v) lv = i; });
    const next = BOND_STEPS[lv + 1];
    return { pts, lv, name: BOND_NAMES[lv], next: next === undefined ? 0 : next };
  },
  addBond(kindId, n) {
    const p = this._pet();
    p.bond[kindId] = (p.bond[kindId] || 0) + n;
  },
  storiesUnlocked(kindId) { return this.bondInfo(kindId).lv + 1; },

  /* ---------- 每日委托 ---------- */
  /* 同一天三件委托固定（只看日期，不看哪只伙伴在场——防止来回换伙伴刷奖励） */
  quest() {
    const p = this._pet(), s = Store.state;
    if (!p.quest || p.quest.date !== s.today.date || !Array.isArray(p.quest.ids)) {
      /* 按日期做种子洗牌，取前 3 件 */
      const rnd = this._seeded(s.today.date);
      const idx = COMMISSIONS.map((_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      p.quest = { date: s.today.date, ids: idx.slice(0, 3), done: [false, false, false], bonus: false };
    }
    return p.quest;
  },
  _seeded(str) {
    let h = 1779033703;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = (h >>> 0) || 1;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  },
  /* 每次 renderHome 调一次：结算天赋（每天/每周一次）+ 自动发现完成的委托 */
  settle() {
    const s = Store.state, pet = this._pet(), k = s.pet.kind;
    const t = s.today.date;
    const notes = [];
    if (pet.talent.day !== t) {
      pet.talent.day = t;
      const talent = PET_TALENTS[k];
      if (talent && talent.id === 'dailyHint') {
        const n = this.talentVal(k);
        if (!s.items) s.items = { hints: 0 };
        if ((s.items.hints || 0) < n) { s.items.hints = n; notes.push(`${talent.emoji} ${talent.name}：帮你把锦囊备到了 ${n} 个`); }
      }
    }
    const wk = this._weekKey();
    if (pet.talent.week !== wk) {
      pet.talent.week = wk;
      const talent = PET_TALENTS[k];
      if (talent && talent.id === 'weeklyShield') {
        const n = this.talentVal(k);
        s.streak.shields = Math.min((typeof SHIELD_MAX !== 'undefined' ? SHIELD_MAX : 5) + n, (s.streak.shields || 0) + n);
        notes.push(`${talent.emoji} ${talent.name}：本周护盾多补了 ${n} 张`);
      }
    }
    /* 委托：做到了就自动记上 */
    const q = this.quest();
    let changed = false;
    q.ids.forEach((ci, i) => {
      const c = COMMISSIONS[ci];
      if (q.done[i] || !c) return;
      let ok = false;
      try { ok = !!c.get(s); } catch (e) { ok = false; }
      if (ok) {
        q.done[i] = true; changed = true;
        this.addBond(k, 1);
        Store.addCoins(3);
        notes.push(`✅ 委托完成「${c.name}」 亲密度 +1`);
      }
    });
    if (q.done.every(Boolean) && !q.bonus) {
      q.bonus = true; changed = true;
      this.addBond(k, 2);
      Store.addCoins(10);
      notes.push('🎉 今日委托全部完成！亲密度 +2 · 金币 +10');
    }
    if (changed || notes.length) Store.save();
    notes.forEach((m, i) => setTimeout(() => toast(m), 300 + i * 900));
    return notes.length > 0;
  },
  _weekKey(d = new Date()) {
    /* 与 store.js 的 weekKey 同一算法（周一起算） */
    const start = new Date(d.getFullYear(), 0, 1);
    const day = Math.floor((d - start) / 86400000);
    return `${d.getFullYear()}-${Math.floor((day + start.getDay()) / 7)}`;
  },

  /* ---------- 首页两块：伙伴卡里的天赋/亲密度，和任务下面的"今日委托"卡 ---------- */
  renderHome() {
    const s = Store.state, k = s.pet.kind;
    const ex = $('#pet-extra');
    if (ex) {
      ex.innerHTML = '';
      const tl = this.talentLine(k);
      if (tl) ex.appendChild(h('div', { class: 'tiny', style: 'margin-top:6px;text-align:left' }, tl));
      const b = this.bondInfo(k);
      ex.appendChild(h('div', { class: 'tiny', style: 'margin-top:2px;text-align:left' },
        `💛 亲密度 ${b.pts} · ${b.name}${b.next ? ` · 再 ${b.next - b.pts} 点成为「${BOND_NAMES[b.lv + 1]}」` : ' · 已是最高羁绊'}`));
    }
    const slot = $('#pet-quest-slot');
    if (!slot) return;
    const q = this.quest();
    const nDone = q.done.filter(Boolean).length;
    slot.innerHTML = '';
    slot.appendChild(h('div', { class: 'card pet-quest' + (q.bonus ? ' all-done' : '') },
      h('div', { class: 'pq-head' },
        h('span', { class: 'sec-title', style: 'margin:0' }, `📋 今日委托`),
        h('span', { class: 'tiny' }, q.bonus ? '全部完成 🎉' : `${nDone}/3 · 每件亲密度 +1`)
      ),
      h('div', { class: 'pq-list' }, q.ids.map((ci, i) => {
        const c = COMMISSIONS[ci];
        if (!c) return '';
        return h('div', { class: 'pq-row' + (q.done[i] ? ' done' : '') },
          h('span', { class: 'pq-emoji' }, c.emoji),
          h('span', { class: 'pq-name' }, c.name),
          h('span', { class: 'pq-mark' }, q.done[i] ? '✓' : '…')
        );
      })),
      h('div', { class: 'tiny', style: 'margin-top:6px' }, `三件都完成：亲密度再 +2、金币 +10${q.bonus ? '（已领）' : ''} · 委托在做到的那一刻自动打勾`),
      h('div', { class: 'row-gap', style: 'margin-top:8px' },
        h('button', { class: 'btn small', style: 'flex:1', onclick: () => { Sound.tap(); this.openStory(); } },
          `📖 伙伴故事 ${Math.min(this.storiesUnlocked(k), PET_STORIES[k] ? PET_STORIES[k].length : 0)}/${(PET_STORIES[k] || []).length}`)
      )
    ));
  },

  openStory() {
    const k = Store.state.pet.kind, name = Store.state.pet.name;
    const stories = PET_STORIES[k] || [];
    const b = this.bondInfo(k);
    const unlocked = this.storiesUnlocked(k);
    showModal({
      title: `📖 ${Store.petKind().emoji} ${name} 的故事`,
      build(el) {
        el.appendChild(h('div', { class: 'tiny', style: 'margin-bottom:10px' },
          `亲密度 ${b.pts} · ${b.name}${b.next ? ` · 再 ${b.next - b.pts} 点解锁下一章` : ''} · 做每日委托、带它一起学习，亲密度就会涨`));
        stories.forEach((text, i) => {
          const open = i < unlocked;
          const m = /^「(.+?)」([\s\S]*)$/.exec(text);
          el.appendChild(h('div', { class: 'card story-chapter' + (open ? '' : ' locked') },
            h('div', { style: 'font-weight:800' }, `${open ? '📖' : '🔒'} 第 ${i + 1} 章 ${m ? m[1] : ''}`),
            h('div', { style: 'margin-top:4px;line-height:1.9' }, open ? (m ? m[2] : text) : `亲密度达到 ${BOND_STEPS[i]} 解锁（现在 ${b.pts}）`)
          ));
        });
      }
    });
  }
};

/* 恐龙的天赋"每 N 次喂食免单一次"：包一层 Store.feedPet（满级后的星光喂养同样算次数） */
(function wrapFeedForDino() {
  const orig = Store.feedPet;
  Store.feedPet = function () {
    const s = Store.state, k = s.pet.kind;
    const talent = PET_TALENTS[k];
    if (talent && talent.id === 'freeFeed' && s.coins >= Store.FEED_COST) {
      const every = PetExtra.talentVal(k);
      const next = Store.petFedOf(k) + 1;
      if (next % every === 0) {
        const before = Store.petStage();
        s.pet.fed = next;
        s.pet.feds[k] = next;
        const after = Store.petStage();
        Store.checkBadges();
        Store.save();
        return { evolved: after > before, stage: after, free: true };
      }
    }
    return orig();
  };
})();
