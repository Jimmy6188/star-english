/* ============================================================
 * 立体建造舱（3D 首发模块）—— 数学·观察物体（人教版四下《观察物体（二）》）
 * 三种玩法，各对应课本里的一种课后题：
 *   👀 看一看：看一个积木造型，选出"从上面 / 前面 / 左面看"的图形
 *   🔨 搭一搭：按"图纸"（视图 + 方块数）把它搭出来，符合图纸的搭法都算对
 *   🔢 数一数：数一共有几块（被挡住的也要数），答完拆开看
 * 规则（家长 2026-12-05 拍板）：一局 5 关；金币 简单4 / 中等6 / 困难9，首次答对才有
 *   （Store.finishCubesLevel → earnScaled 防通胀）；答错的题型下一局优先再出；
 *   简单关随便转，中等 / 困难"先想后转"——答完才解锁旋转来验证。
 *   答对 / 答错在底部提示条上整条变色（✅ / ❌）；结算后点关数可以回看造型和正确答案；
 *   💡 锦囊沿用现成道具（data.ITEM_HINT_COST）：选择题排除错项，搭一搭显示 6 秒"影子"，用过不算首次答对。
 * 技术：three.js（js/lib/three.min.js，由 tools/build-three.js 生成）。本文件是 ES module，
 *   首页瓦片点开时才动态 import()，不进首屏；加载失败或 WebGL 用不了都不影响主应用。
 * ============================================================ */
import * as THREE from './lib/three.min.js';

const { OrbitControls } = THREE;      // 触屏轨道控制器（打包时并进来的 three.js 官方扩展）

const N = 5;                 // 底板 5×5 格
const MAXH = 5;              // 最多叠 5 层
const ROUND_N = 5;           // 一局 5 关（约 3–5 分钟）
const PALETTE = ['#ff8a65', '#ffd54f', '#4fc3f7', '#81c784', '#ba68c8', '#f06292'];
const FOV_HOME = 36;         // 平时看的透视视角
const FOV_VIEW = 8;          // "前面/上面/左面"用的窄视角：接近课本上的平面图，方便和选项对照

const MODES = {
  view:  { emoji: '👀', name: '看一看', tip: '选出从某个方向看到的图形' },
  build: { emoji: '🔨', name: '搭一搭', tip: '按图纸把积木搭出来' },
  count: { emoji: '🔢', name: '数一数', tip: '数清一共有几块，藏起来的也算' },
};
const MODE_IDS = ['view', 'build', 'count'];
const DIRS = { front: '前面', top: '上面', left: '左面' };
const DIFFS = [
  { id: 'easy',   emoji: '🌱', name: '简单', n: [4, 6],  maxH: 2, minH: 0, opts: 3, lock: false, dirs: ['front'],                 tip: '随便转 · 3 选 1 · 图纸只给前面' },
  { id: 'medium', emoji: '🌿', name: '中等', n: [6, 9],  maxH: 3, minH: 1, opts: 4, lock: true,  dirs: ['front', 'top'],         tip: '先想后转 · 4 选 1 · 图纸给前面和上面' },
  { id: 'hard',   emoji: '🌳', name: '困难', n: [9, 13], maxH: 4, minH: 2, opts: 4, lock: true,  dirs: ['front', 'top', 'left'], tip: '先想后转 · 方块更多更密 · 图纸给三面' },
];
/* 答错一次时的小提示 / 揭晓后的讲解 */
const TIPS = {
  'view-front': '小提示：从前面看，只看每一列（从左到右的位置）最高叠到几层。',
  'view-top': '小提示：从上面看，只看每个位置有没有方块，不管它叠了几层。',
  'view-left': '小提示：站到积木的左边看，积木的"前面"会出现在画面右边。',
  count: '小提示：被挡住的方块看不见，但每块悬空的方块下面一定还有方块撑着。',
  build: '小提示：先照"上面"的图纸摆好位置，再按"前面"的图纸加高。',
};
const EXPL = {
  'view-front': '从前面看：后面的方块被前面的挡住，连成一片。',
  'view-top': '从上面看：只能看出"这个位置有没有方块"，看不出叠了几层。',
  'view-left': '从左面看：积木的前面在画面右边。',
  build: '符合图纸的搭法可能不止一种，你找到的是其中一种。',
};

/* ---------- 随机数与出题 ---------- */
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const ri = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function shuffled(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const key = (x, y, z) => x + ',' + y + ',' + z;

/* 随机搭一个"连成一体、不悬空"的造型：从中间起步，往已有方块的四周或正上方长 */
function genShape(rng, n, maxH) {
  const first = { x: 2 + ri(rng, -1, 1), y: 0, z: 2 + ri(rng, -1, 1) };
  const map = new Map([[key(first.x, 0, first.z), first]]);
  for (let guard = 0; map.size < n && guard < 600; guard++) {
    const c = pick(rng, [...map.values()]);
    const cands = [];
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const p = { x: c.x + dx, y: c.y, z: c.z + dz };
      if (p.x >= 0 && p.x < N && p.z >= 0 && p.z < N && !map.has(key(p.x, p.y, p.z))
        && (p.y === 0 || map.has(key(p.x, p.y - 1, p.z)))) cands.push(p);
    }
    const up = { x: c.x, y: c.y + 1, z: c.z };
    if (c.y + 1 < maxH && !map.has(key(up.x, up.y, up.z)) && rng() < 0.5) cands.push(up);
    if (cands.length) { const p = pick(rng, cands); map.set(key(p.x, p.y, p.z), p); }
  }
  return [...map.values()];
}

/* 视图轮廓：把方块"压扁"成哪些格子有方块。(0,0) 在小方格图的左上角。
 *   前面：横 = x，纵 = y（上为顶）
 *   上面：横 = x，纵 = z（画面下方是积木的"前面"，和课本"从上面看"的图一致）
 *   左面：横 = z（画面右边是积木的"前面"，和课本"站到左边看"一致），纵 = y */
function silhouette(cells, dir) {
  let minX = 9, maxX = -9, minZ = 9, maxZ = -9, maxY = -1;
  for (const c of cells) {
    minX = Math.min(minX, c.x); maxX = Math.max(maxX, c.x);
    minZ = Math.min(minZ, c.z); maxZ = Math.max(maxZ, c.z);
    maxY = Math.max(maxY, c.y);
  }
  const s = dir === 'top' ? { w: maxX - minX + 1, h: maxZ - minZ + 1, set: new Set() }
    : dir === 'front' ? { w: maxX - minX + 1, h: maxY + 1, set: new Set() }
      : { w: maxZ - minZ + 1, h: maxY + 1, set: new Set() };
  for (const c of cells) {
    if (dir === 'front') s.set.add((c.x - minX) + ',' + (maxY - c.y));
    else if (dir === 'top') s.set.add((c.x - minX) + ',' + (c.z - minZ));
    else s.set.add((c.z - minZ) + ',' + (maxY - c.y));
  }
  return s;
}
const silEq = (a, b) => a.w === b.w && a.h === b.h && a.set.size === b.set.size && [...a.set].every(k => b.set.has(k));

/* ---------- 锁定视角的可推断性检查 ----------
 * "先想后转"的初始机位就是引擎里的 HOME：r=12 / phi=1.0 / theta=0.7，看向 (0,1,0)；
 * 方块世界坐标 = (x-2, y+0.5, z-2)。从机位对每个方块的 6 个面心各打一条射线，
 * 全被别的方块挡住 = 从初始画面完全看不见。
 * 用途：出题时保证"不转也能推出来"，避免孩子遇到无解关（2026-12-07 反馈）。 */
const HOME_CAM = {
  x: 12 * Math.sin(1.0) * Math.sin(0.7),
  y: 1 + 12 * Math.cos(1.0),
  z: 12 * Math.sin(1.0) * Math.cos(0.7),
};
function rayHitsBox(o, d, b, maxT) {
  let t0 = 0, t1 = maxT;
  for (const ax of ['x', 'y', 'z']) {
    const mn = b[ax] - 0.5, mx = b[ax] + 0.5;
    if (Math.abs(d[ax]) < 1e-9) {
      if (o[ax] < mn || o[ax] > mx) return false;
    } else {
      let ta = (mn - o[ax]) / d[ax], tb = (mx - o[ax]) / d[ax];
      if (ta > tb) { const t = ta; ta = tb; tb = t; }
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
      if (t0 > t1) return false;
    }
  }
  return t0 < maxT - 1e-6;
}
function visibleCells(shape) {
  const blocks = shape.map(c => ({ x: c.x - (N - 1) / 2, y: c.y + 0.5, z: c.z - (N - 1) / 2 }));
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  return shape.filter((c, idx) => {
    const b = blocks[idx];
    for (const [dx, dy, dz] of dirs) {
      const fx = b.x + dx * 0.5, fy = b.y + dy * 0.5, fz = b.z + dz * 0.5;
      const vx = fx - HOME_CAM.x, vy = fy - HOME_CAM.y, vz = fz - HOME_CAM.z;
      const len = Math.hypot(vx, vy, vz);
      const d = { x: vx / len, y: vy / len, z: vz / len };
      let blocked = false;
      for (let j = 0; j < blocks.length; j++) {
        if (j === idx) continue;
        if (rayHitsBox(HOME_CAM, d, blocks[j], len)) { blocked = true; break; }
      }
      if (!blocked) return true;
    }
    return false;
  });
}

