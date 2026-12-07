/* ============================================================
 * Cinderwatch 汉化补丁（在游戏加载后注入）
 *
 * 参考项目的 HUD 用的是自制像素字体，只认 ASCII，中文画不出来。
 * 做法：拦掉 PX.text / PX.measure，凡是含中文的字符串改用 canvas 系统字体绘制，
 *      纯数字/英文（金币、波次）仍走原像素字体 —— 保住原本的像素味。
 * 同时把 UI 文案、塔名、怪名、提示翻成中文。
 * ============================================================ */
(function () {
  'use strict';

  /* ---------- 文案表 ---------- */
  const T = {
    /* HUD */
    'Cinderwatch': '冰原信标',   /* 可被 window.__cwLandName 覆盖，每片大陆自己的名字 */
    'Lighting the beacon': '正在点亮信标',
    'AI commander': '电脑指挥',
    'Click a pad to take over': '点空地接管指挥',
    'Tap a pad to take over': '点空地接管指挥',
    'Click a pad to play': '点空地开始指挥',
    'Tap a pad to play': '点空地开始指挥',
    'You command': '你来指挥',
    'Tap for the AI': '点此交给电脑',
    'Click here for the AI': '点此交给电脑',
    'The commander plays': '电脑正在自动布防',
    'Wave ': '第 ',
    ' on the road': ' 只在路上',
    'Next wave in ': '下一波 ',
    'Next wave in 0': '下一波 0',
    'Call now · +': '提前召唤 · +',
    'Tap to call · +': '点此召唤 · +',
    'Tap to call · +00': '点此召唤 · +00',
    'Boss: ': '首领：',
    'Best run: wave ': '最好成绩：第 ',
    'Paused': '已暂停',
    'Pause (P)': '暂停 (P)',
    'Resume (P)': '继续 (P)',
    'Speed (Tab)': '速度 (Tab)',
    'Zoom in (+)': '放大 (+)',
    'Zoom out (-)': '缩小 (-)',
    'Full screen': '全屏',
    'Follow the fight': '跟随镜头',
    'Sound': '声音',
    'Klick for sound': '点此开声音',
    'Click for sound': '点此开声音',
    'Tap for sound': '点此开声音',
    'Sound is on (M)': '声音开 (M)',
    'Sound is off (M)': '声音关 (M)',

    /* 建造 / 升级 */
    'Choose a tower': '选择防御塔',
    '1-4 pick a tower': '按 1~4 选一座塔',
    'Build here': '在此建造',
    'Tap here to build': '点此建造',
    'Click a pad to build': '点空地建造',
    'Tap a pad to build': '点空地建造',
    'Tap again to build': '再点一次建造',
    'Tap one to see what it does,': '点一个看看它的本事，',
    'then tap it again to build.': '再点一次就建好',
    'to see what each does.': '就知道它们各自干什么了。',

    'Hover or press 1 to 4': '悬停或按 1~4 选择',
    'Upgrade ': '升级 ',
    'Sell +': '撤回 +',
    'Max level': '已满级',
    'Next: ': '下一级：',
    'Next: range ': '下一级：射程 ',
    'Range ': '射程 ',
    'Not enough gold yet': '金币还不够',
    'Space calls the next wave': '空格键提前召唤',
    'Wheel zooms, drag moves the view': '滚轮缩放，拖动画面',
    'Pinch or double-tap to zoom': '双指捏合 / 双击缩放',
    'Drag to look around': '拖动可以看四周',
    'The fire has died': '信标熄灭了',
    'The pass holds': '守住了！',
    'The beacon is out': '信标熄灭了',

    'Boss defeated': '首领被击败',
    'A new pass awaits': '新的关隘在前方',

    /* 塔 */
    'Archer tower': '箭塔',
    'Archers': '箭塔',
    'Bombard': '火炮',
    'Storm spire': '雷塔',
    'Spire': '雷塔',
    'Guard post': '卫兵',
    'Guards': '卫兵',
    'Fast flaming arrows.': '射速快的火箭。',
    'Can hit flyers.': '能打空中。',
    'Slow shells that burst.': '慢速炮弹，落地炸开。',
    'Ground targets only.': '只能打地面。',
    'Chain lightning that slows.': '连锁闪电，会减速。',
    'Footmen who block': '步兵会挡住敌人，',
    'and duel on the road.': '在路中间缠斗。',

    /* 怪 */
    'Skeleton': '骷髅兵',
    'Giant rat': '巨鼠',
    'Slime': '史莱姆',
    'Slimelet': '小史莱姆',
    'Skeleton knight': '骷髅骑士',
    'Bat': '蝙蝠',
    'Ghoul': '食尸鬼',
    'Cave spider': '洞穴蛛',
    'Scarab': '圣甲虫',
    'Dire wolf': '恐狼',
    'Sapper': '爆破兵',
    'Wraith': '幽魂',
    'Bog toad': '沼泽蟾',
    'Wisp': '鬼火',
    'War drummer': '战鼓手',
    'Gargoyle': '石像鬼',
    'Necromancer': '亡灵法师',
    'Mummy': '木乃伊',
    'Troll': '巨魔',
    'Golem': '石魔',
    'Brood mother': '蛛母',
    'Bone Giant': '白骨巨像',
    'Ogre': '食人魔',
    'Frost Jotun': '霜巨人',
    'Brood Queen': '蛛后',
    'Magma Colossus': '熔岩巨像',
    'The Buried King': '地底之王',
    'Fast and frail. Comes in packs.': '又快又脆，成群来。',
    'Splits in two when it dies.': '死的时候会分成两只。',
    'Its armor turns most arrows.': '护甲能挡下大部分箭。',
    'Flies over the road. Only archers and spires reach it.': '飞在路上方，只有箭塔和雷塔打得到。',
    'Runs faster the more it is hurt.': '越受伤跑得越快。',
    'Slips past your footmen.': '能绕过你的步兵。',
    'Fast, and it bites hard.': '跑得快，咬得狠。',
    'Its powder keg blows up friend and foe.': '火药桶不分敌我都炸。',
    'Arrows and swords miss while it fades.': '虚化时箭和刀都伤不到它。',
    'Covers ground in long hops.': '一跳一大段路。',
    'A fast flyer. Easy to kill, hard to catch.': '飞得快，好杀但难追。',
    'Speeds up everything near it.': '让附近的怪都变快。',
    'A flyer that shrugs off arrows.': '会飞的，不怕箭。',
    'Raises skeletons as it walks.': '边走边召骷髅。',
    'Bursts into scarabs when it falls.': '倒下时炸出一堆圣甲虫。',
    'Heals unless you keep hitting it.': '不持续打它就会回血。',
    'Shrugs off arrows and is hard to slow.': '不怕箭，也很难减速。',
    'Bursts into spiders when it falls.': '倒下时炸出一堆蜘蛛。',
    'Slow and enormous. Hit it with everything.': '又慢又大，全力招呼它。',
    'Smashes footmen aside.': '会把步兵一扫而开。',
    'Its stomp freezes nearby towers.': '跺脚能冻住附近的塔。',
    'Keeps hatching spiders.': '不断孵蜘蛛。',
    'Speeds up when it is nearly dead.': '快死的时候会加速。',
    'Summons mummies to walk with him.': '会召木乃伊一起走。',
    'New: ': '新怪：',
    'Best run': '最好成绩',
  };

  /* 地名 */
  const BIOME_ZH = {
    'Ashen Pass': '灰烬隘口',
    'Frostfall': '霜落雪原',
    'Mirefen': '萤火沼泽',
    'Emberscar': '余烬裂谷',
    'Duskmesa': '黄昏台地',
  };

  /* 形如 "Wave 3 · Bone Giant" / "42 on the road" 的句子单独处理 */
  function tr(str) {
    if (str == null) return str;
    let s = String(str);
    /* 大陆名由外层注入：英语「冰原信标」、语文「萤火信标」…… */
    if (s === 'Cinderwatch' && window.__cwLandName) return window.__cwLandName;
    if (T[s] !== undefined) return T[s];
    let mm;
    if ((mm = s.match(/^Wave (\d+)$/))) return '第 ' + mm[1] + ' 波';
    if ((mm = s.match(/^Wave (\d+) · (.+)$/))) return '第 ' + mm[1] + ' 波 · ' + (T[mm[2]] || mm[2]);
    if ((mm = s.match(/^(\d+) on the road$/))) return '路上还有 ' + mm[1] + ' 只';
    if ((mm = s.match(/^Next wave in ([\d.]+)$/))) return '下一波 ' + mm[1] + ' 秒';
    if ((mm = s.match(/^Call now · \+(\d+)$/))) return '提前召唤 · +' + mm[1];
    if ((mm = s.match(/^Tap to call · \+(\d+)$/))) return '点此召唤 · +' + mm[1];
    if ((mm = s.match(/^Best run: wave (\d+)$/))) return '最好成绩：第 ' + mm[1] + ' 波';
    if ((mm = s.match(/^Boss: (.+)$/))) return '首领：' + (T[mm[1]] || mm[1]);
    if ((mm = s.match(/^Boss defeated · \+(\d+)$/))) return '首领倒下 · +' + mm[1];
    if ((mm = s.match(/^New: (.+)$/))) return '新怪：' + (T[mm[1]] || mm[1]);
    if ((mm = s.match(/^Upgrade (.+)$/))) return '升级 ' + (T[mm[1]] || mm[1]);
    if ((mm = s.match(/^Sell \+(.+)$/))) return '撤回 +' + mm[1];
    if ((mm = s.match(/^Next: range ([\d.]+) → ([\d.]+)$/))) return '下一级：射程 ' + mm[1] + ' → ' + mm[2];
    if ((mm = s.match(/^Range ([\d.]+)$/))) return '射程 ' + mm[1];
    if ((mm = s.match(/^Next: (.+)$/))) return '下一级：' + (T[mm[1]] || mm[1]);
    /* 底部操作提示是 parts.join(' · ') 拼的，需要分段翻译 */
    if (s.includes(' · ')) {
      const segs = s.split(' · ');
      const mapped = segs.map(x => T[x] !== undefined ? T[x] : x);
      if (mapped.some((x, i) => x !== segs[i])) return mapped.join(' · ');
    }
    /* 开场标题：BIOME · The commander plays until you take over. */
    if ((mm = s.match(/^(.+) · The commander plays until you take over\.$/)))
      return (BIOME_ZH[mm[1]] || mm[1]) + ' · 电脑会自己布防，随时可以接管';
    if (s === 'The commander plays until you take over.') return '电脑会自己布防，随时可以接管';
    if (s === 'The commander plays') return '电脑会自己布防';
    if (s === 'until you take over.') return '随时可以接管';
    if (BIOME_ZH[s]) return BIOME_ZH[s];
    return s;
  }
  window.__cwZh = tr;

  /* 大陆名：从 location.hash 读 name=xxx（和 biome= 一起传）。
     读不到就用英语大陆的默认名 */
  (function () {
    let nm = '';
    try {
      for (const kv of location.hash.replace(/^#/, '').split('&')) {
        if (!kv) continue;
        const i = kv.indexOf('=');
        if (i < 0) continue;
        if (kv.slice(0, i) === 'name') nm = decodeURIComponent(kv.slice(i + 1));
      }
    } catch (e) { nm = ''; }
    if (nm) window.__cwLandName = nm;
  })();

  /* ---------- 中文字体绘制 ---------- */
  const HAS_CJK = /[\u2e80-\u9fff\uff00-\uffef\u3000-\u303f]/;
  const FONT = '"PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",system-ui,sans-serif';
  const mc = document.createElement('canvas').getContext('2d');

  function cjkMeasure(str, s) {
    mc.font = '700 ' + (9 * (s || 1)) + 'px ' + FONT;
    return mc.measureText(str).width;
  }

  function install() {
    const cw = window.__cw;
    if (!cw || !cw.PX) return false;
    const PX = cw.PX;
    if (PX.__zh) return true;
    PX.__zh = true;

    const origText = PX.text.bind(PX);
    const origMeasure = PX.measure.bind(PX);

    PX.measure = function (str) {
      const s = tr(String(str));
      if (!HAS_CJK.test(s)) return origMeasure(s);
      /* 原 measure 返回"scale=1 时的像素宽"，这里用 9px 字体量，再按 s 放大 */
      return cjkMeasure(s, 1);
    };

    PX.text = function (ctx, str, x, y, s, color, opts) {
      const out = tr(String(str));
      if (!HAS_CJK.test(out)) return origText(ctx, str, x, y, s, color, opts);
      s = Math.max(1, Math.round(s || 1));
      const op = opts || {};
      const fs = 9 * s;
      ctx.save();
      ctx.font = '700 ' + fs + 'px ' + FONT;
      ctx.textBaseline = 'top';
      ctx.textAlign = op.align === 'c' ? 'center' : op.align === 'r' ? 'right' : 'left';
      const wpx = ctx.measureText(out).width;
      let dx = x;
      if (op.align === 'c') dx = x;
      else if (op.align === 'r') dx = x;
      const dy = Math.round(y) - Math.round(s * 0.5);
      if (op.outline) {
        ctx.lineWidth = Math.max(1.5, 2 * s);
        ctx.strokeStyle = op.outline;
        ctx.lineJoin = 'round';
        ctx.strokeText(out, dx, dy);
      }
      if (op.alpha !== undefined) ctx.globalAlpha = op.alpha;
      ctx.fillStyle = color || '#e8dfc8';
      ctx.fillText(out, dx, dy);
      ctx.restore();
      return wpx;
    };

    /* 载入页文字 */
    const nm = window.__cwLandName || '冰原信标';
    const ld = document.getElementById('load');
    if (ld) ld.innerHTML = nm + '<br><small>正在点亮信标</small>';
    document.title = nm;
    return true;
  }

  /* 游戏是异步 boot 的，等 __cw 出现 */
  let tries = 0;
  const timer = setInterval(() => {
    if (install() || ++tries > 200) clearInterval(timer);
  }, 100);
})();
