# KeeWeb ZTools 插件项目记忆

## 项目概述
- 原为 uTools 插件，已改造为 ZTools 插件
- KeePass 密码管理器，基于 keeweb 开源项目

## 关键改造点（utools → ztools）
1. `plugin.json`: `pluginName` → `name`，新增 `title` 字段，`type: "window"` → `type: "over"`
2. `preload.js`: `window.utools` → `window.ztools`
3. 新建 `launcher-ztools.js`、`auto-type-emitter-ztools.js`、`io-ztools-cache.js`、`storage-ztools.js`
4. 引用文件（index.js, io-cache.js, storage/index.js, features.js, storage-base.js, kdbxweb-init.js）全部改为 ztools
5. `Launcher.platform()` 返回 `'ztools'`，factory 自动加载对应 emitter

## ZTools API 与 uTools 差异
- 全局对象: `window.ztools` (而非 `window.utools`)
- 无 `getCurrentBrowserUrl()`，改用 clipboard 读取 URL
- `onPluginEnter` 的 type 值为 `'text'|'regex'|'over'`（无 `'window'`）
- `simulateKeyboardTap` 参数一致
- `db` API 结构一致（put/get/remove/postAttachment/getAttachment）
- `getPath`、`showSaveDialog`、`shellOpenExternal`、`copyText` 等方法一致
- `setSubInput` 的 onChange 回调参数是 `string`（而非 utools 的 `{text}` 对象）

## 构建环境
- Node 22 需要 `NODE_OPTIONS=--openssl-legacy-provider`
- node-sass 不支持 Node 22，需替换为 Dart Sass (`sass@1.56.0`)
- webpack sass-loader 需配置 `implementation: require('sass')`

## 构建命令
- `npm run build-ztools` 替代原来的 `npm run build-utools`
- 实际构建: `NODE_OPTIONS=--openssl-legacy-provider npx grunt --bate`

## 插件包格式
- `.zpx` 是 ZIP 压缩，包含 `plugin.json`、`preload.js`、`logo.png`、`dist/`
- 安装位置: `%APPDATA%/ZTools/plugins/{插件名}/`

## 代码审查发现的问题（已修复）
- `window.require.fs` → `window.require('fs')`（launcher-ztools.js）
- `fileExistsSync` 逻辑反转 → try-catch 包裹 `accessSync`
- `getClipboardText`/`clearClipboardText` 添加 try-catch
- `setGlobalShortcuts` 改为空函数
- `db.remove(id)` 改为先 `get()` 再 `remove(existing)`
