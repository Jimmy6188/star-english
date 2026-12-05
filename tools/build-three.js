#!/usr/bin/env node
/**
 * build-three.js — 生成 js/lib/three.min.js（3D 模块共用的 three.js 单文件包，ES module）
 * 为什么要打包：three.js r187 起官方仓库不再提供压缩版；主应用是零构建零外链的经典 script，
 *   所以这里一次性把 three 核心全部公开 API + OrbitControls（触屏轨道控制器）打成**一个本地 ES module**，
 *   运行时不再依赖 npm / CDN / 构建步骤，可进离线缓存。
 * 临时目录：系统 temp 下新建的空目录里装 three + esbuild（不进仓库），跑完即删。
 * 输出：js/lib/three.min.js（头部带 three.js 的 MIT 许可证原文），由 3D 模块动态 import() 按需加载。
 * 运行：node tools/build-three.js
 * 升级 three.js：改下面的 THREE_VERSION 后重跑（ESBUILD_VERSION 同理）。
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'js', 'lib');
const OUT = path.join(OUT_DIR, 'three.min.js');

const THREE_VERSION = '0.187.0';
const ESBUILD_VERSION = '0.28.2';
// 国内镜像；海外网络可改成 https://registry.npmjs.org
const REGISTRY = 'https://registry.npmmirror.com';

// 入口：原样导出 three 的全部公开 API（后面做太阳系/小镇要用什么都能 import 到），外加触屏轨道控制器
const ENTRY = [
  "export * from 'three';",
  "export { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';",
  '',
].join('\n');

function run(cmd, args, opts) {
  const r = spawnSync(cmd, args, Object.assign({ stdio: 'inherit' }, opts));
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${path.basename(cmd)} ${args[0]} 失败（退出码 ${r.status}）`);
}

function kb(n) { return (n / 1024).toFixed(1) + ' KB'; }

function main() {
  // 下载来的包和自己写的入口分放两个目录；不在下载目录里执行任何东西
  const pkgDir = fs.mkdtempSync(path.join(os.tmpdir(), 'three-build-'));
  const srcDir = fs.mkdtempSync(path.join(os.tmpdir(), 'three-entry-'));
  try {
    const entry = path.join(srcDir, 'entry.js');
    fs.writeFileSync(entry, ENTRY);

    console.log(`安装 three@${THREE_VERSION} + esbuild@${ESBUILD_VERSION} …`);
    // --ignore-scripts：不执行依赖包自带的安装脚本
    // 启动 npm：优先用 node 直接跑 npm 的入口脚本（不经 shell，参数不用拼接）；
    // 非标准安装找不到入口脚本时，退回 shell（Windows 上 npm 是 .cmd，必须经 shell 才启动得了）
    const npmCli = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
    const useCli = fs.existsSync(npmCli);
    run(useCli ? process.execPath : 'npm',
      [...(useCli ? [npmCli] : []), 'install', '--prefix', pkgDir, `three@${THREE_VERSION}`, `esbuild@${ESBUILD_VERSION}`,
        '--registry', REGISTRY, '--no-audit', '--no-fund', '--ignore-scripts', '--loglevel=error'],
      useCli ? {} : { shell: process.platform === 'win32' });

    const bundle = path.join(srcDir, 'bundle.js');
    console.log('打包压缩 …');
    // 入口不在 node_modules 的上级目录，esbuild 靠 NODE_PATH 找到 three
    // legal-comments=none：许可证由下面的文件头完整携带，不在包尾重复
    run(process.execPath, [path.join(pkgDir, 'node_modules', 'esbuild', 'bin', 'esbuild'), entry,
      '--bundle', '--minify', '--format=esm', '--target=es2020', '--legal-comments=none',
      `--outfile=${bundle}`, '--log-level=warning'],
      { env: Object.assign({}, process.env, { NODE_PATH: path.join(pkgDir, 'node_modules') }) });

    // 冒烟测试：产物能在 Node 里按 ES module 加载，版本号和关键导出都在
    const rev = THREE_VERSION.split('.')[1];
    const smoke = spawnSync(process.execPath, ['--input-type=module', '-e',
      `import(${JSON.stringify(pathToFileURL(bundle).href)}).then(m => {`
      + `  const ok = String(m.REVISION).replace(/\\D.*$/, '') === '${rev}'`
      + `    && typeof m.WebGLRenderer === 'function' && typeof m.OrbitControls === 'function';`
      + `  console.log(ok ? 'REVISION ' + m.REVISION : '导出缺失 REVISION=' + m.REVISION);`
      + `  process.exit(ok ? 0 : 2);`
      + `}).catch(e => { console.error(String(e)); process.exit(3); })`],
      { encoding: 'utf8' });
    if (smoke.status !== 0) throw new Error('产物冒烟测试未通过：' + (smoke.stderr || smoke.stdout || '').trim());

    const license = fs.readFileSync(path.join(pkgDir, 'node_modules', 'three', 'LICENSE'), 'utf8').trim();
    const banner = [
      '/*!',
      ` * three.js r${rev} 单文件包 —— 由 tools/build-three.js 生成，请勿手改（重跑会被覆盖）。`,
      ` * 内容：three@${THREE_VERSION} 全部公开 API + OrbitControls；esbuild ${ESBUILD_VERSION} 打包压缩。`,
      ' * 主应用零构建、零外链：3D 模块用 import() 按需加载本文件，不拖慢首屏。',
      ' *',
      ' * three.js 采用 MIT 许可证，原文如下：',
      ' * ' + license.split(/\r?\n/).join('\n * '),
      ' */',
      '',
    ].join('\n');

    fs.mkdirSync(OUT_DIR, { recursive: true });
    const out = banner + fs.readFileSync(bundle, 'utf8');
    fs.writeFileSync(OUT, out);
    console.log(`已生成 ${path.relative(ROOT, OUT)}：${kb(Buffer.byteLength(out))}（gzip 后 ${kb(zlib.gzipSync(out, { level: 9 }).length)}）`);
  } finally {
    fs.rmSync(pkgDir, { recursive: true, force: true });
    fs.rmSync(srcDir, { recursive: true, force: true });
  }
}

try {
  main();
} catch (err) {
  console.error('构建失败：' + (err && err.message ? err.message : err));
  process.exit(1);
}
