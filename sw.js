/* 星际求知号 - 离线缓存（仅在 http(s) 环境生效）
 * 发版时三处版本一起改：这里 / js/app.js 的 APP_VERSION / index.html 的 ?v= 参数
 * v38a：并入拼字擂台键盘布局切换/删除键归位修正（版本号不变，靠本行字节变化触发 SW 重装刷新预缓存）
 * v38b：app.js 注册加 updateViaCache:'none'（绕过 Pages CDN 缓存，修 Pad 上补丁刷不出）+ 新 SW 接管时页面自动重载一次（版本号仍不变）
 * v39：只出已学出题策略 + Boss⚡拔高 + KET对话/应用题专项/飞花令/听写大会 + 错题闭环 + 衣橱27件 + 万圣节活动（全量重预缓存，新增 data-ket/ui-ket）
 * v40：数独候选数 + 4/6/9 宫三档难度 + 知识点骨架/错题挂点 + 家长端知识地图/小测/复习路线 + 数学知识点闯关 + 5处内容纠错（全量重预缓存，新增 data-kp/ui-kp/data-math-kp）
 * v44：24点自由拼 + 英语拼写求助（仅自由练）+ 主科全达白屏修复 + 手写判分修复 + 小古文40篇 + KET对话40段 + KET词汇站（1735词）+ 江山时序外链（全量重预缓存，新增 data-ketwords/ui-ketwords）
 * v44b：江山时序改新窗口打开（对方域名无 HTTPS，https 页面 iframe 嵌 http 被混合内容拦截黑屏；版本号不变，靠本行字节变化触发 SW 重装刷新预缓存）
 * v45：修 Pad 上补丁刷不出来——①页面导航改网络优先（3 秒超时回缓存），HTML 不再永远吃旧缓存；②预缓存改逐文件容错，个别下载失败不卡死整轮更新；③HTML 用 cache:'reload' 每次导航强制回源（全量重预缓存）
 * v47：口语星系上线（全量重预缓存，新增 voice-engine/ui-voice；voice-lab 验证页不进预缓存，直达链接时运行时回填）
 * v48：单词保卫战（外研教材词塔防）+ 环球求知号（地理地球仪）+ 锦囊道具 + Boss/竞技场锦囊挂钩（新增 data-td/data-geo/ui-defense/ui-globe）
 * v48a：验收反馈四连修——塔防目标粘性防发音串卡/点错停音/去"？"占位/速度三档可选/界面精化+🔊重听按钮；地球仪拖动虚影根除（整屏清底）/考大洋时藏洋名/世界与中国地图双指捏合+按钮缩放+平移夹紧（小国小省可点）
 * v48b：地理反馈二连修——新增「📖 认一认」零基础学堂（世界/中国全标注+点哪读哪不计分）+A型「💡提示」按钮（帮我转过去/闪圈圈，用过不算首答对）；B型高亮不再带地名标签（泄题修复，标签只在答对后出现）；删掉 A 型自动对准的泄题源；中国省界重建 0.05° 细数据+白色边界描边（放大不糊、省界可辨）
 * v49：立体建造舱——3D 观察物体新模块（人教四下《观察物体》：看一看 / 搭一搭 / 数一数，三档难度，金币 4/6/9 首答对才有；three.js r187 打包成 lib/three.min，点瓦片才加载、不进首屏；答对答错整条变色提示 + 结算后点关数回看 + 锦囊接入选题排除 / 搭一搭"影子"；3 枚新徽章）；日间模式修深色浮层上的字（.td-zbtn 与地球仪缩放按钮共用）；平板横屏关卡左右两栏一屏放下（新增 ui-cubes / lib/three.min）
 * v51：信标远征（双大陆+语文）————嵌入 Cinderwatch（MIT，kevintngo/cinderwatch）作 3D 塔防本体，外加中文学习层：
 *      汉化补丁 zh-cn.js（像素字体只认 ASCII，改用系统字体画中文）+ 锁雪原 + 波间答题赚星火 + Boss 三题破盾；
 *      vendor/cinderwatch/ 存放原版 index.html 与 LICENSE（未改渲染，仅加脚本与 biomeFor 锁定）
 * v50：城堡攻防战 3D 小样——类皇室战争的实时双路攻防 + 答题出兵（答对正常出兵 / 答错出"小哭包" / 连对 3 题智慧祝福攻击翻倍 / 时间到推塔数相同比塔的剩余血量；金币 胜 6 平 3 负 1；画面全部代码现画零图片文件；电脑⚡速度按难度模拟调到孩子的 0.3 倍；新增 ui-battle）
 * v52：信标远征五片大陆全部开通——一关一局（每片 3 关×5 波，守住第 N 关才开第 N+1 关，三关全守=征服）+ 数字峡谷·数学（口算/竖式/单位换算/周长面积/应用题，答错写分步讲解）+ 星尘火山·科学（先出科学星系学过的课，判断→四选一）+ 群英台地·四科混合拔高（题型轮换、错误选项按真实错因编写、答错的题首领波再考）；科学题库 81→185 题，新题放新文件 data-science-plus（另 40 道拔高题只给群英台地）；游戏模块每日各 5 次（GAME_DAILY）；修单词保卫战三上无法展开、环球求知号大洲大洋怎么点都"没点中"（全量重预缓存，新增 data-science-plus）
 * v53：伙伴新玩法（星光等级/今日委托/伙伴天赋/伙伴故事，新增 ui-pets）+ 信标远征加题量加难度（快问/扫尾连问/三档题型+自适应/错题来袭，新增 data-exped）+ 内容大补充（小古文 40→83、语文阅读 36→56、KET 对话 40→100、英语短文 36→56、每日一星 60→96，新增 data-guwen-plus / data-read-plus / data-enread-plus / data-ket-plus / data-junior-plus）+ 重温模式提示 + 窄屏加餐快捷条 + 家长面板内容余量表（全量重预缓存） */
