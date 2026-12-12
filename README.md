# bot-avatar（微信小程序表情控制组件）

面向大模型机器人的微信小程序头像组件。把两套开源头像引擎封装进**同一个自定义组件**，对外只暴露一套状态 API：业务侧调用 `setState('thinking')`，不必关心底层跑的是哪套引擎。oba 家族内含三款头像（mug/cat/... 与反色赛博眼 cyber）。

> **项目来源引用**
> 本项目的两套引擎分别移植自以下 MIT 开源项目，所有原始算法、几何数据与头像定义均归原作者所有：
>
> - **Open Bot Avatar** — https://github.com/DominikScholz/open-bot-avatar （作者 Dominik Scholz，MIT）
> - **bloub** — https://github.com/axelior/bloub （作者 Jérémy Perret，MIT）
>
> 详见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。

---

## 能做什么

- **统一状态语义**：`idle / thinking / working / waiting / blocked / done / happy / error` 等 17 种状态，映射到两套引擎各自的原生状态。
- **命令式控制**：`selectComponent('#avatar').setState('thinking')`，天然适合接大模型流式事件。
- **时间线演出**：`playSequence([{state:'thinking',duration:1.2}, ...])` 编排"思考 → 执行 → 完成"。
- **视线跟随**：手指在头像上移动时眼睛跟随（oba 引擎已适配；bloub 可开启）。
- **纯前端渲染**：Canvas 2D，无后端、无网络请求，无运行时 npm 依赖。
- **静态模式**：`still` 属性关闭动画循环，适合列表场景。

## 快速开始

1. 用微信开发者工具「导入项目」，选择本仓库根目录。
2. 把 `project.config.json` 里的 `appid` 改成你自己的小程序 AppID（当前为游客模式）。
3. 编译预览，首页即为三款头像演示（oba / bloub / 反色 cyber）。

在页面 JSON 中注册组件：

```json
{
  "usingComponents": {
    "bot-avatar": "/components/bot-avatar/index"
  }
}
```

在 WXML 中使用：

```xml
<!-- Open Bot Avatar 引擎 -->
<bot-avatar id="bot" engine="oba" definition="mug" state="idle" size="{{96}}" />

<!-- bloub 引擎 -->
<bot-avatar id="bot2" engine="bloub" state="idle" shape="circle" size="{{96}}" />

<!-- 赛博眼：oba 家族的反色头像 definition="cyber" -->
<bot-avatar id="bot3" definition="cyber" size="{{168}}" eye-color="#00F0FF" bg="#05070A" />
```

---

## 统一 API

### 属性

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `engine` | String | `oba` | `oba` / `bloub`（`cyber` 为旧兼容别名） |
| `state` | String | `idle` | 统一状态名，见下表 |
| `mood` | String | `neutral` | `neutral` / `happy` |
| `definition` | String/Object | `null` | oba：头像 id（如 `mug`/`cat`/`cyber`）或完整定义对象 |
| `shape` | String | `circle` | bloub：`circle`/`pebble`/`hexagon`/`cloud`/`capsule` 等 |
| `expression` | String | `neutral` | bloub：`happy`/`curious`/`surprised` 等 |
| `color` | String | `#ff6a1a` | oba 身体颜色 |
| `ink` | String | `#0a0a0c` | bloub 身体颜色 |
| `paper` | String | `#ffffff` | bloub 背景/眼睛颜色 |
| `size` | Number | `96` | 边长（px） |
| `follow` | Boolean | `false` | 触摸视线跟随 |
| `still` | Boolean | `false` | 静态帧模式 |
| `reducedMotion` | Boolean | `false` | 降低动效 |
| `depth` | Number | `6` | oba 体积深度 0–14 |
| `fps` | Number | `30` | 帧率上限，列表建议 24 |
| `eye-color` | String | `#00F0FF` | cyber：眼睛颜色（默认赛博青） |
| `bg` | String | `#05070A` | cyber：整屏背景色（默认近黑） |
| `eye-scale` | Number | `0.78` | cyber：两眼合计宽度占画布比例 |
| `spread` | Number | `0.5` | cyber：两眼横向间距比例 |
| `glow` | Number | `1` | cyber：辉光强度，0 关闭 |
| `tilt` | Number | `0` | cyber：整体倾斜角（度） |

### 方法

通过 `this.selectComponent('#bot')` 取得组件实例后调用：

| 方法 | 说明 |
|---|---|
| `setState(state)` | 切换统一状态，并触发 `statechange` |
| `setMood('happy'|'neutral')` | 切换心情 |
| `setExpression(id)` | bloub：切换表情 |
| `setShape(id)` | bloub：切换形状 |
| `setDefinition(idOrObj)` | oba：切换头像定义 |
| `setLook(x, y)` | 视线目标，取值 -1..1；不传参数则释放 |
| `playSequence(blocks)` | 播放状态时间线，返回 boolean |
| `stopSequence()` | 停止时间线 |
| `pause()` / `resume()` | 暂停/恢复时间线 |
| `getStatus()` | 返回当前引擎、状态、运行时长等 |

### 事件

| 事件 | detail |
|---|---|
| `statechange` | `{ state, label, index? }` |
| `ready` | `{ engine }` |
| `error` | `{ message }` |

---

## 状态映射表

两套引擎的状态集并不相同，组件层做了收敛：

