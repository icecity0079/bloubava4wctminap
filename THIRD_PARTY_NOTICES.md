# 第三方来源与许可声明

本项目聚合了两套开源引擎，并新增一个由本项目设计的反色头像。两套引擎的原始算法、测量数据、几何定义与头像素材均归原作者所有，本项目仅做小程序适配与统一 API 封装。

---

## 1. Open Bot Avatar

- **仓库**：https://github.com/DominikScholz/open-bot-avatar
- **作者**：Dominik Scholz
- **许可**：MIT License
- **引用范围**：
  - `components/bot-avatar/engines/oba/` —— 由 `packages/core/src/` 的纯计算模块经 TypeScript 编译为 CommonJS，未修改源码逻辑；原 DOM 层（`src/dom/`）未引入。
  - `components/bot-avatar/defs/oba-defs.js` —— 原样取自 `gallery/` 的 16 个社区头像定义；第 17 个 `cyber` 头像由本项目新增（见第 3 节）。
  - `renderers/oba.js` —— 本项目新写的 Canvas 2D 渲染层，用于替代上游的浏览器 DOM 渲染器。
- **上游能力保留**：JSON 定义规格、轮廓体积推断、六种状态、两种心情、视线与动画状态机、静态帧数据输出。
- **未引入**：Web 编辑器、fluffy/glass（WebGL2 shader）材质、CSS 3D scene 渲染器。

## 2. bloub

- **仓库**：https://github.com/axelior/bloub
- **作者**：Jérémy Perret
- **许可**：MIT License
- **引用范围**：
  - `components/bot-avatar/engines/bloub/` —— 由 `src/bot/` 全量纯函数引擎经 TypeScript 编译为 CommonJS，未修改测量常量与动画逻辑。`*.test.ts` 未引入。
  - `renderers/bloub.js` —— 本项目新写的 Canvas 2D 渲染层，用于替代上游的 Vue/SVG 组件。
  - `renderers/cyber.js` —— 赛博眼头像的**立体眼算法**移植自 `src/bot/face.ts` 的球面眼模型（`spin()` 旋转、`EYE_SPLIT=15.46`、`REST_GAZE={yaw:28.49,pitch:28.62,roll:-13}`）。两只眼放在虚拟球面两侧，经头朝向旋转后靠球缘的一只自然压缩/倾斜，形成体积感；反色外观与辉光由本项目新增。
- **上游能力保留**：14+ 状态形变、逐帧测量得出的轮廓/眼睛参数、8 种形状、12 种颜色、16 种表情、时间线编排、纯函数采样引擎。
- **未引入**：Vue UI、SVG/PNG/GIF/MP4 导出管线、多语言界面。

### 关键适配说明

上游用 SVG `<mask>` 把眼睛挖成身体上的洞。小程序 WXML 没有内联 SVG 组件，本项目改用等效实现：

1. 先用 `paper` 色填充身体路径作为底；
2. 将后续绘制裁剪到身体轮廓内；
3. 用 `ink` 填满，再用 `paper` 色绘制眼睛与缺口。

这样眼睛滑到轮廓边缘时同样会被自动裁掉，与上游 mask 行为一致。几何数据完全来自上游引擎，未作改动。

---

## 3. 赛博眼头像（本项目新增）

`definition="cyber"` 是本项目在 oba 家族里新增的**第 17 个头像**，不属于任何上游项目，其技术构成是三者的组合：

| 组成 | 来源 |
|---|---|
| 定义规格、状态 / 眨眼 / 视线驱动 | Open Bot Avatar（`api.js` 的 17 状态映射 + eye mark 的 height / dx / dy） |
| 立体胶囊眼造型（球面旋转 / 位姿） | bloub `src/bot/face.ts` 球面眼模型（见第 2 节） |
| 反色外观、辉光、整屏黑底 | 本项目新增（`#05070A` 底 + `#00F0FF` 眼 + shadowBlur 辉光） |

身体路径由本项目绘制；赛博眼不画身体轮廓，而是把整个画布作为黑底。旧写法 `engine="cyber"` 仅为兼容别名，等价于 `engine="oba" definition="cyber"`。

---

## 4. 商标与品牌边界

MIT 许可覆盖的是**代码**，不覆盖被模仿的设计、名称与商标。

bloub 是对 x.ai bot avatar 的独立视觉重现，上游 README 明确声明与 x.ai 无官方关联。使用本项目时：

- 不得在产品中使用「x.ai」「Grok」等名称、Logo 或暗示官方合作的表述；
- 如需对外描述，使用「bloub 风格头像」等中性说法；
- Open Bot Avatar 与 bloub 的名称及作者署名应照实保留。

---

## 5. 本项目修改清单

相对两套上游项目，本项目做了以下改动：

1. 用 TypeScript 编译器将纯计算模块编译为 CommonJS，去除 `.ts` 扩展名依赖，适配小程序模块系统。
2. 新增 SVG path 解析与 Canvas 2D 绘制层（小程序不能使用内联 SVG，Path2D 传 SVG 字符串在真机不可靠）。
3. 新增统一 API 层：状态名归一化、跨引擎状态映射、控制器接口统一、时间单位为秒。
4. 新增小程序自定义组件外壳、触摸视线跟随、动画帧循环与属性观察。
5. 新增演示页面与大模型接入示例。
6. 新增反色赛博眼头像：复用 oba 状态驱动、移植 bloub 球面眼造型，反色外观与辉光为本项目设计（见第 3 节）。

本项目自身代码以 MIT 许可发布，详见 [LICENSE](./LICENSE)。
