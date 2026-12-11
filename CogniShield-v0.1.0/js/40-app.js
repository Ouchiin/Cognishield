/* ============================================================
   CogniShield · 40-app.js
   Router (dual mode), chrome, drawer, action dispatch, boot.
   ============================================================ */
(function (global) {
  'use strict';
  var CS = global.CS;
  var U = CS.util;
  var esc = U.esc;

  CS._timers = [];

  var viewEl = null;
  var lastRoute = null;

  /* ============================================================
     MODES
     ============================================================ */
  CS.MODES = {
    testlab: {
      id: 'testlab', name: 'Test Lab', short: 'TESTLAB',
      home: 't-overview',
      barStrong: '测试实验室',
      barLong: '合成测试环境 · 规则引擎与模型输出仅用于对比调试，所有数据标注 SYNTHETIC/TEST，与正式研究存储隔离',
      barShort: 'SYNTHETIC · TEST',
      brand: 'Test Lab',
      foot: '测试环境 · 与正式研究数据隔离'
    },
    formal: {
      id: 'formal', name: '正式研究', short: 'FORMAL',
      home: 'overview',
      barStrong: '正式研究环境',
      barLong: '规则集与应用版本已冻结；页面内所有产品与数据均为合成的实验刺激物；本地存储，未完成独立网络隔离验证；不提供投资建议',
      barShort: '冻结规则集 · 非投资建议',
      brand: 'Formal Research',
      foot: '受控研究环境 · 非商业产品'
    },
    investor: {
      id: 'investor', name: '投资人演示', short: 'INVESTOR',
      home: 'i-overview',
      barStrong: '只读演示',
      barLong: '合成产品与合成用户数据；本地存储 + 主要 JS 网络 API 运行时拦截，尚未完成独立网络隔离验证；不构成法律意见',
      barShort: '合成样本 · 非法律意见',
      brand: 'Agent Guardrail Lab',
      foot: '只读演示 · 不修改正式研究数据'
    }
  };

  function mode() { return CS.MODES[CS.state.mode] || CS.MODES.formal; }

  /* ============================================================
     chrome
     ============================================================ */
  function routes() {
    var m = CS.state.mode || 'formal';
    return Object.keys(CS.views).map(function (k) {
      var v = CS.views[k];
      return {
        key: k, n: v.n || '99', label: v.label || k,
        group: v.group || '其他', title: v.title || v.label,
        mode: v.mode || 'formal'
      };
    }).filter(function (r) { return r.mode === m; })
      .sort(function (a, b) { return a.n < b.n ? -1 : 1; });
  }

  var PROGRESS_MAP = {
    setup: 'setup', pre: 'pre', inspect: 'inspect',
    decide: 'decide', transfer: 'transfer', post: 'post'
  };

  function isDone(key) {
    if (CS.state.mode !== 'formal') return false;
    if (key === 'calibrate') return !!CS.state.calibration.done;
    var p = PROGRESS_MAP[key];
    if (!p) return false;
    return !!CS.state.progress[p];
  }

  function buildNav() {
    var nav = document.getElementById('rail-nav');
    if (!nav) return;
    var cur = currentRoute();
    var html = '';
    var group = null;

    routes().forEach(function (r) {
      if (r.group !== group) {
        group = r.group;
        html += '<div class="rail-group">' + esc(group) + '</div>';
      }
      var active = r.key === cur;
      var done = isDone(r.key);
      var g = CS.gate(r.key);
      var locked = CS.state.mode === 'formal' && !g.ok;
      html += '<a class="nav-item' + (active ? ' active' : '') + (locked ? ' locked' : '') + '" href="#/' + r.key + '">' +
        '<span class="nav-n">' + esc(r.n) + '</span>' +
        '<span class="nav-label">' + esc(r.label) + '</span>' +
        (r.mode === 'investor' && r.key === 'i-gateway' ? '<span class="nav-badge">LIVE</span>' : '') +
        '<span class="nav-flag ' + (done ? 'done' : (active ? 'pending' : '')) + '"></span>' +
        '</a>';
    });
    nav.innerHTML = html;
  }

  function syncChrome() {
    var s = CS.state;
    var cur = currentRoute();
    var v = CS.views[cur];
    var M = mode();

    var step = document.querySelector('.tb-step');
    var title = document.querySelector('.tb-title');
    if (step) step.textContent = v ? v.n : '—';
    if (title) title.textContent = v ? (v.title || v.label) : '—';
    document.title = 'CogniShield · ' + (v ? v.title : '') + ' · ' + M.name;

    /* mode switch buttons */
    Array.prototype.forEach.call(document.querySelectorAll('.ms-btn'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-mode') === s.mode);
    });

    /* compliance bar */
    var bs = document.getElementById('cb-strong');
    var bl = document.getElementById('cb-long');
    var bsh = document.getElementById('cb-short');
    if (bs) bs.textContent = M.barStrong;
    if (bl) bl.textContent = M.barLong;
    if (bsh) bsh.textContent = M.barShort;
    var brand = document.getElementById('brand-sub');
    if (brand) brand.textContent = M.brand;
    var fn = document.getElementById('foot-note');
    if (fn) fn.textContent = M.foot;

    /* topbar chips */
    var sim = document.getElementById('tb-sim');
    if (sim) sim.textContent = s.mode === 'testlab' ? 'SYNTHETIC · TEST' : (s.mode === 'formal' ? 'SYNTHETIC STIMULI' : 'SYNTHETIC DATA');

    var condEl = document.getElementById('tb-cond');
    if (condEl) {
      if (s.mode === 'formal') {
        if (s.condition) {
          condEl.textContent = '条件 ' + s.condition + ' · ' + CS.CONDITIONS[s.condition].short;
          condEl.className = 'chip chip-cond';
        } else {
          condEl.textContent = '条件未分配';
          condEl.className = 'chip chip-ghost';
        }
      } else if (s.mode === 'testlab') {
        condEl.textContent = '规则库 ' + CS.RULESET_VERSION;
        condEl.className = 'chip chip-warn';
      } else {
        condEl.textContent = '只读 · Demo';
        condEl.className = 'chip chip-ghost';
      }
    }

    var pid = document.getElementById('tb-pid');
    if (pid) pid.textContent = s.mode === 'formal'
      ? (s.participantId ? ('⌁ ' + s.participantId) : 'participant —')
      : (s.mode === 'testlab' ? 'test@cognishield' : 'demo@cognishield');

    /* rail foot */
    var l1 = document.getElementById('rs-l1');
    var l2 = document.getElementById('rs-l2');
    var rc = document.getElementById('rs-cond');
    var rl = document.getElementById('rs-level');
    if (s.mode === 'formal') {
      if (l1) l1.textContent = '实验条件';
      if (l2) l2.textContent = 'Agent 授权';
      if (rc) rc.textContent = s.condition ? ('条件 ' + s.condition) : '未分配';
      if (rl) rl.textContent = 'L' + s.gov.level + ' ' + CS.LEVELS[s.gov.level].name;
    } else if (s.mode === 'testlab') {
      if (l1) l1.textContent = '模型';
      if (l2) l2.textContent = '规则库';
      if (rc) rc.textContent = '规则引擎 + Kimi(未接入)';
      if (rl) rl.textContent = CS.RULESET_VERSION;
    } else {
      if (l1) l1.textContent = '当前模式';
      if (l2) l2.textContent = '闸门策略';
      if (rc) rc.textContent = '投资人演示';
      if (rl) rl.textContent = 'STRICT';
    }

    var sid = document.getElementById('rs-sid');
    if (sid) sid.textContent = 'SESSION ' + s.sessionId.slice(-8).toUpperCase();

    var schema = document.getElementById('foot-schema');
    if (schema) schema.textContent = CS.SCHEMA_VERSION;
  }

  /* ============================================================
     router
     ============================================================ */
  function currentRoute() {
    var h = String(location.hash || '').replace(/^#\/?/, '').replace(/\/$/, '');
    return h || 'i-overview';
  }

  CS.go = function (route) {
    if (currentRoute() === route) { CS.render(); return; }
    location.hash = '#/' + route;
  };

  CS.render = function () {
    if (!viewEl) viewEl = document.getElementById('view');
    if (!viewEl) return;

    CS._timers.forEach(function (t) { clearInterval(t); clearTimeout(t); });
    CS._timers = [];

    var route = currentRoute();
    var view = CS.views[route];

    /* route belongs to the other mode → send to that mode's home */
    if (view) {
      var vMode = view.mode || 'formal';
      if (vMode !== CS.state.mode) {
        CS.state.mode = vMode;
        CS.save();
      }
    }

    if (!view) {
      viewEl.innerHTML = '<div class="empty">未找到页面：' + esc(route) + '</div>';
      return;
    }

    var g = (CS.state.mode === 'formal') ? CS.gate(route) : { ok: true };
    var scrollY = window.scrollY;

    if (!g.ok) {
      viewEl.innerHTML = lockedScreen(view, g);
    } else {
      try {
        var html = view.render();
        viewEl.innerHTML = html;
        if (typeof view.mount === 'function') view.mount(viewEl);
      } catch (err) {
        renderError(err);
        return;
      }
    }

    buildNav();
    syncChrome();
    CS.metrics.enter(route);

    if (lastRoute !== route) {
      window.scrollTo(0, 0);
      CS.log('page.view', { route: route, mode: CS.state.mode });
      CS.save();
      lastRoute = route;
    } else {
      window.scrollTo(0, scrollY);
    }
  };

  function lockedScreen(view, g) {
    return '<div class="page-head"><div class="page-kicker">Locked</div>' +
      '<h1 class="page-title">' + esc(view.title || view.label) + '</h1></div>' +
      '<div class="card card-pad" style="max-width:560px">' +
      '<div class="callout callout-warn"><span class="co-ico">🔒</span><div class="co-body">' +
      '本页需要先完成<b>' + esc(g.label) + '</b>。研究协议要求任务顺序一致，否则跨受试者的记录不可比。' +
      '</div></div>' +
      '<div class="row" style="margin-top:14px">' +
      '<button class="btn btn-primary" data-act="go" data-route="' + esc(g.blockedBy) + '">前往「' + esc(g.label) + '」→</button>' +
      '</div>' +
      '<p class="t-xs t-faint" style="margin-top:12px">如果你是在演示或测试流程，可在左侧栏底部启用「研究模式解锁」。</p>' +
      '</div>';
  }

  function renderError(err) {
    var msg = String(err && err.message || err);
    CS.log('app.error', { message: msg });
    viewEl.innerHTML = '<div class="card card-pad">' +
      '<div class="callout callout-danger"><span class="co-ico">!</span><div class="co-body">' +
      '<b>页面渲染出错。</b>你的作答仍保存在本地。<br><span class="mono-sm">' + esc(msg) + '</span>' +
      '</div></div>' +
      '<div class="row" style="margin-top:12px">' +
      '<button class="btn" onclick="location.reload()">重新加载</button>' +
      '<button class="btn btn-ghost" data-act="go" data-route="data">前往数据页导出</button>' +
      '</div></div>';
  }

  /* ============================================================
     drawer / toast / modal
     ============================================================ */
  CS.drawer = function (title, body) {
    var wrap = document.getElementById('drawer');
    var t = document.getElementById('drawer-title');
    var b = document.getElementById('drawer-body');
    if (!wrap || !b) return;
    if (t) t.textContent = title || '';
    b.innerHTML = body || '';
    b.scrollTop = 0;
    wrap.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  function closeDrawer() {
    var wrap = document.getElementById('drawer');
    if (wrap) wrap.hidden = true;
    document.body.style.overflow = '';
  }

  CS.toast = function (msg, kind) {
    var wrap = document.getElementById('toast');
    if (!wrap) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    var ico = kind === 'ok' ? '✓' : kind === 'err' ? '✕' : kind === 'warn' ? '!' : '·';
    el.innerHTML = '<span class="t-ico">' + ico + '</span><span>' + esc(msg) + '</span>';
    wrap.appendChild(el);
    setTimeout(function () {
      el.style.transition = 'opacity .2s, transform .2s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }, 3800);
  };

  CS.modal = function (opt) {
    var wrap = document.getElementById('modal');
    var title = document.getElementById('modal-title');
    var body = document.getElementById('modal-body');
    var foot = document.getElementById('modal-foot');
    if (!wrap) return;

    title.textContent = opt.title || '';
    body.innerHTML = opt.body || '';
    foot.innerHTML = '';

    (opt.actions || [{ label: '关闭', cls: 'btn-ghost' }]).forEach(function (a) {
      var b = document.createElement('button');
      b.className = 'btn ' + (a.cls || '');
      b.textContent = a.label;
      b.addEventListener('click', function () {
        if (typeof a.fn === 'function') a.fn();
        closeModal();
      });
      foot.appendChild(b);
    });

    wrap.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  function closeModal() {
    var wrap = document.getElementById('modal');
    if (wrap) wrap.hidden = true;
    document.body.style.overflow = '';
  }
  CS.closeModal = closeModal;

  /* ============================================================
     actions
     ============================================================ */
  CS.act['go'] = function (el) { CS.go(el.getAttribute('data-route')); };
  CS.act['modal-close'] = function () { closeModal(); };
  CS.act['drawer-close'] = function () { closeDrawer(); };

  CS.act['set-mode'] = function (el) {
    var m = el.getAttribute('data-mode');
    if (!CS.MODES[m] || CS.state.mode === m) return;
    CS.state.mode = m;
    CS.log('mode.switch', { to: m });
    CS.save(true);
    var home = CS.MODES[m].home;
    if (currentRoute() === home) CS.render();
    else location.hash = '#/' + home;
    CS.toast('已切换到「' + CS.MODES[m].name + '」', 'ok');
  };

  CS.act['toggle-unlock'] = function () {
    var s = CS.state;
    s.unlocked = !s.unlocked;
    CS.log('research.unlock', { unlocked: s.unlocked });
    CS.save(true);
    updateUnlockBtn();
    CS.render();
    CS.toast(s.unlocked ? '研究模式解锁：可自由跳转（该状态会被记录）' : '研究模式已锁定：恢复流程门禁',
      s.unlocked ? 'warn' : '');
  };

  function updateUnlockBtn() {
    var b = document.getElementById('unlock-btn');
    if (!b) return;
    b.style.display = CS.state.mode === 'formal' ? '' : 'none';
    b.textContent = CS.state.unlocked ? '研究模式：已解锁' : '研究模式：锁定';
    b.style.color = CS.state.unlocked ? 'var(--warn)' : 'var(--faint)';
  }

  function dispatch(e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var name = el.getAttribute('data-act');
    var fn = CS.act[name];
    if (!fn) return;
    if (el.tagName === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio')) {
      setTimeout(function () { fn(el, e); }, 0);
    } else {
      e.preventDefault();
      fn(el, e);
    }
  }

  /* ============================================================
     boot
     ============================================================ */
  function boot() {
    viewEl = document.getElementById('view');

    U.installEgressGuard();
    CS.load();

    if (!CS.state.participantId && CS.state.audit.length === 0) {
      CS.log('session.create', { build: CS.BUILD, schema: CS.SCHEMA_VERSION, mode: CS.state.mode });
      CS.save(true);
    }

    CS.onSaved = function (iso) {
      var el = document.getElementById('rs-save');
      if (el) el.textContent = U.fmtTime(iso);
    };
    CS.onSaveError = function (err) {
      var el = document.getElementById('rs-save');
      if (el) el.textContent = '写入失败';
      CS.toast('本地存储写入失败：' + (err && err.message || '容量或权限问题'), 'err');
    };

    /* facilitator unlock — research mode only */
    var foot = document.querySelector('.rail-foot');
    if (foot && !document.getElementById('unlock-btn')) {
      var b = document.createElement('button');
      b.id = 'unlock-btn';
      b.className = 'btn btn-sm btn-ghost';
      b.style.cssText = 'margin-top:7px;padding:2px 0;font-size:9px;letter-spacing:.02em;width:100%;justify-content:flex-start';
      b.setAttribute('data-act', 'toggle-unlock');
      foot.appendChild(b);
    }
    updateUnlockBtn();

    var menu = document.getElementById('btn-menu');
    var rail = document.getElementById('rail');
    if (menu && rail) {
      menu.addEventListener('click', function () { rail.classList.toggle('open'); });
      rail.addEventListener('click', function (e) {
        if (e.target.closest('.nav-item')) rail.classList.remove('open');
      });
    }

    document.addEventListener('click', dispatch);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeModal(); closeDrawer(); }
    });

    window.addEventListener('hashchange', function () {
      CS.metrics.leave(lastRoute || '');
      CS.render();
    });

    window.addEventListener('error', function (ev) {
      CS.log('window.error', { message: String(ev.message || '').slice(0, 200) });
    });

    window.addEventListener('beforeunload', function () {
      CS.metrics.leave(lastRoute || '');
      CS.save(true);
    });

    /* ensure the landed route belongs to the active mode */
    var start = currentRoute();
    if (!location.hash || !CS.views[start]) {
      location.hash = '#/' + mode().home;
    } else {
      /* 深链到另一工作区的路由 → 切换到该工作区，而不是弹回首页 */
      var vm = CS.views[start].mode || 'formal';
      if (vm !== CS.state.mode) {
        CS.state.mode = vm;
        CS.save();
      }
    }

    CS.render();

    setTimeout(function () {
      if (CS.state.mode === 'investor') {
        CS.toast('投资人演示：只读，不修改正式研究数据');
      } else if (CS.state.mode === 'testlab') {
        CS.toast('测试实验室：数据与正式研究物理隔离');
      } else if (!CS.state.condition) {
        CS.toast('正式研究：先到「实验设置」分配条件并完成知情同意。');
      }
    }, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})(typeof window !== 'undefined' ? window : this);
