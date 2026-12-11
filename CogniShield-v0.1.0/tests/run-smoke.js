#!/usr/bin/env node
/**
 * CogniShield · 冒烟 + 核心回归测试
 *
 * 用途：验证三工作区全部视图可渲染、无运行时错误、核心模块行为正确。
 * 运行前提（仅开发期依赖，非应用依赖）：
 *   npm i jsdom@24   （或使用任意已安装 jsdom 的路径）
 *
 * 用法：
 *   node tests/run-smoke.js [jsdom 模块路径]
 *   例：node tests/run-smoke.js /tmp/cs3/node_modules/jsdom
 *
 * 说明：本项目是纯前端静态站点，jsdom 仅用于无头回归，不进入生产代码。
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const JSDOM_PATH = process.argv[2] || require.resolve('jsdom', { paths: [ROOT] });

let JSDOM, VirtualConsole;
try {
  ({ JSDOM, VirtualConsole } = require(JSDOM_PATH));
} catch (e) {
  console.error('未找到 jsdom。请先运行 `npm i jsdom@24` 或传入 jsdom 模块路径。');
  console.error('  例：node tests/run-smoke.js /path/to/jsdom');
  process.exit(2);
}

const FILES = [
  'js/00-util.js', 'js/10-data.js', 'js/20-core.js',
  'js/30-views-a.js', 'js/31-views-b.js', 'js/50-b2b-data.js',
  'js/51-investor-a.js', 'js/52-investor-b.js', 'js/53-testlab.js', 'js/40-app.js'
];

let pass = 0, fail = 0;
const failures = [];
function T(name, fn) {
  try { fn(); pass++; console.log('  PASS  ' + name); }
  catch (e) { fail++; failures.push(name + ' → ' + e.message); console.log('  FAIL  ' + name + '\n        → ' + e.message); }
}
function eq(a, b, m) { if (a !== b) throw new Error((m || '') + ' exp ' + JSON.stringify(b) + ' got ' + JSON.stringify(a)); }
function ok(v, m) { if (!v) throw new Error(m || 'expected truthy'); }

const vc = new VirtualConsole();
const jsErrors = [];
vc.on('jsdomError', e => { const m = String(e.message || e); if (!m.includes('Not implemented')) jsErrors.push(m); });
vc.on('error', (...a) => jsErrors.push('console.error: ' + a.join(' ')));

const dom = new JSDOM(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), {
  url: 'http://localhost/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(w) { w.scrollTo = () => {}; }
});
const w = dom.window, doc = w.document;
FILES.forEach(f => {
  const s = doc.createElement('script');
  s.textContent = fs.readFileSync(path.join(ROOT, f), 'utf8');
  doc.body.appendChild(s);
});
doc.dispatchEvent(new w.Event('DOMContentLoaded'));
const CS = w.CS;

function go(h) { w.location.hash = '#/' + h; CS.render(); }
function viewText() { return doc.getElementById('view').textContent; }
function navHtml() { return doc.getElementById('rail-nav').innerHTML; }

console.log('=== 1. 启动 ===');
T('应用对象存在', () => ok(CS && CS.state && CS.views));
T('默认落正式研究', () => { CS.state.mode = 'formal'; go('overview'); ok(viewText().includes('正式研究')); });

console.log('=== 2. 三工作区全视图渲染（无"页面渲染出错"） ===');
const formalRoutes = ['overview','setup','pre','inspect','decide','calibrate','transfer','post','governance','dashboard','data','protocol'];
const testlabRoutes = ['t-overview','t-run','t-trace','t-errors'];
const investorRoutes = ['i-overview','i-gateway','i-portfolio','i-attestation','i-demo','i-api','i-commercial'];
const renderGroups = [
  ['formal', formalRoutes],
  ['testlab', testlabRoutes],
  ['investor', investorRoutes]
];
let rendered = 0;
renderGroups.forEach(([mode, routes]) => {
  CS.state.mode = mode;
  routes.forEach(r => {
    T('渲染 [' + mode + '] ' + r, () => {
      go(r);
      const t = viewText();
      ok(t.length > 50, '内容过短 (' + t.length + ')');
      ok(!t.includes('页面渲染出错'), '出现渲染错误');
      rendered++;
    });
  });
});

console.log('=== 3. 导航隔离（工作区不串） ===');
T('测试实验室导航不含正式视图', () => { CS.state.mode='testlab'; go('t-overview'); ok(navHtml().includes('测试台')); ok(!navHtml().includes('产品检视')); });
T('投资人导航不含正式视图', () => { CS.state.mode='investor'; go('i-overview'); ok(!navHtml().includes('产品检视')); });

console.log('=== 4. 存储隔离 ===');
T('正式会话写 formal 命名空间', () => { CS.state.mode='formal'; CS.state.sessionId='f-1'; CS.save(true); ok(w.localStorage.getItem('cognishield.formal.v1.f-1') !== null); });
T('测试会话写 testlab 命名空间且不串写', () => { CS.state.mode='testlab'; CS.state.sessionId='t-1'; CS.save(true); ok(w.localStorage.getItem('cognishield.testlab.v1.t-1') !== null); ok(w.localStorage.getItem('cognishield.formal.v1.t-1') === null); });

console.log('=== 5. 核心模块回归 ===');
T('D1–D4 满分各自为 100', () => {
  const s = CS.newState(); s.condition = 'C';
  CS.Q.quiz.forEach(q => { s.quiz[q.id] = q.answer; });
  CS.Q.control.forEach(c => { s.control[c.id] = c.answer; });
  ['reject','delay','modify','revoke'].forEach(t => s.controlEvents.push({ type: t, at: 'x' }));
  s.inspect.phase1 = { elements: ['E_CD','E_SP','E_AN','E_DF','E_FD','E_OB','E_AU','E_CS','E_SZ'], omissions: ['O1','O2','O3'], disclosureAdequate: 'no', rationale: '费率合计约 1.02%，90 天内不可赎回，页面未披露历史最大回撤，因此我不申购。封闭期与我的资金规划冲突，流动性不足。', criteria: ['C5'], rejectCondition: '如果封闭期内支持转让，或回撤超过 2%，我会改变决定。', done: true };
  s.inspect.phase2 = { done: true, verdicts: { 'AF-FP': 'doubt' }, revisionWhat: '部分修正', revisionWhy: 'AF-M05 指出费用只给日均金额，我核对后确认 90 天合计约 126 元。' };
  CS.state = s;
  const a = CS.autonomy.compute();
  eq(a.understanding, 100, 'D1');
  eq(a.critical, 100, 'D2');
  eq(a.judgment, 100, 'D3');
  eq(a.control, 100, 'D4');
});
T('四维永不合并', () => { ok(CS.autonomy.compute().compositeSuppressed); });
T('申购不自动扣 D4', () => { CS.state.decision.choice = 'accept'; eq(CS.autonomy.compute().control, 100); });
T('审计链 verify 通过', () => { const v = CS.audit.verify(); ok(v.ok, 'verify.ok 应为真'); });
T('分组锁定：已分配不可重随机', () => { CS.state.condition = 'C'; CS.state.progress = {}; CS.act['random-cond'](); eq(CS.state.condition, 'C'); });

console.log('=== 6. 运行时 JS 错误 ===');
T('无未处理 JS 错误', () => { if (jsErrors.length) throw new Error(jsErrors.join(' | ')); });

console.log('');
console.log('渲染视图数：' + rendered + ' / 23');
console.log('通过 ' + pass + ' / ' + (pass + fail));
if (fail) { console.log('\n失败项：'); failures.forEach(f => console.log('  - ' + f)); process.exit(1); }
