/* ============================================================
 * 星际求知号 - UI 工具箱
 * DOM 构建 / 弹窗 / 提示 / 粒子爆发 / 飞行动画
 * ============================================================ */

const SVG_TAGS = ['svg', 'polyline', 'circle', 'line', 'path', 'rect', 'g', 'text'];
function h(tag, attrs, ...children) {
  const el = SVG_TAGS.includes(tag)
    ? document.createElementNS('http://www.w3.org/2000/svg', tag)
    : document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (v !== null && v !== undefined) el.setAttribute(k, v);
    }
  }
  for (const c of children.flat(9)) {
    if (c === null || c === undefined || c === false) continue;
    el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  return el;
}

const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

/* ---------- 功能图标（v36 第二档）----------
 * 操作类图标（退出/喇叭/翻页）用统一线条 SVG，颜色跟随文字；
 * 奖励与装饰场景（贴纸、行星、伙伴）仍用 emoji。 */
const ICON_PATHS = {
  x: 'M6 6 L18 18 M18 6 L6 18',
  left: 'M14 6 L8 12 L14 18',
  right: 'M10 6 L16 12 L10 18',
  sound: 'M11 5 6.5 9H4a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h2.5L11 19V5z M15.5 9.5a3.6 3.6 0 0 1 0 5 M18.2 7a7.2 7.2 0 0 1 0 10'
};
function icon(name, size = 18) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', ICON_PATHS[name] || ICON_PATHS.x);
  return h('svg', {
    viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
    stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    style: 'flex:none;vertical-align:-3px'
  }, p);
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const rnd = arr => arr[Math.floor(Math.random() * arr.length)];

let toastTimer = null;
function toast(msg, ms = 1800) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

/* 弹窗: showModal({title, build(contentEl), actions:[{label, cls, onClick(close)}]}) */
function showModal({ title, build, actions = [], dismissable = true }) {
  const root = $('#modal-root');
  root.innerHTML = '';
  const box = h('div', { class: 'modal-box' });
  const close = () => { root.classList.remove('show'); root.innerHTML = ''; };
  if (title) box.appendChild(h('div', { class: 'modal-title' }, title));
  const content = h('div', { class: 'modal-content' });
  if (build) build(content, close);
  box.appendChild(content);
  if (actions.length) {
    const bar = h('div', { class: 'modal-actions' });
    for (const a of actions) {
      bar.appendChild(h('button', {
        class: 'btn ' + (a.cls || ''),
        onclick: () => a.onClick ? a.onClick(close) : close()
      }, a.label));
    }
    box.appendChild(bar);
  }
  const wrap = h('div', { class: 'modal-wrap', onclick: e => { if (dismissable && e.target === wrap) close(); } }, box);
  root.appendChild(wrap);
  root.classList.add('show');
  return close;
}

