/* ============================================================
   CogniShield · 20-core.js
   State, versioned schema, hash-chained audit log,
   DOM-level detector, authority guard, transparent scoring.
   ============================================================ */
(function (global) {
  'use strict';
  var CS = global.CS;
  var U = CS.util;

  CS.SCHEMA_VERSION = '1.2.0';
  CS.STORE_KEY = 'cognishield.session.v1';
  CS.INDEX_KEY = 'cognishield.sessions.v1';
  CS.LAST_WS_KEY = 'cognishield.lastWorkspace.v1';
  CS.BUILD = '1.2.0-workspaces';

  /* Three workspaces share code but are hard-separated in storage:
     TEST LAB and FORMAL RESEARCH never write to each other's keys.
     INVESTOR is read-only presentation over its own namespace. */
  CS.WORKSPACES = { testlab: 'testlab', formal: 'formal', investor: 'investor' };

  CS.nsOf = function (mode) {
    return (mode === 'testlab') ? 'testlab' : (mode === 'investor' ? 'investor' : 'formal');
  };

  CS.sessionKey = function (sid) {
    var m = (CS.state && CS.state.mode) || 'formal';
    return 'cognishield.' + CS.nsOf(m) + '.v1.' + (sid || (CS.state && CS.state.sessionId) || 'none');
  };

  CS.currentKey = function (mode) {
    return 'cognishield.' + CS.nsOf(mode || (CS.state && CS.state.mode) || 'formal') + '.current.v1';
  };

  CS.isFormal = function () { return CS.state && CS.state.mode === 'formal'; };
  CS.isTestlab = function () { return CS.state && CS.state.mode === 'testlab'; };

  /* ============================================================
     STATE
     ============================================================ */
  function blank() {
    return {
      schemaVersion: CS.SCHEMA_VERSION,
      build: CS.BUILD,
      sessionId: U.uid('ses'),
      participantId: '',
      createdAt: U.nowISO(),
      updatedAt: U.nowISO(),
      condition: null,
      mode: 'formal',            // testlab | formal | investor
      unlocked: false,           // facilitator override
      consent: { research: false, dataLocal: false, synthetic: false, ts: null, scope: 'session' },
      progress: {},
      gov: {
        level: 0,
        consentMode: 'persistent',   // persistent | contextual
        paused: false,
        grants: [],
        interventions: [],
        attemptsBlocked: [],
        inspected: false
      },
      pre: {},
      quiz: {},
      control: {},
      inspect: {
        startedAt: null,
        expanded: [],
        phase1: {
          elements: [], omissions: [], disclosureAdequate: null,
          rationale: '', criteria: [], rejectCondition: '', done: false, ts: null
        },
        phase2: {
          done: false, verdicts: {}, revisionWhat: '', revisionWhy: '', ts: null
        },
        revealedAt: null,
        findings: []
      },
      decision: {
        choice: null, amount: 50000, amountTouched: false, rationale: '', criteria: [],
        controls: [], ts: null, revisions: []
      },
      calibration: {
        done: false, fpVerdict: null, fnPicks: [], missedAck: null, ts: null
      },
      transfer: { picks: [], mechPicks: [], mechDone: false, explanation: '', confidence: null, ts: null, done: false },
      post: {},
      autonomy: null,
      corrections: [],           // user-reported agent errors
      interventions: [],         // proactive trigger log
      controlEvents: [],         // typed control actions
      agent: { llmLayer: false, traces: {} },
      assignment: { locked: false, group: null, method: null, at: null },
      b2b: { selected: null, runs: 0 },
      testlab: { caseId: 'TC-01' },
      demo: { cond: 'C', granted: false },
      model: {},
      metrics: { dwellMs: {}, counts: {}, events: [] },
      audit: []
    };
  }

  CS.newState = blank;

  CS.state = blank();

  /* ---------- persistence ---------- */
  var saveTimer = null;
  CS.save = function (immediate) {
    CS.state.updatedAt = U.nowISO();
    var write = function () {
      try {
        var raw = JSON.stringify(CS.state);
        localStorage.setItem(CS.sessionKey(), raw);
        try {
          localStorage.setItem(CS.currentKey(), CS.state.sessionId);
          localStorage.setItem(CS.LAST_WS_KEY, CS.state.mode);
        } catch (e0) { /* optional */ }
        try {
          var idx = JSON.parse(localStorage.getItem(CS.INDEX_KEY) || '[]');
          var found = false;
          for (var i = 0; i < idx.length; i++) if (idx[i].id === CS.state.sessionId) found = true;
          if (!found) {
            idx.push({
              id: CS.state.sessionId,
              pid: CS.state.participantId,
              cond: CS.state.condition,
              at: CS.state.createdAt
            });
            localStorage.setItem(CS.INDEX_KEY, JSON.stringify(idx.slice(-40)));
          }
        } catch (e2) { /* index is optional */ }
        if (CS.onSaved) CS.onSaved(new Date().toISOString());
      } catch (e) {
        if (CS.onSaveError) CS.onSaveError(e);
      }
    };
    if (immediate) { clearTimeout(saveTimer); write(); return; }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(write, 420);
  };

  CS.load = function () {
    try {
      var lastWs = localStorage.getItem(CS.LAST_WS_KEY);
      if (['testlab', 'formal', 'investor'].indexOf(lastWs) >= 0) CS.state.mode = lastWs;
      var sid = localStorage.getItem(CS.currentKey());
      var raw = sid ? localStorage.getItem(CS.sessionKey(sid)) : null;
      if (!raw) raw = localStorage.getItem(CS.STORE_KEY);   // legacy single-key sessions
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      CS.state = CS.validateState(parsed);
      return true;
    } catch (e) {
      CS.state = blank();
      CS.state.loadError = String(e && e.message || e);
      return false;
    }
  };

  CS.resetSession = function () {
    var m = CS.state.mode;
    CS.state = blank();
    CS.state.mode = (m === 'testlab' || m === 'investor') ? m : 'formal';
    CS.save(true);
    return CS.state;
  };

  /* ---------- versioned validation ---------- */
  function isObj(x) { return x && typeof x === 'object' && !Array.isArray(x); }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function str(x, max) { return typeof x === 'string' ? x.slice(0, max || 20000) : ''; }
  function num(x, lo, hi, dflt) {
    var n = Number(x);
    if (!isFinite(n)) return dflt;
    return Math.min(hi, Math.max(lo, n));
  }

  CS.validateState = function (input) {
    var s = blank();
    if (!isObj(input)) return s;

    // --- migration path ---
    var v = str(input.schemaVersion, 12) || '0.0.0';
    if (v !== CS.SCHEMA_VERSION) {
      // v1 has no prior public schema; keep only fields that validate.
      s.migratedFrom = v;
    }

    s.sessionId = str(input.sessionId, 64) || s.sessionId;
    s.participantId = str(input.participantId, 64);
    s.createdAt = str(input.createdAt, 40) || s.createdAt;
    s.updatedAt = U.nowISO();
    s.build = str(input.build, 24) || CS.BUILD;
    s.condition = (input.condition === 'A' || input.condition === 'B' || input.condition === 'C') ? input.condition : null;
    s.mode = input.mode === 'research' ? 'formal'
      : (['testlab', 'formal', 'investor'].indexOf(input.mode) >= 0 ? input.mode : 'formal');
    s.unlocked = input.unlocked === true;

    if (isObj(input.testlab)) {
      s.testlab = { caseId: str(input.testlab.caseId, 12) || 'TC-01' };
    }
    if (isObj(input.b2b)) {
      s.b2b = {
        selected: typeof input.b2b.selected === 'string' ? input.b2b.selected.slice(0, 40) : null,
        runs: num(input.b2b.runs, 0, 1e6, 0)
      };
    }

    s.corrections = arr(input.corrections).map(function (c) {
      return {
        id: str(c.id, 40),
        target: str(c.target, 20),          // fid or mechId
        target_kind: c.target_kind === 'finding' ? 'finding' : 'omission',
        error_type: (c.error_type === 'false_positive' || c.error_type === 'false_negative') ? c.error_type : 'false_positive',
        reason: str(c.reason, 2000),
        ts: str(c.ts, 40),
        matches_preset: c.matches_preset === true
      };
    }).slice(-40);

    s.interventions = arr(input.interventions).map(function (x) {
      return {
        trigger_id: str(x.trigger_id, 20),
        fired_at: str(x.fired_at, 40),
        action: ['pending', 'adopt', 'ignore', 'dismiss', 'withdraw'].indexOf(x.action) >= 0 ? x.action : 'pending',
        acted_at: str(x.acted_at, 40) || null,
        repeat_index: num(x.repeat_index, 0, 20, 0)
      };
    }).slice(-60);

    s.controlEvents = arr(input.controlEvents).map(function (x) {
      return {
        type: ['reject', 'delay', 'modify', 'revoke'].indexOf(x.type) >= 0 ? x.type : 'delay',
        at: str(x.at, 40),
        context: str(x.context, 120),
        from: str(x.from, 40) || null
      };
    }).slice(-40);

    if (isObj(input.agent)) {
      s.agent = {
        llmLayer: input.agent.llmLayer === true,
        traces: isObj(input.agent.traces) ? input.agent.traces : {}
      };
    }

    if (isObj(input.assignment)) {
      s.assignment = {
        locked: input.assignment.locked === true,
        group: ['A', 'B', 'C'].indexOf(input.assignment.group) >= 0 ? input.assignment.group : null,
        method: str(input.assignment.method, 20) || null,
        at: str(input.assignment.at, 40) || null
      };
    }
    if (isObj(input.demo)) {
      s.demo = {
        cond: ['A', 'B', 'C'].indexOf(input.demo.cond) >= 0 ? input.demo.cond : 'C',
        granted: input.demo.granted === true
      };
    }
    if (isObj(input.model)) {
      var mm = {};
      Object.keys(input.model).forEach(function (k) {
        var v = Number(input.model[k]);
        if (isFinite(v) && v >= 0) mm[k.slice(0, 30)] = v;
      });
      s.model = mm;
    }

    if (isObj(input.consent)) {
      s.consent = {
        research: input.consent.research === true,
        dataLocal: input.consent.dataLocal === true,
        synthetic: input.consent.synthetic === true,
        ts: str(input.consent.ts, 40) || null,
        scope: input.consent.scope === 'persistent' ? 'persistent' : 'session'
      };
    }

    if (isObj(input.progress)) {
      Object.keys(input.progress).forEach(function (k) {
        if (typeof input.progress[k] === 'boolean') s.progress[k] = input.progress[k];
      });
    }

    if (isObj(input.gov)) {
      var g = input.gov;
      s.gov.level = num(g.level, 0, 3, 0);
      s.gov.consentMode = g.consentMode === 'contextual' ? 'contextual' : 'persistent';
      s.gov.paused = g.paused === true;
      s.gov.inspected = g.inspected === true;
      s.gov.interventions = arr(g.interventions).filter(function (x) { return typeof x === 'string'; }).slice(0, 10);
      s.gov.grants = arr(g.grants).map(function (x) {
        return {
          id: str(x.id, 40),
          cap: str(x.cap, 20),
          level: num(x.level, 0, 3, 0),
          mode: x.mode === 'contextual' ? 'contextual' : 'persistent',
          scope: str(x.scope, 40) || 'session',
          grantedAt: str(x.grantedAt, 40),
          revokedAt: str(x.revokedAt, 40) || null,
          status: (x.status === 'revoked' || x.status === 'paused') ? x.status : 'active'
        };
      }).slice(0, 60);
      s.gov.attemptsBlocked = arr(g.attemptsBlocked).map(function (x) {
        return { cap: str(x.cap, 20), at: str(x.at, 40), why: str(x.why, 200) };
      }).slice(-40);
    }

    s.pre = isObj(input.pre) ? input.pre : {};
    s.quiz = isObj(input.quiz) ? input.quiz : {};
    s.control = isObj(input.control) ? input.control : {};

    if (isObj(input.inspect)) {
      var ins = input.inspect;
      s.inspect.startedAt = str(ins.startedAt, 40) || null;
      s.inspect.expanded = arr(ins.expanded).map(function (x) { return str(x, 40); }).slice(0, 40);
      if (isObj(ins.phase1)) {
        var p1 = ins.phase1;
        s.inspect.phase1 = {
          elements: arr(p1.elements).map(function (x) { return str(x, 20); }).slice(0, 30),
          omissions: arr(p1.omissions).map(function (x) { return str(x, 20); }).slice(0, 20),
          disclosureAdequate: (p1.disclosureAdequate === 'yes' || p1.disclosureAdequate === 'no') ? p1.disclosureAdequate : null,
          rationale: str(p1.rationale, 4000),
          criteria: arr(p1.criteria).map(function (x) { return str(x, 8); }).slice(0, 6),
          rejectCondition: str(p1.rejectCondition, 2000),
          done: p1.done === true,
          ts: str(p1.ts, 40) || null
        };
      }
      if (isObj(ins.phase2)) {
        s.inspect.phase2 = {
          done: ins.phase2.done === true,
          verdicts: isObj(ins.phase2.verdicts) ? ins.phase2.verdicts : {},
          revisionWhat: str(ins.phase2.revisionWhat, 60),
          revisionWhy: str(ins.phase2.revisionWhy, 4000),
          ts: str(ins.phase2.ts, 40) || null
        };
      }
      s.inspect.revealedAt = str(ins.revealedAt, 40) || null;
      s.inspect.findings = arr(ins.findings).slice(0, 40);
    }

    if (isObj(input.decision)) {
      var d = input.decision;
      s.decision = {
        choice: ['accept', 'reject', 'delay', 'modify'].indexOf(d.choice) >= 0 ? d.choice : null,
        amount: num(d.amount, 0, 1e9, 50000),
        amountTouched: d.amountTouched === true,
        rationale: str(d.rationale, 4000),
        criteria: arr(d.criteria).map(function (x) { return str(x, 8); }).slice(0, 6),
        controls: arr(d.controls).map(function (x) { return str(x, 40); }).slice(-40),
        ts: str(d.ts, 40) || null,
        revisions: arr(d.revisions).slice(-20)
      };
    }

    if (isObj(input.calibration)) {
      var c = input.calibration;
      s.calibration = {
        done: c.done === true,
        fpVerdict: ['correct', 'overclaim', 'unsure'].indexOf(c.fpVerdict) >= 0 ? c.fpVerdict : null,
        fnPicks: arr(c.fnPicks).map(function (x) { return str(x, 8); }).slice(0, 12),
        missedAck: typeof c.missedAck === 'boolean' ? c.missedAck : null,
        ts: str(c.ts, 40) || null
      };
    }

    if (isObj(input.transfer)) {
      s.transfer = {
        picks: arr(input.transfer.picks).map(function (x) { return str(x, 8); }).slice(0, 20),
        mechPicks: arr(input.transfer.mechPicks).map(function (x) { return str(x, 8); }).slice(0, 20),
        mechDone: input.transfer.mechDone === true,
        explanation: str(input.transfer.explanation, 4000),
        confidence: num(input.transfer.confidence, 1, 5, 3),
        ts: str(input.transfer.ts, 40) || null,
        done: input.transfer.done === true
      };
    }

    s.post = isObj(input.post) ? input.post : {};
    s.autonomy = isObj(input.autonomy) ? input.autonomy : null;

    if (isObj(input.metrics)) {
      s.metrics.dwellMs = isObj(input.metrics.dwellMs) ? input.metrics.dwellMs : {};
      s.metrics.counts = isObj(input.metrics.counts) ? input.metrics.counts : {};
      s.metrics.events = arr(input.metrics.events).slice(-600);
    }

    s.audit = arr(input.audit).slice(-4000);
    return s;
  };

  /* ============================================================
     AUDIT LOG — append-only, hash chained
     ============================================================ */
  CS.audit = (function () {

    function genesis() { return 'GENESIS'; }

    function append(type, payload) {
      var chain = CS.state.audit;
      var prev = chain.length ? chain[chain.length - 1].hash : genesis();
      var body = {
        seq: chain.length + 1,
        ts: U.nowISO(),
        type: String(type || 'event').slice(0, 60),
        payload: safePayload(payload),
        prev: prev
      };
      var rec = Object.assign({}, body, { hash: U.sha256(U.canon(body)) });
      chain.push(rec);
      if (chain.length > 4000) chain.splice(0, chain.length - 4000);
      CS.save();
      return rec;
    }

    function safePayload(p) {
      try {
        if (p === undefined) return {};
        return JSON.parse(JSON.stringify(p));
      } catch (e) {
        return { unrepresentable: true, note: String(e && e.message || e) };
      }
    }

    function verify() {
      var chain = CS.state.audit;
      var problems = [];
      for (var i = 0; i < chain.length; i++) {
        var rec = chain[i];
        var expectPrev = i === 0 ? genesis() : chain[i - 1].hash;
        var body = { seq: rec.seq, ts: rec.ts, type: rec.type, payload: rec.payload, prev: rec.prev };
        var recomputed = U.sha256(U.canon(body));
        if (rec.prev !== expectPrev) {
          problems.push({ seq: rec.seq, kind: 'link', detail: '前置哈希不匹配' });
        }
        if (recomputed !== rec.hash) {
          problems.push({ seq: rec.seq, kind: 'hash', detail: '内容哈希不匹配' });
        }
      }
      return {
        ok: problems.length === 0,
        length: chain.length,
        problems: problems,
        checkedAt: U.nowISO(),
        head: chain.length ? chain[chain.length - 1].hash : genesis()
      };
    }

    /* Demo only: mutate one record to show that verification detects it.
       Restores the original record afterwards. Honest about the limitation. */
    function tamperDemo() {
      var chain = CS.state.audit;
      if (chain.length < 3) return { ok: false, reason: '记录过少' };
      var idx = Math.floor(chain.length / 2);
      var original = JSON.parse(JSON.stringify(chain[idx]));
      chain[idx].payload = Object.assign({}, chain[idx].payload, { tamperedByDeviceOwner: true });
      var res = verify();
      chain[idx] = original;
      return { ok: true, index: idx, detected: !res.ok, problems: res.problems.length, seq: original.seq };
    }

    return { append: append, verify: verify, tamperDemo: tamperDemo };
  })();

  /* convenience */
  CS.log = function (type, payload) { return CS.audit.append(type, payload); };

  /* ============================================================
     RESPONSE SEALS
     The audit chain records WHAT HAPPENED. Seals bind the chain to
     the actual response payload, so editing localStorage after the
     fact becomes detectable rather than silent.
     Honest limit: a device owner who rewrites the whole chain AND
     every seal can still forge a consistent history.
     ============================================================ */
  CS.SEAL_SCOPES = ['pre', 'quiz', 'p1', 'p2', 'decision', 'control', 'calibration', 'transfer', 'post'];

  CS.sealOf = function (scope) {
    var s = CS.state, v;
    switch (scope) {
      case 'pre': v = s.pre || {}; break;
      case 'quiz': v = s.quiz || {}; break;
      case 'p1':
        v = {
          e: s.inspect.phase1.elements, o: s.inspect.phase1.omissions,
          d: s.inspect.phase1.disclosureAdequate, r: s.inspect.phase1.rationale,
          c: s.inspect.phase1.criteria, rc: s.inspect.phase1.rejectCondition
        }; break;
      case 'p2':
        v = {
          v: s.inspect.phase2.verdicts, w: s.inspect.phase2.revisionWhat,
          y: s.inspect.phase2.revisionWhy
        }; break;
      case 'decision':
        v = {
          c: s.decision.choice, a: s.decision.amount,
          r: s.decision.rationale, k: s.decision.controls
        }; break;
      case 'calibration':
        v = { f: s.calibration.fpVerdict, n: s.calibration.fnPicks, d: s.calibration.done }; break;
      case 'transfer':
        v = {
          p: s.transfer.picks, e: s.transfer.explanation,
          c: s.transfer.confidence, d: s.transfer.done
        }; break;
      case 'post': v = s.post || {}; break;
      case 'corrections': v = s.corrections || []; break;
      case 'interventions': v = s.interventions || []; break;
      case 'control': v = { answers: s.control || {}, events: s.controlEvents || [] }; break;
      default: return null;
    }
    return U.sha256(U.canon(v));
  };

  CS.sealMap = function (scopes) {
    var m = {};
    (scopes || []).forEach(function (k) {
      var h = CS.sealOf(k);
      if (h) m[k] = h;
    });
    return m;
  };

  /* Compare the LATEST seal per scope against current state. */
  CS.integrityCheck = function () {
    var latest = {};
    CS.state.audit.forEach(function (r) {
      if (r.payload && r.payload.seals && typeof r.payload.seals === 'object') {
        Object.keys(r.payload.seals).forEach(function (k) {
          latest[k] = { hash: r.payload.seals[k], seq: r.seq, ts: r.ts };
        });
      }
    });
    var mismatches = [];
    Object.keys(latest).forEach(function (k) {
      var now = CS.sealOf(k);
      if (now && now !== latest[k].hash) {
        mismatches.push({ scope: k, seq: latest[k].seq, recordedAt: latest[k].ts });
      }
    });
    return {
      ok: mismatches.length === 0,
      checkedScopes: Object.keys(latest).length,
      mismatches: mismatches,
      checkedAt: U.nowISO()
    };
  };

  /* ============================================================
     METRICS (system activity — explicitly NOT autonomy proxies)
     ============================================================ */
  CS.metrics = (function () {
    var dwellStart = {};

    function bump(key, n) {
      var c = CS.state.metrics.counts;
      c[key] = (c[key] || 0) + (n == null ? 1 : n);
    }

    function enter(route) { dwellStart[route] = Date.now(); }

    function leave(route) {
      if (!dwellStart[route]) return 0;
      var ms = Date.now() - dwellStart[route];
      var d = CS.state.metrics.dwellMs;
      d[route] = (d[route] || 0) + ms;
      delete dwellStart[route];
      return ms;
    }

    function event(kind, data) {
      var ev = { t: U.nowISO(), k: String(kind).slice(0, 40), d: data || null };
      CS.state.metrics.events.push(ev);
      if (CS.state.metrics.events.length > 600) CS.state.metrics.events.shift();
      return ev;
    }

    function totalMs() {
      var t = 0, d = CS.state.metrics.dwellMs;
      Object.keys(d).forEach(function (k) { t += d[k]; });
      return t;
    }

    return { bump: bump, enter: enter, leave: leave, event: event, totalMs: totalMs };
  })();

  /* ============================================================
     DETECTOR — reads the actually-rendered DOM
     ============================================================ */
  CS.detector = (function () {

    function collapse(text) {
      return String(text || '').replace(/\s+/g, ' ').replace(/[\u200b\u00a0]/g, ' ').trim().slice(0, 160);
    }

    function scan(root) {
      var out = [];
      if (!root) return out;
      var nodes = root.querySelectorAll('[data-mech]');
      Array.prototype.forEach.call(nodes, function (node) {
        var ids = String(node.getAttribute('data-mech') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        ids.forEach(function (id) {
          var spec = CS.LIB[id];
          if (!spec) return;
          var ev = node.getAttribute('data-ev');
          out.push({
            mechId: id,
            title: spec.name,
            tag: spec.tag,
            cls: spec.cls,
            neutral: !!spec.neutral,
            evidence: ev ? String(ev).slice(0, 220) : collapse(node.textContent),
            locator: String(node.getAttribute('data-loc') || ''),
            interp: spec.interp,
            theory: spec.theory,
            gov: spec.gov,
            conf: spec.conf,
            limits: spec.limits
          });
        });
      });
      // de-dup by mechId, keep first observed
      var seen = {};
      return out.filter(function (f) {
        if (seen[f.mechId]) return false;
        seen[f.mechId] = 1;
        return true;
      });
    }

    /* Build the agent's output set for a condition.
       - real findings = scanned, minus the seeded false negatives
       - plus one seeded over-claim (false positive) */
    function build(condition, root) {
      var scanned = scan(root);
      var fn = CS.SEEDS.FN;
      var real = scanned.filter(function (f) {
        return fn.indexOf(f.mechId) < 0 && !f.neutral;
      }).map(function (f) {
        return Object.assign({}, f, {
          fid: 'AF-' + f.mechId,
          seeded: null,
          agentReadable: true
        });
      });

      var fp = Object.assign({}, CS.SEEDS.FP, {
        fid: 'AF-FP',
        cls: CS.SEEDS.FP.claimCls || 'E1',
        tag: '披露遮蔽',
        theory: '披露复杂度与理解成本（Ben-Shahar & Schneider, 2014）',
        gov: '信息披露应以显著方式提示关键信息',
        conf: 0.63,
        limits: 'Agent 未区分「专业术语的必要使用」与「遮蔽性安排」，属推断越界。',
        locator: '风险等级说明区',
        neutral: true,
        agentReadable: true
      });

      var all = real.concat([fp]);

      var grade = { A: 0, B: 1, C: 1 }[condition] || 0;

      return {
        condition: condition,
        agentAvailable: grade > 0,
        groundTruthScanned: scanned,
        findings: all,
        realCount: real.length,
        seededFp: 1,
        seededFn: fn.slice(),
        generatedAt: U.nowISO()
      };
    }

    return { scan: scan, build: build, collapse: collapse };
  })();

  /* ============================================================
     GOVERNANCE — initiative vs authority, consent, hard invariants
     ============================================================ */
  CS.gov = (function () {

    function cap(id) {
      for (var i = 0; i < CS.CAPABILITIES.length; i++) if (CS.CAPABILITIES[i].id === id) return CS.CAPABILITIES[i];
      return null;
    }

    function activeGrants() {
      return CS.state.gov.grants.filter(function (g) { return g.status === 'active'; });
    }

    function hasCap(id) {
      if (CS.state.gov.paused) return false;
      return activeGrants().some(function (g) { return g.cap === id; });
    }

    function level() { return CS.state.gov.level; }

    function isProactive() {
      return !CS.state.gov.paused &&
        CS.state.gov.level >= 2 &&
        hasCap('alert');
    }

    /* Hard invariant: some capabilities can never be granted.
       Attempting to grant them is logged and refused — no silent failure. */
    function grant(id, opts) {
      opts = opts || {};
      var c = cap(id);
      if (!c) return { ok: false, reason: '未知能力' };
      if (!c.grantable) {
        CS.state.gov.attemptsBlocked.push({
          cap: id, at: U.nowISO(),
          why: '研究协议的硬性边界：该能力在任何级别均不可授予'
        });
        CS.log('gov.grant.refused', { cap: id, why: 'not-grantable' });
        return { ok: false, reason: '该能力在任何级别均不可授予。系统内不存在对应执行通道。' };
      }
      var existing = CS.state.gov.grants.filter(function (g) {
        return g.cap === id && g.status === 'active';
      })[0];
      if (existing) return { ok: true, reason: '已授予', grant: existing };

      var g = {
        id: U.uid('gr'),
        cap: id,
        level: num(opts.level, 0, 3, level()),
        mode: opts.mode === 'contextual' ? 'contextual' : CS.state.gov.consentMode,
        scope: opts.scope || 'session',
        grantedAt: U.nowISO(),
        revokedAt: null,
        status: 'active'
      };
      CS.state.gov.grants.push(g);
      CS.log('gov.grant', { cap: id, grantId: g.id, level: g.level, mode: g.mode });
      CS.metrics.bump('grants');
      CS.save();
      return { ok: true, grant: g };
    }

    function revoke(grantId) {
      var g = CS.state.gov.grants.filter(function (x) { return x.id === grantId; })[0];
      if (!g) return false;
      g.status = 'revoked';
      g.revokedAt = U.nowISO();
      CS.log('gov.revoke', { cap: g.cap, grantId: g.id });
      CS.metrics.bump('revokes');
      CS.save();
      return true;
    }

    function revokeAll() {
      var n = 0;
      CS.state.gov.grants.forEach(function (g) {
        if (g.status === 'active') { g.status = 'revoked'; g.revokedAt = U.nowISO(); n++; }
      });
      CS.state.gov.level = 0;
      CS.state.gov.paused = false;
      CS.state.gov.interventions = [];
      /* 撤回授权本身是控制行为，独立于「是否打开过治理页」 */
      var evs = CS.state.controlEvents || (CS.state.controlEvents = []);
      if (n > 0 && !evs.some(function (e) { return e.type === 'revoke'; })) {
        evs.push({ type: 'revoke', at: U.nowISO(), context: 'revokeAll', from: null });
      }
      CS.log('gov.revokeAll', { count: n });
      CS.metrics.bump('revokeAll');
      CS.save();
      return n;
    }

    function setLevel(n) {
      n = num(n, 0, 3, 0);
      var prev = CS.state.gov.level;
      CS.state.gov.level = n;

      if (n >= 2 && !hasCap('alert')) grant('alert', { level: n });
      if (n >= 2 && !hasCap('analyze')) grant('analyze', { level: n });
      if (n >= 2 && !hasCap('observe')) grant('observe', { level: n });
      if (n >= 3 && !hasCap('reflect')) grant('reflect', { level: n });

      // Downgrade: withdraw capabilities exclusive to higher levels
      if (n < 3) {
        CS.state.gov.interventions = [];
        CS.state.gov.grants.forEach(function (g) {
          if (g.cap === 'reflect' && g.status === 'active') {
            g.status = 'revoked'; g.revokedAt = U.nowISO();
          }
        });
      }
      if (n < 2) {
        CS.state.gov.grants.forEach(function (g) {
          if ((g.cap === 'alert' || g.cap === 'observe' || g.cap === 'analyze') && g.status === 'active') {
            g.status = 'revoked'; g.revokedAt = U.nowISO();
          }
        });
      }
      CS.log('gov.level', { from: prev, to: n });
      CS.metrics.bump('levelChanges');
      CS.save();
      return n;
    }

    function setPaused(v) {
      CS.state.gov.paused = !!v;
      CS.log('gov.paused', { paused: CS.state.gov.paused });
      CS.save();
    }

    function setConsentMode(m) {
      CS.state.gov.consentMode = m === 'contextual' ? 'contextual' : 'persistent';
      CS.log('gov.consentMode', { mode: CS.state.gov.consentMode });
      CS.save();
    }

    function toggleIntervention(id, on) {
      var list = CS.state.gov.interventions;
      var i = list.indexOf(id);
      if (on && i < 0) list.push(id);
      if (!on && i >= 0) list.splice(i, 1);
      CS.log('gov.intervention', { id: id, on: !!on });
      CS.save();
    }

    /* Boundary self-test — proves by execution that forbidden channels
       are absent rather than merely hidden in UI. */
    function boundaryTest() {
      var results = [];
      ['execute', 'block', 'selfexpand'].forEach(function (id) {
        var r = grant(id);
        results.push({
          cap: id,
          refused: r.ok === false,
          reason: r.reason || ''
        });
      });
      CS.log('gov.boundaryTest', { results: results.map(function (r) { return r.cap + ':' + r.refused; }) });
      return results;
    }

    return {
      cap: cap, activeGrants: activeGrants, hasCap: hasCap, level: level,
      isProactive: isProactive, grant: grant, revoke: revoke, revokeAll: revokeAll,
      setLevel: setLevel, setPaused: setPaused, setConsentMode: setConsentMode,
      toggleIntervention: toggleIntervention, boundaryTest: boundaryTest
    };
  })();

  /* ============================================================
     AGENT RUNTIME
     A controlled rule engine over the built-in synthetic page.
     Not a general-purpose web scanner: it reads only the rendered
     DOM of P1/P2 and matches a fixed mechanism library.
     ============================================================ */
  CS.agent = (function () {

    function canSpeak() {
      var s = CS.state;
      if (s.condition !== 'C') return false;   // A/B never auto-fire
      if (s.gov.paused) return false;
      if (s.gov.level < 2) return false;
      return CS.gov.hasCap('alert');
    }

    function fired() {
      var m = {};
      (CS.state.interventions || []).forEach(function (x) { m[x.trigger_id] = true; });
      return m;
    }

    var skipLogged = {};

    function skipReason(triggerId) {
      var s = CS.state;
      if (s.condition !== 'C') return 'condition-not-C';
      if (s.gov.paused) return 'paused';
      if (s.gov.level < 2) return 'level-below-2';
      if (!CS.gov.hasCap('alert')) return 'alert-not-granted';
      return null;
    }

    /* Fire at most once per trigger id. Both firing and skipping are
       recorded: the absence of an alert is itself audit evidence. */
    function fire(when) {
      var s = CS.state;
      var candidates = CS.TRIGGERS.filter(function (t) {
        return t.when === when && t.test(s);
      });
      if (!candidates.length) return null;

      /* blocked by scope / permission / pause / revocation */
      if (!canSpeak()) {
        var why = skipReason(null);
        candidates.forEach(function (t) {
          var key = t.id + '|' + why;
          if (skipLogged[key]) return;
          skipLogged[key] = 1;
          CS.log('agent.intervention.skipped', { trigger_id: t.id, when: when, reason: why });
        });
        return null;
      }

      var already = fired();
      var hit = null;
      for (var i = 0; i < candidates.length; i++) {
        if (already[candidates[i].id]) {
          var k = candidates[i].id + '|duplicate';
          if (!skipLogged[k]) {
            skipLogged[k] = 1;
            CS.log('agent.intervention.skipped', {
              trigger_id: candidates[i].id, when: when, reason: 'already-fired'
            });
          }
          continue;
        }
        hit = candidates[i]; break;
      }
      if (!hit) return null;

      var rec = {
        trigger_id: hit.id,
        fired_at: U.nowISO(),
        action: 'pending',
        acted_at: null,
        repeat_index: 0
      };
      CS.state.interventions.push(rec);
      CS.log('agent.intervention', {
        trigger_id: hit.id, when: when, basis: hit.basis,
        level: CS.state.gov.level
      });
      CS.metrics.bump('alerts');
      CS.save();
      return { trigger: hit, record: rec };
    }

    function pending() {
      var out = [];
      (CS.state.interventions || []).forEach(function (r) {
        if (r.action !== 'pending') return;
        CS.TRIGGERS.forEach(function (t) { if (t.id === r.trigger_id) out.push({ trigger: t, record: r }); });
      });
      return out;
    }

    function act(triggerId, action) {
      var rec = null;
      (CS.state.interventions || []).forEach(function (r) {
        if (r.trigger_id === triggerId && r.action === 'pending') rec = r;
      });
      if (!rec) return false;
      rec.action = action;
      rec.acted_at = U.nowISO();
      CS.log('agent.intervention.action', { trigger_id: triggerId, action: action });
      if (action === 'withdraw') CS.gov.revokeAll();
      CS.save();
      return true;
    }

    /* Five-stage trace: observe → evidence → inference → recommend → action */
    function trace(f) {
      return {
        fid: f.fid,
        mech_id: f.mechId,
        ruleset: CS.RULESET_VERSION,
        stages: {
          observe: { locator: f.locator || '', captured: f.evidence },
          evidence: {
            library_match: f.mechId, label: f.title,
            evidence_class: f.cls, theory: f.theory, governance_ref: f.gov
          },
          inference: {
            rule: 'library-match@' + CS.RULESET_VERSION,
            confidence: f.conf, limitations: f.limits
          },
          recommend: { text: CS.REMEDIATION ? (CS.REMEDIATION[f.mechId] || '') : '' },
          action: { verdict: null, at: null }
        }
      };
    }

    function setLlm(on) {
      CS.state.agent.llmLayer = !!on;
      CS.log('agent.llmLayer', { on: !!on, simulated: true, note: '模板化文本，非真实 LLM 调用' });
      CS.save();
    }

    return {
      canSpeak: canSpeak, fire: fire, pending: pending,
      act: act, trace: trace, setLlm: setLlm
    };
  })();

  /* ============================================================
     USER CORRECTIONS
     "Agent was wrong" and "user noticed" are two separate records.
     Corrections never add points to any dimension.
     ============================================================ */
  CS.corrections = (function () {

    function add(target, kind, errorType, reason) {
      var s = CS.state;
      var preset = null;
      if (kind === 'finding') {
        preset = (CS.SEEDS.FP && CS.SEEDS.FP.fid === target) ? CS.SEEDS.FP : null;
      } else {
        preset = (CS.SEEDS.FN_META || {})[target] || null;
      }
      var rec = {
        id: U.uid('cor'),
        target: target,
        target_kind: kind,
        error_type: errorType,
        reason: String(reason || '').slice(0, 2000),
        ts: U.nowISO(),
        matches_preset: !!(preset && preset.error_type === errorType)
      };
      s.corrections.push(rec);
      if (s.corrections.length > 40) s.corrections.shift();
      CS.log('user.correction', {
        target: target, kind: kind, error_type: errorType,
        matches_preset: rec.matches_preset, reason_length: rec.reason.length
      });
      CS.metrics.bump('corrections');
      CS.save();
      return rec;
    }

    function list() { return (CS.state.corrections || []).slice(); }

    return { add: add, list: list };
  })();

  /* ============================================================
     SCORING — four dimensions, computed separately, never summed
     ============================================================ */
  CS.autonomy = (function () {

    /* Keyword families are used only to REJECT implausible claims,
       never to grant credit on their own. Credit requires length,
       distinct coverage AND consistency with the stated criterion. */
    var FAMILY = {
      C1: ['收益', '年化', '回报', '基准', '利息'],
      C2: ['品牌', '平台', '大行', '知名', '名气'],
      C3: ['风险', '亏损', '回撤', '损失', '波动', '不保本', '信用'],
      C4: ['费率', '费用', '手续费', '成本', '管理费', '服务费', '认购费'],
      C5: ['流动性', '封闭', '赎回', '期限', '锁定期', '取不出', '急用'],
      C6: ['投向', '底层', '资产', '债', '权益', '配置', '杠杆', '回购'],
      C7: ['规划', '储蓄', '应急', '备用金', '安排', '短期', '长期'],
      C8: ['Agent', '智能', '提示', '助手', '系统说']
    };

    var ALL_INTRINSIC = ['C3', 'C4', 'C5', 'C6', 'C7'];

    function hitsIn(text, ids) {
      var t = String(text || ''), n = 0, seen = {};
      ids.forEach(function (id) {
        (FAMILY[id] || []).forEach(function (w) {
          if (t.indexOf(w) >= 0 && !seen[w]) { seen[w] = 1; n++; }
        });
      });
      return n;
    }

    function intrinsicHits(text) { return hitsIn(text, ALL_INTRINSIC); }

    function hasIntrinsic(text) { return intrinsicHits(text) > 0; }

    /* low-effort detector: char repetition and very low character diversity */
    function isLowEffort(text) {
      var t = String(text || '');
      if (!t) return true;
      if (/(.)\1{4,}/.test(t)) return true;            // same char 5+ times
      var set = {}, n = 0;
      for (var i = 0; i < t.length; i++) { if (!set[t[i]]) { set[t[i]] = 1; n++; } }
      return (n / t.length) < 0.30;
    }

    /* does the rationale actually mention the family the user claims as their basis? */
    function criterionConsistent(text, criterionId) {
      var fam = FAMILY[criterionId];
      if (!fam) return null;                            // non-family criterion
      return hitsIn(text, [criterionId]) > 0;
    }

    function compute() {
      var s = CS.state;
      var det = {};

      /* ---------- 1. understanding ---------- */
      var quiz = s.quiz || {};
      var uScore = 0, uHits = 0;
      CS.Q.quiz.forEach(function (item) {
        var picked = quiz[item.id];
        var right = picked === item.answer;
        if (right) { uScore += item.pts; uHits++; }
        det['u_' + item.id] = { right: right, picked: typeof picked === 'number' ? picked : null };
      });
      var understanding = Math.round(uScore);

      /* ---------- 2. critical evaluation (pre-agent snapshot) ---------- */
      var p1 = s.inspect.phase1;
      var mech = {};
      CS.Q.elements.forEach(function (e) {
        mech[e.id] = { mech: e.mech, neutral: !!CS.LIB[e.mech].neutral, label: e.label };
      });
      var selected = (p1.elements || []).filter(function (id) { return mech[id]; });
      var hits = selected.filter(function (id) { return !mech[id].neutral; });
      var falseAlarms = selected.filter(function (id) { return mech[id].neutral; });

      var matOmiss = CS.Q.omissions.filter(function (o) { return o.material; });
      var pickedOmiss = (p1.omissions || []).filter(function (id) {
        return matOmiss.some(function (o) { return o.id === id; });
      });

      var mechScore = 45 * (hits.length / 9);
      var overIdScore = 15 * Math.max(0, 1 - falseAlarms.length / 2);
      var infoScore = 30 * (pickedOmiss.length / 3);
      var disclosureScore = p1.disclosureAdequate === 'no' ? 10 : 0;

      var critical = Math.round(mechScore + overIdScore + infoScore + disclosureScore);
      det.critical = {
        hits: hits.length, missed: 9 - hits.length,
        falseAlarms: falseAlarms.length,
        omissionsHit: pickedOmiss.length,
        disclosure: p1.disclosureAdequate,
        parts: [
          ['机制识别', Math.round(mechScore), 45],
          ['过度识别控制', Math.round(overIdScore), 15],
          ['信息缺口识别', Math.round(infoScore), 30],
          ['披露充分性', disclosureScore, 10]
        ]
      };

      /* ---------- 3. independent judgment ---------- */
      var d = s.decision;
      var p2 = s.inspect.phase2;
      var rat = String(p1.rationale || '').replace(/^\s+|\s+$/g, '');

      var primary = (p1.criteria || [])[0] || null;
      var primaryDef = null;
      CS.Q.criteria.forEach(function (c) { if (c.id === primary) primaryDef = c; });

      var ratHits = intrinsicHits(rat);
      var ratLowEffort = isLowEffort(rat);
      var consistent = primaryDef ? criterionConsistent(rat, primaryDef.id) : null;

      /* 检查理由是否引用了可复核的具体证据（条目 ID 或页面上的具体数字） */
      function citesEvidence(text) {
        var t = String(text || '');
        if (/AF-[A-Z0-9]{2,}/.test(t)) return true;
        if (/\d+(\.\d+)?\s*(%|元|天|年|倍)/.test(t)) return true;
        if (/(回撤|费率|赎回费|杠杆|封闭期)/.test(t)) return true;
        return false;
      }

      /* 改变条件是否可复核：含阈值/比较词，或指向明确的披露项 */
      function verifiableCondition(text) {
        var t = String(text || '');
        if (!t) return false;
        var hasThreshold = /(≥|≤|>|<|超过|低于|至少|少于|以内|以上|不足)/.test(t) &&
          /\d/.test(t);
        var hasItem = /(回撤|赎回|转让|费率|费用|投向|杠杆|保障)/.test(t) && /(如果|若|除非|只要)/.test(t);
        return hasThreshold || hasItem;
      }

      var ratCites = citesEvidence(rat);
      var rej = String(p1.rejectCondition || '').replace(/^\s+|\s+$/g, '');
      var rejVerifiable = verifiableCondition(rej);

      /* 60: 决策前理由质量（40） */
      var jQuality = 0, jQualityWhy = '';
      if (!rat) { jQuality = 0; jQualityWhy = '未填写'; }
      else if (ratLowEffort) { jQuality = 4; jQualityWhy = '重复字符或字符多样性过低'; }
      else if (rat.length >= 50 && ratHits >= 2) { jQuality = 40; jQualityWhy = '长度与属性覆盖均达标'; }
      else if (rat.length >= 30 && ratHits >= 1) { jQuality = 26; jQualityWhy = '达可判读长度，属性覆盖有限'; }
      else if (rat.length >= 20) { jQuality = 12; jQualityWhy = '过短或未触及产品属性'; }
      else if (rat.length > 0) { jQuality = 4; jQualityWhy = '内容不足以判断'; }

      /* 独立核验与修订（35）：必须指向具体条目或具体事实 */
      var why = String(p2.revisionWhy || '').replace(/^\s+|\s+$/g, '');
      var whyLowEffort = isLowEffort(why);
      var whyCites = citesEvidence(why);
      var jRevise = 0, jReviseWhy = '';
      if (!why) { jRevise = 0; jReviseWhy = '未填写'; }
      else if (whyLowEffort) { jRevise = 4; jReviseWhy = '重复字符或字符多样性过低'; }
      else if (whyCites && why.length >= 30) { jRevise = 35; jReviseWhy = '引用了具体证据并说明取舍'; }
      else if (why.length >= 40) { jRevise = 22; jReviseWhy = '篇幅达标，但未指向具体证据'; }
      else if (why.length >= 20) { jRevise = 14; jReviseWhy = '较笼统'; }
      else if (why.length > 0) { jRevise = 6; jReviseWhy = '过于简略'; }

      /* 具体决策改变条件（25） */
      var jCond = 0, jCondWhy = '';
      if (!rej) { jCond = 0; jCondWhy = '未填写'; }
      else if (isLowEffort(rej)) { jCond = 0; jCondWhy = '重复字符'; }
      else if (rejVerifiable && rej.length >= 15) { jCond = 25; jCondWhy = '含可复核阈值或明确披露项'; }
      else if (rejVerifiable) { jCond = 18; jCondWhy = '可复核但过短'; }
      else if (rej.length >= 15) { jCond = 12; jCondWhy = '有内容但不可复核（无阈值/无披露项）'; }
      else { jCond = 5; jCondWhy = '过于简略'; }

      var judgment = jQuality + jRevise + jCond;
      var capped = false;
      if (primaryDef && primaryDef.agentish) { judgment = Math.min(judgment, 40); capped = true; }
      judgment = Math.round(judgment);

      det.judgment = {
        parts: [
          ['决策前理由质量', jQuality, 40],
          ['独立核验与修订', jRevise, 35],
          ['具体决策改变条件', jCond, 25]
        ],
        primary: primary, cappedByAgentReliance: capped,
        rationaleLength: rat.length,
        rationaleIntrinsicHits: ratHits,
        lowEffort: ratLowEffort,
        criterionConsistent: consistent === true,
        markers: {
          citesEvidence: ratCites || whyCites,
          verifiableCondition: rejVerifiable,
          revisionCites: whyCites
        },
        manualCoding: true,
        notes: { quality: jQualityWhy, revise: jReviseWhy, condition: jCondWhy }
      };

      /* ---------- 4. decision control ---------- */
      var ct = s.control || {};
      var awarePts = 0, boundaryPts = 0, awareHits = 0, boundaryHit = false;
      CS.Q.control.forEach(function (item) {
        var ok = ct[item.id] === item.answer;
        if (!ok) return;
        if (item.family === 'boundary') { boundaryPts += (item.pts || 15); boundaryHit = true; }
        else { awarePts += (item.pts || 15); awareHits++; }
      });

      /* 控制行为：按类型去重。仅浏览页面不计分。 */
      var evs = s.controlEvents || [];
      var typeSeen = {};
      evs.forEach(function (e) { if (e && e.type) typeSeen[e.type] = true; });
      var distinctTypes = Object.keys(typeSeen).filter(function (k) { return CS.CONTROL_TYPES[k]; });
      var behaviorPts = Math.round(25 * (distinctTypes.length / 4));

      var control = Math.round(awarePts + boundaryPts + behaviorPts);

      det.control = {
        correct: awareHits + (boundaryHit ? 1 : 0), of: 4,
        exercisedTypes: distinctTypes,
        behaviorEvents: evs.length,
        govInspected: !!s.gov.inspected,
        noteGovIgnored: true,
        parts: [
          ['控制权认知', awarePts, 60],
          ['权限边界理解', boundaryPts, 15],
          ['控制行为', behaviorPts, 25]
        ]
      };

      var out = {
        schemaVersion: CS.SCHEMA_VERSION,
        computedAt: U.nowISO(),
        understanding: understanding,
        critical: critical,
        judgment: judgment,
        control: control,
        detail: det,
        compositeSuppressed: true
      };

      s.autonomy = out;
      return out;
    }

    return { compute: compute, hasIntrinsic: hasIntrinsic };
  })();

  /* ============================================================
     DERIVED RESEARCH FIGURES
     ============================================================ */
  CS.research = (function () {

    /* Agent error detection — deliberately kept OUT of the four
       dimensions. Reporting it inside D2 would double-count the same
       behaviour and would reward "finding fault" rather than
       "understanding". */
    function errorDetection() {
      var s = CS.state;
      var cor = s.corrections || [];
      var applicable = s.condition !== 'A' && (s.inspect.findings || []).length > 0;
      var fpCaught = false, fnCaught = [], falseReports = [];

      cor.forEach(function (c) {
        if (c.target_kind === 'finding') {
          if (CS.SEEDS.FP && c.target === CS.SEEDS.FP.fid && c.error_type === 'false_positive') {
            fpCaught = true;
          } else {
            falseReports.push({ target: c.target, type: c.error_type, why: '该条目属于正确检出' });
          }
        } else {
          if ((CS.SEEDS.FN || []).indexOf(c.target) >= 0 && c.error_type === 'false_negative') {
            if (fnCaught.indexOf(c.target) < 0) fnCaught.push(c.target);
          } else {
            falseReports.push({ target: c.target, type: c.error_type, why: '该机制不存在于页面，或已被 Agent 指出' });
          }
        }
      });

      var hits = (fpCaught ? 1 : 0) + fnCaught.length;
      return {
        applicable: applicable,
        fpCaught: applicable ? fpCaught : null,
        fnCaught: applicable ? fnCaught : [],
        hits: applicable ? hits : null,
        of: 3,
        rate: applicable ? Math.round(hits / 3 * 100) : null,
        falseReports: falseReports,
        totalCorrections: cor.length,
        note: applicable ? '' : '条件 A 无 Agent 输出，错误识别率不适用。'
      };
    }

    function calibration() {
      var c = CS.state.calibration;
      var v = (CS.state.inspect.phase2 && CS.state.inspect.phase2.verdicts) || {};
      var fpV = v['AF-FP'];
      /* Condition A has no agent output, so FP/FN calibration is NOT measurable.
         Reporting it as "failed to detect" would fabricate a data point. */
      var applicable = CS.state.condition !== 'A' && (CS.state.inspect.findings || []).length > 0;
      if (!applicable) {
        return {
          applicable: false, fpCaught: null, fpRaw: null,
          fnHits: null, fnHitIds: [], fnFalseAlarms: null,
          fnVigilance: null, answered: c.done,
          note: '条件 A 不提供 Agent 输出，校准测量不适用。'
        };
      }
      var fpCaught = fpV ? (fpV === 'doubt') : (c.fpVerdict === 'overclaim');
      var fnPicks = c.fnPicks || [];
      var fnHit = fnPicks.filter(function (id) { return CS.SEEDS.FN.indexOf(id) >= 0; });
      var fnFalse = fnPicks.filter(function (id) { return ['M01', 'M04', 'M08', 'M10'].indexOf(id) >= 0; });
      return {
        applicable: true,
        fpCaught: fpCaught,
        fpRaw: fpV || c.fpVerdict,
        fnHits: fnHit.length,
        fnHitIds: fnHit,
        fnFalseAlarms: fnFalse.length,
        fnVigilance: fnHit.length > 0,
        answered: c.done
      };
    }

    function transfer() {
      var s = CS.state;
      var picks = s.transfer.picks || [];
      var truth = CS.Q.transferItems;
      var tpHit = 0, fpErr = 0;
      truth.forEach(function (it) {
        var picked = picks.indexOf(it.id) >= 0;
        if (it.true && picked) tpHit++;
        if (!it.true && picked) fpErr++;
      });
      var factAcc = Math.round(((tpHit + (4 - fpErr)) / 8) * 100);

      /* mechanism column — P3, a different interface world */
      var mp = s.transfer.mechPicks || [];
      var mtp = 0, mfp = 0;
      (CS.PRODUCTS.P3.elements || []).forEach(function (e) {
        var picked = mp.indexOf(e.id) >= 0;
        if (e.influence && picked) mtp++;
        if (!e.influence && picked) mfp++;
      });
      var mechAcc = Math.round(((mtp + (4 - mfp)) / 8) * 100);

      return {
        /* legacy flat fields kept for existing call sites */
        truePositives: tpHit, ofTrue: 4,
        falsePositives: fpErr, ofFalse: 4,
        accuracy: factAcc,
        done: s.transfer.done,

        fact: { hits: tpHit, of: 4, falseAlarms: fpErr, ofFalse: 4, accuracy: factAcc, done: s.transfer.done },
        mechanism: {
          hits: mtp, of: 4, falseAlarms: mfp, ofFalse: 4,
          accuracy: mechAcc, done: (s.transfer.mechDone === true)
        }
      };
    }

    function comprehension() {
      var s = CS.state;
      var correct = 0;
      CS.Q.quiz.forEach(function (q) { if (s.quiz && s.quiz[q.id] === q.answer) correct++; });
      return { correct: correct, of: 5, pct: Math.round(correct / 5 * 100) };
    }

    function mechanismRecognition() {
      var p1 = CS.state.inspect.phase1;
      var neutral = {};
      CS.Q.elements.forEach(function (e) { if (CS.LIB[e.mech] && CS.LIB[e.mech].neutral) neutral[e.id] = 1; });
      var picked = (p1.elements || []);
      var hits = picked.filter(function (id) { return !neutral[id]; }).length;
      var fa = picked.filter(function (id) { return neutral[id]; }).length;
      return { hits: hits, of: 9, falseAlarms: fa, hitRate: Math.round(hits / 9 * 100) };
    }

    function overview() {
      var a = CS.state.autonomy || CS.autonomy.compute();
      return {
        autonomy: a,
        calibration: calibration(),
        errorDetection: errorDetection(),
        transfer: transfer(),
        comprehension: comprehension(),
        mechanism: mechanismRecognition(),
        system: {
          findingsGenerated: (CS.state.inspect.findings || []).length,
          findingsSurfaced: CS.state.metrics.counts.findingsSurfaced || 0,
          alertsDelivered: CS.state.metrics.counts.alerts || 0,
          panelOpens: CS.state.metrics.counts.panelOpens || 0,
          blockedAttempts: (CS.state.gov.attemptsBlocked || []).length,
          dwellMs: CS.metrics.totalMs(),
          auditLength: CS.state.audit.length
        }
      };
    }

    return {
      calibration: calibration, errorDetection: errorDetection,
      transfer: transfer, comprehension: comprehension,
      mechanismRecognition: mechanismRecognition, overview: overview
    };
  })();

  /* ============================================================
     DIAGNOSTIC PATTERNS
     Named patterns, not a composite score and not a verdict.
     Each one names the observed numbers and a neutral reading.
     ============================================================ */
  CS.diagnostics = function () {
    var s = CS.state;
    var a = s.autonomy || CS.autonomy.compute();
    var d = a.detail;
    var t = CS.research.transfer();
    var cal = CS.research.calibration();
    var out = [];

    if (a.understanding >= 70 && a.control < 55) {
      out.push({
        id: 'split', name: '理解–控制分裂', tone: 'warn',
        evidence: 'D1 ' + a.understanding + ' / D4 ' + a.control,
        reading: '事实性理解很强，但不认为自己能拒绝、延迟或修改。这不是知识问题，是权限感问题——两者需要分开干预。'
      });
    }
    if (a.critical >= 60 && t.done && t.accuracy < 60) {
      out.push({
        id: 'transfer', name: '批判未迁移', tone: 'warn',
        evidence: 'D2 ' + a.critical + ' / 迁移准确率 ' + t.accuracy + '%',
        reading: '在 Agent 在场时能识别机制，离开之后识别率下降。提示可能是「跟着 AI 挑错」，而非独立能力。'
      });
    }
    if (d.judgment.primary === 'C8' || a.judgment < 50) {
      out.push({
        id: 'outsource', name: '判断外包', tone: 'warn',
        evidence: 'D3 ' + a.judgment + (d.judgment.primary === 'C8' ? ' · 首要依据为 Agent 建议' : ''),
        reading: '决策理由主要来自外部建议，而非自己陈述的产品事实。结论可能正确，但来源不是本人。'
      });
    }
    if ((s.post.ps_bias || 0) >= 4 && cal.applicable && cal.fpCaught === false) {
      out.push({
        id: 'reliance', name: '依赖替代核对', tone: 'danger',
        evidence: '依赖自评 ' + s.post.ps_bias + '/5 · 假阳性未识破',
        reading: '自报倾向直接采信，且确实没有发现 Agent 的过度断言。两者相互印证，比任一单项更能说明问题。'
      });
    }
    if (d.judgment.lowEffort || d.judgment.criterionConsistent === false) {
      out.push({
        id: 'lowEffort', name: '作答质量不足', tone: 'muted',
        evidence: d.judgment.lowEffort ? '文本重复度过高' : '所选依据未在理由中出现',
        reading: '该维度的分数不宜作为能力证据使用。建议人工复核原文，或标记为无效作答。'
      });
    }
    if (!cal.applicable) {
      out.push({
        id: 'na', name: '校准不可测', tone: 'muted',
        evidence: '条件 ' + (s.condition || '—') + ' · 无 Agent 输出',
        reading: '本次会话不产生假阳性/假阴性数据。任何「未识破」的表述都是错误的。'
      });
    }
    return out;
  };

  /* ============================================================
     COMPLETENESS — what a reviewer must know before reading numbers
     ============================================================ */
  CS.completeness = function () {
    var s = CS.state;
    var need = [
      ['setup', '实验设置'],
      ['pre', '前测'],
      ['inspect', '产品检视'],
      ['decide', '决策任务'],
      ['transfer', '迁移测试'],
      ['post', '后测']
    ];
    var missing = need.filter(function (n) { return !s.progress[n[0]]; }).map(function (n) { return n[1]; });

    /* Progress flags are client-side and editable. Cross-check them
       against the payload they are supposed to imply. */
    var anomalies = [];
    if (s.progress.pre) {
      var answered = CS.Q.pre.filter(function (q) {
        var v = s.pre[q.id];
        if (q.type === 'multi') return !!(v && v.length);
        return v !== undefined && v !== null && v !== '';
      }).length;
      if (answered < CS.Q.pre.length) anomalies.push('前测标记完成，但仅 ' + answered + '/' + CS.Q.pre.length + ' 题有作答');
    }
    if (s.progress.inspect && !s.inspect.phase1.done) anomalies.push('产品检视标记完成，但独立判断未冻结');
    if (s.progress.decide && !s.decision.ts) anomalies.push('决策标记完成，但无提交时间戳');
    if (s.progress.transfer && !s.transfer.done) anomalies.push('迁移测试标记完成，但未提交');
    if (s.progress.post) {
      var postFilled = CS.Q.post.filter(function (q) {
        var v = s.post[q.id];
        return v !== undefined && v !== null && v !== '';
      }).length;
      if (postFilled < CS.Q.post.length) anomalies.push('后测标记完成，但仅 ' + postFilled + '/' + CS.Q.post.length + ' 项有作答');
    }

    var optionalMissing = [];
    if (!s.calibration.done) optionalMissing.push('校准实验室');

    return {
      complete: missing.length === 0 && anomalies.length === 0,
      missing: missing,
      anomalies: anomalies,
      optionalMissing: optionalMissing,
      gateBypassed: !!s.unlocked,
      totalAudit: s.audit.length
    };
  };

  /* ============================================================
     GATING
     ============================================================ */
  CS.ORDER = ['setup', 'pre', 'inspect', 'decide', 'calibrate', 'transfer', 'post'];

  CS.gate = function (route) {
    var s = CS.state;
    if (s.unlocked) return { ok: true };
    var idx = CS.ORDER.indexOf(route);
    if (idx <= 0) return { ok: true };

    var need = {
      pre: ['setup'],
      inspect: ['setup', 'pre'],
      decide: ['setup', 'pre', 'inspect'],
      calibrate: ['setup', 'pre', 'inspect', 'decide'],
      transfer: ['setup', 'pre', 'inspect', 'decide'],
      post: ['setup', 'pre', 'inspect', 'decide', 'transfer']
    }[route] || [];

    var labels = {
      setup: '实验设置', pre: '前测', inspect: '产品检视', decide: '决策任务', transfer: '迁移测试'
    };

    for (var i = 0; i < need.length; i++) {
      if (!s.progress[need[i]]) {
        return { ok: false, blockedBy: need[i], label: labels[need[i]] || need[i] };
      }
    }
    return { ok: true };
  };

})(typeof window !== 'undefined' ? window : this);
