#!/usr/bin/env node
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from '../server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(await fs.readFile(path.join(__dirname, '..', 'package.json'), 'utf8'));

const args = process.argv.slice(2);
let port = Number(process.env.PORT || 3456);
let shouldOpen = true;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '-h' || a === '--help') {
    console.log(`
  Vane WeChat Studio v${pkg.version}
  苹果高级感微信公众号排版与草稿箱直推工作台
  by 不叫韦恩 (@VaneAILab) · https://dinggao.design/

  Usage:
    npx github:VaneAi888/vane-wechat-studio [options]

  Options:
    -p, --port <number>   指定端口（默认 3456）
    --no-open             启动后不自动打开浏览器
    -v, --version         查看版本号
    -h, --help            显示帮助信息
`);
    process.exit(0);
  }
  if (a === '-v' || a === '--version') {
    console.log(pkg.version);
    process.exit(0);
  }
  if ((a === '-p' || a === '--port') && args[i + 1]) {
    port = Number(args[++i]) || 3456;
  }
  if (a === '--no-open') {
    shouldOpen = false;
  }
}

function openBrowser(url) {
  const platform = process.platform;
  let cmd, cmdArgs;
  if (platform === 'darwin') {
    cmd = 'open';
    cmdArgs = [url];
  } else if (platform === 'win32') {
    cmd = 'cmd';
    cmdArgs = ['/c', 'start', '', url];
  } else {
    cmd = 'xdg-open';
    cmdArgs = [url];
  }
  try {
    const child = spawn(cmd, cmdArgs, { detached: true, stdio: 'ignore' });
    child.unref();
  } catch {
    // ignore if headless
  }
}

const url = `http://localhost:${port}`;

// If already running on this port, open browser cleanly and exit
try {
  const r = await fetch(`http://127.0.0.1:${port}/api/health`);
  const j = await r.json();
  if (j?.ok) {
    console.log(`\n  Vane WeChat Studio 已在运行：${url}\n`);
    if (shouldOpen) openBrowser(url);
    process.exit(0);
  }
} catch {
  // not running yet
}

await startServer({ port, isCli: true });
if (shouldOpen) openBrowser(url);
