# KeeWeb for ZTools

KeePass是一款开源的密码管理工具。而这是一款基于keeweb的ZTools密码管理插件。

支持密码分组/图标/标签/markdown备注/附件/历史/回收站/自动过期/TOTP一次性密码/google验证码等。
支持快速 检索网站/应用程序 密码，拼音搜索，自动填充内容。
支持第三方存储：本地/坚果云/webdev/google drive/oneDrive/Dropbox等
支持快速生成密码
keepass生态支持手机端app，例如Keepass2Android/minikeepass(IOS)等

【提示】
如果不想每次打开都需要输入密码，可关闭ZTools的【隐藏插件后完全退出】
使用到自动填充时，软件名称请使用ZTools的窗口信息中的应用字段。


【高级使用事例】
1. 自动登陆ssh

创建一个ssh的密码分组，并将自动键入序列改为
ssh{SPACE}{USERNAME}@{URL}{ENTER}{DELAY 500}{PASSWORD}{ENTER}
在此分组下创建一个ssh记录，其中备注设置为：Terminal/(你是用到的远程软件名称，例如putty)
打开你的Terminal/putty远程工具。激活超级面板，选择自动填充（若有多条记录，需要选择对应的记录）。将自动键入ssh username@url 回车 等待0.5 密码

2. 快捷回复

创建一个快捷回复的分组，并将自动键入序列改为
{TITLE}{ENTER}
在此分组下创建一个快捷回复记录,其中 标题/title 设置为 "你好，世界",网站设置为你需要使用到快捷回复的网址/软件名称(例如：QQ);
打开QQ聊天界面。激活超级面板，选择自动填充，选择对应的快捷回复消息即可

更多高级用法请自行探索

【开源代码】
https://github.com/qinyongliang/keeweb

预览

![](https://i.loli.net/2020/10/20/8rt27ETqRfGi4we.png)
![](https://i.loli.net/2020/10/20/dYH2nIgryopvkcS.png)

## 自动输入

![屏幕录制.gif](https://i.loli.net/2020/10/20/DZM3mRKF6g57pnE.gif)

> 选中某条记录后，按`CTRL+T`实现自动输入

## 超级面板自动输入

![autoType.gif](https://i.loli.net/2021/03/22/XNf2uaWGl1D4gRB.gif)

## 全局快捷键自动输入

需要在 `设置` --> `全局快捷键` 中添加快捷键，功能关键字为： `自动填充`

## 更新日志

### 0.5.3

添加生成密码的入口

### 0.5.2

适配utools2.0版本api

### 0.5.1

修复新建密码文件不能保存到坚果云的bug

### 0.5.0

1. 实现唤起超级面板 自动填充 用户密码

> 支持网址匹配和应用匹配，建议将应用名填入 `备注` 字段

> 应用名称可在填充时的界面中找到。


### 0.4.1

1. 修复windows下没有自动获取并检索当前网址
 
> 感谢 [anrgct](https://github.com/anrgct)


### 0.4.0

1. 实现第三方插件：ChromeKeePass
2. 升级数据结构

### 0.3.0

1. 合并上游代码
2. 添加拼音搜索
