/* ============================================================
 * 城堡攻防战（3D 小样）—— 类皇室战争的实时双路攻防 + 答题出兵
 *
 * 规则（家长 2026-12-06 拍板）：
 *   · 出兵必须答题：把手牌拖到战场自己这边（上半场 = 上路，下半场 = 下路）→
 *     弹一道「英文词 → 四选一中文」→ 答对兵才正常出发
 *   · 答错不卡住：兵变成"小哭包"（攻击减半、走得慢），照常扣这张牌的⚡；
 *     正确答案亮出来，这个词进错词池（和单词保卫战共用 state.td.wrong），本局稍后再出一次
 *   · 连对 3 题触发"智慧祝福"：下一次答对出的兵攻击翻倍；答错只清空连对计数，祝福保留
 *   · 一局 3 分钟，不加时：推掉对方王塔立刻赢；时间到推塔数相同，比三座塔剩余血量之和
 *   · 金币：胜 6 / 平 3 / 负 1（Store.finishBattle 走 earnScaled 防通胀）
 *   · 小样范围：1 个战场、3 种兵、每方 3 座塔、1 档电脑（🐢：⚡速度是孩子的 0.3 倍，见 AI_CFG）
 *
 * 结构：createArena 只管画面（场景 / 模型 / 特效 / 取景），BattleUI 管规则与界面；
 *      每帧 BattleUI.update 改数据，createArena.sync 把数据画出来。
 * ============================================================ */
import * as THREE from './lib/three.min.js';

/* ---------- 数值（小样初值，试玩后再调） ---------- */
const LANE_Z = [-3, 3];          // 上路 / 下路 的 z 坐标（战场横向：我方在左 x<0，敌方在右 x>0）
const LANE_NAME = ['上路', '下路'];
const RIVER = 0.8;               // 河道半宽：x ∈ [-0.8, 0.8]
const BRIDGE = 1.15;             // 桥面半宽
const SPAWN_X = 3.3;             // 出兵线离中线的距离
const MATCH_SEC = 180;           // 一局 3 分钟
const ELIXIR_MAX = 10;
const ELIXIR_SEC = 1.4;          // 多少秒涨 1 滴⚡（皇室战争是 2.8 秒）
/* 电脑（小样只有一档，调弱让孩子多半能赢）：⚡速度倍率 / 攒到几滴出兵 / 出兵后歇多久。
 * 抽成一个对象是为了能用真实规则跑难度模拟；以后做多档电脑也改这里。
 * rate 取 0.3 的依据：2026-12-06 用真实规则模拟 6480 局（不同认词比例 × 答题快慢 × 选路习惯）——
 *   0.75 时典型孩子（认 75% 的词、常速）只赢 12~22%；0.3 时常速孩子赢 65~100%、慢速孩子赢 13~93%。
 *   认词多少和答题快慢影响差不多大（各差约 35 个百分点），选路习惯影响小；真机试玩后按孩子实际情况再调 */
const AI_CFG = { rate: 0.3, goalMin: 5, goalSpan: 4, wait: 1.0, waitSpan: 0.8 };
/* 电脑出兵速度三档（v50 反馈：孩子答题快时电脑很快被打败，太容易了）。
 * 只改 ⚡ 回复倍率，出兵目标/间隔沿用 AI_CFG；默认标准 0.5。 */
const AI_PRESETS = {
  easy:   { rate: 0.3, name: '🐢 轻松', desc: '电脑出兵慢，先熟悉规则' },
  normal: { rate: 0.5, name: '🚶 标准', desc: '电脑跟得上常速答题' },
  hard:   { rate: 0.7, name: '🚀 挑战', desc: '答题快也压得住，容易翻车' },
};
const START_ELIXIR = 5;
const STREAK_N = 3;              // 连对几题触发智慧祝福
const REQUEUE_AFTER = 8;         // 答错的词隔几题再出一次
const SIGHT = 4;                 // 士兵能发现多远的敌人（两条路隔 6，所以不会隔着路互打）
const DIE_SEC = 0.3;             // 士兵倒下动画时长
const CRY_ATK = 0.5, CRY_SPEED = 0.6;    // 小哭包：攻击减半、走得慢

const UNITS = {
  knight: { name: '骑士', emoji: '🛡️', cost: 3, hp: 600, dmg: 75, hitSec: 1.1, range: 0.9, speed: 1.5, count: 1, radius: 0.38, desc: '前排肉盾' },
  archer: { name: '弓手', emoji: '🏹', cost: 3, hp: 160, dmg: 45, hitSec: 0.9, range: 4.2, speed: 1.8, count: 2, radius: 0.3, desc: '远程 · 出两个' },
  sword:  { name: '剑士', emoji: '🗡️', cost: 2, hp: 90,  dmg: 40, hitSec: 0.8, range: 0.7, speed: 2.6, count: 3, radius: 0.26, desc: '一小群 · 跑得快' },
};
const HAND = ['knight', 'archer', 'sword'];
const TOWERS = {
  lane: { hp: 1000, dmg: 60, hitSec: 0.9, range: 5.0, radius: 0.95 },
  king: { hp: 1600, dmg: 70, hitSec: 1.0, range: 5.5, radius: 1.25 },
};
const PRAISE_OK = '答对啦！', PRAISE_NO = '再试一次哦';   // 答题后的语音鼓励（家长给的词）

/* ============================================================
 * 3D 画面：场景 / 模型 / 特效 / 取景。只管"把数据画出来"，不含规则
 * 风格（家长 2026-12-06 给了竞技场截图当参考：只学配色和造型，不使用其中任何素材）：
 * 卡通色块 + 草地小岛 + 石砌塔楼 + 拱形木桥 + 阵营色旗帜。
 * 贴图全部用代码现画（草地 / 石砖 / 木纹 / 瓦片 / 水面），模型用基础几何体拼，不依赖任何图片文件。
 * ============================================================ */
