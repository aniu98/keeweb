# KeePass 密码管理 · ZTools 插件

基于 [KeeWeb](https://github.com/keeweb/keeweb) 改造的 ZTools 密码管理插件，直接读写 KeePass 的 `.kdbx` 数据库文件。

支持分组 / 图标 / 标签 / Markdown 备注 / 附件 / 历史记录 / 回收站 / 自动过期 / TOTP 一次性密码，
支持拼音检索、应用与网址匹配、自动填充、密码生成，以及本地文件、坚果云、WebDAV、Google Drive、OneDrive、Dropbox 等存储。
数据库与 KeePass 生态互通，手机上可用 KeePass2Android、MiniKeePass 等 App 打开同一个文件。

- 当前版本：**0.5.7**
- 作者：牛亚宾
- 仓库：<https://github.com/aniu98/keeweb>

## 安装

### 从 Release 安装（推荐）

1. 打开 [Releases](https://github.com/aniu98/keeweb/releases) 下载最新 `keeweb-ztools.zpx`
2. 在 ZTools 中安装该插件包
3. 重启 ZTools，搜索 `密码`、`keepass` 或 `password` 唤起插件

### 手动安装

```bash
unzip keeweb-ztools.zpx -d ~/.ztools/plugins/keepass
```

确认目录结构为 `~/.ztools/plugins/keepass/plugin.json`，然后重启 ZTools。Windows 下对应目录为 `%USERPROFILE%\.ztools\plugins\keepass`。

## 使用

| 操作 | 方式 |
| --- | --- |
| 打开插件 | 搜索 `密码` / `keepass` / `password` |
| 打开数据库 | 点击「打开」，选择本地 `.kdbx` 文件 |
| 新建数据库 | 点击「新建」 |
| 检索 | 顶部输入框，支持拼音与网址匹配 |
| 自动填充 | 选中记录后按 `Ctrl+T`（macOS 为 `Cmd+T`），或在超级面板选择「自动填充」 |
| 生成密码 | 搜索 `生成密码`，或在插件内点击生成入口 |
| 复制字段 | 点击字段标题 |

### 打开本地文件会写回原文件

通过「打开」选择的 `.kdbx` 会绑定到该文件的真实路径，修改后自动保存回原文件（默认开启「自动保存更改」，可在 设置 → 文件 中调整，并支持保存时备份）。

如果你看到「您要打开的文件将存储在当前应用中，您所做的变更不会写回到文件系统中」的提示，说明插件没有拿到文件真实路径——0.5.7 已修复该问题，重启 ZTools 后不再出现。若在普通浏览器中打开 `dist/index.html`，浏览器沙箱本身不允许写回磁盘，只能用 设置 → 文件 → 保存到… 手动导出。

## 自动填充

自动填充通过模拟键盘输入实现，匹配依据是记录的**网站**与**备注**字段：

- 填**网站**：匹配当前浏览器地址
- 填**备注**：匹配应用程序名，建议只写应用名，如 `Terminal`、`QQ`

### macOS 需要授权

首次使用自动填充时，需在「系统设置 → 隐私与安全性 → 辅助功能」中勾选 ZTools，否则模拟按键不会生效。

### 高级用法示例

**1. 自动登录 SSH**

新建一个分组，把分组的「自动键入序列」改为：

```
ssh{SPACE}{USERNAME}@{URL}{ENTER}{DELAY 500}{PASSWORD}{ENTER}
```

在该分组下新建记录，备注填远程工具名（如 `Terminal`、`putty`）。打开终端后唤起超级面板选择「自动填充」即可。

**2. 快捷回复**

新建一个分组，自动键入序列改为：

```
{TITLE}{ENTER}
```

在该分组下新建记录，标题填回复内容（如 `你好，世界`），网站填目标应用名（如 `QQ`）。在聊天窗口唤起超级面板选择「自动填充」。

## 数据与存储

| 内容 | 位置 |
| --- | --- |
| 插件本体 | `~/.ztools/plugins/keepass` |
| 插件设置 | ZTools 插件数据库 |
| 离线缓存 | `~/.ztools/OfflineFiles`（打开过的数据库副本，用于原文件不可用时恢复） |
| 渲染进程缓存 | `~/.ztools/Partitions/keepass`（Chromium 缓存，可安全删除） |

第三方存储（坚果云 / WebDAV / Google Drive / OneDrive / Dropbox）在 ZTools 内通过 XHR 直连，无需额外配置代理。

## 从源码构建

环境要求：Node.js 18+（本项目在 Node 24 下验证），首次需 `npm install`。

```bash
# 构建前端产物到 dist/
NODE_OPTIONS=--openssl-legacy-provider node node_modules/grunt/bin/grunt

# 跑测试（67 个用例）
PUPPETEER_EXECUTABLE_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
NODE_OPTIONS=--openssl-legacy-provider node node_modules/grunt/bin/grunt test

# 打包插件
rm -rf ztools && mkdir -p ztools
cp -r dist ztools/ && cp keepass.png plugin.json preload.js README.md ztools/
(cd ztools && zip -qr ../keeweb-ztools.zpx .)
```

说明：

- 必须加 `NODE_OPTIONS=--openssl-legacy-provider`，否则 webpack 4 在新版 Node 下会因 OpenSSL 3 报 `digital envelope routines::unsupported`
- `node_modules/.bin/grunt` 是 shell 脚本，用 `node` 直接执行会报语法错误，请用 `node node_modules/grunt/bin/grunt`
- 测试用的 puppeteer 5.5 在 Apple Silicon 上会硬编码 `/usr/bin/chromium-browser`，需通过 `PUPPETEER_EXECUTABLE_PATH` 指向本机 Chrome
- `dist/` 未纳入版本控制，`ztools/` 与 `keeweb-ztools.zpx` 已入库；改代码后务必重新构建再打包，否则 Release 里挂的是旧包

## 目录结构

```
plugin.json              ZTools 插件清单（版本号以此为准）
preload.js               插件预加载脚本（注入 require / 还原 File.path）
dist/                    构建产物（未入库）
ztools/                  打包暂存目录（入库）
keeweb-ztools.zpx        可分发的插件包（入库）
app/scripts/comp/launcher/launcher-ztools.js   ZTools 平台适配层
app/scripts/comp/launcher/launcher-electron.js 桌面版适配层
app/scripts/auto-type/                        自动填充实现
app/styles/                                   样式与图标字体
build/                                        构建脚本与 webpack 配置
```

## 常见问题

**打开数据库提示 InvalidKey**
凭据不匹配：密码错误，或该数据库需要密钥文件 / YubiKey 挑战响应。在打开面板点击「密钥文件」一并选择 `.key` 文件。

**自动填充没有反应**
macOS 检查是否已给 ZTools 辅助功能权限；确认记录的网站或备注与当前窗口匹配。

**图标显示成乱码文字**
0.5.7 已修复（Dart Sass 下图标码点计算方式变更）。若仍出现，说明加载的是旧构建，重启 ZTools。

**修改后没有写回文件**
确认提示「不会写回文件系统」没有出现；出现则说明未拿到真实路径，请重启 ZTools 使用 0.5.7 及以上版本。

## 更新日志

### 0.5.7

- 修复打开本地 `.kdbx` 后提示「变更不会写回文件系统」：Electron 32+ 移除了 `File.path`，改用 `webUtils.getPathForFile` 还原，修改可直接写回原文件
- 修复缓存只能写入一次的问题：改用文件缓存（`~/.ztools/OfflineFiles`），避免 ZTools 附件接口同 id 重复写入返回 conflict
- 修复 CSP 拦截宿主注入的内联样式（`style-src` 放开 `'unsafe-inline'`）
- 修复图标字体码点计算错误导致的乱码
- 修复启动报 `Cannot find module './auto-type-helper-ztools'`
- 修复 `getAppPath` 使用 `__dirname` 导致的启动异常
- 移除会触发上游构建的 GitHub Actions 工作流

### 0.5.3

- 添加生成密码的入口

### 0.5.2

- 适配 uTools 2.0 版本 API（本插件早期基于 uTools）

### 0.5.1

- 修复新建密码文件不能保存到坚果云的 bug

### 0.5.0

- 实现唤起超级面板自动填充用户密码，支持网址匹配和应用匹配

### 0.4.1

- 修复 Windows 下没有自动获取并检索当前网址（感谢 [anrgct](https://github.com/anrgct)）

### 0.4.0

- 实现第三方插件 ChromeKeePass
- 升级数据结构

### 0.3.0

- 合并上游代码
- 添加拼音搜索

## 开源协议

本项目基于 [KeeWeb](https://github.com/keeweb/keeweb)（MIT License，Copyright (c) 2020 Antelle）改造，同样以 MIT License 发布。
