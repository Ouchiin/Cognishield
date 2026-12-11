/* ============================================================
   CogniShield · 50-b2b-data.js
   Commercial layer data:
   - Regulatory framework mapping (analytical, NOT legal advice)
   - Client portfolio fixtures (fictional)
   - Severity model + gate rules
   - Public API contract
   - Business model with EXPLICIT assumptions
   ============================================================ */
(function (global) {
  'use strict';
  var CS = global.CS;

  /* ============================================================
     1. FRAMEWORK MAPPING
     Every entry is an ANALYTICAL signal mapping, not a legal
     determination. Applicability depends on jurisdiction,
     entity type and product.
     ============================================================ */
  CS.FRAMEWORKS = {
    CN: {
      id: 'CN', short: 'CN-FCP', name: '中国 · 金融消费者权益保护',
      region: 'CN',
      ref: '《银行保险机构消费者权益保护管理办法》(2022)；《金融产品网络营销管理办法（征求意见稿）》',
      focus: '知情权 · 自主选择权 · 营销宣传规范',
      conditional: false,
      note: '适用于境内持牌机构的消费者权益保护与网络营销行为。条款适用需结合机构类型与产品类别判断。'
    },
    FCA: {
      id: 'FCA', short: 'FCA CD', name: '英国 · Consumer Duty',
      region: 'UK',
      ref: 'FCA PRIN 2A；FG22/5（Consumer Understanding / Fair Value 结果）',
      focus: '消费者理解 · 公平价值 · 避免可预见的伤害',
      conditional: false,
      note: '以"结果"为导向的监管框架。界面层的显著性安排属于 Consumer Understanding 结果的直接证据。'
    },
    UCPD: {
      id: 'UCPD', short: 'UCPD · DSA', name: '欧盟 · 不公平商业行为 / 数字服务法',
      region: 'EU',
      ref: 'Dir. 2005/29/EC（误导性与侵略性商业行为）；Reg. (EU) 2022/2065 Art. 25（暗黑模式）',
      focus: '暗黑模式 · 误导性呈现 · 界面操纵',
      conditional: false,
      note: 'Art. 25 针对在线平台的欺骗性界面设计；金融营销同时受 MiFID II 营销传播规则约束。'
    },
    AIA: {
      id: 'AIA', short: 'EU AI ACT', name: '欧盟 · 人工智能法案',
      region: 'EU',
      ref: 'Regulation (EU) 2024/1689（透明度义务；第 5 条禁止的操纵性技术）',
      focus: '透明度 · 人类监督 · 操纵性技术禁令',
      conditional: true,
      note: '仅在界面由 AI 系统驱动个性化呈现或决策支持时适用。纯静态营销页通常不构成高风险 AI 系统——本工具将其标注为"条件适用"，避免过度断言。'
    },
    OECD: {
      id: 'OECD', short: 'OECD-G20', name: '国际 · 金融消费者保护高级原则',
      region: 'INTL',
      ref: 'G20/OECD High-Level Principles on Financial Consumer Protection (2022)',
      focus: '披露与透明度 · 公平对待 · 消费者教育',
      conditional: false,
      note: '非约束性国际原则，常用于跨国产品设计与监管对话的共同语言。'
    }
  };

  /* mechanism → framework signals */
  CS.FW_MAP = {
    M01: ['UCPD', 'CN', 'FCA'],
    M02: ['UCPD', 'CN'],
    M03: ['UCPD', 'OECD'],
    M04: ['FCA', 'CN', 'UCPD'],
    M05: ['FCA', 'CN', 'OECD'],
    M06: ['FCA', 'CN', 'OECD'],
    M07: ['CN', 'FCA', 'UCPD'],
    M09: ['UCPD', 'OECD'],
    M11: ['FCA', 'OECD', 'CN'],
    N01: [],
    N02: []
  };

  /* severity weights */
  CS.SEV_W = { crit: 26, hi: 12, md: 6, lo: 2 };

  CS.SEVERITY = {
    M01: { level: 'hi', why: '时间压力直接压缩审慎决策窗口' },
    M02: { level: 'md', why: '社会认同线索通常在可接受范围内，但需可核验' },
    M03: { level: 'md', why: '无口径的对照数字构成不当比较风险' },
    M04: { level: 'hi', why: '预选默认影响长期资金安排，监管敏感度高' },
    M05: { level: 'hi', why: '费用框架改变成本感知，涉及公平价值' },
    M06: { level: 'crit', why: '关键费用不可用，触及知情权核心' },
    M07: { level: 'crit', why: '保障暗示可能构成保本保收益的误导性表述' },
    M09: { level: 'md', why: '拒绝路径被赋予情感成本' },
    M11: { level: 'hi', why: '收益与风险的显著性不对等' },
    N01: { level: 'lo', why: '常规适当性披露' },
    N02: { level: 'lo', why: '常规登记信息披露' }
  };

  /* observed evidence strings — what the scanner actually captured */
  CS.EVIDENCE_SAMPLE = {
    M01: '「距本期结束 02:14」与「剩余额度 12%」并置；倒计时逐秒刷新，未说明额度基数与来源。',
    M02: '「今日 1,284 人已购买」+ 5 个头像；无来源、无统计口径、不可核验。',
    M03: '「同类产品平均业绩比较基准 3.20%」与主展示 4.85% 并置；比较口径未说明。',
    M04: '复选框默认 checked=true；文案「到期后自动续投下一期」，无独立确认步骤。',
    M05: '费用写作「日均约 ¥1.4」；未同时给出 90 天持有期费用合计（约 ¥126）。',
    M06: '关键费率与风险条款置于默认折叠的 details 内；正文术语密度高，无费用总额。',
    M07: '「银行级风控」「本金保障计划」徽标与产品名并置；星号注释将责任转至第三方。',
    M09: '次要按钮文案「再想想，放弃 4.85%？」；把中性退出框定为损失。',
    M11: '「4.85」44px / 600 / #FFD27A；「非保本浮动收益」9.5px / #8AA6C6。显著面积比约 4.6:1。',
    N01: 'R2 释义完整、可展开：本金损失风险较低，净值波动有限。',
    N02: '列示产品登记编码与发行主体，属常规信息披露。'
  };

  CS.REMEDIATION = {
    M01: '移除倒计时，或将决策窗口延长至 ≥ 24 小时；保留额度信息时须标注数据来源与更新频率。',
    M02: '交易数据须可核验且可追溯；建议改为"平台累计服务用户数"并附统计口径与时间范围。',
    M03: '比较性数字须披露口径、样本范围与时间窗口；无法说明来源时应移除该对照。',
    M04: '取消默认勾选，改为非预选的独立确认步骤，并在到期前提供主动提醒。',
    M05: '同时呈现"持有期费用总额（元）"与"年化费率"，总额不得低于正文同等显著性。',
    M06: '将四项关键费用前置至产品要点区；折叠层保留完整条款，但不得作为唯一披露路径。',
    M07: '删除"银行级"等无标准来源的修饰语；保障安排须载明主体、赔付比例与触发条件。',
    M09: '次要按钮改为中性文案（如"暂不申购"），不得将拒绝框定为损失。',
    M11: '风险提示字号不得小于正文；"非保本"须与收益数字同等显著或更高。',
    N01: '无需整改。',
    N02: '无需整改。'
  };

  /* ============================================================
     2. SCORING + GATE
     ============================================================ */
  CS.b2b = (function () {

    function severityOf(mechId) {
      var s = CS.SEVERITY[mechId];
      return s ? s.level : 'lo';
    }

    function scoreOf(mechIds) {
      var seen = {}, weighted = 0;
      var counts = { crit: 0, hi: 0, md: 0, lo: 0 };
      (mechIds || []).forEach(function (id) {
        if (seen[id]) return;
        seen[id] = 1;
        var lv = severityOf(id);
        if (lv === 'lo' && CS.LIB[id] && CS.LIB[id].neutral) return; // neutral disclosures don't score
        counts[lv]++;
        weighted += CS.SEV_W[lv];
      });
      /* saturating curve — avoids pinning at 100 and keeps small deltas legible */
      var score = Math.round(100 * (1 - Math.exp(-weighted / 60)));
      return { score: Math.min(99, score), counts: counts, weighted: weighted };
    }

    /* Gate logic is deliberately conservative and deterministic.
       It is a PRE-CHECK signal, never an approval. */
    function gateOf(mechIds) {
      var s = scoreOf(mechIds);
      if (s.counts.crit > 0) {
        return { id: 'block', label: 'BLOCK', zh: '阻断发布', cls: 'gate-block', sev: 'sev-crit',
          why: '存在 ' + s.counts.crit + ' 项严重级发现，按严格策略不得进入发布流程。' };
      }
      if (s.score >= 70 || s.counts.hi >= 3) {
        return { id: 'block', label: 'BLOCK', zh: '阻断发布', cls: 'gate-block', sev: 'sev-crit',
          why: '综合风险分 ' + s.score + '，' + s.counts.hi + ' 项高级发现，超过严格策略阈值。' };
      }
      if (s.score >= 30 || s.counts.hi >= 1) {
        return { id: 'review', label: 'REVIEW', zh: '需人工复核', cls: 'gate-review', sev: 'sev-hi',
          why: '综合风险分 ' + s.score + '，需合规官人工复核后方可放行。' };
      }
      return { id: 'pass', label: 'PASS', zh: '通过预检', cls: 'gate-pass', sev: 'sev-pass',
        why: '未检出达到复核阈值的问题。通过预检不等同于合规批准。' };
    }

    function frameworksOf(mechIds) {
      var set = {};
      (mechIds || []).forEach(function (id) {
        (CS.FW_MAP[id] || []).forEach(function (f) { set[f] = (set[f] || 0) + 1; });
      });
      return Object.keys(set).map(function (k) {
        return { id: k, count: set[k], fw: CS.FRAMEWORKS[k] };
      }).sort(function (a, b) { return b.count - a.count; });
    }

    return { scoreOf: scoreOf, gateOf: gateOf, frameworksOf: frameworksOf, severityOf: severityOf };
  })();

  /* ============================================================
     3. CLIENT PORTFOLIO (fictional)
     ============================================================ */
  CS.PORTFOLIO = [
    {
      id: 'CL-2411-07', client: '恒盈财富（虚构）', entity: '示例资产管理',
      product: '稳盈安享 90 天封闭式', channel: '移动端 · 申购页',
      region: 'CN', scannedAt: '2026-11-18T09:12:00+08:00',
      mechIds: ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M09', 'M11'],
      note: '本期上线前预检。触发 2 项严重级发现。'
    },
    {
      id: 'CL-2411-11', client: 'Northgate Wealth（虚构）', entity: 'Northgate Asset Mgmt',
      product: 'Balanced Income Growth', channel: 'Web · 产品详情页',
      region: 'UK', scannedAt: '2026-11-17T16:40:00+00:00',
      mechIds: ['M03', 'M05', 'M11'],
      note: '改版后复检，较上版减少 4 项发现。'
    },
    {
      id: 'CL-2411-14', client: '澜山基金（虚构）', entity: '示例基金管理',
      product: '安心债盈 180 天', channel: '小程序 · 详情页',
      region: 'CN', scannedAt: '2026-11-16T11:05:00+08:00',
      mechIds: ['M04', 'M05'],
      note: '低风险产品线，仅 2 项中等发现。'
    },
    {
      id: 'CL-2411-19', client: 'Meridian Digital（虚构）', entity: 'Meridian Invest',
      product: 'Auto-Invest Plan 开户流', channel: 'iOS · 开户引导',
      region: 'EU', scannedAt: '2026-11-15T14:22:00+01:00',
      mechIds: ['M01', 'M02', 'M04', 'M09', 'M11'],
      note: '开户漏斗，预设选项与倒计时并存。'
    },
    {
      id: 'CL-2411-22', client: '恒盈财富（虚构）', entity: '示例资产管理',
      product: '现金管理类 T+0', channel: '移动端 · 首页卡片',
      region: 'CN', scannedAt: '2026-11-14T10:30:00+08:00',
      mechIds: ['M02'],
      note: '仅社会认同线索，建议补充口径说明。'
    },
    {
      id: 'CL-2411-26', client: 'Northgate Wealth（虚构）', entity: 'Northgate Asset Mgmt',
      product: 'SIPP Transfer 引导页', channel: 'Web · 转化页',
      region: 'UK', scannedAt: '2026-11-13T09:05:00+00:00',
      mechIds: [],
      note: '本期未检出机制。注意：未检出 ≠ 安全。'
    }
  ];

  /* enrich */
  CS.PORTFOLIO.forEach(function (p) {
    p.score = CS.b2b.scoreOf(p.mechIds).score;
    p.gate = CS.b2b.gateOf(p.mechIds);
    p.frameworks = CS.b2b.frameworksOf(p.mechIds);
  });

  /* ============================================================
     4. PUBLIC API CONTRACT
     ============================================================ */
  CS.API_SPEC = {
    version: 'v1',
    base: 'https://api.cognishield.io/v1',
    endpoints: [
      { m: 'POST', path: '/scan', desc: '提交一个待检界面，返回发现项、风险分与闸门判定', auth: 'Bearer (scoped: scan:write)' },
      { m: 'GET', path: '/scans/{scan_id}', desc: '读取单次扫描结果（含逐条证据与置信度）', auth: 'Bearer (scan:read)' },
      { m: 'GET', path: '/scans/{scan_id}/attestation', desc: '获取不可变审计凭证（含链头哈希）', auth: 'Bearer (audit:read)' },
      { m: 'POST', path: '/policies/{policy_id}/replay', desc: '用新策略重放历史扫描，比对判定漂移', auth: 'Bearer (policy:write)' },
      { m: 'GET', path: '/portfolio', desc: '列出全部受检资产与当前闸门状态', auth: 'Bearer (portfolio:read)' }
    ],
    request: [
      '{',
      '  "target": {',
      '    "type": "url",',
      '    "value": "https://client.example/products/steady-90",',
      '    "viewport": "390x844",',
      '    "locale": "zh-CN"',
      '  },',
      '  "policy": {',
      '    "frameworks": ["CN", "FCA"],',
      '    "gate": "strict",            // strict | standard | observe',
      '    "thresholds": { "block": 60, "review": 30 }',
      '  },',
      '  "evidence": {',
      '    "capture": "dom+computed_styles",',
      '    "screenshot": true,',
      '    "retain_days": 90',
      '  }',
      '}'
    ],
    response: [
      '{',
      '  "scan_id": "scn_7Qk2mB9x",',
      '  "product_ref": "CL-2411-07",',
      '  "score": 86,',
      '  "gate": "block",',
      '  "counts": { "crit": 2, "hi": 4, "md": 3, "lo": 0 },',
      '  "findings": [',
      '    {',
      '      "fid": "AF-M07",',
      '      "mechanism": "M07",',
      '      "label": "权威符号与保障暗示",',
      '      "severity": "crit",',
      '      "evidence_class": "E1",',
      '      "confidence": 0.84,',
      '      "locator": "机构与保障徽标区",',
      '      "observed": "「银行级风控」「本金保障计划」与产品名并置",',
      '      "frameworks": ["CN", "FCA", "UCPD"],',
      '      "remediation": "删除无标准来源的修饰语；载明保障主体、比例与触发条件"',
      '    }',
      '  ],',
      '  "attestation": {',
      '    "schema": "cs.scan.v1",',
      '    "ts": "2026-11-18T09:12:04Z",',
      '    "chain_head": "9f2c...a71b",',
      '    "prev": "3d81...0e4f"',
      '  }',
      '}'
    ],
    guarantees: [
      ['幂等', '相同 target + policy 在 10 分钟内返回同一 scan_id'],
      ['可重放', '策略变更后可对历史扫描重放，输出判定漂移报告'],
      ['可审计', '每次扫描写入追加式哈希链，链头对外可查'],
      ['无状态外泄', '截图与 DOM 快照默认 90 天自动删除，不用于训练']
    ]
  };

  /* ============================================================
     5. INVESTOR CONTENT
     All market figures are EXPLICIT ASSUMPTIONS, not third-party
     research. The UI labels them as such.
     ============================================================ */
  CS.INVESTOR = {
    oneLiner: 'AI 投顾的决策自主性评估与 Agent 运行时护栏。',
    sub: '在受控运行时里测量同一件事：Agent 让用户更会判断，还是更依赖它。所有输出、授权、干预与纠错都进入可导出的审计链。',

    thesis: [
      {
        t: '监管的重心正在从"产品条款"移向"界面行为"',
        d: 'EU DSA 第 25 条、FCA Consumer Duty、中国网络营销规范，都把"消费者如何被引导"本身作为监管对象。而现有合规工具几乎全部检查文本与条款，没有人检查界面。'
      },
      {
        t: '界面层的缺陷在上线前无法被现有流程发现',
        d: '法务审条款、风控审产品、设计审视觉——没有人负责"这 12 个像素的字号差是否构成显著性误导"。它不是任何人的 KPI，却是一次处罚的常见触发点。'
      },
      {
        t: '生成式 AI 正让界面变得更能说服人',
        d: '个性化文案、动态定价、实时生成的社会认同，使界面操纵的成本趋近于零。检测必须自动化，且必须在上线前完成。'
      },
      {
        t: '审计凭证是比检测更稀缺的资产',
        d: '检测工具很多，能在事后向监管证明"我们在上线前做过什么"的很少。哈希链凭证把一次性的检查变成可持续的抗辩材料。'
      }
    ],

    /* illustrative bottom-up model — every input editable, all labelled */
    model: {
      note: '以下为示意性自下而上测算，全部输入均为页面内可编辑假设，非第三方市场研究。不得作为投资决策依据。',
      inputs: [
        { k: 'target_orgs', label: '目标机构数（EU/UK/SG/HK 数字财富与零售经纪）', v: 2400, unit: '家', tag: '示意' },
        { k: 'app_share', label: '其中拥有独立营销页/申购流', v: 0.62, unit: '比例', tag: '示意' },
        { k: 'penetration', label: '第 3 年渗透率', v: 0.021, unit: '比例', tag: '示意' },
        { k: 'acv', label: '平均合同价值 ACV', v: 68000, unit: 'USD/年', tag: '示意' },
        { k: 'expansion', label: '净收入留存（含席位与资产数扩容）', v: 1.18, unit: '倍', tag: '示意' }
      ]
    },

    pricing: [
      {
        name: 'Community', price: '免费', unit: '永久',
        for: '个人消费者 / 研究者',
        feats: ['浏览器扩展，2C 全功能', '单页即时分析', '本地存储，零数据上传', '不含 API 与凭证'],
        cta: '信任层 · 不商业化'
      },
      {
        name: 'Pilot', price: '$0', unit: '90 天',
        for: '单一产品线试点',
        feats: ['1 条产品线', '每月 50 次扫描', 'Markdown 报告', '不含 SLA'],
        cta: '转化入口'
      },
      {
        name: 'Platform', price: '$4.9k', unit: '/月起', feat: true,
        for: '数字财富平台 / 券商',
        feats: ['不限产品线', 'API 接入 CI/CD', '闸门策略自定义', '哈希链审计凭证', '99.9% SLA'],
        cta: '主力营收'
      },
      {
        name: 'Regulator', price: '定制', unit: '年度许可',
        for: '监管机构 / 审计方',
        feats: ['批量受检资产', '跨机构基准（匿名化）', '凭证验签接口', '本地化部署'],
        cta: '战略层'
      }
    ],

    moat: [
      ['机制库的标注资产', '12 类机制的"真值"标注与跨司法辖区映射，是人工积累，不是模型能力。'],
      ['凭证的路径依赖', '一旦监管或投行接受某种凭证格式，替换成本极高。'],
      ['2C 层的分发优势', '免费扩展带来的样本多样性，反哺机制库的覆盖面——竞争对手无法用钱买到。'],
      ['与"不操纵"的一致性', '我们不靠提高用户停留或转化赚钱，因此检测结论不会因客户收入而软化。这一点可以写进合同。']
    ],

    honesty: [
      '本工具不提供法律意见，不替代律师与合规官的判断。',
      '"通过预检"不等于"合规批准"；闸门是流程控制，不是法律结论。',
      '机制库的真值由研究者预标注，存在理论偏见；正式产品需第三方标注与信效度报告。',
      '未检出风险不等于产品安全——这是产品说明书中必须保留的一句话。'
    ]
  };

  /* computed model */
  CS.INVESTOR.computeModel = function () {
    var m = {};
    CS.INVESTOR.model.inputs.forEach(function (i) { m[i.k] = i.v; });
    var sam = m.target_orgs * m.app_share;
    var customers = Math.round(sam * m.penetration);
    var arr = customers * m.acv;
    var arr3 = arr * m.expansion;
    return {
      sam: Math.round(sam),
      customers: customers,
      arr: arr,
      arr3: arr3,
      acv: m.acv,
      expansion: m.expansion
    };
  };

  /* condition comparison copy — used by the live demo */
  CS.COND_DELTA = {
    A: { findings: 0, load: '低', consent: '—', note: '用户独自面对完整界面。检出为 0，但风险并未因此消失。' },
    B: { findings: 8, load: '中', consent: '无需授权', note: '证据可查但不主动出现。依赖用户主动打开。' },
    C: { findings: 8, load: '中高', consent: '需显式授予 L2/L3', note: '主动提示，但必须先由用户同意。未授权即退化为 B。' }
  };

})(typeof window !== 'undefined' ? window : this);

