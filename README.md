# Enter Approve · 回车批准

PI-Desktop 插件：权限请求弹出时，**按 Enter 批准（允许一次）、Esc 拒绝**，无需鼠标。

A PI-Desktop plugin: approve pending permission requests with Enter, reject with Esc — no mouse required.

## 功能

| 弹出类型 | Enter | Esc |
|---|---|---|
| 工具权限卡 | 允许一次 | 拒绝 |
| 计划 / Goal 审批条 | 批准（按当前选中的权限模式） | 拒绝 |
| Agent 提问卡 | 提交已选答案 / 下一题 | 拒答 |

防误触保护：
- 输入框有内容时 Enter 正常发送消息，不会误批准
- 忽略 Ctrl/Alt/Meta 组合键与长按重复触发
- 菜单 / 模态弹窗打开时让位宿主键盘逻辑
- 按钮禁用（处理中）时不触发

## 要求

- PI-Desktop ≥ 0.24.0（界面结构依赖此版本）

## 安装

- 方式一（推荐）：下载 Releases 中的 `local.enter-approve-0.1.0.piplug` → 扩展页 → 安装本地插件包 → 批准 `renderer.extension` 权限
- 方式二（开发加载）：扩展页 → 加载本地插件 → 选择本仓库目录

## 工作原理

manifest 声明 `renderer.extension`，宿主把 `renderer.js` 加载进主窗口文档；窗口级 keydown 捕获监听定位待处理请求卡片并触发其原生按钮——等价于亲手点击，走宿主原有批准流程，无额外确认弹窗。

## 限制

- 不改变权限策略：是否弹卡仍由会话权限模式决定
- 仅作用于主窗口中的请求卡片
- 依赖 0.24.0 的 DOM 类名；宿主大版本升级后若按键失效，更新 `renderer.js` 选择器即可

## 开发

目录结构：`manifest.json` / `main.js` / `renderer.js` / `package.json`，用 PI-Desktop 的 PluginCheck 校验。

## License

MIT