function createArena(onDispose) {
  const TEAM = { me: 0x3f8cf0, foe: 0xe8503f };
  const TEAM_DARK = { me: 0x2a63b8, foe: 0xb03a2c };
  const BAR = { me: 0x4fa3ff, foe: 0xff5a4f };
  const DULL = { me: 0x8098b8, foe: 0xba8c86 };  // 王塔没醒时的屋顶色：阵营色发暗
  const THEME = {                              // 小岛外的桌面包边和背景跟随主应用深浅色；竞技场本身两个主题一样
    dark: { bg: '#121a38', outer: 0x1b2447, shadow: 0.4 },
    light: { bg: '#dbe4f6', outer: 0xc7d2e9, shadow: 0.26 },
  };
  const theme = () => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  let t = theme();

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.className = 'bt-canvas';

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(THEME[t].bg);
  const camera = new THREE.PerspectiveCamera(34, 1, 1, 120);

  /* 镜头固定：从"下路"一侧斜着往里看，我方在左、敌方在右。距离随画布长宽比自动调到整块战场都装得下 */
  const CAM_DIR = new THREE.Vector3(0, Math.sin(0.97), Math.cos(0.97)).normalize();
  const LOOK = new THREE.Vector3(0, 0.4, 0.15);
  const FIT_PTS = [
    new THREE.Vector3(-10.1, 0, -7.0), new THREE.Vector3(10.1, 0, -7.0),
    new THREE.Vector3(-10.1, 0, 7.0), new THREE.Vector3(10.1, 0, 7.0),
    new THREE.Vector3(-7.6, 5.6, 0), new THREE.Vector3(7.6, 5.6, 0),
    new THREE.Vector3(-4.6, 3.3, 3), new THREE.Vector3(4.6, 3.3, -3),
    new THREE.Vector3(-11.4, 2.6, 7.9), new THREE.Vector3(11.4, 2.6, 7.9),
    new THREE.Vector3(-11.4, 2.6, -7.9), new THREE.Vector3(11.4, 2.6, -7.9),
  ];
  const tmpV = new THREE.Vector3();
  let camDist = 30;
  function fitCamera() {
    for (let i = 0; i < 8; i++) {
      camera.position.copy(LOOK).addScaledVector(CAM_DIR, camDist);
      camera.lookAt(LOOK);
      camera.updateMatrixWorld(true);
      camera.updateProjectionMatrix();
      let m = 0;
      for (const p of FIT_PTS) {
        tmpV.copy(p).project(camera);
        m = Math.max(m, Math.abs(tmpV.x) / 0.96, Math.abs(tmpV.y) / 0.93);
      }
      if (Math.abs(m - 1) < 0.005) break;
      camDist *= m;
    }
    /* 近 / 远裁剪面跟着镜头距离走，深度精度才够（贴图和阴影不闪） */
    camera.near = Math.max(0.5, camDist - 30);
    camera.far = camDist + 30;
    camera.updateProjectionMatrix();
  }

  /* 灯光：偏暖的太阳从镜头这一侧的左上方照，正面亮、影子落在右后方 */
  const hemi = new THREE.HemisphereLight(0xd6ecff, 0x86aa66, 1.25);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.1);
  sun.position.set(-8, 20, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -15; sun.shadow.camera.right = 15;
  sun.shadow.camera.top = 15; sun.shadow.camera.bottom = -15;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 50;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  /* ---------- 用代码画贴图 ---------- */
  let seed = 20261206;                          // 固定种子：每次打开长得一样
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function tex(w, h, draw, repeat, clamp) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const T = new THREE.CanvasTexture(c);
    T.colorSpace = THREE.SRGBColorSpace;
    T.wrapS = T.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    T.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (repeat) T.repeat.set(repeat[0], repeat[1]);
    return T;
  }
  const rep = (T, x, y) => { const c = T.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };
  function rrect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }
  const grassTex = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#7ecb4f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {              // 大块深浅斑
      g.fillStyle = rnd() < 0.5 ? 'rgba(106,190,68,0.34)' : 'rgba(154,224,104,0.3)';
      g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 14 + rnd() * 26, 8 + rnd() * 14, rnd() * 3.14, 0, 6.283); g.fill();
    }
    g.lineWidth = 1.3;
    for (let i = 0; i < 560; i++) {             // 草叶
      const x = rnd() * w, y = rnd() * h;
      g.strokeStyle = rnd() < 0.5 ? 'rgba(80,158,52,0.62)' : 'rgba(180,238,122,0.55)';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 3 - rnd() * 5); g.stroke();
    }
  }, [0.25, 0.25]);
  const cliffTex = tex(128, 128, (g, w, h) => {  // 小岛侧面：泥层 + 小石子
    g.fillStyle = '#b07a45'; g.fillRect(0, 0, w, h);
    for (let y = 14; y < h; y += 26) {
      g.fillStyle = 'rgba(120,74,36,0.45)';
      g.beginPath();
      for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * 0.2 + y) * 3);
      g.lineTo(w, y + 7); g.lineTo(0, y + 7); g.fill();
    }
    for (let i = 0; i < 46; i++) {
      g.fillStyle = rnd() < 0.5 ? '#8d8f98' : '#c9a06a';
      g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 2 + rnd() * 4, 1.5 + rnd() * 2.5, rnd() * 3.14, 0, 6.283); g.fill();
    }
  });
  const brickTex = tex(256, 128, (g, w, h) => {  // 石砖：错缝，每块深浅略不同
    g.fillStyle = '#8a8e9c'; g.fillRect(0, 0, w, h);
    const bh = 32, bw = 64;
    for (let r = 0; r < h / bh; r++) {
      for (let c = -1; c < w / bw + 1; c++) {
        const x = c * bw + (r % 2 ? bw / 2 : 0), y = r * bh, k = rnd();
        g.fillStyle = k < 0.33 ? '#c2c6d0' : k < 0.66 ? '#b4b9c5' : '#ccd0d9';
        rrect(g, x + 2, y + 2, bw - 4, bh - 4, 5); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.35)';
        rrect(g, x + 4, y + 4, bw - 8, 5, 3); g.fill();
      }
    }
  });
  const woodTex = tex(256, 128, (g, w, h) => {   // 木板：横向板 + 木纹 + 钉子
    for (let r = 0; r < 4; r++) {
      const y = r * 32, k = 0.9 + rnd() * 0.2;
      g.fillStyle = 'rgb(' + Math.round(196 * k) + ',' + Math.round(132 * k) + ',' + Math.round(66 * k) + ')';
      g.fillRect(0, y, w, 32);
      g.strokeStyle = 'rgba(110,66,26,0.5)'; g.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) {
        const yy = y + 5 + rnd() * 22;
        g.beginPath(); g.moveTo(0, yy);
        for (let x = 0; x <= w; x += 16) g.lineTo(x, yy + Math.sin(x * 0.05 + r * 2 + i) * 2);
        g.stroke();
      }
      g.fillStyle = '#7a4a1c'; g.fillRect(0, y, w, 2);
      for (const x of [14, w - 14]) { g.fillStyle = '#5b5f6e'; g.beginPath(); g.arc(x, y + 16, 2.6, 0, 6.283); g.fill(); }
    }
  });
  const roofTex = tex(128, 128, (g, w, h) => {   // 瓦片（灰度，用材质颜色染成红 / 蓝 / 灰）
    g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, w, h);
    const rows = 5, rh = h / rows, tw = 32;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      for (let c = -1; c < w / tw + 1; c++) {
        const x = c * tw + (r % 2 ? tw / 2 : 0);
        g.fillStyle = '#efefef';
        g.beginPath(); g.moveTo(x, y + rh); g.lineTo(x, y + rh * 0.45); g.arc(x + tw / 2, y + rh * 0.45, tw / 2, Math.PI, 0); g.lineTo(x + tw, y + rh); g.fill();
        g.strokeStyle = '#8a8a8a'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x, y + rh * 0.45); g.arc(x + tw / 2, y + rh * 0.45, tw / 2, Math.PI, 0); g.stroke();
      }
    }
  });
  const waterTex = tex(128, 128, (g, w, h) => {  // 水：波纹 + 白色浪花，贴图滚动起来就是流水
    g.fillStyle = '#3d92e6'; g.fillRect(0, 0, w, h);
    g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const y = (i * 15 + rnd() * 6) % h;
      g.strokeStyle = 'rgba(150,214,255,0.75)'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(-10, y);
      for (let x = -10; x <= w + 10; x += 8) g.lineTo(x, y + Math.sin(x * 0.12 + i) * 4);
      g.stroke();
    }
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2.2;
    for (let i = 0; i < 14; i++) {
      const x = rnd() * w, y = rnd() * h, len = 8 + rnd() * 12;
      g.beginPath(); g.moveTo(x - len / 2, y); g.quadraticCurveTo(x, y - 3, x + len / 2, y); g.stroke();
    }
  });
  const pathTex = tex(256, 96, (g, w, h) => {    // 土路：边缘参差（透明），不是生硬的长方形
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#dcbd7c';
    g.beginPath(); g.moveTo(0, 16);
    for (let x = 0; x <= w; x += 12) g.lineTo(x, 15 + rnd() * 8);
    for (let x = w; x >= 0; x -= 12) g.lineTo(x, h - 15 - rnd() * 8);
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(150,112,58,0.35)';
    for (let i = 0; i < 150; i++) { g.beginPath(); g.ellipse(rnd() * w, 24 + rnd() * (h - 48), 1.5 + rnd() * 3, 1 + rnd() * 2, rnd() * 3.14, 0, 6.283); g.fill(); }
  }, null, true);
  const bannerTex = side => tex(64, 96, (g, w, h) => {   // 阵营旗：燕尾形 + 金边（王塔的中间带王冠）
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#' + TEAM[side].toString(16).padStart(6, '0');
    g.beginPath(); g.moveTo(4, 4); g.lineTo(60, 4); g.lineTo(60, 78); g.lineTo(32, 92); g.lineTo(4, 78); g.closePath(); g.fill();
    g.strokeStyle = '#f7c948'; g.lineWidth = 5; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(10, 10, 10, 70);
    g.fillStyle = '#f7c948';
    g.beginPath(); g.moveTo(18, 52); g.lineTo(20, 34); g.lineTo(27, 44); g.lineTo(32, 30); g.lineTo(37, 44); g.lineTo(44, 34); g.lineTo(46, 52); g.closePath(); g.fill();
    g.fillRect(18, 53, 28, 5);
  }, null, true);
  const starTex = tex(64, 64, (g) => {           // 命中星光
    g.clearRect(0, 0, 64, 64);
    g.translate(32, 32); g.fillStyle = '#fff';
    g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 10 : 30; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); g.fill();
  }, null, true);
  const smokeTex = tex(64, 64, (g) => {
    g.clearRect(0, 0, 64, 64);
    const gr = g.createRadialGradient(32, 32, 4, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }, null, true);
  const barShape = (fill, stroke) => tex(64, 16, (g) => {   // 圆角血条（彩色条用白色，靠材质颜色染）
    g.clearRect(0, 0, 64, 16);
    rrect(g, 1.5, 1.5, 61, 13, 6.5);
    g.fillStyle = fill; g.fill();
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
  }, null, true);
  const barBgTex = barShape('rgba(14,20,44,0.84)', 'rgba(255,255,255,0.8)');
  const barFillTex = barShape('#ffffff', '');
  const zoneTex = tex(256, 170, (g, w, h) => {   // 出兵区：圆角虚线框
    g.clearRect(0, 0, w, h);
    rrect(g, 8, 8, w - 16, h - 16, 26);
    g.fillStyle = 'rgba(120,236,150,0.5)'; g.fill();
    g.setLineDash([24, 16]); g.lineDashOffset = 0;
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 7; g.stroke();
  }, null, true);

  /* ---------- 材质（全部共用） ---------- */
  const gradientMap = new THREE.DataTexture(new Uint8Array([128, 180, 222, 255]), 4, 1, THREE.RedFormat);   // 卡通分 4 级明暗
  gradientMap.minFilter = gradientMap.magFilter = THREE.NearestFilter;
  gradientMap.needsUpdate = true;
  const toon = (color, map) => new THREE.MeshToonMaterial({ color, map: map || null, gradientMap });
  const M = {
    grass: toon(0xffffff, grassTex),
    cliff: toon(0xffffff, rep(cliffTex, 0.45, 0.8)),
    outer: new THREE.MeshStandardMaterial({ color: THEME[t].outer, roughness: 1 }),
    water: new THREE.MeshBasicMaterial({ map: rep(waterTex, 1, 7) }),
    fall: new THREE.MeshBasicMaterial({ map: rep(waterTex, 1, 1.3) }),
    sand: toon(0xecd794),
    path: new THREE.MeshLambertMaterial({ map: pathTex, transparent: true, depthWrite: false }),
    brick: toon(0xffffff, rep(brickTex, 1.3, 1.4)),
    stone: toon(0xe2e5ec, rep(brickTex, 1, 1)),
    stonePlain: toon(0xdfe3ea),
    wood: toon(0xffffff, rep(woodTex, 1, 1)),
    woodWarm: toon(0xd08a3e),
    door: toon(0x6f4622),
    rope: toon(0xe2c27a),
    trunk: toon(0x8b5a34),
    rock: toon(0xa9aebb),
    gold: new THREE.MeshStandardMaterial({ color: 0xf7c948, metalness: 0.45, roughness: 0.35 }),
    blade: new THREE.MeshStandardMaterial({ color: 0xe9eff7, metalness: 0.55, roughness: 0.3 }),
    skin: toon(0xffd9b3),
    eye: new THREE.MeshBasicMaterial({ color: 0x1b1f33 }),
    hair: toon(0xf4c444),
    dark: toon(0x4a3a30),
    team: { me: toon(TEAM.me), foe: toon(TEAM.foe) },
    teamDark: { me: toon(TEAM_DARK.me), foe: toon(TEAM_DARK.foe) },
    banner: { me: new THREE.MeshBasicMaterial({ map: bannerTex('me'), transparent: true }), foe: new THREE.MeshBasicMaterial({ map: bannerTex('foe'), transparent: true }) },
    bolt: new THREE.MeshBasicMaterial({ color: 0xffb347 }),
    shadow: new THREE.ShadowMaterial({ opacity: THEME[t].shadow }),
    blob: new THREE.MeshBasicMaterial({ color: 0x123a1c, transparent: true, opacity: 0.24, depthWrite: false }),
  };
  const zoneMats = [0, 1].map(() => new THREE.MeshBasicMaterial({ map: zoneTex, transparent: true, opacity: 0, depthWrite: false }));

  const geo = {};
  const G_ = (k, make) => geo[k] || (geo[k] = make());
  const mesh = (g, mat, x, y, z) => {
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    return m;
  };

  /* ---------- 小岛：圆角台地（顶面草地、侧面泥层），外面的"桌面"深一点 ---------- */
  function roundRectShape(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  const Y0 = -1.22;                              // 小岛底（外面桌面的高度）
  const plateauGeo = new THREE.ExtrudeGeometry(roundRectShape(19.6, 13.6, 1.0), { depth: 1.0, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.2, bevelSegments: 3, curveSegments: 10 });
  plateauGeo.translate(0, 0, -1.22);             // 顶面挪到 y=0
  const plateau = new THREE.Mesh(plateauGeo, [M.grass, M.cliff]);
  plateau.rotation.x = -Math.PI / 2;
  plateau.receiveShadow = true;
  scene.add(plateau);
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(70, 46), M.outer);
  outer.rotation.x = -Math.PI / 2;
  outer.position.y = Y0 - 0.01;
  outer.receiveShadow = true;
  scene.add(outer);
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(19.4, 13.4), M.shadow);   // 小岛顶面另铺一层只接影子的透明面（卡通材质接影更稳）
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.012;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  /* 河（贴图滚动 = 流水）+ 两岸沙滩 + 两端的小瀑布 */
  const flat = (w, d, mat, x, z, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  };
  flat(1.9, 14.7, M.water, 0, 0, 0.03);
  for (const s of [-1, 1]) {
    flat(0.26, 13.5, M.sand, s * 1.06, 0, 0.026);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.24), M.fall);
    f.position.set(0, Y0 / 2, s * 7.03);
    if (s < 0) f.rotation.y = Math.PI;
    scene.add(f);
  }
  /* 两条土路 */
  for (const z of LANE_Z) flat(17.4, 2.3, M.path, 0, z, 0.02);

  /* ---------- 重复的小物件不各建一个模型：先记下位置，最后合并成"实例化网格" ----------
   * 同一种形状（桥板 / 立柱 / 灌木球 / 树干 / 石头 / 花瓣 / 角柱…）整场只画一次，
   * 装饰再多也不多花绘制次数（平板上连续渲染，这个最费电） */
  const inst = {};
  const put = (key, it) => { (inst[key] || (inst[key] = [])).push(it); };
  const whiteToon = toon(0xffffff);               // 颜色交给每个实例自己带
  const INST_DEFS = {
    sphere: { geo: () => new THREE.SphereGeometry(1, 12, 10), mat: whiteToon },
    trunk: { geo: () => new THREE.CylinderGeometry(0.16, 0.22, 1.2, 8), mat: M.trunk },
    rock: { geo: () => new THREE.DodecahedronGeometry(0.4), mat: M.rock },
    plank: { geo: () => new THREE.BoxGeometry(0.31, 0.09, 2.7), mat: whiteToon },
    post: { geo: () => new THREE.CylinderGeometry(0.075, 0.09, 0.8, 8), mat: M.woodWarm },
    cap: { geo: () => new THREE.SphereGeometry(0.11, 10, 8), mat: M.gold },
    cornerPost: { geo: () => new THREE.CylinderGeometry(0.22, 0.26, 0.9, 8), mat: M.stone },
    ball: { geo: () => new THREE.SphereGeometry(0.2, 12, 10), mat: M.gold },
  };
  function buildInstances() {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
    for (const key of Object.keys(inst)) {
      const def = INST_DEFS[key], items = inst[key];
      const im = new THREE.InstancedMesh(G_('inst-' + key, def.geo), def.mat, items.length);
      items.forEach((it, i) => {
        e.set(it.rx || 0, it.ry || 0, it.rz || 0);
        q.setFromEuler(e);
        p.set(it.x, it.y, it.z);
        const s = it.s || 1;
        sc.set(s, it.sy || s, s);
        m4.compose(p, q, sc);
        im.setMatrixAt(i, m4);
        if (it.c !== undefined) im.setColorAt(i, col.setHex(it.c));
      });
      im.castShadow = im.receiveShadow = true;
      im.instanceMatrix.needsUpdate = true;
      scene.add(im);
    }
  }

  /* ---------- 拱形木桥：一排排木板顺着拱起 + 四根立柱 + 两根扶手绳 ---------- */
  const bridgeLift = x => (Math.abs(x) < 1.5 ? 0.3 * (1 - (x / 1.5) * (x / 1.5)) : 0);   // 士兵走上桥会被抬起来
  for (const lz of LANE_Z) {
    const bridge = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const x = -1.4 + i * 0.35, y = bridgeLift(x);
      put('plank', { x, y: y + 0.045, z: lz, rz: Math.atan(-0.6 * x / 2.25), c: [0xd08a3e, 0xc47a30, 0xd9954a][i % 3] });   // 每块板深浅交替，有拼木头的层次
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const px = sx * 1.5, pz = sz * 1.3, py = bridgeLift(px);
      put('post', { x: px, y: py + 0.4, z: lz + pz });
      put('cap', { x: px, y: py + 0.84, z: lz + pz });
    }
    for (const sz of [-1, 1]) {                  // 扶手绳顺着桥拱起
      bridge.add(mesh(G_('rope', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-1.5, 0.78, 0), new THREE.Vector3(0, 1.08, 0), new THREE.Vector3(1.5, 0.78, 0)]), 12, 0.035, 5)), M.rope, 0, 0, sz * 1.3));
    }
    bridge.position.z = lz;
    scene.add(bridge);
  }

  /* ---------- 出兵区（我方半场的上半 / 下半）：拖牌或选牌时亮起来 ---------- */
  const zones = [0, 1].map(i => {
    const m = flat(7.4, 4.9, zoneMats[i], -4.9, i === 0 ? -3 : 3, 0.05);
    m.visible = false;
    return m;
  });
  let zoneMode = 0;                // 0 不亮 / 1 两块都亮（等你选路）/ 2 上路高亮 / 3 下路高亮

  /* ---------- 围墙 + 四角金顶柱 ---------- */
  const wallSegs = [[8.5, 0.34, -5.55, -6.45], [8.5, 0.34, 5.55, -6.45], [8.5, 0.34, -5.55, 6.45], [8.5, 0.34, 5.55, 6.45], [0.34, 11.6, -9.45, 0], [0.34, 11.6, 9.45, 0]];
  for (const [w, d, x, z] of wallSegs) {
    const m = mesh(new THREE.BoxGeometry(w, 0.46, d), M.stonePlain, x, 0.23, z);
    m.receiveShadow = true;
    scene.add(m);
    scene.add(mesh(new THREE.BoxGeometry(w + 0.1, 0.08, d + 0.1), M.stone, x, 0.5, z));
  }
  for (const x of [-9.45, 9.45]) for (const z of [-6.45, 6.45]) {
    put('cornerPost', { x, y: 0.45, z });
    put('ball', { x, y: 1.0, z });
  }

  /* ---------- 装饰：灌木 / 树 / 石头 / 木桶（前三类走实例化，木桶只有两个就照常建模） ---------- */
  const LEAF = 0x58ba3a, LEAF_DARK = 0x4ea832, LEAF_LIGHT = 0x93dc4e;
  function bush(x, z, s, y) {
    const b = y || 0;
    put('sphere', { x, y: b + 0.34 * s, z, s: 0.46 * s, c: LEAF });
    put('sphere', { x: x + 0.36 * s, y: b + 0.26 * s, z: z + 0.12 * s, s: 0.34 * s, c: LEAF });
    put('sphere', { x: x - 0.34 * s, y: b + 0.24 * s, z: z - 0.08 * s, s: 0.3 * s, c: LEAF_DARK });
    put('sphere', { x: x + 0.1 * s, y: b + 0.66 * s, z: z + 0.02 * s, s: 0.2 * s, c: LEAF_LIGHT });   // 顶上浅色的一小簇 = 高光
  }
  function tree(x, z, s) {
    put('trunk', { x, y: Y0 + 0.6 * s, z, s });
    put('sphere', { x, y: Y0 + 1.6 * s, z, s: 0.78 * s, c: LEAF });
    put('sphere', { x: x + 0.3 * s, y: Y0 + 2.15 * s, z: z + 0.15 * s, s: 0.5 * s, c: LEAF_LIGHT });
    put('sphere', { x: x - 0.45 * s, y: Y0 + 2.0 * s, z: z - 0.2 * s, s: 0.4 * s, c: LEAF_DARK });
  }
  function rock(x, z, s) {
    put('rock', { x, y: Y0 + 0.2 * s, z, s, sy: s * 0.7, ry: rnd() * 3 });
  }
  function barrel(x, z, s) {
    const g = new THREE.Group();
    g.add(mesh(G_('barrel', () => new THREE.CylinderGeometry(0.32, 0.3, 0.72, 12)), M.wood, 0, 0.36, 0),
      mesh(G_('ring', () => new THREE.TorusGeometry(0.325, 0.035, 6, 16)), M.blade, 0, 0.2, 0),
      mesh(geo.ring, M.blade, 0, 0.52, 0));
    g.children[1].rotation.x = g.children[2].rotation.x = Math.PI / 2;
    g.position.set(x, Y0, z);
    g.scale.setScalar(s || 1);
    scene.add(g);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bush(sx * 8.5, sz * 5.35, 0.78);     // 场内四角
  tree(-11.0, 5.4, 1.1); tree(11.2, 5.0, 1.25); tree(-11.3, -5.2, 1.0); tree(11.0, -5.6, 1.05);
  bush(-7.4, 7.8, 1.0, Y0); bush(-3.2, 8.1, 0.8, Y0); bush(2.6, 8.1, 0.9, Y0); bush(6.6, 7.8, 1.1, Y0);
  bush(-11.9, 0.8, 0.9, Y0); bush(11.9, 0.2, 0.85, Y0);
  rock(-9.4, 7.9, 1.0); rock(8.6, 8.1, 0.8); rock(-11.7, 2.8, 0.7);
  barrel(9.9, 7.3, 1); barrel(10.7, 6.9, 0.8);
  /* 场内靠墙的几丛小花，让草地不那么空 */
  function flowers(x, z, color) {
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      put('sphere', { x: x + Math.cos(a) * 0.15 + (rnd() - 0.5) * 0.7, y: 0.06, z: z + Math.sin(a) * 0.15 + (rnd() - 0.5) * 0.5, s: 0.055, c: color });
    }
  }
  flowers(-6.6, 5.6, 0xfff3b0); flowers(-2.3, 5.5, 0xffffff); flowers(2.5, 5.6, 0xffb3c8); flowers(6.4, 5.5, 0xfff3b0);
  flowers(-6.5, -5.6, 0xffb3c8); flowers(-2.4, -5.6, 0xffffff); flowers(2.4, -5.6, 0xfff3b0); flowers(6.6, -5.5, 0xffb3c8);
  buildInstances();

  /* ---------- 文字贴图（头顶小字用）：同一句话只画一次，之后共用 ---------- */
  const texCache = new Map();
  function textSprite(text, color, size, outline) {
    const key = text + '|' + color + '|' + outline;
    if (!texCache.has(key)) {
      const cv = document.createElement('canvas');
      cv.width = 320; cv.height = 128;
      const x = cv.getContext('2d');
      x.font = outline ? '800 76px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif'
        : '84px system-ui, "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      if (outline) { x.lineWidth = 14; x.strokeStyle = 'rgba(10, 16, 40, 0.92)'; x.strokeText(text, 160, 68); }
      x.fillStyle = color || '#fff';
      x.fillText(text, 160, 68);
      const T = new THREE.CanvasTexture(cv);
      T.colorSpace = THREE.SRGBColorSpace;
      texCache.set(key, T);
    }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texCache.get(key), transparent: true, depthWrite: false, depthTest: false }));
    s.scale.set(size * 2.5, size, 1);
    s.renderOrder = 20;
    return s;
  }

  /* 血条：圆角底 + 圆角彩条，永远正对镜头。彩条原点挪到左端，缩放时从右往左缩短 */
  const barGeo = {};
  const BAR_Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(CAM_DIR, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)));
  const barFill = {};
  const barFillMat = side => barFill[side] || (barFill[side] = new THREE.MeshBasicMaterial({ map: barFillTex, color: BAR[side], depthTest: false, transparent: true }));
  function makeBar(w, h, side) {
    const k = w + 'x' + h;
    if (!barGeo[k]) barGeo[k] = { bg: new THREE.PlaneGeometry(w + 0.12, h + 0.12), fill: new THREE.PlaneGeometry(w, h).translate(w / 2, 0, 0) };
    const g = new THREE.Group();
    const bg = new THREE.Mesh(barGeo[k].bg, barBgMat);
    const fill = new THREE.Mesh(barGeo[k].fill, barFillMat(side));
    fill.position.set(-w / 2, 0, 0.004);
    bg.renderOrder = 10;                          // 先画底再画彩条（同属半透明队列时按这个顺序画）
    fill.renderOrder = 11;
    g.add(bg, fill);
    g.quaternion.copy(BAR_Q);
    return { g, fill };
  }
  /* 底色和彩条都要标成半透明：否则不透明的先画、半透明的后画，而血条不做深度检测，后画的会把先画的盖住 */
  const barBgMat = new THREE.MeshBasicMaterial({ map: barBgTex, transparent: true, depthTest: false });

  /* ---------- 特效：头顶小字 / 命中星光 / 烟尘 / 碎块 / 塔倒 ---------- */
  const fx = [];
  const debrisGeo = new THREE.BoxGeometry(0.34, 0.3, 0.34);
  function floatText(x, y, z, text, color) {
    const s = textSprite(text, color, 0.7, true);
    s.position.set(x, y, z);
    scene.add(s);
    fx.push({ kind: 'text', s, y0: y, t: 0, dur: 0.95 });
  }
  function spark(x, y, z, color, size) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, color, transparent: true, depthWrite: false }));
    s.position.set(x, y, z);
    scene.add(s);
    fx.push({ kind: 'star', s, size, t: 0, dur: 0.3 });
  }
  function puff(x, y, z, n, size) {
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0.8, depthWrite: false }));
      s.position.set(x + (Math.random() - 0.5) * 0.4, y + Math.random() * 0.4, z + (Math.random() - 0.5) * 0.4);
      scene.add(s);
      fx.push({ kind: 'smoke', s, vx: (Math.random() - 0.5) * 1.6, vy: 1.2 + Math.random() * 1.2, vz: (Math.random() - 0.5) * 1.6, size: size || 1, t: 0, dur: 0.7 });
    }
  }
  function debris(x, z, n) {
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(debrisGeo, M.stone);
      m.castShadow = true;
      m.position.set(x + (Math.random() - 0.5) * 1.4, 1 + Math.random() * 1.4, z + (Math.random() - 0.5) * 1.4);
      m.scale.setScalar(0.6 + Math.random() * 0.9);
      m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      scene.add(m);
      fx.push({ kind: 'debris', m, vx: (Math.random() - 0.5) * 7, vy: 4 + Math.random() * 5, vz: (Math.random() - 0.5) * 7, rs: (Math.random() - 0.5) * 12, t: 0, dur: 1.2 });
    }
  }

  /* ---------- 士兵模型（卡通比例：头大、有眼睛；面朝 +x） ---------- */
  const US = 1.55;                                // 模型整体放大（规则层的碰撞半径不变）
  function unitModel(kind, side) {
    const body = new THREE.Group();
    const tm = M.team[side], td = M.teamDark[side];
    const add = (g, mat, x, y, z, rx, ry, rz) => {
      const m = new THREE.Mesh(g, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx || 0, ry || 0, rz || 0);
      /* 小零件（眼睛、握把、护手…）不投影：影子看不出区别，却能省下不少绘制次数 */
      if (!g.boundingSphere) g.computeBoundingSphere();
      m.castShadow = g.boundingSphere.radius >= 0.12;
      body.add(m);
      return m;
    };
    /* 眼睛不放在正前方：朝镜头方向偏 45°，镜头里就是四分之三侧脸而不是后脑勺。
     * 敌方士兵的模型整体转了 180°，所以偏的方向要反过来 */
    const eyes = (y, r, gap) => {
      const fz = (side === 'me' ? 1 : -1) * Math.SQRT1_2, fx = Math.SQRT1_2;
      add(G_('eye', () => new THREE.SphereGeometry(0.04, 6, 6)), M.eye, r * fx - gap * fz, y, r * fz + gap * fx);
      add(geo.eye, M.eye, r * fx + gap * fz, y, r * fz - gap * fx);
    };
    if (kind === 'knight') {
      add(G_('kb', () => new THREE.CapsuleGeometry(0.27, 0.36, 4, 12)), tm, 0, 0.56, 0);
      add(G_('kbelt', () => new THREE.CylinderGeometry(0.286, 0.286, 0.07, 12)), M.dark, 0, 0.43, 0);
      add(G_('kh', () => new THREE.SphereGeometry(0.23, 14, 12)), M.skin, 0, 1.03, 0);
      eyes(1.05, 0.2, 0.085);
      add(G_('khelm', () => new THREE.SphereGeometry(0.255, 14, 10, 0, 6.283, 0, 1.25)), M.blade, 0, 1.06, 0);
      add(G_('krim', () => new THREE.TorusGeometry(0.25, 0.035, 6, 16)), M.gold, 0, 0.99, 0, Math.PI / 2);
      add(G_('kplume', () => new THREE.ConeGeometry(0.08, 0.28, 6)), tm, 0, 1.44, 0);
      add(G_('ksh', () => new THREE.CylinderGeometry(0.3, 0.3, 0.06, 14)), td, 0.14, 0.62, 0.28, 0, 0, Math.PI / 2);
      add(G_('kshim', () => new THREE.TorusGeometry(0.3, 0.035, 6, 18)), M.gold, 0.17, 0.62, 0.28, 0, Math.PI / 2);
      add(G_('ksword', () => new THREE.BoxGeometry(0.07, 0.6, 0.035)), M.blade, 0.2, 0.98, -0.34);
      add(G_('kguard', () => new THREE.BoxGeometry(0.2, 0.06, 0.07)), M.gold, 0.2, 0.66, -0.34);
      add(G_('kgrip', () => new THREE.BoxGeometry(0.06, 0.16, 0.06)), M.dark, 0.2, 0.56, -0.34);
    } else if (kind === 'archer') {
      add(G_('ab', () => new THREE.ConeGeometry(0.29, 0.74, 10)), tm, 0, 0.37, 0);
      add(G_('ah', () => new THREE.SphereGeometry(0.19, 14, 12)), M.skin, 0, 0.88, 0);
      eyes(0.9, 0.165, 0.07);
      add(G_('ahood', () => new THREE.ConeGeometry(0.24, 0.44, 10)), td, 0, 1.17, -0.02);   // 帽檐抬到眼睛上方，别把脸挡住
      const bow = add(G_('bow', () => new THREE.TorusGeometry(0.34, 0.026, 6, 14, Math.PI)), M.woodWarm, 0.25, 0.68, 0, 0, 0, -Math.PI / 2);
      add(G_('string', () => new THREE.BoxGeometry(0.012, 0.68, 0.012)), M.stonePlain, 0.25, 0.68, 0);
      add(G_('quiver', () => new THREE.CylinderGeometry(0.07, 0.07, 0.42, 8)), M.dark, -0.2, 0.74, -0.1, 0, 0, 0.4);
      void bow;
    } else {
      add(G_('sb', () => new THREE.CylinderGeometry(0.19, 0.24, 0.44, 10)), tm, 0, 0.34, 0);
      add(G_('sh', () => new THREE.SphereGeometry(0.185, 14, 12)), M.skin, 0, 0.77, 0);
      eyes(0.79, 0.16, 0.068);
      add(G_('shair', () => new THREE.SphereGeometry(0.195, 12, 8, 0, 6.283, 0, 1.25)), M.hair, 0, 0.79, 0);
      add(G_('ssword', () => new THREE.BoxGeometry(0.05, 0.5, 0.03)), M.blade, 0.17, 0.82, -0.25);
      add(G_('sguard', () => new THREE.BoxGeometry(0.16, 0.05, 0.06)), M.gold, 0.17, 0.56, -0.25);
      add(G_('sbuck', () => new THREE.CylinderGeometry(0.17, 0.17, 0.05, 10)), td, 0.13, 0.5, 0.23, 0, 0, Math.PI / 2);
    }
    body.scale.setScalar(US);
    const group = new THREE.Group();
    group.add(body);
    return { group, body };
  }
  const blobGeo = new THREE.CircleGeometry(1, 18);
  const ringGeo = new THREE.RingGeometry(0.36, 0.5, 6);

  function addUnit(u) {
    const m = unitModel(u.kind, u.side);
    const v = { group: m.group, body: m.body, mark: null, ring: null, puffed: false };
    if (u.cry) {                                  // 小哭包：头顶挂一个😭
      v.mark = textSprite('😭', '', 0.56, false);
      v.mark.position.y = 3.06;
      m.group.add(v.mark);
    }
    if (u.bless) {                                // 智慧祝福：头顶✨ + 脚下一圈金色六边形光轮
      v.mark = textSprite('✨', '', 0.52, false);
      v.mark.position.y = 3.08;
      m.group.add(v.mark);
      v.ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }));
      v.ring.rotation.x = -Math.PI / 2;
      v.ring.position.y = 0.07;
      m.group.add(v.ring);
    }
    const bar = makeBar(0.98, 0.13, u.side);
    bar.g.visible = false;
    /* 脚下的柔和圆影：卡通分档明暗配真实影子不够"落地"，再垫一层淡淡的 */
    const blob = new THREE.Mesh(blobGeo, M.blob);
    blob.rotation.x = -Math.PI / 2;
    scene.add(m.group, bar.g, blob);
    v.bar = bar;
    v.blob = blob;
    u.v = v;
  }
  function dropUnit(u) {
    if (!u.v) return;
    scene.remove(u.v.group, u.v.bar.g, u.v.blob);
    u.v = null;
  }

  /* ---------- 塔楼 ---------- */
  function merlons(a, y, parent) {                // 在边长 2a 的方台四边摆雉堞（一个实例化网格，省绘制次数）
    const im = new THREE.InstancedMesh(G_('merlon', () => new THREE.BoxGeometry(0.4, 0.4, 0.26)), M.stone, 12);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
    let i = 0;
    for (let side = 0; side < 4; side++) {
      for (const off of [-0.74, 0, 0.74]) {
        q.setFromAxisAngle(up, side * Math.PI / 2);
        p.set(off, y, a).applyQuaternion(q);
        m4.compose(p, q, one);
        im.setMatrixAt(i++, m4);
      }
    }
    im.castShadow = true;
    parent.add(im);
  }
  const flags = [];                               // 会飘的旗子（枢轴在旗杆顶）
  function addTower(tw) {
    const big = tw.kind === 'king';
    const dir = tw.side === 'me' ? 1 : -1;       // 朝向战场的方向：我方的塔在左边 → 门朝右；敌方相反
    const g = new THREE.Group();
    const tm = M.team[tw.side];
    const box = (w, h, d, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      return m;
    };
    if (big) {
      /* 王塔：石砌基座 + 雉堞 + 木构二层 + 阵营色瓦顶 + 屋面交叉双剑 + 顶上王冠 */
      /* 屋顶一直是阵营色（一眼分清谁的王塔）：没醒时发暗，醒了变鲜亮 */
      const roofMat = new THREE.MeshToonMaterial({ color: tw.active ? TEAM[tw.side] : DULL[tw.side], map: rep(roofTex, 3, 1.2), gradientMap });
      box(2.9, 2.1, 2.9, M.brick, 0, 1.05, 0);
      box(3.12, 0.2, 3.12, M.stone, 0, 2.2, 0);
      merlons(1.42, 2.5, g);
      box(2.2, 0.9, 2.2, M.wood, 0, 2.75, 0);
      const roof = mesh(G_('roof', () => new THREE.ConeGeometry(1.74, 1.25, 4)), roofMat, 0, 3.825, 0);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 3.825;
      g.add(roof);
      /* 交叉双剑贴在朝向战场那一侧的屋面上 */
      const crest = new THREE.Group();
      for (const s of [-1, 1]) {
        crest.add(mesh(G_('cblade', () => new THREE.BoxGeometry(1.0, 0.15, 0.05)), M.blade, 0, 0, 0.05, 0, 0, s * Math.PI / 4),
          mesh(G_('chilt', () => new THREE.BoxGeometry(0.3, 0.09, 0.08)), M.gold, -s * 0.3, -0.3, 0.05, 0, 0, s * Math.PI / 4),
          mesh(G_('cgrip', () => new THREE.BoxGeometry(0.16, 0.075, 0.07)), M.dark, -s * 0.41, -0.41, 0.05, 0, 0, s * Math.PI / 4));
      }
      crest.position.set(dir * 0.645, 3.825, 0);
      crest.rotation.set(-Math.PI / 4, dir * Math.PI / 2, 0, 'YXZ');    // 先向后仰 45° 贴着坡，再转向战场那一侧
      g.add(crest);
      /* 顶上一顶立体的王冠：金环 + 五个尖 */
      g.add(mesh(G_('crown', () => new THREE.CylinderGeometry(0.27, 0.24, 0.22, 10)), M.gold, 0, 4.56, 0));
      for (let i = 0; i < 5; i++) g.add(mesh(G_('spike', () => new THREE.ConeGeometry(0.075, 0.24, 6)), M.gold, Math.cos(i * 1.2566) * 0.23, 4.78, Math.sin(i * 1.2566) * 0.23));
      tw.v = { group: g, roof: roofMat, bar: null };
    } else {
      /* 侧塔：方形石塔 + 平台 + 雉堞 + 角上一杆阵营色小旗 */
      box(1.9, 2.0, 1.9, M.brick, 0, 1.0, 0);
      box(2.25, 0.24, 2.25, M.stone, 0, 2.12, 0);
      merlons(0.98, 2.44, g);
      g.add(mesh(G_('pole', () => new THREE.CylinderGeometry(0.035, 0.04, 1.5, 6)), M.dark, -dir * 0.78, 3.0, -0.82));   // 旗杆立在背对战场的那一角
      const flag = new THREE.Group();
      flag.position.set(-dir * 0.78, 3.62, -0.82);
      const cloth = new THREE.Mesh(G_('cloth', () => new THREE.PlaneGeometry(0.72, 0.44)), new THREE.MeshToonMaterial({ color: TEAM[tw.side], side: THREE.DoubleSide, gradientMap }));
      cloth.position.x = -dir * 0.36;
      cloth.castShadow = true;
      flag.add(cloth);
      flag.userData.ph = rnd() * 6;
      g.add(flag);
      flags.push(flag);
      tw.v = { group: g, roof: null, bar: null, flag };
    }
    /* 门（拱顶）+ 门上方的阵营旗，都开在朝向战场的那一面 */
    const front = (big ? 1.46 : 0.96) * dir, turn = dir * Math.PI / 2;
    const door = mesh(G_('door', () => new THREE.BoxGeometry(0.62, 0.86, 0.1)), M.door, front + dir * 0.03, 0.43, 0);
    const arch = mesh(G_('arch', () => {
      const a = new THREE.CylinderGeometry(0.31, 0.31, 0.1, 14, 1, false, 0, Math.PI);
      a.rotateX(Math.PI / 2); a.rotateZ(Math.PI / 2);
      return a;
    }), M.door, front + dir * 0.03, 0.86, 0);
    const banner = mesh(G_('banner', () => new THREE.PlaneGeometry(0.66, 1.0)), M.banner[tw.side], front + dir * 0.045, big ? 1.72 : 1.62, 0);
    door.rotation.y = arch.rotation.y = banner.rotation.y = turn;
    g.add(door, arch, banner);
    g.position.set(tw.x, 0, tw.z);
    scene.add(g);
    /* 塔脚下垫一层柔和圆影，让塔"坐"在地上 */
    const blob = new THREE.Mesh(blobGeo, M.blob);
    blob.rotation.x = -Math.PI / 2;
    blob.position.set(tw.x, 0.02, tw.z);
    blob.scale.setScalar(big ? 2.2 : 1.6);
    scene.add(blob);
    const bar = makeBar(big ? 2.6 : 2.0, big ? 0.3 : 0.26, tw.side);
    bar.g.position.set(tw.x, big ? 5.45 : 3.0, tw.z);
    scene.add(bar.g);
    tw.v.bar = bar;
  }
  function wakeKing(tw) {
    if (!tw.v || !tw.v.roof) return;
    tw.v.roof.color.setHex(TEAM[tw.side]);
    spark(tw.x, 4.2, tw.z, 0xffd166, 1.9);
  }
  function towerDown(tw) {
    const v = tw.v;
    if (!v) return;
    v.bar.g.visible = false;
    if (v.roof) v.roof.color.setHex(0x6f6f7a);
    if (v.flag) v.flag.visible = false;
    fx.push({ kind: 'tower', tw, t: 0, dur: 0.5 });
    debris(tw.x, tw.z, tw.kind === 'king' ? 14 : 9);
    puff(tw.x, 1.2, tw.z, 6, tw.kind === 'king' ? 2.2 : 1.5);
    for (let i = 0; i < 5; i++) spark(tw.x + (Math.random() - 0.5) * 1.6, 0.8 + Math.random() * 1.6, tw.z + (Math.random() - 0.5) * 1.6, i % 2 ? 0xffb347 : 0xffffff, 0.8 + Math.random() * 0.6);
  }

  function addShot(s) {
    if (s.kind === 'arrow') {
      /* 箭：箭杆 + 箭头 + 尾羽，整支顺着 z 轴，lookAt 时箭头指向目标 */
      const a = new THREE.Group();
      const shaft = mesh(G_('shaft', () => { const g = new THREE.CylinderGeometry(0.025, 0.025, 0.5, 5); g.rotateX(Math.PI / 2); return g; }), M.woodWarm, 0, 0, 0);
      const head = mesh(G_('ahead', () => { const g = new THREE.ConeGeometry(0.06, 0.14, 6); g.rotateX(Math.PI / 2); return g; }), M.blade, 0, 0, 0.3);
      const fe = mesh(G_('feth', () => new THREE.BoxGeometry(0.16, 0.004, 0.12)), M.team[s.side], 0, 0, -0.2);
      a.add(shaft, head, fe);
      scene.add(a);
      s.mesh = a;
    } else {
      /* 塔弹：拖着一团火的炮弹 */
      const b = new THREE.Group();
      b.add(mesh(G_('bolt', () => new THREE.SphereGeometry(0.16, 10, 8)), M.bolt, 0, 0, 0), mesh(G_('boltIn', () => new THREE.SphereGeometry(0.09, 8, 6)), new THREE.MeshBasicMaterial({ color: 0xfff3b0 }), 0, 0, 0));
      scene.add(b);
      s.mesh = b;
    }
  }
  function dropShot(s) {
    if (s.mesh) { scene.remove(s.mesh); s.mesh = null; }
  }

  /* 点战场：把屏幕坐标换算成地面坐标（拖牌落点 / 选牌后点一下） */
  let onTap = null;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitP = new THREE.Vector3();
  function pickField(cx, cy) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.ray.intersectPlane(groundPlane, hitP) ? { x: hitP.x, z: hitP.z } : null;
  }
  const ptrs = new Map();
  let multi = false;
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), moved: false });
    if (ptrs.size > 1) multi = true;              // 双指不算点按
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
    if (p && !p.moved && !wasMulti && performance.now() - p.t < 600 && onTap) onTap(pickField(e.clientX, e.clientY));
  });
  canvas.addEventListener('pointercancel', (e) => {
    ptrs.delete(e.pointerId);
    if (!ptrs.size) multi = false;
  });

  /* ---------- 每帧：把规则层的数据画出来 ---------- */
  function sync(G, dt) {
    const T = G.clock;
    M.water.map.offset.y -= dt * 0.4;             // 河水往下流
    M.fall.map.offset.y -= dt * 0.9;              // 瀑布流得更快
    for (const f of flags) f.rotation.y = Math.sin(T * 3.2 + f.userData.ph) * 0.3;
    for (const u of G.units) {
      const v = u.v;
      if (!v) continue;
      const lift = bridgeLift(u.x);
      if (u.hp <= 0) {                            // 倒下：压扁 + 歪向一边，先冒一团烟
        if (!v.puffed) { v.puffed = true; puff(u.x, 0.6, u.z, 3, 0.75); }
        const k = 1 - Math.max(0, u.dying) / DIE_SEC;
        v.group.position.set(u.x, lift, u.z);
        v.group.scale.set(1 + 0.35 * k, Math.max(0.03, 1 - k), 1 + 0.35 * k);
        v.group.rotation.z = k * 1.1 * (u.id % 2 ? 1 : -1);
        v.bar.g.visible = false;
        v.blob.visible = false;
        continue;
      }
      const walk = Math.sin(T * 9 + u.phase);
      v.group.position.set(u.x, lift + (u.moving ? Math.abs(walk) * 0.07 * (u.cry ? CRY_SPEED : 1) : 0), u.z);
      v.group.rotation.set(0, u.face, u.moving ? walk * 0.05 : 0);
      v.group.scale.setScalar(u.flash > 0 ? 1 + 0.22 * (u.flash / 0.12) : 1);    // 挨打时弹一下
      v.body.position.x = Math.sin(Math.min(1, u.lunge) * Math.PI) * 0.28;       // 出手时往前扑
      v.blob.position.set(u.x, lift + 0.045, u.z);
      v.blob.scale.setScalar(u.radius * 1.25);
      if (v.mark) v.mark.position.y = 3.06 + Math.sin(T * 4 + u.phase) * 0.07;
      if (v.ring) v.ring.rotation.set(-Math.PI / 2, 0, T * 2.4);
      const hurt = u.hp < u.maxHp;                // 血条：受伤了才显示（和皇室战争一样）
      v.bar.g.visible = hurt;
      if (hurt) {
        v.bar.g.position.set(u.x, 2.72 + lift, u.z);
        v.bar.fill.scale.x = Math.max(0.001, u.hp / u.maxHp);
      }
    }
    for (const tw of G.towers) {
      if (tw.hp <= 0 || !tw.v) continue;          // 已经倒了：由特效里的"塔倒"接手
      tw.v.group.scale.setScalar(tw.flash > 0 ? 1 + 0.05 * (tw.flash / 0.12) : 1);
      tw.v.bar.fill.scale.x = Math.max(0.001, tw.hp / tw.maxHp);
    }
    for (const s of G.shots) {
      if (!s.mesh) continue;
      s.mesh.position.set(s.x, s.y, s.z);
      if (s.kind === 'arrow') { tmpV.set(s.tx, s.ty, s.tz); s.mesh.lookAt(tmpV); }
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.t += dt;
      const k = Math.min(1, f.t / f.dur);
      if (f.kind === 'text') {
        f.s.position.y = f.y0 + k * 1.2;
        f.s.material.opacity = k < 0.7 ? 1 : (1 - k) / 0.3;
      } else if (f.kind === 'star') {
        f.s.scale.setScalar(f.size * (0.5 + k * 1.5));
        f.s.material.opacity = 1 - k * k;
      } else if (f.kind === 'smoke') {
        f.s.position.x += f.vx * dt; f.s.position.y += f.vy * dt; f.s.position.z += f.vz * dt;
        f.s.scale.setScalar(f.size * (0.5 + k * 1.3));
        f.s.material.opacity = 0.8 * (1 - k);
      } else if (f.kind === 'debris') {
        f.vy -= 20 * dt;
        f.m.position.x += f.vx * dt; f.m.position.y += f.vy * dt; f.m.position.z += f.vz * dt;
        f.m.rotation.x += f.rs * dt; f.m.rotation.z += f.rs * 0.7 * dt;
        if (f.m.position.y < 0.16 && f.vy < 0) { f.m.position.y = 0.16; f.vy *= -0.35; f.vx *= 0.6; f.vz *= 0.6; f.rs *= 0.5; }
        if (k > 0.8) f.m.scale.multiplyScalar(Math.max(0, 1 - (k - 0.8) / 0.2));
      } else {                                    // 塔倒：压扁留着当废墟（模型不摘除，只结束这段动画）
        f.tw.v.group.scale.y = 1 - 0.74 * k;
        f.tw.v.group.rotation.z = 0.1 * k;
      }
      if (k >= 1) {
        if (f.s || f.m) { scene.remove(f.s || f.m); (f.s || f.m).material.dispose(); }
        fx.splice(i, 1);
      }
    }
    for (let i = 0; i < 2; i++) {                 // 出兵区呼吸闪烁
      zoneMats[i].opacity = zoneMode ? (zoneMode === 1 ? 0.72 : zoneMode === i + 2 ? 1 : 0.28) + Math.sin(T * 5) * 0.12 : 0;
      zones[i].visible = !!zoneMode;
    }
  }
  function applyTheme() {
    t = theme();
    scene.background.set(THEME[t].bg);
    M.outer.color.set(THEME[t].outer);
    M.shadow.opacity = THEME[t].shadow;
    renderer.render(scene, camera);
  }
  const themeObs = new MutationObserver(applyTheme);
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* 自适应 + 被摘掉时自停 */
  let wrap = null, disposed = false;
  const ro = new ResizeObserver(() => resize());
  function resize() {
    if (!wrap) return;
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    fitCamera();
    renderer.render(scene, camera);
  }
  const rootMo = new MutationObserver(() => {
    if (canvas.isConnected) return;
    setTimeout(() => { if (!canvas.isConnected) dispose(); }, 0);
  });
  const questRoot = $('#quest-root');
  if (questRoot) rootMo.observe(questRoot, { childList: true });

  function dispose() {
    if (disposed) return;
    disposed = true;
    ro.disconnect();
    themeObs.disconnect();
    rootMo.disconnect();
    renderer.dispose();
    renderer.forceContextLoss();                  // 主动交还显卡资源（每一局会新开一个 3D 画面）
    canvas.remove();
    if (onDispose) onDispose();
  }
  function mount(w) {
    ro.disconnect();                              // 每局换一个新容器，只盯当前这个
    wrap = w;
    w.insertBefore(canvas, w.firstChild);
    ro.observe(w);
    resize();
  }
  return {
    canvas, scene, camera,
    mount, dispose, resize,
    pickField, setTapHandler: fn => { onTap = fn; },
    setZone: m => { zoneMode = m; },
    addUnit, dropUnit, addTower, wakeKing, towerDown, addShot, dropShot,
    spark, floatText,
    sync, render: () => renderer.render(scene, camera),
    /* 性能排查用：最近一帧画了多少次、多少个三角形 */
    stats: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles }),
    /* 自动化测试 / 排错用：战场某点的屏幕坐标（视口 CSS 像素） */
    project(x, y, z) {
      const rect = canvas.getBoundingClientRect();
      const p = tmpV.set(x, y, z).project(camera);
      return { x: (p.x + 1) / 2 * rect.width + rect.left, y: (1 - p.y) / 2 * rect.height + rect.top };
    },
  };
}