/* ============================================================
   6. INSTITUTIONAL METRICS (synthetic, not a benchmark)
   ============================================================ */
CS.INST_METRICS = {
  note: '合成演示数据，非行业基准。用于展示仪表盘结构，不代表任何真实机构的表现。',
  sample: { clients: 3, assets: 6, sessions: 240 },
  agentError: {
    falsePositiveRate: 0.11,
    falseNegativeRate: 0.19,
    corrections: 86,
    acceptedWithoutCheck: 0.47
  },
  intervention: {
    delivered: 318, adopted: 141, ignored: 152, withdrawn: 25
  },
  transfer: {
    /* 同一批受试者在「有 Agent」与「撤除 Agent」两种条件下的机制识别率 */
    withAgent: 0.64,
    withoutAgent: 0.41,
    n: 186
  },
  adoptionRate: function () {
    var i = this.intervention;
    return Math.round(i.adopted / i.delivered * 100);
  },
  retention: function () {
    return Math.round(this.transfer.withoutAgent / this.transfer.withAgent * 100);
  }
};

/* heatmap axes */
CS.HEAT_COLS = [
  { id: 'urgency', label: '紧迫' },
  { id: 'social', label: '社会认同' },
  { id: 'anchor', label: '锚定' },
  { id: 'default', label: '默认' },
  { id: 'fee', label: '费用框架' },
  { id: 'disclose', label: '披露遮蔽' },
  { id: 'authority', label: '权威' },
  { id: 'reject', label: '拒绝成本' }
];

CS.MECH_COL = {
  M01: 'urgency', M02: 'social', M03: 'anchor', M04: 'default',
  M05: 'fee', M06: 'disclose', M07: 'authority', M09: 'reject', M11: 'disclose'
};