function silTweak(s, col, row, add) {
  const set = new Set(s.set);
  if (add) set.add(col + ',' + row); else set.delete(col + ',' + row);
  return { w: s.w, h: s.h, set };
}
function silFlip(s) {
  const set = new Set();
  for (const k of s.set) { const [c, r] = k.split(',').map(Number); set.add((s.w - 1 - c) + ',' + r); }
  return { w: s.w, h: s.h, set };
}

function viewDistractors(rng, ans, shape, need, diffId) {
  const out = [];
  const push = s => { if (s && s.set.size > 0 && !silEq(s, ans) && !out.some(o => silEq(o, s))) out.push(s); };
  const adds = [], rems = [];
  for (let r = 0; r < ans.h; r++) {
    for (let c = 0; c < ans.w; c++) {
      const k = c + ',' + r;
      if (ans.set.has(k)) { if (ans.set.size > 1) rems.push(silTweak(ans, c, r, false)); }
      /* 只加"贴着已有格子"的空格，不然出现飘着的一格，一眼就看出不对 */
      else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => ans.set.has((c + dc) + ',' + (r + dr)))) adds.push(silTweak(ans, c, r, true));
    }
  }
  const tweaks = shuffled(rng, adds.concat(rems));
  const others = shuffled(rng, ['front', 'top', 'left'].map(d => silhouette(shape, d)));
  /* 简单：干扰项差得明显（镜像、别的方向）；中等 / 困难：优先"只差一格"，得仔细看 */
  const cands = diffId === 'easy' ? [silFlip(ans)].concat(others, tweaks) : tweaks.concat([silFlip(ans)], others);
  for (const s of cands) { if (out.length >= need) break; push(s); }
  /* 兜底：实在凑不够，放宽到任意格子 */
  for (let r = 0; r < ans.h && out.length < need; r++) for (let c = 0; c < ans.w && out.length < need; c++) push(silTweak(ans, c, r, true));
  for (let r = 0; r < ans.h && out.length < need; r++) for (let c = 0; c < ans.w && out.length < need; c++) push(silTweak(ans, c, r, false));
  return out;
}

/* 按造型出题；n 是造型实际的方块数 */
function buildQuestion(mode, diff, shape, rng) {
  const n = shape.length;
  const L = { mode, diff: diff.id, n, shape, tries: 0, solved: false, firstTry: false, coins: 0 };
  if (mode === 'view') {
    /* 锁定视角：只允许选"从初始画面就能确定"的方向；三个方向都不行就标记 ambiguous，
       让 makeLevel 换造型（兜底仍会出题，但 renderLevel 会解锁视角）。 */
    let dirs = ['front', 'top', 'left'];
    if (diff.lock) {
      const vis = visibleCells(shape);
      dirs = dirs.filter(d => silEq(silhouette(shape, d), silhouette(vis, d)));
      if (!dirs.length) { L.ambiguous = true; dirs = ['front', 'top', 'left']; }
    }
    L.dir = pick(rng, dirs);
    const ans = silhouette(shape, L.dir);
    L.options = shuffled(rng, [ans].concat(viewDistractors(rng, ans, shape, diff.opts - 1, diff.id)));
    L.answer = L.options.findIndex(o => silEq(o, ans));
  } else if (mode === 'count') {
    /* 锁定视角：藏起来的方块必须能用"上面有方块撑着"推出来（同列上方有可见块），
       否则孩子不转根本没法数——这是反馈里"根本无法答对"的根因。 */
    if (diff.lock) {
      const vis = new Set(visibleCells(shape).map(c => key(c.x, c.y, c.z)));
      const inferable = shape.every(c => vis.has(key(c.x, c.y, c.z))
        || shape.some(o => vis.has(key(o.x, o.y, o.z)) && o.x === c.x && o.z === c.z && o.y > c.y));
      if (!inferable) L.ambiguous = true;
    }
    const near = shuffled(rng, [n - 1, n + 1, n - 2, n + 2, n + 3]).filter(v => v >= 1).slice(0, diff.opts - 1);
    L.options = shuffled(rng, [n].concat(near));
    L.answer = L.options.indexOf(n);
  } else {
    L.dirs = diff.dirs;
    L.blueprints = {};
    diff.dirs.forEach(d => { L.blueprints[d] = silhouette(shape, d); });
  }
  return L;
}

function makeLevel(mode, diff, seed) {
  const rng = mulberry32(seed);
  /* 数一数必须有叠起来的方块（平铺一层的造型一眼数完，谈不上"被挡住的也要数"） */
  const minH = mode === 'count' ? Math.max(1, diff.minH) : diff.minH;
  /* 挑造型：块数要够、层数要够（平铺一层的造型图纸一眼看穿，中等 / 困难不要）、看一看的干扰项要凑得齐 */
  let shape = [], L = null;
  for (let attempt = 0; attempt < 40 && !L; attempt++) {
    shape = genShape(rng, ri(rng, diff.n[0], diff.n[1]), diff.maxH);
    if (shape.length < diff.n[0]) continue;
    if (Math.max(...shape.map(c => c.y)) < minH) continue;
    const cand = buildQuestion(mode, diff, shape, rng);
    if (cand.ambiguous) continue;                 /* 锁定视角下不转就能推出来的造型 */
    if (mode !== 'view' || cand.options.length >= diff.opts) L = cand;
  }
  return L || buildQuestion(mode, diff, shape, rng);     // 兜底：实在挑不到就用最后一个造型
}

/* 检查搭出来的造型是否符合图纸：每张图纸的格子都要对上，方块数也要一样（位置偏了不要紧） */
function checkBuild(L, cells) {
  const bad = [], marks = {};
  for (const d of L.dirs) {
    const mine = silhouette(cells, d), want = L.blueprints[d];
    const missing = [...want.set].filter(k => !mine.set.has(k));
    const extra = [...mine.set].filter(k => !want.set.has(k));
    if (missing.length || extra.length || mine.w !== want.w || mine.h !== want.h) bad.push(d);
    marks[d] = { missing, extra };
  }
  return { ok: !bad.length && cells.length === L.n, bad, marks, count: cells.length };
}

/* 把一种正确搭法平移到"和孩子已搭的方块重合最多"的位置（搭一搭不看摆在底板哪里）；
 * 重合数一样就取更靠中间的。孩子一块都没搭时，就是摆在正中间。给锦囊的"影子"用 */
function alignShape(L, mine) {
  const has = new Set(mine.map(c => key(c.x, c.y, c.z)));
  const xs = L.shape.map(c => c.x), zs = L.shape.map(c => c.z);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
  let best = null;
  for (let dx = -minX; dx <= N - 1 - maxX; dx++) {
    for (let dz = -minZ; dz <= N - 1 - maxZ; dz++) {
      let hit = 0;
      for (const c of L.shape) if (has.has(key(c.x + dx, c.y, c.z + dz))) hit++;
      const off = Math.abs((minX + maxX) / 2 + dx - (N - 1) / 2) + Math.abs((minZ + maxZ) / 2 + dz - (N - 1) / 2);
      if (!best || hit * 100 - off > best.score) best = { dx, dz, score: hit * 100 - off };
    }
  }
  return L.shape.map(c => ({ x: c.x + best.dx, y: c.y, z: c.z + best.dz }));
}

