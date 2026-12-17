<div align="center">

# Vane WeChat Studio

**把 X（Twitter）推文/长文，或飞书、Notion、ChatGPT 与任意网页内容，一键变成「苹果高级感」微信公众号草稿。**

*支持输入：X 推文 / X Article · 飞书文档 · Notion · ChatGPT · 任意网页复制 · Markdown*  
*零第三方依赖 · 纯本地运行 · 图片与动效全自动上传微信素材库*

[![License: MIT](https://img.shields.io/badge/License-MIT-1d1d1f.svg?style=flat-square)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-0071e3.svg?style=flat-square)](https://nodejs.org)
[![X @VaneAILab](https://img.shields.io/badge/X-@VaneAILab-000000.svg?style=flat-square)](https://x.com/VaneAILab)
[![dinggao.design](https://img.shields.io/badge/UI%20Motion%20Library-dinggao.design-133dcc.svg?style=flat-square)](https://dinggao.design/)

[简体中文](./README.md) · [English](./README.en.md)

</div>

---

> 🎬 **上传 GitHub 时，直接把根目录的 `Vane-WeChat-Studio-Demo.mp4` 拖进此处的 README 编辑器，GitHub 会自动生成高清免跳转播放器（提交前删掉这行提示即可）。**

---

## 为什么做这个工具？

在 X 上写完一篇中文推文或 X Article 长文，同步到微信公众号时总是卡在最后三件事：

1. **排版一股默认文档味**：花哨模板太俗，自己手调太费时间。
2. **图片粘贴全失败**：X 的图片域名在国内无法直连，直接复制过去必裂图。
3. **动效短视频放不进去**：发 UI 动效或演示视频，手动转 GIF 再上传折腾半天。

**Vane WeChat Studio** 把整条链路压缩到一步：**贴链接 → 实时预览 → 推至微信草稿箱**。

---

## 核心亮点

- **X 链接一键直抓（实时进度提示）**：支持单条推文、长推、引用推文与 X Article 长文章，自动提取标题、加粗、代码块、封面与高清原图。
- **全平台「粘贴即排版」**：直接从 **飞书文档、Notion、ChatGPT 或任意网页** `Cmd+V` 复制粘贴，自动清洗富文本并转为干净的苹果风 Markdown；同时支持 **`Cmd+V` 贴截图**、**拖放图片** 与一键中英混排加空格。
- **4 套一眼立判的设计师级主题**（预览画廊随主题联动）：
  - **苹果 Bento**（纯白 + 18px 无边框灰卡 + Keynote 纯黑宣言，苹果官网感）
  - **编辑部杂志**（微暖纸白 `#FCFBF9` + 宋体衬线大标题 + 通栏细线 + 大引号）
  - **博朗精密**（冷白底 + 2px 粗黑顶线 + `SEC.01` 等宽标 + 1px 细框网格）
  - **深空黑 Pro**（整篇 `#0A0B0E` 深空黑发布页 + 炭灰卡片 + 冰蓝焦点，微信 100% 兼容）
- **丝滑编辑体验**：支持 **左右双栏双向同步滚动** 与 **本地历史草稿抽屉**（自动保留最近 15 篇，新建/导入不误覆盖）。
- **内置 2.35:1 苹果风封面生成器**：支持深黑 Keynote / 苹果浅灰 / 光学纯白三种舞台，2× 高清 PNG 导出或一键设为当前草稿封面。
- **直推微信公众号草稿箱（图片全自动）**：调用微信官方接口自动把封面和全部正文图片上传至微信素材库（`mmbiz.qpic.cn`），彻底告别裂图；本机装有 `ffmpeg` 时还会自动将 X 短视频转为流畅 GIF 一并上传。
- **100% 本地与隐私安全**：零外部 npm 依赖，公众号 `AppID / AppSecret` 仅保存在你的本机配置文件中，绝不经过任何第三方服务器。

---

## 快速开始（3 种方式任选）

> 前置要求：本机安装 [Node.js 20+](https://nodejs.org/)（无需安装任何其他依赖包）。

### 方式一：`npx` 一行命令（最快）

```bash
npx vane-wechat-studio
```

自动启动本地服务并打开浏览器 `http://localhost:3456`。配置保存在 `~/.vane-wechat-studio/`，下次运行无需重填。

### 方式二：下载 Release 双击即用（适合非技术创作者）

1. 前往本仓库右侧 **Releases** 下载最新压缩包 `vane-wechat-studio-v1.x.x.zip` 并解压。
2. **macOS**：直接双击 **`Vane WeChat Studio.app`**（不弹黑框终端；首次启动后可把 `.app` 拖到桌面或 Dock 程序坞随时一点就开）。
3. **Windows**：直接双击 **`启动排版工具.bat`**。

### 方式三：克隆源码运行（适合开发者二开 / 自定义主题）

```bash
git clone https://github.com/VaneAi888/vane-wechat-studio.git
cd vane-wechat-studio
npm start
```

浏览器访问 `http://localhost:3456`。所有排版主题都在 `public/renderer.js` 中，模块化设计，方便随时扩展你自己的风格。

---

## 1 分钟配置「微信公众号草稿箱直推」（保姆级教程）

> **个人未认证订阅号也能免费使用！** 配置只需一次，以后每次点「推至草稿箱」，封面图、正文高清图和动效 GIF 都会自动传进微信素材库。

### 第 1 步：管理员登录微信公众平台
用**电脑浏览器**打开 [https://mp.weixin.qq.com/](https://mp.weixin.qq.com/)，使用**公众号管理员本人微信**扫码登录（注意：运营者账号和手机端订阅号助手无法查看开发者密码）。

### 第 2 步：找到「开发密钥」
在左侧导航栏滑到最底部，展开 **「设置与开发」** → 点击 **「开发接口管理」**（部分老版账号叫 **「基本配置」**），就能看到 **「开发密钥 / 公众号开发信息」** 卡片。

### 第 3 步：获取 AppID 与 AppSecret
1. 复制 `wx` 开头的 **AppID**。
2. 点击 **AppSecret** 右侧的 **「启用 / 生成 / 重置」**，用管理员微信扫码后会弹出一串 32 位密码。
3. **微信只显示这一次**，立刻复制并粘贴到本工具右上角 **「公众号配置」** 中保存（密钥仅存在你的本机 `.config.json` 中，不上传任何第三方服务器）。

### 第 4 步：添加 API IP 白名单（开代理 / 梯子必看）
1. 在本工具「公众号配置」里直接点 **「测试连接」**。
2. 如果你还没加白名单（或因为开了代理分流导致微信识别到直连宽带 IP），红框会提示 `40164` 并自动提取出 **微信实际识别到的出口 IP**。
3. 点红框里的黑色按钮一键复制该 IP → 回到公众号后台点 **「API IP 白名单 → 编辑」** → 换行粘进去保存（支持填多个 IP）。
4. 回到工具再点 **「测试连接」** 变绿即大功告成！

### 可选增强：X 动效短视频自动转 GIF

如果你的文章包含 X 动效短视频，安装 `ffmpeg` 后工具会在抓取时自动将其转为流畅轻量化 GIF，并随正文一起推送到微信草稿箱：

```bash
# macOS
brew install ffmpeg

# Windows (winget)
winget install Gyan.FFmpeg
```

---

## 苹果积木快捷语法

工具栏已提供一键按钮，也支持直接手写：

- `## 01 章节标题` → 等宽强调色眉标 + 无边框大标题
- `~ 铺垫文字，**核心结论**。` → 苹果官网招牌「灰黑点睛句」
- `:::bento 标题 ... :::` → `#F5F5F7` 18px 大圆角 Bento 卡片（内部用 `---` 分隔）
- `:::compare ... :::` → 弱对比（灰）vs 强对比（黑粗）双态卡片
- `:::keynote 眉标 ... :::` → `#0D0E11` Keynote 纯黑宣言 / 大数字卡
- `:::steps ... :::` → 带 `01`～`05` 等宽蓝序号的步骤卡片

---

## 关于作者 / About Author

由 **不叫韦恩（[@VaneAILab](https://x.com/VaneAILab)）** 设计与开发。

- **X (Twitter)**：[https://x.com/VaneAILab](https://x.com/VaneAILab) — 持续分享 AI 设计、动效与独立创作者工作流
- **定稿 Dinggao**：[https://dinggao.design/](https://dinggao.design/) — 如果你喜欢这个工具克制、精确的视觉品味，欢迎逛逛我做的 **UI 动效定稿库**（126+ 零依赖单文件动效，免费在线试玩，一键复制给 AI 复刻）

---

## License

[MIT](./LICENSE) © 2026 不叫韦恩 (@VaneAILab)