/* ============================================================
 * 规则与界面
 * ============================================================ */
let uid = 0;
const BattleUI = {
  E: null,                 // 3D 画面（一局一个）
  G: null,                 // 本局数据
  session: 0,              // 每次重开 +1，用来作废过期的延时回调
  selected: null,          // 点选（没拖）的手牌
  els: {},                 // 本局的界面元素

  /* ---------- 入口：主页 ---------- */
  /* skipHowTo：换设置等重渲染时跳过玩法弹窗（进入模块时已经弹过一次） */
  start(skipHowTo) {
    /* 上一局没打完、只是切去了别的页面（底部导航）：回冒险屏接着打（回来自动继续） */
    if (this.G && !this.G.over && this.E && this.E.canvas.isConnected) {
      setQuestSub('var(--orange, #ff9f43)');
      showScreen('quest');
      return;
    }
    this.teardown();
    setQuestSub('var(--orange, #ff9f43)');
    showScreen('quest');
    const b = Store.state.battle || {};
    const aiKey = AI_PRESETS[Store.state.settings.battleAi] ? Store.state.settings.battleAi : 'normal';
    const dirKey = Store.state.settings.battleDir === 'zh2en' ? 'zh2en' : 'en2zh';
    const bankKey = TD_BOOKS.some(x => x.id === Store.state.settings.battleBank) ? Store.state.settings.battleBank : 'all';
    const root = $('#quest-root');
    root.innerHTML = '';
    root.appendChild(h('div', { class: 'card td-home' },
      h('div', { class: 'math-head' },
        h('span', { class: 'math-emoji' }, '⚔️'),
        h('div', { class: 'math-info' },
          h('div', { style: 'font-weight:800' }, '城堡攻防战'),
          h('div', { class: 'tiny' }, '答对单词才能出兵 · 推掉对方王塔')),
        h('button', { class: 'btn small', onclick: () => this.howTo() }, '❓玩法')),
      h('div', { class: 'tiny td-eco-tip' }, `已打 ${b.plays || 0} 局 · 赢 ${b.wins || 0} 局 · 一局 3 分钟 · ${dailyText('battle')}`),
      h('div', { class: 'tiny', style: 'font-weight:700;margin-top:10px;margin-bottom:6px' }, '🎯 题目方向'),
      h('div', { class: 'td-gear-row' }, [['en2zh', '📖 英→中'], ['zh2en', '🔥 中→英']].map(([k, label]) =>
        h('button', {
          class: 'btn small td-gear-btn' + (dirKey === k ? ' btn-on' : ''),
          onclick: () => { Sound.tap(); Store.setSetting('battleDir', k); this.start(true); }
        }, (dirKey === k ? '✅ ' : '') + label))),
      h('div', { class: 'tiny', style: 'margin-top:6px' }, dirKey === 'zh2en'
        ? '看中文选英文，考回忆；没有发音提示'
        : '看英文选中文，认词为主；出题时会自动读英文'),
      h('div', { class: 'tiny', style: 'font-weight:700;margin-top:10px;margin-bottom:6px' }, '📚 题库范围'),
      h('div', { class: 'td-gear-row' }, [['all', '全部']].concat(TD_BOOKS.map(x => [x.id, x.name.replace('年级', '').replace('册', '')])).map(([k, label]) =>
        h('button', {
          class: 'btn small td-gear-btn' + (bankKey === k ? ' btn-on' : ''),
          onclick: () => { Sound.tap(); Store.setSetting('battleBank', k); this.start(true); }
        }, (bankKey === k ? '✅ ' : '') + label))),
      h('div', { class: 'tiny', style: 'font-weight:700;margin-top:10px;margin-bottom:6px' }, '🤖 电脑出兵速度'),
      h('div', { class: 'td-gear-row' }, Object.entries(AI_PRESETS).map(([k, v]) => {
        const on = aiKey === k;
        return h('button', {
          class: 'btn small td-gear-btn' + (on ? ' btn-on' : ''),
          onclick: () => { Sound.tap(); Store.setSetting('battleAi', k); this.start(true); }
        }, (on ? '✅ ' : '') + v.name);
      })),
      h('div', { class: 'tiny', style: 'margin-top:6px' }, AI_PRESETS[aiKey].desc),
      h('button', { class: 'btn btn-main big', style: 'margin-top:12px' + (Store.gameLeft('battle') <= 0 ? ';opacity:.5' : ''), onclick: () => { Sound.tap(); this.play(); } }, '⚔️ 开战！'),
      h('button', { class: 'btn', style: 'margin-top:8px', onclick: () => { Sound.tap(); showScreen('home'); } }, '🏠 回首页')));
    if (!skipHowTo && !(b.plays || 0)) this.howTo();
  },

  howTo() {
    Sound.tap();
    showModal({
      title: '⚔️ 怎么玩',
      build: c => c.appendChild(h('div', { style: 'text-align:left;line-height:1.9;font-size:15px' },
        h('div', {}, '1️⃣ 把手牌拖到战场左半边（自己这边）：放上半场走上路，下半场走下路'),
        h('div', {}, '2️⃣ 答对单词题，兵才会冲出去；⚡不够就等它涨一涨'),
        h('div', {}, '3️⃣ 答错也不会卡住，但兵会变成"小哭包"😢：攻击减半、走得慢'),
        h('div', {}, '4️⃣ 连对 3 题拿到 ✨智慧祝福：下一次答对出的兵攻击翻倍'),
        h('div', {}, '5️⃣ 推掉对方王塔立刻赢；3 分钟到了，谁推的塔多谁赢，一样多就比谁的塔血更多'))),
      actions: [{ label: '出发！', cls: 'btn-main big', onClick: close => { Sound.tap(); close(); } }],
    });
  },

  /* ---------- 开一局 ---------- */
  play() {
    if (Store.gameLeft('battle') <= 0) return dailyFull('battle', () => this.start(true)); /* 每日次数到数：不开局 */
    this.teardown();
    this.session++;
    const sess = this.session;
    const E = this.newEngine();
    if (!E) return;
    Store.gameStart('battle'); /* 3D 画面开得起来才计一次 */
    this.E = E;
    const T = TOWERS;
    const mk = (side, kind, lane, x, z) => ({ side, kind, lane, x, z, hp: T[kind].hp, maxHp: T[kind].hp, radius: T[kind].radius, cool: 0, flash: 0, active: kind !== 'king' });
    const G = this.G = {
      sess, phase: 'count', over: false, paused: false, autoPaused: false,
      t: 0, clock: 0, elixir: START_ELIXIR, foeElixir: START_ELIXIR,
      aiRate: (AI_PRESETS[Store.state.settings.battleAi || 'normal'] || AI_PRESETS.normal).rate,
      zh2en: Store.state.settings.battleDir === 'zh2en',   /* 中→英：怪/题目给中文，选项是英文 */
      units: [], shots: [], needClean: false,
      towers: [
        mk('me', 'lane', 0, -4.6, LANE_Z[0]), mk('me', 'lane', 1, -4.6, LANE_Z[1]), mk('me', 'king', -1, -7.6, 0),
        mk('foe', 'lane', 0, 4.6, LANE_Z[0]), mk('foe', 'lane', 1, 4.6, LANE_Z[1]), mk('foe', 'king', -1, 7.6, 0),
      ],
      crowns: { me: 0, foe: 0 },
      deck: this.buildDeck(), qHead: 0, requeue: [],
      ok: 0, miss: 0, deployed: 0, streak: 0, blessed: false,
      pending: null,                 // 等着答题的出兵：{ card, lane, q }
      coolUntil: 0,                  // 答完一题到能再出牌之间的停顿（给正确答案留个亮相时间）
      wrongList: [],                 // 本局答错的词（结算展示）
      ai: { timer: 4, goal: 6, rotate: 0 },
      result: '', byHp: false, coins: 0,
    };
    this.renderScreen();
    G.towers.forEach(tw => E.addTower(tw));
    E.setTapHandler(f => this.onFieldTap(f));
    this.bindScreen();
    document.addEventListener('visibilitychange', this._onVis = () => { if (document.hidden) this.pause(); });
    E.sync(G, 0);
    E.render();
    this.countdown();
  },

  /* 新开一个 3D 画面；这台设备开不了就弹提示，返回 null */
  newEngine() {
    let E;
    try {
      E = createArena(() => { if (this.E === E) this.E = null; });
    } catch (err) {
      console.error('[城堡攻防战] 3D 引擎创建失败', err);
      showModal({
        title: '⚔️ 3D 画面打不开',
        build: c => c.appendChild(h('div', { style: 'line-height:1.8' }, '这台设备的浏览器暂时开不了 3D 画面。换 Chrome 浏览器，或更新系统后再试。')),
        actions: [{ label: '知道了', cls: 'btn-main big', onClick: close => close() }],
      });
      return null;
    }
    return E;
  },

  countdown() {
    const G = this.G, el = this.els;
    let n = 3;
    const step = () => {
      if (!this.alive(G) || G.over) return;
      el.count.classList.remove('pop');
      void el.count.offsetWidth;                 // 先量一次版，数字每次都重新弹出
      el.count.classList.add('pop');
      if (n > 0) {
        el.count.textContent = n;
        Sound.tap();
        n--;
        setTimeout(step, 700);
      } else {
        el.count.textContent = '开战！';
        G.phase = 'play';
        this.startLoop();
        setTimeout(() => { if (el.count.isConnected) el.count.remove(); }, 700);
      }
    };
    step();
  },

  /* ---------- 界面 ---------- */
  renderScreen() {
    const G = this.G, E = this.E, root = $('#quest-root');
    root.innerHTML = '';
    this.selected = null;
    this._left = this._ei = this._cr = this._st = this._can = null;
    const el = this.els = {};
    el.time = h('div', { class: 'bt-time' }, '3:00');
    el.crowns = h('div', { class: 'bt-crowns' }, '👑 我 0 : 0 敌');
    el.elixir = h('div', { class: 'bt-bar' }, h('i', { style: 'width:50%' }));
    el.elixirNum = h('div', { class: 'bt-elixir-num' }, String(START_ELIXIR));
    el.streak = h('div', { class: 'tiny bt-streak' }, '');
    el.cards = {};
    el.q = h('div', { class: 'bt-q' });
    el.fb = h('div', { class: 'cb-feedback tiny' });
    el.count = h('div', { class: 'bt-count' }, '3');
    root.appendChild(h('div', { class: 'bt-level' },
      h('div', { class: 'td-hud' },
        h('div', { class: 'bt-hud-left' }, el.time, el.crowns),
        h('div', { style: 'display:flex;align-items:center;gap:6px' },
          h('button', { class: 'btn small', onclick: () => this.pause() }, '⏸️'),
          h('button', { class: 'btn small', onclick: () => this.confirmQuit() }, '✖️'))),
      h('div', { class: 'bt-body' },
        h('div', { class: 'bt-arena' },
          h('div', { class: 'bt-tag foe' }, '敌方'),
          h('div', { class: 'bt-tag me' }, '我方'),
          el.count),
        h('div', { class: 'bt-side' },
          h('div', { class: 'bt-elixir' }, el.elixir, el.elixirNum, el.streak),
          h('div', { class: 'bt-hand' }, HAND.map(id => (el.cards[id] = this.cardEl(id)))),
          el.q, el.fb))));
    E.mount(root.querySelector('.bt-arena'));
    this.showIdle();
    this.syncHud(true);
  },

  /* 手牌：按住拖 = 拖到战场上出兵；没拖只是点一下 = 选中，再点战场出兵 */
  cardEl(id) {
    const u = UNITS[id];
    const btn = h('button', {
      class: 'bt-card', 'data-card': id, title: u.desc,
      /* 键盘 / 程序触发的 click（detail=0）按"点一下选中"处理；鼠标和手指的点击在 pointerup 里已经处理过，别重复 */
      onclick: e => { if (e.detail === 0) this.togglePick(id); },
    },
      h('div', { class: 'bt-card-top' }, h('span', { class: 'bt-emoji' }, u.emoji), h('span', { class: 'bt-cost' }, u.cost + '⚡')),
      h('div', { class: 'bt-name' }, u.name),
      h('div', { class: 'tiny' }, u.desc));
    let start = null, dragging = false, ghost = null;
    btn.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!this.canAsk()) return;
      start = { x: e.clientX, y: e.clientY };
      dragging = false;
      try { btn.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
    });
    btn.addEventListener('pointermove', (e) => {
      if (!start) return;
      if (!dragging) {
        if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < 10) return;
        dragging = true;
        this.setSelected(null);
        ghost = h('div', { class: 'bt-drag' }, u.emoji);
        document.body.appendChild(ghost);
        this.E.setZone(1);
      }
      ghost.style.left = e.clientX + 'px';
      ghost.style.top = e.clientY + 'px';
      const lane = this.laneAt(this.E.pickField(e.clientX, e.clientY));
      this.E.setZone(lane < 0 ? 1 : lane + 2);            // 拖到哪半场，哪块出兵区高亮
    });
    const finish = (e, cancelled) => {
      if (!start) return;
      const wasDrag = dragging;
      const lane = wasDrag ? this.laneAt(this.E.pickField(e.clientX, e.clientY)) : -1;
      start = null;
      dragging = false;
      if (ghost) { ghost.remove(); ghost = null; }
      if (wasDrag) {
        this.setSelected(null);
        if (cancelled) return;
        if (lane < 0) toast('要放到战场左半边（自己这边）哦');
        else this.askCard(id, lane);
      } else if (!cancelled) this.togglePick(id);
    };
    btn.addEventListener('pointerup', e => finish(e, false));
    btn.addEventListener('pointercancel', e => finish(e, true));
    return btn;
  },

  togglePick(id) { this.setSelected(this.selected === id ? null : id); },
  setSelected(id) {
    this.selected = id;
    HAND.forEach(k => { const b = this.els.cards[k]; if (b) b.classList.toggle('on', k === id); });
    if (this.E) this.E.setZone(id ? 1 : 0);
  },
  /* 地面坐标落在哪条路：只认我方半场（x < 河道），上半场 = 上路 */
  laneAt(f) {
    if (!f || f.x > -RIVER - 0.3 || f.x < -9.6 || Math.abs(f.z) > 6.6) return -1;
    return f.z < 0 ? 0 : 1;
  },
  onFieldTap(f) {
    if (!this.selected || !this.canAsk()) return;
    const lane = this.laneAt(f);
    if (lane < 0) { toast('要点战场左半边（自己这边）'); return; }
    this.askCard(this.selected, lane);
  },
  /* 现在能不能发起出兵：开局倒计时结束、没暂停、没有别的题在等、不在答题后的停顿里 */
  canAsk() {
    const G = this.G;
    return !!(G && G.phase === 'play' && !G.over && !G.paused && !G.pending && performance.now() >= G.coolUntil);
  },

  /* ---------- 出题 ---------- */
  /* 词表 = 所选范围（全部 / 某一册）打乱；错词池里同范围最新的两个排到最前面先练 */
  buildDeck() {
    const all = [];
    const bank = Store.state.settings.battleBank || 'all';
    const books = (typeof TD_BOOKS !== 'undefined')
      ? (bank === 'all' ? TD_BOOKS : TD_BOOKS.filter(b => b.id === bank))
      : [];
    (books.length ? books : (typeof TD_BOOKS !== 'undefined' ? TD_BOOKS : [])).forEach(b =>
      b.units.forEach(u => u.words.forEach(w => all.push({ w: w.w, zh: w.zh, bookId: b.id, unitId: u.id }))));
    const deck = shuffle(all);
    (Store.state.td.wrong || []).filter(x => x && x.w && (bank === 'all' || x.bookId === bank)).slice(-2).reverse().forEach(x => {
      deck.unshift({ w: x.w, zh: x.zh, bookId: x.bookId, unitId: x.unitId || '', fromPool: true });
    });
    return deck;
  },
  /* 下一题：本局答错过、约好"隔几题再来"的词优先，否则顺着牌堆往下发 */
  nextQuestion() {
    const G = this.G;
    const r = G.requeue[0];
    if (r && r.at <= G.qHead) return G.requeue.shift().q;
    const q = G.deck[G.qHead % G.deck.length];
    G.qHead++;
    return q;
  },
  /* 干扰项：借用单词保卫战的规则（同单元优先 → 同册 → 全库，释义不重复）；它没加载时随机凑 */
  distractors(q, n) {
    if (typeof DefenseUI !== 'undefined' && DefenseUI.distractors) return DefenseUI.distractors(q, n);
    const seen = new Set([q.zh]), out = [];
    for (let i = 0; i < 200 && out.length < n; i++) {
      const w = this.G.deck[Math.floor(Math.random() * this.G.deck.length)];
      if (!w || seen.has(w.zh) || w.w === q.w) continue;
      seen.add(w.zh);
      out.push(w);
    }
    return out;
  },

  askCard(id, lane) {
    const G = this.G;
    if (!this.canAsk()) return;
    if (G.elixir + 1e-6 < UNITS[id].cost) { toast('⚡还不够，等它涨一涨'); return; }
    Sound.tap();
    G.pending = { card: id, lane, q: this.nextQuestion() };
    this.setSelected(null);
    this.setFeedback('', '');
    this.renderQuestion();
    Sound.stopSpeak();                            // 先掐掉上一段朗读再报单词，杜绝串音
    if (!G.zh2en) Sound.speakWord(G.pending.q.w); /* 中→英不能读英文，否则等于报答案 */
  },
  cancelAsk() {
    const G = this.G;
    if (!G || !G.pending) return;
    Sound.tap();
    G.pending = null;
    Sound.stopSpeak();
    this.showIdle();
  },
  renderQuestion() {
    const G = this.G, P = G && G.pending, box = this.els.q;
    if (!box) return;
    if (!P) return this.showIdle();
    const q = P.q, u = UNITS[P.card], zh2en = G.zh2en;
    const opts = shuffle([{ w: q.w, zh: q.zh, ok: true }].concat(this.distractors(q, 3).map(w => ({ w: w.w, zh: w.zh, ok: false }))));
    box.className = 'bt-q ask';
    box.innerHTML = '';
    /* 逐个追加：appendChild 只认第一个参数，写成 appendChild(a, b, c) 会静默丢掉后三个 */
    box.append(
      h('div', { class: 'tiny bt-q-head' }, `答对才能出兵：${u.emoji}${u.name} → ${LANE_NAME[P.lane]}`),
      h('div', { class: 'bt-q-word' },
        zh2en ? q.zh : q.w,
        zh2en ? null : h('button', { class: 'btn small', onclick: () => { Sound.stopSpeak(); Sound.speakWord(q.w); } }, '🔊')),
      h('div', { class: 'td-cards' }, opts.map(o => h('button', {
        class: 'td-card bt-opt', 'data-ok': o.ok ? '1' : '0',
        onclick: e => this.answer(o.ok, e.currentTarget),
      }, h('div', { class: 'td-card-zh' }, zh2en ? o.w : o.zh)))),
      h('button', { class: 'btn small bt-q-cancel', onclick: () => this.cancelAsk() }, '✖️ 先不出这个兵'));
    /* 窄屏（手机竖屏）题目区会落到首屏之外：出题时滚进来；本来就全看得见时什么都不做 */
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  },
  showIdle() {
    const box = this.els.q;
    if (!box) return;
    box.className = 'bt-q';
    box.innerHTML = '';
    box.appendChild(h('div', { class: 'bt-q-idle' },
      h('div', {}, '👇 把手牌拖到战场左半边（自己这边）'),
      h('div', { class: 'tiny' }, '放上半场走上路，下半场走下路 · 也可以先点手牌，再点战场')));
  },

  /* ---------- 答题：对 = 正常出兵；错 = 出小哭包 ---------- */
  answer(ok, btn) {
    const G = this.G, P = G && G.pending, box = this.els.q;
    if (!P || !box || !btn.isConnected || G.over || G.phase !== 'play') return;
    G.pending = null;
    box.querySelectorAll('button').forEach(b => { b.disabled = true; });
    const q = P.q, sess = G.sess;
    if (ok) {
      Sound.correct();
      btn.classList.add('right');
      const bless = G.blessed;                    // 这一发用掉祝福
      G.blessed = false;
      G.streak++;
      if (G.streak % STREAK_N === 0) G.blessed = true;    // 连对 3 题（再连对 3 题还能再拿）
      this.spawn(P.card, P.lane, 'me', { bless });
      Store.clearTdWrong(q.w);                    // 答对了就从错词池清掉（不在池里时什么都不做）
      G.ok++;
      if (bless) this.setFeedback('ok', '✨ 智慧祝福！这个兵攻击翻倍，冲啊！');
      else if (G.blessed) this.setFeedback('ok', '✨ 智慧祝福到手：下一题答对，兵攻击翻倍！');
      Sound.stopSpeak();
      Sound.speak(PRAISE_OK, 1.0);
      G.coolUntil = performance.now() + 450;
      setTimeout(() => { if (this.alive(G) && !G.pending && G.sess === sess) this.showIdle(); }, 450);
    } else {
      Sound.wrong();
      btn.classList.add('wrong');
      const right = box.querySelector('.bt-opt[data-ok="1"]');
      if (right) right.classList.add('right');    // 正确答案亮出来
      G.streak = 0;                               // 连对清零；祝福留着，等下一次答对
      G.miss++;
      Store.addTdWrong({ w: q.w, zh: q.zh, bookId: q.bookId, unitId: q.unitId || '' });
      G.requeue.push({ q, at: G.qHead + REQUEUE_AFTER });
      G.requeue.sort((a, b) => a.at - b.at);
      if (!G.wrongList.some(x => x.w === q.w)) G.wrongList.push(q);
      this.spawn(P.card, P.lane, 'me', { cry: true });
      this.setFeedback('bad', `😢 ${q.w} = ${q.zh}。小哭包攻击减半、走得慢`);
      Sound.stopSpeak();
      Sound.speak(PRAISE_NO, 1.0);
      G.coolUntil = performance.now() + 1400;     // 给正确答案留 1.4 秒亮相时间
      setTimeout(() => { if (this.alive(G) && !G.pending && G.sess === sess) this.showIdle(); }, 1400);
    }
  },

  /* 出兵。side='me' 扣⚡；flags.cry 小哭包 / flags.bless 带着智慧祝福 */
  spawn(id, lane, side, flags) {
    const G = this.G, E = this.E, u = UNITS[id], n = u.count;
    const f = flags || {};
    for (let i = 0; i < n; i++) {
      const unit = {
        id: ++uid, side, kind: id, lane,
        x: (side === 'me' ? -1 : 1) * (SPAWN_X + Math.floor(i / 2) * 0.8),
        z: LANE_Z[lane] + (i - (n - 1) / 2) * 0.7,
        hp: u.hp, maxHp: u.hp, radius: u.radius,
        cry: !!f.cry, bless: !!f.bless,
        cool: 0.35, target: null, dying: 0, gone: false, flash: 0, lunge: 0, moving: true,
        face: side === 'me' ? 0 : Math.PI, phase: Math.random() * 6.28, critAt: -9,
      };
      E.addUnit(unit);
      G.units.push(unit);
    }
    /* 出兵费用两边都扣：电脑不扣的话会一直出兵，孩子根本挡不住 */
    if (side === 'me') G.elixir = Math.max(0, G.elixir - u.cost);
    else G.foeElixir = Math.max(0, G.foeElixir - u.cost);
    if (side !== 'me') return;
    G.deployed += n;
    /* 头顶小字：答对 = 我方多了几个兵；哭包 = 呜… */
    E.floatText(-SPAWN_X, 2.7, LANE_Z[lane], f.cry ? '呜…' : '+' + n, f.cry ? '#9fd0ff' : f.bless ? '#ffd166' : '#58e08a');
  },

  /* ---------- 主循环 ---------- */
  startLoop() {
    if (this._raf) return;
    let last = performance.now();
    const step = now => {
      this._raf = 0;
      const G = this.G, E = this.E;
      if (!G || !E || !E.canvas.isConnected) return;    // 画布被摘掉时自停（画面层会自己释放）
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      /* 先排好下一帧再算、再画：某一帧出了错只记日志，不会把整局的循环带死 */
      if (!G.over && !G.paused) this._raf = requestAnimationFrame(step);
      try {
        if (G.phase === 'play' && !G.paused && !G.over) this.update(dt);
        E.sync(G, G.paused ? 0 : dt);
        E.render();
      } catch (err) {
        console.error('[城堡攻防战] 这一帧出错', err);
      }
    };
    this._raf = requestAnimationFrame(step);
  },
  halt() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = 0;
    if (this.G) this.G.paused = true;
    Sound.stopSpeak();
  },
  resume() {
    const G = this.G;
    if (!G || G.over || !G.paused) return;
    G.paused = false;
    G.autoPaused = false;
    if (G.pending) Sound.speakWord(G.pending.q.w);     // 暂停时被掐掉的单词补读一遍
    if (G.phase === 'play') this.startLoop();          // 还在倒计时就先不开帧循环，倒计时结束自然会开
  },
  /* 切去别的页面（底部导航）自动暂停、回来自动继续：看不见的时候不偷偷打、不白耗电 */
  bindScreen() {
    const q = document.getElementById('screen-quest');
    if (!q) return;
    this._screenObs = new MutationObserver(() => this.onScreen());
    this._screenObs.observe(q, { attributes: true, attributeFilter: ['class'] });
    this.onScreen();
  },
  onScreen() {
    const G = this.G, q = document.getElementById('screen-quest');
    if (!G || G.over || !q) return;
    const active = q.classList.contains('active');
    if (!active) this.clearDragGhosts();           /* 切走时别把拖拽幽灵留在别的页面 */
    if (!active && !G.paused) { G.autoPaused = true; this.halt(); }
    else if (active && G.paused && G.autoPaused) this.resume();
  },

  update(dt) {
    const G = this.G;
    G.clock += dt;
    G.t += dt;
    const mult = G.t > MATCH_SEC - 60 ? 2 : 1;          // 最后 1 分钟⚡加倍
    G.elixir = Math.min(ELIXIR_MAX, G.elixir + dt / ELIXIR_SEC * mult);
    this.updateAI(dt, mult);
    for (const u of G.units) this.updateUnit(u, dt);
    this.separate();
    this.updateShots(dt);
    this.updateTowers(dt);
    if (G.needClean) {
      G.needClean = false;
      G.units = G.units.filter(u => { if (u.gone) { this.E.dropUnit(u); return false; } return true; });
      G.shots = G.shots.filter(s => { if (s.gone) { this.E.dropShot(s); return false; } return true; });
    }
    this.syncHud();
    if (G.result || G.t >= MATCH_SEC) this.finish();   // 王塔被推立刻结算；否则等时间走完
  },

  /* 士兵：先打视距内最近的敌人，没有就沿路往对面的塔走；只在自己这条路上走，过河走桥 */
  updateUnit(u, dt) {
    const G = this.G;
    if (u.hp <= 0) {
      if (!u.dying) u.dying = DIE_SEC;
      u.dying -= dt;
      if (u.dying <= 0) { u.gone = true; G.needClean = true; }
      return;
    }
    u.flash = Math.max(0, u.flash - dt);
    u.lunge = Math.max(0, u.lunge - dt * 5);
    const def = UNITS[u.kind];
    let tg = u.target;
    if (!tg || tg.hp <= 0) tg = u.target = this.findTarget(u);
    if (!tg) { u.moving = false; return; }              // 对面已经没东西可打了（马上结算）
    const dx = tg.x - u.x, dz = tg.z - u.z;
    const len = Math.hypot(dx, dz) || 1e-3;
    u.face = Math.atan2(dx, dz) - Math.PI / 2;          // 模型面朝 +x
    if (len - tg.radius <= def.range) {
      u.moving = false;
      u.cool -= dt;
      if (u.cool <= 0) { u.cool = def.hitSec; this.attack(u, tg); }
      return;
    }
    u.moving = true;
    const step = Math.min(def.speed * (u.cry ? CRY_SPEED : 1) * dt, len - tg.radius - def.range);
    u.x += dx / len * step;
    u.z += dz / len * step;
    u.cool = Math.max(0.25, u.cool - dt * 0.5);         // 走路时攻击冷却只走一半，别刚到位就瞬间出手
    this.keepOnBridge(u);
  },
  keepOnBridge(u) {
    if (Math.abs(u.x) < RIVER + 0.25) u.z = Math.max(LANE_Z[u.lane] - BRIDGE + 0.3, Math.min(LANE_Z[u.lane] + BRIDGE - 0.3, u.z));
    u.z = Math.max(-5.5, Math.min(5.5, u.z));
  },
  /* 目标：视距内最近的敌方士兵 → 没有就打本路的敌方塔 → 本路的塔没了就打王塔 */
  findTarget(u) {
    const G = this.G, foe = u.side === 'me' ? 'foe' : 'me';
    let best = null, bd = SIGHT;
    for (const v of G.units) {
      if (v.side !== foe || v.hp <= 0) continue;
      const d = Math.hypot(v.x - u.x, v.z - u.z);
      if (d < bd) { bd = d; best = v; }
    }
    if (best) return best;
    const king = G.towers.find(t => t.side === foe && t.kind === 'king');
    return G.towers.find(t => t.side === foe && t.lane === u.lane && t.hp > 0) || king;
  },
  /* 士兵之间别叠在一起：重叠的各退一半 */
  separate() {
    const us = this.G.units;
    for (let i = 0; i < us.length; i++) {
      const a = us[i];
      if (a.hp <= 0) continue;
      for (let j = i + 1; j < us.length; j++) {
        const b = us[j];
        if (b.hp <= 0) continue;
        let dx = b.x - a.x, dz = b.z - a.z;
        const min = a.radius + b.radius;
        const d2 = dx * dx + dz * dz;
        if (d2 >= min * min) continue;
        let d = Math.sqrt(d2);
        if (d < 1e-4) { dx = 1; dz = 0; d = 1; }
        const push = (min - d) / 2;
        a.x -= dx / d * push; a.z -= dz / d * push;
        b.x += dx / d * push; b.z += dz / d * push;
      }
    }
    for (const u of us) if (u.hp > 0) this.keepOnBridge(u);
  },
  attack(u, tg) {
    const def = UNITS[u.kind];
    u.lunge = 1;
    const dmg = def.dmg * (u.cry ? CRY_ATK : 1) * (u.bless ? 2 : 1);
    if (def.range > 2) {                               // 远程：放箭，飞到才掉血
      const s = { kind: 'arrow', side: u.side, x: u.x + 0.2, y: 0.75, z: u.z, tg, dmg, bless: u.bless, sp: 10, tx: tg.x, ty: 0.6, tz: tg.z };
      this.E.addShot(s);
      this.G.shots.push(s);
    } else this.hit(tg, dmg, u);
  },
  hit(tg, dmg, by) {
    tg.hp -= dmg;
    tg.flash = 0.12;
    const isTower = !!TOWERS[tg.kind];
    const h = isTower ? (tg.kind === 'king' ? 2.4 : 1.5) : 1.05;    // 中弹的高度：塔身 / 士兵胸口
    const crit = !!(by && by.bless);
    this.E.spark(tg.x, h, tg.z, crit ? 0xffd166 : 0xffffff, crit ? 0.9 : 0.45);
    /* 头顶小字"暴击!"：每个目标半秒内只冒一次，免得刷屏 */
    if (crit && this.G.clock - (tg.critAt || -9) > 0.5) { tg.critAt = this.G.clock; this.E.floatText(tg.x, h + (isTower ? 1.6 : 1.3), tg.z, '暴击!', '#ffd166'); }
    if (isTower) {
      if (tg.kind === 'king' && !tg.active) { tg.active = true; this.E.wakeKing(tg); }    // 王塔挨打就醒
      if (tg.hp <= 0) this.towerDown(tg);
    } else if (tg.hp <= 0) tg.dying = tg.dying || DIE_SEC;
  },
  towerDown(tw) {
    const G = this.G;
    if (tw.hp > 0 || tw.down) return;
    tw.down = true;
    const winner = tw.side === 'me' ? 'foe' : 'me';
    this.E.towerDown(tw);
    Sound.stamp();
    if (tw.kind === 'king') {
      G.crowns[winner] = 3;
      G.result = winner === 'me' ? 'win' : 'lose';
      return;
    }
    G.crowns[winner]++;
    const king = G.towers.find(k => k.side === tw.side && k.kind === 'king');
    if (king && !king.active) { king.active = true; this.E.wakeKing(king); }   // 这边的塔被推，王塔就醒
    this.setFeedback(winner === 'me' ? 'ok' : 'bad', winner === 'me' ? '💥 推掉对方一座塔！' : '💥 我方一座塔被推掉了！');
  },
  /* 箭 / 塔弹：追着目标现在的位置飞，目标先死了就落空 */
  updateShots(dt) {
    const G = this.G;
    for (const s of G.shots) {
      const tg = s.tg;
      if (!tg || tg.hp <= 0) { s.gone = true; G.needClean = true; continue; }
      const dx = tg.x - s.x, dy = 0.6 - s.y, dz = tg.z - s.z;
      const len = Math.hypot(dx, dy, dz);
      const step = s.sp * dt;
      if (step >= len) {
        s.x = tg.x; s.y = 0.6; s.z = tg.z;
        s.gone = true;
        G.needClean = true;
        this.hit(tg, s.dmg, s);
      } else {
        s.x += dx / len * step; s.y += dy / len * step; s.z += dz / len * step;
        s.tx = tg.x; s.ty = 0.6; s.tz = tg.z;
      }
    }
  },
  /* 塔自动打射程内最近的敌方士兵；王塔没醒不开火 */
  updateTowers(dt) {
    const G = this.G;
    for (const t of G.towers) {
      if (t.hp <= 0) continue;
      t.flash = Math.max(0, t.flash - dt);
      if (t.kind === 'king' && !t.active) continue;
      t.cool -= dt;
      if (t.cool > 0) continue;
      const def = TOWERS[t.kind];
      let best = null, bd = def.range;
      for (const u of G.units) {
        if (u.side === t.side || u.hp <= 0) continue;
        const d = Math.hypot(u.x - t.x, u.z - t.z) - u.radius;
        if (d < bd) { bd = d; best = u; }
      }
      if (!best) continue;
      t.cool = def.hitSec;
      const s = { kind: 'bolt', side: t.side, x: t.x, y: t.kind === 'king' ? 2.6 : 2.1, z: t.z, tg: best, dmg: def.dmg, sp: 9 };
      this.E.addShot(s);
      G.shots.push(s);
    }
  },
  /* 电脑：⚡比孩子涨得慢、不答题。我方有兵过了河就去堵那一路，否则两路轮流出兵 */
  updateAI(dt, mult) {
    const G = this.G, ai = G.ai;
    G.foeElixir = Math.min(ELIXIR_MAX, G.foeElixir + dt / ELIXIR_SEC * (G.aiRate || AI_CFG.rate) * mult);
    ai.timer -= dt;
    if (ai.timer > 0 || G.foeElixir < ai.goal) return;
    ai.timer = AI_CFG.wait + Math.random() * AI_CFG.waitSpan;
    const threat = [0, 0];
    for (const u of G.units) if (u.side === 'me' && u.hp > 0 && u.x > -RIVER) threat[u.lane] += UNITS[u.kind].cost;
    let lane;
    if (threat[0] || threat[1]) lane = threat[0] >= threat[1] ? 0 : 1;
    else { ai.rotate = 1 - ai.rotate; lane = ai.rotate; }
    const afford = HAND.filter(id => UNITS[id].cost <= G.foeElixir);
    if (!afford.length) return;
    this.spawn(rnd(afford), lane, 'foe', null);
    ai.goal = AI_CFG.goalMin + Math.random() * AI_CFG.goalSpan;    // 攒够了再出下一波
  },

  /* ---------- 界面同步 ---------- */
  syncHud(force) {
    const G = this.G, el = this.els;
    if (!G || !el.time) return;
    const left = Math.max(0, Math.ceil(MATCH_SEC - G.t));
    if (force || left !== this._left) {
      this._left = left;
      el.time.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      el.time.classList.toggle('urgent', left <= 30 && left > 0);
    }
    el.elixir.firstChild.style.width = (G.elixir / ELIXIR_MAX * 100).toFixed(1) + '%';
    const ei = Math.floor(G.elixir + 1e-6);
    if (force || ei !== this._ei) {
      this._ei = ei;
      el.elixirNum.textContent = ei;
      HAND.forEach(id => el.cards[id].classList.toggle('off', UNITS[id].cost > ei));
    }
    const can = this.canAsk();
    if (force || can !== this._can) {
      this._can = can;
      HAND.forEach(id => { el.cards[id].disabled = !can; });
    }
    const cr = G.crowns.me + ':' + G.crowns.foe;
    if (force || cr !== this._cr) {
      this._cr = cr;
      el.crowns.textContent = `👑 我 ${G.crowns.me} : ${G.crowns.foe} 敌`;
    }
    const st = G.streak + (G.blessed ? 'b' : '');
    if (force || st !== this._st) {
      this._st = st;
      const n = G.blessed ? STREAK_N : G.streak % STREAK_N;      // 三个圆点亮几个；祝福到手时全亮
      el.streak.innerHTML = (G.blessed ? '✨智慧祝福' : '连对') + [0, 1, 2].map(i => `<b class="${i < n ? 'on' : ''}"></b>`).join('');
      el.streak.classList.toggle('on', G.blessed);
    }
  },
  /* 底部提示条：kind 不传 = 普通说明；'ok' = 绿；'bad' = 红（抖一下） */
  setFeedback(kind, text) {
    const fb = this.els.fb;
    if (!fb) return;
    fb.className = 'cb-feedback tiny';
    void fb.offsetWidth;                          // 先量一次版，连着出错也会重新抖
    if (kind) fb.classList.add(kind);
    fb.textContent = text;
  },

  /* 拖拽幽灵挂在 body 上：局面结束时若正在拖牌，手牌按钮会被整块替换，
   * pointerup 不会再来，幽灵就会一直停在结算页（反馈：结算页卡着一张弓箭）。
   * 所有收尾路径统一清一遍。 */
  clearDragGhosts() { document.querySelectorAll('.bt-drag').forEach(el => el.remove()); },

  /* ---------- 收尾 ---------- */
  finish() {
    const G = this.G;
    if (!G || G.over) return;
    G.over = true;
    G.phase = 'over';
    G.pending = null;
    this.clearDragGhosts();
    if (!G.result) {                               // 时间到：先比推塔数，相同再比三座塔剩余血量之和
      const c = G.crowns;
      if (c.me !== c.foe) G.result = c.me > c.foe ? 'win' : 'lose';
      else {
        const hp = side => G.towers.filter(t => t.side === side).reduce((a, t) => a + Math.max(0, t.hp), 0);
        const a = hp('me'), b = hp('foe');
        G.hpLeft = { me: Math.round(a), foe: Math.round(b) };
        G.byHp = true;
        G.result = a === b ? 'draw' : a > b ? 'win' : 'lose';
      }
    }
    Sound.stopSpeak();
    G.coins = Store.finishBattle(G.result);
    Store.addMinutes(3);
    if (G.result === 'win') Sound.gold();
    else if (G.result === 'lose') Sound.stamp();
    this.showResult();
  },
  showResult() {
    const G = this.G;
    const win = G.result === 'win', draw = G.result === 'draw';
    const petLine = win && typeof PET_LINES !== 'undefined' && PET_LINES.praise ? `"${rnd(PET_LINES.praise)}" —— ${Store.state.pet.name}` : '';
    this.clearDragGhosts();
    this.els = {};
    const root = $('#quest-root');
    root.innerHTML = '';
    root.appendChild(h('div', { class: 'card finish-card td-settle bt-settle' },
      h('div', { class: 'finish-stamp' }, win ? 'Victory!' : draw ? 'Draw' : 'Try Again'),
      h('div', { style: 'font-size:44px;margin:6px 0' }, win ? '🏆' : draw ? '🤝' : '💪'),
      h('div', { style: 'font-weight:800;font-size:18px' }, win ? '胜利！推掉了对方的城堡' : draw ? '平局' : '这局输了，再来一局！'),
      h('div', { style: 'font-size:20px;margin:6px 0' }, `👑 我方推塔 ${G.crowns.me} : ${G.crowns.foe} 敌方推塔`),
      G.byHp ? h('div', { class: 'tiny' }, `推塔数相同，比塔的剩余血量：我方 ${G.hpLeft.me} : ${G.hpLeft.foe} 敌方`) : '',
      h('div', { class: 'tiny' }, `答对 ${G.ok} 题 · 答错 ${G.miss} 次 · 出兵 ${G.deployed} 个` + (G.coins ? ` · 入账 ${G.coins}🪙` : '')),
      G.wrongList.length ? h('div', { class: 'td-wrong', style: 'margin-top:10px;text-align:left' },
        h('div', { class: 'tiny', style: 'font-weight:700' }, '📕 本局答错的词（点一下听发音，之后还会再来）'),
        h('div', { class: 'td-wrong-list' }, G.wrongList.map(q => h('button', { class: 'chip td-wrong-chip', onclick: () => Sound.speakWord(q.w) }, `${q.w} ${q.zh}`)))) : '',
      petLine ? h('div', { class: 'finish-pet' }, petLine) : '',
      h('div', { class: 'modal-actions', style: 'margin-top:14px' },
        h('button', { class: 'btn btn-main big', onclick: () => { Sound.tap(); this.play(); } }, '🔁 再来一局'),
        h('button', { class: 'btn big', onclick: () => { Sound.tap(); this.start(true); } }, '⚔️ 回主页'))));
  },

  pause() {
    const G = this.G;
    if (!G || G.over || G.paused) return;           // 倒计时中切走也要停，不然回来发现已经开打了
    Sound.tap();
    this.halt();
    showModal({
      title: '⏸️ 暂停',
      dismissable: false,                          // 点空白处关掉的话会一直停着，所以只能按按钮
      build: c => c.appendChild(h('div', { style: 'line-height:2' }, '休息一下，士兵们等你回来～')),
      actions: [
        { label: '▶️ 继续', cls: 'btn-main big', onClick: close => { close(); this.resume(); } },
        { label: '🏳️ 认输离场', cls: 'big', onClick: close => { close(); this.giveUp(); } },
      ],
    });
  },
  giveUp() {
    Sound.stamp();
    this.teardown();
    this.start(true);
  },
  confirmQuit() {
    const G = this.G;
    if (!G) return this.start(true);
    if (G.over) return this.giveUp();
    Sound.tap();
    showModal({
      title: '退出这一局？',
      build: c => c.appendChild(h('div', { style: 'line-height:2' }, '这一局还没打完，现在退出的话不算成绩、也没有金币哦～')),
      actions: [
        { label: '继续打', cls: 'btn-main big', onClick: close => close() },
        { label: '退出', cls: 'big', onClick: close => { close(); this.giveUp(); } },
      ],
    });
  },

  /* 还在这一局里吗（延时回调用）：局面没换、没结束 */
  alive(G) { return this.G === G && !G.over; },
  teardown() {
    this.halt();
    this.clearDragGhosts();
    if (this._screenObs) { this._screenObs.disconnect(); this._screenObs = null; }
    if (this._onVis) { document.removeEventListener('visibilitychange', this._onVis); this._onVis = null; }
    this.session++;                               // 作废所有延时回调
    this.selected = null;
    this.els = {};
    this.G = null;
    if (this.E) { const E = this.E; this.E = null; E.dispose(); }
    Sound.stopSpeak();
  },
};

window.BattleUI = BattleUI;
export default BattleUI;
/* 自动化测试 / 排错用 */
export const _internals = { UNITS, TOWERS, HAND, LANE_Z, MATCH_SEC, ELIXIR_SEC, AI_CFG, AI_PRESETS, SIGHT };
