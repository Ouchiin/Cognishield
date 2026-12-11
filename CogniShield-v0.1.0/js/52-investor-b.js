/* ============================================================
   CogniShield · 52-investor-b.js
   Investor mode: live condition demo, architecture/API,
   commercial model. Plus the global methodology drawer.
   ============================================================ */
(function (global) {
  'use strict';
  var CS = global.CS;
  var U = CS.util;
  var esc = U.esc;
  var V = CS.views = CS.views || {};
  var act = CS.act = CS.act || {};
  var ui = CS.ui;

  function demo() {
    CS.state.demo = CS.state.demo || { cond: 'C', granted: false };
    return CS.state.demo;
  }

  /* ============================================================
     V · i-demo  (live condition comparison)
     ============================================================ */
  V['i-demo'] = {
    n: 'A4', label: '条件对比', title: '条件对比演示', group: '产品', mode: 'investor',
    render: function () {
      var d = demo();
      var cond = d.cond;
      var c = CS.CONDITIONS[cond];
      var delta = CS.COND_DELTA[cond];
      var eff = cond === 'C' && !d.granted ? 'B' : cond;

      var html = ui.head('Live Condition Demo',
        '同一个界面的三种治理形态',
        '左侧是被检视的产品页。切换条件，看同一份证据如何以不同强度抵达用户——' +
        '从<b>完全不可见</b>，到<b>可查但不打扰</b>，到<b>经用户同意后主动开口</b>。');

      /* tabs */
      html += '<div class="cond-tabs" style="margin-bottom:14px">' +
        ['A', 'B', 'C'].map(function (k) {
          var cc = CS.CONDITIONS[k];
          var delivered = k === 'A' ? 0 : (k === 'B' ? 8 : (d.granted ? 8 : 0));
          var tag = k === 'C' && !d.granted ? '待授权' : (delivered + ' 条');
          return '<button class="cond-tab' + (cond === k ? ' on' : '') + '" data-act="pick-cond-demo" data-v="' + k + '">' +
            '<div class="ct-k">条件 ' + k + ' · ' + tag + (k === 'B' ? '可查' : '') + '</div>' +
            '<div class="ct-n">' + esc(cc.name) + '</div></button>';
        }).join('') + '</div>';

      html += '<div class="grid g-side"><div class="stack sticky-col">' +
        CS.ui.platform(CS.PRODUCTS.P1) + '</div>';

      /* right panel */
      html += '<div class="stack">';

      if (cond === 'A') {
        html += '<div class="anim-in">' + ui.card('Agent 面板 · 未启用',
          '<div class="empty" style="border-color:rgba(227,106,96,.28);background:rgba(227,106,96,.04)">' +
          '<div style="font-size:15px;color:#EF8B83;font-weight:650;margin-bottom:5px">0 条证据送达</div>' +
          '<div class="t-xs t-mut" style="line-height:1.7">用户独自面对完整界面。<br>检出数为 0——但风险并未因此消失。</div>' +
          '</div>' +
          '<div class="callout callout-danger" style="margin-top:12px"><span class="co-ico">!</span><div class="co-body" style="font-size:11px">' +
          '这是<b>最贵的沉默</b>：平台以为自己是干净的，用户以为自己是被充分告知的，' +
          '而 9 项机制全部在场。' +
          '</div></div>', { tight: false }) + '</div>';
      } else if (cond === 'B') {
        html += '<div class="anim-in">' + ui.card('Agent 面板 · 被动',
          '<div class="row" style="margin-bottom:10px">' +
          '<span class="chip chip-ghost">未授予主动权限</span>' +
          '<span class="mono-sm row-end">' + delta.findings + ' 条可查</span></div>' +
          '<div class="empty" style="border-style:solid;border-color:var(--line-2)">' +
          '<div style="font-size:12.5px;color:var(--ink-2);margin-bottom:3px">证据已生成，但没有主动出现</div>' +
          '<div class="t-xs t-faint">用户必须自己想到"去点一下"</div>' +
          '</div>' +
          '<div class="row" style="margin-top:10px">' +
          '<button class="btn btn-sm" data-act="demo-peek">模拟用户主动展开</button>' +
          '</div>' +
          '<div class="callout callout-note" style="margin-top:12px"><span class="co-ico">·</span><div class="co-body" style="font-size:11px">' +
          '这是目前多数"合规助手"的真实形态：<b>存在，但依赖用户先怀疑</b>。' +
          '</div></div>', { tight: false }) + '</div>';
      }

      if (cond === 'C') {
        if (!d.granted) {
          html += '<div class="anim-in">' + ui.card('授权请求 · 等待用户决定',
            '<div class="callout callout-warn"><span class="co-ico">!</span><div class="co-body">' +
            'CogniShield 请求获得<b>主动提示</b>权限（L2）。在你同意之前，它保持沉默。' +
            '</div></div>' +
            '<div class="opt-list" style="margin-top:10px">' +
            '<div class="opt"><span style="font-size:11px">观察界面元素<br><span class="t-xs t-faint">仅读取当前渲染的 DOM 文本</span></span></div>' +
            '<div class="opt"><span style="font-size:11px">主动呈现提示<br><span class="t-xs t-faint">在检测到机制时主动开口</span></span></div>' +
            '</div>' +
            '<div class="row" style="margin-top:12px">' +
            '<button class="btn btn-primary btn-sm" data-act="demo-grant">授予 L2</button>' +
            '<button class="btn btn-sm btn-ghost" data-act="demo-decline">保持沉默</button>' +
            '</div>', { tight: false }) + '</div>';
        } else {
          var findings = (function () {
            var holder = document.createElement('div');
            holder.innerHTML = CS.ui.platform(CS.PRODUCTS.P1);
            return CS.detector.build('C', holder).findings;
          })();

          html += '<div class="anim-in">' + ui.card('Agent 面板 · 主动（已授权）',
            '<div class="callout callout-good" style="margin-bottom:10px"><span class="co-ico">✓</span><div class="co-body" style="font-size:11px">' +
            '已获 L2 授权 · 可在检测到机制时主动开口。<b>不评价、不代操作、不阻止。</b></div></div>' +
            '<div class="stack" style="gap:7px">' + findings.slice(0, 4).map(function (f, i) {
              var lib = CS.LIB[f.mechId] || {};
              var sev = CS.SEVERITY[f.mechId] ? CS.SEVERITY[f.mechId].level : 'md';
              return '<div class="anim-fade d' + (i + 1) + '" style="display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border:1px solid var(--line);border-radius:6px;background:rgba(255,255,255,.02)">' +
                ui.sevTag(sev) +
                '<div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:600;color:#E2EBF5">' + esc(f.title) + '</div>' +
                '<div class="t-xs t-mut" style="margin-top:2px;line-height:1.5">' + esc((lib.interp || '').slice(0, 52)) + '…</div></div>' +
                '<span class="ev ev-' + f.cls + '">' + f.cls + '</span></div>';
            }).join('') + '</div>' +
            '<div class="row" style="margin-top:10px">' +
            '<span class="mono-sm">另有 ' + Math.max(0, findings.length - 4) + ' 条</span>' +
            '<button class="btn btn-sm btn-ghost row-end" data-act="demo-revoke">撤回授权</button>' +
            '</div>', { tight: false }) + '</div>';
        }
      }

      /* delta */
      var delivered = cond === 'A' ? '0（不提供）'
        : (cond === 'B' ? '8（可查，需主动打开）'
          : (d.granted ? '8（主动送达）' : '0（待授权）'));
      html += ui.card('条件差异',
        '<div class="tbl-wrap"><table class="tbl"><tbody>' +
        [['证据触达', delivered],
        ['用户认知负荷', delta.load],
        ['授权要求', delta.consent],
        ['Agent 能否代操作', '任何条件下均不可']].map(function (r) {
          return '<tr><td style="color:var(--faint);width:44%">' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<p class="t-xs t-mut" style="margin-top:10px;line-height:1.65">' + esc(delta.note) + '</p>',
        { tight: false, sub: '有效形态：' + eff });

      html += '</div></div>';
      return html;
    },
    mount: function () {
      var el = document.querySelector('#pf-count');
      if (el) {
        var left = 134;
        var t = setInterval(function () {
          left = left > 0 ? left - 1 : 134;
          el.textContent = U.mmss(left);
        }, 1000);
        CS._timers.push(t);
      }
    }
  };

  act['pick-cond-demo'] = function (el) {
    demo().cond = el.getAttribute('data-v');
    CS.log('demo.condition', { cond: demo().cond });
    CS.save(true);
    CS.render();
  };

  act['demo-grant'] = function () {
    demo().granted = true;
    CS.log('demo.grant', { level: 2 });
    CS.save(true);
    CS.render();
    CS.toast('已授予 L2：Agent 现在可以主动开口', 'ok');
  };

  act['demo-decline'] = function () {
    demo().cond = 'B';
    demo().granted = false;
    CS.save(true);
    CS.render();
    CS.toast('用户保持沉默 → 退化为被动形态（条件 B）', 'warn');
  };

  act['demo-revoke'] = function () {
    demo().granted = false;
    CS.save(true);
    CS.render();
    CS.toast('授权已撤回：Agent 立即停止输出', 'warn');
  };

  act['demo-peek'] = function () {
    CS.toast('模拟：用户主动展开面板 —— 这是被动形态唯一的触达路径', '');
  };

  /* ============================================================
     V · i-api
     ============================================================ */
  function hl(line) {
    var s = esc(line);
    s = s.replace(/(\/\/[^\n]*)$/, '<span class="c">$1</span>');
    s = s.replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<span class="k">$1</span>$2');
    s = s.replace(/(:\s*)(&quot;[^&]*?&quot;)/g, '$1<span class="s">$2</span>');
    s = s.replace(/(:\s*)(-?\d+(?:\.\d+)?)(,?)$/, '$1<span class="n">$2</span>$3');
    return s;
  }

  V['i-api'] = {
    n: 'A5', label: '架构与 API', title: '技术架构与 API', group: '产品', mode: 'investor',
    render: function () {
      var html = ui.head('Architecture & API',
        '技术架构与 API',
        '检测在客户环境内完成，原始页面不离开客户的边界。<b>我们卖的是判定与凭证，不是用户数据。</b>');

      html += '<div class="grid g-side"><div class="stack">';

      html += ui.card('部署形态',
        '<div class="arch">' +
        '<div class="arch-row">' +
        '<div class="arch-node"><div class="an-t">客户 CI/CD</div><div class="an-s">GitHub Actions · Jenkins</div></div>' +
        '<div class="arch-node"><div class="an-t">发布前网关</div><div class="an-s">pre-merge gate</div></div>' +
        '<div class="arch-node hi"><div class="an-t">CogniShield Scan API</div><div class="an-s">v1 · REST</div></div>' +
        '</div>' +
        '<div class="arch-link">↓</div>' +
        '<div class="arch-row">' +
        '<div class="arch-node"><div class="an-t">机制检测器</div><div class="an-s">DOM + computed styles</div></div>' +
        '<div class="arch-node"><div class="an-t">框架映射</div><div class="an-s">CN · FCA · UCPD · AIA</div></div>' +
        '<div class="arch-node"><div class="an-t">证据分级</div><div class="an-s">E1–E5 + confidence</div></div>' +
        '</div>' +
        '<div class="arch-link">↓</div>' +
        '<div class="arch-row">' +
        '<div class="arch-node"><div class="an-t">闸门引擎</div><div class="an-s">strict / standard / observe</div></div>' +
        '<div class="arch-node"><div class="an-t">哈希链</div><div class="an-s">append-only · SHA-256</div></div>' +
        '<div class="arch-node"><div class="an-t">凭证签发</div><div class="an-s">cs.attest.v1</div></div>' +
        '</div>' +
        '</div>' +
        '<div class="callout callout-good" style="margin-top:12px"><span class="co-ico">✓</span><div class="co-body" style="font-size:11px">' +
        '可部署为 SaaS、客户 VPC 内自托管，或纯边缘（扫描在客户 CI 内执行，只回传判定哈希）。' +
        '第三种形态是卖给银行的关键——<b>页面内容永远不出客户的网络边界</b>。' +
        '</div></div>',
        { tight: false });

      html += ui.card('端点',
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>方法</th><th>路径</th><th>说明</th></tr></thead><tbody>' +
        CS.API_SPEC.endpoints.map(function (e) {
          return '<tr><td><span class="tag ' + (e.m === 'POST' ? 'tag-good' : 'tag-info') + '">' + e.m + '</span></td>' +
            '<td class="mono" style="font-size:10px;color:#C9DCF0">' + esc(e.path) + '</td>' +
            '<td style="font-size:10.5px">' + esc(e.desc) + '<div class="mono-sm" style="margin-top:2px">' + esc(e.auth) + '</div></td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="callout callout-warn" style="margin-top:10px"><span class="co-ico">!</span><div class="co-body" style="font-size:10.8px">' +
        '以上为<b>接口契约草案，尚未实现</b>。本演示不含真实服务端；请求/响应样例为示意结构。' +
        '</div></div>',
        { tight: false, sub: CS.API_SPEC.base, right: '<span class="chip chip-warn">契约草案 · 未实现</span>' });

      html += ui.card('请求 / 响应',
        '<div class="eyebrow" style="margin-bottom:6px">POST /v1/scan</div>' +
        '<div class="code-block">' + CS.API_SPEC.request.map(hl).join('\n') + '</div>' +
        '<div class="eyebrow" style="margin:14px 0 6px">201 Created</div>' +
        '<div class="code-block">' + CS.API_SPEC.response.map(hl).join('\n') + '</div>',
        { tight: false });

      html += '</div><div class="stack">';

      html += ui.card('工程保证',
        '<div class="stack" style="gap:9px">' + CS.API_SPEC.guarantees.map(function (g) {
          return '<div><div style="font-size:11px;font-weight:600;color:#DDE8F2">' + esc(g[0]) + '</div>' +
            '<div class="t-xs t-mut" style="margin-top:1px;line-height:1.55">' + esc(g[1]) + '</div></div>';
        }).join('') + '</div>', { tight: false });

      html += ui.card('SLA（示意）',
        '<dl class="kv" style="gap:6px 12px">' +
        '<dt>P50 延迟</dt><dd>380 ms</dd>' +
        '<dt>P99 延迟</dt><dd>1.9 s</dd>' +
        '<dt>可用性</dt><dd>99.9%</dd>' +
        '<dt>数据保留</dt><dd>默认 90 天</dd>' +
        '<dt>训练用途</dt><dd>不使用</dd>' +
        '</dl>' +
        '<div class="hint" style="margin-top:8px">数值为工程目标，非实测 SLA。</div>', { tight: false });

      html += ui.card('为什么不做 SaaS-only',
        '<p class="t-xs t-mut" style="line-height:1.7">因为银行的合规官不会把未上线的营销页上传到第三方。' +
        '自托管与边缘模式不是妥协，是<b>能否进入采购清单的前提</b>。</p>', { tight: false });

      html += '</div></div>';
      return html;
    }
  };

  /* ============================================================
     V · i-commercial
     ============================================================ */
  V['i-commercial'] = {
    n: 'A6', label: '商业模式', title: '商业模式与定价', group: '商业', mode: 'investor',
    render: function () {
      var s = CS.state;
      s.model = s.model || {};
      var m = {
        target_orgs: s.model.target_orgs || 2400,
        app_share: s.model.app_share || 0.62,
        penetration: s.model.penetration || 0.021,
        acv: s.model.acv || 68000,
        expansion: s.model.expansion || 1.18
      };
      var sam = m.target_orgs * m.app_share;
      var customers = Math.round(sam * m.penetration);
      var arr = customers * m.acv;
      var arrY3 = arr * m.expansion;

      var html = ui.head('Business Model',
        '商业模式与定价',
        '先把最尖锐的问题摆在前面：<b>如果产品坚持不操纵用户，收入从哪来？</b>');

      html += ui.card('答案：卖"可验证性"，不卖"注意力"',
        '<div class="grid g2" style="gap:12px">' +
        '<div class="dim-card"><div class="dc-top"><span class="dc-name">不做什么</span></div>' +
        '<div class="dc-meta" style="color:var(--ink-2);line-height:1.75">' +
        '· 不向消费者收费，不做数据变现<br>' +
        '· 不做广告、不做返佣导流<br>' +
        '· 不向客户出售"更宽松的判定"<br>' +
        '· 不按"检出条数"计费（会激励过度告警）' +
        '</div></div>' +
        '<div class="dim-card" style="border-color:rgba(62,201,175,.26)"><div class="dc-top"><span class="dc-name">做什么</span></div>' +
        '<div class="dc-meta" style="color:var(--ink-2);line-height:1.75">' +
        '· 按<b>受检资产数 + 扫描频次</b>收许可费<br>' +
        '· 按<b>凭证签发与验签</b>收审计服务费<br>' +
        '· 按<b>自托管部署</b>收年度许可<br>' +
        '· 免费层只承担分发，不承担营收' +
        '</div></div>' +
        '</div>' +
        '<div class="callout callout-good" style="margin-top:12px"><span class="co-ico">✓</span><div class="co-body">' +
        '<b>计费单位与"让用户更清醒"不冲突。</b>我们按被检查的资产收费，不按被说服的用户收费。' +
        '客户越多、检查越频繁，我们的收入越高——而这恰好意味着更多界面被提前发现缺陷。' +
        '</div></div>',
        { tight: false });

      /* pricing */
      html += '<div style="margin-top:13px">' + ui.card('定价（示意）',
        '<div class="price-grid">' + CS.INVESTOR.pricing.map(function (p) {
          return '<div class="price' + (p.feat ? ' feat' : '') + '">' +
            '<div class="p-t">' + esc(p.name) + '</div>' +
            '<div class="p-a">' + esc(p.price) + ' <small>' + esc(p.unit) + '</small></div>' +
            '<div class="mono-sm">' + esc(p.for) + '</div>' +
            '<ul>' + p.feats.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
            '<div class="tag ' + (p.feat ? 'tag-good' : '') + '" style="align-self:flex-start;margin-top:auto">' + esc(p.cta) + '</div>' +
            '</div>';
        }).join('') + '</div>' +
        '<div class="hint" style="margin-top:10px">价格为示意区间，实际按资产规模与部署形态议定。不按检出条数计费——避免激励过度告警。</div>',
        { tight: false }) + '</div>';

      /* model */
      html += '<div style="margin-top:13px">' + ui.card('自下而上测算 · 可调',
        '<div class="grid g-side" style="grid-template-columns:minmax(0,1.1fr) minmax(260px,.9fr);gap:16px">' +
        '<div>' +
        CS.INVESTOR.model.inputs.map(function (i) {
          var v = m[i.k];
          var isPct = i.unit === '比例';
          return '<div class="field" style="margin-bottom:9px">' +
            '<label class="label" style="font-size:10.5px">' + esc(i.label) + ' <span class="assume">' + esc(i.tag) + '</span></label>' +
            '<div class="row" style="gap:6px">' +
            '<input class="input" type="number" step="' + (isPct ? '0.001' : (i.k === 'acv' ? '1000' : '10')) + '" ' +
            'style="flex:1;font-family:var(--mono);font-size:11px" ' +
            'data-act="model-input" data-k="' + i.k + '" value="' + v + '">' +
            '<span class="mono-sm" style="width:52px;text-align:right">' + esc(i.unit) + '</span>' +
            '</div></div>';
        }).join('') +
        '</div>' +
        '<div>' +
        '<div class="kpi accent" style="margin-bottom:9px"><div class="k-l">第 3 年 ARR（示意）</div>' +
        '<div class="k-v">$' + (arrY3 / 1e6).toFixed(2) + '<small>M</small></div>' +
        '<div class="k-s">' + customers + ' 家客户 × $' + Math.round(m.acv / 1000) + 'k × ' + m.expansion + ' 净留存</div></div>' +
        '<dl class="kv" style="gap:5px 10px;font-size:10.5px">' +
        '<dt>SAM</dt><dd>' + Math.round(sam).toLocaleString() + ' 家</dd>' +
        '<dt>客户数</dt><dd>' + customers + ' 家</dd>' +
        '<dt>ARR（首年口径）</dt><dd>$' + (arr / 1e6).toFixed(2) + 'M</dd>' +
        '<dt>毛利率（假设）</dt><dd>82%</dd>' +
        '<dt>CAC 回收（假设）</dt><dd>14 个月</dd>' +
        '</dl></div></div>' +
        '<div class="callout callout-warn" style="margin-top:12px"><span class="co-ico">!</span><div class="co-body" style="font-size:10.8px">' +
        CS.INVESTOR.model.note +
        '</div></div>',
        { tight: false, sub: 'bottom-up · 全部输入可编辑' }) + '</div>';

      /* moat + honesty */
      html += '<div class="grid g2" style="margin-top:13px">' +
        ui.card('护城河',
          '<div class="stack" style="gap:10px">' + CS.INVESTOR.moat.map(function (x) {
            return '<div><div style="font-size:11px;font-weight:600;color:#DDE8F2">' + esc(x[0]) + '</div>' +
              '<div class="t-xs t-mut" style="margin-top:1px;line-height:1.55">' + esc(x[1]) + '</div></div>';
          }).join('') + '</div>', { tight: false }) +
        ui.card('我们主动披露的局限',
          '<ul style="margin:0;padding-left:14px;font-size:10.8px;line-height:1.85;color:var(--muted)">' +
          CS.INVESTOR.honesty.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') +
          '</ul>' +
          '<div class="callout callout-note" style="margin-top:10px"><span class="co-ico">·</span><div class="co-body" style="font-size:10.8px">' +
          '把这些写进 pitch deck 会降低短期转化率，但会显著降低尽调阶段的翻车概率。' +
          '</div></div>', { tight: false }) +
        '</div>';

      return html;
    }
  };

  act['model-input'] = function (el) {
    var k = el.getAttribute('data-k');
    var v = Number(el.value);
    if (!isFinite(v) || v < 0) return;
    CS.state.model = CS.state.model || {};
    CS.state.model[k] = v;
    CS.save();
    /* live recompute without full re-render (keeps focus) */
    var host = el.closest('.card');
    if (host) {
      var s = CS.state;
      var m = {
        target_orgs: s.model.target_orgs || 2400,
        app_share: s.model.app_share || 0.62,
        penetration: s.model.penetration || 0.021,
        acv: s.model.acv || 68000,
        expansion: s.model.expansion || 1.18
      };
      var sam = m.target_orgs * m.app_share;
      var customers = Math.round(sam * m.penetration);
      var arrY3 = customers * m.acv * m.expansion;
      var kv = host.querySelector('.kpi .k-v');
      if (kv) kv.innerHTML = '$' + (arrY3 / 1e6).toFixed(2) + '<small>M</small>';
      var ks = host.querySelector('.kpi .k-s');
      if (ks) ks.textContent = customers + ' 家客户 × $' + Math.round(m.acv / 1000) + 'k × ' + m.expansion + ' 净留存';
    }
  };

  /* ============================================================
     METHODOLOGY DRAWER
     ============================================================ */
  CS.methodology = function () {
    var a = CS.state.autonomy;
    var html = '';

    html += '<p class="t-xs t-mut" style="margin-bottom:14px;line-height:1.7">' +
      '以下是支撑上述所有数字的测量结构。它被刻意收进抽屉，而不是摆在首屏——' +
      '但每一项都可以在这里逐条核对。</p>';

    html += '<h4>四个维度（分开测量，不合并）</h4>';
    ['understanding', 'critical', 'judgment', 'control'].forEach(function (k, i) {
      var r = CS.RUBRIC[k];
      html += '<div style="padding:8px 0;border-bottom:1px solid var(--line)">' +
        '<div class="row"><b style="font-size:11.5px;color:#E4EDF6">D' + (i + 1) + ' · ' + esc(r.name) + '</b>' +
        '<span class="mono-sm row-end">满分 ' + r.max + '</span></div>';
      if (r.method) html += '<div class="t-xs t-mut" style="margin-top:3px;line-height:1.6">' + esc(r.method) + '</div>';
      if (r.parts) {
        html += '<div class="t-xs t-mut" style="margin-top:3px;line-height:1.7">' +
          r.parts.map(function (p) { return '· ' + esc(p[0]) + '（' + p[1] + '分）'; }).join('　') + '</div>';
      }
      html += '<div class="hint" style="margin-top:3px">' + esc(r.note) + '</div></div>';
    });

    html += '<h4>为什么不允许合并成一个分数</h4>' +
      '<p class="t-xs t-mut" style="line-height:1.7">四维若加权求和，一个"理解 90 / 控制 30"的人会显示成 60 分。' +
      '而真实的图景是：他很懂，但他不觉得自己能说不。合并会抹掉这个最重要的信息，' +
      '也会让机构把"平均分提升"当成目标——那正是我们反对的优化方向。</p>';

    html += '<h4>证据分级</h4>';
    [['E1', '直接观察到的界面元素'], ['E2', '产品明确披露的信息'], ['E3', '缺失或未经验证'],
    ['E4', 'Agent 的分析推断'], ['E5', '需外部核实']].forEach(function (e) {
      html += '<div style="display:flex;gap:8px;padding:4px 0"><span class="ev ev-' + e[0] + '">' + e[0] + '</span>' +
        '<span class="t-xs t-mut">' + esc(e[1]) + '</span></div>';
    });
    html += '<div class="callout callout-danger" style="margin-top:8px"><span class="co-ico">!</span><div class="co-body" style="font-size:10.8px">' +
      '行为推断永不被呈现为已核实事实或法律结论。未检出风险永不等于产品安全。</div></div>';

    html += '<h4>三个实验条件</h4>';
    ['A', 'B', 'C'].forEach(function (k) {
      var c = CS.CONDITIONS[k];
      html += '<div style="padding:6px 0;border-bottom:1px solid var(--line)">' +
        '<b style="font-size:11px;color:#DDE8F2">' + k + ' · ' + esc(c.name) + '</b>' +
        '<div class="t-xs t-mut" style="margin-top:2px">' + esc(c.desc) + '</div></div>';
    });

    html += '<h4>已知局限</h4><ul style="margin:0;padding-left:14px;font-size:10.8px;line-height:1.8;color:var(--muted)">' +
      CS.PROTOCOL.limitations.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>';

    html += '<h4>与商业层的关系</h4>' +
      '<p class="t-xs t-mut" style="line-height:1.7">研究层回答"AI 是否让人更自主"；商业层回答"机构如何在上线前证明自己做过检查"。' +
      '两者共用同一套机制库与证据分级——这正是我们认为它既学术可信、又可被采购的原因。' +
      '如果研究层得出"我们的干预无效"的结论，商业层也必须据此调整，而不是继续售卖无效的干预。</p>';

    if (a) {
      html += '<h4>当前会话的四维结果</h4>' +
        '<dl class="kv" style="gap:5px 12px">' +
        '<dt>D1 财务理解</dt><dd>' + a.understanding + ' / 100</dd>' +
        '<dt>D2 批判性评估</dt><dd>' + a.critical + ' / 100</dd>' +
        '<dt>D3 独立判断</dt><dd>' + a.judgment + ' / 100</dd>' +
        '<dt>D4 决策控制</dt><dd>' + a.control + ' / 100</dd>' +
        '</dl>';
    }

    return html;
  };

  act['open-method'] = function () {
    CS.drawer('方法论与研究协议', CS.methodology());
  };

})(typeof window !== 'undefined' ? window : this);