const CACHE = 'star-english-v53';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/data.js',
  './js/data-ipa.js',
  './js/audio.js',
  './js/store.js',
  './js/ui-kit.js',
  './js/ui-handwrite.js',
  './js/ui-screens.js',
  './js/ui-kp.js',
  './js/ui-quest.js',
  './js/ui-boss.js',
  './js/ui-math.js',
  './js/ui-think.js',
  './js/ui-phonics.js',
  './js/data-chinese.js',
  './js/data-poems-extra.js',
  './js/data-kp.js',
  './js/data-guwen-plus.js',
  './js/data-read-plus.js',
  './js/data-enread-plus.js',
  './js/ui-subject.js',
  './js/data-science.js',
  './js/data-science-plus.js',
  './js/data-daofa.js',
  './js/data-math-kp.js',
  './js/data-junior.js',
  './js/data-junior-plus.js',
  './js/ui-chinese.js',
  './js/ui-reading.js',
  './js/data-sentence.js',
  './js/ui-sentence.js',
  './js/data-ket.js',
  './js/data-ket-plus.js',
  './js/ui-ket.js',
  './js/data-ketwords.js',
  './js/data-scene.js',
  './js/ui-ketwords.js',
  './js/ui-scene.js',
  './js/data-td.js',
  './js/data-geo.js',
  './js/ui-defense.js',
  './js/ui-globe.js',
  './js/ui-cubes.js',
  './js/ui-battle.js',
  './js/ui-cinder.js',
  './vendor/cinderwatch/index.html',
  './vendor/cinderwatch/zh-cn.js',
  './js/lib/three.min.js',
  './js/voice-engine.js',
  './js/ui-voice.js',
  './js/data-junior-prep.js',
  './js/data-writing.js',
  './js/ui-writing.js',
  './js/data-arena.js',
  './js/data-exped.js',
  './js/ui-arena.js',
  './js/ui-extras.js',
  './js/ui-pets.js',
  './js/app.js',
  './fonts/baloo2-latin.woff2',
  './fonts/baloo2-latin-800.woff2',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

/* 本地调试（localhost / 127.0.0.1）不启用任何缓存：
 * 改完文件刷新页面立即生效，避免调试时被旧缓存挡住；线上（GitHub Pages）不受影响 */
const IS_LOCAL = self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1';

self.addEventListener('install', e => {
  if (IS_LOCAL) { self.skipWaiting(); return; }
  /* v45：预缓存改逐文件容错——cache:'reload' 强制绕过 HTTP 缓存拿最新，
   * 但个别文件下载失败（家里网络访问 Pages 不稳）不再卡死整轮更新：
   * 失败的文件留给运行时 fetch miss 回填。原来全有全无的 addAll 一旦
   * 失败新 SW 永远装不上，设备就一直停在旧版本 */
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.allSettled(ASSETS.map(async u => {
      try {
        const res = await fetch(new Request(u, { cache: 'reload' }));
        if (res.ok) await c.put(u, res);
      } catch (err) { /* 单文件失败留给运行时回填 */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (IS_LOCAL) return; /* 本地调试：全部走网络，不读不写缓存 */
  if (e.request.method !== 'GET') return;
  /* v45：页面导航（index.html）改网络优先——原来全 cache-first 连 HTML
   * 都吃旧缓存，旧 SW 在位时刷新永远拿旧页面，补丁刷不出来。
   * 3 秒内网络响应就用新版；超时/断网先回缓存（离线打开不卡住）。
   * 即使本次超时放弃，后台回填仍会完成 → 下次刷新缓存已是新页 */
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      const cached = await caches.match(e.request);
      const net = fetch(e.request, { cache: 'reload' }).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      });
      try {
        return await Promise.race([net, new Promise((_, rej) => setTimeout(() => rej(new Error('nav-slow')), 3000))]);
      } catch (err) {
        return cached || net;
      }
    })());
    return;
  }
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
      }
      return res;
    }).catch(() => hit))
  );
});