/* 把视图轮廓画成小方格图（SVG）。实心格用当前文字色；marks 用来标出"图纸上这格有方块、我还没搭到" */
function silSVG(s, size, marks) {
  const cell = Math.max(10, Math.min(18, Math.floor(size / Math.max(s.w, s.h))));
  const w = s.w * cell, hgt = s.h * cell;
  let r = '';
  for (let row = 0; row < s.h; row++) {
    for (let col = 0; col < s.w; col++) {
      const k = col + ',' + row;
      const x = col * cell + 1, y = row * cell + 1, c = cell - 2;
      if (s.set.has(k)) r += `<rect x="${x}" y="${y}" width="${c}" height="${c}" rx="2" fill="currentColor"/>`;
      else r += `<rect x="${x}" y="${y}" width="${c}" height="${c}" rx="2" fill="none" stroke="currentColor" stroke-opacity=".28" stroke-width="1.2"/>`;
      if (marks && marks.missing.includes(k)) r += `<rect x="${x}" y="${y}" width="${c}" height="${c}" rx="2" fill="var(--red)"/>`;
      else if (marks && marks.extra.includes(k)) r += `<rect x="${x}" y="${y}" width="${c}" height="${c}" rx="2" fill="var(--orange, #ff9f43)"/>`;
    }
  }
  return `<svg viewBox="0 0 ${w} ${hgt}" width="${w}" height="${hgt}" aria-hidden="true">${r}</svg>`;
}

/* ============================================================
 * 3D 引擎：场景 / 相机 / 方块 / 点按（画面在动才逐帧画，静止不耗电）
 * ============================================================ */
