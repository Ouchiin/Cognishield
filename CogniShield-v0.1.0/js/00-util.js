/* ============================================================
   CogniShield · 00-util.js
   Primitives: DOM/format/text safety, canonical JSON,
   self-contained SHA-256, egress guard, error boundary.
   No external dependency. Classic script — works over file://
   ============================================================ */
(function (global) {
  'use strict';

  var CS = global.CS = global.CS || {};

  /* ---------------- text safety ---------------- */
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ESC[c]; });
  }
  // escape then allow newlines as <br>
  function escNl(v) { return esc(v).replace(/\r?\n/g, '<br>'); }

  function trim(v) { return String(v == null ? '' : v).replace(/^\s+|\s+$/g, ''); }

  function slug(v) {
    return String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  /* ---------------- ids & time ---------------- */
  var _seq = 0;
  function uid(p) {
    _seq += 1;
    var t = Date.now().toString(36);
    var r = Math.random().toString(36).slice(2, 7);
    return (p || 'id') + '_' + t + '_' + _seq.toString(36) + r;
  }
  function nowISO() { return new Date().toISOString(); }
  function fmtTime(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  function fmtDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' +
      p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function mmss(sec) {
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
  }

  /* ---------------- numbers ---------------- */
  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
  function pct(n) { return Math.round(clamp(n, 0, 100)); }
  function money(n) {
    var v = Number(n) || 0;
    return '¥' + v.toLocaleString('zh-CN', { maximumFractionDigits: 0 });
  }
  function pctStr(n) { return (Math.round(Number(n) * 10) / 10).toFixed(1) + '%'; }

  /* ---------------- collections ---------------- */
  function deepClone(v) {
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(deepClone);
    var o = {};
    for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) o[k] = deepClone(v[k]);
    return o;
  }
  function canon(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    var keys = Object.keys(v).sort();
    var parts = [];
    for (var i = 0; i < keys.length; i++) parts.push(JSON.stringify(keys[i]) + ':' + canon(v[keys[i]]));
    return '{' + parts.join(',') + '}';
  }
  function uniq(arr) {
    var seen = {}, out = [];
    (arr || []).forEach(function (x) {
      var k = typeof x + '|' + String(x);
      if (!seen[k]) { seen[k] = 1; out.push(x); }
    });
    return out;
  }
  function countBy(arr, fn) {
    var m = {};
    (arr || []).forEach(function (x) {
      var k = fn(x);
      m[k] = (m[k] || 0) + 1;
    });
    return m;
  }
  function debounce(fn, ms) {
    var t = null;
    return function () {
      var a = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, a); }, ms);
    };
  }

  /* ---------------- SHA-256 (pure JS, UTF-8) ---------------- */
  var K256 = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
    // fallback
    var out = [], i, c;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        var c2 = str.charCodeAt(++i);
        var cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      } else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return new Uint8Array(out);
  }

  function sha256Bytes(bytes) {
    var len = bytes.length;
    var total = len + 1 + 8;
    var padded = Math.ceil(total / 64) * 64;
    var buf = new Uint8Array(padded);
    buf.set(bytes);
    buf[len] = 0x80;

    var dv = new DataView(buf.buffer);
    var bits = len * 8;
    dv.setUint32(padded - 8, Math.floor(bits / 0x100000000), false);
    dv.setUint32(padded - 4, bits >>> 0, false);

    var h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a,
      h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    var w = new Uint32Array(64);

    for (var off = 0; off < padded; off += 64) {
      for (var t = 0; t < 16; t++) w[t] = dv.getUint32(off + t * 4, false);
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
      }
      var a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K256[t] + w[t]) >>> 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e;
        e = (d + t1) >>> 0;
        d = c; c = b; b = a;
        a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }

    var out = '';
    [h0, h1, h2, h3, h4, h5, h6, h7].forEach(function (x) {
      out += ('00000000' + (x >>> 0).toString(16)).slice(-8);
    });
    return out;
  }

  function sha256(str) { return sha256Bytes(utf8Bytes(String(str))); }

  /* ---------------- egress guard ---------------- */
  var blocked = [];

  function installEgressGuard() {
    function deny(kind, target) {
      blocked.push({ kind: kind, target: String(target || '').slice(0, 160), at: nowISO() });
      if (CS.onEgressBlocked) CS.onEgressBlocked(kind, target);
      return Promise.reject(new Error('CogniShield: 出站网络已被研究协议封锁 (' + kind + ')'));
    }

    try {
      if (global.fetch) {
        global.fetch = function (input) {
          return deny('fetch', typeof input === 'string' ? input : (input && input.url));
        };
      }
    } catch (e) { /* noop */ }

    try {
      if (global.XMLHttpRequest) {
        var OrigOpen = global.XMLHttpRequest.prototype.open;
        global.XMLHttpRequest.prototype.open = function (m, url) {
          deny('xhr', url);
          return OrigOpen.apply(this, arguments);
        };
        var OrigSend = global.XMLHttpRequest.prototype.send;
        global.XMLHttpRequest.prototype.send = function () {
          return deny('xhr-send', '');
        };
      }
    } catch (e) { /* noop */ }

    try {
      if (global.WebSocket) {
        var OWS = global.WebSocket;
        global.WebSocket = function (url) {
          deny('websocket', url);
          return { close: function () { }, send: function () { } };
        };
        global.WebSocket.prototype = OWS.prototype;
      }
    } catch (e) { /* noop */ }

    try {
      if (global.EventSource) {
        global.EventSource = function (url) { deny('eventsource', url); return { close: function () { } }; };
      }
    } catch (e) { /* noop */ }

    try {
      if (global.navigator && global.navigator.sendBeacon) {
        global.navigator.sendBeacon = function (url) { deny('beacon', url); return false; };
      }
    } catch (e) { /* noop */ }
  }

  function egressLog() { return blocked.slice(); }

  /* ---------------- misc ui helpers ---------------- */
  function download(filename, text, mime) {
    try {
      var blob = new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(url);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 800);
      return true;
    } catch (e) {
      return false;
    }
  }

  function copyText(text) {
    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      return global.navigator.clipboard.writeText(text);
    }
    return Promise.reject(new Error('clipboard unavailable'));
  }

  CS.util = {
    esc: esc, escNl: escNl, trim: trim, slug: slug,
    uid: uid, nowISO: nowISO, fmtTime: fmtTime, fmtDate: fmtDate, mmss: mmss,
    clamp: clamp, pct: pct, money: money, pctStr: pctStr,
    deepClone: deepClone, canon: canon, uniq: uniq, countBy: countBy, debounce: debounce,
    sha256: sha256,
    installEgressGuard: installEgressGuard, egressLog: egressLog,
    download: download, copyText: copyText
  };

})(typeof window !== 'undefined' ? window : this);