| 统一状态 | 含义 | → oba | → bloub |
|---|---|---|---|
| `idle` | 空闲 | idle | idle |
| `thinking` | 思考中 | thinking | thinking |
| `working` | 执行中 | working | play |
| `waiting` | 等待中 | waiting | sleep |
| `blocked` | 受阻 | blocked | alert |
| `done` | 完成 | done | wink |
| `happy` | 开心 | done + happy mood | wink |
| `error` | 出错 | blocked | exclaim |
| `listening` | 聆听 | waiting | wide |
| `sleep` / `alert` / `notify` / `orbit` / `swirl` / `burst` / `comet` | 表现力扩展 | 降级到最接近语义 | 原生支持 |

> oba 的六种核心状态恰好对应大模型生命周期；bloub 的 `orbit`/`burst` 等叙事状态适合做加载演出。
> `cyber` 是 oba 家族的一个头像（`definition="cyber"`），复用 oba 的状态映射。

---

## 赛博眼头像（definition="cyber"）

赛博眼是 **oba 家族里的一个新头像**（与 `mug`/`cat`/`rocket` 并列），不是独立引擎，也不是一组新表情。切换方式就是换 `definition`：

```xml
<bot-avatar id="cyber" engine="oba" definition="cyber" state="idle" size="{{200}}" />
```

它是一张**反色头像**：正常头像是「亮身 + 黑眼」，赛博眼是「黑屏 + 亮眼」——整个画布作为黑底（默认 `#05070A`），不画身体轮廓，只把一对放大的眼睛用赛博青 `#00F0FF` 着色并发光。适合做大模型"正在思考/在线"的沉浸式状态灯、Loading、桌面宠物眼神。

**眼睛驱动来自 Open Bot Avatar**（睁眼 / 眨眼压扁 / 视线都原样保留）；**眼睛的立体造型移植自 bloub 的球面眼模型**：两只眼位于虚拟球面两侧，经头朝向旋转后靠球缘的一只会自然压缩、倾斜，形成体积感。两套算法均为 MIT，详见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。

`thinking`/`blocked` 状态上游原本会隐藏眼睛（让位给思考点/感叹号），赛博眼头像会用确定性眨眼兜底，保证眼睛始终在场且会眨。

```xml
<bot-avatar
  id="cyber"
  engine="oba"
  definition="cyber"
  state="idle"
  size="{{200}}"
  eye-color="#00F0FF"
  bg="#05070A"
  eye-scale="{{0.78}}"
  glow="{{1}}"
  follow="{{true}}"
/>
```

调参建议：`eye-scale` 控制眼睛大小（默认 0.78）；`spread` 控制两眼间距；`glow=0` 关闭辉光可省性能；换配色改 `eye-color` / `bg` 即可。旧写法 `engine="cyber"` 仍兼容，等价于 `engine="oba" definition="cyber"`。

---

## 接入大模型机器人

推荐把大模型的流式事件直接转成组件状态：

```js
Page({
  async askBot(question) {
    const avatar = this.selectComponent('#bot');
    avatar.setState('thinking');

    const res = await wx.request({
      url: 'https://your-api.example.com/chat',
      method: 'POST',
      data: { question },
      responseType: 'text' // 或 SSE 流
    });

    avatar.setState('working');
    // ...处理流式返回，逐段更新界面

    avatar.setState('done');
    avatar.setMood('happy');
  },

  onNetworkError() {
    this.selectComponent('#bot').setState('error');
  }
});
```

如果用户中断生成：

```js
onStop() {
  const avatar = this.selectComponent('#bot');
  avatar.setState('idle');
  avatar.setLook(null, null);
}
```

首页 `pages/index` 里的 `simulateAgent()` 演示了完整时间线编排，可直接参考。

---

## 目录结构

```
components/bot-avatar/
  index.js / wxml / wxss / json   # 小程序自定义组件
  api.js                          # 统一 API 与状态映射
  defs/oba-defs.js                # 16 个官方定义 + 新增 cyber（共 17 款）
  engines/
    oba.js                        # Open Bot Avatar 纯计算核心（tsc 编译打包）
    bloub.js                      # bloub 纯函数引擎（tsc 编译打包）
  renderers/
    svgpath.js                    # SVG path → Canvas 2D 命令
    canvas2d.js                   # 矩阵/渐变/圆角等工具
    oba.js                        # oba 帧绘制
    bloub.js                      # bloub 帧绘制（mask 的 clip 等效实现）
    cyber.js                      # 赛博眼：反色 + bloub 球面立体眼 + 辉光
```

## 已知限制

1. **材质裁剪**：oba 的 `fluffy` / `glass` 依赖 WebGL2 shader，小程序只有 WebGL1，本组件只保留默认 `flat` 渲染。
2. **CSS 3D 场景**：oba 的 `renderAvatarScene` 未接入，使用 Canvas 2D 单层绘制。
3. **导出能力**：上游支持 SVG/PNG/GIF/MP4 导出，本组件不内置；如需素材请在 Web 端生成。
4. **Path2D**：没有使用 `new Path2D(svgString)`（真机不支持），全部走自研 path 解析器。
5. **性能**：列表场景请使用 `still`，并控制同屏活动 canvas 数量（建议 ≤ 5）。
6. **商标**：bloub 是对 x.ai 头像的独立视觉重现，与 x.ai 无官方关联；请勿在产品中使用 x.ai 名称或 Logo。

## 许可

本项目代码为 MIT，第三方引擎的署名与许可见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