function createEngine(onDispose) {
  const THEME = {                              // 3D 场景配色跟随主应用深浅色
    dark:  { bg: '#101832', board: '#2a3370', grid: '#5563b8', ground: 0x8090d8, shadow: 0.35, ghostLine: 0xeaf2ff },
    light: { bg: '#dfe6f7', board: '#f6f8ff', grid: '#b9c3e6', ground: 0xc8d2ea, shadow: 0.18, ghostLine: 0x1c2c50 },
  };
  const theme = () => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  let t = theme();

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.className = 'cb-canvas';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(THEME[t].bg);
  const camera = new THREE.PerspectiveCamera(FOV_HOME, 1, 0.5, 60);
  const TARGET = new THREE.Vector3(0, 1, 0);
  const HOME = { r: 12, phi: 1.0, theta: 0.7, fov: FOV_HOME };
  /* "前面/上面/左面"：窄视角 + 离远一点 ≈ 课本上的平面图（透视变形很小）。
   * 取景按最坏情况留余量：困难档最高 4 层，镜头瞄在 1 层高处，所以前面 / 左面要退到 48 才切不到顶；
   * 上面视图还要连底板前的"前面"标牌一起装下，离得更远 */
  const VIEWS = {
    front: { r: 48, phi: Math.PI / 2 - 0.02, theta: 0, fov: FOV_VIEW },
    top: { r: 60, phi: 0.02, theta: 0, fov: FOV_VIEW },
    left: { r: 48, phi: Math.PI / 2 - 0.02, theta: -Math.PI / 2, fov: FOV_VIEW },
    home: HOME,
  };
  const posOf = v => new THREE.Vector3().setFromSphericalCoords(v.r, v.phi, v.theta).add(TARGET);
  camera.position.copy(posOf(HOME));
  camera.lookAt(TARGET);

  /* 灯光 */
  const hemi = new THREE.HemisphereLight(0xffffff, THEME[t].ground, 1.3);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(6, 12, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -6; sun.shadow.camera.right = 6;
  sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 40;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  sun.target.position.copy(TARGET);
  scene.add(sun, sun.target);

  /* 底板 + 格线 + "前面"标记牌 */
  const demo = new THREE.Group();
  scene.add(demo);
  const boardMat = new THREE.MeshStandardMaterial({ color: THEME[t].board, roughness: 0.9 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(N, 0.3, N), boardMat);
  board.position.y = -0.15;                     // 顶面正好在 y=0
  board.castShadow = true;
  board.receiveShadow = true;
  demo.add(board);
  const gridMat = new THREE.LineBasicMaterial({ color: THEME[t].grid });
  const gridPts = [];
  for (let i = 0; i <= N; i++) {
    const a = -N / 2 + i;
    gridPts.push(
      new THREE.Vector3(a, 0.002, -N / 2), new THREE.Vector3(a, 0.002, N / 2),
      new THREE.Vector3(-N / 2, 0.002, a), new THREE.Vector3(N / 2, 0.002, a));
  }
  demo.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gridPts), gridMat));
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 256; signCanvas.height = 128;
  const sg = signCanvas.getContext('2d');
  sg.font = '800 86px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
  sg.textAlign = 'center'; sg.textBaseline = 'middle';
  sg.lineWidth = 16; sg.strokeStyle = 'rgba(10, 16, 40, 0.9)';
  sg.strokeText('前面', 128, 70);
  sg.fillStyle = '#ffd166';
  sg.fillText('前面', 128, 70);
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: signTex, transparent: true }));
  sign.rotation.x = -Math.PI / 2;
  sign.position.set(0, 0.012, N / 2 + 0.8);
  demo.add(sign);
  const shadowMat = new THREE.ShadowMaterial({ opacity: THEME[t].shadow });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), shadowMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.301;
  ground.receiveShadow = true;
  scene.add(ground);

  /* 方块 */
  const cubeGeo = new THREE.BoxGeometry(0.92, 0.92, 0.92);
  const matCache = new Map();
  const cubeMat = hex => {
    if (!matCache.has(hex)) matCache.set(hex, new THREE.MeshStandardMaterial({ color: hex, roughness: 0.5 }));
    return matCache.get(hex);
  };
  const cells = new Map();                      // "x,y,z" → Mesh
  const world = (x, y, z) => new THREE.Vector3(x - (N - 1) / 2, y + 0.5, z - (N - 1) / 2);
  const inBoard = (x, z) => x >= 0 && x < N && z >= 0 && z < N;
  const pops = [], fades = [];
  let center = new THREE.Vector3();
  function recalcCenter() {
    center.set(0, 0, 0);
    for (const m of cells.values()) center.add(m.userData.base);
    if (cells.size) center.multiplyScalar(1 / cells.size);
  }
  function applyExplode() {
    for (const m of cells.values()) {
      const b = m.userData.base;
      const dx = b.x - center.x, dz = b.z - center.z;
      m.position.set(b.x + dx * 0.5 * ex.cur, b.y + ex.cur * (0.35 * (b.y + 0.5) + 0.1), b.z + dz * 0.5 * ex.cur);
    }
  }
  function addCube(x, y, z, pop) {
    const color = PALETTE[(x * 3 + z * 5 + y * 7 + cells.size) % PALETTE.length];
    const m = new THREE.Mesh(cubeGeo, cubeMat(color));
    m.userData = { x, y, z, base: world(x, y, z) };
    m.position.copy(m.userData.base);
    m.castShadow = true;
    m.receiveShadow = true;
    demo.add(m);
    cells.set(key(x, y, z), m);
    if (pop) pops.push({ mesh: m, t: 0 });
    return m;
  }
  function removeCube(m, fade) {
    cells.delete(key(m.userData.x, m.userData.y, m.userData.z));
    if (fade) fades.push({ mesh: m, t: 0 }); else demo.remove(m);
  }
  /* 悬空的方块"掉下来"：逐层清掉下面没有支撑的 */
  function pruneFloating() {
    let again = true;
    while (again) {
      again = false;
      for (const m of [...cells.values()]) {
        const { x, y, z } = m.userData;
        if (y > 0 && !cells.has(key(x, y - 1, z))) { removeCube(m, true); again = true; }
      }
    }
  }
  /* 放一块：底板内、没超高层、格子空着、下面有支撑，才放得下 */
  function tryAdd(x, y, z) {
    if (!inBoard(x, z)) return 'out';
    if (y >= MAXH) return 'top';
    if (y < 0 || cells.has(key(x, y, z))) return 'none';
    if (y > 0 && !cells.has(key(x, y - 1, z))) return 'float';
    addCube(x, y, z, true);
    recalcCenter();
    requestRender();                           // 画面按需重画：放了方块得主动申请一帧
    return 'ok';
  }
  /* 提示用"影子"（搭一搭用锦囊）：把一种正确搭法半透明地摆出来，停几秒再淡出。
   * 比孩子已搭的方块略大一圈，所以摆对的方块会被描一圈白边，没搭到的位置是一个半透明的空壳。
   * 轮廓线颜色跟随主题：日间模式底板接近白色，白线看不见 */
  const cubeEdges = new THREE.EdgesGeometry(cubeGeo);
  let ghost = null;
  function showGhost(list, seconds) {
    clearGhost();
    const fill = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, depthWrite: false });
    const line = new THREE.LineBasicMaterial({ color: THEME[theme()].ghostLine, transparent: true, opacity: 0.95 });
    const group = new THREE.Group();
    for (const c of list) {
      const m = new THREE.Mesh(cubeGeo, fill);
      m.position.copy(world(c.x, c.y, c.z));
      m.scale.setScalar(1.07);
      m.add(new THREE.LineSegments(cubeEdges, line));
      group.add(m);
    }
    scene.add(group);
    ghost = { group, fill, line, t: 0, dur: seconds };
    requestRender();
  }
  function clearGhost() {
    if (!ghost) return;
    scene.remove(ghost.group);
    ghost.fill.dispose();
    ghost.line.dispose();
    ghost = null;
    requestRender();
  }
  function setShape(list) {
    clear();
    list.forEach(c => addCube(c.x, c.y, c.z, true));
    recalcCenter();
    requestRender();
  }
  function clear() {
    clearGhost();
    for (const m of [...cells.values()]) removeCube(m, false);
    for (const f of fades) demo.remove(f.mesh);     // 正在"缩小消失"的旧方块一并摘掉，免得残留在画面里
    fades.length = 0;
    pops.length = 0;
    recalcCenter();
    requestRender();
  }
  const list = () => [...cells.values()].map(m => ({ x: m.userData.x, y: m.userData.y, z: m.userData.z }));
  const has = (x, y, z) => cells.has(key(x, y, z));

  /* 相机控制 */
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.enablePan = false;
  controls.minDistance = 7;
  controls.maxDistance = 75;
  controls.minPolarAngle = 0.02;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;
  controls.rotateSpeed = 0.75;
  let locked = false;
  let narrow = false, armRelax = false, relaxing = false;
  controls.addEventListener('change', () => { if (armRelax) { relaxing = true; armRelax = false; } requestRender(); });
  controls.addEventListener('start', () => { armRelax = narrow; });

  /* 按需渲染 */
  let rafId = 0, lastT = 0, tween = null, lastD = -1, disposed = false;
  const ex = { cur: 0, to: 0 };
  function tick(now) {
    rafId = 0;
    if (disposed) return;
    if (!canvas.isConnected) { dispose(); return; }    // 画布被摘掉（切去别的页面）就自停
    const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0.016;
    lastT = now;
    let busy = false;
    if (tween) {
      tween.t = Math.min(1, tween.t + dt / tween.dur);
      const k = tween.t < 0.5 ? 2 * tween.t * tween.t : 1 - Math.pow(-2 * tween.t + 2, 2) / 2;
      camera.position.copy(posOf({
        r: tween.from.r + (tween.to.r - tween.from.r) * k,
        phi: tween.from.phi + (tween.to.phi - tween.from.phi) * k,
        theta: tween.from.theta + tween.dTheta * k,
      }));
      camera.fov = tween.from.fov + (tween.to.fov - tween.from.fov) * k;
      camera.updateProjectionMatrix();
      camera.lookAt(TARGET);
      if (tween.t >= 1) { narrow = tween.to.fov !== FOV_HOME; tween = null; controls.enabled = !locked; controls.update(); }
      else busy = true;
    } else if (relaxing) {
      /* 从平面图视角转回透视：视角变宽的同时把相机拉近，画面里的积木大小保持不变 */
      const nf = camera.fov + (FOV_HOME - camera.fov) * Math.min(1, dt * 10);
      const k = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.tan(THREE.MathUtils.degToRad(nf / 2));
      camera.position.sub(TARGET).multiplyScalar(k).add(TARGET);
      camera.fov = nf;
      camera.updateProjectionMatrix();
      if (Math.abs(nf - FOV_HOME) < 0.4) { camera.fov = FOV_HOME; camera.updateProjectionMatrix(); relaxing = false; narrow = false; }
      else busy = true;
    }
    if (controls.update(dt)) busy = true;
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i];
      p.t += dt / 0.22;
      if (p.t >= 1) { p.mesh.scale.setScalar(1); pops.splice(i, 1); }
      else p.mesh.scale.setScalar(1 + 0.18 * Math.sin(Math.PI * p.t));
    }
    if (pops.length) busy = true;
    for (let i = fades.length - 1; i >= 0; i--) {
      const f = fades[i];
      f.t += dt / 0.14;
      if (f.t >= 1) { demo.remove(f.mesh); fades.splice(i, 1); }
      else f.mesh.scale.setScalar(1 - f.t);
    }
    if (fades.length) busy = true;
    if (ex.cur !== ex.to) {                 // "拆开看"：方块从中心向外散开，藏着的露出来
      const step = dt / 0.5;
      ex.cur = ex.cur < ex.to ? Math.min(ex.to, ex.cur + step) : Math.max(ex.to, ex.cur - step);
      applyExplode();
      busy = true;
    }
    if (ghost) {                             // 提示影子：淡入 → 停住 → 最后半秒淡出
      ghost.t += dt;
      const k = ghost.t / ghost.dur;
      if (k >= 1) clearGhost();
      else {
        const a = k < 0.08 ? k / 0.08 : k > 0.9 ? (1 - k) / 0.1 : 1;
        ghost.fill.opacity = 0.38 * a;
        ghost.line.opacity = 0.95 * a;
        busy = true;
      }
    }
    /* 近 / 远裁剪面跟着相机距离走：窄视角时相机离得远，固定裁剪面会让格线和阴影闪烁 */
    const d = camera.position.distanceTo(TARGET);
    if (Math.abs(d - lastD) > 0.5) {
      lastD = d;
      camera.near = Math.max(0.5, d - 30);
      camera.far = d + 30;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
    if (busy && !rafId) rafId = requestAnimationFrame(tick);
    else lastT = 0;
  }
  function requestRender() {
    if (!rafId && !disposed) rafId = requestAnimationFrame(tick);
  }
  function fly(name, instant) {
    const to = VIEWS[name];
    if (!to) return;
    const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(TARGET));
    relaxing = false;
    if (instant) {
      tween = null;
      camera.position.copy(posOf(to));
      camera.fov = to.fov;
      camera.updateProjectionMatrix();
      camera.lookAt(TARGET);
      narrow = to.fov !== FOV_HOME;
      controls.enabled = !locked;
      controls.update();
      camera.updateMatrixWorld(true);         // 紧接着的点按要靠它算射线，不等下一帧
      requestRender();
      return;
    }
    let dTheta = to.theta - from.theta;
    dTheta = ((dTheta + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;    // 走最短的那一边
    tween = { from: { r: from.radius, phi: from.phi, theta: from.theta, fov: camera.fov }, to, dTheta, t: 0, dur: 0.6 };
    controls.enabled = false;                   // 过渡期间暂停手势，避免两边抢相机
    requestRender();
  }
  function zoom(f) {
    const v = new THREE.Spherical().setFromVector3(camera.position.clone().sub(TARGET));
    v.radius = Math.min(75, Math.max(7, v.radius * f));
    camera.position.copy(new THREE.Vector3().setFromSpherical(v).add(TARGET));
    controls.update();
    camera.updateMatrixWorld(true);
    requestRender();
  }

  /* 点按：和拖动靠移动距离区分；单指快速点一下才算 */
  let onTap = null;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const ptrs = new Map();
  let multi = false;
  function handleTap(cx, cy) {
    if (!onTap || tween || !controls.enabled) return;
    const rect = canvas.getBoundingClientRect();
    ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects([...cells.values()], false)[0];
    if (hit) {
      const { x, y, z } = hit.object.userData;
      const n = hit.face.normal;                // 方块不旋转，被点面的法线就是"往哪边放"
      onTap({ kind: 'cube', x, y, z, mesh: hit.object, face: [Math.round(n.x), Math.round(n.y), Math.round(n.z)] });
      return;
    }
    const onBoard = raycaster.intersectObject(board, false)[0];
    if (onBoard) {
      onTap({ kind: 'board', x: Math.min(N - 1, Math.max(0, Math.floor(onBoard.point.x + N / 2))), y: 0,
        z: Math.min(N - 1, Math.max(0, Math.floor(onBoard.point.z + N / 2))) });
    }
  }
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), moved: false });
    if (ptrs.size > 1) multi = true;            // 双指手势不算点按
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId);
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 12) p.moved = true;
  });
  canvas.addEventListener('pointerup', (e) => {
    const p = ptrs.get(e.pointerId);
    ptrs.delete(e.pointerId);
    const wasMulti = multi;
    if (!ptrs.size) multi = false;
    if (p && !p.moved && !wasMulti && performance.now() - p.t < 600) handleTap(e.clientX, e.clientY);
  });
  canvas.addEventListener('pointercancel', (e) => {
    ptrs.delete(e.pointerId);
    if (!ptrs.size) multi = false;
  });

  /* 自适应 + 主题 + 被摘掉时自停 */
  let wrap = null;
  const ro = new ResizeObserver(() => resize());
  function resize() {
    if (!wrap) return;
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    requestRender();
  }
  function applyTheme() {
    t = theme();
    scene.background.set(THEME[t].bg);
    boardMat.color.set(THEME[t].board);
    gridMat.color.set(THEME[t].grid);
    shadowMat.opacity = THEME[t].shadow;
    hemi.groundColor.set(THEME[t].ground);
    if (ghost) ghost.line.color.set(THEME[t].ghostLine);
    requestRender();
  }
  const themeObs = new MutationObserver(applyTheme);
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const rootMo = new MutationObserver(() => {
    if (canvas.isConnected) return;
    setTimeout(() => { if (!canvas.isConnected) dispose(); }, 0);
  });
  const questRoot = $('#quest-root');
  if (questRoot) rootMo.observe(questRoot, { childList: true });

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    ro.disconnect();
    themeObs.disconnect();
    rootMo.disconnect();
    controls.dispose();
    renderer.dispose();
    renderer.forceContextLoss();               // 主动交还显卡资源（每一局会新开一个 3D 画面）
    canvas.remove();
    if (onDispose) onDispose();
  }
  function mount(w) {
    ro.disconnect();                           // 每关都换一个新容器，只盯当前这个
    wrap = w;
    w.insertBefore(canvas, w.firstChild);
    ro.observe(w);
    resize();
    requestRender();
  }
  return {
    canvas, scene, camera, controls, cells,
    mount, dispose, fly, zoom,
    setShape, clear, list, has, tryAdd,
    showGhost, clearGhost,
    /* 自动化测试 / 排错用：格子 (x,y,z) 相关点的屏幕坐标（视口 CSS 像素）。
     * mode 不传 = 方块中心；'top' = 顶面偏相机一侧（模拟"点顶面叠块"）；'ground' = 底板上这一格的格面（模拟"点空格子"） */
    project(x, y, z, mode) {
      const rect = canvas.getBoundingClientRect();
      const v = world(x, y, z);
      if (mode === 'ground') v.y = 0.001;
      else if (mode === 'top') {
        v.y = y + 0.98;
        const dir = camera.position.clone().sub(TARGET).setY(0);
        if (dir.lengthSq() > 1e-4) v.add(dir.setLength(0.2));
      }
      const p = v.clone().project(camera);
      return { x: (p.x + 1) / 2 * rect.width + rect.left, y: (1 - p.y) / 2 * rect.height + rect.top };
    },
    remove: (m) => { removeCube(m, true); pruneFloating(); recalcCenter(); requestRender(); },
    setLocked: (v) => { locked = !!v; if (!tween) controls.enabled = !locked; },
    explode: (v) => {
      if (v) { ex.to = 1; } else { ex.to = 0; ex.cur = 0; applyExplode(); }    // 收起时立刻复位，不然方块停在散开的位置
      requestRender();
    },
    setTapHandler: (fn) => { onTap = fn; },
    bounceAll: () => { for (const m of cells.values()) pops.push({ mesh: m, t: 0 }); requestRender(); },
    resize,
  };
}

