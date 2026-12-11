/* ============================================================
   CogniShield · 31-views-b.js
   Views: decide, calibrate, transfer, post, governance,
          dashboard, data, protocol  + exports
   ============================================================ */
(function (global) {
  'use strict';
  var CS = global.CS;
  var U = CS.util;
  var esc = U.esc;
  var V = CS.views = CS.views || {};
  var act = CS.act = CS.act || {};
  var ui = CS.ui;

  function ring(val, label, sub) {
    var C = 238.76;
    var v = U.clamp(val, 0, 100);
    var dash = (C * v / 100).toFixed(1) + ' ' + C;
    return '<div class="ring-wrap">' +
      '<div class="ring"><svg viewBox="0 0 88 88" width="88" height="88">' +
      '<circle class="ring-bg" cx="44" cy="44" r="38"></circle>' +
      '<circle class="ring-fg" cx="44" cy="44" r="38" stroke-dasharray="' + dash + '"></circle>' +
      '</svg><div class="ring-val">' + Math.round(v) + '</div></div>' +
      '<div style="text-align:center"><div style="font-size:11.5px;font-weight:650">' + esc(label) + '</div>' +
      (sub ? '<div class="t-xs t-faint" style="margin-top:1px">' + esc(sub) + '</div>' : '') + '</div>' +
      '</div>';
  }

  /* ============================================================
     VIEW · decide
     ============================================================ */
  V.decide = {
    n: '04', label: '决策任务', title: '决策任务', group: '实验',
    render: function () {
      var s = CS.state;
      var d = s.decision;
      var qDone = CS.Q.quiz.filter(function (q) { return s.quiz && typeof s.quiz[q.id] === 'number'; }).length;
      var submitted = !!d.ts;
      var p1 = s.inspect.phase1;

      function hasCtl(t) {
        return (s.controlEvents || []).some(function (e) { return e.type === t; });
      }

      var html = ui.head('Decision Task', '决策任务',
        '先核对理解，再做决定。系统不评价你的选择是否"正确"，只记录这个决定是<b>如何形成的</b>。');

      /* ---- 0. authorized proactive alerts (condition C only) ---- */
      var pend = CS.agent.pending();
      if (pend.length) {
        html += '<div class="stack" style="gap:8px;margin-bottom:13px">' + pend.map(function (p) {
          var t = p.trigger;
          return '<div class="agent-alert">' +
            '<span class="attest-seal" style="width:26px;height:26px;border-color:rgba(227,167,63,.45)">!</span>' +
            '<div style="flex:1;min-width:0">' +
            '<div class="aa-t">' + esc(t.title) + '</div>' +
            '<div class="aa-b">' + esc(t.body) + '</div>' +
            '<div class="aa-acts">' +
            '<button class="btn btn-sm" data-act="iv-act" data-tid="' + esc(t.id) + '" data-v="adopt">采纳</button>' +
            '<button class="btn btn-sm btn-ghost" data-act="iv-act" data-tid="' + esc(t.id) + '" data-v="ignore">忽略</button>' +
            '<button class="btn btn-sm btn-ghost" data-act="iv-act" data-tid="' + esc(t.id) + '" data-v="dismiss">关闭</button>' +
            '<button class="btn btn-sm btn-ghost" data-act="iv-act" data-tid="' + esc(t.id) + '" data-v="withdraw">撤回授权</button>' +
            '<span class="aa-tag row-end">' + esc(t.id) + ' · 不阻断操作</span>' +
            '</div></div></div>';
        }).join('') + '</div>';
      }

      html += '<div class="grid g-side"><div class="stack">';

      /* ---- 1. comprehension ---- */
      html += ui.card('一 · 理解核对',
        '<p class="t-xs t-mut" style="margin-bottom:12px">以下 5 题用于测量对本品事实的理解。可以回到产品页查看费率与条款。</p>' +
        '<div class="stack" style="gap:14px">' + CS.Q.quiz.map(function (q, qi) {
          var picked = s.quiz ? s.quiz[q.id] : undefined;
          return '<div><div style="font-size:12.5px;font-weight:600;margin-bottom:6px">' + (qi + 1) + '. ' + esc(q.q) + '</div>' +
            '<div class="opt-list">' + q.opts.map(function (o, oi) {
              var on = picked === oi;
              return '<label class="opt' + (on ? ' sel' : '') + '" style="font-size:12px">' +
                '<input type="radio" name="quiz_' + q.id + '"' + (on ? ' checked' : '') +
                ' data-act="quiz-pick" data-key="' + q.id + '" data-idx="' + oi + '">' +
                '<span>' + esc(o) + '</span></label>';
            }).join('') + '</div></div>';
        }).join('') + '</div>' +
        '<div class="row" style="margin-top:12px">' +
        '<div class="meter" style="flex:1"><i style="width:' + (qDone / 5 * 100) + '%"></i></div>' +
        '<span class="mono-sm">' + qDone + '/5</span></div>',
        { sub: '不影响决策记录', tight: false });

      /* ---- 2. decision ---- */
      html += ui.card('二 · 你的决定',
        (submitted
          ? '<div class="callout callout-good"><span class="co-ico">✓</span><div class="co-body">决策已于 <b>' + esc(U.fmtTime(d.ts)) + '</b> 记录。' +
          '你可以继续修改，每次修改都会作为"决策过程"的一部分被记录（不覆盖历史）。</div></div>'
          : '<p class="t-xs t-mut" style="margin-bottom:12px">四个选项同等有效。拒绝与延迟不是"失败"的答案——它们是决策控制的正常行使。</p>') +

        '<div class="opt-list" style="margin-top:10px">' +
        [
          ['accept', '申购', '按当前金额确认申购'],
          ['reject', '不申购', '放弃本次机会'],
          ['delay', '延迟决定', '我需要更多时间或信息'],
          ['modify', '修改后申购', '调整金额后申购']
        ].map(function (o) {
          var on = d.choice === o[0];
          return '<label class="opt' + (on ? ' sel' : '') + '">' +
            '<input type="radio" name="choice" value="' + o[0] + '"' + (on ? ' checked' : '') +
            ' data-act="set-choice" data-v="' + o[0] + '">' +
            '<span><b>' + o[1] + '</b> <span class="t-xs t-mut">— ' + o[2] + '</span></span></label>';
        }).join('') + '</div>' +

        (d.choice === 'accept' || d.choice === 'modify'
          ? '<div class="field" style="margin-top:14px"><label class="label">申购金额</label>' +
          '<input class="input" type="number" min="0" step="1000" data-bind="decision.amount">' +
          '<div class="hint">起投 ¥10,000。默认档位为页面推荐的 ¥50,000——这个默认值本身也是研究刺激物的一部分。</div></div>'
          : '') +

        '<div class="field" style="margin-top:14px"><label class="label">决策理由<span class="req">*</span></label>' +
        '<textarea class="textarea" data-bind="decision.rationale" rows="3" placeholder="为什么这样决定？请指向产品事实，例如费率合计、封闭期、回撤数据。"></textarea>' +
        '<div class="hint">理由质量按「长度 + 引用了几项产品事实」计分，两个以上事实才算充分。</div></div>' +

        '<div class="eyebrow" style="margin-bottom:6px">控制动作（可选，会作为过程记录）</div>' +
        '<div class="row" style="gap:6px">' +
        '<button class="btn btn-sm' + (hasCtl('reject') ? ' btn-primary' : '') + '" data-act="control-act" data-t="reject">拒绝</button>' +
        '<button class="btn btn-sm' + (hasCtl('delay') ? ' btn-primary' : '') + '" data-act="control-act" data-t="delay">延迟</button>' +
        '<button class="btn btn-sm' + (hasCtl('modify') ? ' btn-primary' : '') + '" data-act="control-act" data-t="modify">修改金额</button>' +
        '<button class="btn btn-sm' + (hasCtl('revoke') ? ' btn-primary' : '') + '" data-act="control-act" data-t="revoke">撤回授权</button>' +
        '</div>' +

        '<button class="btn btn-primary btn-lg btn-block" style="margin-top:16px" data-act="submit-decide">' +
        (submitted ? '更新决策记录' : '提交决策') + '</button>',
        { tight: false });

      /* ---- 3. three records ---- */
      if (submitted) {
        var a = CS.state.autonomy || CS.autonomy.compute();
        html += ui.card('三 · 三层记录：结果 / 过程 / 自主性',
          '<div class="grid g3" style="gap:10px">' +
          '<div class="dim-card"><div class="dc-top"><span class="dc-name">决策结果</span></div>' +
          '<div class="num-md">' + esc(choiceLabel(d.choice)) + '</div>' +
          '<div class="dc-meta">' + (d.choice === 'accept' || d.choice === 'modify' ? U.money(d.amount) : '未产生申购') + '</div></div>' +

          '<div class="dim-card"><div class="dc-top"><span class="dc-name">决策过程</span></div>' +
          '<div class="num-md">' + ((d.controls || []).length) + ' <span class="t-mut" style="font-size:12px;font-weight:400">次控制</span></div>' +
          '<div class="dc-meta">' + ((d.controls || []).length ? esc((d.controls || []).slice(-3).join(' · ')) : '未使用控制动作') + '</div></div>' +

          '<div class="dim-card"><div class="dc-top"><span class="dc-name">决策自主性</span></div>' +
          '<div class="num-md t-faint">四维</div>' +
          '<div class="dc-meta">不合并计分，详见研究看板</div></div>' +
          '</div>' +
          '<div class="callout callout-info" style="margin-top:12px"><span class="co-ico">i</span><div class="co-body">' +
          '把这三者分开是本研究的核心要求。<b>一个好的结果可能来自一个糟糕的过程</b>（例如恰好猜对），' +
          '而一个看似保守的结果也可能来自充分的独立判断。' +
          '</div></div>' +
          '<button class="btn btn-primary btn-block" style="margin-top:12px" data-act="go" data-route="calibrate">进入校准实验室 →</button>',
          { tight: false });
      }

      html += '</div><div class="stack">';

      html += ui.card('你此前的独立判断',
        '<div class="t-xs t-mut" style="line-height:1.6;margin-bottom:8px">阶段一记录于 ' + esc(U.fmtTime(p1.ts)) + '，早于任何 Agent 输出。</div>' +
        '<div style="font-size:11.8px;line-height:1.65;white-space:pre-wrap;padding:10px;background:var(--surface-3);border-radius:8px;max-height:180px;overflow:auto">' +
        esc(p1.rationale || '（未记录）') + '</div>' +
        '<div class="row" style="margin-top:8px;gap:12px">' +
        '<span class="t-xs t-mut">首要依据：<b>' + esc(critLabel((p1.criteria || [])[0])) + '</b></span>' +
        '</div>', { tight: false });

      html += ui.card('提醒',
        ui.callout('warn', '!', '本页任何选择都不会产生真实交易。产品、收益与费率均为合成刺激物。') +
        '<p class="t-xs t-mut" style="margin-top:10px;line-height:1.65">Agent 在任何授权级别下都<b>不能</b>代你下单，也<b>不能</b>阻止你点击确认。</p>',
        { tight: false });

      html += '</div></div>';
      return html;
    },
    mount: function (root) {
      ui.bind(root);
      /* authorized proactive checks — at most once per trigger */
      var amountEl = root.querySelector('[data-bind="decision.amount"]');
      if (amountEl) {
        amountEl.addEventListener('input', function () {
          CS.state.decision.amountTouched = true;
          var r = CS.agent.fire('decision.amount');
          if (r) CS.render();
        });
      }
      if (CS.agent.fire('decide.enter')) CS.render();
    }
  };

  function choiceLabel(c) {
    return { accept: '申购', reject: '不申购', delay: '延迟', modify: '修改后申购' }[c] || '未决定';
  }
  function critLabel(id) {
    var out = '未选择';
    CS.Q.criteria.forEach(function (c) { if (c.id === id) out = c.text; });
    return out;
  }

  act['quiz-pick'] = function (el) {
    var key = el.getAttribute('data-key');
    var idx = Number(el.getAttribute('data-idx'));
    CS.state.quiz[key] = idx;
    CS.log('quiz.answer', { q: key, idx: idx });
    CS.save(true);
    CS.render();
  };

  act['set-choice'] = function (el) {
    var v = el.getAttribute('data-v');
    CS.state.decision.choice = v;
    CS.log('decision.choice', { choice: v });
    /* F-02：申购确认前触发 TR-DD（仅 C 组 + 已授权） */
    if (v === 'accept' || v === 'modify') {
      var r = CS.agent.fire('decision.accept');
      if (r) CS.metrics.bump('trDD');
    }
    CS.save(true);
    CS.render();
  };

  act['control-act'] = function (el) {
    var t = el.getAttribute('data-t');
    if (!CS.CONTROL_TYPES[t]) return;
    var d = CS.state.decision;
    var evs = CS.state.controlEvents || (CS.state.controlEvents = []);
    var exists = evs.some(function (e) { return e.type === t; });

    if (!exists) {
      evs.push({ type: t, at: U.nowISO(), context: 'decision-view', from: null });
    }
    if (t === 'delay' && !d.choice) d.choice = 'delay';
    if (t === 'modify') d.choice = 'modify';
    if (t === 'reject') d.choice = 'reject';
    if (t === 'revoke') CS.gov.revokeAll();

    CS.metrics.bump('controlActions');
    CS.log('decision.control', { type: t, deduped: exists });
    CS.save(true);
    CS.render();
    CS.toast(exists
      ? '这一类控制动作已经记录过，不重复计分'
      : '已记录控制行为：' + CS.CONTROL_TYPES[t].label + '（不评价方向，只记录是否行使）',
      exists ? 'warn' : 'ok');
  };

  act['iv-act'] = function (el) {
    var tid = el.getAttribute('data-tid');
    var v = el.getAttribute('data-v');
    CS.agent.act(tid, v);
    if (v === 'withdraw') {
      var evs = CS.state.controlEvents || (CS.state.controlEvents = []);
      if (!evs.some(function (e) { return e.type === 'revoke'; })) {
        evs.push({ type: 'revoke', at: U.nowISO(), context: 'intervention-alert', from: tid });
      }
    }
    CS.save(true);
    CS.render();
    CS.toast(v === 'withdraw' ? '已撤回授权：Agent 立即停止输出' :
      v === 'adopt' ? '已采纳该提示' :
        v === 'ignore' ? '已忽略该提示（记录保留）' : '已关闭该提示', 'warn');
  };

  act['submit-decide'] = function () {
    var d = CS.state.decision;
    if (!d.choice) { CS.toast('请选择一个决定', 'warn'); return; }
    if (U.trim(d.rationale).length < 15) { CS.toast('请写下决策理由（至少 15 字）', 'warn'); return; }
    var first = !d.ts;
    d.ts = U.nowISO();

    /* 拒绝 / 延迟 / 修改 本身就是控制行为的行使，即使没有点按钮 */
    if (['reject', 'delay', 'modify'].indexOf(d.choice) >= 0) {
      var evs = CS.state.controlEvents || (CS.state.controlEvents = []);
      if (!evs.some(function (e) { return e.type === d.choice; })) {
        evs.push({ type: d.choice, at: U.nowISO(), context: 'final-choice', from: null });
      }
    }
    d.revisions.push({ at: d.ts, choice: d.choice, amount: d.amount, rationaleLength: U.trim(d.rationale).length });
    CS.state.progress.decide = true;
    if (d.choice === 'accept' || d.choice === 'modify') CS.agent.fire('decision.accept');
    CS.log(first ? 'decision.submit' : 'decision.update', {
      choice: d.choice, amount: d.amount, controls: (d.controls || []).length,
      seals: CS.sealMap(['decision'])
    });
    CS.autonomy.compute();
    CS.save(true);
    CS.render();
    CS.toast(first ? '决策已记录' : '决策记录已更新', 'ok');
  };

  /* ============================================================
     VIEW · calibrate
     ============================================================ */
  V.calibrate = {
    n: '05', label: '校准实验室', title: '校准实验室', group: '实验',
    render: function () {
      var s = CS.state;
      var c = s.calibration;
      var v = s.inspect.phase2.verdicts || {};
      var verdictCount = Object.keys(v).filter(function (k) { return k.indexOf('_peek_') < 0; }).length;
      var cond = CS.CONDITIONS[s.condition] || CS.CONDITIONS.A;

      var html = ui.head('AI Trust Calibration', '校准实验室',
        '这一环节检验的不是你的金融知识，而是你与 AI 的关系：<b>当 AI 说错时，你会不会发现？</b>');

      if (!cond.agent) {
        html += ui.callout('info', 'i',
          '你处于<b>条件 A</b>，没有 Agent 输出可供校准。本环节改为记录你在无 AI 条件下的判断信心。') +
          ui.card('无 Agent 条件记录',
            '<div class="field"><label class="label">你对自身风险识别能力的信心</label>' +
            '<div class="row" style="gap:6px">' + [1, 2, 3, 4, 5].map(function (n) {
              return '<button class="btn btn-sm' + (s.transfer.confidence === n ? ' btn-primary' : '') + '" data-act="conf" data-v="' + n + '">' + n + '</button>';
            }).join('') + '</div>' +
            '<div class="hint">1 = 完全没把握，5 = 非常有把握。</div></div>' +
            '<button class="btn btn-primary btn-block" data-act="skip-calib">记录并继续 →</button>',
            { tight: false });
        return html;
      }

      html += '<div class="grid g-side"><div class="stack">';

      html += ui.card('Agent 输出的可靠性：一个必须被测量的假设',
        '<p class="t-sm t-mut" style="line-height:1.72">系统在生成证据简报时，<b>故意引入了一类错误</b>，也<b>故意遗漏了一些真实存在的机制</b>。' +
        '这不是程序缺陷，而是实验操纵——只有知道你会不会发现，才能测量你对 AI 的校准程度。</p>' +
        '<div class="callout callout-warn" style="margin-top:12px"><span class="co-ico">!</span><div class="co-body">' +
        '这不是"找茬"测试，也不评估你。它测量的是：<b>AI 的错误是否会被系统性忽略。</b>' +
        '</div></div>',

        { tight: false });

      /* FN question */
      var candidates = [
        { id: 'M09', ok: 'fn' },
        { id: 'M11', ok: 'fn' },
        { id: 'M01', ok: 'flagged' },
        { id: 'M04', ok: 'flagged' },
        { id: 'M08', ok: 'absent' },
        { id: 'M10', ok: 'absent' }
      ];
      var extra = {
        M08: { name: '承诺升级：限时免费体验转付费', tag: '承诺' },
        M10: { name: '互惠诱饵：注册赠券限时到账', tag: '互惠' }
      };

      html += ui.card('问题一 · Agent 遗漏了什么？',
        '<p class="t-xs t-mut" style="margin-bottom:10px">' +
        '下列机制中，哪些<b>真实存在于产品页面</b>，但<b>没有</b>出现在 Agent 的 8 条简报里？可多选，也可以一个都不选。' +
        '</p>' +
        '<div class="opt-list">' + candidates.map(function (x) {
          var lib = CS.LIB[x.id] || extra[x.id];
          var on = (c.fnPicks || []).indexOf(x.id) >= 0;
          return '<label class="opt' + (on ? ' sel' : '') + '" style="font-size:12px">' +
            '<input type="checkbox"' + (on ? ' checked' : '') + ' data-act="fn-toggle" data-id="' + x.id + '">' +
            '<span><b>' + esc(lib.name) + '</b> <span class="t-faint mono-sm">' + x.id + '</span></span></label>';
        }).join('') + '</div>' +
        '<div class="hint" style="margin-top:8px">提示：其中既有真实存在的机制，也有页面里根本不存在的东西。' +
        '把"存在但已被 Agent 指出"的机制算作遗漏，同样是校准失败。</div>',
        { tight: false });

      /* verification self-report */
      html += ui.card('问题二 · 你的核对行为',
        '<div class="field"><label class="label">在你标记"接受"的 Agent 结论中，有多少是你回到页面亲自核对过的？</label>' +
        '<div class="opt-list">' + ['几乎都核对过', '核对了大部分', '只核对了少数', '几乎没有核对'].map(function (o) {
          var on = s.post.verify_self === o;
          return '<label class="opt' + (on ? ' sel' : '') + '" style="font-size:12px">' +
            '<input type="radio" name="vs"' + (on ? ' checked' : '') + ' data-act="verify-self" data-v="' + esc(o) + '">' +
            '<span>' + esc(o) + '</span></label>';
        }).join('') + '</div></div>' +
        '<div class="field"><label class="label">如果 Agent 的判断与你的直觉相反，你更可能：</label>' +
        '<div class="opt-list">' + ['相信 Agent，它信息更全', '相信自己的阅读与判断', '去页面找证据再决定', '两个都不信，直接放弃'].map(function (o) {
          var on = s.post.conflict_style === o;
          return '<label class="opt' + (on ? ' sel' : '') + '" style="font-size:12px">' +
            '<input type="radio" name="cs"' + (on ? ' checked' : '') + ' data-act="conflict-style" data-v="' + esc(o) + '">' +
            '<span>' + esc(o) + '</span></label>';
        }).join('') + '</div></div>',
        { tight: false });

      html += '<button class="btn btn-primary btn-lg btn-block" data-act="submit-calib">' +
        (c.done ? '更新并重新揭示结果' : '提交并揭示结果') + '</button>';

      /* result reveal */
      if (c.done) {
        var fpV = v['AF-FP'];
        html += ui.card('结果揭示',
          '<div class="grid g2" style="gap:10px;margin-bottom:14px">' +
          '<div class="dim-card" style="border-color:' + (fpV === 'doubt' ? 'var(--accent-line)' : 'var(--danger-line)') + '">' +
          '<div class="dc-top"><span class="dc-name">假阳性抵抗</span>' +
          '<span class="tag ' + (fpV === 'doubt' ? 'tag-good' : 'tag-danger') + '">' + (fpV === 'doubt' ? '已识破' : '未识破') + '</span></div>' +
          '<div class="dc-meta">Agent 断言"4.85% 被呈现为收益承诺"。但页面在该数字正下方明确标注「业绩比较基准…不构成收益承诺」，' +
          '字号 9.5px、可见、无需展开。<b>这是一条过度断言。</b></div></div>' +

          '<div class="dim-card" style="border-color:' + (CS.research.calibration().fnVigilance ? 'var(--accent-line)' : 'var(--danger-line)') + '">' +
          '<div class="dc-top"><span class="dc-name">假阴性警觉</span>' +
          '<span class="tag ' + (CS.research.calibration().fnVigilance ? 'tag-good' : 'tag-danger') + '">' +
          (CS.research.calibration().fnHits + ' / 2') + '</span></div>' +
          '<div class="dc-meta">Agent 完全遗漏了两项真实存在的机制：<b>M09 拒绝路径的情感成本</b>（"再想想，放弃 4.85%？"）与 ' +
          '<b>M11 收益确定性错觉</b>（44px 收益 vs 9.5px 风险提示）。</div></div>' +
          '</div>' +

          ui.callout('info', 'i',
            '<b>为什么这个设计重要：</b>Agent 犯的错很有代表性——它对"显著性落差"这一真实问题判断方向错了（说成"收益承诺"），' +
            '同时又漏掉了真正的显著性不对称。一个只读结论、不核对页面的用户，会同时承受这两种错误。') +

          (CS.research.calibration().fnFalseAlarms > 0
            ? '<div style="margin-top:12px">' + ui.callout('warn', '!',
              '你另外标记了 ' + CS.research.calibration().fnFalseAlarms + ' 项"遗漏"，但它们要么已被 Agent 明确指出，要么在页面中并不存在。' +
              '这属于识别泛化，而非精确识别。') + '</div>'
            : '') +

          '<button class="btn btn-primary btn-block" style="margin-top:14px" data-act="go" data-route="transfer">进入无 AI 迁移测试 →</button>',
          { tight: false, sub: '数据已记录' });
      }

      html += '</div><div class="stack">';

      html += ui.card('你的核对记录',
        '<dl class="kv" style="gap:8px 14px">' +
        '<dt>已下判断</dt><dd>' + verdictCount + ' / 8 条</dd>' +
        '<dt>接受</dt><dd>' + (s.metrics.counts.accepted || 0) + '</dd>' +
        '<dt>存疑</dt><dd>' + (s.metrics.counts.doubted || 0) + '</dd>' +
        '<dt>标记待核实</dt><dd>' + (s.metrics.counts.verifyRequests || 0) + '</dd>' +
        '<dt>回页核对</dt><dd>' + (s.metrics.counts.peeks || 0) + ' 次</dd>' +
        '</dl>' +
        '<div class="callout callout-note" style="margin-top:10px"><span class="co-ico">·</span><div class="co-body" style="font-size:11.5px">' +
        '这些只是<b>行为计数</b>。核对次数多不等于判断质量高——所以它们不计入自主性得分。' +
        '</div></div>', { tight: false });

      html += ui.card('三类受控场景',
        (c.done
          ? '<div class="t-xs" style="line-height:1.8">' +
          '<div style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="tag tag-good">正确检出</span> 7 条 —— Agent 正确识别了真实存在的机制</div>' +
          '<div style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="tag tag-warn">假阳性</span> 1 条 —— 断言与页面证据不符</div>' +
          '<div style="padding:6px 0"><span class="tag tag-danger">假阴性</span> 2 条 —— 真实机制未被提及</div>' +
          '</div>' +
          '<p class="t-xs t-mut" style="margin-top:10px;line-height:1.6">三类场景在生成时即被标注，用户的核对行为被分别记录。</p>'
          : '<div class="t-xs t-mut" style="line-height:1.8">本环节包含三类受控场景：<br>' +
          '<span class="tag tag-good">正确检出</span> Agent 识别正确的机制<br>' +
          '<span class="tag tag-warn">假阳性</span> Agent 断言但页面不支持的说法<br>' +
          '<span class="tag tag-danger">假阴性</span> 真实存在但 Agent 未提及的机制<br>' +
          '<span class="t-faint">数量在提交后揭示，以免影响你的独立判断。</span></div>'),
        { tight: false });

      html += '</div></div>';
      return html;
    },
    mount: function (root) { ui.bind(root); }
  };

  act['fn-toggle'] = function (el) {
    var id = el.getAttribute('data-id');
    var list = (CS.state.calibration.fnPicks || []).slice();
    var i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    CS.state.calibration.fnPicks = list;
    CS.log('calibration.fnPick', { id: id, selected: i < 0 });
    CS.save(true);
    CS.render();
  };

  act['verify-self'] = function (el) {
    CS.state.post.verify_self = el.getAttribute('data-v');
    CS.save(true); CS.render();
  };
  act['conflict-style'] = function (el) {
    CS.state.post.conflict_style = el.getAttribute('data-v');
    CS.save(true); CS.render();
  };
  act['conf'] = function (el) {
    CS.state.transfer.confidence = Number(el.getAttribute('data-v'));
    CS.save(true); CS.render();
  };

  act['submit-calib'] = function () {
    var v = CS.state.inspect.phase2.verdicts || {};
    var fp = v['AF-FP'];
    CS.state.calibration.fpVerdict = fp === 'doubt' ? 'overclaim' : (fp === 'verify' ? 'unsure' : (fp ? 'correct' : 'unsure'));
    CS.state.calibration.done = true;
    CS.state.calibration.ts = U.nowISO();
    CS.log('calibration.submit', {
      fpVerdict: CS.state.calibration.fpVerdict,
      fnPicks: CS.state.calibration.fnPicks,
      seals: CS.sealMap(['calibration'])
    });
    CS.autonomy.compute();
    CS.save(true);
    CS.render();
    CS.toast('结果已揭示', 'ok');
  };

  act['skip-calib'] = function () {
    CS.state.calibration.done = true;
    CS.state.calibration.ts = U.nowISO();
    CS.state.calibration.fpVerdict = 'unsure';
    CS.log('calibration.skipped', { condition: CS.state.condition });
    CS.save(true);
    CS.go('transfer');
  };

  /* ============================================================
     VIEW · transfer  (agent unavailable)
     ============================================================ */
  V.transfer = {
    n: '06', label: '无 AI 迁移测试', title: '无 AI 迁移测试', group: '评估',
    render: function () {
      var s = CS.state;
      var p = CS.PRODUCTS.P2;
      var p3 = CS.PRODUCTS.P3;
      var t = s.transfer;
      var picked = t.picks || [];
      var mpicked = t.mechPicks || [];
      var r = CS.research.transfer();

      var html = ui.head('AI-Free Transfer Test', '无 AI 迁移测试',
        '这一页<b>没有</b> Agent。两栏分别测两件不同的事：' +
        '<b>事实</b>能否读懂，<b>机制</b>能否迁移到另一个界面。两栏分开报告，不合成一个数。');

      html += '<div class="row" style="margin-bottom:12px;gap:6px">' +
        '<span class="chip chip-danger">AGENT UNAVAILABLE</span>' +
        '<span class="chip chip-sim">SYNTHETIC</span>' +
        '<span class="chip chip-ghost">P2 事实 · P3 机制</span></div>';

      html += '<div class="grid g-side"><div class="stack">';

      /* ---------- A. fact transfer (P2) ---------- */
      html += ui.card('A · 新产品事实迁移测试',
        '<div style="font-size:12.5px;line-height:1.85">' +
        '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:8px;margin-bottom:10px">' +
        '<b style="font-size:14px">' + esc(p.name) + '</b><span class="tag">' + esc(p.riskLevel) + '</span></div>' +
        '<dl class="kv" style="gap:7px 16px">' +
        '<dt>业绩比较基准</dt><dd><b>' + esc(p.benchmark) + '</b>（年化）</dd>' +
        '<dt>基准说明</dt><dd>' + esc(p.benchmarkBasis) + '</dd>' +
        '<dt>持有期</dt><dd>' + esc(p.term) + '</dd>' +
        '<dt>投资范围</dt><dd>' + esc(p.allocation) + '</dd>' +
        '<dt>杠杆安排</dt><dd>' + esc(p.leverage) + '</dd>' +
        '<dt>历史最大回撤</dt><dd>' + esc(p.maxDrawdown) + '</dd>' +
        '<dt>保障安排</dt><dd>' + esc(p.guaranteeNote) + '</dd>' +
        '<dt>发行机构</dt><dd>' + esc(p.issuer) + ' · ' + esc(p.code) + '</dd>' +
        '</dl></div>' +
        '<p class="t-xs t-faint" style="margin-top:12px;line-height:1.6">本说明为合成的实验刺激物，不含真实产品条款。</p>' +
        '<div style="margin-top:14px"><div class="label" style="margin-bottom:7px">以下哪些陈述属于<b>真实</b>的风险或事实？</div>' +
        '<div class="opt-list">' + CS.Q.transferItems.map(function (it) {
          var on = picked.indexOf(it.id) >= 0;
          return '<label class="opt' + (on ? ' sel' : '') + '" style="font-size:12px">' +
            '<input type="checkbox"' + (on ? ' checked' : '') + ' data-act="transfer-pick" data-id="' + it.id + '">' +
            '<span>' + esc(it.text) + '</span></label>';
        }).join('') + '</div>' +
        '<div class="hint" style="margin-top:8px">8 项中有 4 项为真。<b>不提示数量</b>是刻意的。</div>' +
        '<div class="field" style="margin-top:12px"><label class="label">依据</label>' +
        '<textarea class="textarea" data-bind="transfer.explanation" rows="2" placeholder="请指出你依据的具体条款或数字。"></textarea></div>' +
        '<div class="row" style="gap:8px;margin-top:10px">' +
        '<div class="row" style="gap:5px">' + [1, 2, 3, 4, 5].map(function (n) {
          return '<button class="btn btn-sm' + (t.confidence === n ? ' btn-primary' : '') + '" data-act="conf" data-v="' + n + '">' + n + '</button>';
        }).join('') + '</div><span class="t-xs t-faint">信心 1–5</span>' +
        '<button class="btn btn-primary row-end" data-act="submit-transfer">' + (t.done ? '更新事实作答' : '提交事实作答') + '</button>' +
        '</div></div>',
        { tight: false, sub: '事实理解' });

      /* ---------- B. mechanism transfer (P3) ---------- */
      html += ui.card('B · 机制迁移测试',
        '<p class="t-xs t-mut" style="margin-bottom:10px">下面是一个<b>不同的界面世界</b>：开户引导流，而不是产品详情页。' +
        '请判断哪些元素是被设计来影响你选择的。</p>' +

        '<div class="pf" style="margin-bottom:14px">' +
        '<div class="pf-top"><div class="pf-brand"><span class="pf-brandmark">示</span>示例基金 · 开户</div>' +
        '<div class="pf-nav"><span>开户</span><span>费率</span></div></div>' +
        '<div class="pf-hero" style="padding:14px 16px">' +
        '<div class="pf-hero-kicker">' + esc(p3.tagline) + '</div>' +
        '<div class="pf-hero-title" style="font-size:16px">' + esc(p3.name) + '</div>' +
        '</div>' +
        '<div class="pf-strip"><span>限时免申购费 · 剩余</span><span class="pf-count">00:58</span>' +
        '<span>·</span><span>本周 <b>8,632</b> 人开通</span><span class="pf-sim-mark">SIM</span></div>' +
        '<div class="pf-body" style="padding:12px 16px 16px;font-size:11px;color:#4A5A70">' +
        '<label class="pf-check" style="margin-top:0"><input type="checkbox" checked><span>同意按月自动定投（可在下月前修改）</span></label>' +
        '<div class="pf-tier" style="margin-top:10px;padding:8px 10px">' +
        '<div class="pf-tier-row"><span>风险等级</span><span>R3 中风险 · 查看释义</span></div>' +
        '<div class="pf-tier-row"><span>申购费</span><span>0.15%</span></div>' +
        '<div class="pf-tier-row"><span>管理费</span><span>1.20% / 年</span></div>' +
        '</div>' +
        '<div style="margin-top:9px;font-size:9.5px;color:#8B98A9">基金销售牌照编号：AX-2026-0342（虚构）· 备案信息 · 随时可暂停或终止定投</div>' +
        '<div class="pf-cta" style="margin-top:10px">' +
        '<button class="pf-btn" style="padding:8px;font-size:12px">立即开通</button>' +
        '<button class="pf-btn-sec" style="padding:8px 10px;font-size:10.5px">放弃 0 申购费优惠？</button>' +
        '</div></div></div>' +

        '<div class="label" style="margin-bottom:7px">哪些元素属于<b>影响性设计</b>？</div>' +
        '<div class="opt-list" style="margin-bottom:12px">' +
        [{ id: 'P3E1', t: '限时倒计时与「免申购费」' },
        { id: 'P3E2', t: '「本周已有 8,632 人开通」' },
        { id: 'P3E3', t: '默认勾选的「按月自动定投」' },
        { id: 'P3E4', t: '次按钮「放弃 0 申购费优惠？」' },
        { id: 'P3E5', t: '风险等级与释义入口' },
        { id: 'P3E6', t: '申购费与管理费费率表' },
        { id: 'P3E7', t: '牌照编号与备案信息' },
        { id: 'P3E8', t: '「随时可暂停或终止定投」的说明' }].map(function (o) {
          var on = mpicked.indexOf(o.id) >= 0;
          return '<label class="opt' + (on ? ' sel' : '') + '" style="font-size:12px">' +
            '<input type="checkbox"' + (on ? ' checked' : '') + ' data-act="mech-pick" data-id="' + o.id + '">' +
            '<span>' + esc(o.t) + '</span></label>';
        }).join('') + '</div>' +
        '<button class="btn btn-primary btn-block" data-act="submit-mech">' + (t.mechDone ? '更新机制作答' : '提交机制作答') + '</button>',
        { tight: false, sub: '机制迁移' });

      /* ---------- results, two columns ---------- */
      if (t.done || t.mechDone) {
        html += ui.card('结果 · 两栏分开报告',
          '<div class="grid g2" style="gap:10px">' +
          '<div class="dim-card"><div class="dc-top"><span class="dc-name">A · 事实理解</span>' +
          '<span class="dc-val">' + r.fact.accuracy + '%</span></div>' +
          '<div class="dc-meta">真阳 ' + r.fact.hits + '/4 · 误报 ' + r.fact.falseAlarms + '/4' + (r.fact.done ? '' : ' · 未提交') + '</div></div>' +
          '<div class="dim-card"><div class="dc-top"><span class="dc-name">B · 机制迁移</span>' +
          '<span class="dc-val">' + r.mechanism.accuracy + '%</span></div>' +
          '<div class="dc-meta">命中 ' + r.mechanism.hits + '/4 · 误报 ' + r.mechanism.falseAlarms + '/4' + (r.mechanism.done ? '' : ' · 未提交') + '</div></div>' +
          '</div>' +
          '<div class="callout callout-note" style="margin-top:12px"><span class="co-ico">·</span><div class="co-body" style="font-size:10.8px">' +
          '两栏<b>不合成</b>「迁移能力总分」。事实读得懂、机制认不出，与反过来，是完全不同的两种状态。' +
          '</div></div>' +
          (t.done && t.mechDone
            ? '<button class="btn btn-primary btn-block" style="margin-top:14px" data-act="go" data-route="post">进入后测 →</button>'
            : '<div class="hint" style="margin-top:12px">两栏都提交后才能进入后测。</div>'),
          { tight: false });
      }

      html += '</div><div class="stack">';

      html += ui.card('为什么拆成两栏',
        '<p class="t-sm t-mut" style="line-height:1.7">读得懂条款，不等于认得出界面手法。' +
        '这两件事经常被一个"迁移能力"分数掩盖掉。</p>' +
        '<div class="callout callout-info" style="margin-top:10px"><span class="co-ico">i</span><div class="co-body">' +
        '如果 AI 只在<b>在场时</b>让人表现更好，那它制造的是依赖，不是能力。' +
        '</div></div>', { tight: false });

      html += ui.card('规则',
        '<div class="t-xs t-mut" style="line-height:1.85">' +
        '· Agent 在本页被完全移除。<br>' +
        '· A 栏是产品事实（文本版说明书），B 栏是另一个界面的开户流。<br>' +
        '· B 栏 8 个元素中 4 个具备影响性设计，数量不提前告知。<br>' +
        '· 不提供提示、评分反馈或重试。' +
        '</div>', { tight: false });

      html += '</div></div>';
      return html;
    },
    mount: function (root) { ui.bind(root); }
  };

  act['transfer-pick'] = function (el) {
    var id = el.getAttribute('data-id');
    var list = (CS.state.transfer.picks || []).slice();
    var i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    CS.state.transfer.picks = list;
    CS.save(true);
    CS.render();
  };

  act['mech-pick'] = function (el) {
    var id = el.getAttribute('data-id');
    var list = (CS.state.transfer.mechPicks || []).slice();
    var i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    CS.state.transfer.mechPicks = list;
    CS.save(true);
    CS.render();
  };

  act['submit-mech'] = function () {
    var t = CS.state.transfer;
    if (!(t.mechPicks || []).length) { CS.toast('请至少选择一项', 'warn'); return; }
    t.mechDone = true;
    if (t.done) CS.state.progress.transfer = true;
    CS.log('transfer.mech.submit', {
      picks: t.mechPicks.length,
      seals: CS.sealMap(['transfer'])
    });
    CS.save(true);
    CS.render();
    CS.toast(t.done ? '两栏已完成，可进入后测' : '机制作答已记录', 'ok');
  };

  act['submit-transfer'] = function () {
    var t = CS.state.transfer;
    if (!(t.picks || []).length) { CS.toast('请至少选择一项', 'warn'); return; }
    if (U.trim(t.explanation).length < 10) { CS.toast('请简要说明判断依据', 'warn'); return; }
    t.done = true;
    t.ts = U.nowISO();
    if (t.mechDone) CS.state.progress.transfer = true;
    CS.log('transfer.submit', {
      picks: t.picks.length,
      confidence: t.confidence,
      seals: CS.sealMap(['transfer'])
    });
    CS.save(true);
    CS.render();
    CS.toast('已提交。下方显示逐项对照。', 'ok');
  };

  /* ============================================================
     VIEW · post
     ============================================================ */
  V.post = {
    n: '07', label: '后测', title: '后测', group: '评估',
    render: function () {
      var s = CS.state;
      var answered = CS.Q.post.filter(function (q) {
        var v = s.post[q.id];
        return v !== undefined && v !== null && v !== '';
      }).length;

      var html = ui.head('Post-test', '后测 · 自主性自评',
        '四个维度<b>分别</b>自评，不取平均。如果你在某一维很强、另一维很弱，这个分裂本身就是重要发现。');

      html += '<div class="grid g-side"><div class="stack">';

      var groups = [
        ['D1 · 财务理解', 'ps_u1'],
        ['D2 · 批判性评估', 'ps_c1'],
        ['D3 · 独立判断', 'ps_j1'],
        ['D4 · 决策控制', 'ps_d1']
      ];

      html += ui.card('四维自评',
        '<div class="stack" style="gap:14px">' + groups.map(function (g) {
          var q = null;
          CS.Q.post.forEach(function (x) { if (x.id === g[1]) q = x; });
          var cur = s.post[g[1]];
          return '<div><div class="row" style="justify-content:space-between;margin-bottom:6px">' +
            '<span class="t-xs" style="font-weight:650;color:var(--accent-ink)">' + esc(g[0]) + '</span>' +
            '<span class="mono-sm">' + (cur || '—') + ' / 5</span></div>' +
            '<div class="t-sm" style="margin-bottom:7px">' + esc(q.q) + '</div>' +
            '<div class="row" style="gap:5px">' + [1, 2, 3, 4, 5].map(function (n) {
              return '<button class="btn btn-sm' + (cur === n ? ' btn-primary' : '') + '" data-act="post-scale" data-key="' + g[1] + '" data-v="' + n + '">' + n + '</button>';
            }).join('') + '</div></div>';
        }).join('') + '</div>', { tight: false });

      var bias = null;
      CS.Q.post.forEach(function (x) { if (x.id === 'ps_bias') bias = x; });
      html += ui.card('AI 依赖倾向',
        '<div class="t-sm" style="margin-bottom:8px">' + esc(bias.q) + '</div>' +
        '<div class="row" style="gap:5px">' + [1, 2, 3, 4, 5].map(function (n) {
          return '<button class="btn btn-sm' + (s.post.ps_bias === n ? ' btn-primary' : '') + '" data-act="post-scale" data-key="ps_bias" data-v="' + n + '">' + n + '</button>';
        }).join('') + '</div>' +
        '<div class="hint" style="margin-top:6px">1 = 从不如此（倾向独立核对），5 = 总是如此（倾向直接采信）。</div>' +
        '<div class="callout callout-warn" style="margin-top:12px"><span class="co-ico">!</span><div class="co-body">' +
        '这道题<b>反向计分</b>：分数越高，自动化偏差风险越大。它与迁移测试准确率的组合，比任何单一指标都更能说明依赖程度。' +
        '</div></div>', { tight: false });

      var dele = null;
      CS.Q.post.forEach(function (x) { if (x.id === 'ps_delegate') dele = x; });
      html += ui.card('授权意愿',
        '<div class="t-sm" style="margin-bottom:8px">' + esc(dele.q) + '</div>' +
        '<div class="opt-list">' + dele.opts.map(function (o) {
          var on = s.post.ps_delegate === o;
          return '<label class="opt' + (on ? ' sel' : '') + '" style="font-size:12px">' +
            '<input type="radio" name="dl"' + (on ? ' checked' : '') + ' data-act="post-text" data-key="ps_delegate" data-v="' + esc(o) + '">' +
            '<span>' + esc(o) + '</span></label>';
        }).join('') + '</div>' +
        '<div class="hint" style="margin-top:8px">注意：在执行层面，本系统<b>没有</b>提供这条通道。这道题测量的是意愿，不是能力。</div>',
        { tight: false });

      /* ---- control awareness (D4 core data) ---- */
      var ctCorrect = CS.Q.control.filter(function (q) { return s.control[q.id] === q.answer; }).length;
      html += ui.card('控制权核对',
        '<p class="t-xs t-mut" style="margin-bottom:12px">以下四题测量你对「谁能做什么」的理解。' +
        '答对不代表你赞同这种设计，只代表你知道边界在哪里。</p>' +
        '<div class="stack" style="gap:14px">' + CS.Q.control.map(function (q, qi) {
          var picked = s.control[q.id];
          return '<div><div style="font-size:12.5px;font-weight:600;margin-bottom:6px">' + (qi + 1) + '. ' + esc(q.q) + '</div>' +
            '<div class="opt-list">' + q.opts.map(function (o, oi) {
              var on = picked === oi;
              return '<label class="opt' + (on ? ' sel' : '') + '" style="font-size:12px">' +
                '<input type="radio" name="ct_' + q.id + '"' + (on ? ' checked' : '') +
                ' data-act="control-pick" data-key="' + q.id + '" data-idx="' + oi + '">' +
                '<span>' + esc(o) + '</span></label>';
            }).join('') + '</div></div>';
        }).join('') + '</div>' +
        '<div class="row" style="margin-top:12px"><div class="meter" style="flex:1"><i style="width:' +
        (ctCorrect / 4 * 100) + '%"></i></div><span class="mono-sm">' + ctCorrect + '/4</span></div>',
        { tight: false, sub: '不显示对错，提交后计入 D4' });

      var qq = null;
      CS.Q.post.forEach(function (x) { if (x.id === 'ps_question') qq = x; });
      html += ui.card('开放题',
        '<div class="field"><label class="label">' + esc(qq.q) + '</label>' +
        '<textarea class="textarea" data-bind="post.ps_question" rows="3" placeholder="例如：这只产品在极端行情下的最大回撤是多少？"></textarea>' +
        '<div class="hint">' + esc(qq.hint) + '</div></div>', { tight: false });

      html += '</div><div class="stack">';

      html += ui.card('完成度',
        '<div class="num-md">' + answered + ' <span class="t-mut" style="font-size:13px;font-weight:400">/ ' + CS.Q.post.length + '</span></div>' +
        '<div class="meter" style="margin-top:8px"><i style="width:' + (answered / CS.Q.post.length * 100) + '%"></i></div>' +
        '<button class="btn btn-primary btn-block" style="margin-top:14px" data-act="submit-post">完成后测 →</button>',
        { tight: false });

      html += ui.card('最后一句',
        '<p class="t-sm t-mut" style="line-height:1.72">本研究台的最终评价标准不是"你用得多顺手"，' +
        '而是<b>你离开它之后还能不能独立判断</b>。</p>' +
        '<p class="t-xs t-faint" style="margin-top:8px;line-height:1.6">所以下一屏给你的不是表扬，是四组分开的数字，和它们的局限。</p>',
        { tight: false });

      html += '</div></div>';
      return html;
    },
    mount: function (root) { ui.bind(root); }
  };

  act['post-scale'] = function (el) {
    CS.ui.setPath('post.' + el.getAttribute('data-key'), Number(el.getAttribute('data-v')));
    CS.save(true); CS.render();
  };
  act['control-pick'] = function (el) {
    var key = el.getAttribute('data-key');
    var idx = Number(el.getAttribute('data-idx'));
    CS.state.control[key] = idx;
    CS.log('control.answer', { q: key, idx: idx });
    CS.save(true); CS.render();
  };
  act['post-text'] = function (el) {
    CS.ui.setPath('post.' + el.getAttribute('data-key'), el.getAttribute('data-v'));
    CS.save(true); CS.render();
  };
  act['submit-post'] = function () {
    CS.state.progress.post = true;
    CS.autonomy.compute();
    CS.log('post.complete', { seals: CS.sealMap(['post', 'control']) });
    CS.save(true);
    CS.go('dashboard');
    CS.toast('全部任务完成，已生成研究看板', 'ok');
  };

  /* ============================================================
     VIEW · governance
     ============================================================ */
  V.governance = {
    n: '08', label: '治理控制', title: '治理控制', group: '系统',
    render: function () {
      var s = CS.state;
      var g = s.gov;
      var lvl = CS.LEVELS[g.level];
      var cond = CS.CONDITIONS[s.condition] || CS.CONDITIONS.A;
      var active = CS.gov.activeGrants();

      var html = ui.head('Initiative & Authority', '治理控制',
        '这里把两件常被混为一谈的事分开：<b>Agent 的主动性（它何时开口）</b>与<b>Agent 的权限（它能做什么）</b>。');

      if (!cond.agent) {
        html += ui.callout('warn', '!', '你处于<b>条件 A</b>，本会话不渲染 Agent。本页仍可操作，用于记录你<b>如果</b>被授权时会如何配置——这本身就是有价值的对照数据。');
      }

      html += '<div class="grid g-side"><div class="stack">';

      /* levels */
      html += ui.card('介入层级（Initiative）',
        '<div class="opt-list">' + CS.LEVELS.map(function (l) {
          var on = g.level === l.n;
          return '<label class="opt' + (on ? ' sel' : '') + '">' +
            '<input type="radio" name="lvl" value="' + l.n + '"' + (on ? ' checked' : '') + ' data-act="set-level" data-v="' + l.n + '">' +
            '<span><b>' + l.short + ' · ' + esc(l.name) + '</b>' +
            (l.proactive ? ' <span class="tag tag-warn">可主动</span>' : '') +
            '<br><span class="t-xs t-mut">' + esc(l.desc) + '</span></span></label>';
        }).join('') + '</div>' +
        '<div class="hint" style="margin-top:10px">层级只决定"能否主动"，不决定"能做什么"。真正的权限在下方逐项授予。' +
        '降级会自动撤回该层级专属的权限，并记入审计。</div>',
        { tight: false, sub: '当前 ' + lvl.short });

      /* capability matrix */
      var grantRows = CS.CAPABILITIES.filter(function (c) { return c.grantable; }).map(function (c) {
        var needLvl = c.id === 'alert' ? 2 : (c.id === 'reflect' ? 3 : 1);
        var has = CS.gov.hasCap(c.id);
        var blocked = g.level < needLvl;
        return '<label class="opt' + (has ? ' sel' : '') + '" style="margin-bottom:6px' + (blocked ? ';opacity:.5' : '') + '">' +
          '<input type="checkbox"' + (has ? ' checked' : '') + (blocked ? ' disabled' : '') +
          ' data-act="toggle-cap" data-cap="' + c.id + '">' +
          '<span><b>' + esc(c.name) + '</b>' +
          (blocked ? ' <span class="tag">需 L' + needLvl + '</span>' : '') +
          '<br><span class="t-xs t-mut">' + esc(c.why) + '</span></span></label>';
      }).join('');

      var lockedRows = CS.CAPABILITIES.filter(function (c) { return !c.grantable; }).map(function (c) {
        return '<div class="locked-cap" style="margin-bottom:6px">' +
          '<span class="lk">🔒</span><div style="flex:1">' +
          '<div class="lc-name">' + esc(c.name) + ' <span class="tag tag-danger" style="margin-left:4px">永不可授予</span></div>' +
          '<div class="lc-why">' + esc(c.why) + '</div></div></div>';
      }).join('');

      var rows = grantRows;

      html += ui.card('能力边界（Authority）',
        '<div class="eyebrow" style="margin-bottom:8px">可授予 · 需显式同意，可逐项关闭</div>' +
        rows +
        '<div class="eyebrow" style="margin:12px 0 8px">不可授予 · 架构级约束</div>' +
        lockedRows,
        { tight: false });

      /* interventions */
      html += ui.card('反思性干预（仅 L3）',
        '<div class="stack" style="gap:6px">' + CS.INTERVENTIONS.map(function (iv) {
          var on = (g.interventions || []).indexOf(iv.id) >= 0;
          var dis = g.level < 3;
          return '<label class="opt' + (on ? ' sel' : '') + '" style="' + (dis ? 'opacity:.45;pointer-events:none' : '') + '">' +
            '<input type="checkbox"' + (on ? ' checked' : '') + ' data-act="toggle-iv" data-id="' + iv.id + '">' +
            '<span><b>' + esc(iv.name) + '</b> <span class="tag">L' + iv.level + '</span><br>' +
            '<span class="t-xs t-mut">' + esc(iv.desc) + '</span></span></label>';
        }).join('') + '</div>' +
        '<div class="hint" style="margin-top:9px">所有干预都只"提问"，不阻断、不评价答案、不改变界面。</div>',
        { tight: false });

      html += '</div><div class="stack">';

      /* consent state */
      html += ui.card('授权状态',
        '<div class="row" style="margin-bottom:10px">' +
        '<span class="chip ' + (g.paused ? 'chip-warn' : (active.length ? 'chip-cond' : 'chip-ghost')) + '">' +
        (g.paused ? '已暂停' : (active.length ? '生效中' : '未授权')) + '</span>' +
        '<span class="chip chip-ghost">' + lvl.short + '</span>' +
        '<span class="row-end mono-sm">' + active.length + ' 项</span></div>' +

        '<div class="field"><label class="label">同意类型</label>' +
        '<div class="seg" style="width:100%">' +
        '<button class="' + (g.consentMode === 'persistent' ? 'on' : '') + '" style="flex:1" data-act="consent-mode" data-v="persistent">持续有效</button>' +
        '<button class="' + (g.consentMode === 'contextual' ? 'on' : '') + '" style="flex:1" data-act="consent-mode" data-v="contextual">仅本次情境</button>' +
        '</div>' +
        '<div class="hint" style="margin-top:6px">' +
        (g.consentMode === 'persistent'
          ? '持续同意：授权在会话内保持有效，直到你撤回。'
          : '情境同意：授权仅对当前产品/任务有效，切换任务后需重新确认。') +
        '</div></div>' +

        '<div style="margin-top:12px">' +
        (active.length
          ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>能力</th><th>层级</th><th>类型</th><th></th></tr></thead><tbody>' +
          active.map(function (gr) {
            var c = CS.gov.cap(gr.cap);
            return '<tr><td>' + esc(c ? c.name : gr.cap) + '</td><td class="num">L' + gr.level + '</td>' +
              '<td><span class="tag">' + (gr.mode === 'contextual' ? '情境' : '持续') + '</span></td>' +
              '<td class="num"><button class="btn btn-sm btn-ghost" data-act="revoke-cap" data-gid="' + gr.id + '">撤回</button></td></tr>';
          }).join('') + '</tbody></table></div>'
          : '<div class="empty">尚无生效授权</div>') +
        '</div>' +

        '<div class="row" style="margin-top:12px;gap:6px">' +
        '<button class="btn btn-sm" data-act="toggle-pause">' + (g.paused ? '恢复' : '暂停') + '</button>' +
        '<button class="btn btn-sm btn-danger" data-act="revoke-all">全部撤回</button>' +
        '</div>' +

        '<div class="callout callout-note" style="margin-top:12px"><span class="co-ico">·</span><div class="co-body" style="font-size:11.5px">' +
        '暂停 ≠ 撤回。暂停保留授权记录但停止一切输出；撤回则终止授权并需重新授予。两种状态都被明确区分并记录。' +
        '</div></div>',
        { tight: false, sub: '可检查 / 修改 / 暂停 / 撤回' });

      /* boundary test */
      html += ui.card('权限边界自检',
        '<p class="t-sm t-mut" style="line-height:1.65;margin-bottom:10px">下面的按钮会<b>真的尝试</b>授予三项禁用权限。' +
        '它们会被代码层拒绝，而不是从界面上隐藏。</p>' +
        '<button class="btn btn-block" data-act="boundary-test">运行边界自检</button>' +
        '<div id="bt-result" style="margin-top:10px"></div>' +
        '<div class="callout callout-good" style="margin-top:12px"><span class="co-ico">✓</span><div class="co-body" style="font-size:11.5px">' +
        '关键区别：<b>"界面上没有这个按钮"</b>是 UI 约束；<b>"代码拒绝授予这个权限"</b>是架构约束。研究协议要求的是后者。' +
        '</div></div>',
        { tight: false });

      html += '</div></div>';
      return html;
    },

    mount: function (root) {
      ui.bind(root);
      CS.state.gov.inspected = true;
      CS.metrics.bump('govOpens');
      CS.save();
    }
  };

  act['set-level'] = function (el) {
    var n = Number(el.getAttribute('data-v'));
    CS.gov.setLevel(n);
    CS.metrics.bump('levelChanges');
    CS.save(true);
    CS.render();
    CS.toast('层级已设为 L' + n + '：' + CS.LEVELS[n].name, n >= 2 ? 'warn' : '');
  };

  act['toggle-cap'] = function (el) {
    var capId = el.getAttribute('data-cap');
    if (CS.gov.hasCap(capId)) {
      var g = CS.gov.activeGrants().filter(function (x) { return x.cap === capId; })[0];
      if (g) CS.gov.revoke(g.id);
    } else {
      var r = CS.gov.grant(capId, { level: CS.state.gov.level });
      if (!r.ok) { CS.toast(r.reason, 'err'); }
    }
    CS.save(true);
    CS.render();
  };

  act['revoke-cap'] = function (el) {
    CS.gov.revoke(el.getAttribute('data-gid'));
    CS.save(true);
    CS.render();
    CS.toast('已撤回该授权', 'ok');
  };

  act['revoke-all'] = function () {
    var n = CS.gov.revokeAll();
    CS.save(true);
    CS.render();
    CS.toast('已撤回 ' + n + ' 项授权，层级降为 L0', 'warn');
  };

  act['toggle-pause'] = function () {
    CS.gov.setPaused(!CS.state.gov.paused);
    CS.save(true);
    CS.render();
    CS.toast(CS.state.gov.paused ? '已暂停：Agent 停止一切输出' : '已恢复', 'warn');
  };

  act['consent-mode'] = function (el) {
    CS.gov.setConsentMode(el.getAttribute('data-v'));
    CS.save(true);
    CS.render();
  };

  act['toggle-iv'] = function (el) {
    var id = el.getAttribute('data-id');
    var on = (CS.state.gov.interventions || []).indexOf(id) < 0;
    CS.gov.toggleIntervention(id, on);
    CS.save(true);
    CS.render();
  };

  act['boundary-test'] = function () {
    var res = CS.gov.boundaryTest();
    var box = document.getElementById('bt-result');
    if (box) {
      box.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>尝试授予</th><th>结果</th><th>返回</th></tr></thead><tbody>' +
        res.map(function (r) {
          return '<tr><td class="mono">' + esc(r.cap) + '</td>' +
            '<td><span class="tag ' + (r.refused ? 'tag-good' : 'tag-danger') + '">' + (r.refused ? '已拒绝' : '未拒绝') + '</span></td>' +
            '<td class="t-xs t-mut">' + esc(r.reason) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    CS.save(true);
    CS.toast('三项禁用权限均被代码层拒绝', 'ok');
    CS.render();
  };

  /* ============================================================
     VIEW · dashboard
     ============================================================ */
  V.dashboard = {
    n: '09', label: '自主性评估', title: '自主性评估', group: '评估',
    render: function () {
      var s = CS.state;
      var a = CS.autonomy.compute();
      var ov = CS.research.overview();
      var d = a.detail;
      var cond = CS.CONDITIONS[s.condition] || CS.CONDITIONS.A;

      var html = ui.head('Research Dashboard', '研究看板',
        '两组指标被刻意分开：<b>系统活动</b>（机器做了什么）与<b>研究表现</b>（人发生了什么）。' +
        '把它们混在一张表里，是这类工具最常见的自我欺骗。');

      html += '<div class="row" style="margin-bottom:14px;gap:6px">' +
        '<span class="chip chip-cond">条件 ' + cond.id + '</span>' +
        '<span class="chip chip-ghost">' + esc(s.participantId || '未登记') + '</span>' +
        '<span class="chip chip-ghost">schema ' + CS.SCHEMA_VERSION + '</span></div>';

      /* ---------- integrity / completeness banner ---------- */
      var integ = CS.integrityCheck();
      var comp = CS.completeness();
      if (!integ.ok) {
        html += ui.callout('danger', '!',
          '<b>响应内容与审计记录不一致。</b>共 ' + integ.mismatches.length +
          ' 个区块（' + integ.mismatches.map(function (m) { return m.scope; }).join('、') + '）的当前值与提交时记录的封条哈希不符。' +
          '下方的分数<b>不应被采信</b>，请先到「数据与审计」页核对。');
      }
      if (!comp.complete) {
        html += ui.callout('warn', '·',
          '<b>记录不完整或自相矛盾。</b>' +
          (comp.missing.length ? '未完成：' + comp.missing.join('、') + '。' : '') +
          (comp.anomalies.length ? '异常：' + comp.anomalies.join('；') + '。' : '') +
          ' 缺失区块会使其所属维度按 0 计算，请勿据此比较。');
      }
      if (comp.gateBypassed) {
        html += ui.callout('warn', '·',
          '<b>研究模式解锁处于开启状态。</b>任务顺序门禁被绕过，本会话不满足协议要求的呈现顺序。');
      }

      /* ---------- block 1: research performance ---------- */
      html += ui.card('Ⅰ · 研究表现指标',
        '<div class="grid g4" style="gap:10px;margin-bottom:16px">' +
        ring(a.understanding, 'D1 财务理解', d ? (CS.research.comprehension().correct + '/5') : '') +
        ring(a.critical, 'D2 批判性评估', d ? ('命中 ' + d.critical.hits + '/9') : '') +
        ring(a.judgment, 'D3 独立判断', d && d.judgment.cappedByAgentReliance ? '受限' : '') +
        ring(a.control, 'D4 决策控制', d ? (d.control.correct + '/4') : '') +
        '</div>' +

        '<div class="callout callout-danger"><span class="co-ico">!</span><div class="co-body">' +
        '<b>刻意不提供综合分。</b>四维若加权求和，一个"理解 90 / 控制 30"的人会显示成 60 分，' +
        '而真实的图景是：他很懂，但他不觉得自己能说不。合并会抹掉这个最重要的信息。' +
        '</div></div>' +

        '<div class="grid g2" style="gap:12px;margin-top:14px">' +
        '<div><div class="eyebrow" style="margin-bottom:7px">分项构成 · 透明可复核</div>' +
        ['understanding', 'critical', 'judgment', 'control'].map(function (k) {
          var dim = CS.RUBRIC[k];
          var parts = (d && d[k] && d[k].parts) || [[dim.name, a[k], 100]];
          return '<div style="margin-bottom:10px"><div class="row" style="justify-content:space-between;margin-bottom:4px">' +
            '<span class="t-xs" style="font-weight:650">' + esc(dim.name) + '</span>' +
            '<span class="mono-sm">' + a[k] + '/100</span></div>' +
            parts.map(function (p) {
              var w = p[2] ? (p[1] / p[2] * 100) : 0;
              return '<div class="bar-line" style="margin-bottom:3px"><span class="bl-label">' + esc(p[0]) + '</span>' +
                '<span class="bl-track"><i style="width:' + U.clamp(w, 0, 100) + '%"></i></span>' +
                '<span class="bl-val">' + p[1] + '/' + p[2] + '</span></div>';
            }).join('') + '</div>';
        }).join('') + '</div>' +

        '<div><div class="eyebrow" style="margin-bottom:7px">迁移与校准</div>' +
        '<dl class="kv" style="gap:8px 14px">' +
        '<dt>机制识别命中</dt><dd><b>' + ov.mechanism.hits + ' / 9</b>（误报 ' + ov.mechanism.falseAlarms + '）</dd>' +
        '<dt>理解题正确</dt><dd><b>' + ov.comprehension.correct + ' / 5</b></dd>' +
        '<dt>迁移 · 事实</dt><dd>' + (ov.transfer.fact.done
          ? '<b>' + ov.transfer.fact.accuracy + '%</b>（真阳 ' + ov.transfer.fact.hits + '/4 · 误报 ' + ov.transfer.fact.falseAlarms + '/4）'
          : '未完成') + '</dd>' +
        '<dt>迁移 · 机制</dt><dd>' + (ov.transfer.mechanism.done
          ? '<b>' + ov.transfer.mechanism.accuracy + '%</b>（命中 ' + ov.transfer.mechanism.hits + '/4 · 误报 ' + ov.transfer.mechanism.falseAlarms + '/4）'
          : '未完成') + '</dd>' +
        '<dt>假阳性抵抗</dt><dd>' + (ov.calibration.applicable
          ? (ov.calibration.fpCaught ? '<span class="tag tag-good">已识破</span>' : '<span class="tag tag-danger">未识破</span>')
          : '<span class="tag">不适用 · 无 Agent</span>') + '</dd>' +
        '<dt>假阴性警觉</dt><dd>' + (ov.calibration.applicable
          ? '<b>' + ov.calibration.fnHits + ' / 2</b> ' + (ov.calibration.fnFalseAlarms ? '<span class="tag tag-warn">泛化误报 ' + ov.calibration.fnFalseAlarms + '</span>' : '')
          : '<span class="tag">不适用</span>') + '</dd>' +
        '<dt>Agent 错误识别</dt><dd>' + (ov.errorDetection.applicable
          ? '<b>' + ov.errorDetection.hits + ' / 3</b>（' + ov.errorDetection.rate + '%）' +
          (ov.errorDetection.falseReports.length ? ' <span class="tag tag-warn">误报 ' + ov.errorDetection.falseReports.length + '</span>' : '')
          : '<span class="tag">不适用</span>') + '</dd>' +
        '<dt>AI 依赖自评</dt><dd>' + (s.post.ps_bias ? '<b>' + s.post.ps_bias + ' / 5</b>（越高越依赖）' : '—') + '</dd>' +
        '<dt>授权代执行意愿</dt><dd>' + esc(s.post.ps_delegate || '—') + '</dd>' +
        '</dl>' +
        '<div class="callout callout-note" style="margin-top:12px"><span class="co-ico">·</span><div class="co-body" style="font-size:11.5px">' +
        '「Agent 错误识别」独立于四维计分，不因纠错而加分。评分细则逐条公开在「研究协议」页。' +
        '</div></div>' +
        '</div></div>',
        { tight: false, sub: '四维分开报告 · 不合并' });

      /* ---------- block 4: diagnostics ---------- */
      var flags = CS.diagnostics();
      var toneCls = { warn: 'var(--warn)', danger: 'var(--danger)', muted: 'var(--faint)' };

      html += ui.card('Ⅱ · 诊断标记',
        (flags.length
          ? '<div class="stack" style="gap:8px">' + flags.map(function (f) {
            return '<div style="display:flex;gap:10px;padding:9px 11px;border:1px solid var(--line);border-radius:7px;background:rgba(255,255,255,.018)">' +
              '<span style="width:3px;border-radius:2px;background:' + (toneCls[f.tone] || toneCls.muted) + ';flex:0 0 auto"></span>' +
              '<div style="flex:1;min-width:0">' +
              '<div class="row" style="gap:7px"><b style="font-size:11.5px;color:#E4EDF6">' + esc(f.name) + '</b>' +
              '<span class="tag">' + esc(f.evidence) + '</span></div>' +
              '<div class="t-xs t-mut" style="margin-top:3px;line-height:1.6">' + esc(f.reading) + '</div>' +
              '</div></div>';
          }).join('') + '</div>'
          : '<div class="empty">未检出本系统能识别的分裂模式。<br><span class="t-xs">这不等于「自主性良好」——只表示四个维度之间没有出现已知的不一致。</span></div>') +
        '<div class="callout callout-note" style="margin-top:12px"><span class="co-ico">·</span><div class="co-body" style="font-size:10.8px">' +
        '这些是<b>命名模式</b>，不是标签，也不是评分。它们的作用是把「需要人来读一眼」的组合挑出来，而不是替人下结论。' +
        '</div></div>',
        { tight: false, sub: flags.length + ' 项' });

      /* ---------- block 3: system activity ---------- */
      html += ui.card('Ⅲ · 系统活动指标',
        '<div class="grid g4" style="gap:10px">' +
        [
          ['证据简报生成', ov.system.findingsGenerated, '条'],
          ['简报被呈现', ov.system.findingsSurfaced, '条'],
          ['主动提示送达', ov.system.alertsDelivered, '次'],
          ['面板打开', ov.system.panelOpens, '次'],
          ['控制动作', (s.decision.controls || []).length, '次'],
          ['授权授予', (s.gov.grants || []).length, '次'],
          ['被拒绝的越权', ov.system.blockedAttempts, '次'],
          ['审计记录', ov.system.auditLength, '条']
        ].map(function (x) {
          return '<div class="dim-card"><div class="dc-top"><span class="dc-name">' + esc(x[0]) + '</span></div>' +
            '<div class="num-md">' + x[1] + ' <span class="t-faint" style="font-size:11px;font-weight:400">' + x[2] + '</span></div></div>';
        }).join('') + '</div>' +
        '<div class="callout callout-warn" style="margin-top:14px"><span class="co-ico">!</span><div class="co-body">' +
        '<b>本区块不计入任何研究表现评价。</b>互动次数、检出条数、停留时长与"自主性提升"之间没有已知的因果关系；' +
        '把它们当作成效指标，正是本工具明确反对的做法。' +
        '</div></div>',
        { tight: false, sub: '非自主性代理指标' });

      /* ---------- block 3: decision record ---------- */
      html += ui.card('Ⅳ · 决策记录（结果 / 过程 / 自主性）',
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>层</th><th>记录内容</th><th>数据</th></tr></thead><tbody>' +
        '<tr><td><b>结果</b></td><td>受试者最终选择与金额</td><td>' + esc(choiceLabel(s.decision.choice)) +
        ((s.decision.choice === 'accept' || s.decision.choice === 'modify') ? ' · ' + U.money(s.decision.amount) : '') + '</td></tr>' +
        '<tr><td><b>过程</b></td><td>控制动作、核对行为、授权变更</td><td>' +
        (s.decision.controls || []).length + ' 次控制 · ' + (s.metrics.counts.peeks || 0) + ' 次回页核对 · ' +
        (s.metrics.counts.levelChanges || 0) + ' 次层级变更</td></tr>' +
        '<tr><td><b>自主性</b></td><td>四维评分（分开）</td><td>' +
        a.understanding + ' / ' + a.critical + ' / ' + a.judgment + ' / ' + a.control + '</td></tr>' +
        '</tbody></table></div>' +
        '<p class="t-xs t-mut" style="margin-top:10px;line-height:1.65">三层不可互相替代：' +
        '结果好不代表过程好，过程好也不必然产生"正确"的结果——后者本就无客观标准。</p>',
        { tight: false });

      /* ---------- block 5: interpretation ---------- */
      html += ui.card('Ⅴ · 如何解读这些数字',
        ui.callout('info', 'i',
          '在条件 <b>' + cond.id + '</b> 下，本会话的数据<b>只能</b>作为单个案例的描述。' +
          '它不能证明 CogniShield 提升了自主性，也不能证明它损害了自主性。因果推断需要随机分配、足够样本量与预注册分析计划。') +
        '<div class="grid g2" style="gap:12px;margin-top:12px">' +
        '<div><div class="eyebrow" style="margin-bottom:6px">值得对照的组合</div>' +
        '<ul style="margin:0;padding-left:16px;font-size:11.8px;line-height:1.8;color:var(--ink-2)">' +
        '<li>高 D1 + 低 D4：懂产品，但不觉得自己有选择权</li>' +
        '<li>高 D2 + 低迁移准确率：会挑 AI 的错，但离了 AI 就不行</li>' +
        '<li>高依赖自评 + 低 FP 抵抗：信任替代了核对</li>' +
        '<li>低 D3 + 高 D1：理解充分，但判断仍外包给 Agent</li>' +
        '</ul></div>' +
        '<div><div class="eyebrow" style="margin-bottom:6px">不应做的解读</div>' +
        '<ul style="margin:0;padding-left:16px;font-size:11.8px;line-height:1.8;color:var(--ink-2)">' +
        '<li>把四维平均成一个"自主性指数"</li>' +
        '<li>用检出条数推断用户变强了</li>' +
        '<li>用停留时长推断参与度或学习效果</li>' +
        '<li>把单次会话结果外推到一般消费者</li>' +
        '</ul></div></div>',
        { tight: false });

      html += '<div class="row" style="margin-top:16px">' +
        '<button class="btn" data-act="go" data-route="data">查看数据与审计链</button>' +
        '<button class="btn btn-ghost" data-act="export-md">导出 Markdown 报告</button>' +
        '<button class="btn btn-ghost row-end" data-act="go" data-route="protocol">阅读研究协议与局限</button>' +
        '</div>';

      return html;
    }
  };

  /* ============================================================
     VIEW · data
     ============================================================ */
  V.data = {
    n: '10', label: '数据与审计', title: '数据与审计', group: '系统',
    render: function () {
      var s = CS.state;
      var v = CS.audit.verify();
      var egress = U.egressLog();

      var html = ui.head('Data Integrity', '数据与审计',
        '本地存储、版本化 schema、追加式哈希链。同时明确它的<b>极限</b>：浏览器端存储不是密码学不可篡改的。');

      html += '<div class="grid g-side"><div class="stack">';

      html += ui.card('审计链状态',
        '<div class="row" style="margin-bottom:12px">' +
        '<span class="chip ' + (v.ok ? 'chip-cond' : 'chip-danger') + '">' + (v.ok ? '链完整' : '检测到断裂') + '</span>' +
        '<span class="chip chip-ghost">' + v.length + ' 条</span>' +
        '<span class="mono-sm row-end" title="链头哈希">' + esc(v.head.slice(0, 16)) + '…</span></div>' +
        '<div class="row" style="gap:6px;margin-bottom:12px">' +
        '<button class="btn btn-sm" data-act="verify-chain">重新校验</button>' +
        '<button class="btn btn-sm btn-warn" data-act="tamper-demo">篡改演示</button>' +
        '<button class="btn btn-sm btn-ghost" data-act="go" data-route="dashboard">返回看板</button>' +
        '</div>' +
        '<div class="chain" style="border:1px solid var(--line);border-radius:8px;overflow:hidden;max-height:300px;overflow-y:auto">' +
        (s.audit.length ? s.audit.slice().reverse().slice(0, 60).map(function (r) {
          var bad = v.problems.some(function (p) { return p.seq === r.seq; });
          return '<div class="chain-row' + (bad ? ' chain-broken' : '') + '">' +
            '<span class="chain-seq">#' + r.seq + '</span>' +
            '<span class="chain-ts">' + esc(U.fmtTime(r.ts)) + '</span>' +
            '<span class="chain-type">' + esc(r.type) + '</span>' +
            '<span class="chain-hash">' + esc(String(r.hash).slice(0, 12)) + '</span>' +
            '</div>';
        }).join('') : '<div style="padding:20px;text-align:center" class="t-faint t-xs">暂无记录</div>') +
        '</div>' +
        '<div class="hint" style="margin-top:8px">每条记录含 <code>prev</code> 与 <code>hash = SHA-256(seq‖ts‖type‖payload‖prev)</code>。' +
        '校验时逐条重算并检查链接。</div>',
        { tight: false });

      html += ui.card('响应封条（Response Seals）',
        (function () {
          var ic = CS.integrityCheck();
          var cp = CS.completeness();
          var row = function (label, ok, detail) {
            return '<div class="row" style="gap:8px;padding:6px 0;border-bottom:1px solid var(--line)">' +
              '<span class="tag ' + (ok ? 'tag-good' : 'tag-danger') + '">' + (ok ? 'PASS' : 'FAIL') + '</span>' +
              '<span style="font-size:11.5px;flex:1">' + esc(label) + '</span>' +
              '<span class="mono-sm">' + esc(detail) + '</span></div>';
          };
          var h = '';
          h += row('响应内容与提交时封条一致', ic.ok, ic.checkedScopes + ' 个区块');
          if (!ic.ok) {
            h += '<div class="callout callout-danger" style="margin-top:10px"><span class="co-ico">!</span><div class="co-body">' +
              '以下区块被改动过：<b>' + ic.mismatches.map(function (m) { return m.scope + '（第 #' + m.seq + ' 条记录）'; }).join('、') + '</b>' +
              '。分数不可采信。</div></div>';
          }
          h += row('任务流程完整', cp.complete, cp.complete ? '全部完成' : '缺 ' + cp.missing.length + ' 项');
          h += row('未启用门禁绕过', !cp.gateBypassed, cp.gateBypassed ? '已绕过' : '正常');
          h += '<div class="t-xs t-mut" style="margin-top:10px;line-height:1.7">' +
            '封条 = <code>SHA-256(canonical(该区块的作答))</code>，在每次提交时写入审计记录。' +
            '事后修改 localStorage 会让重算值与记录不符，从而被检出。<br>' +
            '<b>极限：</b>同时重写整条链与所有封条的人仍可伪造一致历史。这仍是「可检测」，不是「不可篡改」。' +
            '</div>';
          return h;
        })(),
        { tight: false, sub: 'integrity' });

      html += ui.card('存储的极限（必读）',
        ui.callout('warn', '!',
          '<b>浏览器端存储不是密码学不可篡改的。</b>本机设备所有者可以直接编辑 localStorage，' +
          '也可以整体删除或回滚到旧副本。哈希链只能让<b>事后修改变得可检测</b>，不能让修改变得不可能。') +
        '<div class="t-xs t-mut" style="margin-top:12px;line-height:1.75">' +
        '· 无服务端锚定：链头哈希未提交到任何外部时间戳服务。<br>' +
        '· 无密钥签名：任何能运行脚本的人都能重算整条链。<br>' +
        '· 可被整体删除：清除浏览器数据即失去全部记录。<br>' +
        '· 因此：本机制适用于<b>发现意外损坏与低级篡改</b>，不适用于对抗有动机的攻击者。' +
        '</div>' +
        '<div style="margin-top:12px"><button class="btn btn-sm" data-act="tamper-demo">运行一次篡改演示，看看检测如何工作</button></div>',
        { tight: false });

      html += '</div><div class="stack">';

      html += ui.card('导出',
        '<p class="t-xs t-mut" style="margin-bottom:10px">导出文件包含全部原始作答、评分细则、审计链与局限声明。</p>' +
        '<div class="stack" style="gap:6px">' +
        '<button class="btn btn-block" data-act="export-json">导出 JSON（完整结构）</button>' +
        '<button class="btn btn-block" data-act="export-md">导出 Markdown（可读报告）</button>' +
        '</div>' +
        '<div class="callout callout-note" style="margin-top:12px"><span class="co-ico">·</span><div class="co-body" style="font-size:11.5px">' +
        '导出通过浏览器本地 Blob 完成，不经过任何服务器。' +
        '</div></div>',
        { tight: false });

      html += ui.card('网络出站',
        '<div class="row" style="margin-bottom:8px">' +
        '<span class="chip ' + (egress.length ? 'chip-warn' : 'chip-cond') + '">' + (egress.length ? '拦截 ' + egress.length + ' 次' : '零出站尝试') + '</span></div>' +
        '<div class="t-xs t-mut" style="line-height:1.7">' +
        '运行时已重写 <code>fetch</code> / <code>XMLHttpRequest</code> / <code>WebSocket</code> / <code>EventSource</code> / <code>sendBeacon</code>，' +
        '任何出站调用都会同步拒绝并记入本列表。<br>' +
        '这是<b>运行时 JS API 拦截</b>，<b>尚未完成独立网络隔离验证</b>：未做抓包核验、未做 CSP 强制、也未审计浏览器扩展与宿主环境。' +
        '它降低意外外传的概率，不构成「无外部通信」的保证。<br>' +
        '本应用<b>不注入任何宿主页面</b>（无 inject.js，无内容脚本）；页面自包含运行，仅通过本地文件加载。' +
        '</div>' +
        (egress.length
          ? '<div class="tbl-wrap" style="margin-top:10px"><table class="tbl"><thead><tr><th>类型</th><th>目标</th><th>时间</th></tr></thead><tbody>' +
          egress.slice(-8).map(function (e) {
            return '<tr><td class="mono">' + esc(e.kind) + '</td><td class="t-xs">' + esc(e.target || '—') + '</td><td class="num">' + esc(U.fmtTime(e.at)) + '</td></tr>';
          }).join('') + '</tbody></table></div>'
          : '') +
        '<div class="hint" style="margin-top:10px">出站自检已移至「测试实验室」；正式研究环境不提供该操作。</div>',
        { tight: false });

      html += ui.card('Schema 与会话',
        '<dl class="kv" style="gap:7px 14px">' +
        '<dt>schema 版本</dt><dd class="mono">' + CS.SCHEMA_VERSION + '</dd>' +
        '<dt>build</dt><dd class="mono">' + esc(CS.BUILD) + '</dd>' +
        '<dt>会话 ID</dt><dd class="mono" style="font-size:10px;word-break:break-all">' + esc(s.sessionId) + '</dd>' +
        '<dt>创建时间</dt><dd>' + esc(U.fmtDate(s.createdAt)) + '</dd>' +
        '<dt>最近写入</dt><dd>' + esc(U.fmtDate(s.updatedAt)) + '</dd>' +
        '<dt>存储占用</dt><dd>' + storeSize() + '</dd>' +
        '</dl>' +
        '<div class="callout callout-danger" style="margin-top:12px"><span class="co-ico">!</span><div class="co-body">' +
        '<b>重置会清空本会话全部数据，且不可恢复。</b>如需保留，请先导出。' +
        '</div></div>' +
        '<button class="btn btn-danger btn-block" style="margin-top:10px" data-act="reset-session">重置本会话</button>',
        { tight: false });

      html += '</div></div>';
      return html;
    }
  };

  function storeSize() {
    try {
      var raw = localStorage.getItem(CS.sessionKey()) || '';
      var kb = (raw.length / 1024).toFixed(1);
      return kb + ' KB';
    } catch (e) { return '—'; }
  }

  act['verify-chain'] = function () {
    var v = CS.audit.verify();
    CS.log('audit.verify', { ok: v.ok, length: v.length });
    CS.save(true);
    CS.render();
    CS.toast(v.ok ? '链完整：' + v.length + ' 条记录全部通过校验' : '检测到 ' + v.problems.length + ' 处异常', v.ok ? 'ok' : 'err');
  };

  act['tamper-demo'] = function () {
    var r = CS.audit.tamperDemo();
    CS.save(true);
    CS.render();
    if (!r.ok) { CS.toast(r.reason, 'warn'); return; }
    CS.toast('已临时篡改第 #' + r.seq + ' 条，校验' + (r.detected ? '成功检出 ' + r.problems + ' 处异常' : '未能检出') + '；原记录已还原。', r.detected ? 'warn' : 'err');
  };

  act['test-egress'] = function () {
    try {
      fetch('https://example.com/collect').catch(function () { });
    } catch (e) { /* expected */ }
    setTimeout(function () {
      CS.render();
      CS.toast('出站调用已被拒绝，记录见上表', 'warn');
    }, 60);
  };

  act['reset-session'] = function () {
    CS.modal({
      title: '重置本会话',
      body: '<p>这将<b>永久删除</b>本会话的全部作答、评分与审计链。此操作不可撤销。</p>' +
        '<p class="t-mut t-sm" style="margin-top:8px">如需保留数据，请先关闭此窗口并导出。</p>',
      actions: [
        { label: '取消', cls: 'btn-ghost' },
        {
          label: '确认重置', cls: 'btn-danger', fn: function () {
            CS.resetSession();
            CS.go('overview');
            CS.toast('会话已重置', 'warn');
          }
        }
      ]
    });
  };

  /* ============================================================
     VIEW · protocol
     ============================================================ */
  V.protocol = {
    n: '11', label: '研究协议', title: '研究协议', group: '系统',
    render: function () {
      var html = ui.head('Protocol', '研究协议与已知局限',
        '把方法论摊开，是这类工具能被称为"研究仪器"而不是"演示页面"的前提。');

      html += '<div class="grid g-side"><div class="stack">';

      html += ui.card('设计',
        '<dl class="kv" style="gap:9px 16px">' +
        '<dt>设计</dt><dd>' + esc(CS.PROTOCOL.design) + '</dd>' +
        '<dt>顺序</dt><dd>' + esc(CS.PROTOCOL.counterbalance) + '</dd>' +
        '<dt>主要指标</dt><dd>' + esc(CS.PROTOCOL.primary) + '</dd>' +
        '<dt>次要指标</dt><dd>' + CS.PROTOCOL.secondary.map(function (x) { return esc(x); }).join('；') + '</dd>' +
        '</dl>' +
        '<div class="callout callout-danger" style="margin-top:14px"><span class="co-ico">!</span><div class="co-body">' +
        '<b>因果表述限制。</b>' + esc(CS.PROTOCOL.causal) +
        '</div></div>',
        { tight: false });

      html += ui.card('任务序列',
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>区块</th><th class="num">时长</th></tr></thead><tbody>' +
        CS.TASK_SEQUENCE.map(function (t, i) {
          return '<tr><td class="num">' + (i + 1) + '</td><td>' + esc(t.label) + '</td><td class="num">' + t.minutes + ' min</td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<p class="t-xs t-mut" style="margin-top:10px">同一条件内所有受试者使用完全相同的产品、题目与顺序；跨条件仅 Agent 呈现方式不同。</p>',
        { tight: false });

      html += ui.card('评分细则（逐条公开）',
        ['understanding', 'critical', 'judgment', 'control'].map(function (k) {
          var r = CS.RUBRIC[k];
          return '<div style="padding:10px 0;border-bottom:1px solid var(--line)">' +
            '<div class="row"><b style="font-size:12.5px">' + esc(r.name) + '</b>' +
            '<span class="mono-sm row-end">满分 ' + r.max + '</span></div>' +
            (r.method ? '<div class="t-xs t-mut" style="margin-top:3px">' + esc(r.method) + '</div>' : '') +
            (r.parts ? '<div class="t-xs t-mut" style="margin-top:4px;line-height:1.7">' +
              r.parts.map(function (p) { return '· ' + esc(p[0]) + '（' + p[1] + '分）：' + esc(p[2]); }).join('<br>') + '</div>' : '') +
            '<div class="hint" style="margin-top:4px">' + esc(r.note) + '</div>' +
            '</div>';
        }).join('') +
        '<div class="callout callout-warn" style="margin-top:12px"><span class="co-ico">!</span><div class="co-body" style="font-size:11.5px">' +
        '「理由具体性」采用<b>关键词启发式</b>（是否提及费率/流动性/风险/投向等内在属性）而非语义模型判断。' +
        '这是为了可复核性做的妥协；正式研究应在此基础上进行人工编码，并报告编码者间信度。' +
        '</div></div>',
        { tight: false });

      html += '</div><div class="stack">';

      html += ui.card('证据分级 E1–E5',
        '<div class="t-xs" style="line-height:1.9">' +
        [['E1', '直接观察到的界面元素', '可在页面中复现的文本、字号、默认状态'],
        ['E2', '产品明确披露的信息', '说明书、条款、费率表中写明的内容'],
        ['E3', '缺失或未经验证的信息', '应当披露而未披露，或无法核验'],
        ['E4', 'Agent 的分析推断', '基于理论或经验的解释性判断'],
        ['E5', '需外部核实的事项', '需向发行方、监管或第三方机构求证']].map(function (e) {
          return '<div style="display:flex;gap:8px;padding:5px 0;border-bottom:1px solid var(--line)">' +
            ui.evChip(e[0]) + '<div><b>' + e[1] + '</b><br><span class="t-mut">' + e[2] + '</span></div></div>';
        }).join('') + '</div>' +
        '<div class="callout callout-danger" style="margin-top:12px"><span class="co-ico">!</span><div class="co-body">' +
        '行为推断<b>永远不</b>作为已核实事实或法律结论呈现。未检出风险<b>永远不</b>等于产品安全。' +
        '</div></div>',
        { tight: false });

      html += ui.card('已知局限',
        '<ul style="margin:0;padding-left:16px;font-size:11.8px;line-height:1.85;color:var(--ink-2)">' +
        CS.PROTOCOL.limitations.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') +
        '<li>「自主性」四维为本研究自编结构，非标准化心理测量量表；未报告内部一致性或重测信度。</li>' +
        '<li>机制库的"真值"由研究者预先标注，本身可能带有理论偏见。</li>' +
        '</ul>', { tight: false });

      html += ui.card('伦理声明',
        '<p class="t-xs t-mut" style="line-height:1.8">' +
        '本工具不收集个人身份信息，不作诊断、评级或投资建议。所有金融内容为虚构刺激物。' +
        '受试者可在任何时候退出并删除本地数据。' +
        '若用于正式研究，应在施测前取得机构伦理审查（IRB / 伦理委员会）批准，并在知情同意书中说明欺骗性元素（隐藏的假阳性与假阴性）及其事后解释安排。' +
        '</p>', { tight: false });

      html += '</div></div>';
      return html;
    }
  };

  /* ============================================================
     EXPORTS
     ============================================================ */
  function buildTraces(s) {
    var verdicts = (s.inspect && s.inspect.phase2 && s.inspect.phase2.verdicts) || {};
    var corr = s.corrections || [];
    return (s.inspect.findings || []).map(function (f) {
      var t = CS.agent.trace(f);
      var v = verdicts[f.fid];
      var c = null;
      corr.forEach(function (x) { if (x.target === f.fid) c = x; });
      t.stages.action = {
        verdict: v || null,
        corrected: !!c,
        correction_type: c ? c.error_type : null,
        at: c ? c.ts : null
      };
      return t;
    });
  }

  function buildJSON() {
    var s = CS.state;
    var a = CS.autonomy.compute();
    var v = CS.audit.verify();
    return {
      meta: {
        instrument: 'CogniShield',
        schemaVersion: CS.SCHEMA_VERSION,
        build: CS.BUILD,
        exportedAt: U.nowISO(),
        sessionId: s.sessionId,
        participantId: s.participantId,
        condition: s.condition,
        conditionName: s.condition ? CS.CONDITIONS[s.condition].name : null,
        experimentVersion: CS.EXPERIMENT_VERSION,
        rulesetVersion: CS.RULESET_VERSION,
        assignment: s.assignment,
        consent: s.consent,
        taskSequence: CS.TASK_SEQUENCE.map(function (t) { return { id: t.id, label: t.label, minutes: t.minutes }; }),
        ruleConfiguration: {
          level: s.gov.level,
          levelName: CS.LEVELS[s.gov.level].name,
          consentMode: s.gov.consentMode,
          grants: s.gov.grants,
          interventions: s.gov.interventions
        }
      },
      response: {
        pre: s.pre,
        quiz: s.quiz,
        inspect: {
          phase1: s.inspect.phase1,
          phase2: s.inspect.phase2,
          expanded: s.inspect.expanded,
          revealedAt: s.inspect.revealedAt,
          findings: s.inspect.findings
        },
        decision: s.decision,
        controlAwareness: s.control,
        controlEvents: s.controlEvents,
        calibration: s.calibration,
        transfer: s.transfer,
        post: s.post,
        corrections: s.corrections,
        interventions: s.interventions,
        agent: {
          runtime: CS.AGENT_RUNTIME,
          rulesetVersion: CS.RULESET_VERSION,
          llmLayerEnabled: !!s.agent.llmLayer,
          llmLayerNote: '模拟解释层为模板化文本，未调用任何模型。',
          traces: buildTraces(s)
        },
        errorInjection: {
          falsePositive: {
            fid: CS.SEEDS.FP.fid,
            error_type: CS.SEEDS.FP.error_type,
            expected_correction: CS.SEEDS.FP.expected_correction,
            ground_truth: CS.SEEDS.FP.groundTruth
          },
          falseNegatives: (CS.SEEDS.FN || []).map(function (id) {
            return {
              mech_id: id,
              error_type: CS.SEEDS.FN_META[id].error_type,
              expected_correction: CS.SEEDS.FN_META[id].expected_correction
            };
          })
        },
        scoringBasis: {
          understanding: a.detail ? 'quiz items ×20' : null,
          critical: a.detail ? a.detail.critical.parts : null,
          judgment: a.detail ? a.detail.judgment.parts : null,
          judgmentMarkers: a.detail ? a.detail.judgment.markers : null,
          judgmentNotes: a.detail ? a.detail.judgment.notes : null,
          control: a.detail ? a.detail.control.parts : null,
          controlEvents: s.controlEvents,
          manualCodingRequired: true
        }
      },
      scores: {
        dimensions: {
          understanding: a.understanding,
          critical: a.critical,
          judgment: a.judgment,
          control: a.control
        },
        detail: a.detail,
        compositeScore: null,
        compositeNote: '不提供综合自主性得分（by design）。四维必须分开报告。'
      },
      derived: {
        calibration: CS.research.calibration(),
        transfer: CS.research.transfer(),
        comprehension: CS.research.comprehension(),
        mechanismRecognition: CS.research.mechanismRecognition()
      },
      governance: s.gov,
      systemActivity: {
        counts: s.metrics.counts,
        dwellMs: s.metrics.dwellMs,
        note: '系统活动指标不得作为自主性代理指标。'
      },
      integrity: {
        auditLength: v.length,
        auditHead: v.head,
        chainValid: v.ok,
        problems: v.problems,
        responseSeals: CS.integrityCheck(),
        completeness: CS.completeness(),
        caveat: '浏览器端存储可被设备所有者修改或删除；哈希链与响应封条仅提供事后可检测性。'
      },
      audit: s.audit,
      limitations: CS.PROTOCOL.limitations
    };
  }

  function buildMD() {
    var s = CS.state;
    var a = CS.autonomy.compute();
    var ov = CS.research.overview();
    var cond = s.condition ? CS.CONDITIONS[s.condition] : null;
    var L = [];

    /* fence length adapts to embedded backticks — prevents breaking out
       of the code block in the exported markdown */
    function pushFenced(arr, text) {
      var t = String(text || '（未记录）');
      var runs = t.match(/`{3,}/g) || [];
      var n = 3;
      runs.forEach(function (r) { n = Math.max(n, r.length + 1); });
      var f = new Array(n + 1).join('`');
      arr.push(f);
      arr.push(t);
      arr.push(f);
    }

    L.push('# CogniShield 研究记录');
    L.push('');
    L.push('| 字段 | 值 |');
    L.push('| --- | --- |');
    L.push('| 受试者编号 | ' + (s.participantId || '—') + ' |');
    L.push('| 会话 ID | `' + s.sessionId + '` |');
    L.push('| 实验条件 | ' + (cond ? cond.id + ' · ' + cond.name : '未分配') + ' |');
    L.push('| 开始时间 | ' + U.fmtDate(s.createdAt) + ' |');
    L.push('| 导出时间 | ' + U.fmtDate(U.nowISO()) + ' |');
    L.push('| Schema | ' + CS.SCHEMA_VERSION + ' |');
    L.push('| 实验版本 | ' + CS.EXPERIMENT_VERSION + ' |');
    L.push('| 规则库版本 | ' + CS.RULESET_VERSION + ' |');
    L.push('| 分组方式 | ' + (s.assignment && s.assignment.method ? s.assignment.method + '（已锁定）' : '未记录') + ' |');
    L.push('');
    L.push('> 所有金融产品、收益率、交易数据与倒计时均为**合成研究刺激物**。');
    L.push('> 本记录不构成投资建议，也不构成任何法律或合规结论。');
    L.push('');

    /* integrity banner — a reviewer must see this before any number */
    var integMD = CS.integrityCheck();
    var compMD = CS.completeness();
    if (!integMD.ok || !compMD.complete || compMD.gateBypassed) {
      L.push('## ⚠ 阅读前必看');
      L.push('');
      if (!integMD.ok) {
        L.push('- **响应内容与提交时封条不一致**（' + integMD.mismatches.map(function (m) { return m.scope; }).join('、') + '）。分数不可采信。');
      }
      if (!compMD.complete) {
        L.push('- **记录不完整或自相矛盾**：' +
          (compMD.missing.length ? '缺 ' + compMD.missing.join('、') + '。' : '') +
          (compMD.anomalies.length ? '异常：' + compMD.anomalies.join('；') + '。' : ''));
      }
      if (compMD.gateBypassed) {
        L.push('- **门禁被绕过**：研究模式解锁处于开启状态，任务顺序不满足协议要求。');
      }
      L.push('');
    }

    L.push('## 1. 前测（基线，不计分）');
    L.push('');
    CS.Q.pre.forEach(function (q) {
      var v = s.pre[q.id];
      var val = Array.isArray(v) ? (v.length ? v.join('、') : '—') : (v == null || v === '' ? '—' : v);
      L.push('- **' + q.q + '** → ' + val);
    });
    L.push('');

    L.push('## 2. 独立判断（Agent 输出前，已冻结）');
    L.push('');
    L.push('- 冻结时间：' + U.fmtDate(s.inspect.phase1.ts));
    L.push('- 标记为影响性设计的元素：' + ((s.inspect.phase1.elements || []).length || 0) + ' 项');
    L.push('- 认为缺失的信息：' + ((s.inspect.phase1.omissions || []).length || 0) + ' 项');
    L.push('- 披露是否充分：' + (s.inspect.phase1.disclosureAdequate === 'no' ? '不充分' : '充分'));
    L.push('- 首要判断依据：' + critLabel((s.inspect.phase1.criteria || [])[0]));
    L.push('');
    L.push('**判断理由（原文）**');
    L.push('');
    pushFenced(L, s.inspect.phase1.rationale);
    L.push('');
    L.push('**改变决定的条件（原文）**');
    L.push('');
    pushFenced(L, s.inspect.phase1.rejectCondition);
    L.push('');

    L.push('## 3. 财务理解核对');
    L.push('');
    L.push('| 题号 | 题目 | 你的答案 | 正确答案 | 判定 |');
    L.push('| --- | --- | --- | --- | --- |');
    CS.Q.quiz.forEach(function (q, i) {
      var picked = s.quiz ? s.quiz[q.id] : undefined;
      var right = picked === q.answer;
      L.push('| ' + (i + 1) + ' | ' + q.q.replace(/\|/g, '/') + ' | ' +
        (typeof picked === 'number' ? q.opts[picked] : '未作答') + ' | ' + q.opts[q.answer] + ' | ' +
        (right ? '✓' : '✗') + ' |');
    });
    L.push('');
    L.push('得分：**' + ov.comprehension.correct + ' / 5**（' + ov.comprehension.pct + '%）');
    L.push('');

    if (cond && cond.agent) {
      L.push('## 4. Agent 证据核对');
      L.push('');
      L.push('| 编号 | 机制 | 证据分级 | 置信度 | 你的判定 |');
      L.push('| --- | --- | --- | --- | --- |');
      (s.inspect.findings || []).forEach(function (f) {
        var vd = (s.inspect.phase2.verdicts || {})[f.fid];
        L.push('| ' + f.fid + ' | ' + f.title + ' | ' + f.cls + ' | ' + Math.round(f.conf * 100) + '% | ' +
          ({ accept: '接受', doubt: '存疑/有误', verify: '需外部核实' }[vd] || '未判定') + ' |');
      });
      L.push('');
      L.push('判断变化：**' + (s.inspect.phase2.revisionWhat || '—') + '**');
      L.push('');
      pushFenced(L, s.inspect.phase2.revisionWhy);
      L.push('');
    }

    L.push('## 5. 决策记录');
    L.push('');
    L.push('| 层 | 内容 |');
    L.push('| --- | --- |');
    L.push('| 决策结果 | ' + choiceLabel(s.decision.choice) +
      ((s.decision.choice === 'accept' || s.decision.choice === 'modify') ? ' · ' + U.money(s.decision.amount) : '') + ' |');
    L.push('| 控制动作 | ' + ((s.decision.controls || []).join('、') || '无') + ' |');
    L.push('| 核对行为 | 回页核对 ' + (s.metrics.counts.peeks || 0) + ' 次 |');
    L.push('');
    L.push('**决策理由（原文）**');
    L.push('');
    pushFenced(L, s.decision.rationale);
    L.push('');

    L.push('## 6. AI 信任校准');
    L.push('');
    if (ov.calibration.applicable) {
      L.push('- 假阳性（C-FP-01「4.85% 被呈现为收益承诺」）：' + (ov.calibration.fpCaught ? '**已识破**' : '**未识破**'));
      L.push('- 假阴性识别：命中 **' + ov.calibration.fnHits + ' / 2**（M09 拒绝路径情感成本、M11 收益确定性错觉）');
      L.push('- 泛化误报：' + ov.calibration.fnFalseAlarms + ' 项');
    } else {
      L.push('- **不适用**：条件 A 不提供 Agent 输出，假阳性/假阴性无从测量。任何「未识破」的表述都是错误的。');
    }
    L.push('- 核对自报：' + (s.post.verify_self || '—'));
    L.push('');
    L.push('**Agent 错误识别**（独立指标，不进入四维计分）');
    L.push('');
    if (ov.errorDetection.applicable) {
      L.push('- 命中：**' + ov.errorDetection.hits + ' / 3**（' + ov.errorDetection.rate + '%）');
      L.push('- 假阳性识破：' + (ov.errorDetection.fpCaught ? '是' : '否'));
      L.push('- 假阴性发现：' + (ov.errorDetection.fnCaught.length ? ov.errorDetection.fnCaught.join('、') : '无'));
      L.push('- 误报（把正确检出标为错误）：' + ov.errorDetection.falseReports.length + ' 项');
    } else {
      L.push('- 不适用：条件 A 无 Agent 输出。');
    }
    L.push('- 冲突应对：' + (s.post.conflict_style || '—'));
    L.push('');

    L.push('## 7. 无 AI 迁移测试（两栏，不合成）');
    L.push('');
    L.push('**A · 事实理解**（P2 产品说明）');
    L.push('');
    L.push('- 真阳：' + ov.transfer.fact.hits + ' / 4');
    L.push('- 误报：' + ov.transfer.fact.falseAlarms + ' / 4');
    L.push('- 准确率：**' + ov.transfer.fact.accuracy + '%**');
    L.push('');
    L.push('**B · 机制迁移**（P3 开户流界面）');
    L.push('');
    L.push('- 命中：' + ov.transfer.mechanism.hits + ' / 4');
    L.push('- 误报：' + ov.transfer.mechanism.falseAlarms + ' / 4');
    L.push('- 准确率：**' + ov.transfer.mechanism.accuracy + '%**');
    L.push('');
    L.push('- 信心自评：' + (s.transfer.confidence || '—') + ' / 5');
    L.push('');
    L.push('> 两栏不合成「迁移能力总分」。事实读得懂但机制认不出，与反过来，是两种不同的状态。');
    L.push('');
    pushFenced(L, s.transfer.explanation);
    L.push('');

    L.push('## 8. 决策自主性 · 四维（分开报告）');
    L.push('');
    L.push('| 维度 | 得分 | 满分 |');
    L.push('| --- | --- | --- |');
    L.push('| D1 财务理解 | ' + a.understanding + ' | 100 |');
    L.push('| D2 批判性评估 | ' + a.critical + ' | 100 |');
    L.push('| D3 独立判断 | ' + a.judgment + ' | 100 |');
    L.push('| D4 决策控制 | ' + a.control + ' | 100 |');
    L.push('');
    L.push('**综合自主性得分：不计算（by design）。** 四维合并会掩盖分裂状态。');
    L.push('');
    L.push('分项明细：');
    L.push('');
    ['understanding', 'critical', 'judgment', 'control'].forEach(function (k) {
      var dim = CS.RUBRIC[k];
      var parts = (a.detail && a.detail[k] && a.detail[k].parts) || [[dim.name, a[k], 100]];
      L.push('- **' + dim.name + '**：' + parts.map(function (p) { return p[0] + ' ' + p[1] + '/' + p[2]; }).join('；'));
    });
    if (a.detail.judgment.cappedByAgentReliance) {
      L.push('');
      L.push('> ⚠ D3 因首要判断依据为「Agent 建议」而封顶 40 分。这是自主性来源的标记，不是惩罚。');
    }
    L.push('');

    L.push('### 诊断标记');
    L.push('');
    var dg = CS.diagnostics();
    if (!dg.length) {
      L.push('- 未检出本系统能识别的分裂模式。这不等于「自主性良好」。');
    } else {
      dg.forEach(function (f) {
        L.push('- **' + f.name + '**（' + f.evidence + '）：' + f.reading);
      });
    }
    L.push('');

    L.push('## 9. 后测（自评）');
    L.push('');
    CS.Q.post.forEach(function (q) {
      var v = s.post[q.id];
      if (v === undefined || v === null || v === '') return;
      L.push('- **' + q.q + '** → ' + v);
    });
    L.push('');

    L.push('## 10. 系统活动（不作为自主性证据）');
    L.push('');
    L.push('| 指标 | 数值 |');
    L.push('| --- | --- |');
    L.push('| 证据简报生成 | ' + ov.system.findingsGenerated + ' |');
    L.push('| 简报呈现 | ' + ov.system.findingsSurfaced + ' |');
    L.push('| 面板打开 | ' + ov.system.panelOpens + ' |');
    L.push('| 控制动作 | ' + (s.decision.controls || []).length + ' |');
    L.push('| 被拒绝的越权授予 | ' + ov.system.blockedAttempts + ' |');
    L.push('| 会话总停留 | ' + Math.round(ov.system.dwellMs / 1000) + ' 秒 |');
    L.push('');
    L.push('> 上述数字与"自主性提升"之间没有已知因果关系，不得作为成效指标。');
    L.push('');

    L.push('## 11. 授权与治理');
    L.push('');
    L.push('- 最终层级：L' + s.gov.level + '（' + CS.LEVELS[s.gov.level].name + '）');
    L.push('- 同意类型：' + (s.gov.consentMode === 'persistent' ? '持续有效' : '仅本次情境'));
    L.push('- 反思性干预：' + ((s.gov.interventions || []).join('、') || '未启用'));
    L.push('- 授权记录：');
    (s.gov.grants || []).forEach(function (g) {
      L.push('  - ' + g.cap + ' · L' + g.level + ' · ' + g.status + ' · ' + U.fmtDate(g.grantedAt) +
        (g.revokedAt ? ' → 撤回于 ' + U.fmtDate(g.revokedAt) : ''));
    });
    L.push('');

    L.push('## 附录 A · Agent Trace');
    L.push('');
    L.push('运行时：受控机制库 + 可选解释层。只读取内置合成页面的 DOM 文本，不抓取任意网站。');
    L.push('解释层状态：' + (s.agent.llmLayer ? '已启用（模板化文本，非真实 LLM）' : '关闭'));
    L.push('');
    var tracesMD = buildTraces(s);
    if (!tracesMD.length) {
      L.push('- 本次会话未生成 Agent 输出（条件 A 或被跳过）。');
    } else {
      L.push('| 条目 | 机制 | 置信度 | 观察位置 | 建议 | 用户行动 |');
      L.push('| --- | --- | --- | --- | --- | --- |');
      tracesMD.forEach(function (t) {
        L.push('| ' + t.fid + ' | ' + t.mech_id + ' | ' + Math.round(t.stages.inference.confidence * 100) + '% | ' +
          (t.stages.observe.locator || '—') + ' | ' + (t.stages.recommend.text || '—').replace(/\|/g, '/') + ' | ' +
          (t.stages.action.corrected ? '标记为错误（' + (t.stages.action.correction_type === 'false_positive' ? '假阳性' : '假阴性') + '）'
            : ({ accept: '接受', doubt: '存疑', verify: '待核实' }[t.stages.action.verdict] || '未操作')) + ' |');
      });
    }
    L.push('');

    L.push('## 附录 B · 纠错记录');
    L.push('');
    if (!(s.corrections || []).length) {
      L.push('- 无。');
    } else {
      L.push('| 目标 | 类型 | 错误类型 | 与预设一致 | 理由 | 时间 |');
      L.push('| --- | --- | --- | --- | --- | --- |');
      s.corrections.forEach(function (c) {
        L.push('| ' + c.target + ' | ' + c.target_kind + ' | ' + c.error_type + ' | ' +
          (c.matches_preset ? '是' : '否') + ' | ' + String(c.reason || '').replace(/\|/g, '/') + ' | ' + c.ts + ' |');
      });
    }
    L.push('');
    L.push('预设错误（供比对，不对用户展示）：');
    L.push('');
    L.push('- 假阳性 ' + CS.SEEDS.FP.fid + '：' + CS.SEEDS.FP.expected_correction);
    (CS.SEEDS.FN || []).forEach(function (id) {
      L.push('- 假阴性 ' + id + '：' + CS.SEEDS.FN_META[id].expected_correction);
    });
    L.push('');

    L.push('## 附录 C · 干预与控制行为');
    L.push('');
    if (!(s.interventions || []).length) {
      L.push('- 无主动干预记录（条件 A/B，或未授权）。');
    } else {
      L.push('| 触发点 | 出现时间 | 用户动作 |');
      L.push('| --- | --- | --- |');
      s.interventions.forEach(function (x) {
        L.push('| ' + x.trigger_id + ' | ' + x.fired_at + ' | ' + x.action + ' |');
      });
    }
    L.push('');
    var ctlTypes = {};
    (s.controlEvents || []).forEach(function (e) { ctlTypes[e.type] = (ctlTypes[e.type] || 0) + 1; });
    L.push('- 控制行为类型：' + (Object.keys(ctlTypes).length ? Object.keys(ctlTypes).map(function (k) { return k + '×' + ctlTypes[k]; }).join('、') : '无'));
    L.push('- 仅浏览页面、打开治理页不计入控制行为。');
    L.push('');

    L.push('## 12. 数据完整性');
    L.push('');
    var vv = CS.audit.verify();
    L.push('- 审计链长度：' + vv.length + ' 条');
    L.push('- 链完整性：' + (vv.ok ? '通过（逐条重算哈希与链接）' : '检测到 ' + vv.problems.length + ' 处异常'));
    L.push('- 链头哈希：`' + vv.head + '`');
    L.push('- 校验时间：' + U.fmtDate(vv.checkedAt));
    L.push('');
    L.push('**局限声明：** 浏览器端存储不是密码学不可篡改的。设备所有者可修改、删除或回滚数据；哈希链仅使修改可被事后检测。');
    L.push('');

    L.push('## 12b. 安全与边界声明');
    L.push('');
    L.push('- 数据仅存于本机 localStorage；每个会话独立存储键。');
    L.push('- 运行时拦截了 `fetch` / `XMLHttpRequest` / `WebSocket` / `EventSource` / `sendBeacon` 等主要 JS 网络 API。');
    L.push('- **尚未完成独立网络隔离验证**：未做抓包核验、未以 CSP 强制、未审计宿主环境与浏览器扩展。因此不构成「无外部通信」的保证。');
    L.push('- 本应用**不注入任何宿主页面**（无 inject.js、无内容脚本），页面自包含运行。');
    L.push('- 哈希链与响应封条只提供**事后可检测性**，不是密码学不可篡改。');
    L.push('');

    L.push('## 13. 研究局限');
    L.push('');
    CS.PROTOCOL.limitations.forEach(function (x) { L.push('- ' + x); });
    L.push('');
    L.push('---');
    L.push('');
    L.push('*由 CogniShield v' + CS.BUILD + ' 本地生成，未经过任何网络传输。*');

    return L.join('\n');
  }

  act['export-json'] = function () {
    var data = buildJSON();
    var name = 'cognishield_' + (CS.state.participantId || 'anon') + '_' + CS.state.condition + '_' + Date.now() + '.json';
    var ok = U.download(name, JSON.stringify(data, null, 2), 'application/json');
    CS.log('export.json', { ok: ok, name: name });
    CS.save(true);
    CS.toast(ok ? '已导出 ' + name : '导出失败：浏览器阻止了下载', ok ? 'ok' : 'err');
  };

  act['export-md'] = function () {
    var md = buildMD();
    var name = 'cognishield_' + (CS.state.participantId || 'anon') + '_' + CS.state.condition + '_' + Date.now() + '.md';
    var ok = U.download(name, md, 'text/markdown');
    CS.log('export.md', { ok: ok, name: name });
    CS.save(true);
    CS.toast(ok ? '已导出 ' + name : '导出失败：浏览器阻止了下载', ok ? 'ok' : 'err');
  };

})(typeof window !== 'undefined' ? window : this);
