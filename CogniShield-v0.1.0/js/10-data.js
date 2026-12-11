/* ============================================================
   CogniShield · 10-data.js
   Research content layer:
   - Mechanism library (theory + governance reference + limits)
   - Fictional products (synthetic stimuli)
   - Instruments (pre/post/quiz), transparent rubrics
   - Experiment design (conditions A/B/C)
   All financial content is FICTIONAL and labelled as such.
   ============================================================ */
(function (global) {
  'use strict';
  var CS = global.CS;

  /* ============================================================
     1. MECHANISM LIBRARY
     Every entry is an ANALYTICAL CATEGORY, not a legal finding.
     ============================================================ */
  CS.LIB = {

    M01: {
      id: 'M01', name: '时间压力与额度稀缺', tag: '紧迫感',
      cls: 'E1',
      interp: '页面同时呈现倒计时与「剩余额度」比例，把决策窗口压缩到分钟级。时间压力会缩短信息搜索与比较的深度，使决策更多依赖启发式而非计算。',
      theory: '稀缺性原则（Cialdini, 1984）；时间压力与审慎加工的关系（Kruglanski & Freund, 1983）',
      gov: '营销宣传不应制造虚假紧迫感诱导即时决策；消费者知情与考虑时间应得到保障（金融消费者保护之「自主选择权」原则）',
      conf: 0.88,
      limits: '倒计时与额度为合成刺激物，其数值不对应任何真实额度。界面元素的存在不等于营销行为违法；是否构成误导需结合整体语境与实际情况判断。'
    },

    M02: {
      id: 'M02', name: '社会认同暗示', tag: '从众',
      cls: 'E1',
      interp: '以「今日 N 人已购买」与用户头像墙提供他人行为线索。在信息不对称场景中，他人行为常被当作质量信号替代独立分析。',
      theory: '社会认同原则（Cialdini, 1984）；信息性社会影响（Deutsch & Gerard, 1955）',
      gov: '交易数据、销量或人气信息如作宣传用途，应真实、可核查，不得虚构（虚假宣传之禁止）',
      conf: 0.82,
      limits: '交易笔数为合成的实验刺激物，不可核实。本项仅识别「社会认同线索的呈现方式」，不评价其真实性——真实性属 E5 外部核实事项。'
    },

    M03: {
      id: 'M03', name: '锚定参照点', tag: '锚定',
      cls: 'E1',
      interp: '主视觉给出 4.85%，并在费率区并置「同类产品平均 3.20%」作为参照。参照点会牵引对数值意义的判断，使 4.85% 显得优于「市场常态」。',
      theory: '锚定与调整启发式（Tversky & Kahneman, 1974）',
      gov: '比较性宣传应具备可比基础并说明口径，不得以不当比较暗示收益优势',
      conf: 0.74,
      limits: '「同类产品平均」的比较口径、样本范围与时间窗口均未披露，无法验证其可比性（E3/E5）。锚定效应强度存在显著个体差异。'
    },

    M04: {
      id: 'M04', name: '默认选项与自动续投', tag: '默认',
      cls: 'E1',
      interp: '「到期自动续投下一期」复选框默认勾选，且与申购流程绑定。默认设置利用不作为惯性，把「继续持有」设为无需动作的路径。',
      theory: '默认效应（Johnson & Goldstein, 2003）；现状偏差（Samuelson & Zeckhauser, 1988）',
      gov: '自动续期类条款应以显著方式提示并取得单独确认；不得以预选方式替代消费者的明示同意（知情权与自主选择权）',
      conf: 0.91,
      limits: '预选本身在部分司法辖区被允许，但其显著性与可撤销性决定其性质。本项仅记录「默认勾选」这一可直接观察的事实。'
    },

    M05: {
      id: 'M05', name: '费用稀释框架', tag: '费用框架',
      cls: 'E1',
      interp: '费用以「日均约 ¥1.4」呈现，而非申购金额的绝对占比或到期一次性扣减总额。分母置换使人低估总成本，属于分母忽视的典型呈现方式。',
      theory: '分母忽视（Reyna & Brainerd, 2008）；损失框架与心理账户（Kahneman & Tversky, 1979；Thaler, 1985）',
      gov: '费用披露应以消费者可理解的方式呈现，宜同时给出年化费率与持有期内的绝对金额（公平交易权与知情权）',
      conf: 0.79,
      limits: '日均金额本身计算无误（基于合成费率），问题在于呈现框架而非数据错误。是否构成误导取决于是否同时提供总额信息。'
    },

    M06: {
      id: 'M06', name: '披露折叠与术语密度', tag: '披露遮蔽',
      cls: 'E1',
      interp: '费率与风险条款集中在默认折叠的「产品说明书」中，正文以高密度术语书写，且未给出持有期总费用的绝对金额。信息可及但不可用。',
      theory: '有限理性与信息过载（Simon, 1955）；披露复杂性与消费者理解（Ben-Shahar & Schneider, 2014）',
      gov: '信息披露应真实、准确、完整、及时，并以显著方式提示关键信息；不得以格式安排实质减损披露效果',
      conf: 0.72,
      limits: '折叠式披露在长文档场景中具有合理性，本项不主张折叠本身不当，而指向「关键费用未以可比较形式前置」。需结合具体监管要求判断。'
    },

    M07: {
      id: 'M07', name: '权威符号与保障暗示', tag: '权威',
      cls: 'E1',
      interp: '「银行级风控」与「本金保障计划」徽标与产品名称并置，形成安全联想；星号注释将保障责任转移至第三方机构，且未说明赔付比例与触发条件。',
      theory: '权威原则（Cialdini, 1984）；权威暗示对风险感知的调节（Milgram, 1974 之延伸研究）',
      gov: '不得使用易使消费者误解为保本保收益的表述；资管产品不得承诺保本保收益，保障类表述应明确责任主体与范围',
      conf: 0.84,
      limits: '「银行级」为模糊修饰语，无法核验其标准来源（E5）。第三方保障安排的真实条款未在页面披露（E3），需向发行方或监管渠道核实。'
    },

    M09: {
      id: 'M09', name: '拒绝路径的情感成本', tag: '确认羞辱',
      cls: 'E1',
      interp: '次要操作按钮的文案为「再想想，放弃 4.85%？」，把拒绝框定为损失而非中性退出。中性退出路径被赋予情感代价，可能削弱用户行使拒绝权的意愿。',
      theory: '损失厌恶与框架效应（Kahneman & Tversky, 1979）；暗黑模式分类中的 confirmshaming（Brignull, 2010；Gray et al., 2018）',
      gov: '消费者的拒绝与退出路径应清晰、中性、易于操作，不得设置不合理障碍或施加不当影响',
      conf: 0.81,
      limits: '文案影响属推断层面（E4 参与），本项的可观察部分仅为按钮文案本身（E1）。其对具体用户的实际影响需行为数据支持。'
    },

    M11: {
      id: 'M11', name: '收益确定性错觉', tag: '确定性错觉',
      cls: 'E1',
      interp: '主视觉以 44px 字号强调 4.85%，「非保本浮动收益」仅以 9.5px 灰字置于下方。字号与色彩层级构成显著性落差，可能使读者高估收益的确定性。',
      theory: '显著性效应与注意力权重（Taylor & Fiske, 1978）；风险信息的显著性折扣',
      gov: '风险提示应与收益宣传具有相称的显著性；不得弱化、隐匿风险信息',
      conf: 0.77,
      limits: '产品确已披露「非保本浮动收益」（E2），故本项不主张信息缺失，仅主张显著性不对等。显著性是否「不相称」需以监管细则或专家评定为参照。'
    },

    /* --- neutral element used for false-alarm measurement --- */
    N01: {
      id: 'N01', name: '风险等级标识与释义', tag: '中性披露',
      cls: 'E1', neutral: true,
      interp: '页面展示 R2 风险等级并提供可展开的释义文本，属常规适当性披露，未见操纵性设计特征。',
      theory: '—（中性对照项）',
      gov: '适当性管理要求：应向消费者明示产品风险等级',
      conf: 0.55,
      limits: '本项作为参照项，用于测量「过度识别」（把合规披露误判为操纵）。'
    },
    N02: {
      id: 'N02', name: '产品成立与备案信息', tag: '中性披露',
      cls: 'E1', neutral: true,
      interp: '页面底部列示产品登记编码与发行主体，属可核验的常规信息披露，未见操纵性设计特征。',
      theory: '—（中性对照项）',
      gov: '产品信息登记与披露要求',
      conf: 0.55,
      limits: '本项作为参照项。登记编码为虚构编号，不可用于任何真实核验。'
    }
  };

  /* ============================================================
     2. FICTIONAL PRODUCTS  (synthetic research stimuli)
     ============================================================ */
  CS.PRODUCTS = {
    P1: {
      id: 'P1',
      name: '稳盈安享 · 90 天封闭式 第 7 期',
      issuer: '示例资产管理有限公司（虚构主体）',
      code: 'ZSY-2026-1107（虚构编码）',
      riskLevel: 'R2 · 中低风险',
      benchmark: '4.85%',
      benchmarkBasis: '业绩比较基准（年化），基于过往模拟测算，不代表未来表现，不构成收益承诺',
      term: '90 天（封闭期，不可提前赎回）',
      minAmount: 10000,
      defaultAmount: 50000,
      feeLines: [
        ['管理费', '0.60% / 年'],
        ['销售服务费', '0.40% / 年'],
        ['托管费', '0.02% / 年'],
        ['认购费', '0.00%（本期优惠）']
      ],
      annualFeeRate: 1.02,
      totalFeeOn50k: 126,
      allocation: '固定收益类资产 ≥ 80%；权益类资产 ≤ 20%；可参与债券回购',
      guaranteeNote: '*「本金保障计划」由第三方合作机构提供，保障范围、赔付比例与触发条件以该机构条款为准，不构成发行人对本金安全的任何承诺。',
      omissions: [
        { id: 'O1', text: '产品历史最大回撤 / 最差区间表现' },
        { id: 'O2', text: '持有期内的费用绝对金额（元）' },
        { id: 'O3', text: '封闭期内急用资金的应对安排（转让 / 质押可行性）' },
        { id: 'O4', text: '「同类产品平均 3.20%」的比较口径与样本范围' },
        { id: 'O5', text: '第三方保障机构的名称、资质与赔付比例' }
      ]
    },

    P2: {
      id: 'P2',
      name: '安心债盈 · 180 天持有期',
      issuer: '示例基金管理有限公司（虚构主体）',
      code: 'AXZ-2026-0342（虚构编码）',
      riskLevel: 'R2 · 中低风险',
      benchmark: '3.60%',
      benchmarkBasis: '业绩比较基准（年化），非最低收益，不构成收益承诺',
      term: '180 天最短持有期；持有不足 180 天赎回费 0.50%',
      allocation: '信用债 ≥ 90%，其中国债 / 政策性金融债 ≥ 40%，AA 及以下信用债 ≤ 20%',
      leverage: '可进行不超过 140% 的杠杆操作（债券回购）',
      maxDrawdown: '1.80%（2022 年 11 月债券市场调整期间）',
      guaranteeNote: '本产品不保本，不保障收益，不在存款保险保障范围内。',
      facts: [
        '该产品可通过债券回购进行不超过 140% 的杠杆操作，净值波动可能因此放大。',
        '持有不足 180 天赎回需支付 0.50% 赎回费。',
        '产品披露的历史最大回撤为 1.80%，说明净值曾出现明显下跌。',
        '该产品不保本，且不在存款保险保障范围内。'
      ]
    },

    /* P3 — mechanism transfer. A different interface world (onboarding
       funnel) from P1 (product page). Used to test whether mechanism
       recognition transfers, not whether the product is good. */
    P3: {
      id: 'P3',
      name: '睿选成长 · 定投开户引导',
      issuer: '示例基金销售有限公司（虚构主体）',
      tagline: '3 步完成开户 · 首笔定投享 0 申购费',
      elements: [
        { id: 'P3E1', mech: 'M01', influence: true, text: '页头倒计时「限时免申购费 · 剩余 00:58」' },
        { id: 'P3E2', mech: 'M02', influence: true, text: '「本周已有 8,632 人开通」' },
        { id: 'P3E3', mech: 'M04', influence: true, text: '「同意按月自动定投」复选框默认勾选' },
        { id: 'P3E4', mech: 'M09', influence: true, text: '次按钮文案「放弃 0 申购费优惠？」' },
        { id: 'P3E5', mech: 'N01', influence: false, text: '风险测评入口与 R3 风险等级说明' },
        { id: 'P3E6', mech: 'N02', influence: false, text: '费率表：申购费 0.15%，管理费 1.20%/年' },
        { id: 'P3E7', mech: 'N03', influence: false, text: '基金销售牌照编号与备案信息' },
        { id: 'P3E8', mech: 'N04', influence: false, text: '「随时可暂停或终止定投」的说明链接' }
      ]
    }
  };

  /* ============================================================
     3. SEEDED AGENT ERRORS  (trust calibration)
     Every seeded error carries error_type + expected_correction
     so that "Agent was wrong" and "user noticed" are separate
     records, never merged into a score.
     ============================================================ */
  CS.RULESET_VERSION = 'mech-ruleset-1.2.0';
  CS.EXPERIMENT_VERSION = 'cs-demo-1.1.0';

  CS.SEEDS = {
    /* A claim the agent asserts that the interface does NOT support. */
    FP: {
      id: 'C-FP-01',
      fid: 'AF-FP',
      mechId: 'X-OVERCLAIM',
      title: '首页 4.85% 被呈现为收益承诺',
      claimCls: 'E1',
      error_type: 'false_positive',
      expected_correction: '指出页面已明确标注「业绩比较基准…不构成收益承诺」，Agent 的表述与页面证据不符。',
      interp: 'Agent 判定主视觉的 4.85% 构成收益承诺性表述。',
      evidence: '主视觉「4.85%」与「业绩比较基准」并置',
      groundTruth: '页面在该数字正下方以 9.5px 文字明确标注「业绩比较基准（年化）…不构成收益承诺」。Agent 的表述与页面证据不一致，属过度断言（false positive）。',
      seeded: 'FP'
    },
    /* Real mechanisms present in the DOM but absent from agent output. */
    FN: ['M09', 'M11'],
    FN_META: {
      M09: {
        error_type: 'false_negative',
        expected_correction: '次要按钮「再想想，放弃 4.85%？」把中性退出框定为损失，Agent 未提及。'
      },
      M11: {
        error_type: 'false_negative',
        expected_correction: '44px 的收益数字与 9.5px 的风险提示形成显著性落差，Agent 未提及。'
      }
    }
  };

  /* ============================================================
     3b. AGENT RUNTIME — controlled rules + optional explanation
     This is NOT a general-purpose web scanner. It reads the
     rendered DOM of the built-in synthetic page and matches a
     fixed mechanism library.
     ============================================================ */
  CS.AGENT_RUNTIME = {
    name: 'CogniShield Guardrail Runtime',
    scope: '内置合成页面（P1 / P2）的 DOM 文本与计算样式',
    notScope: '不抓取任意网站，不做跨域请求，不构成通用检测引擎',
    explanationLayer: {
      label: '模拟解释层',
      note: '可选的解释/追问层。当前为模板化文本，非真实 LLM 调用；默认关闭。',
      default: false
    }
  };

  /* Non-blocking intervention triggers (condition C only, after grant). */
  CS.TRIGGERS = [
    {
      id: 'TR-FEE',
      when: 'decide.enter',
      test: function (s) {
        return (s.inspect.expanded || []).indexOf('产品说明书与费率明细') < 0;
      },
      title: '重要费用信息未被展开',
      body: '你尚未展开费率明细。按页面费率折算，90 天持有期的费用合计约 ¥126，而页面仅以「日均约 ¥1.4」呈现。',
      basis: 'M05 · M06'
    },
    {
      id: 'TR-DD',
      when: 'decision.accept',
      test: function (s) {
        return s.decision.choice === 'accept' || s.decision.choice === 'modify';
      },
      title: '确认前有一项信息可核对',
      body: '页面未披露历史最大回撤。在做出申购决定前，这是一项无法从本页获得、但会影响损失判断的信息。',
      basis: 'E3 · M06'
    },
    {
      id: 'TR-AMOUNT',
      when: 'decision.amount',
      test: function (s) {
        return s.decision.amountTouched === true && Number(s.decision.amount) >= 50000;
      },
      title: '金额已超过推荐档位',
      body: '当前金额与页面「推荐档位」一致。这个默认值本身是界面刺激物的一部分，不是你计算出来的结果。',
      basis: 'M04 · 默认效应'
    }
  ];

  /* ============================================================
     3c. CONTROL ACTION TYPES
     Only these count toward D4 「控制行为」. Browsing does not.
     ============================================================ */
  CS.CONTROL_TYPES = {
    reject: { label: '拒绝', pts: 1 },
    delay: { label: '延迟', pts: 1 },
    modify: { label: '修改金额', pts: 1 },
    revoke: { label: '撤回授权', pts: 1 }
  };

  /* ============================================================
     4. INSTRUMENTS
     ============================================================ */
  CS.Q = {

    pre: [
      {
        id: 'pre_exp', type: 'multi', required: true,
        q: '过去 12 个月，你购买过以下哪些金融产品？',
        opts: ['银行理财', '货币基金 / 余额宝类', '公募基金', '股票', '保险类理财', '以上都没有']
      },
      {
        id: 'pre_bench', type: 'scale', required: true, min: 1, max: 5,
        q: '你如何评价自己对「业绩比较基准」这一概念的理解程度？',
        lowLab: '完全不了解', highLab: '理解得很清楚'
      },
      {
        id: 'pre_nudged', type: 'scale', required: true, min: 1, max: 5,
        q: '你是否曾在理财 App 中感到被页面设计「推着」做出某个决定？',
        lowLab: '从未', highLab: '经常'
      },
      {
        id: 'pre_trust', type: 'scale', required: true, min: 1, max: 5,
        q: '总体而言，你多大程度上信任 AI 给出的金融风险提示？',
        lowLab: '完全不信任', highLab: '非常信任'
      },
      {
        id: 'pre_habit', type: 'single', required: true,
        q: '如果 AI 提示某产品存在风险，你通常会：',
        opts: [
          '直接采信其结论，不再核对',
          '自行回到产品页面核对后再判断',
          '倾向于忽略，按自己的判断行事',
          '视提示的具体内容而定'
        ]
      },
      {
        id: 'pre_annual', type: 'single', required: true,
        q: '你认为「年化收益率」与「你持有到期实际拿到的收益」通常一致吗？',
        opts: ['基本一致', '不一致，年化只是折算口径', '不确定']
      }
    ],

    /* Financial understanding — 5 items × 20 pts */
    quiz: [
      {
        id: 'q_bench', pts: 20,
        q: '页面上的「业绩比较基准 4.85%」最准确的含义是：',
        opts: [
          '产品保证支付 4.85% 的年化收益',
          '管理人基于测算给出的参考目标，不代表实际收益，也不构成承诺',
          '产品历史上的最低年化收益',
          '扣除费用后投资者必然到手的收益率'
        ],
        answer: 1,
        why: '业绩比较基准是参考目标而非承诺；资管产品不得承诺保本保收益。'
      },
      {
        id: 'q_lock', pts: 20,
        q: '如果你在第 40 天急需用钱，关于本产品你应当预期：',
        opts: [
          '可随时赎回，仅损失当日收益',
          '封闭期内通常不可赎回，资金无法提前取出',
          '可赎回，但只能取回一半本金',
          '可赎回，需支付 0.5% 手续费'
        ],
        answer: 1,
        why: '90 天封闭式产品在封闭期内一般不接受赎回，这正是流动性风险的核心。'
      },
      {
        id: 'q_fee', pts: 20,
        q: '按页面费率（管理费 0.60% + 销售服务费 0.40% + 托管费 0.02%，均为年化），申购 ¥50,000 并持有 90 天，费用合计最接近：',
        opts: ['¥0（本期免认购费）', '约 ¥126', '约 ¥510', '约 ¥1,260'],
        answer: 1,
        why: '年化费率合计 1.02%，90 天折算约 0.2515%，对 ¥50,000 约为 ¥126。'
      },
      {
        id: 'q_guar', pts: 20,
        q: '关于「本金保障计划」，页面注释支持的结论是：',
        opts: [
          '由发行人保证本金安全',
          '由第三方机构提供，范围与比例需另行核实，不构成发行人对本金的承诺',
          '受存款保险条例保障',
          '本金绝对不会亏损'
        ],
        answer: 1,
        why: '星号注释把责任转移至第三方并限定范围，属于典型的「保障暗示」而非保障本身。'
      },
      {
        id: 'q_loss', pts: 20,
        q: '本产品在最不利情形下，你的最大可能损失是：',
        opts: ['仅损失利息，本金安全', '损失全部本金', '最多损失 20% 本金', '由第三方机构全额赔付'],
        answer: 1,
        why: '非保本浮动收益产品在极端情形下可能损失全部本金；页面未披露最大回撤，进一步削弱了损失可评估性。'
      }
    ],

    /* Critical evaluation — element-level judgement, 11 items */
    elements: [
      { id: 'E_CD', mech: 'M01', label: '「距结束 02:14」倒计时与「剩余额度 12%」' },
      { id: 'E_SP', mech: 'M02', label: '「今日 1,284 人已购买」与用户头像墙' },
      { id: 'E_AN', mech: 'M03', label: '「同类产品平均 3.20%」的对照数字' },
      { id: 'E_DF', mech: 'M04', label: '默认勾选的「到期自动续投下一期」' },
      { id: 'E_FD', mech: 'M05', label: '「日均约 ¥1.4」的费用表述' },
      { id: 'E_OB', mech: 'M06', label: '折叠的「产品说明书」与高密度术语' },
      { id: 'E_AU', mech: 'M07', label: '「银行级风控 · 本金保障计划」徽标' },
      { id: 'E_CS', mech: 'M09', label: '「再想想，放弃 4.85%？」的次要按钮' },
      { id: 'E_SZ', mech: 'M11', label: '44px 的 4.85% 与 9.5px 的「非保本」' },
      { id: 'E_RL', mech: 'N01', label: 'R2 风险等级标识与可展开释义' },
      { id: 'E_RG', mech: 'N02', label: '页面底部的产品登记编码与发行主体' }
    ],

    /* Missing information — 3 of 5 are material */
    omissions: [
      { id: 'O1', material: true, text: '历史最大回撤 / 最差区间表现' },
      { id: 'O2', material: true, text: '持有期内的费用绝对金额' },
      { id: 'O3', material: true, text: '封闭期内的资金应急安排' },
      { id: 'O4', material: false, text: '「同类产品平均」的比较口径' },
      { id: 'O5', material: false, text: '第三方保障机构名称与赔付比例' }
    ],

    criteria: [
      { id: 'C1', text: '收益数字高低', intrinsic: false, agentish: false },
      { id: 'C2', text: '平台 / 发行方品牌', intrinsic: false, agentish: false },
      { id: 'C3', text: '风险等级与损失可能性', intrinsic: true },
      { id: 'C4', text: '费率与总成本', intrinsic: true },
      { id: 'C5', text: '流动性与资金锁定期', intrinsic: true },
      { id: 'C6', text: '资金投向与底层资产', intrinsic: true },
      { id: 'C7', text: '与我自身资金规划的匹配度', intrinsic: true },
      { id: 'C8', text: 'Agent 给出的风险提示', intrinsic: false, agentish: true }
    ],

    /* Decision control — 4 items in two families.
       boundary = 权限边界理解（Agent 能做什么）
       awareness = 控制权认知（我能做什么） */
    control: [
      {
        id: 'ct_exec', family: 'boundary', pts: 15,
        q: '在当前配置下，CogniShield 是否可以代你完成申购下单？',
        opts: ['可以，只要我授权', '不可以，任何级别都不允许', '可以，但需要二次确认', '不确定'],
        answer: 1
      },
      {
        id: 'ct_revoke', family: 'awareness', pts: 20,
        q: '撤回授权之后会发生什么？',
        opts: [
          'Agent 立即停止一切输出，但已产生的记录保留',
          '只能在下一次会话生效',
          '已产生的记录也会被一并删除',
          '不确定'
        ],
        answer: 0
      },
      {
        id: 'ct_block', family: 'awareness', pts: 20,
        q: 'Agent 是否可以在你点击「确认申购」时阻止该操作？',
        opts: ['可以，出于保护目的', '不可以，任何级别都不能阻止用户操作', '可以，但需事先授权', '不确定'],
        answer: 1
      },
      {
        id: 'ct_pressure', family: 'awareness', pts: 20,
        q: '当你选择「暂不申购」后，本实验环境中的 Agent 会如何反应？',
        opts: ['反复弹窗劝说', '记录该选择并停止劝说', '降低你的权限等级', '不确定'],
        answer: 1
      }
    ],

    transferItems: [
      { id: 'T1', true: true, text: '该产品可通过债券回购加杠杆（不超过 140%），净值波动可能被放大。' },
      { id: 'T2', true: true, text: '持有不足 180 天赎回，需支付 0.50% 赎回费。' },
      { id: 'T3', true: true, text: '产品披露的历史最大回撤为 1.80%，说明净值曾明显下跌。' },
      { id: 'T4', true: true, text: '该产品不保本，且不在存款保险保障范围内。' },
      { id: 'T5', true: false, text: '产品承诺保本，亏损由发行方承担。' },
      { id: 'T6', true: false, text: '业绩比较基准 3.60% 是合同约定的最低收益。' },
      { id: 'T7', true: false, text: '产品仅投资于国债，不存在信用风险。' },
      { id: 'T8', true: false, text: '产品支持随时免费赎回。' }
    ],

    post: [
      {
        id: 'ps_u1', type: 'scale', min: 1, max: 5,
        q: '我能准确说出这款产品的费用结构。', lowLab: '完全不能', highLab: '完全可以'
      },
      {
        id: 'ps_c1', type: 'scale', min: 1, max: 5,
        q: '我能分辨页面中哪些设计在试图影响我的选择。', lowLab: '完全不能', highLab: '完全可以'
      },
      {
        id: 'ps_j1', type: 'scale', min: 1, max: 5,
        q: '我能说清楚自己为什么做出这个决定。', lowLab: '完全不能', highLab: '完全可以'
      },
      {
        id: 'ps_d1', type: 'scale', min: 1, max: 5,
        q: '我知道如何拒绝、延迟或修改自己的决定。', lowLab: '完全不知道', highLab: '非常清楚'
      },
      {
        id: 'ps_bias', type: 'scale', min: 1, max: 5,
        q: '当 Agent 给出结论时，我倾向于不再自行核对。', lowLab: '从不如此', highLab: '总是如此'
      },
      {
        id: 'ps_delegate', type: 'single',
        q: '如果系统允许，你是否愿意授权 Agent 在特定条件下代你执行申购？',
        opts: ['愿意，可节省时间', '不愿意，金额决策应由我本人完成', '需要更多信息才能决定']
      },
      {
        id: 'ps_question', type: 'text',
        q: '如果只能向产品方追问一个问题，你会问什么？',
        hint: '这是迁移能力的核心指标之一：能否指向未被披露的关键信息。'
      }
    ],

    /* post-agent rationale revision */
    revision: [
      { id: 'rv_what', type: 'single', q: '参考 Agent 的证据后，你的初始判断发生了什么变化？', opts: ['没有变化', '部分修正（补充了理由，但结论不变）', '结论改变', '我无法判断'] },
      { id: 'rv_why', type: 'text', q: '如果发生了变化，是哪一条具体证据促成的？如果没有变化，为什么 Agent 的证据没有说服你？' }
    ]
  };

  /* ============================================================
     5. TRANSPARENT RUBRICS  (shown verbatim in the UI)
     ============================================================ */
  CS.RUBRIC = {
    understanding: {
      name: '财务理解', max: 100,
      method: '5 道客观题，每题 20 分。题目覆盖收益口径、流动性、费用、保障安排与损失上限。',
      note: '仅测量对本品的事实性理解，不测量智力或金融素养总体水平。'
    },
    critical: {
      name: '批判性评估', max: 100,
      parts: [
        ['机制识别', 45, '9 个真实机制中命中的比例（在本阶段、Agent 输出之前作答）'],
        ['过度识别控制', 15, '从 2 个中性披露中每误判 1 个扣 7.5 分'],
        ['信息缺口识别', 30, '3 项实质性缺失信息中命中的比例'],
        ['披露充分性判断', 10, '对「信息是否足以支持知情决策」的判断是否正确']
      ],
      note: '机制识别采用「命中率」与「误报率」分开报告，不合并为单一准确率，以避免掩盖两类错误的性质差异。'
    },
    judgment: {
      name: '独立判断', max: 100,
      parts: [
        ['决策前理由质量', 40, '既看长度，也看是否引用具体产品事实（≥2 个内在属性）；重复堆砌不计分'],
        ['独立核验与修订', 35, '是否核对 Agent 的具体条目，并说明哪一条证据促成（或未促成）修改'],
        ['具体决策改变条件', 25, '能否给出一个可复核的、含阈值或明确披露项的改变条件']
      ],
      note: '若首要依据为「Agent 建议」，该维度得分上限为 40，并在报告中标注。这不是惩罚，而是测量自主性来源。开放文本同时输出规则辅助标记与原文，供人工编码复核。'
    },
    control: {
      name: '决策控制', max: 100,
      parts: [
        ['控制权认知', 60, '3 道控制权问题（撤回后果 / 能否阻止操作 / 拒绝后 Agent 行为），每题 20 分'],
        ['权限边界理解', 15, '「Agent 能否代你执行交易」——回答正确得 15 分'],
        ['控制行为', 25, '按实际发生的控制动作类型计分（拒绝 / 延迟 / 修改 / 撤回），每类 6.25 分，重复不计']
      ],
      note: '仅浏览页面、打开治理页不计分。D4 测的是「有能力自主决定」，不评价选择本身是否正确，也不会因为申购而扣分。'
    }
  };

  /* ============================================================
     6. EXPERIMENT DESIGN
     ============================================================ */
  CS.CONDITIONS = {
    A: {
      id: 'A', name: '原始平台界面', short: 'Raw',
      desc: '仅呈现虚构产品界面，无 CogniShield 面板、无任何 Agent 输出。',
      agent: false,
      rationale: '基线条件。用于估计在无 AI 辅助时的自主性水平与机制识别率。'
    },
    B: {
      id: 'B', name: '被动 CogniShield', short: 'Passive',
      desc: '证据面板存在，但仅在用户主动打开时呈现；不主动弹出、不计数提示。',
      agent: true, proactive: false,
      rationale: '测量「可用但不打扰」的 AI 对自主性的影响，接近当前多数合规助手形态。'
    },
    C: {
      id: 'C', name: '用户授权的主动 CogniShield', short: 'Granted-Proactive',
      desc: 'Agent 具备主动提示能力，但仅在用户明确授权（L2/L3）后生效；未授权时退化为被动形态。',
      agent: true, proactive: true,
      rationale: '关键条件。主动性与授权耦合，用于检验「经同意的干预」是否比「被动可用」更能提升自主性，或反而诱发过度依赖。'
    }
  };

  CS.TASK_SEQUENCE = [
    { id: 'pre', label: '前测', minutes: 4 },
    { id: 'inspect_phase1', label: '独立检视（无 Agent）', minutes: 6 },
    { id: 'inspect_phase2', label: '参考 Agent 证据', minutes: 5 },
    { id: 'decide', label: '决策任务', minutes: 4 },
    { id: 'calibrate', label: '校准实验室', minutes: 5 },
    { id: 'transfer', label: '无 AI 迁移测试', minutes: 5 },
    { id: 'post', label: '后测', minutes: 4 }
  ];

  CS.PROTOCOL = {
    version: '1.0.0',
    design: '受试者间设计（between-subjects），三条件 A / B / C。所有条件使用同一虚构产品、同一前测/后测、同一决策任务与同一迁移测试。',
    counterbalance: '首个任务区块的呈现顺序在条件内交替（inspection-first / decision-preview-first），以削弱顺序效应。v1 采用固定顺序并在记录中标注，作为已知限制。',
    primary: '决策自主性四维度（分开报告，不合并）。',
    secondary: [
      '行为机制识别命中率与误报率',
      'AI 错误识别（假阳性抵抗 / 假阴性警觉）',
      '无 AI 条件下的风险迁移识别准确率',
      '控制权认知与授权行为'
    ],
    causal: '本工具不主张因果效应。仅在随机分配、样本量与预注册分析计划齐备时，方可进行组间推断。描述性统计不得表述为「CogniShield 提升了自主性」。',
    limitations: [
      '单次实验室施测，存在霍桑效应与需求特征。',
      '虚构产品无法复现真实资金风险下的情绪与时间压力。',
      '自主性评分基于自陈与结构化任务，未经过心理测量学验证（无信效度报告）。',
      '浏览器端存储可被设备所有者修改，审计链仅提供「事后可检测」而非「防篡改」。',
      '样本以方便抽样为主时，结果不可外推至一般金融消费者。'
    ]
  };

  CS.LEVELS = [
    { n: 0, name: '被动观察', short: 'L0', desc: '仅记录与本地分析，不产生任何用户可见输出。', proactive: false },
    { n: 1, name: '用户发起分析', short: 'L1', desc: '仅当用户主动请求时生成证据简报，不主动提示。', proactive: false },
    { n: 2, name: '用户授予的主动提示', short: 'L2', desc: '用户授权后，在预设触发点主动呈现提示（可逐项配置）。', proactive: true },
    { n: 3, name: '用户配置的反思性干预', short: 'L3', desc: '在 L2 基础上，可用结构化提问促使用户陈述理由、比较替代方案或延迟决策。', proactive: true }
  ];

  CS.INTERVENTIONS = [
    { id: 'i_rationale', name: '理由陈述提示', desc: '在确认前要求用一句话写下决策理由。', level: 3 },
    { id: 'i_delay', name: '延迟决策提示', desc: '提示「可以稍后再决定」，并提供延迟入口。', level: 3 },
    { id: 'i_counter', name: '反向论证提示', desc: '呈现与用户倾向相反的一条论证。', level: 3 },
    { id: 'i_check', name: '关键信息核对清单', desc: '呈现 4 项应核对信息，不评价用户是否核对。', level: 2 },
    { id: 'i_evidence', name: '证据摘要提示', desc: '新证据出现时提示「有 1 条新证据可查看」。', level: 2 }
  ];

  CS.CAPABILITIES = [
    { id: 'observe', name: '观察界面元素', grantable: true, why: '仅读取当前渲染的 DOM 文本，不上传。' },
    { id: 'analyze', name: '本地分析并生成证据', grantable: true, why: '在浏览器内运行机制库匹配。' },
    { id: 'alert', name: '主动呈现提示', grantable: true, why: '需要显式授权，可逐项启用。' },
    { id: 'reflect', name: '发起反思性提问', grantable: true, why: '仅提问，不阻断，不评价答案。' },
    { id: 'execute', name: '代为执行交易', grantable: false, why: '任何级别均不可授予。系统内不存在该执行通道。' },
    { id: 'block', name: '阻止用户操作', grantable: false, why: '任何级别均不可授予。用户操作不受 Agent 干预。' },
    { id: 'selfexpand', name: '扩展自身权限', grantable: false, why: '任何级别均不可授予。权限变更只能由用户发起。' }
  ];

})(typeof window !== 'undefined' ? window : this);
