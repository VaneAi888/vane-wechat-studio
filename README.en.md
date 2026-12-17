<div align="center">

# Vane WeChat Studio

**Turn X (Twitter) posts/articles, or content pasted from Feishu, Notion, ChatGPT, and any webpage into Apple-grade WeChat Official Account drafts in one click.**

*Supported inputs: X Tweets / X Articles · Feishu · Notion · ChatGPT · Web Rich Text · Markdown*  
*Zero dependencies · 100% local · Auto image & GIF upload to WeChat Draft Box*

[![License: MIT](https://img.shields.io/badge/License-MIT-1d1d1f.svg?style=flat-square)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-0071e3.svg?style=flat-square)](https://nodejs.org)
[![X @VaneAILab](https://img.shields.io/badge/X-@VaneAILab-000000.svg?style=flat-square)](https://x.com/VaneAILab)
[![dinggao.design](https://img.shields.io/badge/UI%20Motion%20Library-dinggao.design-133dcc.svg?style=flat-square)](https://dinggao.design/)

[简体中文](./README.md) · [English](./README.en.md)

</div>

---

https://github.com/user-attachments/assets/508343fe-d85d-40f2-b8c5-db0783a0e43a

---

## Features

- **1-Click X Import with Live Progress**: Paste any X tweet, note tweet, or X Article URL to automatically parse headings, bold text, code specs, cover art, and full-resolution images.
- **Universal Smart Paste**: Copy & paste directly from **Feishu, Notion, ChatGPT, or any webpage** — rich HTML automatically converts into clean Apple-style Markdown. Also supports pasting screenshots (`Cmd+V`) and drag-and-drop images.
- **4 Distinct Designer Themes** (with ambient preview stage sync): **Apple Bento**, **Editorial Magazine** (warm paper + serif), **Braun Precision** (Swiss 1px grid), and **Space Black Pro** (full `#0A0B0E` dark mode, 100% WeChat-compatible).
- **Effortless Editing**: Bidirectional **sync-scroll** between editor and iPhone preview, plus a slide-over **local draft history** (up to 15 drafts).
- **Built-in 2.35:1 Apple Cover Generator**: Export crisp 2× Retina PNG covers or apply directly to your WeChat draft.
- **Direct WeChat Draft Box Sync**: Automatically uploads the cover and every inline image (plus auto-converted GIFs from short X videos when `ffmpeg` is installed) to WeChat's official CDN (`mmbiz.qpic.cn`) and creates a ready-to-publish draft.
- **Local & Private**: Zero npm dependencies. Your WeChat `AppID` and `AppSecret` stay strictly on your own machine.

## Quick Start

Requires [Node.js 20+](https://nodejs.org/).

### Option 1: `npx` (Fastest, zero install)

```bash
npx github:VaneAi888/vane-wechat-studio
```

### Option 2: Pre-packaged Release (macOS & Windows)

Download the latest `.zip` from **Releases**, extract, and double-click:
- **macOS**: `Vane WeChat Studio.app` (no Terminal window; pin to your Dock after first launch)
- **Windows**: `启动排版工具.bat`

### Option 3: From Source

```bash
git clone https://github.com/VaneAi888/vane-wechat-studio.git
cd vane-wechat-studio
npm start
```

Open `http://localhost:3456`.

## Author & More Projects

Created by **Vane ([@VaneAILab](https://x.com/VaneAILab))**.

- **X (Twitter)**: [https://x.com/VaneAILab](https://x.com/VaneAILab)
- **Dinggao UI Motion Library**: [https://dinggao.design/](https://dinggao.design/) — 126+ designer-finalized, zero-dependency UI motion components you can play with live and copy straight into AI coding tools.

## License

[MIT](./LICENSE) © 2026 Vane (@VaneAILab)