/* ============================================================
 * 界面与玩法
 * ============================================================ */
const CubesUI = {
  E: null,                 // 3D 引擎（一局里复用）
  R: null,                 // 本局
  L: null,                 // 本关
  buildMode: 'add',        // 搭一搭：放块 / 删块
  hintEl: null,            // 本关的 💡 锦囊按钮
  session: 0,              // 每次重开 +1，用来作废过期的延时回调

  /* ---------- 入口：难度列表 ---------- */
  start() {
    /* 上一局没玩完、只是切去了别的页面（底部导航）：接着玩这一局，不重开。画面静止时不逐帧重画，留着不耗电 */
    if (this.R && !this.R.done && this.E && this.E.canvas.isConnected) {
      setQuestSub('var(--accent)');
      showScreen('quest');
      return;
    }
    this.teardown();
    setQuestSub('var(--accent)');
    showScreen('quest');
    const root = $('#quest-root');
    root.innerHTML = '';
    const c = Store.state.cubes || {};
    root.appendChild(h('div', { class: 'card td-home' },
      h('div', { class: 'math-head' },
        h('span', { class: 'math-emoji' }, '🧊'),
        h('div', { class: 'math-info' },
          h('div', { style: 'font-weight:800' }, '立体建造舱'),
          h('div', { class: 'tiny' }, '转一转、搭一搭、数一数 · 练空间想象力')),
        h('button', { class: 'btn small', onclick: () => this.howTo() }, '❓玩法')),
      h('div', { class: 'tiny td-eco-tip' }, `已完成 ${c.plays || 0} 关 · 首次答对 ${c.firstTry || 0} 关 · 一局 ${ROUND_N} 关 · ${dailyText('cubes')}`)));
    const dim = Store.gameLeft('cubes') <= 0 ? ';opacity:.5' : ''; /* 每日次数用完：难度卡变淡，点了会弹"明天再来" */
    DIFFS.forEach(d => {
      const best = (c.best || {})[d.id] || 0;
      root.appendChild(h('button', { class: 'card subj cb-mode-card', style: '--sub:var(--accent)' + dim, onclick: () => { Sound.tap(); this.startRound(d.id); } },
        h('div', { class: 'math-head' },
          h('span', { class: 'math-emoji' }, d.emoji),
          h('div', { class: 'math-info' },
            h('div', { style: 'font-weight:800' }, d.name),
            h('div', { class: 'tiny' }, d.tip)),
          h('div', { style: 'text-align:center' },
            h('div', { style: 'font-size:15px' }, best ? '⭐' + best : '—'),
            h('div', { class: 'tiny' }, '最佳')))));
    });
    root.appendChild(h('button', { class: 'btn', style: 'margin-top:12px', onclick: () => { Sound.tap(); this.teardown(); showScreen('home'); } }, '🏠 回首页'));
    if (!(c.plays || 0)) this.howTo();
  },

  howTo() {
    Sound.tap();
    showModal({
      title: '🧊 怎么玩',
      build: c => c.appendChild(h('div', { style: 'text-align:left;line-height:1.9;font-size:15px' },
        h('div', {}, '👀 看一看：选出一幅"从上面 / 前面 / 左面看"的小方格图'),
        h('div', {}, '🔨 搭一搭：照图纸搭出积木。点空格子放一块，点方块顶面往上叠，点侧面往旁边贴'),
        h('div', {}, '🔢 数一数：数清一共有几块，被挡住的也算！'),
        h('div', {}, '👈 单指拖动旋转 · 双指捏合缩放 · 答错了可以再试一次'),
        h('div', { class: 'tiny', style: 'margin-top:6px' }, '第一次就答对才有金币哦～'))),
      actions: [{ label: '出发！', cls: 'btn-main big', onClick: close => { Sound.tap(); close(); } }],
    });
  },

  /* ---------- 一局 ---------- */
  startRound(diffId) {
    if (Store.gameLeft('cubes') <= 0) return dailyFull('cubes', () => this.start()); /* 每日次数到数：不开局 */
    this.teardown();
    this.session++;
    const sess = this.session;
    const E = this.newEngine();
    if (!E) return;
    Store.gameStart('cubes'); /* 3D 画面开得起来才计一次 */
    this.E = E;
    const queue = this.planModes();
    this.R = { diff: diffId, queue, i: 0, coins: 0, results: [], levels: [], seed: (Date.now() % 100000) + Math.floor(Math.random() * 1000) * 7, sess };
    this.nextLevel();
  },

  /* 新开一个 3D 引擎（开局、从结算卡回看各要一个）；这台设备开不了就弹提示，返回 null */
  newEngine() {
    let E;
    try {
      E = createEngine(() => { if (this.E === E) this.E = null; });
    } catch (err) {
      console.error('[立体建造舱] 3D 引擎创建失败', err);
      showModal({
        title: '🧊 3D 画面打不开',
        build: c => c.appendChild(h('div', { style: 'line-height:1.8' }, '这台设备的浏览器暂时开不了 3D 画面。换 Chrome 浏览器，或更新系统后再试。')),
        actions: [{ label: '知道了', cls: 'btn-main big', onClick: close => close() }],
      });
      return null;
    }
    return E;
  },

  /* 排题：三种玩法各来一次，剩下的位置优先补练上一局答错的题型；尽量不连着出同一种 */
  planModes() {
    const plan = shuffle(MODE_IDS.slice());
    const weak = Store.cubesWrongModes(ROUND_N - plan.length);
    const rest = weak.slice();
    while (rest.length < ROUND_N - plan.length) {
      const prev = rest.length ? rest[rest.length - 1] : plan[plan.length - 1];
      const pool = weak.length ? weak : MODE_IDS.filter(m => m !== prev);
      rest.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    while (rest.length) {
      const prev = plan[plan.length - 1];
      const idx = Math.max(0, rest.findIndex(m => m !== prev));    // 实在避不开才重复
      plan.push(rest.splice(idx, 1)[0]);
    }
    return plan;
  },

  /* 还在同一个局面里吗（用户操作、延时回调用）：局面没换、没结束、引擎还在、画布还挂在页面上 */
  alive(R) {
    return !!R && this.R === R && !R.done && !!this.E && this.E.canvas.isConnected;
  },

  nextLevel() {
    const R = this.R;
    /* 开局第一次进来时画布还没挂到页面上，所以这里不查画布，只查局面和引擎 */
    if (!R || this.R !== R || R.done || !this.E) return;
    if (R.i >= R.queue.length) return this.finishRound();
    const diff = DIFFS.find(d => d.id === R.diff);
    const L = makeLevel(R.queue[R.i], diff, R.seed + R.i * 101);
    L.no = R.i + 1;
    R.levels[R.i] = L;             // 每一关都留着，结算后可以回看
    this.L = L;
    this.buildMode = 'add';
    this.renderLevel(L, diff);
  },

  /* 画一关。review = 回看模式：摆出造型和正确答案，只看不答（从结算卡的关数进来） */
  renderLevel(L, diff, review) {
    const R = this.R, E = this.E;
    const isBuild = L.mode === 'build';
    const root = $('#quest-root');
    root.innerHTML = '';
    this.bpEl = this.usedEl = this.modeAdd = this.modeDel = this.hintEl = this.toolsEl = null;   // 上一关的界面引用全部作废
    const rated = i => review || i < R.i;                   // 这些关已经有结果了
    this.starSlots = h('div', { class: 'cb-stars' },
      R.queue.map((m, i) => h('span', { class: 'cb-star' + (rated(i) ? (R.results[i].firstTry ? ' got' : ' miss') : '') },
        rated(i) ? (R.results[i].firstTry ? '⭐' : '☆') : '·')));
    this.lockChip = h('div', { class: 'cb-lock', style: 'display:none' }, '🔒 先想一想，答完才能转');
    this.promptEl = h('div', { class: 'cb-prompt' });
    this.answerEl = h('div', { class: 'cb-answer' });
    this.fbEl = h('div', { class: 'cb-feedback tiny' });
    const wrap = h('div', { class: 'td-cv-wrap cb-cv-wrap' },
      this.lockChip,
      h('div', { class: 'td-zoom' },
        h('button', { class: 'td-zbtn', title: '放大', onclick: () => { Sound.tap(); E.zoom(0.78); } }, '＋'),
        h('button', { class: 'td-zbtn', title: '缩小', onclick: () => { Sound.tap(); E.zoom(1 / 0.78); } }, '－')));
    root.appendChild(h('div', { class: 'td-wrap cb-level' },
      h('div', { class: 'td-hud' },
        h('div', { class: 'tiny', style: 'font-weight:700' },
          review ? `🔁 回看 · 第 ${L.no} 关` : `${MODES[L.mode].emoji} ${MODES[L.mode].name} · ${diff.emoji}${diff.name}`),
        h('button', { class: 'btn small', onclick: () => (review ? this.backToResult() : this.confirmQuit()) }, review ? '◀️ 成绩' : '✖️')),
      h('div', { class: 'td-prog-wrap' },
        h('div', { class: 'bar slim td-prog' }, h('i', { style: `width:${(review ? R.queue.length : R.i) / R.queue.length * 100}%` })),
        h('span', { class: 'tiny td-prog-num' }, review ? `${L.no}/${R.queue.length}` : `${R.i + 1}/${R.queue.length}`),
        this.starSlots),
      wrap, this.promptEl, this.answerEl, this.fbEl));
    E.mount(wrap);
    E.explode(false);
    E.clearGhost();

    if (isBuild && !review) {
      /* 搭一搭：空底板 + 图纸，随便转 */
      E.clear();
      E.setTapHandler(hit => this.onBuildTap(L, hit));
      E.setLocked(false);
      E.fly('home', true);
      this.lockChip.style.display = 'none';
      this.promptEl.appendChild(h('div', { class: 'cb-prompt-main' }, '🔨 照图纸把它搭出来'));
      this.bpEl = h('div', { class: 'cb-bp' });
      this.usedEl = h('span', { class: 'chip' });
      this.syncBuild(L);
      this.toolsEl = h('div', { class: 'cb-tools' },
          this.modeAdd = h('button', { class: 'btn small cb-mode on', onclick: () => { Sound.tap(); this.setBuildMode('add'); } }, '🧱 放块'),
          this.modeDel = h('button', { class: 'btn small cb-mode', onclick: () => { Sound.tap(); this.setBuildMode('del'); } }, '🧽 删块'),
          this.hintButton(L),
          h('button', { class: 'btn small', onclick: () => { Sound.tap(); E.fly('front'); } }, '前面'),
          h('button', { class: 'btn small', onclick: () => { Sound.tap(); E.fly('top'); } }, '上面'),
          h('button', { class: 'btn small', onclick: () => { Sound.tap(); E.fly('left'); } }, '左面'),
          h('button', { class: 'btn small', onclick: () => { Sound.tap(); E.fly('home'); } }, '↺'),
          h('button', { class: 'btn small', onclick: () => { Sound.tap(); E.clear(); this.syncBuild(L); } }, '🗑 清空'),
          h('button', { class: 'btn btn-main cb-main', onclick: () => this.submitBuild(L) }, '✅ 搭好了'));
      this.answerEl.appendChild(this.toolsEl);
      this.setFeedback('', '点空格子放一块 · 点顶面往上叠 · 点侧面往旁边贴');
    } else {
      /* 看一看 / 数一数（作答），以及三种玩法的回看：摆好造型；中等、困难作答时先锁视角 */
      E.setTapHandler(null);
      E.setShape(L.shape);
      /* 兜底：万一 40 次都没挑到可推断的造型，这一关就不锁，别让孩子无解 */
      const lock = diff.lock && !review && !L.ambiguous;
      E.setLocked(lock);
      E.fly('home', true);
      this.lockChip.style.display = lock ? '' : 'none';
      const ask = L.mode === 'view' ? `从${DIRS[L.dir]}看，是哪个图形？` : '一共有多少块方块？被挡住的也要数！';
      this.promptEl.appendChild(h('div', { class: 'cb-prompt-main' }, `${MODES[L.mode].emoji} ${isBuild ? '🔁 这是一种正确搭法' : ask}`));
      if (isBuild) {
        this.bpEl = h('div', { class: 'cb-bp' });
        L.dirs.forEach(d => this.bpEl.appendChild(h('div', { class: 'cb-bp-item' },
          h('div', { html: silSVG(L.blueprints[d], 60) }),
          h('div', { class: 'tiny cb-bp-name' }, DIRS[d]))));
        this.promptEl.appendChild(this.bpEl);
        this.promptEl.appendChild(h('span', { class: 'chip' }, `共 ${L.n} 块`));
      } else {
        this.answerEl.appendChild(this.renderOptions(L));
      }
      if (review) {
        /* 回看：标出正确答案，镜头转到那个方向 / 拆开看 */
        this.answerEl.querySelectorAll('.cb-opt').forEach(b => b.classList.add(b.dataset.i === String(L.answer) ? 'right' : 'off'));
        if (L.mode === 'view') E.fly(L.dir);
        else if (L.mode === 'count') E.explode(true);
        this.answerEl.appendChild(this.viewButtons(E));
        this.answerEl.appendChild(h('div', { class: 'cb-next-row' },
          h('button', { class: 'btn btn-main big', onclick: () => this.backToResult() }, '◀️ 回到成绩')));
        this.setFeedback('', isBuild ? '转一转，对照图纸看看它为什么对。'
          : L.mode === 'view' ? `正确答案是第 ${L.answer + 1} 个。${EXPL['view-' + L.dir]}`
            : `正确答案是 ${L.n} 块。拆开看，藏起来的也在这儿。`);
      } else {
        this.answerEl.appendChild(lock ? h('div', { class: 'cb-tools' }, this.hintButton(L)) : this.viewButtons(E, L));
        this.setFeedback('', lock ? '先在脑子里转一转，选出答案后就能转动画面积木验证啦' : '转动画面积木，对着选项找一找');
      }
    }
  },

  /* "前面 / 上面 / 左面 / 回正"四个看角度的按钮；传 L 时在最前面放一个 💡 锦囊 */
  viewButtons(E, L) {
    return h('div', { class: 'cb-tools' },
      L ? this.hintButton(L) : '',
      h('button', { class: 'btn small', onclick: () => { Sound.tap(); E.fly('front'); } }, '前面'),
      h('button', { class: 'btn small', onclick: () => { Sound.tap(); E.fly('top'); } }, '上面'),
      h('button', { class: 'btn small', onclick: () => { Sound.tap(); E.fly('left'); } }, '左面'),
      h('button', { class: 'btn small', onclick: () => { Sound.tap(); E.fly('home'); } }, '↺'));
  },

  renderOptions(L) {
    const box = h('div', { class: 'cb-opts' });
    L.options.forEach((opt, i) => {
      const inner = L.mode === 'count' ? h('div', { class: 'cb-num' }, String(opt)) : h('div', { class: 'cb-svg', html: silSVG(opt, 76) });
      box.appendChild(h('button', { class: 'td-card cb-opt', 'data-i': i, 'data-ok': i === L.answer ? '1' : '0', onclick: () => this.choose(L, i) }, inner));
    });
    return box;
  },

  /* ---------- 选择题：看一看 / 数一数 ---------- */
  choose(L, i) {
    const R = this.R;
    if (L.solved || !this.alive(R) || i < 0 || i >= L.options.length) return;
    const btn = this.answerEl.querySelector(`.cb-opt[data-i="${i}"]`);
    if (!btn || btn.classList.contains('off')) return;
    Sound.tap();
    L.tries++;
    if (i === L.answer) { this.solve(L, btn); return; }
    Sound.wrong();
    btn.classList.add('wrong', 'off');
    const tipKey = L.mode === 'view' ? 'view-' + L.dir : 'count';
    if (L.tries === 1) {
      this.setFeedback('bad', '❌ 不对哦，再想想！' + TIPS[tipKey]);
    } else {
      /* 错了两次：公布答案，不扣别的，看讲解 */
      L.firstTry = false;
      Store.finishCubesLevel(L.diff, L.mode, false);
      R.results[R.i] = { mode: L.mode, firstTry: false };
      this.reveal(L, false, tipKey);
    }
  },

  solve(L, btn) {
    const R = this.R;
    L.solved = true;
    L.firstTry = L.tries === 1 && !L.hinted;      // 用过锦囊的不算首次答对（和地球仪一样）
    L.coins = Store.finishCubesLevel(L.diff, L.mode, L.firstTry);
    R.coins += L.coins;
    R.results[R.i] = { mode: L.mode, firstTry: L.firstTry };
    const slot = this.starSlots && this.starSlots.children[R.i];
    if (slot) { slot.textContent = L.firstTry ? '⭐' : '☆'; slot.classList.add(L.firstTry ? 'got' : 'miss'); }
    Sound.correct();
    if (L.coins) setTimeout(() => { if (this.alive(R)) Sound.coin(); }, 260);
    const r = this.E.canvas.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.4, { count: L.firstTry ? 16 : 10, colors: ['#58e08a', '#ffd166', '#4fd1ff'], power: 70 });
    if (btn) btn.classList.add('right');
    if (L.mode === 'build') this.E.bounceAll();
    this.reveal(L, true);
  },

  /* 揭晓：解锁旋转 + 转到那个方向 / 拆开看 + 对错提示 + 讲解 + 下一关 */
  reveal(L, solved, tipKey) {
    const R = this.R, E = this.E;
    L.solved = true;
    E.setLocked(false);
    if (this.lockChip) this.lockChip.style.display = 'none';
    let text;
    if (L.mode === 'view') {
      const right = this.answerEl.querySelector(`.cb-opt[data-i="${L.answer}"]`);
      if (right && !solved) right.classList.add('right');
      E.fly(L.dir);
      text = (solved ? '✅ 答对了！' : `❌ 没答对，正确的是第 ${L.answer + 1} 个。`) + EXPL['view-' + L.dir];
    } else if (L.mode === 'count') {
      const right = this.answerEl.querySelector(`.cb-opt[data-i="${L.answer}"]`);
      if (right && !solved) right.classList.add('right');
      E.explode(true);
      text = (solved ? `✅ 数对了！一共 ${L.n} 块，` : `❌ 没数对，一共 ${L.n} 块。`) + '拆开看，藏起来的也在这儿。';
    } else {
      /* 搭一搭揭晓：放块 / 删块 / 锦囊 / 清空 / 搭好了都撤掉，只留看角度的按钮，让孩子对照图纸看答案 */
      this.modeAdd = this.modeDel = this.hintEl = this.toolsEl = null;
      this.answerEl.innerHTML = '';
      this.answerEl.appendChild(this.viewButtons(E));
      if (solved) text = '✅ 搭对了！' + EXPL.build;    // 没搭对时的提示由 revealBuild 先写好了，不覆盖
    }
    if (text) this.setFeedback(solved ? 'ok' : 'bad', text);
    this.appendNext(L, solved);
  },

  appendNext(L, solved) {
    const R = this.R;
    this.answerEl.querySelectorAll('.cb-next').forEach(b => b.remove());
    const last = R.i >= R.queue.length - 1;
    this.answerEl.appendChild(h('div', { class: 'cb-next-row' },
      h('button', { class: 'btn btn-main big cb-next', onclick: () => {
        Sound.tap();
        if (!this.alive(R)) return;
        R.i++;                          // 推进到下一关；最后一关点它在 nextLevel 里结算
        this.nextLevel();
      } },
        solved ? (last ? '🏁 看成绩' : '下一关 ▶') : (last ? '🏁 看成绩' : '知道了，下一关 ▶'))));
  },

  /* ---------- 搭一搭 ---------- */
  setBuildMode(m) {
    this.buildMode = m;
    if (this.modeAdd) this.modeAdd.classList.toggle('on', m === 'add');
    if (this.modeDel) this.modeDel.classList.toggle('on', m === 'del');
  },

  syncBuild(L, marks) {
    if (!this.bpEl || !this.alive(this.R)) return;
    this.bpEl.innerHTML = '';
    L.dirs.forEach(d => {
      const mk = marks && marks[d];
      const bad = mk && (mk.missing.length || mk.extra.length);
      this.bpEl.appendChild(h('div', { class: 'cb-bp-item' + (bad ? ' bad' : '') },
        h('div', { html: silSVG(L.blueprints[d], 60, mk) }),
        h('div', { class: 'tiny cb-bp-name' }, DIRS[d])));
    });
    this.promptEl.appendChild(this.bpEl);     // 已在 promptEl 里时 appendChild 不会重复
    if (this.usedEl) {
      const used = this.E.list().length;
      this.usedEl.textContent = `共 ${L.n} 块 · 已用 ${used} 块`;
      this.usedEl.classList.toggle('over', used > L.n);
      this.promptEl.appendChild(this.usedEl);
    }
  },

  onBuildTap(L, hit) {
    const R = this.R, E = this.E;
    if (L.solved || !this.alive(R)) return;
    if (this.buildMode === 'del') {
      if (hit.kind !== 'cube') { toast('要删块，得点在方块上'); return; }
      E.remove(hit.mesh);
      this.syncBuild(L);
      return;
    }
    let x, y, z;
    if (hit.kind === 'cube') {
      x = hit.x + hit.face[0]; y = hit.y + hit.face[1]; z = hit.z + hit.face[2];
    } else { x = hit.x; y = 0; z = hit.z; }
    if (E.list().length >= L.n + 3 && !E.has(x, y, z)) { toast(`方块太多啦，图纸只要 ${L.n} 块`); return; }
    const res = E.tryAdd(x, y, z);
    if (res === 'float') toast('下面是空的，方块会掉下来');
    else if (res === 'top') toast('已经叠到顶啦');
    this.syncBuild(L);
  },

  submitBuild(L) {
    const R = this.R, E = this.E;
    if (L.solved || !this.alive(R)) return;
    const cells = E.list();
    if (!cells.length) { toast('先放几块方块吧'); return; }
    Sound.tap();
    L.tries++;
    const res = checkBuild(L, cells);
    if (res.ok) { this.solve(L, null); return; }
    Sound.wrong();
    this.syncBuild(L, res.marks);
    if (res.count !== L.n) {
      this.setFeedback('bad', `❌ 还不对：你用了 ${res.count} 块，图纸要 ${L.n} 块。${L.tries === 1 ? TIPS.build : ''}`);
    } else {
      const names = res.bad.map(d => DIRS[d]).join('、');
      this.setFeedback('bad', `❌ 还不对：「${names}」对不上。红格是没搭到的，橙格是多出来的。${L.tries === 1 ? TIPS.build : ''}`);
    }
    if (L.tries >= 3 && this.toolsEl && !this.toolsEl.querySelector('.cb-giveup')) {
      /* 试了三次还不对：给个台阶，看一种搭法。和"搭好了"并排放，不另占一行（横屏下另起一行会把提示条挤出屏幕） */
      this.toolsEl.appendChild(h('button', { class: 'btn cb-giveup', onclick: () => { Sound.tap(); this.revealBuild(L); } }, '👀 看一种搭法'));
      this.toolsEl.classList.add('has-giveup');
    }
  },

  revealBuild(L) {
    const R = this.R;
    if (L.solved || !this.alive(R)) return;     // 按钮连点只记一次
    L.firstTry = false;
    Store.finishCubesLevel(L.diff, L.mode, false);
    R.results[R.i] = { mode: L.mode, firstTry: false };
    const slot = this.starSlots && this.starSlots.children[R.i];
    if (slot) { slot.textContent = '☆'; slot.classList.add('miss'); }
    this.E.setTapHandler(null);
    this.E.setShape(L.shape);
    this.setFeedback('bad', '❌ 这次没搭出来。下面是一种正确搭法，转一转，对照图纸看看。');
    this.reveal(L, false);
  },

  /* 底部提示条：kind 不传 = 普通说明；'ok' = 答对（绿）；'bad' = 答错（红，抖一下）。
   * 窄屏单列时提示条可能在首屏之外，出对错结论时自动滚到能看见的位置（底部导航上方） */
  setFeedback(kind, text) {
    if (!this.fbEl) return;
    this.fbEl.className = 'cb-feedback tiny';
    void this.fbEl.offsetWidth;                 // 先量一次版，连着答错两次也会重新抖
    if (kind) this.fbEl.classList.add(kind);
    this.fbEl.textContent = text;
    if (!kind) return;
    const nav = $('#bottomnav');
    const limit = window.innerHeight - (nav ? nav.offsetHeight : 70) - 8;
    const over = this.fbEl.getBoundingClientRect().bottom - limit;
    if (over > 0) window.scrollBy({ top: over, behavior: 'smooth' });
  },

  /* ---------- 💡 锦囊（家长 2026-12-05 提议） ---------- */
  /* 用的是现成的锦囊道具（"成长与奖励"里 30🪙 一个，和 Boss 战 / 地球仪 / 塔防共用库存），用过不算首次答对。
   * 看一看 / 数一数：排除错误项，最多排到只剩二选一；搭一搭：把一种正确搭法当"影子"摆 6 秒 */
  hintButton(L) {
    const n = (Store.state.items && Store.state.items.hints) || 0;
    this.hintEl = h('button', {
      class: 'btn small hint-btn' + (n > 0 ? '' : ' hint-none'),
      title: '用一枚锦囊（没有的话去"成长与奖励"买）',
      onclick: () => this.useHint(L),
    }, '💡 锦囊×' + n);
    return this.hintEl;
  },
  useHint(L) {
    if (L.solved || !this.alive(this.R)) return;
    const box = this.answerEl;
    const live = () => box.querySelectorAll('.cb-opt[data-ok="0"]:not(.right):not([disabled])').length;
    if (L.mode !== 'build' && live() <= 1) { toast('已经只剩二选一啦，自己判断吧'); return; }
    if (!Store.useHint()) { toast('💡 锦囊用完了，去「成长与奖励」买一个吧'); return; }
    L.hinted = true;
    if (L.mode === 'build') {
      this.E.showGhost(alignShape(L, this.E.list()), 6);
      this.setFeedback('', '👀 影子只停 6 秒：描了边的是你摆对的，空壳是还缺的。记住它再搭！');
    } else {
      const got = hintWeaken(box, Math.min(2, live() - 1));
      toast('💡 锦囊生效！排除了 ' + got + ' 个错误选项');
    }
    if (this.hintEl) this.hintEl.textContent = '💡 锦囊×' + ((Store.state.items.hints || 0));
  },

  /* ---------- 收尾 ---------- */
  confirmQuit() {
    const R = this.R;
    if (!R || R.done || R.i === 0) return this.quitToHome();
    showModal({
      title: '退出本局？',
      build: c => c.appendChild(h('div', { style: 'line-height:2' }, '本局还没玩完，退出的话这一局的成绩就不算啦～')),
      actions: [
        { label: '继续玩', cls: 'btn-main big', onClick: close => close() },
        { label: '退出', cls: 'big', onClick: close => { close(); this.quitToHome(); } },
      ],
    });
  },

  /* 主动退出：丢掉这一局（和"切去别的页面再回来接着玩"区分开） */
  quitToHome() {
    this.teardown();
    this.start();
  },

  finishRound() {
    const R = this.R;
    if (!R) return;
    if (R.settled) return this.showResult();       // 回看完回到成绩：只结算一次
    R.settled = true;
    R.done = true;
    Store.finishCubesRound(R.diff, R.results.filter(r => r && r.firstTry).length, R.queue.length);
    Sound.gold();
    this.showResult();
  },

  /* 结算卡：成绩 + 回看入口。点关数可以回去看那一关的造型和正确答案（家长 2026-12-05 要求） */
  showResult() {
    const R = this.R;
    if (!R) return;
    const c = Store.state.cubes || {};
    const diff = DIFFS.find(d => d.id === R.diff);
    const firstTry = R.results.filter(r => r && r.firstTry).length;
    const weak = MODE_IDS.filter(m => (c.wrong || {})[m] > 0);
    /* 过半首次答对才让伙伴夸一句；错得多的时候夸"太厉害了"不合适 */
    const petLine = firstTry * 2 >= R.queue.length && typeof PET_LINES !== 'undefined' && PET_LINES.praise ? `"${rnd(PET_LINES.praise)}" —— ${Store.state.pet.name}` : '';
    const root = $('#quest-root');
    root.innerHTML = '';
    root.appendChild(h('div', { class: 'card finish-card td-settle cb-settle' },
      h('div', { class: 'finish-stamp' }, 'Build Clear!'),
      h('div', { style: 'font-size:44px;margin:6px 0' }, '🧊'),
      h('div', { style: 'font-weight:800;font-size:18px' }, `${diff.emoji}${diff.name} · ${R.queue.length} 关`),
      h('div', { class: 'cb-stars big' }, R.levels.map(L => L && h('span', { class: 'cb-star ' + (L.firstTry ? 'got' : 'miss') }, L.firstTry ? '⭐' : '☆'))),
      h('div', { class: 'tiny' }, `首次答对 ${firstTry}/${R.queue.length} · 入账 ${R.coins}🪙`),
      h('div', { class: 'tiny', style: 'margin-top:10px' }, firstTry < R.queue.length ? '👇 点关数，回看没答对的题和正确答案' : '👇 点关数可以回看这一局'),
      h('div', { class: 'cb-result-line' }, R.levels.map((L, i) => L && h('button', {
        class: 'cb-res' + (L.firstTry ? ' got' : ' miss'), title: `回看第 ${i + 1} 关`, onclick: () => this.review(i) },
        `${i + 1} ${MODES[L.mode].emoji}${L.firstTry ? '✓' : '✗'}`))),
      weak.length ? h('div', { class: 'tiny', style: 'margin-top:8px' }, '下一局会先练：' + weak.map(m => MODES[m].emoji + MODES[m].name).join('、')) : '',
      petLine ? h('div', { class: 'finish-pet', style: 'margin-top:8px' }, petLine) : '',
      h('div', { class: 'modal-actions', style: 'margin-top:14px' },
        h('button', { class: 'btn btn-main big', onclick: () => { Sound.tap(); this.startRound(R.diff); } }, '🔁 再来一局'),
        h('button', { class: 'btn big', onclick: () => { Sound.tap(); this.start(); } }, '🧊 选难度'))));
  },

  /* 回看某一关：结算时 3D 引擎已经交还了，这里重新开一个，把造型和正确答案摆出来 */
  review(i) {
    const R = this.R, L = R && R.levels[i];
    if (!L) return;
    let E = this.E;
    if (!E || !E.canvas.isConnected) {
      E = this.newEngine();
      if (!E) return;
      this.E = E;
    }
    Sound.tap();
    this.L = L;
    this.renderLevel(L, DIFFS.find(d => d.id === L.diff), true);
  },
  backToResult() {
    Sound.tap();
    this.showResult();
  },

  teardown() {
    this.R = null;
    this.L = null;
    this.hintEl = null;
    this.session++;                   // 作废所有延时回调
    if (this.E) { const E = this.E; this.E = null; E.dispose(); }
  },
};

window.CubesUI = CubesUI;
export default CubesUI;
/* 自动化测试 / 排错用：能不经过界面直接出一关、算视图 */
export const _internals = { makeLevel, silhouette, silEq, genShape, checkBuild, silSVG, DIFFS, MODE_IDS };
