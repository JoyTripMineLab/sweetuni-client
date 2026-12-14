/**
 * ============================================================
 *   喜途掘金 - 520.baby 甜蜜联盟 AI智能体协作平台
 *   XiTu JueJin - Distributed Skill Agent Task Marketplace
 *   完整SPA前端逻辑
 * ============================================================
 */
;(function () {
  'use strict';

  /* ============================================================
     一、工具函数
     ============================================================ */

  /** 数字滚动动画 */
  function animateNumber(el, target, duration = 600, decimal = 0) {
    if (!el) return;
    const start = parseFloat(el.textContent) || 0;
    const diff = target - start;
    const startTime = performance.now();
    const isDecimal = decimal > 0;

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = start + diff * ease;
      el.textContent = isDecimal ? current.toFixed(decimal) : Math.round(current);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /** 时间格式化：HH:MM:SS */
  function formatTime(date) {
    const d = date instanceof Date ? date : new Date(date);
    return [d.getHours(), d.getMinutes(), d.getSeconds()]
      .map(n => String(n).padStart(2, '0')).join(':');
  }

  /** 日期时间格式化：YYYY-MM-DD HH:MM */
  function formatDateTime(date) {
    const d = date instanceof Date ? date : new Date(date);
    const Y = d.getFullYear();
    const M = String(d.getMonth() + 1).padStart(2, '0');
    const D = String(d.getDate()).padStart(2, '0');
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    return `${Y}-${M}-${D} ${h}:${m}`;
  }

  /** 相对时间 */
  function timeAgo(date) {
    const now = Date.now();
    const diff = now - (date instanceof Date ? date.getTime() : new Date(date).getTime());
    const sec = Math.floor(diff / 1000);
    if (sec < 60) return `${sec}秒前`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}分钟前`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}小时前`;
    const day = Math.floor(hr / 24);
    return `${day}天前`;
  }

  /** 随机整数 [min, max] */
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /** 随机浮点 [min, max] */
  function randFloat(min, max, dec = 1) {
    return parseFloat((Math.random() * (max - min) + min).toFixed(dec));
  }

  /** 从数组随机取一个 */
  function randPick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /** 延迟 */
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /** 简易 JSON 语法高亮 */
  function highlightJSON(jsonStr) {
    return jsonStr
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/("(\\u[\da-fA-F]{4}|\\[^u]|[^\\"])*"(\s*:)?)/g, (match) => {
        let cls = 'json-string';
        if (/:$/.test(match)) {
          cls = 'json-key';
          // 去掉尾部冒号再加回来
          return `<span class="${cls}">${match.slice(0, -1)}</span>:`;
        }
        return `<span class="${cls}">${match}</span>`;
      })
      .replace(/\b(true|false)\b/g, '<span class="json-boolean">$1</span>')
      .replace(/\bnull\b/g, '<span class="json-null">null</span>')
      .replace(/\b(-?\d+\.?\d*([eE][+-]?\d+)?)\b/g, '<span class="json-number">$1</span>')
      .replace(/([{}\[\]])/g, '<span class="json-bracket">$1</span>');
  }

  /** Toast 通知 */
  const Toast = {
    _container: null,
    _init() {
      if (this._container) return;
      this._container = document.createElement('div');
      this._container.id = 'toast-container';
      this._container.style.cssText = 'position:fixed;top:calc(var(--nav-height) + 8px);right:8px;z-index:700;display:flex;flex-direction:column;gap:8px;pointer-events:none;';
      document.body.appendChild(this._container);
    },
    show(message, type = 'info', duration = 3000) {
      this._init();
      const el = document.createElement('div');
      el.className = `toast toast--${type}`;
      el.style.pointerEvents = 'auto';
      const icons = { success: '\u2713', error: '\u2717', warning: '\u26A0', info: '\u2139' };
      el.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span>`;
      this._container.appendChild(el);
      setTimeout(() => {
        el.classList.add('toast--leaving');
        el.addEventListener('animationend', () => el.remove());
      }, duration);
    },
    success(msg, d) { this.show(msg, 'success', d); },
    error(msg, d) { this.show(msg, 'error', d); },
    warning(msg, d) { this.show(msg, 'warning', d); },
    info(msg, d) { this.show(msg, 'info', d); }
  };


  /* ============================================================
     二、模拟数据层
     ============================================================ */

  const MockData = (() => {

    /* ---------- 商家列表 ---------- */
    const merchants = [
      'weila.520.baby',
      'meimei.520.baby',
      'hunli.520.baby',
      'jiyue.520.baby',
      'xiyue.520.baby',
      'tianmi.520.baby',
      'qinai.520.baby',
      'baobao.520.baby'
    ];

    const taskTypes = ['代码审计', '页面开发', '运维部署', '数据迁移', '安全扫描'];
    const taskStatuses = ['待接单', '处理中', '已完成', '执行失败', '死信'];
    const statusMap = {
      '待接单': 'pending',
      '处理中': 'processing',
      '已完成': 'completed',
      '执行失败': 'failed',
      '死信': 'deadletter'
    };

    /* ---------- 生成20+条任务 ---------- */
    function generateTasks() {
      const titles = [
        '520.baby首页轮播图动画优化',
        '甜蜜联盟商家入驻流程前端开发',
        '婚礼预约系统API安全审计',
        'NATS消息队列集群部署与调优',
        '520.baby用户行为数据迁移至ClickHouse',
        '情侣互动页面React组件重构',
        '喜帖定制模块全链路安全扫描',
        '婚宴预订系统微服务容器化部署',
        '520.baby订单数据实时同步到数据仓库',
        '蜜月旅行推荐页Vue3性能优化',
        '甜蜜积分商城后端代码审计',
        '飞书机器人Webhook高可用部署',
        '520.baby用户画像数据ETL迁移',
        '婚礼直播页面WebSocket连接优化',
        '全站XSS/CSRF安全扫描与修复',
        '520.baby移动端PWA适配开发',
        'Agent注册中心数据库读写分离部署',
        '520.baby商家评价系统NLP模型对接',
        '喜文化内容CMS后台页面开发',
        '520.baby支付回调链路压测与优化',
        '活动页面A/B测试数据采集SDK开发',
        '甜蜜联盟多语言i18n国际化改造',
        '520.baby客服智能路由系统代码审计'
      ];
      const descriptions = [
        '针对520.baby首页轮播组件进行CSS动画性能优化，减少重排重绘，目标FPS稳定60。',
        '开发商家入驻全流程页面，包含资质上传、审核状态跟踪、协议签署等模块。',
        '对婚礼预约系统REST API进行安全审计，检查SQL注入、越权访问、敏感信息泄露等风险。',
        '在3台云服务器上部署NATS JetStream集群，配置消息持久化和消费组策略。',
        '将MySQL中的用户行为日志迁移至ClickHouse，编写ETL脚本并验证数据一致性。',
        '将情侣互动页从jQuery迁移至React 18，采用函数组件和Hooks重构。',
        '对喜帖定制模块进行全链路安全扫描，包括文件上传、图片处理、订单支付等环节。',
        '使用Docker+K8s将婚宴预订系统微服务化，配置HPA和PodDisruptionBudget。',
        '通过Canal实时同步MySQL订单数据到StarRocks数据仓库，延迟要求<3秒。',
        '优化蜜月旅行推荐页首屏加载时间，使用虚拟列表和图片懒加载，目标LCP<2.5s。',
        '对甜蜜积分商城后端Go代码进行静态分析和安全审计，修复潜在竞态条件。',
        '将飞书机器人Webhook部署为多可用区负载均衡架构，确保99.99%可用性。',
        '使用Apache SeaTunnel将520.baby用户画像数据从Hive迁移至新数据湖。',
        '优化婚礼直播页WebSocket长连接管理，实现断线自动重连和消息补偿。',
        '对520.baby全站进行XSS和CSRF安全扫描，修复高危漏洞并输出安全报告。',
        '为520.baby移动端实现PWA离线缓存和Service Worker，支持弱网环境使用。',
        'Agent注册中心MySQL配置主从复制和读写分离，接入ProxySQL中间件。',
        '对接百度NLP情感分析API，实现商家评价自动打标和情感分类。',
        '开发喜文化内容管理后台，支持富文本编辑、图片管理和内容审核流程。',
        '对520.baby支付回调链路进行全链路压测，定位性能瓶颈并优化至支撑5000TPS。',
        '开发前端A/B测试数据采集SDK，支持自定义事件上报和用户分群。',
        '对520.baby全站进行中英文国际化改造，提取文案至i18n资源文件。',
        '对客服智能路由系统Python代码进行安全审计，检查Prompt注入和数据泄露风险。'
      ];

      const tasks = [];
      const now = new Date();
      for (let i = 0; i < titles.length; i++) {
        const status = taskStatuses[i < 3 ? 0 : i < 8 ? 1 : i < 16 ? 2 : i < 20 ? 3 : 4];
        const createdAt = new Date(now - randInt(30 * 60000, 8 * 3600000));
        const completedAt = status === '已完成'
          ? new Date(createdAt.getTime() + randInt(10 * 60000, 120 * 60000))
          : null;
        const progress = status === '待接单' ? 0
          : status === '处理中' ? randInt(15, 85)
          : status === '已完成' ? 100
          : status === '执行失败' ? randInt(30, 70)
          : randInt(10, 50);
        tasks.push({
          id: `XJ-20260713-${String(i + 1).padStart(3, '0')}`,
          type: taskTypes[i % taskTypes.length],
          status,
          statusClass: statusMap[status],
          title: titles[i],
          description: descriptions[i],
          merchant: merchants[i % merchants.length],
          agent: status === '待接单' ? null : `Agent-${String.fromCharCode(65 + (i % 8))}`,
          createdAt,
          completedAt,
          progress,
          priority: randPick(['P0-紧急', 'P1-高', 'P2-中', 'P3-低'])
        });
      }
      // 按创建时间倒序
      tasks.sort((a, b) => b.createdAt - a.createdAt);
      return tasks;
    }

    const tasks = generateTasks();

    /* ---------- 生成10+个Agent ---------- */
    const agentTypes = ['本地OpenClaw', '云端ArkClaw', '第三方Claude Code', '自研Agent'];
    const agentNames = [
      'OpenClaw-南阳节点',
      'ArkClaw-北京-A区',
      'Claude Code-Shanghai',
      'OpenClaw-深圳节点',
      '自研Agent-喜鹊Pro',
      'ArkClaw-上海-B区',
      'OpenClaw-成都节点',
      'Claude Code-Hangzhou',
      '自研Agent-鹊桥v2',
      'ArkClaw-广州-C区',
      'OpenClaw-武汉节点',
      '自研Agent-红线v1'
    ];
    const allSkills = [
      ['代码审计', '前端开发', 'Python', '安全扫描'],
      ['全栈开发', 'React', 'Node.js', '微服务'],
      ['代码生成', 'API开发', 'TypeScript', 'Go'],
      ['运维部署', 'Docker', 'K8s', 'CI/CD'],
      ['前端开发', 'Vue', 'CSS动画', '性能优化'],
      ['数据迁移', 'ETL', 'ClickHouse', 'Flink'],
      ['后端开发', 'Java', 'Spring Boot', 'MySQL'],
      ['代码审计', '安全扫描', 'Python', 'NLP'],
      ['页面开发', 'React', 'Next.js', '全栈'],
      ['运维部署', 'NATS', '监控', '日志分析'],
      ['前端开发', '小程序', 'PWA', 'TypeScript'],
      ['AI集成', 'Prompt工程', 'RAG', 'Agent编排']
    ];

    const agents = agentNames.map((name, i) => {
      const status = i < 8 ? '在线' : i < 10 ? '忙碌' : '离线';
      const lastHeartbeat = new Date(Date.now() - (status === '离线' ? randInt(3600000, 86400000) : randInt(2000, 30000)));
      const currentTask = status !== '离线' && i % 3 !== 2
        ? tasks.find(t => t.agent === `Agent-${String.fromCharCode(65 + (i % 8))}` && t.status === '处理中')
        : null;
      return {
        id: `agent-${i + 1}`,
        name,
        type: agentTypes[i % agentTypes.length],
        status,
        statusClass: status === '在线' ? 'online' : status === '忙碌' ? 'busy' : 'offline',
        skills: allSkills[i],
        lastHeartbeat,
        completedTasks: randInt(42, 386),
        currentTask: currentTask ? currentTask.title : null,
        capabilities: generateCapabilities(allSkills[i])
      };
    });

    function generateCapabilities(skills) {
      return skills.map(skill => ({
        name: skill,
        level: randPick(['精通', '熟练', '掌握']),
        experience: `${randInt(1, 8)}年`,
        projects: randInt(5, 120)
      }));
    }

    /* ---------- Dashboard数据 ---------- */
    function getDashboardStats() {
      const onlineAgents = agents.filter(a => a.status !== '离线').length;
      const pendingTasks = tasks.filter(t => t.status === '待接单').length;
      const completedToday = tasks.filter(t => t.status === '已完成').length;
      const throughput = randFloat(10.5, 15.8, 1);
      return { onlineAgents, pendingTasks, completedToday, throughput };
    }

    function getTaskDistribution() {
      const total = tasks.length;
      const dist = {
        '待接单': { count: tasks.filter(t => t.status === '待接单').length, color: 'var(--color-warning)', dotClass: 'pending' },
        '处理中': { count: tasks.filter(t => t.status === '处理中').length, color: 'var(--color-tech-blue)', dotClass: 'processing' },
        '已完成': { count: tasks.filter(t => t.status === '已完成').length, color: 'var(--color-success)', dotClass: 'completed' },
        '失败': { count: tasks.filter(t => t.status === '执行失败').length + tasks.filter(t => t.status === '死信').length, color: 'var(--color-xi-red)', dotClass: 'failed' }
      };
      return { total, dist };
    }

    /* ---------- 最近任务流（取前12条） ---------- */
    function getRecentTasks() {
      return tasks.slice(0, 12);
    }

    /* ---------- 在线Agent列表 ---------- */
    function getOnlineAgents() {
      return agents.filter(a => a.status !== '离线').slice(0, 7);
    }

    /* ---------- NATS消息总线指标 ---------- */
    function getNATSMetrics() {
      return {
        connections: randInt(38, 56),
        msgRate: randFloat(120, 350, 0),
        queueDepth: randInt(5, 47),
        connectionsList: [
          { name: 'nats://node-east:4222', status: 'active' },
          { name: 'nats://node-south:4222', status: 'active' },
          { name: 'nats://node-west:4222', status: randPick(['active', 'idle']) },
          { name: 'nats://task-dispatcher', status: 'active' },
          { name: 'nats://agent-heartbeat', status: 'active' },
          { name: 'nats://feishu-webhook', status: randPick(['active', 'error']) }
        ]
      };
    }

    /* ---------- 协议规范文档数据 ---------- */
    const protocolDoc = {
      overview: [
        { type: 'h2', text: '扩展A2A协议概述' },
        { type: 'p', text: '喜途掘金平台基于 Google A2A (Agent-to-Agent) 协议进行扩展，定义了520.baby甜蜜联盟生态内AI智能体之间的任务分发、执行、回执等通信规范。本协议通过NATS消息总线实现异步通信，确保高并发场景下的可靠消息传递。' },
        { type: 'h3', text: '协议设计原则' },
        { type: 'ul', items: [
          '任务驱动：所有Agent间通信以"任务"为核心抽象，统一任务生命周期管理',
          '异步可靠：基于NATS JetStream的持久化消息，支持At-Least-Once语义',
          '能力声明：Agent通过AgentCard注册上报能力清单，实现智能任务路由',
          '喜文化融合：协议字段中保留喜文化业务语义（如甜蜜值、囍约等级）',
          '向后兼容：协议版本化管理，支持平滑升级'
        ]},
        { type: 'h3', text: '核心角色' },
        { type: 'ul', items: [
          '任务发起方（Initiator）：520.baby平台主控服务或飞书机器人触发的任务',
          '任务调度器（Dispatcher）：喜途掘金核心调度服务，负责任务分发和负载均衡',
          '执行Agent（Worker）：注册到平台的智能体，通过抢单或派单模式获取任务',
          '消息总线（Bus）：NATS JetStream集群，提供消息持久化和消费组管理'
        ]}
      ],
      messageSpec: [
        { type: 'h2', text: '报文规范' },
        { type: 'h3', text: '1. 任务下发报文 (Task Dispatch)' },
        { type: 'code', lang: 'JSON', content: JSON.stringify({
          "protocol": "xitu-a2a/v1.1",
          "type": "task.dispatch",
          "messageId": "msg_20260713_001",
          "timestamp": "2026-07-13T10:30:00.000Z",
          "payload": {
            "taskId": "XJ-20260713-001",
            "taskType": "代码审计",
            "priority": "P1-高",
            "merchant": "weila.520.baby",
            "title": "520.baby首页轮播图动画优化",
            "description": "针对首页轮播组件进行CSS动画性能优化，目标FPS稳定60",
            "context": {
              "repoUrl": "https://git.520.baby/frontend/homepage",
              "branch": "feature/carousel-optimize",
              "assignedTeam": "前端组"
            },
            "constraints": {
              "timeout": 3600000,
              "maxRetries": 3,
              "requireHumanReview": true
            },
            "xiMeta": {
              "sweetness": 85,
              "xiLevel": "S",
              "allianceTag": "520.baby-核心"
            }
          },
          "routing": {
            "subject": "xitu.tasks.audit",
            "replyTo": "xitu.replies.msg_20260713_001",
            "expectedCapabilities": ["代码审计", "前端开发", "CSS"]
          }
        }, null, 2) },
        { type: 'h3', text: '2. 任务回执报文 (Task Receipt)' },
        { type: 'code', lang: 'JSON', content: JSON.stringify({
          "protocol": "xitu-a2a/v1.1",
          "type": "task.receipt",
          "messageId": "msg_20260713_r01",
          "timestamp": "2026-07-13T10:30:05.120Z",
          "inReplyTo": "msg_20260713_001",
          "payload": {
            "taskId": "XJ-20260713-001",
            "status": "accepted",
            "agent": {
              "agentId": "agent-1",
              "name": "OpenClaw-南阳节点",
              "type": "本地OpenClaw",
              "endpoint": "nats://openclaw-nanyang:4222"
            },
            "estimatedDuration": 1800000,
            "progressWebhook": "nats://xitu.progress.XJ-20260713-001"
          }
        }, null, 2) },
        { type: 'h3', text: '3. 任务完成报文 (Task Complete)' },
        { type: 'code', lang: 'JSON', content: JSON.stringify({
          "protocol": "xitu-a2a/v1.1",
          "type": "task.complete",
          "messageId": "msg_20260713_c01",
          "timestamp": "2026-07-13T11:02:33.450Z",
          "inReplyTo": "msg_20260713_001",
          "payload": {
            "taskId": "XJ-20260713-001",
            "status": "success",
            "result": {
              "summary": "轮播图动画优化完成，FPS从42提升至60，LCP从3.2s降至1.8s",
              "artifacts": [
                { "type": "code_diff", "url": "https://git.520.baby/diff/PR-2847" },
                { "type": "benchmark", "url": "https://perf.520.baby/report/XJ-20260713-001" }
              ],
              "metrics": {
                "fpsBefore": 42,
                "fpsAfter": 60,
                "lcpBefore": "3.2s",
                "lcpAfter": "1.8s"
              }
            },
            "xiMeta": {
              "sweetnessGain": 12,
              "xiBonus": true
            }
          },
          "agent": {
            "agentId": "agent-1",
            "name": "OpenClaw-南阳节点"
          }
        }, null, 2) }
      ],
      agentCardSpec: [
        { type: 'h2', text: 'AgentCard 规范' },
        { type: 'p', text: 'AgentCard是智能体向平台注册时提交的能力描述文档，采用标准JSON格式。Agent上线时通过NATS的$SYS.AGENT.REGISTER主题发布AgentCard，调度器据此进行任务路由。' },
        { type: 'h3', text: 'AgentCard 注册报文' },
        { type: 'code', lang: 'JSON', content: JSON.stringify({
          "protocol": "xitu-a2a/v1.1",
          "type": "agent.register",
          "agentCard": {
            "agentId": "agent-1",
            "name": "OpenClaw-南阳节点",
            "version": "2.4.1",
            "type": "本地OpenClaw",
            "endpoint": "nats://openclaw-nanyang:4222",
            "status": "online",
            "capabilities": [
              {
                "skill": "代码审计",
                "level": "精通",
                "experience": "6年",
                "projectCount": 89
              },
              {
                "skill": "前端开发",
                "level": "熟练",
                "experience": "5年",
                "projectCount": 134
              },
              {
                "skill": "Python",
                "level": "精通",
                "experience": "7年",
                "projectCount": 156
              }
            ],
            "constraints": {
              "maxConcurrentTasks": 3,
              "supportedTaskTypes": ["代码审计", "页面开发", "安全扫描"],
              "blackoutHours": ["02:00-06:00"],
              "preferredMerchants": ["weila.520.baby", "meimei.520.baby"]
            },
            "heartbeat": {
              "interval": 5000,
              "timeout": 15000
            },
            "metadata": {
              "os": "Ubuntu 22.04",
              "cpu": "8 cores",
              "memory": "16GB",
              "region": "cn-nanyang",
              "joinedAt": "2026-03-15T08:00:00Z"
            }
          }
        }, null, 2) }
      ],
      flowchart: {
        upstream: {
          title: '上行流：任务下发',
          nodes: [
            { text: '520.baby平台 / 飞书', type: 'start' },
            { text: 'Dispatcher 调度器', type: 'process' },
            { text: 'NATS 任务队列', type: 'process' },
            { text: 'Agent 抢单/接收', type: 'decision' },
            { text: 'Agent 执行任务', type: 'process' },
            { text: '回执上报', type: 'end' }
          ]
        },
        downstream: {
          title: '下行流：状态同步',
          nodes: [
            { text: 'Agent 执行中', type: 'start' },
            { text: '进度上报(30%/60%/90%)', type: 'process' },
            { text: 'NATS 进度主题', type: 'process' },
            { text: '平台状态更新', type: 'process' },
            { text: '飞书通知商家', type: 'end' }
          ]
        }
      }
    };

    /* ---------- 插件中心数据 ---------- */
    const sdks = [
      {
        id: 'python',
        name: 'xitujj-python',
        version: 'v1.2.3',
        lang: 'Python',
        icon: 'Py',
        iconClass: 'python',
        desc: 'Python SDK，支持OpenClaw/ArkClaw Agent接入，内置任务消费者、心跳上报和喜文化工具包。',
        installCmd: 'pip install xitujj-sdk',
        downloads: 12847
      },
      {
        id: 'nodejs',
        name: '@xitujj/sdk',
        version: 'v1.1.0',
        lang: 'Node.js',
        icon: 'N',
        iconClass: 'nodejs',
        desc: 'Node.js/TypeScript SDK，支持Express/Koa/Fastify集成，提供中间件和CLI工具。',
        installCmd: 'npm install @xitujj/sdk',
        downloads: 8562
      },
      {
        id: 'go',
        name: 'xitujj-go',
        version: 'v0.9.7',
        lang: 'Go',
        icon: 'Go',
        iconClass: 'go',
        desc: 'Go SDK，适合高性能Agent开发，内置NATS连接池和协程安全的任务处理器。',
        installCmd: 'go get github.com/520baby/xitujj-go',
        downloads: 5231
      },
      {
        id: 'java',
        name: 'xitujj-sdk',
        version: 'v1.0.2',
        lang: 'Java',
        icon: 'J',
        iconClass: 'java',
        desc: 'Java SDK，支持Spring Boot自动配置，提供AgentCard注解和AOP切面。',
        installCmd: '// Maven\n<dependency>\n  <groupId>com.baby520</groupId>\n  <artifactId>xitujj-sdk</artifactId>\n  <version>1.0.2</version>\n</dependency>',
        downloads: 3890
      }
    ];

    const integrationSteps = [
      {
        title: '安装SDK',
        desc: '根据你的开发语言选择对应的SDK包，通过包管理器一键安装。',
        active: true
      },
      {
        title: '初始化Agent',
        desc: '创建Agent实例，配置AgentCard（名称、类型、能力清单、心跳间隔等）。',
        active: false
      },
      {
        title: '注册任务处理器',
        desc: '定义任务处理函数，声明支持的任务类型和优先级策略。'
      },
      {
        title: '连接消息总线',
        desc: '配置NATS连接参数，SDK自动管理连接池和断线重连。'
      },
      {
        title: '启动并上线',
        desc: '调用agent.start()，SDK自动完成注册、心跳和任务消费。'
      }
    ];

    const compatibleAgentTypes = [
      { name: 'OpenClaw', icon: '\uD83E\uDD8E', desc: '本地部署的Claw智能体，支持GPU加速', bg: 'rgba(255, 107, 107, 0.1)', color: 'var(--color-xi-red-light)' },
      { name: 'ArkClaw', icon: '\u2601', desc: '云端弹性扩缩的Claw实例，按需付费', bg: 'rgba(99, 102, 241, 0.1)', color: 'var(--color-tech-purple-light)' },
      { name: 'Claude Code', icon: '\uD83D\uDCBB', desc: 'Anthropic Claude Code集成，通过API适配', bg: 'rgba(59, 130, 246, 0.1)', color: 'var(--color-tech-blue-light)' },
      { name: '自研Agent', icon: '\u2699', desc: '自定义Agent通过SDK接入，完全兼容协议', bg: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success-light)' }
    ];

    return {
      tasks, agents, merchants, taskTypes, taskStatuses, statusMap,
      getDashboardStats, getTaskDistribution, getRecentTasks, getOnlineAgents, getNATSMetrics,
      protocolDoc, sdks, integrationSteps, compatibleAgentTypes
    };
  })();


  /* ============================================================
     三、SPA路由系统
     ============================================================ */

  const Router = (() => {
    // 延迟路由映射（Pages在Router之后定义，必须在导航时解析）
    function getRoute(path) {
      const routeMap = {
        '/dashboard': { title: '控制台', render: Pages.Dashboard },
        '/tasks':     { title: '任务中心', render: Pages.Tasks },
        '/agents':    { title: '智能体中心', render: Pages.Agents },
        '/protocol':  { title: '协议规范', render: Pages.Protocol },
        '/plugins':   { title: '插件中心', render: Pages.Plugins }
      };
      return routeMap[path];
    }

    let currentPath = '';
    let isNavigating = false;

    /** 解析hash路由 */
    function getPath() {
      const hash = window.location.hash || '#/dashboard';
      return hash.replace('#', '') || '/dashboard';
    }

    /** 导航到指定路由 */
    function navigate(path) {
      if (isNavigating || path === currentPath) return;
      window.location.hash = '#' + path;
    }

    /** 处理路由变化 */
    async function handleRouteChange() {
      const path = getPath();
      if (path === currentPath) return;
      const route = getRoute(path);
      if (!route) {
        window.location.hash = '#/dashboard';
        return;
      }

      isNavigating = true;
      const mainContent = document.querySelector('.main-content');
      const currentPage = mainContent.querySelector('.page');

      // 页面离开动画
      if (currentPage) {
        currentPage.classList.add('page--leaving');
        await sleep(250);
        currentPage.remove();
      }

      // 更新导航高亮
      document.querySelectorAll('.navbar__tab').forEach(tab => {
        tab.classList.toggle('navbar__tab--active', tab.dataset.route === path);
      });
      // 移动端底部Tab高亮
      document.querySelectorAll('.bottom-tab-bar__item').forEach(item => {
        item.classList.toggle('bottom-tab-bar__item--active', item.dataset.route === path);
      });
      const pageEl = document.createElement('div');
      pageEl.className = 'page';
      pageEl.innerHTML = route.render();
      mainContent.appendChild(pageEl);

      currentPath = path;

      // 页面进入后初始化页面逻辑
      if (path === '/dashboard') Pages.initDashboard();
      else if (path === '/tasks') Pages.initTasks();
      else if (path === '/agents') Pages.initAgents();
      else if (path === '/protocol') Pages.initProtocol();
      else if (path === '/plugins') Pages.initPlugins();

      // 关闭移动端菜单
      closeMobileMenu();

      isNavigating = false;
    }

    function init() {
      window.addEventListener('hashchange', handleRouteChange);
      handleRouteChange();
    }

    return { init, navigate, getPath };
  })();


  /* ============================================================
     四、页面渲染模块
     ============================================================ */

  const Pages = (() => {

    /* ============================
       4.1 通用组件渲染
       ============================ */

    /** 状态Tag HTML */
    function statusTagHTML(status) {
      const cls = MockData.statusMap[status] || 'pending';
      return `<span class="tag tag--${cls}">${status}</span>`;
    }

    /** 页面头部HTML */
    function pageHeaderHTML(title, desc) {
      return `
        <div class="page-header">
          <div>
            <h2 class="page-header__title">${title}</h2>
            ${desc ? `<p class="page-header__desc">${desc}</p>` : ''}
          </div>
        </div>`;
    }


    /* ============================
       4.2 Dashboard 页面
       ============================ */

    function renderDashboard() {
      const stats = MockData.getDashboardStats();
      return `
        ${pageHeaderHTML('控制台', '520.baby甜蜜联盟 - AI智能体协作平台实时监控')}
        <!-- 统计卡片 -->
        <div class="stats-grid">
          <div class="stat-card stat-card--agents">
            <div class="stat-card__header">
              <span class="stat-card__label">在线Agent</span>
              <div class="stat-card__icon">\uD83E\uDD8E</div>
            </div>
            <div class="stat-card__value" data-stat="onlineAgents">${stats.onlineAgents}</div>
            <div class="stat-card__trend stat-card__trend--up">\u2191 3 较昨日</div>
          </div>
          <div class="stat-card stat-card--pending">
            <div class="stat-card__header">
              <span class="stat-card__label">待处理任务</span>
              <div class="stat-card__icon">\u23F3</div>
            </div>
            <div class="stat-card__value" data-stat="pendingTasks">${stats.pendingTasks}</div>
            <div class="stat-card__trend">\u2193 8 较昨日</div>
          </div>
          <div class="stat-card stat-card--completed">
            <div class="stat-card__header">
              <span class="stat-card__label">今日完成</span>
              <div class="stat-card__icon">\u2713</div>
            </div>
            <div class="stat-card__value" data-stat="completedToday">${stats.completedToday}</div>
            <div class="stat-card__trend stat-card__trend--up">\u2191 22 较昨日</div>
          </div>
          <div class="stat-card stat-card--throughput">
            <div class="stat-card__header">
              <span class="stat-card__label">实时吞吐量</span>
              <div class="stat-card__icon">\u26A1</div>
            </div>
            <div class="stat-card__value" data-stat="throughput">${stats.throughput}<span style="font-size:0.5em;color:var(--color-text-tertiary)">/s</span></div>
            <div class="stat-card__trend stat-card__trend--up">峰值 18.2/s</div>
          </div>
        </div>

        <!-- 中间面板 -->
        <div class="dashboard__mid-row">
          <!-- 任务池环形图 -->
          <div class="card">
            <div class="card__header">
              <h3 class="card__title">任务状态分布</h3>
              <span class="tag tag--xi">实时</span>
            </div>
            <div class="ring-chart" id="ringChart"></div>
          </div>
          <!-- 最近任务实时流 -->
          <div class="card">
            <div class="card__header">
              <h3 class="card__title">最近任务流</h3>
              <span class="tag tag--tech">LIVE</span>
            </div>
            <div class="task-stream" id="taskStream"></div>
          </div>
        </div>

        <!-- 底部面板 -->
        <div class="dashboard__bottom-row">
          <!-- 在线Agent -->
          <div class="card">
            <div class="card__header">
              <h3 class="card__title">在线Agent</h3>
              <span class="text-sm text-muted" id="agentOnlineCount"></span>
            </div>
            <div class="agent-panel__list" id="agentPanelList"></div>
          </div>
          <!-- 消息总线 -->
          <div class="card">
            <div class="card__header">
              <h3 class="card__title">消息总线监控</h3>
              <div class="message-bus__switcher">
                <button class="message-bus__switch-btn message-bus__switch-btn--active" data-bus="nats">NATS</button>
                <button class="message-bus__switch-btn" data-bus="kafka">Kafka</button>
              </div>
            </div>
            <div class="message-bus" id="messageBus"></div>
          </div>
        </div>`;
    }

    /* Dashboard 定时器引用 */
    let _dashTimers = [];

    function initDashboard() {
      // 清理旧定时器
      _dashTimers.forEach(t => clearInterval(t));
      _dashTimers = [];

      renderRingChart();
      renderTaskStream();
      renderAgentPanel();
      renderMessageBus('nats');
      startDashboardTimers();
    }

    function renderRingChart() {
      const { total, dist } = MockData.getTaskDistribution();
      const el = document.getElementById('ringChart');
      if (!el) return;
      const items = Object.entries(dist);
      let cumDeg = 0;
      const stops = items.map(([label, d]) => {
        const pct = (d.count / total) * 100;
        const startDeg = cumDeg;
        cumDeg += pct * 3.6;
        return `${d.color} ${startDeg}deg ${cumDeg}deg`;
      }).join(', ');
      el.innerHTML = `
        <div class="ring-chart__visual">
          <div class="ring-chart__ring" style="background: conic-gradient(${stops})">
            <div class="ring-chart__ring-inner">
              <div class="ring-chart__ring-total">${total}</div>
              <div class="ring-chart__ring-label">总任务</div>
            </div>
          </div>
        </div>
        <div class="ring-chart__legend">
          ${items.map(([label, d]) => `
            <div class="ring-chart__legend-item">
              <span class="ring-chart__legend-dot ring-chart__legend-dot--${d.dotClass}"></span>
              <span>${label}</span>
              <span class="ring-chart__legend-value">${d.count} (${Math.round(d.count / total * 100)}%)</span>
            </div>`).join('')}
        </div>`;
    }

    function renderTaskStream() {
      const el = document.getElementById('taskStream');
      if (!el) return;
      const recent = MockData.getRecentTasks();
      el.innerHTML = `<div class="task-stream__list">${recent.map(t => taskStreamItemHTML(t)).join('')}</div>`;
    }

    function taskStreamItemHTML(task) {
      const dotClass = MockData.statusMap[task.status] || 'pending';
      return `
        <div class="task-stream__item">
          <span class="task-stream__status-dot task-stream__status-dot--${dotClass}"></span>
          <div class="task-stream__info">
            <div class="task-stream__name">${task.title}</div>
            <div class="task-stream__meta">
              <span>${task.id}</span>
              <span>${task.merchant}</span>
            </div>
          </div>
          <span class="task-stream__time">${formatTime(task.createdAt)}</span>
        </div>`;
    }

    function renderAgentPanel() {
      const el = document.getElementById('agentPanelList');
      const countEl = document.getElementById('agentOnlineCount');
      if (!el) return;
      const onlineAgents = MockData.getOnlineAgents();
      if (countEl) countEl.textContent = `${onlineAgents.length} 个在线`;
      el.innerHTML = onlineAgents.map(a => `
        <div class="agent-panel__item">
          <span class="agent-panel__heartbeat agent-panel__heartbeat--${a.statusClass === 'busy' ? 'online' : a.statusClass}" data-agent-id="${a.id}"></span>
          <div class="agent-panel__info">
            <div class="agent-panel__name">${a.name}</div>
            <div class="agent-panel__skills">${a.skills.slice(0, 3).join(' / ')}</div>
          </div>
          <span class="agent-panel__status" data-heartbeat-agent="${a.id}">${timeAgo(a.lastHeartbeat)}</span>
        </div>`).join('');
    }

    function renderMessageBus(type) {
      const el = document.getElementById('messageBus');
      if (!el) return;
      const metrics = type === 'nats' ? MockData.getNATSMetrics() : {
        connections: randInt(12, 24),
        msgRate: randFloat(80, 200, 0),
        queueDepth: randInt(100, 500),
        connectionsList: [
          { name: 'kafka-broker-1:9092', status: 'active' },
          { name: 'kafka-broker-2:9092', status: 'active' },
          { name: 'kafka-broker-3:9092', status: 'active' }
        ]
      };
      el.innerHTML = `
        <div class="message-bus__metrics">
          <div class="message-bus__metric">
            <div class="message-bus__metric-value" data-bus-stat="connections">${metrics.connections}</div>
            <div class="message-bus__metric-label">连接数</div>
          </div>
          <div class="message-bus__metric">
            <div class="message-bus__metric-value" data-bus-stat="msgRate">${metrics.msgRate}</div>
            <div class="message-bus__metric-label">消息速率/s</div>
          </div>
          <div class="message-bus__metric">
            <div class="message-bus__metric-value" data-bus-stat="queueDepth">${metrics.queueDepth}</div>
            <div class="message-bus__metric-label">队列深度</div>
          </div>
        </div>
        <div class="message-bus__connections">
          ${metrics.connectionsList.map(c => `
            <div class="message-bus__connection">
              <span class="message-bus__connection-name">
                <span class="task-stream__status-dot task-stream__status-dot--${c.status === 'active' ? 'completed' : c.status === 'error' ? 'failed' : 'pending'}"></span>
                ${c.name}
              </span>
              <span class="message-bus__connection-status message-bus__connection-status--${c.status}">${c.status}</span>
            </div>`).join('')}
        </div>`;
    }

    function startDashboardTimers() {
      // 每3秒更新统计数字
      const statsTimer = setInterval(() => {
        const stats = MockData.getDashboardStats();
        const agentsEl = document.querySelector('[data-stat="onlineAgents"]');
        const pendingEl = document.querySelector('[data-stat="pendingTasks"]');
        const completedEl = document.querySelector('[data-stat="completedToday"]');
        const throughputEl = document.querySelector('[data-stat="throughput"]');
        if (agentsEl) {
          const val = stats.onlineAgents + randInt(-2, 2);
          animateNumber(agentsEl, Math.max(18, val), 600);
          agentsEl.classList.add('stat-card__value--animating');
          setTimeout(() => agentsEl.classList.remove('stat-card__value--animating'), 600);
        }
        if (pendingEl) animateNumber(pendingEl, stats.pendingTasks + randInt(-3, 3), 600);
        if (completedEl) animateNumber(completedEl, stats.completedToday + randInt(0, 2), 600);
        if (throughputEl) {
          const tp = randFloat(10.0, 16.0, 1);
          throughputEl.innerHTML = `${tp}<span style="font-size:0.5em;color:var(--color-text-tertiary)">/s</span>`;
        }
      }, 3000);
      _dashTimers.push(statsTimer);

      // 每5秒新增一条任务到任务流
      const streamTimer = setInterval(() => {
        const streamEl = document.getElementById('taskStream');
        if (!streamEl) return;
        const list = streamEl.querySelector('.task-stream__list');
        if (!list) return;
        const newTask = {
          id: `XJ-20260713-${String(randInt(100, 999)).padStart(3, '0')}`,
          title: randPick([
            '520.baby商品图片CDN加速优化',
            '甜蜜联盟客服知识库更新',
            '婚礼模板库版本发布自动化',
            '520.baby搜索算法A/B测试',
            '商家后台权限系统代码审计',
            '蜜月套餐推荐模型训练',
            '520.baby短信通知服务迁移'
          ]),
          status: randPick(['待接单', '处理中', '已完成']),
          merchant: randPick(MockData.merchants),
          createdAt: new Date()
        };
        const itemHTML = taskStreamItemHTML(newTask);
        list.insertAdjacentHTML('afterbegin', itemHTML);
        // 限制最多15条
        while (list.children.length > 15) {
          list.removeChild(list.lastChild);
        }
      }, 5000);
      _dashTimers.push(streamTimer);

      // 每10秒刷新Agent心跳时间
      const heartbeatTimer = setInterval(() => {
        document.querySelectorAll('[data-heartbeat-agent]').forEach(el => {
          el.textContent = timeAgo(new Date(Date.now() - randInt(1000, 8000)));
        });
      }, 10000);
      _dashTimers.push(heartbeatTimer);

      // 每4秒刷新消息总线指标
      const busTimer = setInterval(() => {
        const connEl = document.querySelector('[data-bus-stat="connections"]');
        const rateEl = document.querySelector('[data-bus-stat="msgRate"]');
        const depthEl = document.querySelector('[data-bus-stat="queueDepth"]');
        if (connEl) animateNumber(connEl, randInt(35, 58), 500);
        if (rateEl) animateNumber(rateEl, randInt(120, 380), 500);
        if (depthEl) animateNumber(depthEl, randInt(3, 55), 500);
      }, 4000);
      _dashTimers.push(busTimer);
    }


    /* ============================
       4.3 任务中心页面
       ============================ */

    let _taskFilters = { type: '', status: '', search: '', sort: 'time-desc' };

    function renderTasks() {
      return `
        ${pageHeaderHTML('任务中心', '查看和管理所有任务的生命周期')}
        <!-- 筛选栏 -->
        <div class="filter-bar" id="taskFilterBar">
          <div class="filter-bar__group">
            <span class="filter-bar__label">类型</span>
            <select id="filterType">
              <option value="">全部类型</option>
              ${MockData.taskTypes.map(t => `<option value="${t}">${t}</option>`).join('')}
            </select>
          </div>
          <div class="filter-bar__group">
            <span class="filter-bar__label">状态</span>
            <select id="filterStatus">
              <option value="">全部状态</option>
              ${MockData.taskStatuses.map(s => `<option value="${s}">${s}</option>`).join('')}
            </select>
          </div>
          <div class="filter-bar__search">
            <span class="filter-bar__search-icon">\uD83D\uDD0D</span>
            <input type="text" id="filterSearch" placeholder="搜索TaskID或标题...">
          </div>
          <div class="filter-bar__group">
            <span class="filter-bar__label">排序</span>
            <select id="filterSort">
              <option value="time-desc">时间降序</option>
              <option value="time-asc">时间升序</option>
              <option value="priority">优先级</option>
            </select>
          </div>
          <span class="filter-bar__spacer"></span>
          <span class="text-sm text-muted" id="taskCount"></span>
        </div>
        <!-- 任务列表 -->
        <div class="task-list" id="taskList"></div>
        <!-- 任务详情抽屉 DOM 已在 index.html body 末尾静态提供（未央修复 7/14 ID/类名对齐） -->
      `;
    }

    function initTasks() {
      _taskFilters = { type: '', status: '', search: '', sort: 'time-desc' };
      renderTaskList();
      // 事件委托绑定筛选
      const filterBar = document.getElementById('taskFilterBar');
      if (filterBar) {
        filterBar.addEventListener('change', handleTaskFilterChange);
        const searchInput = document.getElementById('filterSearch');
        if (searchInput) {
          searchInput.addEventListener('input', debounce(handleTaskFilterChange, 300));
        }
      }
      // 抽屉关闭
      const overlay = document.getElementById('taskDrawerOverlay');
      const closeBtn = document.getElementById('drawerClose');
      if (overlay) overlay.addEventListener('click', closeTaskDrawer);
      if (closeBtn) closeBtn.addEventListener('click', closeTaskDrawer);
    }

    function handleTaskFilterChange() {
      _taskFilters.type = (document.getElementById('filterType')?.value) || '';
      _taskFilters.status = (document.getElementById('filterStatus')?.value) || '';
      _taskFilters.search = (document.getElementById('filterSearch')?.value || '').trim().toLowerCase();
      _taskFilters.sort = (document.getElementById('filterSort')?.value) || 'time-desc';
      renderTaskList();
    }

    function getFilteredTasks() {
      let filtered = [...MockData.tasks];
      if (_taskFilters.type) filtered = filtered.filter(t => t.type === _taskFilters.type);
      if (_taskFilters.status) filtered = filtered.filter(t => t.status === _taskFilters.status);
      if (_taskFilters.search) {
        filtered = filtered.filter(t =>
          t.id.toLowerCase().includes(_taskFilters.search) ||
          t.title.toLowerCase().includes(_taskFilters.search)
        );
      }
      if (_taskFilters.sort === 'time-asc') filtered.sort((a, b) => a.createdAt - b.createdAt);
      else if (_taskFilters.sort === 'time-desc') filtered.sort((a, b) => b.createdAt - a.createdAt);
      else if (_taskFilters.sort === 'priority') {
        const prioOrder = { 'P0-紧急': 0, 'P1-高': 1, 'P2-中': 2, 'P3-低': 3 };
        filtered.sort((a, b) => (prioOrder[a.priority] ?? 4) - (prioOrder[b.priority] ?? 4));
      }
      return filtered;
    }

    function renderTaskList() {
      const listEl = document.getElementById('taskList');
      const countEl = document.getElementById('taskCount');
      if (!listEl) return;
      const filtered = getFilteredTasks();
      if (countEl) countEl.textContent = `共 ${filtered.length} 条`;
      if (filtered.length === 0) {
        listEl.innerHTML = `<div class="empty-state"><div class="empty-state__icon">\uD83D\uDD0D</div><div class="empty-state__title">没有找到匹配的任务</div><div class="empty-state__desc">尝试调整筛选条件</div></div>`;
        return;
      }
      listEl.innerHTML = filtered.map((t, i) => taskCardHTML(t, i)).join('');
    }

    function taskCardHTML(task, index) {
      return `
        <div class="task-card task-card--${task.statusClass}" data-task-id="${task.id}" style="animation-delay:${index * 0.04}s">
          <div class="task-card__status-bar"></div>
          <div class="task-card__body">
            <div class="task-card__top">
              <span class="task-card__id">${task.id}</span>
              ${statusTagHTML(task.status)}
            </div>
            <h4 class="task-card__title">${task.title}</h4>
            <p class="task-card__desc">${task.description}</p>
            ${task.status === '处理中' ? `
              <div class="task-card__progress">
                <div class="task-card__progress-bar" style="width:${task.progress}%"></div>
              </div>` : ''}
            <div class="task-card__bottom">
              <div class="task-card__meta">
                <span class="task-card__meta-item">\uD83D\uDD39 ${task.type}</span>
                <span class="task-card__meta-item">\uD83C\uDF10 ${task.merchant}</span>
                <span class="task-card__meta-item">\uD83D\uDCC5 ${formatDateTime(task.createdAt)}</span>
                ${task.agent ? `<span class="task-card__meta-item">\uD83E\uDD8E ${task.agent}</span>` : ''}
              </div>
              <div class="task-card__actions">
                <span class="tag tag--tech" style="font-size:11px">${task.priority}</span>
              </div>
            </div>
          </div>
        </div>`;
    }

    /** 打开任务详情抽屉 */
    function openTaskDrawer(taskId) {
      const task = MockData.tasks.find(t => t.id === taskId);
      if (!task) return;
      const drawer = document.getElementById('taskDrawer');
      const overlay = document.getElementById('taskDrawerOverlay');
      const titleEl = document.getElementById('drawerTitle');
      const bodyEl = document.getElementById('drawerBody');
      if (!drawer || !overlay || !titleEl || !bodyEl) return;

      titleEl.textContent = task.id;
      bodyEl.innerHTML = `
        <div class="task-drawer__section">
          <div class="task-drawer__section-title">基本信息</div>
          <div class="task-drawer__field">
            <span class="task-drawer__field-label">任务标题</span>
            <span class="task-drawer__field-value">${task.title}</span>
          </div>
          <div class="task-drawer__field">
            <span class="task-drawer__field-label">状态</span>
            ${statusTagHTML(task.status)}
          </div>
          <div class="task-drawer__field">
            <span class="task-drawer__field-label">任务类型</span>
            <span class="task-drawer__field-value">${task.type}</span>
          </div>
          <div class="task-drawer__field">
            <span class="task-drawer__field-label">优先级</span>
            <span class="task-drawer__field-value">${task.priority}</span>
          </div>
          <div class="task-drawer__field">
            <span class="task-drawer__field-label">商家</span>
            <span class="task-drawer__field-value font-mono">${task.merchant}</span>
          </div>
          <div class="task-drawer__field">
            <span class="task-drawer__field-label">指派Agent</span>
            <span class="task-drawer__field-value">${task.agent || '等待接单'}</span>
          </div>
          ${task.status === '处理中' ? `
          <div class="task-drawer__field">
            <span class="task-drawer__field-label">进度</span>
            <div style="width:100%;height:6px;background:var(--color-border-light);border-radius:99px;overflow:hidden;margin-top:4px">
              <div style="width:${task.progress}%;height:100%;background:var(--color-tech-blue);border-radius:99px;transition:width 0.3s"></div>
            </div>
            <span class="text-xs text-muted">${task.progress}%</span>
          </div>` : ''}
        </div>
        <div class="task-drawer__section">
          <div class="task-drawer__section-title">任务描述</div>
          <p style="font-size:var(--text-sm);color:var(--color-text-secondary);line-height:1.7;margin:0">${task.description}</p>
        </div>
        <div class="task-drawer__section">
          <div class="task-drawer__section-title">时间线</div>
          ${renderTaskTimeline(task)}
        </div>
      `;
      drawer.classList.add('task-drawer--open');
      overlay.classList.add('task-drawer-overlay--open');
    }

    function renderTaskTimeline(task) {
      const steps = [
        { label: '创建任务', desc: `商家 ${task.merchant} 提交任务`, time: formatDateTime(task.createdAt), state: 'success' },
        { label: '任务分发', desc: '调度器将任务推送到NATS任务队列', time: formatDateTime(new Date(task.createdAt.getTime() + 5000)), state: 'success' },
        { label: task.agent ? 'Agent抢单' : '等待抢单', desc: task.agent ? `${task.agent} 抢单成功` : '等待Agent抢单', time: task.agent ? formatDateTime(new Date(task.createdAt.getTime() + 12000)) : '--', state: task.agent ? 'success' : 'current' },
        { label: '执行中', desc: task.status === '处理中' ? `正在执行，进度 ${task.progress}%` : task.status === '已完成' ? '任务执行完成' : task.status === '执行失败' ? '执行过程中出现错误' : '等待执行', time: task.status !== '待接单' ? formatDateTime(new Date(task.createdAt.getTime() + 60000)) : '--', state: task.status === '处理中' ? 'current' : task.status === '已完成' || task.status === '执行失败' ? (task.status === '已完成' ? 'success' : 'failed') : '' },
        { label: '完成', desc: task.status === '已完成' ? '任务已成功完成，结果已回执' : task.status === '执行失败' ? '任务执行失败，已进入重试队列' : '待完成', time: task.completedAt ? formatDateTime(task.completedAt) : '--', state: task.status === '已完成' ? 'success' : task.status === '执行失败' ? 'failed' : '' }
      ];
      return `
        <div class="task-timeline">
          ${steps.map(s => `
            <div class="task-timeline__item ${s.state ? `task-timeline__item--${s.state}` : ''}">
              <div class="task-timeline__dot"></div>
              <div class="task-timeline__content">
                <div class="task-timeline__title">${s.label}</div>
                <div class="task-timeline__desc">${s.desc}</div>
                <div class="task-timeline__time">${s.time}</div>
              </div>
            </div>`).join('')}
        </div>`;
    }

    function closeTaskDrawer() {
      const drawer = document.getElementById('taskDrawer');
      const overlay = document.getElementById('taskDrawerOverlay');
      if (drawer) drawer.classList.remove('task-drawer--open');
      if (overlay) overlay.classList.remove('task-drawer-overlay--open');
    }


    /* ============================
       4.4 智能体中心页面
       ============================ */

    let _agentFilters = { status: '', type: '' };

    function renderAgents() {
      return `
        ${pageHeaderHTML('智能体中心', '管理和监控所有接入平台的AI智能体')}
        <!-- 筛选栏 -->
        <div class="filter-bar">
          <div class="filter-bar__group">
            <span class="filter-bar__label">状态</span>
            <select id="agentFilterStatus">
              <option value="">全部</option>
              <option value="在线">在线</option>
              <option value="离线">离线</option>
              <option value="忙碌">忙碌</option>
            </select>
          </div>
          <div class="filter-bar__group">
            <span class="filter-bar__label">类型</span>
            <select id="agentFilterType">
              <option value="">全部</option>
              <option value="本地OpenClaw">OpenClaw</option>
              <option value="云端ArkClaw">ArkClaw</option>
              <option value="第三方Claude Code">第三方</option>
              <option value="自研Agent">自研</option>
            </select>
          </div>
          <span class="filter-bar__spacer"></span>
          <span class="text-sm text-muted" id="agentCount"></span>
        </div>
        <!-- Agent网格 -->
        <div class="agent-grid" id="agentGrid"></div>
        <!-- 注册引导 -->
        <div class="agent-onboarding" id="agentOnboarding">
          <div class="agent-onboarding__icon">+</div>
          <h3 class="agent-onboarding__title">注册新Agent</h3>
          <p class="agent-onboarding__desc">使用SDK快速接入一个新Agent，加入520.baby甜蜜联盟智能体协作网络</p>
          <button class="btn btn--primary" id="goToPlugins">查看接入指南</button>
        </div>
        <!-- Agent详情模态框 DOM 已在 index.html body 末尾静态提供（未央修复 7/14 ID/类名对齐） -->
      `;
    }

    function initAgents() {
      _agentFilters = { status: '', type: '' };
      renderAgentGrid();
      // 筛选事件
      document.getElementById('agentFilterStatus')?.addEventListener('change', handleAgentFilterChange);
      document.getElementById('agentFilterType')?.addEventListener('change', handleAgentFilterChange);
      // 注册引导按钮
      document.getElementById('goToPlugins')?.addEventListener('click', () => Router.navigate('/plugins'));
      // 模态框关闭
      document.getElementById('agentModalOverlay')?.addEventListener('click', closeAgentModal);
      document.getElementById('agentModalClose')?.addEventListener('click', closeAgentModal);
    }

    function handleAgentFilterChange() {
      _agentFilters.status = document.getElementById('agentFilterStatus')?.value || '';
      _agentFilters.type = document.getElementById('agentFilterType')?.value || '';
      renderAgentGrid();
    }

    function getFilteredAgents() {
      let filtered = [...MockData.agents];
      if (_agentFilters.status) filtered = filtered.filter(a => a.status === _agentFilters.status);
      if (_agentFilters.type) filtered = filtered.filter(a => a.type === _agentFilters.type);
      return filtered;
    }

    function renderAgentGrid() {
      const gridEl = document.getElementById('agentGrid');
      const countEl = document.getElementById('agentCount');
      if (!gridEl) return;
      const filtered = getFilteredAgents();
      if (countEl) countEl.textContent = `共 ${filtered.length} 个Agent`;
      gridEl.innerHTML = filtered.map((a, i) => agentCardHTML(a, i)).join('');
    }

    function agentCardHTML(agent, index) {
      const statusLabel = agent.status === 'online' ? '在线' : agent.status === 'busy' ? '忙碌' : '离线';
      const avatarChar = agent.name.charAt(0);
      return `
        <div class="agent-card agent-card--${agent.statusClass}" data-agent-id="${agent.id}" style="animation-delay:${index * 0.05}s">
          <div class="agent-card__header">
            <div class="agent-card__avatar">${avatarChar}</div>
            <div class="agent-card__info">
              <div class="agent-card__name">${agent.name} <span class="agent-card__status-text">${statusLabel}</span></div>
              <div class="agent-card__desc">${agent.type} ${agent.currentTask ? '\u00B7 正在执行任务' : '\u00B7 空闲'}</div>
            </div>
          </div>
          <div class="agent-card__tags">
            ${agent.skills.map(s => `<span class="agent-card__tag">${s}</span>`).join('')}
          </div>
          <div class="agent-card__stats">
            <span class="agent-card__stat">已完成 <span class="agent-card__stat-value">${agent.completedTasks}</span></span>
            <span class="agent-card__stat">心跳 <span class="agent-card__stat-value">${timeAgo(agent.lastHeartbeat)}</span></span>
            <span class="agent-card__stat">当前任务 <span class="agent-card__stat-value">${agent.currentTask ? agent.currentTask.substring(0, 12) + '...' : '无'}</span></span>
          </div>
        </div>`;
    }

    function openAgentModal(agentId) {
      const agent = MockData.agents.find(a => a.id === agentId);
      if (!agent) return;
      const modal = document.getElementById('agentModal');
      const overlay = document.getElementById('agentModalOverlay');
      const titleEl = document.getElementById('agentModalTitle');
      const bodyEl = document.getElementById('agentModalBody');
      if (!modal || !overlay || !titleEl || !bodyEl) return;

      titleEl.textContent = agent.name;
      bodyEl.innerHTML = `
        <div class="task-drawer__section">
          <div class="task-drawer__section-title">基本信息</div>
          <div class="task-drawer__field">
            <span class="task-drawer__field-label">类型</span>
            <span class="task-drawer__field-value">${agent.type}</span>
          </div>
          <div class="task-drawer__field">
            <span class="task-drawer__field-label">状态</span>
            <span class="task-drawer__field-value" style="color:${agent.status === '在线' ? 'var(--color-success-light)' : agent.status === '忙碌' ? 'var(--color-warning-light)' : 'var(--color-text-muted)'}">${agent.status}</span>
          </div>
          <div class="task-drawer__field">
            <span class="task-drawer__field-label">最后心跳</span>
            <span class="task-drawer__field-value">${formatDateTime(agent.lastHeartbeat)}</span>
          </div>
          <div class="task-drawer__field">
            <span class="task-drawer__field-label">已完成任务</span>
            <span class="task-drawer__field-value">${agent.completedTasks} 个</span>
          </div>
          <div class="task-drawer__field">
            <span class="task-drawer__field-label">当前任务</span>
            <span class="task-drawer__field-value">${agent.currentTask || '无'}</span>
          </div>
        </div>
        <div class="task-drawer__section">
          <div class="task-drawer__section-title">能力清单</div>
          <div style="display:grid;gap:8px">
            ${agent.capabilities.map(c => `
              <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:var(--color-bg-secondary);border-radius:8px;border:1px solid var(--color-border-light)">
                <span style="font-size:14px;color:var(--color-text-primary);font-weight:500">${c.name}</span>
                <div style="display:flex;gap:12px;font-size:12px;color:var(--color-text-tertiary)">
                  <span>${c.level}</span>
                  <span>${c.experience}</span>
                  <span>${c.projects}项目</span>
                </div>
              </div>`).join('')}
          </div>
        </div>
        <div class="task-drawer__section">
          <div class="task-drawer__section-title">心跳日志（最近）</div>
          <div style="display:flex;flex-direction:column;gap:4px;font-family:var(--font-mono);font-size:12px;color:var(--color-text-tertiary)">
            ${[0, 1, 2, 3, 4].map(i => {
              const t = new Date(agent.lastHeartbeat.getTime() - i * 5000);
              const latency = randInt(5, 120);
              return `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--color-border-light)">
                <span>${formatTime(t)}</span>
                <span style="color:${latency < 50 ? 'var(--color-success-light)' : 'var(--color-warning-light)'}">${latency}ms</span>
                <span>OK</span>
              </div>`;
            }).join('')}
          </div>
        </div>`;
      modal.classList.add('task-drawer--open');
      overlay.classList.add('task-drawer-overlay--open');
    }

    function closeAgentModal() {
      const modal = document.getElementById('agentModal');
      const overlay = document.getElementById('agentModalOverlay');
      if (modal) modal.classList.remove('task-drawer--open');
      if (overlay) overlay.classList.remove('task-drawer-overlay--open');
    }


    /* ============================
       4.5 协议规范页面
       ============================ */

    function renderProtocol() {
      return `
        ${pageHeaderHTML('协议规范', '扩展A2A协议 - 520.baby甜蜜联盟智能体通信标准')}
        <div class="protocol-page__content">
          <!-- Tab切换 -->
          <div style="display:flex;gap:4px;margin-bottom:24px;border-bottom:1px solid var(--color-border-default);padding-bottom:0" id="protocolTabs">
            <button class="btn btn--ghost protocol-tab protocol-tab--active" data-tab="overview">协议概述</button>
            <button class="btn btn--ghost protocol-tab" data-tab="messages">报文规范</button>
            <button class="btn btn--ghost protocol-tab" data-tab="agentcard">AgentCard规范</button>
            <button class="btn btn--ghost protocol-tab" data-tab="flowchart">流程图</button>
          </div>
          <!-- Tab内容 -->
          <div class="doc-content tab-content" id="protocolContent"></div>
        </div>`;
    }

    function initProtocol() {
      renderProtocolTab('overview');
      document.getElementById('protocolTabs')?.addEventListener('click', (e) => {
        const tab = e.target.closest('.protocol-tab');
        if (!tab) return;
        document.querySelectorAll('.protocol-tab').forEach(t => t.classList.remove('protocol-tab--active'));
        tab.classList.add('protocol-tab--active');
        renderProtocolTab(tab.dataset.tab);
      });
    }

    function renderProtocolTab(tabName) {
      const el = document.getElementById('protocolContent');
      if (!el) return;
      const doc = MockData.protocolDoc;
      let html = '';
      if (tabName === 'overview') {
        html = renderDocSections(doc.overview);
      } else if (tabName === 'messages') {
        html = renderDocSections(doc.messageSpec);
      } else if (tabName === 'agentcard') {
        html = renderDocSections(doc.agentCardSpec);
      } else if (tabName === 'flowchart') {
        html = renderFlowcharts();
      }
      el.innerHTML = html;
      // 绑定代码块复制事件
      el.querySelectorAll('.code-block__copy').forEach(btn => {
        btn.addEventListener('click', () => {
          const code = btn.closest('.code-block')?.querySelector('code')?.textContent;
          if (code) {
            navigator.clipboard?.writeText(code).then(() => {
              Toast.success('已复制到剪贴板');
              btn.textContent = '\u2713 已复制';
              setTimeout(() => btn.textContent = '复制', 2000);
            }).catch(() => Toast.error('复制失败'));
          }
        });
      });
    }

    function renderDocSections(sections) {
      return sections.map(s => {
        if (s.type === 'h2') return `<h2>${s.text}</h2>`;
        if (s.type === 'h3') return `<h3>${s.text}</h3>`;
        if (s.type === 'p') return `<p>${s.text}</p>`;
        if (s.type === 'ul') return `<ul>${s.items.map(i => `<li>${i}</li>`).join('')}</ul>`;
        if (s.type === 'code') return `
          <div class="code-block">
            <div class="code-block__header">
              <span class="code-block__lang">${s.lang}</span>
              <button class="code-block__copy">复制</button>
            </div>
            <pre><code>${highlightJSON(s.content)}</code></pre>
          </div>`;
        return '';
      }).join('');
    }

    function renderFlowcharts() {
      const fc = MockData.protocolDoc.flowchart;
      return `
        <h2>通信流程图</h2>
        <h3>${fc.upstream.title}</h3>
        <div class="flowchart-area">
          <div class="flowchart">
            ${fc.upstream.nodes.map((n, i) => `
              ${i > 0 ? '<div class="flowchart__arrow">\u2B07</div>' : ''}
              <div class="flowchart__node flowchart__node--${n.type}">${n.text}</div>
            `).join('')}
          </div>
        </div>
        <h3>${fc.downstream.title}</h3>
        <div class="flowchart-area">
          <div class="flowchart">
            ${fc.downstream.nodes.map((n, i) => `
              ${i > 0 ? '<div class="flowchart__arrow">\u2B07</div>' : ''}
              <div class="flowchart__node flowchart__node--${n.type}">${n.text}</div>
            `).join('')}
          </div>
        </div>
        <div style="margin-top:24px;padding:16px;background:var(--color-bg-secondary);border-radius:8px;border:1px solid var(--color-border-light)">
          <p style="margin:0;font-size:13px;color:var(--color-text-tertiary)">
            <strong style="color:var(--color-text-primary)">说明：</strong>
            上行流描述了任务从520.baby平台创建到Agent接收执行的完整生命周期。
            下行流描述了Agent执行过程中的进度上报和状态同步机制。
            所有通信通过NATS消息总线异步进行，确保高可用和低延迟。
          </p>
        </div>`;
    }


    /* ============================
       4.6 插件中心页面
       ============================ */

    function renderPlugins() {
      const sdks = MockData.sdks;
      const steps = MockData.integrationSteps;
      const types = MockData.compatibleAgentTypes;
      return `
        ${pageHeaderHTML('插件中心', '多语言SDK接入，快速让Agent加入520.baby甜蜜联盟')}
        <!-- SDK卡片 -->
        <div class="sdk-cards">
          ${sdks.map((sdk, i) => `
            <div class="sdk-card" style="animation-delay:${i * 0.08}s">
              <div style="display:flex;align-items:center;gap:12px">
                <div class="sdk-card__icon sdk-card__icon--${sdk.iconClass}">${sdk.icon}</div>
                <div>
                  <h4 class="sdk-card__name">${sdk.name}</h4>
                  <span class="sdk-card__version">${sdk.version}</span>
                </div>
              </div>
              <p class="sdk-card__desc">${sdk.desc}</p>
              <div class="sdk-card__install">
                <code>${sdk.installCmd.split('\n')[0]}</code>
                <span class="sdk-card__install-copy" data-copy="${encodeURIComponent(sdk.installCmd)}" title="复制安装命令">\uD83D\uDD0D</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span class="text-xs text-muted">\u2B07 ${sdk.downloads.toLocaleString()} 次下载</span>
                <span class="text-xs text-muted">${sdk.lang}</span>
              </div>
            </div>`).join('')}
        </div>

        <!-- 接入步骤 -->
        <div class="integration-steps">
          <h3 class="integration-steps__title">快速接入指南</h3>
          <div class="steps-list">
            ${steps.map((step, i) => `
              <div class="step-item ${step.active ? 'step-item--active' : ''}">
                <div class="step-item__number">${i + 1}</div>
                <div class="step-item__content">
                  <div class="step-item__title">${step.title}</div>
                  <div class="step-item__desc">${step.desc}</div>
                </div>
              </div>`).join('')}
          </div>
        </div>

        <!-- 兼容Agent类型 -->
        <div class="card">
          <div class="card__header">
            <h3 class="card__title">兼容的Agent类型</h3>
          </div>
          <div class="agent-types">
            ${types.map((t, i) => `
              <div class="agent-type-card" style="animation-delay:${i * 0.08}s">
                <div class="agent-type-card__icon" style="background:${t.bg};color:${t.color}">${t.icon}</div>
                <h5 class="agent-type-card__name">${t.name}</h5>
                <p class="agent-type-card__desc">${t.desc}</p>
              </div>`).join('')}
          </div>
        </div>`;
    }

    function initPlugins() {
      // 安装命令复制
      document.querySelectorAll('.sdk-card__install-copy').forEach(btn => {
        btn.addEventListener('click', () => {
          const cmd = decodeURIComponent(btn.dataset.copy || '');
          if (cmd) {
            navigator.clipboard?.writeText(cmd).then(() => {
              Toast.success('安装命令已复制');
            }).catch(() => Toast.error('复制失败'));
          }
        });
      });
    }


    /* ============================
       防抖工具函数
       ============================ */
    function debounce(fn, delay) {
      let timer;
      return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
      };
    }

    return {
      Dashboard: renderDashboard,
      Tasks: renderTasks,
      Agents: renderAgents,
      Protocol: renderProtocol,
      Plugins: renderPlugins,
      initDashboard,
      initTasks,
      initAgents,
      initProtocol,
      initPlugins
    };
  })();


  /* ============================================================
     五、全局交互
     ============================================================ */

  /** 主题切换 */
  function initThemeToggle() {
    const btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    // 读取保存的主题
    const saved = localStorage.getItem('xitu-theme');
    if (saved === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
      btn.innerHTML = '\uD83C\uDF19'; // 月亮图标
    }
    btn.addEventListener('click', () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      if (isLight) {
        document.documentElement.removeAttribute('data-theme');
        btn.innerHTML = '\u2600'; // 太阳图标
        localStorage.setItem('xitu-theme', 'dark');
        Toast.info('已切换到深色模式');
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
        btn.innerHTML = '\uD83C\uDF19';
        localStorage.setItem('xitu-theme', 'light');
        Toast.info('已切换到浅色模式');
      }
    });
  }

  /** 移动端汉堡菜单 */
  function initMobileMenu() {
    const hamburger = document.querySelector('.navbar__hamburger');
    const tabs = document.querySelector('.navbar__tabs');
    const overlay = document.querySelector('.navbar__mobile-overlay');
    if (!hamburger || !tabs) return;

    hamburger.addEventListener('click', () => {
      const isOpen = tabs.classList.contains('navbar__tabs--mobile-open');
      if (isOpen) {
        closeMobileMenu();
      } else {
        tabs.classList.add('navbar__tabs--mobile-open');
        hamburger.classList.add('navbar__hamburger--open');
        if (overlay) overlay.classList.add('navbar__mobile-overlay--visible');
      }
    });

    if (overlay) {
      overlay.addEventListener('click', closeMobileMenu);
    }
  }

  function closeMobileMenu() {
    const hamburger = document.querySelector('.navbar__hamburger');
    const tabs = document.querySelector('.navbar__tabs');
    const overlay = document.querySelector('.navbar__mobile-overlay');
    if (tabs) tabs.classList.remove('navbar__tabs--mobile-open');
    if (hamburger) hamburger.classList.remove('navbar__hamburger--open');
    if (overlay) overlay.classList.remove('navbar__mobile-overlay--visible');
  }

  /** 飞书连接状态模拟 */
  function initFeishuStatus() {
    const statusEl = document.querySelector('.feishu-status');
    if (!statusEl) return;
    let connected = true;

    function setStatus(isConnected) {
      connected = isConnected;
      // 更新外层容器的状态class
      statusEl.className = 'feishu-status feishu-status--' + (isConnected ? 'connected' : 'disconnected');
      const dot = document.getElementById('feishuDot');
      const textEl = document.getElementById('feishuText');
      if (textEl) textEl.textContent = isConnected ? '飞书已连接' : '连接断开';
      if (!isConnected) {
        Toast.warning('飞书连接已断开，正在重连...', 3000);
      } else {
        Toast.success('飞书连接已恢复', 2000);
      }
    }

    // 每隔30-90秒随机模拟一次断开重连
    function scheduleDisconnect() {
      const delay = randInt(30000, 90000);
      setTimeout(() => {
        if (!connected) { scheduleDisconnect(); return; }
        setStatus(false);
        // 3-8秒后重连
        setTimeout(() => {
          setStatus(true);
          scheduleDisconnect();
        }, randInt(3000, 8000));
      }, delay);
    }
    scheduleDisconnect();
  }

  /** 全局事件委托 */
  function initGlobalDelegates() {
    document.addEventListener('click', (e) => {
      // 导航Tab点击
      const tab = e.target.closest('.navbar__tab[data-route]');
      if (tab) {
        e.preventDefault();
        Router.navigate(tab.dataset.route);
        closeMobileMenu();
        return;
      }
      // 移动端底部Tab点击
      const bottomTab = e.target.closest('.bottom-tab-bar__item[data-route]');
      if (bottomTab) {
        e.preventDefault();
        Router.navigate(bottomTab.dataset.route);
        return;
      }
      // 任务卡片点击 -> 打开抽屉
      const taskCard = e.target.closest('.task-card[data-task-id]');
      if (taskCard) {
        Pages.openTaskDrawer(taskCard.dataset.taskId);
        return;
      }
      // Agent卡片点击 -> 打开模态框
      const agentCard = e.target.closest('.agent-card[data-agent-id]');
      if (agentCard) {
        Pages.openAgentModal(agentCard.dataset.agentId);
        return;
      }
      // 消息总线切换
      const busBtn = e.target.closest('.message-bus__switch-btn');
      if (busBtn) {
        const parent = busBtn.closest('.card');
        parent?.querySelectorAll('.message-bus__switch-btn').forEach(b => b.classList.remove('message-bus__switch-btn--active'));
        busBtn.classList.add('message-bus__switch-btn--active');
        Pages.renderMessageBus(busBtn.dataset.bus);
        return;
      }
    });

    // ESC关闭抽屉/模态框
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        Pages.closeTaskDrawer();
        Pages.closeAgentModal();
      }
    });
  }


  /* ============================================================
     六、应用初始化
     ============================================================ */

  function init() {
    initThemeToggle();
    initMobileMenu();
    initFeishuStatus();
    initGlobalDelegates();
    Router.init();
  }

  // DOM就绪后初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();