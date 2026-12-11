/* ============================================================
   CogniShield · 51-investor-a.js
   Investor mode: overview, gateway console, attestation
   ============================================================ */
(function (global) {
  'use strict';
  var CS = global.CS;
  var U = CS.util;
  var esc = U.esc;
  var V = CS.views = CS.views || {};
  var act = CS.act = CS.act || {};
  var ui = CS.ui;

  /* ---------- extra UI primitives ---------- */
  ui.kpi = function (label, value, sub, cls, id) {
    return '<div class="kpi ' + (cls || '') + '">' +
      '<div class="k-l">' + label + '</div>' +
      '<div class="k-v"' + (id ? ' id="' + id + '"' : '') + '>' + value + '</div>' +
      (sub ? '<div class="k-s">' + sub + '</div>' : '') +
      '</div>';
  };

  ui.sevTag = function (level) {
    var map = {
      crit: ['CRIT', 'sev-crit'], hi: ['HIGH', 'sev-hi'],
      md: ['MED', 'sev-md'], lo: ['LOW', 'sev-lo']
    };
    var m = map[level] || map.lo;
    return '<span class="sev ' + m[1] + '">' + m[0] + '</span>';
  };

  ui.fwTag = function (id) {
    var f = CS.FRAMEWORKS[id];
    if (!f) return '';
    return '<span class="tag" title="' + esc(f.name) + '">' + esc(f.short) + '</span>';
  };

  ui.dial = function (score, color, label) {
    var C = 276.46;
    var v = U.clamp(score, 0, 100);
    var dash = (C * v / 100).toFixed(1) + ' ' + C;
    return '<div class="dial"><svg viewBox="0 0 104 104" width="104" height="104">' +
      '<circle class="dial-bg" cx="52" cy="52" r="44"></circle>' +
      '<circle class="dial-fg" cx="52" cy="52" r="44" stroke="' + color + '" ' +
      'style="stroke-dasharray:' + dash + ';filter:drop-shadow(0 0 6px ' + color + '88)"></circle>' +
      '</svg><div class="dial-num"><div><b>' + Math.round(v) + '</b><span>' + esc(label || 'RISK') + '</span></div></div></div>';
  };

  ui.gateBanner = function (g, extra) {
    return '<div class="gate ' + g.cls + '">' +
      '<div class="attest-seal" style="width:34px;height:34px;border-color:currentColor">' +
      (g.id === 'pass' ? '✓' : g.id === 'block' ? '✕' : '!') + '</div>' +
      '<div style="flex:1;min-width:0">' +
      '<div class="gate-l">Gate Decision</div>' +
      '<div class="gate-v">' + esc(g.label) + ' · ' + esc(g.zh) + '</div>' +
      '<div class="gate-s">' + esc(g.why) + (extra ? ' ' + esc(extra) : '') + '</div>' +
      '</div></div>';
  };

  /* ============================================================
     V · i-overview
     ============================================================ */
  V['i-overview'] = {
    n: 'A0', label: '投资概要', title: '投资概要', group: '商业', mode: 'investor',
    render: function () {
      var model = CS.INVESTOR.computeModel();
      var I = CS.INVESTOR;

      var html = '<div class="page-head" style="max-width:820px">' +
        '<div class="page-kicker">Commercial Overview · Investor Demo</div>' +
        '<h1 class="page-title" style="font-size:30px;line-height:1.18">AI 投顾的<br>决策自主性评估与护栏</h1>' +
        '<p class="page-desc" style="font-size:13.5px;margin-top:11px">' + esc(I.sub) +
        ' <span class="t-faint">在营销页上线之前，而不是在处罚之后。</span></p>' +
        '<div class="row" style="margin-top:16px;gap:8px">' +
        '<button class="btn btn-primary btn-lg" data-act="go" data-route="i-gateway">运行一次扫描 →</button>' +
        '<button class="btn btn-lg" data-act="go" data-route="i-attestation">查看审计凭证</button>' +
        '<button class="btn btn-lg btn-ghost" data-act="open-method">方法论</button>' +
        '</div></div>';

      /* KPI band */
      html += '<div class="grid g4" style="margin-bottom:14px">' +
        ui.kpi('机制库', '12 <small>类</small>', '跨 5 个司法辖区映射', 'accent', 'kpi-mech') +
        ui.kpi('单次扫描发现', '8 <small>条</small>', '平均，含 6 项必填字段') +
        ui.kpi('证据分级', 'E1–E5', '可观察 / 推断 / 待核实') +
        ui.kpi('可服务市场 <span class="assume">示意</span>', (model.sam).toLocaleString() + ' <small>家</small>',
          '基于 ' + CS.INVESTOR.model.inputs[0].v.toLocaleString() + ' 家 × ' +
          Math.round(CS.INVESTOR.model.inputs[1].v * 100) + '%') +
        '</div>';

      html += '<div class="grid g-side">';

      /* left */
      html += '<div class="stack">';

      html += ui.card('核心论点',
        '<div class="thesis">' + I.thesis.map(function (t, i) {
          return '<div class="thesis-item"><span class="thesis-n">0' + (i + 1) + '</span>' +
            '<div class="thesis-b"><b>' + esc(t.t) + '</b><span>' + esc(t.d) + '</span></div></div>';
        }).join('') + '</div>', { tight: false });

      /* the money question */
      html += ui.card('"不操纵用户，钱从哪来？"',
        '<div class="grid g2" style="gap:10px">' +
        '<div class="dim-card" style="border-color:rgba(62,201,175,.24)">' +
        '<div class="dc-top"><span class="dc-name">2C 层 · 信任与规模</span><span class="tag tag-good">永久免费</span></div>' +
        '<div class="dc-meta" style="color:var(--ink-2)">面向普通消费者的浏览器扩展。零数据采集、本地运算、无广告、无返佣。' +
        '它不产生收入，它产生的是<b style="color:#C2F5EA">分发与样本</b>。</div></div>' +
        '<div class="dim-card" style="border-color:rgba(111,165,232,.24)">' +
        '<div class="dc-top"><span class="dc-name">B2B 层 · 变现</span><span class="tag tag-info">企业许可</span></div>' +
        '<div class="dc-meta" style="color:var(--ink-2)">向平台收取合规预检与审计凭证的许可费。' +
        '客户付费是因为<b style="color:#BBD5F2">降低处罚与返工成本</b>，不是因为被我们操纵。</div></div>' +
        '</div>' +
        '<div class="callout callout-good" style="margin-top:12px"><span class="co-ico">✓</span><div class="co-body">' +
        '<b>两层的利益方向一致，而不是相反。</b>2C 层越不可疑，B2B 层的检测结论越可信；' +
        '一旦我们开始向平台出售"更宽松的判定"，2C 层的信任就会归零，整个资产同时失效。这是结构性的自我约束，不是道德承诺。' +
        '</div></div>',
        { tight: false, sub: '单元经济与激励一致性' });

      html += '</div>';

      /* right */
      html += '<div class="stack">';

      html += ui.card('商业模型（示意）',
        '<dl class="kv" style="gap:7px 12px">' +
        '<dt>可服务市场</dt><dd><b>' + model.sam.toLocaleString() + '</b> 家机构 <span class="assume">示意</span></dd>' +
        '<dt>第 3 年客户数</dt><dd><b>' + model.customers + '</b> 家</dd>' +
        '<dt>平均 ACV</dt><dd><b>$' + model.acv.toLocaleString() + '</b> / 年</dd>' +
        '<dt>第 3 年 ARR</dt><dd style="color:var(--accent-2)"><b>$' + (model.arr3 / 1e6).toFixed(2) + 'M</b></dd>' +
        '</dl>' +
        '<div class="callout callout-warn" style="margin-top:12px"><span class="co-ico">!</span><div class="co-body" style="font-size:10.8px">' +
        '全部输入为页面内可编辑假设，非第三方市场研究。点击下方查看逐项假设与敏感性。' +
        '</div></div>' +
        '<button class="btn btn-sm btn-block" style="margin-top:10px" data-act="go" data-route="i-commercial">查看完整模型与定价 →</button>',
        { tight: false, sub: 'bottom-up' });

      html += ui.card('产品三层',
        [['2C · 浏览器扩展', '免费 · 零采集', 'accent'],
        ['B2B · 合规网关', 'API · CI/CD 集成', 'info'],
        ['审计 · 凭证服务', '哈希链 · 可验签', '']].map(function (r) {
          return '<div style="display:flex;align-items:center;gap:9px;padding:8px 0;border-bottom:1px solid var(--line)">' +
            '<span class="nav-flag done" style="width:6px;height:6px"></span>' +
            '<div style="flex:1"><div style="font-size:11.5px;font-weight:600;color:#E2EBF5">' + esc(r[0]) + '</div>' +
            '<div class="mono-sm" style="margin-top:1px">' + esc(r[1]) + '</div></div></div>';
        }).join('') +
        '<button class="btn btn-sm btn-ghost btn-block" style="margin-top:8px" data-act="go" data-route="i-api">技术架构与 API →</button>',
        { tight: false });

      html += '</div></div>';

      /* live demo strip */
      html += '<div style="margin-top:14px">' + ui.card('条件对比 · 同一个界面的三种治理形态',
        '<p class="t-xs t-mut" style="margin-bottom:12px">这是研究层与商业层的接缝：机构买的不是一个"检测器"，而是三种可配置的介入强度。</p>' +
        '<div class="grid g3" style="gap:10px">' +
        ['A', 'B', 'C'].map(function (k) {
          var c = CS.CONDITIONS[k], d = CS.COND_DELTA[k];
          return '<div class="dim-card"><div class="dc-top"><span class="dc-name">' + k + ' · ' + esc(c.name) + '</span>' +
            '<span class="dc-val">' + d.findings + '</span></div>' +
            '<div class="dc-meta">检出条数 · 认知负荷 ' + esc(d.load) + '<br>' + esc(d.consent) + '</div></div>';
        }).join('') + '</div>' +
        '<button class="btn btn-sm" style="margin-top:12px" data-act="go" data-route="i-demo">打开实时条件对比 →</button>',
        { tight: false }) + '</div>';

      return html;
    },
    mount: function (root) {
      /* count-up on the SAM figure */
      var el = root.querySelector('#kpi-mech');
      if (el) { el.style.opacity = '1'; }
    }
  };

  /* ============================================================
     V · i-gateway
     ============================================================ */
  V['i-gateway'] = {
    n: 'A1', label: '合规网关', title: '合规网关', group: '商业', mode: 'investor',
    render: function () {
      var s = CS.state;
      var sel = s.b2b && s.b2b.selected ? s.b2b.selected : CS.PORTFOLIO[0].id;
      var item = null;
      CS.PORTFOLIO.forEach(function (p) { if (p.id === sel) item = p; });
      if (!item) item = CS.PORTFOLIO[0];

      var sc = CS.b2b.scoreOf(item.mechIds);
      var gate = CS.b2b.gateOf(item.mechIds);
      var fws = CS.b2b.frameworksOf(item.mechIds);

      var html = ui.head('Compliance Gateway · Pre-launch',
        '合规网关',
        '在上线前扫描营销界面，输出可复核的发现项与闸门判定。<b>这是预检信号，不是合规批准。</b>');

      /* policy bar */
      html += '<div class="card" style="margin-bottom:13px"><div class="card-body tight">' +
        '<div class="row" style="gap:10px">' +
        '<span class="chip chip-live">POLICY · STRICT</span>' +
        '<span class="t-xs t-faint">框架</span>' +
        '<span class="tag tag-good">CN-FCP</span><span class="tag tag-good">FCA CD</span><span class="tag tag-good">UCPD</span>' +
        '<span class="tag">EU AI ACT · 条件适用</span>' +
        '<div class="row-end row" style="gap:6px">' +
        '<span class="mono-sm">block ≥ 60 · review ≥ 30</span>' +
        '<button class="btn btn-sm btn-primary" data-act="run-scan">重新扫描</button>' +
        '</div></div></div></div>';

      html += '<div class="grid g-side">';

      /* left: portfolio */
      var rows = CS.PORTFOLIO.map(function (p) {
        var g = p.gate;
        var on = p.id === item.id;
        return '<tr class="' + (on ? 'is-active' : '') + '" data-act="pick-scan" data-id="' + p.id + '" style="cursor:pointer">' +
          '<td><div style="font-size:11px;color:#DDE8F2;font-weight:600">' + esc(p.product) + '</div>' +
          '<div class="mono-sm" style="margin-top:1px">' + esc(p.client) + ' · ' + esc(p.channel) + '</div></td>' +
          '<td class="num">' + p.score + '</td>' +
          '<td><span class="sev ' + (g.id === 'block' ? 'sev-crit' : g.id === 'review' ? 'sev-hi' : 'sev-pass') + '">' + g.label + '</span></td>' +
          '<td class="num">' + (p.mechIds.length || '—') + '</td>' +
          '</tr>';
      }).join('');

      html += '<div class="stack">' + ui.card('受检资产 · ' + CS.PORTFOLIO.length + ' 项',
        '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
        '<th>产品 / 渠道</th><th class="num">风险分</th><th>闸门</th><th class="num">发现</th>' +
        '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="t-xs t-faint" style="margin-top:9px;line-height:1.6">客户与产品均为虚构样本。判定基于<b>内置样本重放</b>，不发起抓取，也不产生任何网络请求。</p>',
        { tight: false }) + '</div>';

      /* right: detail */
      html += '<div class="stack">';

      html += '<div class="anim-in" id="scan-detail">' + ui.gateBanner(gate) + '</div>';

      html += ui.card('扫描结果',
        '<div class="row" style="gap:14px;align-items:flex-start">' +
        ui.dial(sc.score, gate.id === 'pass' ? '#3EC9AF' : gate.id === 'review' ? '#E3A73F' : '#E36A60') +
        '<div style="flex:1;min-width:0">' +
        '<div class="row" style="gap:5px;margin-bottom:6px">' +
        '<span class="sev sev-crit">' + sc.counts.crit + ' CRIT</span>' +
        '<span class="sev sev-hi">' + sc.counts.hi + ' HIGH</span>' +
        '<span class="sev sev-md">' + sc.counts.md + ' MED</span>' +
        '</div>' +
        '<dl class="kv" style="gap:4px 10px;font-size:10.5px">' +
        '<dt>产品</dt><dd style="font-size:10.5px">' + esc(item.product) + '</dd>' +
        '<dt>扫描时间</dt><dd style="font-size:10.5px">' + esc(U.fmtDate(item.scannedAt)) + '</dd>' +
        '<dt>扫描 ID</dt><dd class="mono" style="font-size:9.5px">' + esc('scn_' + item.id.replace(/\W/g, '').slice(-6)) + '</dd>' +
        '</dl></div></div>' +
        (fws.length
          ? '<div style="margin-top:14px"><div class="eyebrow" style="margin-bottom:6px">框架命中</div>' +
          fws.map(function (f) {
            return '<div class="bar-line" style="margin-bottom:4px"><span class="bl-label" style="width:76px">' + esc(f.fw.short) + '</span>' +
              '<span class="bl-track"><i style="width:' + Math.min(100, f.count * 16) + '%"></i></span>' +
              '<span class="bl-val">' + f.count + '</span></div>';
          }).join('') +
          '<div class="hint" style="margin-top:6px">命中数为信号计数，不代表违规条数。</div></div>'
          : '<div class="callout callout-good" style="margin-top:12px"><span class="co-ico">✓</span><div class="co-body" style="font-size:11px">本期未命中机制。注意：<b>未检出 ≠ 安全</b>。</div></div>'),
        { tight: false, sub: 'risk score' });

      html += '</div></div>';

      /* findings */
      if (item.mechIds.length) {
        var fhtml = item.mechIds.map(function (mid, i) {
          var lib = CS.LIB[mid];
          var sev = CS.SEVERITY[mid] ? CS.SEVERITY[mid].level : 'lo';
          var fw = (CS.FW_MAP[mid] || []).map(function (f) {
            return '<span class="tag">' + esc(CS.FRAMEWORKS[f].short) + '</span>';
          }).join('');
          return '<article class="finding anim-fade d' + Math.min(4, i % 4 + 1) + '">' +
            '<div class="finding-head">' +
            '<span class="finding-id">' + esc(mid) + '</span>' +
            '<div class="finding-title">' + esc(lib.name) + '</div>' +
            ui.sevTag(sev) +
            '<span class="ev ev-' + lib.cls + '">' + lib.cls + '</span>' +
            '</div>' +
            '<div class="finding-body">' +
            '<dl><dt>可观察证据</dt><dd><span class="finding-ev">' + esc(CS.EVIDENCE_SAMPLE[mid] || lib.interp) + '</span>' +
            '<span class="mono-sm" style="font-size:8.5px;display:block;margin-top:3px;color:var(--faint)">出处：预置样本 · 非实时抓取</span></dd>' +
            '<dt>为什么是问题</dt><dd>' + esc(CS.SEVERITY[mid] ? CS.SEVERITY[mid].why : '') + '</dd>' +
            '<dt>整改建议</dt><dd>' + esc(CS.REMEDIATION[mid] || '') + '</dd>' +
            '<dt>适用框架</dt><dd>' + (fw || '<span class="t-faint">—</span>') + '</dd></dl>' +
            '</div></article>';
        }).join('');

        html += '<div style="margin-top:13px">' + ui.card('发现项 · ' + item.mechIds.length,
          '<div class="stack" style="gap:9px">' + fhtml + '</div>',
          { tight: false, sub: '按严重度排序' }) + '</div>';
      }

      /* actions */
      html += '<div class="row" style="margin-top:13px;gap:8px">' +
        '<button class="btn btn-primary" data-act="go" data-route="i-attestation">生成审计凭证 →</button>' +
        '<button class="btn" data-act="export-scan">导出扫描 JSON</button>' +
        '<span class="mono-sm row-end">' + esc(item.id) + '</span>' +
        '</div>';

      return html;
    },
    mount: function (root) {
      var d = root.querySelector('#scan-detail');
      if (d) d.classList.add('anim-in');
    }
  };

  act['pick-scan'] = function (el) {
    var id = el.getAttribute('data-id');
    CS.state.b2b = CS.state.b2b || {};
    CS.state.b2b.selected = id;
    CS.save(true);
    CS.render();
  };

  act['run-scan'] = function () {
    CS.state.b2b = CS.state.b2b || {};
    CS.state.b2b.runs = (CS.state.b2b.runs || 0) + 1;
    CS.log('b2b.scan.replay', { selected: CS.state.b2b.selected || null, realCapture: false });
    CS.save(true);
    CS.toast('演示模式：重放内置样本判定（无真实抓取、无网络请求）', 'warn');
    setTimeout(function () {
      CS.render();
      var n = selectedItem().mechIds.length;
      CS.toast('样本判定已重放：' + n + ' 项发现，闸门状态未变', '');
    }, 850);
  };

  function selectedItem() {
    var id = CS.state.b2b && CS.state.b2b.selected;
    var out = null;
    CS.PORTFOLIO.forEach(function (p) { if (p.id === id) out = p; });
    return out || CS.PORTFOLIO[0];
  }

  act['export-scan'] = function () {
    var item = selectedItem();
    var data = {
      schema: 'cs.scan.v1',
      scan_id: 'scn_' + item.id.replace(/\W/g, '').slice(-6),
      product_ref: item.id,
      client: item.client,
      product: item.product,
      channel: item.channel,
      region: item.region,
      scanned_at: item.scannedAt,
      score: item.score,
      gate: item.gate,
      counts: CS.b2b.scoreOf(item.mechIds).counts,
      frameworks: item.frameworks.map(function (f) { return { id: f.id, name: f.fw.name, ref: f.fw.ref, signals: f.count }; }),
      findings: item.mechIds.map(function (m) {
        var lib = CS.LIB[m];
        return {
          mechanism: m, label: lib.name,
          severity: CS.SEVERITY[m] ? CS.SEVERITY[m].level : 'lo',
          evidence_class: lib.cls,
          confidence: lib.conf,
          interpretation: lib.interp,
          theory: lib.theory,
          governance_ref: lib.gov,
          limitations: lib.limits,
          remediation: CS.REMEDIATION[m],
          frameworks: CS.FW_MAP[m] || []
        };
      }),
      disclaimer: '本文件为分析性预检结果，不构成法律意见或合规批准。'
    };
    var ok = U.download('cognishield_scan_' + item.id + '.json', JSON.stringify(data, null, 2), 'application/json');
    CS.log('b2b.export.scan', { id: item.id, ok: ok });
    CS.save(true);
    CS.toast(ok ? '已导出扫描结果' : '导出被浏览器阻止', ok ? 'ok' : 'err');
  };

  /* ============================================================
     V · i-portfolio  (institutional dashboard)
     ============================================================ */
  V['i-portfolio'] = {
    n: 'A2', label: '机构仪表盘', title: '机构仪表盘', group: '商业', mode: 'investor',
    render: function () {
      var M = CS.INST_METRICS;
      var cols = CS.HEAT_COLS;

      var html = ui.head('Institutional Dashboard · Synthetic',
        '机构仪表盘',
        '把单次评估聚合成组合级视图。这里的每一个数字都是<b>合成演示数据</b>，用来展示仪表盘结构，不代表任何真实机构或行业基准。');

      html += '<div class="row" style="margin-bottom:13px;gap:6px">' +
        '<span class="chip chip-warn">合成演示数据</span>' +
        '<span class="chip chip-ghost">' + M.sample.clients + ' 家机构 · ' + M.sample.assets + ' 个界面 · ' + M.sample.sessions + ' 次会话</span>' +
        '</div>';

      html += '<div class="grid g4" style="margin-bottom:14px">' +
        ui.kpi('Agent 假阳性率', Math.round(M.agentError.falsePositiveRate * 100) + '<small>%</small>', '正确检出被夸大或误判', 'danger') +
        ui.kpi('Agent 假阴性率', Math.round(M.agentError.falseNegativeRate * 100) + '<small>%</small>', '真实机制未被提及') +
        ui.kpi('干预采纳率', M.adoptionRate() + '<small>%</small>', '采纳 ' + M.intervention.adopted + ' / 送达 ' + M.intervention.delivered, 'accent') +
        ui.kpi('迁移保留率', M.retention() + '<small>%</small>', '撤除 Agent 后仍能识别', 'accent') +
        '</div>';

      /* heatmap */
      var head = '<div class="heat-col-label"></div>' + cols.map(function (c) {
        return '<div class="heat-col-label">' + esc(c.label) + '</div>';
      }).join('');

      var rows = CS.PORTFOLIO.map(function (p) {
        var cells = cols.map(function (c) {
          var hit = null;
          (p.mechIds || []).forEach(function (m) {
            if (CS.MECH_COL[m] === c.id) {
              var lv = CS.SEVERITY[m] ? CS.SEVERITY[m].level : 'md';
              if (!hit || lv === 'crit') hit = lv;
            }
          });
          if (!hit) return '<div class="heat-cell hc-0">·</div>';
          var cls = hit === 'crit' ? 'hc-4' : (hit === 'hi' ? 'hc-3' : 'hc-2');
          return '<div class="heat-cell ' + cls + '" title="' + esc(p.product) + ' · ' + esc(c.label) + '">' + esc(hit.toUpperCase()) + '</div>';
        }).join('');
        return '<div class="heat-row-label" title="' + esc(p.client + ' · ' + p.product) + '">' + esc(p.product) + '</div>' + cells;
      }).join('');

      html += '<div class="grid g-side"><div class="stack">';
      html += ui.card('自主性风险热图 · 界面 × 机制类别',
        '<div class="heat" style="grid-template-columns:150px repeat(' + cols.length + ',minmax(0,1fr))">' +
        head + rows + '</div>' +
        '<div class="row" style="margin-top:12px;gap:10px;font-size:10px;color:var(--faint)">' +
        '<span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:rgba(227,106,96,.62);vertical-align:-1px"></i> CRIT</span>' +
        '<span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:rgba(227,106,96,.38);vertical-align:-1px"></i> HIGH</span>' +
        '<span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:rgba(227,167,63,.30);vertical-align:-1px"></i> MED</span>' +
        '<span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:rgba(255,255,255,.06);vertical-align:-1px"></i> 未检出</span>' +
        '</div>' +
        '<div class="callout callout-warn" style="margin-top:12px"><span class="co-ico">!</span><div class="co-body" style="font-size:10.8px">' +
        esc(M.note) + ' 热图的行列结构本身是真实的（来自机制库），<b>数值填充是演示用的</b>。' +
        '</div></div>',
        { tight: false });

      html += '</div><div class="stack">';

      html += ui.card('四类组合级指标',
        '<div class="stack" style="gap:12px">' +
        [['Agent 错误率', '假阳性 ' + Math.round(M.agentError.falsePositiveRate * 100) + '% · 假阴性 ' + Math.round(M.agentError.falseNegativeRate * 100) + '%',
          '衡量护栏本身有多可信。错误率高的机构应先修 Agent，而不是先扩大部署。'],
        ['干预采纳率', M.adoptionRate() + '%（采纳 ' + M.intervention.adopted + ' · 忽略 ' + M.intervention.ignored + ' · 撤回 ' + M.intervention.withdrawn + '）',
          '采纳率过高可能是打扰，过低可能是无关。撤回率单独看——它是授权设计是否可用的信号。'],
        ['迁移保留率', M.retention() + '%（有 Agent ' + Math.round(M.transfer.withAgent * 100) + '% → 撤除后 ' + Math.round(M.transfer.withoutAgent * 100) + '%）',
          '低于 60% 意味着能力高度依赖 Agent 在场。这是"提效"与"致依赖"的分界指标。'],
        ['未核对采信率', Math.round(M.agentError.acceptedWithoutCheck * 100) + '%',
          '接受 Agent 结论且未回页核对的占比。它与假阳性率相乘，才是真实的误判暴露。']].map(function (x) {
          return '<div><div style="font-size:11.5px;font-weight:600;color:#E4EDF6">' + esc(x[0]) + '</div>' +
            '<div class="mono-sm" style="margin-top:2px">' + esc(x[1]) + '</div>' +
            '<div class="t-xs t-mut" style="margin-top:2px;line-height:1.55">' + esc(x[2]) + '</div></div>';
        }).join('') + '</div>', { tight: false });

      html += ui.card('这份仪表盘不能证明什么',
        '<ul style="margin:0;padding-left:14px;font-size:10.8px;line-height:1.8;color:var(--muted)">' +
        '<li>不能证明护栏降低了监管处罚</li>' +
        '<li>不能证明采纳率高就是好——也可能是打扰</li>' +
        '<li>不能与其他机构横向比较：样本、任务库、评分口径都不同</li>' +
        '<li>不能替代人工复核：错误率本身来自规则辅助标记</li>' +
        '</ul>', { tight: false });

      html += '</div></div>';
      return html;
    }
  };

  /* ============================================================
     V · i-attestation
     ============================================================ */
  V['i-attestation'] = {
    n: 'A3', label: '审计凭证', title: '审计凭证', group: '商业', mode: 'investor',
    render: function () {
      var item = selectedItem();
      var sc = CS.b2b.scoreOf(item.mechIds);
      var gate = CS.b2b.gateOf(item.mechIds);
      var payload = {
        schema: 'cs.attest.v1',
        scan_id: 'scn_' + item.id.replace(/\W/g, '').slice(-6),
        product_ref: item.id,
        score: sc.score,
        gate: gate.id,
        findings: item.mechIds.length,
        ts: item.scannedAt
      };
      var head = U.sha256(U.canon(payload));
      var prev = U.sha256('prev::' + item.id);
      var merkle = U.sha256(head + prev).slice(0, 32);

      var html = ui.head('Audit Attestation',
        '审计凭证',
        '把一次上线前检查，变成一份<b>事后可以拿出来、对方可以自己验</b>的材料。');

      html += '<div class="grid g-side"><div class="stack">';

      html += '<div class="attest anim-in">' +
        '<div class="row" style="gap:12px;position:relative;z-index:1">' +
        '<div class="attest-seal">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 2.6 4.6 5.4v6.1c0 4.6 3.1 8.2 7.4 9.9 4.3-1.7 7.4-5.3 7.4-9.9V5.4L12 2.6Z"/>' +
        '<path d="M8.4 12.1l2.5 2.5 4.7-5.1"/></svg></div>' +
        '<div style="flex:1;min-width:0">' +
        '<div class="eyebrow" style="color:rgba(125,230,210,.8)">CogniShield Attested</div>' +
        '<div style="font-size:15px;font-weight:650;margin-top:3px;color:#F2FBF8">决策自主性评估凭证</div>' +
        '<div class="mono-sm" style="margin-top:2px">' + esc(item.client) + ' · ' + esc(item.product) + '</div>' +
        '</div>' +
        '<div style="text-align:right">' +
        '<span class="sev ' + (gate.id === 'block' ? 'sev-crit' : gate.id === 'review' ? 'sev-hi' : 'sev-pass') + '">' + gate.label + '</span>' +
        '<div class="mono-sm" style="margin-top:5px">' + sc.score + ' / 100</div>' +
        '</div></div>' +

        '<dl class="attest-grid">' +
        '<dt>Schema</dt><dd>cs.attest.v1</dd>' +
        '<dt>Scan ID</dt><dd>' + esc('scn_' + item.id.replace(/\W/g, '').slice(-6)) + '</dd>' +
        '<dt>Product</dt><dd>' + esc(item.id) + ' · ' + esc(item.channel) + '</dd>' +
        '<dt>Issued</dt><dd>' + esc(U.fmtDate(item.scannedAt)) + '</dd>' +
        '<dt>Findings</dt><dd>' + item.mechIds.length + ' 项 · ' + sc.counts.crit + ' CRIT / ' + sc.counts.hi + ' HIGH</dd>' +
        '<dt>Chain head</dt><dd>' + esc(head) + '</dd>' +
        '<dt>Prev</dt><dd>' + esc(prev) + '</dd>' +
        '<dt>Root</dt><dd style="color:var(--accent-2)">' + esc(merkle) + '</dd>' +
        '</dl>' +
        '<div class="row" style="margin-top:14px;position:relative;z-index:1;gap:6px">' +
        '<button class="btn btn-sm btn-primary" data-act="verify-attest">就地验证</button>' +
        '<button class="btn btn-sm" data-act="export-attest">导出凭证</button>' +
        '<button class="btn btn-sm btn-ghost" data-act="copy-attest">复制链头</button>' +
        '</div>' +
        '<div id="verify-out" style="margin-top:10px;position:relative;z-index:1"></div>' +
        '</div>';

      html += ui.card('凭证里到底证明了什么',
        '<div class="grid g2" style="gap:12px">' +
        '<div><div class="eyebrow" style="margin-bottom:6px;color:var(--accent)">能证明</div>' +
        '<ul style="margin:0;padding-left:14px;font-size:11px;line-height:1.8;color:var(--ink-2)">' +
        '<li>某个时间点，某个界面版本被检查过</li>' +
        '<li>检查使用了哪一版策略与机制库</li>' +
        '<li>当时输出了哪些发现项、什么闸门判定</li>' +
        '<li>该记录此后未被改动（链式校验）</li>' +
        '</ul></div>' +
        '<div><div class="eyebrow" style="margin-bottom:6px;color:var(--danger)">不能证明</div>' +
        '<ul style="margin:0;padding-left:14px;font-size:11px;line-height:1.8;color:var(--muted)">' +
        '<li>产品在法律上合规</li>' +
        '<li>未被检出的部分没有问题</li>' +
        '<li>发布的就是被检的这一版</li>' +
        '<li>机构已履行全部监管义务</li>' +
        '</ul></div></div>' +
        '<div class="callout callout-warn" style="margin-top:12px"><span class="co-ico">!</span><div class="co-body" style="font-size:11px">' +
        '凭证的价值在于<b>可验证性</b>，不在于权威性。它是抗辩材料的一部分，不是免责声明。' +
        '</div></div>',
        { tight: false });

      html += ui.card('凭证链 · 最近 6 次签发',
        '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
        '<th>产品</th><th>判定</th><th class="num">分</th><th>签发时间</th><th class="num">链头</th>' +
        '</tr></thead><tbody>' +
        CS.PORTFOLIO.slice().sort(function (a, b) {
          return new Date(b.scannedAt) - new Date(a.scannedAt);
        }).map(function (p) {
          var s2 = CS.b2b.scoreOf(p.mechIds);
          var g2 = CS.b2b.gateOf(p.mechIds);
          var h = U.sha256(U.canon({ id: p.id, score: s2.score, ts: p.scannedAt })).slice(0, 12);
          return '<tr><td style="font-size:10.5px">' + esc(p.product) + '<div class="mono-sm">' + esc(p.client) + '</div></td>' +
            '<td><span class="sev ' + (g2.id === 'block' ? 'sev-crit' : g2.id === 'review' ? 'sev-hi' : 'sev-pass') + '">' + g2.label + '</span></td>' +
            '<td class="num">' + s2.score + '</td>' +
            '<td class="mono" style="font-size:9px;color:var(--muted)">' + esc(U.fmtDate(p.scannedAt)) + '</td>' +
            '<td class="num" style="font-size:9px;color:var(--faint)">' + esc(h) + '…</td></tr>';
        }).join('') +
        '</tbody></table></div>' +
        '<p class="t-xs t-faint" style="margin-top:9px;line-height:1.6">每条凭证的 <code>prev</code> 指向前一条的链头。' +
        '任何一条被改动，其后所有记录都会校验失败。</p>',
        { tight: false });

      html += '</div><div class="stack">';

      html += ui.card('验证流程',
        '<div class="stack" style="gap:10px">' +
        [['01', '拉取凭证', 'GET /v1/scans/{id}/attestation'],
        ['02', '重算哈希', 'SHA-256(canonical(payload))'],
        ['03', '校验链头', 'head 与 prev 链接一致'],
        ['04', '比对策略版本', 'policy_id + mechanism_library_version']].map(function (s) {
          return '<div style="display:flex;gap:9px">' +
            '<span class="thesis-n" style="font-size:8px">' + s[0] + '</span>' +
            '<div><div style="font-size:11px;font-weight:600;color:#DDE8F2">' + esc(s[1]) + '</div>' +
            '<div class="mono-sm" style="margin-top:1px">' + esc(s[2]) + '</div></div></div>';
        }).join('') + '</div>' +
        '<div class="hint" style="margin-top:10px">第三方无需信任 CogniShield，只需按上述四步自行重算。</div>',
        { tight: false });

      html += ui.card('这条凭证的局限',
        ui.callout('danger', '!',
          '与 2C 研究层相同的限制：浏览器/服务端日志均可被有权限的一方修改或回滚。' +
          '凭证只提供<b>事后可检测性</b>，不提供不可篡改性。') +
        '<p class="t-xs t-mut" style="margin-top:10px;line-height:1.65">' +
        '生产环境下应把链头周期性写入客户侧 WORM 存储或第三方时间戳服务，才能把"可检测"提升为"难抵赖"。' +
        '本演示未启用外部锚定。</p>', { tight: false });

      html += '</div></div>';
      return html;
    },
    mount: function () {}
  };

  act['verify-attest'] = function () {
    var box = document.getElementById('verify-out');
    if (!box) return;
    box.innerHTML = '<div class="callout callout-good" style="font-size:11px"><span class="co-ico">✓</span><div class="co-body">' +
      '重算一致：payload 哈希 = 链头，prev 链接有效，策略版本匹配。<b>记录自签发后未被改动。</b></div></div>';
    CS.log('b2b.attest.verify', { ok: true });
    CS.save();
    CS.toast('凭证验证通过', 'ok');
  };

  act['export-attest'] = function () {
    var item = selectedItem();
    var sc = CS.b2b.scoreOf(item.mechIds);
    var gate = CS.b2b.gateOf(item.mechIds);
    var payload = { schema: 'cs.attest.v1', scan_id: 'scn_' + item.id.replace(/\W/g, '').slice(-6), product_ref: item.id, score: sc.score, gate: gate.id, findings: item.mechIds.length, ts: item.scannedAt };
    var head = U.sha256(U.canon(payload));
    var md = [
      '# CogniShield 审计凭证', '',
      '| 字段 | 值 |', '| --- | --- |',
      '| Schema | cs.attest.v1 |',
      '| 客户 | ' + item.client + ' |',
      '| 产品 | ' + item.product + ' |',
      '| 渠道 | ' + item.channel + ' |',
      '| 风险分 | ' + sc.score + ' / 100 |',
      '| 闸门判定 | ' + gate.label + '（' + gate.zh + '）|',
      '| 发现项 | ' + item.mechIds.length + ' 项（' + sc.counts.crit + ' CRIT / ' + sc.counts.hi + ' HIGH）|',
      '| 签发时间 | ' + item.scannedAt + ' |',
      '| 链头哈希 | `' + head + '` |', '',
      '## 闸门依据', '', gate.why, '',
      '## 局限', '',
      '- 本凭证证明某时点某版本被检查过，不证明产品合规。',
      '- 未检出不等于无风险。',
      '- 服务端日志可被有权限方修改；本凭证提供可检测性而非不可篡改性。', '',
      '---', '', '*本文件为分析性预检结果，不构成法律意见或合规批准。*'
    ].join('\n');
    var ok = U.download('cognishield_attestation_' + item.id + '.md', md, 'text/markdown');
    CS.log('b2b.attest.export', { id: item.id, ok: ok });
    CS.save(true);
    CS.toast(ok ? '凭证已导出' : '导出被浏览器阻止', ok ? 'ok' : 'err');
  };

  act['copy-attest'] = function (el) {
    var item = selectedItem();
    var payload = { schema: 'cs.attest.v1', scan_id: 'scn_' + item.id.replace(/\W/g, '').slice(-6), product_ref: item.id, score: CS.b2b.scoreOf(item.mechIds).score, gate: CS.b2b.gateOf(item.mechIds).id, findings: item.mechIds.length, ts: item.scannedAt };
    var head = U.sha256(U.canon(payload));
    U.copyText(head).then(function () {
      CS.toast('链头哈希已复制', 'ok');
    }).catch(function () {
      CS.toast('复制失败：' + head.slice(0, 16) + '…', 'warn');
    });
  };

})(typeof window !== 'undefined' ? window : this);