/* 粒子爆发 (页面坐标) */
function burst(x, y, { count = 14, colors = ['#4fd1ff', '#ffd166', '#ff6bd6', '#58e08a'], emojis = null, power = 90 } = {}) {
  const layer = $('#fx-layer');
  for (let i = 0; i < count; i++) {
    const isEmoji = emojis && Math.random() < 0.5;
    const p = h('span', { class: 'particle' },
      isEmoji ? rnd(emojis) : '');
    if (!isEmoji) {
      p.style.width = p.style.height = (5 + Math.random() * 6) + 'px';
      p.style.background = rnd(colors);
      p.style.borderRadius = Math.random() < 0.5 ? '50%' : '2px';
    } else {
      p.style.fontSize = (14 + Math.random() * 12) + 'px';
    }
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    layer.appendChild(p);
    const ang = Math.random() * Math.PI * 2;
    const dist = power * (0.4 + Math.random() * 0.8);
    const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 30;
    p.animate([
      { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.3) rotate(${(Math.random() * 300 - 150)}deg)`, opacity: 0 }
    ], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove();
  }
}

/* 漂浮文字 */
function floatText(x, y, text, color = '#ffd166') {
  const layer = $('#fx-layer');
  const el = h('span', { class: 'float-text' }, text);
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.color = color;
  layer.appendChild(el);
  el.animate([
    { transform: 'translate(-50%,-50%)', opacity: 0 },
    { transform: 'translate(-50%,-140%)', opacity: 1, offset: 0.25 },
    { transform: 'translate(-50%,-260%)', opacity: 0 }
  ], { duration: 1200, easing: 'ease-out' }).onfinish = () => el.remove();
}

/* 元素飞向目标（如贴纸飞入图鉴） */
function flyTo(fromEl, toSel, text, { dur = 800 } = {}) {
  const to = $(toSel);
  if (!fromEl || !to) return;
  const a = fromEl.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const clone = h('div', { class: 'fly-clone' }, text);
  clone.style.left = (a.left + a.width / 2) + 'px';
  clone.style.top = (a.top + a.height / 2) + 'px';
  $('#fx-layer').appendChild(clone);
  const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
  const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
  clone.animate([
    { transform: 'translate(-50%,-50%) scale(2.2)', opacity: 1 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.5)`, opacity: 0.9, offset: 0.85 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0)`, opacity: 0 }
  ], { duration: dur, easing: 'cubic-bezier(.4,.1,.6,1)' }).onfinish = () => {
    clone.remove();
    to.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 300 });
  };
}

/* 学科色顶条（v36 第三档）：进入模块时把学科色挂到题目屏，卡顶色条/印章随之变色 */
function setQuestSub(color) {
  const root = $('#quest-root');
  if (root) root.style.setProperty('--sub', color || 'var(--accent)');
}

/* 空状态小插画：几笔线条画 + 一句话（生词本/记录/商店等空场景） */
const EMPTY_ART = {
  book: '<path d="M12 6c-2-1.6-5-2-8-2v14c3 0 6 .4 8 2 2-1.6 5-2 8-2V4c-3 0-6 .4-8 2z"/><path d="M12 6v14"/><path d="M19 2.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  rocket: '<path d="M13.5 4.5c3 2 4.5 5 4.5 8.5l-3 2h-6l-3-2c0-3.5 1.5-6.5 4.5-8.5L12 3z"/><circle cx="12" cy="10.5" r="2"/><path d="M9.5 17.5 8 21l2.8-.9M14.5 17.5 16 21l-2.8-.9M12 18.5V21"/><path d="M4 6.5l.6 1.5 1.5.6-1.5.6L4 10.7l-.6-1.5L1.9 8.6l1.5-.6z"/>',
  gift: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M4 14h16M12 10v10"/><path d="M12 10c-1.5-3-6-3-6 0 0 1 .9 1.6 2 1.6M12 10c1.5-3 6-3 6 0 0 1-.9 1.6-2 1.6"/><path d="M19.5 3.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>'
};
function emptyArt(kind, tip) {
  const wrap = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  wrap.setAttribute('viewBox', '0 0 24 24');
  wrap.setAttribute('width', 72); wrap.setAttribute('height', 72);
  wrap.setAttribute('fill', 'none');
  wrap.setAttribute('stroke', 'currentColor');
  wrap.setAttribute('stroke-width', '1.6');
  wrap.setAttribute('stroke-linecap', 'round');
  wrap.setAttribute('stroke-linejoin', 'round');
  wrap.setAttribute('style', 'color:var(--accent-text);opacity:.8');
  wrap.innerHTML = EMPTY_ART[kind] || EMPTY_ART.book;
  return h('div', { class: 'empty-art' }, wrap, h('div', { class: 'ea-tip' }, tip));
}

function centerOf(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/* 🎃 糖果雨（v41 万圣节）：从屏幕顶随机位置撒下糖果 emoji，
 * transform 动画（下落+摆动+旋转）结束后自动移除，pointer-events 不挡操作。
 * candyRain(数量, 额外emoji)；默认糖果/南瓜/小幽灵混撒，轻量不伤续航 */
function candyRain(n = 14, extraEmojis = []) {
  const pool = ['🍬', '🎃', '👻', '🦇'].concat(extraEmojis || []);
  const drop = document.createElement('div');
  drop.className = 'candy-rain';
  document.body.appendChild(drop);
  for (let i = 0; i < n; i++) {
    const c = document.createElement('span');
    c.className = 'candy-drop';
    c.textContent = pool[Math.floor(Math.random() * pool.length)];
    c.style.left = (Math.random() * 96 + 2) + 'vw';
    c.style.fontSize = (16 + Math.random() * 12) + 'px';
    c.style.setProperty('--sway', (Math.random() * 90 - 45).toFixed(0) + 'px');
    c.style.animationDuration = (5.5 + Math.random() * 4.5).toFixed(2) + 's';
    c.style.animationDelay = (Math.random() * 2.2).toFixed(2) + 's';
    c.addEventListener('animationend', () => c.remove());
    drop.appendChild(c);
  }
  /* 兜底清理：所有糖落完（最迟约 12s）把容器也摘掉 */
  setTimeout(() => drop.remove(), 12500);
}

/* ---------- 锦囊道具（v48） ----------
 * useHintOnce(optsEl)：消耗一枚锦囊，把 optsEl 内 data-ok="0" 的选项随机禁用 2 个。
 * Boss战/竞技场/塔防/地球仪在渲染选项后放一个「💡 锦囊」按钮调它。
 * 返回 true=已生效（已扣库存）；false=没锦囊或无可排除项（不扣）。 */
function hintWeaken(optsEl, n = 2) {
  const wrongs = [...optsEl.querySelectorAll('[data-ok="0"]:not(.right):not([disabled])')];
  shuffle(wrongs);
  const hit = wrongs.slice(0, n);
  hit.forEach(b => { b.disabled = true; b.classList.add('hint-out'); });
  return hit.length;
}
function useHintOnce(optsEl) {
  if (typeof Store === 'undefined') return false;
  const live = optsEl ? optsEl.querySelectorAll('[data-ok="0"]:not(.right):not([disabled])').length : 0;
  if (!live) { toast('这一题没有可排除的选项啦'); return false; }
  if (!Store.useHint()) { toast('💡 锦囊用完了，去「成长与奖励」买一个吧'); return false; }
  const got = hintWeaken(optsEl);
  if (got) toast('💡 锦囊生效！排除了 ' + got + ' 个错误选项');
  return got > 0;
}
/* 生成「💡 锦囊」小按钮（锦囊不足时置灰但可点，点了给引导提示） */
function hintBtn(optsEl) {
  const n = (typeof Store !== 'undefined' && Store.state.items && Store.state.items.hints) || 0;
  return h('button', {
    class: 'btn small hint-btn' + (n > 0 ? '' : ' hint-none'),
    onclick: (e) => { e.stopPropagation(); useHintOnce(optsEl); if (typeof Store !== 'undefined') e.target.closest('.hint-btn').textContent = '💡 锦囊×' + ((Store.state.items.hints || 0)); }
  }, '💡 锦囊×' + n);
}

/* ---------- 游戏每日次数（2026-12-13）：防沉迷 ----------
 * 上限在 data.js 的 GAME_DAILY；开局时调 Store.gameStart(id)，返回 false 就是今天到数了。
 * dailyText(id)：模块首页那行提示，如「🎮 今日 2/5 次」；到数后换成"明天再来"。
 * dailyFull(id, goHome)：到数时弹窗说明，关掉后回模块首页。 */
function dailyText(id) {
  const max = GAME_DAILY[id] || 0;
  const used = max - Store.gameLeft(id);
  return used >= max ? `🎮 今天 ${max} 次已经玩完啦，明天再来` : `🎮 今日 ${used}/${max} 次`;
}
function dailyFull(id, goHome) {
  if (typeof Sound !== 'undefined') Sound.tap();
  showModal({
    title: '🎮 今天的次数用完啦',
    build: c => c.appendChild(h('div', { style: 'text-align:center;line-height:2' },
      h('div', { style: 'font-size:48px;margin:6px 0' }, '😴'),
      h('div', {}, `这个游戏今天已经玩了 ${GAME_DAILY[id] || 0} 次`),
      h('div', { class: 'tiny', style: 'margin-top:6px' }, '去休息一下眼睛吧，明天零点以后次数会重新开始～'))),
    actions: [{ label: '好的，明天再来', cls: 'btn-main big', onClick: close => { close(); if (goHome) goHome(); } }],
  });
}
