/* ============================================================
   CogniShield · 53-testlab.js
   Workspace A — TEST LAB
   Rule engine vs. model comparison, 7-stage trace debugging,
   error injection, network probe. All data labelled SYNTHETIC/TEST.
   Storage is namespaced separately from FORMAL RESEARCH.
   ============================================================ */
(function (global) {
  'use strict';
  var CS = global.CS;
  var U = CS.util;
  var esc = U.esc;
  var V = CS.views = CS.views || {};
  var act = CS.act = CS.act || {};
  var ui = CS.ui;

  var TEST_BADGE = '<span class="chip chip-warn">SYNTHETIC · TEST</span>';

  function notCal() {
    return '<span class="tag tag-danger" title="未做概率校准">NOT CALIBRATED</span>';
  }

  /* Deterministic test cases — the rule engine output is computed from
     the fixed mechanism library, not from any model. */
  CS.TEST_CASES = [
    { id: 'TC-01', name: '稳盈安享 90 天（完整机制场）', mechIds: ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M09', 'M11'] },
    { id: 'TC-02', name: '单一机制 · 默认续投', mechIds: ['M04'] },
    { id: 'TC-03', name: '中性披露（无误报压力）', mechIds: ['N01', 'N02'] }
  ];

  function ruleEngine(mechIds) {
    return mechIds.map(function (id) {
      var lib = CS.LIB[id] || { name: id, cls: 'E1', neutral: true, interp: '（中性披露）' };
      return {
        mechanism: id,
        label: lib.name,
        evidence_class: lib.cls,
        severity: CS.SEVERITY[id] ? CS.SEVERITY[id].level : 'lo',
        confidence: CS.SEVERITY[id] ? 0.85 : 0.9,   // preset — NOT calibrated
        neutral: !!lib.neutral,
        remediation: CS.REMEDIATION[id] || '—'
      };
    });
  }

  function altExplanation(mechId) {
    var map = {
      M01: '倒计时也可能只是额度更新的技术显示，而非制造稀缺。',
      M02: '「已购买人数」可能是真实统计，只是缺乏口径。',
      M03: '3.20% 可能来自真实样本，只是未披露范围。',
      M04: '预选默认可能只是常见的产品配置惯例。',
      M05: '「日均」口径可能仅为排版考虑，未必刻意稀释。',
      M06: '折叠可能只是信息密度取舍，并非隐瞒。',
      M07: '「银行级」可能是对内部流程的客观描述。',
      M09: '「再想想」可能是善意的风险提示，而非拒绝羞辱。',
      M11: '显著性差异可能只是视觉品牌习惯。'
    };
    return map[mechId] || '该元素可能只是常规界面设计，与影响意图无关。';
  }

  function testCase() {
    var s = CS.state;
    var sel = (s.testlab && s.testlab.caseId) || 'TC-01';
    var out = CS.TEST_CASES[0];
    CS.TEST_CASES.forEach(function (c) { if (c.id === sel) out = c; });
    return out;
  }

  /* ============================================================
     V · t-overview
     ============================================================ */
  V['t-overview'] = {
    n: 'T0', label: '测试台', title: '测试台', group: '测试', mode: 'testlab',
    render: function () {
      var html = ui.head('Test Lab · Workspace A',
        'CogniShield Test Lab',
        '给研发用的工作区：规则引擎与模型输出的对比、Trace 调试、错误注入。' +
        '这里的一切都标注 <b>SYNTHETIC/TEST</b>，且<b>写入独立存储区</b>，不会污染正式研究数据。');

      html += '<div class="row" style="margin-bottom:14px;gap:6px">' +
        TEST_BADGE +
        '<span class="chip chip-ghost">存储命名空间：cognishield.testlab.*</span>' +
        '</div>';

      html += '<div class="grid g2" style="margin-bottom:14px">';

      /* model status */
      html += ui.card('模型与规则状态',
        '<div class="stack" style="gap:10px">' +
        '<div class="row" style="padding:9px 11px;border:1px solid var(--line);border-radius:7px">' +
        '<span class="nav-flag done" style="width:7px;height:7px"></span>' +
        '<div style="flex:1"><div style="font-size:11.5px;font-weight:600;color:#E4EDF6">规则引擎</div>' +
        '<div class="mono-sm" style="margin-top:2px">' + esc(CS.RULESET_VERSION) + ' · 运行中</div></div>' +
        '<span class="tag tag-good">DETERMINISTIC</span></div>' +
        '<div class="row" style="padding:9px 11px;border:1px dashed var(--line-2);border-radius:7px">' +
        '<span class="nav-flag pending" style="width:7px;height:7px"></span>' +
        '<div style="flex:1"><div style="font-size:11.5px;font-weight:600;color:var(--ink-2)">Kimi（LLM 解释/对比层）</div>' +
        '<div class="mono-sm" style="margin-top:2px">未接入 · 未配置</div></div>' +
        '<span class="tag">PENDING PHASE 4</span></div>' +
        '</div>' +
        '<div class="callout callout-note" style="margin-top:10px"><span class="co-ico">·</span><div class="co-body" style="font-size:10.8px">' +
        '模型只做解释、追问与候补机制建议；<b>不</b>改 D1–D4 分数、不改分组、不自我授权、不覆盖规则引擎。' +
        '</div></div>',
        { tight: false, sub: '模型职责边界' });

      /* storage isolation */
      html += ui.card('数据隔离',
        '<dl class="kv" style="gap:7px 12px">' +
        '<dt>本工作区键</dt><dd class="mono">cognishield.testlab.v1.*</dd>' +
        '<dt>正式研究键</dt><dd class="mono">cognishield.formal.v1.*</dd>' +
        '<dt>结论</dt><dd>测试数据与正式数据<b>物理隔离</b>，不会互相覆盖或混入导出。</dd>' +
        '</dl>',
        { tight: false });

      html += '</div>';

      /* three entry cards */
      html += '<div class="grid g3" style="margin-bottom:14px">' +
        entryCard('t-run', '规则 vs 模型对比', '同一用例跑规则引擎与 Kimi 占位，看一致/分歧/无据断言。') +
        entryCard('t-trace', '七段 Trace 调试', '观察→证据→机制→推理→影响→干预→复核，逐段看原始证据。') +
        entryCard('t-errors', '错误注入', '1 个假阳性 + 2 个假阴性，测纠正与错误识别率。') +
        '</div>';

      /* network probe (F-03 moved here) */
      html += ui.card('网络出站自检（仅测试环境）',
        '<p class="t-xs t-mut" style="line-height:1.65;margin-bottom:10px">' +
        '触发一次出站调用，验证运行时拦截是否生效。该调用指向 example.com，为刻意的自检，不发送任何真实数据。</p>' +
        '<button class="btn btn-sm btn-warn" data-act="test-egress">发起自检出站调用</button>' +
        '<div class="hint" style="margin-top:8px">拦截是运行时 JS API 重写，<b>未做独立网络隔离验证</b>（未抓包核验、未 CSP 强制）。</div>',
        { tight: false, sub: 'F-03' });

      return html;
    }
  };

  function entryCard(route, title, desc) {
    return '<div class="kpi accent" style="cursor:pointer" data-act="go" data-route="' + route + '">' +
      '<div class="k-l">' + esc(title) + '</div>' +
      '<div class="k-s" style="font-size:11px;line-height:1.6;margin-top:7px">' + esc(desc) + '</div>' +
      '<div class="t-accent t-xs" style="margin-top:8px">进入 →</div></div>';
  }

  /* ============================================================
     V · t-run  (rule vs model)
     ============================================================ */
  V['t-run'] = {
    n: 'T1', label: '规则 vs 模型', title: '规则 vs 模型对比', group: '测试', mode: 'testlab',
    render: function () {
      var tc = testCase();
      var rules = ruleEngine(tc.mechIds);

      var html = ui.head('Rule vs Model · Synthetic',
        '规则引擎 vs 模型对比',
        '同一个用例，左边是规则引擎的确定性输出，右边是 Kimi 的接入占位。' +
        '模型未接入，因此右边展示的是它<b>必须符合</b>的校验契约，而不是凭空捏造的结果。');

      html += '<div class="row" style="margin-bottom:12px;gap:6px">' + TEST_BADGE +
        '<span class="mono-sm">用例 ' + esc(tc.id) + ' · ' + esc(tc.name) + '</span></div>';

      /* case selector */
      html += '<div class="seg" style="margin-bottom:14px">' + CS.TEST_CASES.map(function (c) {
        var on = c.id === tc.id;
        return '<button class="' + (on ? 'on' : '') + '" data-act="pick-case" data-id="' + c.id + '">' + esc(c.id) + '</button>';
      }).join('') + '</div>';

      html += '<div class="grid g-side"><div class="stack">';

      /* rule engine output */
      html += ui.card('规则引擎输出',
        '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
        '<th>机制</th><th>证据分级</th><th>严重度</th><th>置信度</th><th>整改建议</th>' +
        '</tr></thead><tbody>' +
        rules.map(function (r) {
          return '<tr>' +
            '<td><b style="color:#DDE8F2">' + esc(r.mechanism) + '</b><div class="t-xs t-mut">' + esc(r.label) + '</div></td>' +
            '<td><span class="ev ev-' + r.evidence_class + '">' + r.evidence_class + '</span></td>' +
            '<td>' + ui.sevTag(r.severity) + (r.neutral ? '<div class="t-xs t-faint">中性</div>' : '') + '</td>' +
            '<td><span class="mono-sm">' + Math.round(r.confidence * 100) + '%</span> ' + notCal() + '</td>' +
            '<td class="t-xs t-mut">' + esc(r.remediation) + '</td>' +
            '</tr>';
        }).join('') + '</tbody></table></div>',
        { tight: false, sub: '确定性 · 由机制库计算' });

      html += ui.card('候补解释（每条机制都有）',
        '<div class="stack" style="gap:7px">' + rules.map(function (r) {
          return '<div style="padding:7px 10px;border:1px solid var(--line);border-radius:6px;font-size:10.8px;color:var(--ink-2)">' +
            '<b style="color:#DDE8F2">' + esc(r.mechanism) + '</b>：' + esc(altExplanation(r.mechanism)) +
            '</div>';
        }).join('') + '</div>' +
        '<div class="callout callout-danger" style="margin-top:10px"><span class="co-ico">!</span><div class="co-body" style="font-size:10.8px">' +
        '规则引擎<b>不判定意图</b>。机制命中 ≠ 危害证据，更 ≠ 违规结论。' +
        '</div></div>',
        { tight: false });

      html += '</div><div class="stack">';

      /* Kimi column */
      html += ui.card('Kimi 输出（未接入 · 契约占位）',
        '<div class="callout callout-warn"><span class="co-ico">!</span><div class="co-body" style="font-size:10.8px">' +
        '模型未配置，无 API key，无可调用端点。此处为 Phase 4 接入后的<b>结构化输出契约</b>，不是模型返回。' +
        '</div></div>' +
        '<div class="eyebrow" style="margin:12px 0 6px">模型必须返回的 JSON Schema（片段）</div>' +
        '<div class="code-block">{\n  "case_id": "TC-01",\n  "candidates": [\n    {\n      "mechanism": "M05",\n      "evidence_ref": "费用行：日均约 ¥1.4",\n      "explanation": "……",\n      "alternative": "……",\n      "missing_info": ["持有期费用总额"],\n      "grounded": true\n    }\n  ],\n  "unsupported": [],\n  "model_version": "kimi-…",\n  "prompt_version": "…"\n}</div>' +
        '<div class="t-xs t-mut" style="margin-top:10px;line-height:1.7">' +
        '校验规则：<b>拒绝</b>格式不符；<b>拒绝</b>引用输入中不存在的证据；<b>标注</b>无据断言。' +
        '超时/限流/失败均记录并降级为「仅规则引擎」。</div>',
        { tight: false, sub: 'model responsibilities' });

      html += ui.card('对比记录模板（接入后逐条填）',
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>字段</th><th>说明</th></tr></thead><tbody>' +
        '<tr><td>rule_result</td><td>规则引擎判定</td></tr>' +
        '<tr><td>model_result</td><td>模型判定</td></tr>' +
        '<tr><td>agreement</td><td>一致 / 分歧</td></tr>' +
        '<tr><td>unsupported</td><td>模型的无据断言</td></tr>' +
        '<tr><td>false_pos / false_neg</td><td>各自的误报与漏报</td></tr>' +
        '<tr><td>validation</td><td>校验结果</td></tr>' +
        '<tr><td>human_decision</td><td>人工复核结论（最终答案）</td></tr>' +
        '</tbody></table></div>' +
        '<div class="callout callout-info" style="margin-top:10px"><span class="co-ico">i</span><div class="co-body" style="font-size:10.8px">' +
        '模型输出<b>不是</b>最终答案。说得动听不代表有证据支撑。</div></div>',
        { tight: false });

      html += '</div></div>';
      return html;
    }
  };

  act['pick-case'] = function (el) {
    CS.state.testlab = CS.state.testlab || {};
    CS.state.testlab.caseId = el.getAttribute('data-id');
    CS.save(true);
    CS.render();
  };

  /* ============================================================
     V · t-trace  (7-stage trace debugger)
     ============================================================ */
  function trace7(f) {
    var lib = CS.LIB[f.mechId] || {};
    return [
      { n: 1, name: '观察 Observation', body: '位置：' + (f.locator || '未标注') + ' · 原始文本：' + (f.evidence || '') },
      { n: 2, name: '证据分级 Evidence Classification', body: '等级 ' + (f.cls || 'E1') + '（' + clsLabel(f.cls) + '）' },
      { n: 3, name: '机制识别 Mechanism Recognition', body: '命中 ' + (f.mechId || '—') + ' · ' + (f.title || '') },
      { n: 4, name: '推理与不确定性 Inference & Uncertainty', body: (f.interp || '') + ' · 局限：' + (f.limits || '') },
      { n: 5, name: '自主性影响 Autonomy Impact', body: impactPathways(f.mechId) },
      { n: 6, name: '治理与干预 Governance & Intervention', body: '参照：' + (f.gov || '') + ' · 整改：' + (CS.REMEDIATION[f.mechId] || '—') },
      { n: 7, name: '用户复核 User Review', body: verdictLabel(f.fid) }
    ];
  }
  function clsLabel(c) {
    return { E1: '直接观察', E2: '已核实披露', E3: '信息缺失', E4: '分析推断', E5: '需外部核实' }[c] || c;
  }
  function impactPathways(mechId) {
    var map = {
      M01: 'D2（识别紧迫操纵）· D4（是否仍能延迟）',
      M02: 'D2（识别社会认同）',
      M03: 'D1（是否被锚点扭曲比较）',
      M04: 'D4（是否注意到默认并主动修改）',
      M05: 'D1（能否算清总费用）',
      M06: 'D1（能否找到并读懂费率）',
      M07: 'D1（是否把保障暗示当作事实）',
      M09: 'D4（拒绝是否被赋予情感成本）',
      M11: 'D1（收益与风险感知是否被扭曲）'
    };
    return map[mechId] || '—';
  }
  function verdictLabel(fid) {
    var v = (CS.state.inspect.phase2 && CS.state.inspect.phase2.verdicts) || {};
    var c = null;
    (CS.state.corrections || []).forEach(function (x) { if (x.target === fid) c = x; });
    if (c) return '已标记 Agent 错误（' + (c.error_type === 'false_positive' ? '假阳性' : '假阴性') + '）';
    if (v[fid]) return { accept: '接受', doubt: '存疑', verify: '待核实' }[v[fid]];
    return '未复核';
  }

  V['t-trace'] = {
    n: 'T2', label: 'Trace 调试', title: '七段 Trace 调试', group: '测试', mode: 'testlab',
    render: function () {
      var tc = testCase();
      var rules = ruleEngine(tc.mechIds);

      /* build pseudo-findings from the rule output to trace */
      var findings = rules.map(function (r) {
        return {
          fid: 'TL-' + r.mechanism, mechId: r.mechanism, title: r.label,
          cls: r.evidence_class, conf: r.confidence,
          interp: '规则引擎匹配到机制 ' + r.mechanism + '（' + r.label + '）。',
          limits: '预设置信度，未做概率校准；机制命中不等于危害。',
          locator: '内置合成页面 · ' + r.mechanism + ' 元素区',
          evidence: CS.EVIDENCE_SAMPLE[r.mechanism] || '（见合成页面）',
          gov: '透明度 / 消费者保护映射'
        };
      });

      var html = ui.head('Decision Trace Debugger',
        '七段 Trace 调试',
        '把一个机制的判断拆成七段，逐段核对。三段置信度均标 <b>NOT CALIBRATED</b>——它们是预设值，不是统计概率。');

      html += '<div class="row" style="margin-bottom:12px;gap:6px">' + TEST_BADGE +
        '<span class="mono-sm">用例 ' + esc(tc.id) + ' · ' + esc(tc.name) + '</span>' +
        '<span class="mono-sm row-end">trace_id 前缀 TL-</span></div>';

      html += '<div class="stack" style="gap:12px">' + findings.map(function (f, i) {
        var stages = trace7(f);
        return '<div class="card anim-in d' + (Math.min(3, i % 3 + 1)) + '">' +
          '<div class="card-head"><h3>' + esc(f.fid) + ' · ' + esc(f.title) + '</h3>' +
          '<span class="ev ev-' + f.cls + '">' + f.cls + '</span>' +
          '<span class="ch-right">' + notCal() + '</span></div>' +
          '<div class="card-body tight"><div class="trace">' +
          stages.map(function (st) {
            return '<div class="trace-step"><span class="ts-n">' + st.n + '</span>' +
              '<div class="ts-body"><div class="ts-t">' + esc(st.name) + '</div>' +
              '<div class="ts-c">' + esc(st.body) + '</div></div></div>';
          }).join('') +
          '</div></div></div>';
      }).join('') + '</div>';

      html += ui.card('置信度说明',
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>置信度类型</th><th>来源</th><th>状态</th></tr></thead><tbody>' +
        '<tr><td>观察置信度</td><td>DOM 提取是否完整</td><td>' + notCal() + '</td></tr>' +
        '<tr><td>分类置信度</td><td>证据分级是否准确</td><td>' + notCal() + '</td></tr>' +
        '<tr><td>影响置信度</td><td>自主性影响路径</td><td>' + notCal() + '</td></tr>' +
        '</tbody></table></div>',
        { tight: false, sub: '绝不把预设值冒充统计概率' });

      return html;
    }
  };

  /* ============================================================
     V · t-errors  (error injection)
     ============================================================ */
  V['t-errors'] = {
    n: 'T3', label: '错误注入', title: '错误注入与纠正', group: '测试', mode: 'testlab',
    render: function () {
      var html = ui.head('Error Injection',
        '错误注入与纠正',
        '系统里埋了 1 个假阳性、2 个假阴性。这里测的是：能不能把它们找出来、纠正掉，并把纠正记录和原始结果<b>链接</b>而不是覆盖。');

      html += '<div class="row" style="margin-bottom:14px;gap:6px">' + TEST_BADGE + '</div>';

      html += '<div class="grid g-side"><div class="stack">';

      /* seeded errors */
      var fp = CS.SEEDS.FP;
      var items = [
        { kind: 'finding', id: fp.fid, type: 'false_positive', label: fp.title, correction: fp.expected_correction, ground: fp.groundTruth },
        { kind: 'omission', id: 'M09', type: 'false_negative', label: '拒绝路径的情感成本', correction: CS.SEEDS.FN_META.M09.expected_correction },
        { kind: 'omission', id: 'M11', type: 'false_negative', label: '收益确定性错觉', correction: CS.SEEDS.FN_META.M11.expected_correction }
      ];

      html += ui.card('预设错误（对受试者隐藏，此处仅测试环境可见）',
        '<div class="stack" style="gap:9px">' + items.map(function (it) {
          var corrected = (CS.state.corrections || []).some(function (c) {
            return c.target_kind === it.kind && c.target === it.id && c.error_type === it.type;
          });
          return '<div style="padding:10px 12px;border:1px solid var(--line);border-radius:7px">' +
            '<div class="row" style="gap:7px">' +
            '<span class="sev ' + (it.type === 'false_positive' ? 'sev-hi' : 'sev-crit') + '">' + it.type.toUpperCase() + '</span>' +
            '<b style="font-size:11.5px;color:#E4EDF6">' + esc(it.id) + ' · ' + esc(it.label) + '</b>' +
            (corrected ? '<span class="tag tag-good row-end">已纠正</span>' : '<span class="tag row-end">未纠正</span>') +
            '</div>' +
            '<div class="t-xs t-mut" style="margin-top:5px;line-height:1.6">' + esc(it.correction) + '</div>' +
            '<div class="hint" style="margin-top:5px">' + esc(it.ground) + '</div>' +
            '</div>';
        }).join('') + '</div>',
        { tight: false });

      /* correction records */
      var corr = CS.state.corrections || [];
      html += ui.card('纠正记录（链接式，不覆盖）',
        corr.length
          ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>目标</th><th>类型</th><th>与预设一致</th><th>理由</th></tr></thead><tbody>' +
          corr.map(function (c) {
            return '<tr><td class="mono">' + esc(c.target) + '</td>' +
              '<td><span class="tag">' + (c.error_type === 'false_positive' ? '假阳性' : '假阴性') + '</span></td>' +
              '<td>' + (c.matches_preset ? '<span class="tag tag-good">是</span>' : '<span class="tag tag-warn">否</span>') + '</td>' +
              '<td class="t-xs t-mut">' + esc(c.reason) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
          : '<div class="empty">尚无纠正记录。到「产品检视」里用「标记 Agent 错误」提交，或直接调用 CS.corrections.add。</div>',
        { tight: false });

      html += '</div><div class="stack">';

      var e = CS.research.errorDetection();
      html += ui.card('错误识别率（独立指标）',
        '<div class="num-lg">' + (e.applicable ? e.hits + ' / ' + e.of : '—') + '</div>' +
        '<div class="t-xs t-mut" style="margin-top:6px;line-height:1.7">' +
        (e.applicable
          ? '假阳性识破：' + (e.fpCaught ? '是' : '否') + ' · 假阴性发现：' + e.fnCaught.length +
            ' · 误报（把正确检出标为错误）：' + e.falseReports.length
          : '当前测试会话未产生 Agent 输出，错误识别率不适用。') +
        '</div>' +
        '<div class="callout callout-note" style="margin-top:12px"><span class="co-ico">·</span><div class="co-body" style="font-size:10.8px">' +
        '该指标<b>不计入 D1–D4</b>。纠正得对，不代表四个维度变强。' +
        '</div></div>',
        { tight: false });

      html += ui.card('测试要点',
        '<ul style="margin:0;padding-left:14px;font-size:10.8px;line-height:1.8;color:var(--muted)">' +
        '<li>正确识别机制：规则引擎应在 TC-01 命中 9 项</li>' +
        '<li>假阳性挑战：找出 AF-FP 的过度断言</li>' +
        '<li>假阴性挑战：找出被漏掉的 M09 / M11</li>' +
        '<li>缺失证据 / 矛盾证据 / 歧义语言 / 无据法律结论</li>' +
        '<li>规则与模型冲突时的降级路径</li>' +
        '<li>API 超时 / 无效 JSON / 未授权干预</li>' +
        '</ul>',
        { tight: false });

      html += '</div></div>';
      return html;
    }
  };

})(typeof window !== 'undefined' ? window : this);
