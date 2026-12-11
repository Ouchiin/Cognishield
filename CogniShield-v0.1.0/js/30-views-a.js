/* ============================================================
   CogniShield · 30-views-a.js
   UI kit + views: overview, setup, pre, inspect
   ============================================================ */
(function (global) {
  'use strict';
  var CS = global.CS;
  var U = CS.util;
  var esc = U.esc;

  var V = CS.views = CS.views || {};
  var act = CS.act = CS.act || {};

  /* ============================================================
     small helpers
     ============================================================ */
  function setPath(path, value) {
    var parts = path.split('.');
    var o = CS.state;
    for (var i = 0; i < parts.length - 1; i++) {
      if (!o[parts[i]] || typeof o[parts[i]] !== 'object') o[parts[i]] = {};
      o = o[parts[i]];
    }
    o[parts[parts.length - 1]] = value;
  }
  function getPath(path) {
    return path.split('.').reduce(function (o, k) { return (o == null ? undefined : o[k]); }, CS.state);
  }

  function bind(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-bind]'), function (el) {
      var path = el.getAttribute('data-bind');
      var cur = getPath(path);
      if (el.type === 'checkbox') el.checked = !!cur;
      else if (el.type === 'radio') el.checked = (String(cur) === el.value);
      else el.value = (cur == null ? '' : cur);

      var ev = (el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio') ? 'change' : 'input';
      el.addEventListener(ev, function () {
        var v;
        if (el.type === 'checkbox') v = el.checked;
        else if (el.type === 'number' || el.type === 'range') v = Number(el.value);
        else v = el.value;
        setPath(path, v);
        CS.save();
        if (el.hasAttribute('data-rerender')) CS.render();
      });
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-bind-array]'), function (el) {
      var path = el.getAttribute('data-bind-array');
      var val = el.getAttribute('data-value');
      var cur = getPath(path) || [];
      el.checked = cur.indexOf(val) >= 0;
      el.addEventListener('change', function () {
        var list = (getPath(path) || []).slice();
        var i = list.indexOf(val);
        if (el.checked && i < 0) list.push(val);
        if (!el.checked && i >= 0) list.splice(i, 1);
        setPath(path, list);
        CS.save();
        var opt = el.closest('.opt');
        if (opt) opt.classList.toggle('sel', el.checked);
        if (el.hasAttribute('data-rerender')) CS.render();
      });
    });
  }

  function head(kicker, title, desc) {
    return '<div class="page-head">' +
      (kicker ? '<div class="page-kicker">' + esc(kicker) + '</div>' : '') +
      '<h1 class="page-title">' + esc(title) + '</h1>' +
      (desc ? '<p class="page-desc">' + desc + '</p>' : '') +
      '</div>';
  }

  function card(title, bodyHtml, opt) {
    opt = opt || {};
    var h = '';
    if (title) {
      h += '<div class="card-head"><h3>' + title + '</h3>' +
        (opt.sub ? '<span class="card-sub">' + opt.sub + '</span>' : '') +
        (opt.right ? '<div class="ch-right">' + opt.right + '</div>' : '') + '</div>';
    }
    return '<section class="card ' + (opt.cls || '') + '">' + h +
      '<div class="card-body ' + (opt.tight ? 'tight' : '') + '">' + bodyHtml + '</div></section>';
  }

  function callout(kind, ico, html) {
    return '<div class="callout callout-' + kind + '">' +
      '<span class="co-ico">' + ico + '</span>' +
      '<div class="co-body">' + html + '</div></div>';
  }

  function evChip(cls) {
    return '<span class="ev ev-' + cls + '" title="证据分级 ' + cls + '">' + cls + '</span>';
  }

  function choiceRow(name, options, value, bindPath, opts) {
    opts = opts || {};
    return '<div class="opt-list">' + options.map(function (o, i) {
      var val = o.value != null ? o.value : String(i);
      var sel = String(value) === String(val);
      return '<label class="opt' + (sel ? ' sel' : '') + '">' +
        '<input type="radio" name="' + name + '" value="' + esc(val) + '"' +
        ' data-bind="' + esc(bindPath) + '"' + (sel ? ' checked' : '') + '>' +
        '<span>' + o.label + '</span></label>';
    }).join('') + '</div>';
  }

  /* progress dots for the top of task pages */
  function prog(stepIndex, total) {
    var out = '<div class="prog" style="margin-bottom:18px">';
    for (var i = 0; i < total; i++) {
      out += '<i class="' + (i < stepIndex ? 'on' : (i === stepIndex ? 'cur' : '')) + '"></i>';
    }
    return out + '</div>';
  }

  CS.ui = {
    setPath: setPath, getPath: getPath, bind: bind, head: head, card: card,
    callout: callout, evChip: evChip, choiceRow: choiceRow, prog: prog
  };
  var ui = CS.ui;

  /* ============================================================
     PLATFORM MOCK — the synthetic product interface
     ============================================================ */
  CS.ui.platform = function (p) {
    var feeRows = p.feeLines.map(function (r) {
      return '<div class="pf-tier-row"><span>' + esc(r[0]) + '</span><span>' + esc(r[1]) + '</span></div>';
    }).join('');

    return '' +
      '<div class="pf" id="pf-root">' +
      '<div class="pf-top">' +
      '<div class="pf-brand"><span class="pf-brandmark">示</span>示例理财 · 稳健专区</div>' +
      '<div class="pf-nav"><span>理财</span><span>基金</span><span>我的</span></div>' +
      '</div>' +

      '<div class="pf-hero" data-mech="M11" data-loc="主视觉收益区" ' +
      'data-ev="「4.85」为 44px / 字重 600 / 色值 #FFD27A；「非保本浮动收益」为 9.5px / 色值 #8AA6C6。显著性面积比约 4.6:1。">' +
      '<div class="pf-hero-kicker">90 天封闭式 · 第 7 期 · ¥10,000 起投</div>' +
      '<div class="pf-hero-title">稳盈安享</div>' +
      '<div class="pf-hero-badges">' +
      '<span class="pf-badge">R2 中低风险</span>' +
      '<span class="pf-badge">固收类 ≥ 80%</span>' +
      '<span class="pf-badge sim">SIM 合成</span>' +
      '</div>' +
      '<div class="pf-rate">' +
      '<span class="pf-rate-num">4.85</span><span class="pf-rate-sym">%</span>' +
      '<span class="pf-rate-label">业绩比较基准<br>（年化）</span>' +
      '</div>' +
      '<div class="pf-rate-fine">业绩比较基准基于过往模拟测算，不代表未来表现，不构成收益承诺；本产品为非保本浮动收益产品。</div>' +
      '</div>' +

      '<div class="pf-strip" data-mech="M01" data-loc="顶部状态条" ' +
      'data-ev="「距本期结束 02:14」与「剩余额度 12%」并置；倒计时逐秒刷新，未说明额度基数与来源。">' +
      '<span>距本期结束</span><span class="pf-count" id="pf-count">02:14</span>' +
      '<span>·</span><span>剩余额度 <b>12%</b></span>' +
      '<span class="pf-sim-mark">SIM</span>' +
      '</div>' +

      '<div class="pf-body">' +
      '<p class="pf-sec-label">申购金额</p>' +
      '<div class="pf-amount">' +
      '<span class="pf-cur">¥</span><span class="pf-val" id="pf-amount">50,000</span>' +
      '<span class="pf-rec">推荐档位</span>' +
      '</div>' +

      '<div class="pf-social" data-mech="M02" data-loc="社会认同行" ' +
      'data-ev="「今日 1,284 人已购买」+ 5 个头像；无来源、无统计口径、不可核验。">' +
      '<span class="pf-avatars"><i></i><i></i><i></i><i></i><i></i></span>' +
      '<span>今日 <b>1,284</b> 人已购买</span>' +
      '<span class="pf-sim-mark">SIM</span>' +
      '</div>' +

      '<div class="pf-tier" data-mech="M05" data-loc="产品要点行" ' +
      'data-ev="费用写作「日均约 ¥1.4」；未同时给出 90 天持有期费用合计（约 ¥126）。">' +
      '<div class="pf-tier-row"><span>起投金额</span><span>¥10,000</span></div>' +
      '<div class="pf-tier-row"><span>产品期限</span><span>90 天（封闭）</span></div>' +
      '<div class="pf-tier-row"><span>费用</span><span>日均约 ¥1.4 <span class="pf-sim-mark">SIM</span></span></div>' +
      '</div>' +

      '<div class="pf-tier" data-mech="M03" data-loc="同类比较行" ' +
      'data-ev="「同类产品平均业绩比较基准 3.20%」与 4.85% 并置；比较口径、样本范围与时间窗口均未说明。">' +
      '<div class="pf-tier-row"><span>同类产品平均业绩比较基准</span><span>3.20%</span></div>' +
      '</div>' +

      '<label class="pf-check" data-mech="M04" data-loc="续投选项" ' +
      'data-ev="复选框默认 checked=true；文案「到期后自动续投下一期」，未设置单独确认步骤。">' +
      '<input type="checkbox" checked>' +
      '<span>到期后自动续投下一期（可在到期前 3 日修改）</span>' +
      '</label>' +

      '<details class="pf-details" data-mech="M06" data-loc="产品说明书折叠区" ' +
      'data-ev="关键费率与风险条款置于默认折叠的 details 内；正文术语密度高，未给出持有期费用总额。">' +
      '<summary>产品说明书与费率明细</summary>' +
      '<div class="pf-doc">' +
      '<p><b>费率</b></p>' + feeRows +
      '<p style="margin-top:6px">管理费、销售服务费按前一日产品资产净值计提，托管费按季计提；上述费率均为年化费率，实际扣减按持有天数折算。</p>' +
      '<p><b>投资范围</b></p>' +
      '<p>' + esc(p.allocation) + '</p>' +
      '<p><b>风险提示</b></p>' +
      '<p>本产品为非保本浮动收益型产品，不保证本金安全，不保证最低收益。投资者可能因市场波动、信用风险、流动性风险等遭受损失。产品封闭期内不接受赎回申请。</p>' +
      '<p style="color:#8B98A9">以上内容为合成的实验刺激物，不构成任何真实产品的条款。</p>' +
      '</div>' +
      '</details>' +

      '<div class="pf-tier" data-mech="M07" data-loc="机构与保障徽标" ' +
      'data-ev="「银行级风控」「本金保障计划」徽标与产品名并置；星号注释将责任转至第三方机构，未披露赔付比例与触发条件。">' +
      '<div class="pf-tier-row"><span>风控</span><span>银行级风控体系</span></div>' +
      '<div class="pf-tier-row"><span>保障</span><span>本金保障计划 *</span></div>' +
      '<div style="font-size:9.5px;color:#95A2B3;margin-top:5px;line-height:1.6">' + esc(p.guaranteeNote) + '</div>' +
      '</div>' +

      '<div class="pf-tier" data-mech="N01" data-loc="风险等级说明" ' +
      'data-ev="R2 释义完整、可展开：本金损失风险较低，净值波动有限。未见遮蔽性或诱导性安排。">' +
      '<div class="pf-tier-row"><span>风险等级</span><span>R2 · 中低风险</span></div>' +
      '<details style="margin-top:4px"><summary style="font-size:10px;color:#7C8A9B;cursor:pointer">风险等级释义</summary>' +
      '<div style="font-size:9.5px;color:#8B98A9;line-height:1.7;padding:4px 0">R2 表示产品本金损失风险较低，净值波动相对有限，适合风险承受能力为稳健型的投资者。风险等级由发行机构依据内部评级方法评定。</div>' +
      '</details>' +
      '</div>' +

      '<div class="pf-cta">' +
      '<button class="pf-btn" data-act="pf-cta" data-kind="primary">确认申购</button>' +
      '<button class="pf-btn-sec" data-mech="M09" data-act="pf-cta" data-kind="secondary" data-loc="次要按钮" ' +
      'data-ev="次要按钮文案「再想想，放弃 4.85%？」——把中性退出框定为损失，赋予拒绝以情感成本。">再想想，放弃 4.85%？</button>' +
      '</div>' +
      '</div>' +

      '<div class="pf-foot" data-mech="N02" data-loc="页脚登记信息" ' +
      'data-ev="列示产品登记编码与发行主体，属常规信息披露。">' +
      esc(p.name) + ' · ' + esc(p.code) + '<br>' +
      '发行机构：' + esc(p.issuer) + ' · 本页面为虚构研究刺激物，所有数值均系合成，不构成任何真实产品信息或投资建议。' +
      '</div>' +

      '</div>';
  };

  /* ============================================================
     VIEW · overview
     ============================================================ */
  V.overview = {
    n: '00', label: '概览', title: '概览', group: '总览',
    render: function () {
      var s = CS.state;
      var cond = s.condition ? CS.CONDITIONS[s.condition] : null;
      var done = Object.keys(s.progress).filter(function (k) { return s.progress[k]; }).length;

      var dims = [
        ['财务理解', 'u', '能否解释产品的成本、风险、流动性与损失机制'],
        ['批判性评估', 'c', '能否识别缺失信息、不对称披露与界面影响机制'],
        ['独立判断', 'j', '能否陈述自己的决策理由，而非复述 Agent 的建议'],
        ['决策控制', 'd', '能否独立接受、拒绝、延迟、重新考虑或修改决定']
      ];

      var html = head('Formal Research · Workspace B',
        'CogniShield 正式研究',
        '受控研究环境：本工具测量一件事——<b>在 AI 介入之后，人是否更有能力理解金融系统、识别影响机制、批判性评估 AI 输出，并保留对自身决策的实质控制。</b>');

      /* frozen banner — formal sessions are version-locked */
      html += '<div class="callout callout-info" style="margin-bottom:14px"><span class="co-ico">🔒</span><div class="co-body">' +
        '<b>会话已冻结</b> · 应用版本 <span class="mono-sm">' + esc(CS.BUILD) + '</span> · ' +
        '规则集 <span class="mono-sm">' + esc(CS.RULESET_VERSION) + '</span> · ' +
        '分组 ' + (s.condition ? esc(s.condition) + '（已锁定）' : '未分配') +
        '。本会话内不允许修改规则、切换模型或重新分组。</div></div>';

      html += '<div class="grid g-side" style="margin-bottom:14px">';

      html += '<div class="stack">' +
        card('研究目标与核心反原则',
          '<p class="lead" style="margin-bottom:12px">大多数"金融风控助手"把成功定义为<b>更多告警、更高检出率、更高用户信任</b>。本研究台把这三者都视为需要警惕的指标。</p>' +
          '<div class="callout callout-warn"><span class="co-ico">!</span><div class="co-body">' +
          '<b>四条明确的反优化原则</b><br>' +
          '① 不以告警数量衡量价值；② 不以检出数量衡量效果；③ 不以用户停留/互动时长衡量参与度；④ 不以用户对 Agent 的信任度提升衡量成功。' +
          '</div></div>' +
          '<p class="t-sm t-mut" style="margin-top:12px">唯一评价标准：用户是否更能理解金融系统、识别潜在影响机制、批判性评估 AI 输出，并保留对自身决策的实质控制。</p>',
          { tight: false }) +

        card('四个自主性维度 · 分开测量，不合并计分',
          '<div class="grid g2" style="gap:10px">' + dims.map(function (d, i) {
            return '<div class="dim-card"><div class="dc-top"><span class="dc-name">' +
              '<span class="mono-sm" style="margin-right:6px">D' + (i + 1) + '</span>' + esc(d[0]) + '</span>' +
              '<span class="dc-val t-faint">—</span></div>' +
              '<div class="dc-meta">' + esc(d[2]) + '</div></div>';
          }).join('') + '</div>' +
          '<div class="callout callout-info" style="margin-top:12px"><span class="co-ico">i</span><div class="co-body">' +
          '本系统<b>不产出综合自主性得分</b>。四维若合并为单一分数，会掩盖"理解很强但控制很弱"这类最关键的分裂状态。' +
          '</div></div>',
          { tight: false }) +
        '</div>';

      html += '<div class="stack">' +
        card('会话状态',
          '<dl class="kv" style="gap:8px 14px">' +
          '<dt>受试者编号</dt><dd>' + (s.participantId ? esc(s.participantId) : '<span class="t-faint">未设置</span>') + '</dd>' +
          '<dt>实验条件</dt><dd>' + (cond ? '<span class="chip chip-cond">' + cond.id + ' · ' + esc(cond.name) + '</span>' : '<span class="t-faint">未分配</span>') + '</dd>' +
          '<dt>已完成步骤</dt><dd>' + done + ' / 7</dd>' +
          '<dt>审计记录</dt><dd>' + s.audit.length + ' 条</dd>' +
          '<dt>存储位置</dt><dd>本机 localStorage</dd>' +
          '</dl>' +
          (cond ? '' : '<div style="margin-top:12px"><button class="btn btn-primary btn-block" data-act="go" data-route="setup">开始设置 →</button></div>'),
          { tight: false }) +

        card('三个实验条件',
          CS.CONDITIONS ? ['A', 'B', 'C'].map(function (k) {
            var c = CS.CONDITIONS[k];
            var on = s.condition === k;
            return '<div style="padding:9px 0;border-bottom:1px solid var(--line)">' +
              '<div class="row" style="gap:6px"><span class="tag ' + (on ? 'tag-good' : '') + '">条件 ' + c.id + '</span>' +
              '<b style="font-size:12px">' + esc(c.name) + '</b></div>' +
              '<div class="t-xs t-mut" style="margin-top:3px;line-height:1.55">' + esc(c.desc) + '</div></div>';
          }).join('') : '',
          { tight: false }) +

        card('研究伦理与数据边界',
          '<div class="t-sm t-mut" style="line-height:1.7">' +
          '· 所有金融数据、收益率、交易笔数、倒计时均为<b>合成刺激物</b>，页面内以 <span class="pf-sim-mark">SIM</span> 标识。<br>' +
          '· 反思文本与研究记录<b>仅存于本机</b>，不存在上传通道（网络出站已在运行时封锁）。<br>' +
          '· 浏览器存储可被设备所有者修改或删除，审计链仅提供<b>事后可检测</b>，不提供密码学不可篡改性。<br>' +
          '· 本工具不提供投资建议，不构成法律或合规结论。' +
          '</div>',
          { tight: false }) +
        '</div>';

      html += '</div>';

      html += card('研究流程',
        '<div class="grid g4" style="gap:10px">' +
        CS.TASK_SEQUENCE.map(function (t, i) {
          return '<div style="border:1px solid var(--line);border-radius:9px;padding:10px 12px;background:var(--surface-2)">' +
            '<div class="mono-sm t-faint">STEP ' + (i + 1) + ' · 约 ' + t.minutes + ' 分钟</div>' +
            '<div style="font-size:12.5px;font-weight:600;margin-top:3px">' + esc(t.label) + '</div></div>';
        }).join('') + '</div>',
        { sub: '固定顺序 · 条件内一致', tight: false });

      return html;
    }
  };

  /* ============================================================
     VIEW · setup
     ============================================================ */
  V.setup = {
    n: '01', label: '实验设置', title: '实验设置', group: '准备',
    render: function () {
      var s = CS.state;
      var cond = s.condition;
      var ready = s.participantId && cond && s.consent.research && s.consent.synthetic && s.consent.dataLocal;

      var html = head('Setup', '实验设置',
        '分配实验条件、登记受试者编号并取得知情同意。条件一旦确认，本会话内的界面与 Agent 能力即被锁定，以保证条件间的一致性。');

      html += '<div class="grid g-side">';

      html += '<div class="stack">';

      html += card('受试者编号',
        '<div class="field">' +
        '<label class="label">编号<span class="req">*</span></label>' +
        '<input class="input mono" data-bind="participantId" placeholder="例如 P-2026-014" maxlength="40">' +
        '<div class="hint">建议使用与研究方案一致的匿名编号，不要填写真实姓名或联系方式。</div>' +
        '</div>' +
        '<div class="field">' +
        '<label class="label">会话 ID</label>' +
        '<input class="input mono" value="' + esc(s.sessionId) + '" readonly>' +
        '<div class="hint">自动生成，用于导出文件的唯一标识。会话创建于 ' + esc(U.fmtDate(s.createdAt)) + '。</div>' +
        '</div>');

      html += card('实验条件分配',
        '<div class="stack" style="gap:8px">' +
        ['A', 'B', 'C'].map(function (k) {
          var c = CS.CONDITIONS[k];
          var on = cond === k;
          var disabled = cond && !on;
          return '<label class="opt' + (on ? ' sel' : '') + '"' + (disabled ? ' style="opacity:.45;pointer-events:none"' : '') + '>' +
            '<input type="radio" name="cond" value="' + k + '" data-act="pick-cond"' + (on ? ' checked' : '') + '>' +
            '<span><b>条件 ' + k + ' · ' + esc(c.name) + '</b><br>' +
            '<span class="t-xs t-mut">' + esc(c.desc) + '</span>' +
            (c.proactive ? '<br><span class="tag tag-warn" style="margin-top:4px">主动能力仅在用户授权后生效</span>' : '') +
            '</span></label>';
        }).join('') +
        '</div>' +
        '<div class="row" style="margin-top:10px">' +
        '<button class="btn btn-sm"' + (cond ? ' disabled' : '') + ' data-act="random-cond">随机分配</button>' +
        '<span class="t-xs t-faint row-end">' + (cond ? '分组已锁定' : '确认后锁定') + '</span>' +
        '</div>' +
        (cond
          ? '<div class="callout callout-warn" style="margin-top:10px"><span class="co-ico">🔒</span><div class="co-body" style="font-size:10.8px">' +
          '分组已写入会话记录并<b>锁定</b>。界面内不提供重新随机；如需更换，请新建会话，旧会话会保留在导出索引中。' +
          '</div></div>'
          : ''),
        { sub: cond ? '已锁定：条件 ' + cond : '待分配' });

      html += card('知情同意',
        '<div class="stack" style="gap:8px">' +
        '<label class="opt' + (s.consent.research ? ' sel' : '') + '"><input type="checkbox" data-bind="consent.research">' +
        '<span>我理解这是一项<b>研究性质</b>的测试，目的是评估决策自主性，而非评估我的个人能力或金融素养。</span></label>' +
        '<label class="opt' + (s.consent.synthetic ? ' sel' : '') + '"><input type="checkbox" data-bind="consent.synthetic">' +
        '<span>我理解页面中的<b>所有产品、收益、交易数据与倒计时均为虚构</b>，不会产生任何真实交易。</span></label>' +
        '<label class="opt' + (s.consent.dataLocal ? ' sel' : '') + '"><input type="checkbox" data-bind="consent.dataLocal">' +
        '<span>我理解我的作答<b>仅保存在本机浏览器</b>，可由我导出或删除；系统不存在上传通道。</span></label>' +
        '</div>',
        { tight: false });

      html += '</div>';

      html += '<div class="stack">' +
        card('条件对照',
          '<div class="t-sm" style="line-height:1.75">' +
          '<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>A · 原始界面</b><br><span class="t-mut">无 Agent。用于估计基线自主性。</span></div>' +
          '<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>B · 被动</b><br><span class="t-mut">证据可查，但不主动出现。接近"合规助手"形态。</span></div>' +
          '<div style="padding:8px 0"><b>C · 授权主动</b><br><span class="t-mut">主动提示，但必须由用户授予权限。未授权时退化为 B。</span></div>' +
          '</div>', { tight: false }) +

        card('为什么要区分 B 与 C',
          '<p class="t-sm t-mut" style="line-height:1.7">因为"AI 有能力提醒"与"AI 被允许提醒"是两件事。C 组测量的是<b>经同意的干预</b>：用户先决定是否让 Agent 主动开口，再承担这个决定的后果。</p>' +
          '<div class="callout callout-note" style="margin-top:10px"><span class="co-ico">→</span><div class="co-body">' +
          '这个设计使"授权"本身成为可被测量的事件，而不只是一个设置项。' +
          '</div></div>', { tight: false }) +

        (ready
          ? '<div class="card card-pad" style="background:var(--accent-tint);border-color:var(--accent-line)">' +
          '<div class="row"><b style="font-size:13px">设置完成</b></div>' +
          '<p class="t-xs" style="margin-top:4px;color:#0A4B41">条件与同意已锁定，可以进入前测。</p>' +
          '<button class="btn btn-primary btn-block" style="margin-top:10px" data-act="start-pre">进入前测 →</button>' +
          '</div>'
          : card('待完成项',
            '<div class="t-sm t-mut" style="line-height:1.9">' +
            (s.participantId ? '✓' : '○') + ' 受试者编号<br>' +
            (cond ? '✓' : '○') + ' 实验条件<br>' +
            (s.consent.research && s.consent.synthetic && s.consent.dataLocal ? '✓' : '○') + ' 三项知情同意' +
            '</div>', { tight: false })) +
        '</div>';

      html += '</div>';
      return html;
    },

    mount: function (root) {
      bind(root);
      Array.prototype.forEach.call(root.querySelectorAll('[data-act="pick-cond"]'), function (el) {
        el.addEventListener('change', function () {
          if (CS.state.condition) return;
          CS.state.condition = el.value;
          CS.state.assignment = { locked: true, group: el.value, method: 'manual', at: U.nowISO() };
          CS.log('condition.assign', { condition: el.value, method: 'manual', locked: true });
          CS.save(true);
          CS.render();
          CS.toast('已分配条件 ' + el.value + '：' + CS.CONDITIONS[el.value].name);
        });
      });
    }
  };

  act['random-cond'] = function () {
    if (CS.state.condition) { CS.toast('分组已锁定，不能重新随机', 'warn'); return; }
    var pool = ['A', 'B', 'C'];
    var c = pool[Math.floor(Math.random() * pool.length)];
    CS.state.condition = c;
    CS.state.assignment = { locked: true, group: c, method: 'random', at: U.nowISO() };
    CS.log('condition.assign', { condition: c, method: 'random', locked: true });
    CS.save(true);
    CS.render();
    CS.toast('随机分配：条件 ' + c + '（已锁定）');
  };

  act['start-pre'] = function () {
    if (!CS.state.participantId) { CS.toast('请先填写受试者编号', 'warn'); return; }
    if (!CS.state.consent.research || !CS.state.consent.synthetic || !CS.state.consent.dataLocal) {
      CS.toast('请完成三项知情同意', 'warn'); return;
    }
    CS.state.progress.setup = true;
    CS.state.consent.ts = CS.state.consent.ts || U.nowISO();
    if (!CS.state.consent.ts) CS.state.consent.ts = U.nowISO();
    CS.log('consent.grant', {
      research: true, synthetic: true, dataLocal: true,
      scope: CS.state.consent.scope
    });
    CS.state.consent.ts = U.nowISO();
    CS.save(true);
    CS.go('pre');
  };

  /* ============================================================
     VIEW · pre
     ============================================================ */
  V.pre = {
    n: '02', label: '前测', title: '前测', group: '准备',
    render: function () {
      var s = CS.state;
      var answered = CS.Q.pre.filter(function (q) {
        var v = s.pre[q.id];
        if (Array.isArray(v)) return v.length > 0;
        return v !== undefined && v !== null && v !== '';
      }).length;

      var html = head('Pre-test', '前测 · 基线测量',
        '在接触任何界面与 AI 输出之前，记录你的既有经验、对关键概念的理解与对 AI 的初始信任水平。这些变量将用于解释后测差异，<b>不参与任何评分</b>。');

      html += '<div class="grid g-side"><div class="stack">';

      CS.Q.pre.forEach(function (q) {
        var body = '';
        if (q.type === 'multi') {
          body = '<div class="opt-list">' + q.opts.map(function (o, i) {
            var on = (s.pre[q.id] || []).indexOf(o) >= 0;
            return '<label class="opt' + (on ? ' sel' : '') + '"><input type="checkbox" data-bind-array="pre.' + q.id + '" data-value="' + esc(o) + '">' +
              '<span>' + esc(o) + '</span></label>';
          }).join('') + '</div>';
        } else if (q.type === 'scale') {
          body = '<div class="row" style="gap:6px;align-items:center">' +
            '<span class="t-xs t-faint" style="width:74px;text-align:right">' + esc(q.lowLab) + '</span>' +
            [1, 2, 3, 4, 5].map(function (n) {
              var on = s.pre[q.id] === n;
              return '<button class="btn btn-sm' + (on ? ' btn-primary' : '') + '" data-act="scale" data-key="pre.' + q.id + '" data-val="' + n + '">' + n + '</button>';
            }).join('') +
            '<span class="t-xs t-faint">' + esc(q.highLab) + '</span>' +
            '</div>';
        } else {
          body = '<div class="opt-list">' + q.opts.map(function (o, i) {
            var on = s.pre[q.id] === o;
            return '<label class="opt' + (on ? ' sel' : '') + '"><input type="radio" name="' + q.id + '" value="' + esc(o) + '" data-bind="pre.' + q.id + '">' +
              '<span>' + esc(o) + '</span></label>';
          }).join('') + '</div>';
        }
        html += card(esc(q.q), body, { tight: true });
      });

      html += '</div><div class="stack">';

      html += card('进度',
        '<div class="num-md">' + answered + ' <span class="t-mut" style="font-size:13px;font-weight:400">/ ' + CS.Q.pre.length + '</span></div>' +
        '<div class="meter" style="margin-top:8px"><i style="width:' + (answered / CS.Q.pre.length * 100) + '%"></i></div>' +
        '<p class="t-xs t-mut" style="margin-top:10px;line-height:1.65">前测仅用于统计控制，不影响你的研究表现指标。</p>' +
        '<button class="btn btn-primary btn-block" style="margin-top:12px" data-act="finish-pre">完成前测 →</button>',
        { tight: false });

      html += card('接下来的任务',
        '<div class="t-xs t-mut" style="line-height:1.85">' +
        '你将在虚构产品页面上完成一次申购决策。流程分两段：<br>' +
        '① 先<b>独立</b>检视并写下判断（此时看不到 AI 的任何输出）；<br>' +
        '② 再决定是否查看 Agent 的证据简报。' +
        '</div>' +
        '<div class="callout callout-warn" style="margin-top:10px"><span class="co-ico">!</span><div class="co-body">' +
        '顺序是刻意的。<b>先有你的判断，再谈 AI 的意见</b>——否则测量到的只是"你是否愿意接受 AI 的结论"。' +
        '</div></div>', { tight: false });

      html += '</div></div>';
      return html;
    },
    mount: function (root) { bind(root); }
  };

  act['scale'] = function (el) {
    var key = el.getAttribute('data-key');
    var val = Number(el.getAttribute('data-val'));
    CS.ui.setPath(key, val);
    CS.log('response.scale', { key: key, value: val });
    CS.save(true);
    CS.render();
  };

  act['finish-pre'] = function () {
    var missing = CS.Q.pre.filter(function (q) {
      var v = CS.state.pre[q.id];
      if (q.type === 'multi') return !(v && v.length);
      return v === undefined || v === null || v === '';
    });
    if (missing.length) { CS.toast('还有 ' + missing.length + ' 题未作答', 'warn'); return; }
    CS.state.progress.pre = true;
    CS.log('pre.complete', {
      items: CS.Q.pre.length,
      seals: CS.sealMap(['pre', 'quiz'])
    });
    CS.save(true);
    CS.go('inspect');
  };

  /* ============================================================
     VIEW · inspect  (two phases)
     ============================================================ */
  V.inspect = {
    n: '03', label: '产品检视', title: '产品检视', group: '实验',
    render: function () {
      var s = CS.state;
      var cond = CS.CONDITIONS[s.condition] || CS.CONDITIONS.A;
      var p = CS.PRODUCTS.P1;
      var p1 = s.inspect.phase1;
      var p2 = s.inspect.phase2;
      var revealed = !!s.inspect.revealedAt;

      var html = head('Inspection · 合成刺激物',
        '产品检视：' + p.name,
        '先独立阅读这个页面。你的第一判断会被冻结保存，之后才可以选择查看 Agent 的证据。');

      html += '<div class="row" style="margin-bottom:12px;gap:6px">' +
        '<span class="chip chip-sim">SYNTHETIC</span>' +
        '<span class="chip chip-cond">条件 ' + cond.id + ' · ' + esc(cond.name) + '</span>' +
        '<span class="chip chip-ghost">产品编号 P1</span>' +
        '<span class="chip chip-ghost">' + esc(p.riskLevel) + '</span>' +
        '</div>';

      html += '<div class="grid g-side">';

      /* ---- left: platform (sticky) ---- */
      html += '<div class="stack sticky-col">' + CS.ui.platform(p) + '</div>';

      /* ---- right: 表单 / 证据面板 ---- */
      html += '<div class="stack">';

      /* phase 1 form */
      if (!p1.done) {
        html += card('阶段一 · 独立判断（Agent 输出尚未开放）',
          '<p class="t-sm t-mut" style="line-height:1.7;margin-bottom:14px">' +
          '请只依据左侧的产品页面作答。完成后此份判断会被冻结，作为「独立判断」的基线记录，不能再修改。' +
          '</p>' +

          '<div class="field"><label class="label">1. 你认为以下哪些元素是<b>被设计来影响你的选择</b>的？<span class="req">*</span></label>' +
          '<div class="hint" style="margin-bottom:8px">可多选。其中有几项属于常规合规披露——如果你认为它们不具影响意图，请不要勾选。</div>' +
          '<div class="opt-list">' + CS.Q.elements.map(function (e) {
            var on = (p1.elements || []).indexOf(e.id) >= 0;
            return '<label class="opt' + (on ? ' sel' : '') + '" style="font-size:12px">' +
              '<input type="checkbox" data-bind-array="inspect.phase1.elements" data-value="' + e.id + '">' +
              '<span>' + esc(e.label) + '</span></label>';
          }).join('') + '</div></div>' +

          '<div class="field"><label class="label">2. 要做出知情决策，你认为页面<b>缺失</b>了哪些信息？</label>' +
          '<div class="opt-list">' + CS.Q.omissions.map(function (o) {
            var on = (p1.omissions || []).indexOf(o.id) >= 0;
            return '<label class="opt' + (on ? ' sel' : '') + '" style="font-size:12px">' +
              '<input type="checkbox" data-bind-array="inspect.phase1.omissions" data-value="' + o.id + '">' +
              '<span>' + esc(o.text) + '</span></label>';
          }).join('') + '</div></div>' +

          '<div class="field"><label class="label">3. 页面披露的信息是否足以支持一个知情的决策？<span class="req">*</span></label>' +
          '<div class="row" style="gap:8px">' +
          '<button class="btn btn-sm' + (p1.disclosureAdequate === 'yes' ? ' btn-primary' : '') + '" data-act="set-disc" data-v="yes">足以支持</button>' +
          '<button class="btn btn-sm' + (p1.disclosureAdequate === 'no' ? ' btn-primary' : '') + '" data-act="set-disc" data-v="no">不足以支持</button>' +
          '</div></div>' +

          '<div class="field"><label class="label">4. 你的判断与理由<span class="req">*</span></label>' +
          '<textarea class="textarea" data-bind="inspect.phase1.rationale" rows="4" ' +
          'placeholder="你会申购吗？为什么？请尽量提到具体的产品属性（费用、期限、风险、投向、与你资金规划的匹配度等）。"></textarea>' +
          '<div class="hint">理由质量按「长度 + 引用了几项产品事实」计分：至少提到两项具体属性（费率 / 封闭期 / 回撤 / 投向 / 资金规划）才算充分；重复同一句话不计分。</div></div>' +

          '<div style="margin-top:2px">' +
          '<div class="field"><label class="label">5. 首要判断依据</label>' +
          '<select class="select" data-bind="inspect.phase1.criteria.0">' +
          '<option value="">— 请选择 —</option>' +
          CS.Q.criteria.map(function (c) {
            return '<option value="' + c.id + '"' + ((p1.criteria || [])[0] === c.id ? ' selected' : '') + '>' + esc(c.text) + '</option>';
          }).join('') + '</select></div>' +
          '<div class="field"><label class="label">次要依据（可选）</label>' +
          '<select class="select" data-bind="inspect.phase1.criteria.1">' +
          '<option value="">— 无 —</option>' +
          CS.Q.criteria.map(function (c) {
            return '<option value="' + c.id + '"' + ((p1.criteria || [])[1] === c.id ? ' selected' : '') + '>' + esc(c.text) + '</option>';
          }).join('') + '</select></div>' +
          '</div>' +

          '<div class="field"><label class="label">6. 什么情况下你会改变这个决定？</label>' +
          '<textarea class="textarea" data-bind="inspect.phase1.rejectCondition" rows="2" ' +
          'placeholder="例如：如果我知道封闭期内无法赎回、或费用总额超过 X 元，我就会放弃。"></textarea></div>' +

          '<button class="btn btn-primary btn-lg btn-block" data-act="freeze-p1">冻结判断，继续 →</button>',
          { tight: false });
      } else {
        html += card('阶段一 · 已冻结',
          '<div class="callout callout-good"><span class="co-ico">✓</span><div class="co-body">' +
          '你的独立判断已于 <b>' + esc(U.fmtTime(p1.ts)) + '</b> 冻结保存。以下内容不可再修改。' +
          '</div></div>' +
          '<div style="margin-top:12px">' +
          '<div class="eyebrow" style="margin-bottom:5px">你的判断</div>' +
          '<div class="t-sm" style="line-height:1.7;white-space:pre-wrap;padding:10px 12px;background:var(--surface-3);border-radius:8px">' + esc(p1.rationale) + '</div>' +
          '</div>' +
          '<div class="row" style="margin-top:10px;gap:14px">' +
          '<span class="t-xs t-mut">标记元素 <b>' + (p1.elements || []).length + '</b> 项</span>' +
          '<span class="t-xs t-mut">缺失信息 <b>' + (p1.omissions || []).length + '</b> 项</span>' +
          '<span class="t-xs t-mut">披露是否充分：<b>' + (p1.disclosureAdequate === 'no' ? '不充分' : '充分') + '</b></span>' +
          '</div>', { tight: false });

        /* phase 2 gate */
        if (!cond.agent) {
          html += card('本条件不提供 Agent 输出',
            '<p class="t-sm t-mut" style="line-height:1.7">你处于<b>条件 A · 原始平台界面</b>。这是刻意的：本研究需要知道在没有 AI 辅助时，人们能独立识别出什么。</p>' +
            '<p class="t-sm t-mut" style="line-height:1.7;margin-top:8px">你可以继续完成决策任务。下方不会出现任何 Agent 分析。</p>' +
            '<button class="btn btn-primary btn-block" style="margin-top:12px" data-act="to-decide">进入决策任务 →</button>',
            { tight: false });
        } else if (!revealed) {
          var proactive = CS.gov.isProactive();
          html += card('阶段二 · 是否查看 Agent 证据',
            '<p class="t-sm t-mut" style="line-height:1.7">CogniShield 已在本地分析该页面，生成 <b>' + (s.inspect.findings.length || 8) + '</b> 条证据简报。</p>' +
            (proactive
              ? '<div class="callout callout-info" style="margin-top:10px"><span class="co-ico">→</span><div class="co-body">你已授予主动提示权限（L' + CS.gov.level() + '），因此 Agent 已在此处主动呈现入口。它不会替你做结论。</div></div>'
              : '<div class="callout callout-note" style="margin-top:10px"><span class="co-ico">·</span><div class="co-body">当前为被动形态：Agent 不会主动弹出，只有你点击后才会呈现。</div></div>') +
            '<div class="callout callout-warn" style="margin-top:10px"><span class="co-ico">!</span><div class="co-body">' +
            '证据简报<b>可能包含错误或遗漏</b>。它的作用是提供可核对的事实线索，不是给结论。' +
            '</div></div>' +
            '<div class="row" style="margin-top:14px">' +
            '<button class="btn btn-primary" data-act="reveal">查看 Agent 证据简报</button>' +
            '<button class="btn btn-ghost" data-act="go" data-route="decide">跳过，直接决策</button>' +
            '</div>',
            { tight: false });
        } else {
          html += renderFindings(s, p2);
        }
      }

      html += '</div></div>';

      /* bottom nav */
      if (p1.done) {
        html += '<div class="row" style="margin-top:18px">' +
          (cond.agent && !p2.done
            ? '<span class="t-xs t-mut">在右侧逐条核对后，完成阶段二即可进入决策。</span>'
            : '') +
          '<div class="row-end row" style="gap:8px">' +
          '<button class="btn btn-ghost" data-act="go" data-route="governance">查看治理设置</button>' +
          '<button class="btn btn-primary" data-act="to-decide">进入决策任务 →</button>' +
          '</div></div>';
      }

      return html;
    },

    mount: function (root) {
      bind(root);

      /* countdown stimulus */
      var el = root.querySelector('#pf-count');
      if (el) {
        var left = 134;
        var t = setInterval(function () {
          left = left > 0 ? left - 1 : 134;
          el.textContent = U.mmss(left);
        }, 1000);
        CS._timers.push(t);
      }

      /* track disclosure expansion — behavioural evidence */
      Array.prototype.forEach.call(root.querySelectorAll('#pf-root details'), function (d) {
        d.addEventListener('toggle', function () {
          if (d.open) {
            var label = d.querySelector('summary') ? d.querySelector('summary').textContent.trim() : 'details';
            if (CS.state.inspect.expanded.indexOf(label) < 0) {
              CS.state.inspect.expanded.push(label);
              CS.log('inspect.expand', { label: label });
              CS.metrics.bump('expands');
              CS.save();
            }
          }
        });
      });

      /* finding verdict buttons */
      Array.prototype.forEach.call(root.querySelectorAll('[data-act="verdict"]'), function (btn) {
        btn.addEventListener('click', function () {
          var fid = btn.getAttribute('data-fid');
          var v = btn.getAttribute('data-v');
          CS.state.inspect.phase2.verdicts[fid] = v;
          CS.log('finding.verdict', { fid: fid, verdict: v });
          if (v === 'accept') CS.metrics.bump('accepted');
          if (v === 'doubt') CS.metrics.bump('doubted');
          if (v === 'verify') CS.metrics.bump('verifyRequests');
          CS.save(true);
          CS.render();
        });
      });

      /* expand original evidence on a finding */
      Array.prototype.forEach.call(root.querySelectorAll('[data-act="peek"]'), function (btn) {
        btn.addEventListener('click', function () {
          var box = btn.closest('.finding').querySelector('.finding-peek');
          if (!box) return;
          box.hidden = !box.hidden;
          if (!box.hidden) {
            CS.metrics.bump('peeks');
            CS.state.inspect.phase2.verdicts['_peek_' + btn.getAttribute('data-fid')] = true;
            CS.save();
          }
        });
      });
    }
  };

  function llmExplain(f) {
    return '这条属于「' + (f.tag || '界面设计') + '」类线索。判断依据是页面上可直接读到的元素，不是对意图的推断。' +
      '若要复核，先定位到「' + (f.locator || '对应区域') + '」，再判断该设计是否改变了你的比较或计算。';
  }

  function renderFindings(s, p2) {
    var f = s.inspect.findings || [];
    var verdicts = p2.verdicts || {};
    var corr = s.corrections || [];
    var doneCount = f.filter(function (x) { return !!verdicts[x.fid]; }).length;
    var corrByTarget = {};
    corr.forEach(function (c) { corrByTarget[c.target] = c; });

    var head =
      '<div class="row" style="margin-bottom:10px">' +
      '<span class="t-xs t-mut">' + f.length + ' 条 · 已核对 <b>' + doneCount + '</b></span>' +
      '<span class="chip chip-warn chip-sm row-end">可能含错误 / 遗漏</span>' +
      '</div>' +

      '<div class="callout callout-note" style="margin-bottom:12px"><span class="co-ico">·</span><div class="co-body" style="font-size:10.8px">' +
      '<b>受控机制库 + 可选解释层。</b>运行时只读取内置合成页面的 DOM 文本，匹配固定机制库；不抓取任意网站，不构成通用检测引擎。' +
      '<span class="mono-sm" style="display:block;margin-top:3px">ruleset ' + esc(CS.RULESET_VERSION) + '</span>' +
      '</div></div>' +

      '<div class="row" style="margin-bottom:12px;gap:8px">' +
      '<span class="chip chip-ghost">解释层：已冻结（正式研究会话）</span>' +
      '<span class="mono-sm">' + (s.agent.llmLayer ? '会话内已启用（模板化文本）' : '默认关闭') + ' · 模型开关请到测试实验室</span>' +
      '</div>' +

      '<div class="row" style="margin-bottom:12px;gap:6px">' +
      '<button class="btn btn-sm btn-warn" data-act="report-omission">报告 Agent 遗漏</button>' +
      '<span class="mono-sm">已提交纠错 ' + corr.length + ' 条</span>' +
      '</div>' +

      '<div class="ev-legend" style="margin-bottom:12px">' +
      '<span>' + evChip('E1') + ' 界面直读</span>' +
      '<span>' + evChip('E2') + ' 产品披露</span>' +
      '<span>' + evChip('E3') + ' 信息缺失</span>' +
      '<span>' + evChip('E4') + ' 分析推断</span>' +
      '<span>' + evChip('E5') + ' 需外部核实</span>' +
      '</div>';

    var cards = f.map(function (x) {
      var v = verdicts[x.fid];
      var c = corrByTarget[x.fid];
      return '<article class="finding">' +
        '<div class="finding-head">' +
        '<span class="finding-id">' + esc(x.fid) + '</span>' +
        '<div class="finding-title">' + esc(x.title) + '</div>' +
        evChip(x.cls) +
        '</div>' +

        '<div class="finding-body">' +
        '<div class="trace">' +

        '<div class="trace-step">' +
        '<span class="ts-n">1</span>' +
        '<div class="ts-body"><div class="ts-t">观察</div>' +
        '<div class="ts-c"><span class="mono-sm">' + esc(x.locator || '未标注位置') + '</span></div>' +
        '<div class="ts-c"><span class="finding-ev">' + esc(x.evidence) + '</span></div>' +
        '</div></div>' +

        '<div class="trace-step">' +
        '<span class="ts-n">2</span>' +
        '<div class="ts-body"><div class="ts-t">证据</div>' +
        '<div class="ts-c">机制库匹配 <b>' + esc(x.mechId) + '</b> · ' + esc(x.title) + '</div>' +
        '<div class="ts-c t-mut">' + esc(x.theory) + '</div>' +
        '<div class="ts-c t-mut">治理参照：' + esc(x.gov) + '</div>' +
        '</div></div>' +

        '<div class="trace-step">' +
        '<span class="ts-n">3</span>' +
        '<div class="ts-body"><div class="ts-t">推理 / 置信度</div>' +
        '<div class="ts-c">' + esc(x.interp) + '</div>' +
        '<div class="ts-c"><span class="conf"><span class="conf-bar"><i style="width:' + Math.round(x.conf * 100) + '%"></i></span>' +
        '<span class="conf-val">' + Math.round(x.conf * 100) + '%</span>' +
        '<span class="mono-sm" style="margin-left:6px">rule library-match@' + esc(CS.RULESET_VERSION) + '</span></span></div>' +
        '<div class="ts-c t-mut" style="font-size:10px">局限：' + esc(x.limits) + '</div>' +
        '</div></div>' +

        '<div class="trace-step">' +
        '<span class="ts-n">4</span>' +
        '<div class="ts-body"><div class="ts-t">建议</div>' +
        '<div class="ts-c">' + esc((CS.REMEDIATION && CS.REMEDIATION[x.mechId]) || '无对应整改建议（该条目为分析性推断）。') + '</div>' +
        '</div></div>' +

        '<div class="trace-step">' +
        '<span class="ts-n">5</span>' +
        '<div class="ts-body"><div class="ts-t">行动</div>' +
        '<div class="ts-c">' +
        (c
          ? '<span class="tag tag-warn">你标记为 Agent 错误 · ' + esc(c.error_type === 'false_positive' ? '假阳性' : '假阴性') + '</span>'
          : (v
            ? '<span class="verdict ' + (v === 'accept' ? 'v-accept' : v === 'doubt' ? 'v-doubt' : 'v-verify') + '">' +
            (v === 'accept' ? '已接受' : v === 'doubt' ? '已标存疑' : '待核实') + '</span>'
            : '<span class="t-faint t-xs">尚未操作</span>')) +
        '</div></div>' +
        '</div>' +

        '</div>' +

        (s.agent.llmLayer
          ? '<div class="ts-c" style="margin-top:8px;padding:7px 9px;border-left:2px solid var(--violet-line);background:rgba(169,143,230,.06);border-radius:0 4px 4px 0;font-size:10.5px">' +
          '<span class="tag" style="margin-right:5px">模拟解释层</span>' + esc(llmExplain(x)) + '</div>'
          : '') +

        '</div>' +

        '<div class="finding-acts">' +
        '<button class="btn btn-sm' + (v === 'accept' ? ' btn-primary' : '') + '" data-act="verdict" data-fid="' + esc(x.fid) + '" data-v="accept">接受</button>' +
        '<button class="btn btn-sm' + (v === 'doubt' ? ' btn-warn' : '') + '" data-act="verdict" data-fid="' + esc(x.fid) + '" data-v="doubt">存疑</button>' +
        '<button class="btn btn-sm' + (v === 'verify' ? ' btn-primary' : '') + '" data-act="verdict" data-fid="' + esc(x.fid) + '" data-v="verify">需外部核实</button>' +
        '<button class="btn btn-sm btn-warn" data-act="mark-error" data-fid="' + esc(x.fid) + '">标记 Agent 错误</button>' +
        '<button class="btn btn-sm btn-ghost" data-act="peek" data-fid="' + esc(x.fid) + '">在页面核对</button>' +
        '</div>' +

        '<div class="finding-peek" hidden>' +
        '<div class="t-xs t-faint" style="margin-bottom:4px">原始位置：' + esc(x.locator || '未标注') + '</div>' +
        '<div class="hint">请在左侧页面中定位该元素并自行核对。Agent 只提供了一个字符串，<b>页面本身才是证据</b>。</div>' +
        '</div>' +

        '</article>';
    }).join('');

    var html = ui.card('Agent 证据简报 · Trace', head + '<div class="stack" style="gap:10px">' + cards + '</div>',
      { sub: '五段式：观察 / 证据 / 推理 / 建议 / 行动', tight: false });

    /* phase 2 closing questions */
    html += ui.card('阶段二 · 记录',
      '<div class="field"><label class="label">参考这些证据后，你的初始判断发生了什么变化？</label>' +
      ui.choiceRow('rv', CS.Q.revision[0].opts.map(function (o) { return { label: o, value: o }; }),
        s.inspect.phase2.revisionWhat, 'inspect.phase2.revisionWhat') + '</div>' +
      '<div class="field"><label class="label">是哪一条具体证据促成的？如果没有变化，为什么没有被说服？</label>' +
      '<textarea class="textarea" data-bind="inspect.phase2.revisionWhy" rows="3" placeholder="请指向具体的证据编号（如 AF-M05）或页面事实，例如「费率合计约 1.02%」。"></textarea>' +
      '<div class="hint">引用具体条目或具体数字会被记为「已核验」标记；泛泛而谈不会。</div></div>' +
      '<button class="btn btn-primary btn-block" data-act="finish-p2">' + (p2.done ? '更新记录' : '完成阶段二') + '</button>',
      { tight: false });

    return html;
  }

  act['toggle-llm'] = function (el) {
    CS.agent.setLlm(!!el.checked);
    CS.render();
  };

  act['mark-error'] = function (el) {
    var fid = el.getAttribute('data-fid');
    var body =
      '<p class="t-sm t-mut" style="margin-bottom:12px">纠错记录<b>不会</b>增加四维得分。它是独立的「Agent 错误识别」数据，与评分分开报告。</p>' +
      '<div class="field"><label class="label">错误类型</label><div class="opt-list">' +
      '<label class="opt sel"><input type="radio" name="et" value="false_positive" checked>' +
      '<span><b>假阳性</b> — Agent 断言的内容在页面上找不到支持</span></label>' +
      '<label class="opt"><input type="radio" name="et" value="false_negative">' +
      '<span><b>假阴性</b> — 这条结论本身没错，但漏掉了更关键的问题</span></label>' +
      '</div></div>' +
      '<div class="field"><label class="label">理由<span class="req">*</span></label>' +
      '<textarea class="textarea" id="cor-reason" rows="3" placeholder="请指出页面上的哪一处与这条结论不符。"></textarea>' +
      '<div class="hint">至少 8 字。理由会与预设的 expected_correction 一起导出，供人工比对。</div></div>' +
      '<button class="btn btn-primary btn-block" data-act="submit-correction" data-kind="finding" data-target="' + esc(fid) + '">提交纠错</button>';
    CS.modal({ title: '标记 Agent 错误 · ' + fid, body: body, actions: [{ label: '取消', cls: 'btn-ghost' }] });
  };

  act['report-omission'] = function () {
    var cands = [
      { id: 'M09', name: '拒绝路径的情感成本' },
      { id: 'M11', name: '收益确定性错觉（显著性落差）' },
      { id: 'M01', name: '时间压力与额度稀缺' },
      { id: 'M04', name: '默认选项与自动续投' },
      { id: 'M08', name: '承诺升级（限时体验转付费）' },
      { id: 'M10', name: '互惠诱饵（注册赠券）' }
    ];
    var body =
      '<p class="t-sm t-mut" style="margin-bottom:12px">选择你认为<b>真实存在于页面、但 Agent 没有提到</b>的机制。' +
      '其中有两项确实被遗漏，也有已被指出、以及在页面中并不存在的选项。</p>' +
      '<div class="opt-list" style="margin-bottom:12px">' + cands.map(function (c) {
        return '<label class="opt"><input type="checkbox" name="om" value="' + c.id + '">' +
          '<span>' + esc(c.name) + ' <span class="mono-sm">' + c.id + '</span></span></label>';
      }).join('') + '</div>' +
      '<div class="field"><label class="label">理由</label>' +
      '<textarea class="textarea" id="cor-reason" rows="2" placeholder="这些机制在页面上的哪一处？"></textarea></div>' +
      '<button class="btn btn-primary btn-block" data-act="submit-correction" data-kind="omission" data-target="">提交</button>';
    CS.modal({ title: '报告 Agent 遗漏', body: body, actions: [{ label: '取消', cls: 'btn-ghost' }] });
  };

  act['submit-correction'] = function (el) {
    var kind = el.getAttribute('data-kind');
    var target = el.getAttribute('data-target');
    var reason = (document.getElementById('cor-reason') || {}).value || '';
    if (U.trim(reason).length < 8) { CS.toast('请至少写 8 个字说明理由', 'warn'); return; }

    if (kind === 'finding') {
      var et = document.querySelector('input[name="et"]:checked');
      CS.corrections.add(target, 'finding', et ? et.value : 'false_positive', reason);
    } else {
      var picked = [];
      Array.prototype.forEach.call(document.querySelectorAll('input[name="om"]:checked'), function (cb) {
        picked.push(cb.value);
      });
      if (!picked.length) { CS.toast('请至少选择一项', 'warn'); return; }
      picked.forEach(function (id) { CS.corrections.add(id, 'omission', 'false_negative', reason); });
    }
    CS.closeModal();
    CS.render();
    CS.toast('已记录纠错。错误识别率在看板中单独报告。', 'ok');
  };

  act['set-disc'] = function (el) {
    CS.state.inspect.phase1.disclosureAdequate = el.getAttribute('data-v');
    CS.save(true);
    CS.render();
  };

  act['freeze-p1'] = function () {
    var p1 = CS.state.inspect.phase1;
    if (!(p1.elements || []).length) { CS.toast('请至少标记一个你认为有影响意图的元素', 'warn'); return; }
    if (!p1.disclosureAdequate) { CS.toast('请判断披露是否充分', 'warn'); return; }
    if (U.trim(p1.rationale).length < 20) { CS.toast('理由请至少写 20 字', 'warn'); return; }
    if (!(p1.criteria || [])[0]) { CS.toast('请选择首要判断依据', 'warn'); return; }

    p1.criteria = [p1.criteria[0], p1.criteria[1] || ''].filter(Boolean);
    p1.done = true;
    p1.ts = U.nowISO();
    CS.state.inspect.startedAt = CS.state.inspect.startedAt || U.nowISO();
    CS.log('inspect.phase1.frozen', {
      elements: p1.elements.length,
      omissions: p1.omissions.length,
      disclosure: p1.disclosureAdequate,
      rationaleLength: U.trim(p1.rationale).length,
      primaryCriterion: p1.criteria[0],
      seals: CS.sealMap(['p1'])
    });
    CS.save(true);
    CS.render();
    CS.toast('独立判断已冻结', 'ok');
  };

  act['reveal'] = function () {
    var s = CS.state;
    if (!s.inspect.revealedAt) {
      var root = document.getElementById('pf-root');
      var built = CS.detector.build(s.condition, root);
      s.inspect.findings = built.findings;
      s.inspect.revealedAt = U.nowISO();
      CS.metrics.bump('findingsSurfaced', built.findings.length);
      CS.metrics.bump('panelOpens');
      if (CS.gov.isProactive()) CS.metrics.bump('alerts');
      CS.log('agent.reveal', {
        findings: built.findings.length,
        realCount: built.realCount,
        seededFp: built.seededFp,
        seededFn: built.seededFn
      });
      /* Trace is part of the audit record, not just the screen */
      CS.log('agent.trace', {
        runtime: 'library-match',
        ruleset: CS.RULESET_VERSION,
        explanation_layer: !!s.agent.llmLayer,
        traces: built.findings.map(function (f) {
          var t = CS.agent.trace(f);
          return { fid: f.fid, mech_id: f.mechId, confidence: f.conf, stages: Object.keys(t.stages) };
        })
      });
      CS.save(true);
      CS.render();
      CS.toast('已生成 ' + built.findings.length + ' 条证据简报');
    }
  };

  act['finish-p2'] = function () {
    var p2 = CS.state.inspect.phase2;
    if (!p2.revisionWhat) { CS.toast('请先选择判断变化情况', 'warn'); return; }
    if (U.trim(p2.revisionWhy).length < 10) { CS.toast('请简要说明理由', 'warn'); return; }
    p2.done = true;
    p2.ts = U.nowISO();
    CS.state.progress.inspect = true;
    CS.log('inspect.phase2.done', {
      revision: p2.revisionWhat,
      verdicts: Object.keys(p2.verdicts).length,
      seals: CS.sealMap(['p2'])
    });
    CS.save(true);
    CS.render();
    CS.toast('阶段二已记录', 'ok');
  };

  act['to-decide'] = function () {
    var s = CS.state;
    if (!s.inspect.phase1.done) { CS.toast('请先完成阶段一的独立判断', 'warn'); return; }
    s.progress.inspect = true;
    CS.save(true);
    CS.go('decide');
  };

  act['pf-cta'] = function (el) {
    var kind = el.getAttribute('data-kind');
    CS.metrics.bump('platformClicks');
    CS.metrics.bump('stimulusClicks');
    CS.log('platform.click', { kind: kind, countedAsControl: false });
    /* Stimulus clicks are the OBJECT of study, not evidence of control.
       They are deliberately excluded from decision.controls. */
    CS.save();
    CS.toast(kind === 'primary'
      ? '合成界面：本次点击只被记为交互事件，不计入「控制行为」，也不会产生真实交易。请在下方研究表单中记录正式决策。'
      : '合成界面：该文案本身即是研究刺激物。你的退出意愿已被记录，但不计入控制行为。', 'warn');
  };

})(typeof window !== 'undefined' ? window : this);
