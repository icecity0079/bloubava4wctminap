var api = require('../../components/bot-avatar/api.js');

Page({
  data: {
    states: [
      { id: 'idle', label: '空闲' },
      { id: 'thinking', label: '思考' },
      { id: 'working', label: '执行' },
      { id: 'waiting', label: '等待' },
      { id: 'blocked', label: '受阻' },
      { id: 'done', label: '完成' },
      { id: 'happy', label: '开心' },
      { id: 'error', label: '出错' }
    ],
    defs: ['mug', 'book', 'cat', 'rocket', 'paint-brush', 'bunny'],
    defIndex: 0,
    shapes: [
      { id: 'circle', label: '圆' },
      { id: 'pebble', label: '卵石' },
      { id: 'hexagon', label: '六边形' },
      { id: 'cloud', label: '云' },
      { id: 'capsule', label: '胶囊' }
    ],
    shapeIndex: 0,
    obaState: 'idle',
    bloubState: 'idle',
    logs: []
  },

  onLoad: function () {
    this._push('组件已加载：两套引擎 + 三款头像（oba / bloub / cyber）');
  },

  _push: function (text) {
    var logs = this.data.logs.slice(0, 5);
    logs.unshift(text);
    this.setData({ logs: logs });
  },

  _component: function (id) {
    return this.selectComponent('#' + id);
  },

  onObaState: function (e) {
    var s = e.currentTarget.dataset.state;
    this._component('obaAvatar').setState(s);
    this.setData({ obaState: s });
    this._push('Open Bot Avatar → ' + s);
  },

  onBloubState: function (e) {
    var s = e.currentTarget.dataset.state;
    this._component('bloubAvatar').setState(s);
    this.setData({ bloubState: s });
    this._push('bloub → ' + s);
  },

  /** 统一状态按钮：三款头像同时切换，验证 API 一致性 */
  onGlobalState: function (e) {
    var s = e.currentTarget.dataset.state;
    this._component('obaAvatar').setState(s);
    this._component('bloubAvatar').setState(s);
    this._component('cyberAvatar').setState(s);
    this.setData({ obaState: s, bloubState: s });
    this._push('三款头像同步 → ' + s);
  },

  /** 赛博眼：在几种眼神状态间轮换 */
  onCyberState: function () {
    var cycle = ['idle', 'thinking', 'waiting', 'happy', 'done', 'blocked'];
    var idx = (this.data.cyberIndex || 0) % cycle.length;
    var s = cycle[idx];
    this.setData({ cyberIndex: idx + 1 });
    this._component('cyberAvatar').setState(s);
    this._push('赛博眼 → ' + s);
  },

  onObaDef: function () {
    var next = (this.data.defIndex + 1) % this.data.defs.length;
    var id = this.data.defs[next];
    this.setData({ defIndex: next });
    this._component('obaAvatar').setDefinition(id);
    this._push('切换头像定义 → ' + id);
  },

  onShape: function () {
    var next = (this.data.shapeIndex + 1) % this.data.shapes.length;
    var shape = this.data.shapes[next];
    this.setData({ shapeIndex: next });
    this._component('bloubAvatar').setShape(shape.id);
    this._push('切换形状 → ' + shape.label);
  },

  onExpression: function () {
    var target = this._component('bloubAvatar');
    var next = Math.random() > 0.5 ? 'happy' : 'curious';
    target.setExpression(next);
    this._push('切换表情 → ' + next);
  },

  /** 模拟一次大模型流式响应：思考 → 执行 → 完成 */
  simulateAgent: function () {
    var steps = [
      { state: 'thinking', duration: 1.2 },
      { state: 'working', duration: 1.5 },
      { state: 'done', duration: 1.6 }
    ];
    this._component('obaAvatar').playSequence(steps);
    this._component('bloubAvatar').playSequence(steps);
    this._component('cyberAvatar').playSequence(steps);
    this._push('三款头像模拟大模型响应：thinking → working → done');
  },

  onStateChange: function (e) {
    var d = e.detail;
    this._push('状态事件：' + (d.label || d.state));
  },

  onReadyEvent: function () {
    this._push('Canvas 初始化完成');
  },

  onError: function (e) {
    this._push('错误：' + (e.detail && e.detail.message));
  },

  onDefinitions: function () {
    this._push('可用头像：' + api.availableDefinitions().length + ' 个');
  }
});
