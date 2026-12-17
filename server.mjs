import http from 'node:http';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const ASSETS_DIR = path.join(__dirname, 'assets');

// Store user config & cache in ~/.vane-wechat-studio when invoked via npx / global npm install,
// while preserving local .config.json when running inside a cloned/unzipped project folder.
const RUNNING_IN_NODE_MODULES = __dirname.includes(`${path.sep}node_modules${path.sep}`);
const HAS_LOCAL_CONFIG = existsSync(path.join(__dirname, '.config.json'));
const DATA_DIR = RUNNING_IN_NODE_MODULES && !HAS_LOCAL_CONFIG
  ? path.join(os.homedir(), '.vane-wechat-studio')
  : __dirname;
const CACHE_DIR = path.join(DATA_DIR, '.cache');
const CONFIG_FILE = path.join(DATA_DIR, '.config.json');

await fs.mkdir(CACHE_DIR, { recursive: true });

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

let hasFfmpeg = false;
try {
  await execFileAsync('ffmpeg', ['-version']);
  hasFfmpeg = true;
} catch {
  hasFfmpeg = false;
}

// ---------------- Config Helpers ----------------

async function readConfig() {
  try {
    const raw = await fs.readFile(CONFIG_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {
      appId: '',
      appSecret: '',
      defaultAuthor: '',
      themeId: 'bento',
      accentId: 'apple-blue',
      appendFooterCredit: false,
    };
  }
}

async function writeConfig(next) {
  await fs.writeFile(CONFIG_FILE, JSON.stringify(next, null, 2), { mode: 0o600 });
}

// ---------------- HTTP Helpers ----------------

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJsonBody(req, maxBytes = 25 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) throw new Error('请求体过大');
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function hashKey(str) {
  return crypto.createHash('sha1').update(str).digest('hex').slice(0, 14);
}

function guessExtFromContentType(ct = '', fallbackUrl = '') {
  const lower = ct.toLowerCase();
  if (lower.includes('png')) return '.png';
  if (lower.includes('gif')) return '.gif';
  if (lower.includes('webp')) return '.webp';
  if (lower.includes('jpeg') || lower.includes('jpg')) return '.jpg';
  const ext = path.extname(fallbackUrl.split('?')[0]).toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) return ext;
  return '.jpg';
}

async function downloadToCache(url, prefix = 'media') {
  const key = `${prefix}_${hashKey(url)}`;
  const existing = (await fs.readdir(CACHE_DIR)).find(f => f.startsWith(key + '.'));
  if (existing) return `/cache/${existing}`;

  const resp = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' },
  });
  if (!resp.ok) throw new Error(`下载图片失败 (${resp.status}): ${url}`);
  const buf = Buffer.from(await resp.arrayBuffer());
  const ext = guessExtFromContentType(resp.headers.get('content-type') || '', url);
  const filename = `${key}${ext}`;
  await fs.writeFile(path.join(CACHE_DIR, filename), buf);
  return `/cache/${filename}`;
}

async function convertVideoToGif(videoUrl, prefix = 'vid') {
  if (!hasFfmpeg || !videoUrl) return null;
  const key = `${prefix}_${hashKey(videoUrl)}`;
  const gifName = `${key}.gif`;
  const gifPath = path.join(CACHE_DIR, gifName);
  try {
    await fs.access(gifPath);
    return `/cache/${gifName}`;
  } catch {
    // Download mp4 and convert to compact WeChat-safe GIF (< 5MB)
  }
  const mp4Path = path.join(CACHE_DIR, `${key}.mp4`);
  try {
    const resp = await fetch(videoUrl);
    if (!resp.ok) return null;
    await fs.writeFile(mp4Path, Buffer.from(await resp.arrayBuffer()));
    await execFileAsync('ffmpeg', [
      '-y', '-t', '10', '-i', mp4Path,
      '-vf', 'fps=12,scale=540:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer',
      gifPath,
    ]);
    await fs.unlink(mp4Path).catch(() => {});
    const stat = await fs.stat(gifPath);
    if (stat.size > 9.5 * 1024 * 1024) {
      await fs.unlink(gifPath).catch(() => {});
      return null;
    }
    return `/cache/${gifName}`;
  } catch {
    await fs.unlink(mp4Path).catch(() => {});
    return null;
  }
}

// ---------------- X / Twitter Parsing ----------------

function applyInlineRanges(text, styleRanges = [], entityRanges = [], entityMap = {}) {
  // Build character-level annotations cleanly for Bold + Link
  const chars = Array.from(text);
  const boldFlags = new Array(chars.length).fill(false);

  for (const r of styleRanges) {
    if (r.style === 'Bold') {
      for (let i = r.offset; i < Math.min(chars.length, r.offset + r.length); i++) {
        boldFlags[i] = true;
      }
    }
  }

  // Handle links cleanly if any
  const linkStarts = new Map();
  for (const er of entityRanges) {
    const ent = entityMap[String(er.key)];
    if (ent && ent.type === 'LINK' && ent.data?.url) {
      linkStarts.set(er.offset, { end: er.offset + er.length, url: ent.data.url });
    }
  }

  let out = '';
  let inBold = false;
  let i = 0;
  while (i < chars.length) {
    if (linkStarts.has(i)) {
      if (inBold) { out += '**'; inBold = false; }
      const { end, url } = linkStarts.get(i);
      const label = chars.slice(i, end).join('');
      out += `[${label}](${url})`;
      i = end;
      continue;
    }
    if (boldFlags[i] && !inBold) {
      out += '**';
      inBold = true;
    } else if (!boldFlags[i] && inBold) {
      out += '**';
      inBold = false;
    }
    out += chars[i];
    i += 1;
  }
  if (inBold) out += '**';
  return out.replace(/\*\*\s*\*\*/g, '');
}

async function parseXArticleToMarkdown(tweet, onProgress = () => {}) {
  const art = tweet.article;
  const authorName = tweet.author?.name || tweet.author?.screen_name || '';
  const screenName = tweet.author?.screen_name || '';
  const title = art.title || '未命名文章';

  const totalImages = (art.media_entities || []).filter(m => m.media_info?.__typename === 'ApiImage').length + (art.cover_media?.media_info?.original_img_url ? 1 : 0);
  const totalVideos = (art.media_entities || []).filter(m => m.media_info?.__typename === 'ApiVideo').length;
  let imgDone = 0;
  let vidDone = 0;

  let coverUrl = '';
  const coverSrc = art.cover_media?.media_info?.original_img_url;
  if (coverSrc) {
    imgDone += 1;
    onProgress(`正在下载封面图 (${imgDone}/${totalImages})…`);
    try {
      coverUrl = await downloadToCache(coverSrc, 'cover');
    } catch {
      coverUrl = '';
    }
  }

  const emap = {};
  for (const e of art.content?.entityMap || []) {
    emap[String(e.key)] = e.value;
  }
  const mediaById = {};
  for (const m of art.media_entities || []) {
    mediaById[String(m.media_id)] = m;
  }

  const blocks = art.content?.blocks || [];
  const mdParts = [];
  let sectionIdx = 0;
  let videoCount = 0;
  let gifConvertedCount = 0;

  if (coverUrl) {
    mdParts.push(`![](${coverUrl})`);
  }

  let i = 0;
  while (i < blocks.length) {
    const b = blocks[i];
    const type = b.type;

    if (type === 'atomic') {
      const er = b.entityRanges?.[0];
      const ent = er ? emap[String(er.key)] : null;
      if (ent?.type === 'MARKDOWN' && ent.data?.markdown) {
        mdParts.push(ent.data.markdown.trim());
      } else if (ent?.type === 'MEDIA') {
        for (const item of ent.data?.mediaItems || []) {
          const media = mediaById[String(item.mediaId)];
          const info = media?.media_info;
          if (!info) continue;
          if (info.__typename === 'ApiImage' && info.original_img_url) {
            imgDone += 1;
            onProgress(`正在下载高清配图 (${imgDone}/${totalImages})…`);
            try {
              const localImg = await downloadToCache(info.original_img_url, 'img');
              mdParts.push(`![](${localImg})`);
            } catch {
              mdParts.push(`> [图片下载失败：${info.original_img_url}]`);
            }
          } else if (info.__typename === 'ApiVideo') {
            videoCount += 1;
            vidDone += 1;
            const mp4Variants = (info.variants || [])
              .filter(v => v.content_type === 'video/mp4')
              .sort((a, b) => (a.bit_rate || 0) - (b.bit_rate || 0));
            const pickedMp4 = mp4Variants[Math.min(1, mp4Variants.length - 1)]?.url;
            const durationSec = info.duration_millis ? (info.duration_millis / 1000).toFixed(1) : '';
            if (hasFfmpeg && pickedMp4) {
              onProgress(`正在将动效视频转为 GIF (${vidDone}/${totalVideos})…`);
            } else {
              onProgress(`正在抓取视频封面帧 (${vidDone}/${totalVideos})…`);
            }
            const gifUrl = pickedMp4 ? await convertVideoToGif(pickedMp4, 'gif') : null;
            if (gifUrl) {
              gifConvertedCount += 1;
              mdParts.push(`![动效演示（自动转 GIF · ${durationSec}s）](${gifUrl})`);
            } else if (info.preview_image?.original_img_url) {
              try {
                const thumb = await downloadToCache(info.preview_image.original_img_url, 'vthumb');
                mdParts.push(`![动效视频预览帧（${durationSec}s · 安装 ffmpeg 后可自动转 GIF）](${thumb})`);
              } catch {
                // ignore
              }
            }
          }
        }
      }
      i += 1;
      continue;
    }

    if (type === 'header-two' || type === 'header-one' || type === 'header-three') {
      sectionIdx += 1;
      const cleanHeading = b.text
        .trim()
        .replace(/^[一二三四五六七八九十]+[、.．]\s*/, '')
        .replace(/^\d{1,2}[、.．·\s]+/, '');
      const num = String(sectionIdx).padStart(2, '0');
      mdParts.push(`## ${num} ${cleanHeading}`);
      i += 1;
      continue;
    }

    if (type === 'unordered-list-item') {
      const listItems = [];
      while (i < blocks.length && blocks[i].type === 'unordered-list-item') {
        const line = applyInlineRanges(
          blocks[i].text.trim(),
          blocks[i].inlineStyleRanges,
          blocks[i].entityRanges,
          emap
        );
        listItems.push(line);
        i += 1;
      }
      // Smartly detect "差的... / 好的..." contrast pairs for Apple :::compare card!
      const isComparePairs =
        listItems.length >= 4 &&
        listItems.length % 2 === 0 &&
        listItems.every((txt, idx) => (idx % 2 === 0 ? txt.startsWith('差的') : txt.startsWith('好的')));

      if (isComparePairs) {
        const pairs = [];
        for (let p = 0; p < listItems.length; p += 2) {
          const bad = listItems[p];
          const good = listItems[p + 1].replace(/^(好的[^：:]+[：:])/, '**$1**');
          pairs.push(`- ${bad}\n+ ${good}`);
        }
        mdParts.push(`:::compare\n${pairs.join('\n\n')}\n:::`);
      } else {
        mdParts.push(listItems.map(item => `- ${item}`).join('\n'));
      }
      continue;
    }

    if (type === 'ordered-list-item') {
      const listItems = [];
      let idxNum = 1;
      while (i < blocks.length && blocks[i].type === 'ordered-list-item') {
        const line = applyInlineRanges(
          blocks[i].text.trim(),
          blocks[i].inlineStyleRanges,
          blocks[i].entityRanges,
          emap
        );
        listItems.push(`${idxNum}. ${line}`);
        idxNum += 1;
        i += 1;
      }
      mdParts.push(listItems.join('\n'));
      continue;
    }

    if (type === 'blockquote') {
      const q = applyInlineRanges(b.text.trim(), b.inlineStyleRanges, b.entityRanges, emap);
      mdParts.push(`> ${q}`);
      i += 1;
      continue;
    }

    // Normal paragraph (may contain internal double newlines)
    const rawText = b.text || '';
    if (rawText.trim()) {
      const formatted = applyInlineRanges(rawText, b.inlineStyleRanges, b.entityRanges, emap);
      const subParas = formatted.split(/\n{2,}/).map(s => s.trim()).filter(Boolean);
      for (const sp of subParas) {
        mdParts.push(sp);
      }
    }
    i += 1;
  }

  return {
    kind: 'article',
    title,
    author: authorName,
    screenName,
    digest: (art.preview_text || '').replace(/\s+/g, ' ').slice(0, 110),
    coverUrl,
    sourceUrl: tweet.url || '',
    markdown: mdParts.join('\n\n'),
    meta: { videoCount, gifConvertedCount, hasFfmpeg },
  };
}

async function parseRegularTweetToMarkdown(tweet, onProgress = () => {}) {
  const authorName = tweet.author?.name || tweet.author?.screen_name || '';
  const screenName = tweet.author?.screen_name || '';
  const text = (tweet.text || '').trim();
  const firstLine = text.split('\n').map(s => s.trim()).find(Boolean) || `${authorName} 的 X 推文`;
  const title = firstLine.length > 36 ? firstLine.slice(0, 36) : firstLine;

  const mdParts = [];
  let coverUrl = '';
  let gifConvertedCount = 0;

  const paras = text.split(/\n{2,}/).map(s => s.trim()).filter(Boolean);
  for (const p of paras) {
    mdParts.push(p);
  }

  // Tweet photos / videos
  const photos = tweet.media?.photos || [];
  for (let pIdx = 0; pIdx < photos.length; pIdx++) {
    const ph = photos[pIdx];
    if (!ph.url) continue;
    onProgress(`正在下载推文配图 (${pIdx + 1}/${photos.length})…`);
    try {
      const localUrl = await downloadToCache(ph.url, 'twimg');
      if (!coverUrl) coverUrl = localUrl;
      mdParts.push(`![](${localUrl})`);
    } catch {
      // ignore
    }
  }

  const videos = tweet.media?.videos || [];
  for (let vIdx = 0; vIdx < videos.length; vIdx++) {
    const v = videos[vIdx];
    if (hasFfmpeg && v.url) {
      onProgress(`正在将推文视频转为 GIF (${vIdx + 1}/${videos.length})…`);
    }
    const gifUrl = v.url ? await convertVideoToGif(v.url, 'twgif') : null;
    if (gifUrl) {
      gifConvertedCount += 1;
      if (!coverUrl) coverUrl = gifUrl;
      mdParts.push(`![动效视频（自动转 GIF）](${gifUrl})`);
    } else if (v.thumbnail_url) {
      try {
        const localThumb = await downloadToCache(v.thumbnail_url, 'twvid');
        if (!coverUrl) coverUrl = localThumb;
        mdParts.push(`![视频预览图](${localThumb})`);
      } catch {
        // ignore
      }
    }
  }

  // Quoted tweet
  if (tweet.quote?.text) {
    const qAuthor = tweet.quote.author?.screen_name ? `引用自 @${tweet.quote.author.screen_name}` : '引用推文';
    mdParts.push(`:::quote ${qAuthor}\n${tweet.quote.text.trim()}\n:::`);
  }

  mdParts.push(`---\n~ 同步自 X（@${screenName}）`);

  return {
    kind: 'tweet',
    title,
    author: authorName,
    screenName,
    digest: text.replace(/\s+/g, ' ').slice(0, 110),
    coverUrl,
    sourceUrl: tweet.url || '',
    markdown: mdParts.join('\n\n'),
    meta: { videoCount: videos.length, gifConvertedCount, hasFfmpeg },
  };
}

async function handleFetchX(url, onProgress = () => {}) {
  const m = String(url || '').match(/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)/i);
  if (!m) {
    throw new Error('无法识别 X 链接，请粘贴类似 https://x.com/用户名/status/数字ID 的链接');
  }
  const [, user, id] = m;
  onProgress('正在连接并解析 X 内容…');
  const apiUrl = `https://api.fxtwitter.com/${user}/status/${id}`;
  const resp = await fetch(apiUrl, {
    headers: { 'User-Agent': 'VaneWeChatStudio/1.0' },
  });
  if (!resp.ok) {
    throw new Error(`抓取 X 内容失败 (HTTP ${resp.status})，请检查本机网络或代理状态`);
  }
  const data = await resp.json();
  if (!data?.tweet) {
    throw new Error(data?.message || '未找到该推文内容');
  }
  if (data.tweet.article) {
    return parseXArticleToMarkdown(data.tweet, onProgress);
  }
  return parseRegularTweetToMarkdown(data.tweet, onProgress);
}

// ---------------- WeChat Official Account API ----------------

function parseWechatError(data) {
  const code = data?.errcode;
  const msg = data?.errmsg || '未知错误';
  if (code === 40164) {
    const ipMatch = msg.match(/invalid ip\s+([0-9a-fA-F.:]+)/i);
    const blockedIp = ipMatch ? ipMatch[1] : '';
    return {
      errcode: code,
      blockedIp,
      message: blockedIp
        ? `当前出口 IP（${blockedIp}）未加入公众号 IP 白名单。请复制该 IP 到「微信公众平台 → 设置与开发 → 基本配置 → IP 白名单」中保存后重试。`
        : `当前 IP 未加入公众号 IP 白名单（40164）：${msg}`,
    };
  }
  if (code === 40001 || code === 40125) {
    return { errcode: code, message: 'AppSecret 不正确或已重置，请到公众号后台核对 AppID 与 AppSecret。' };
  }
  if (code === 40013) {
    return { errcode: code, message: 'AppID 不正确，请核对是否复制完整。' };
  }
  if (code === 45009) {
    return { errcode: code, message: '公众号接口今日调用额度已用完（45009）。' };
  }
  return { errcode: code, message: `微信接口报错 (${code})：${msg}` };
}

async function getWechatAccessToken(appId, appSecret) {
  if (!appId || !appSecret) {
    throw { errcode: -1, message: '请先点击右上角「公众号配置」填写 AppID 和 AppSecret。' };
  }
  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${encodeURIComponent(appId)}&secret=${encodeURIComponent(appSecret)}`;
  const resp = await fetch(url);
  const data = await resp.json();
  if (data.errcode) {
    throw parseWechatError(data);
  }
  return data.access_token;
}

async function resolveImageBuffer(src) {
  if (src.startsWith('data:image/')) {
    const m = src.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!m) throw new Error('无效的 Base64 图片');
    const mime = m[1];
    const ext = guessExtFromContentType(mime);
    return { buffer: Buffer.from(m[2], 'base64'), mime, filename: `upload${ext}` };
  }
  if (src.startsWith('/cache/')) {
    const safeName = path.basename(src);
    const full = path.join(CACHE_DIR, safeName);
    const buffer = await fs.readFile(full);
    const ext = path.extname(safeName).toLowerCase() || '.jpg';
    return { buffer, mime: MIME_TYPES[ext] || 'image/jpeg', filename: safeName };
  }
  if (src.startsWith('/assets/') || src.startsWith('./assets/')) {
    const safeName = path.basename(src);
    const full = path.join(ASSETS_DIR, safeName);
    const buffer = await fs.readFile(full);
    const ext = path.extname(safeName).toLowerCase() || '.jpg';
    return { buffer, mime: MIME_TYPES[ext] || 'image/jpeg', filename: safeName };
  }
  if (/^https?:\/\//i.test(src)) {
    const resp = await fetch(src);
    if (!resp.ok) throw new Error(`拉取远程图片失败 (${resp.status}): ${src}`);
    const mime = (resp.headers.get('content-type') || 'image/jpeg').split(';')[0];
    const ext = guessExtFromContentType(mime, src);
    const buffer = Buffer.from(await resp.arrayBuffer());
    return { buffer, mime, filename: `remote_${hashKey(src)}${ext}` };
  }
  throw new Error(`不支持的图片路径: ${src}`);
}

async function uploadWechatArticleImage(accessToken, src) {
  const { buffer, mime, filename } = await resolveImageBuffer(src);
  const form = new FormData();
  form.append('media', new Blob([buffer], { type: mime }), filename);
  const resp = await fetch(`https://api.weixin.qq.com/cgi-bin/media/uploadimg?access_token=${encodeURIComponent(accessToken)}`, {
    method: 'POST',
    body: form,
  });
  const data = await resp.json();
  if (data.errcode) throw parseWechatError(data);
  if (!data.url) throw new Error(`上传正文图片未返回 URL: ${JSON.stringify(data)}`);
  return data.url;
}

async function uploadWechatCoverMaterial(accessToken, src) {
  const { buffer, mime, filename } = await resolveImageBuffer(src);
  const form = new FormData();
  form.append('media', new Blob([buffer], { type: mime }), filename);
  const resp = await fetch(`https://api.weixin.qq.com/cgi-bin/material/add_material?access_token=${encodeURIComponent(accessToken)}&type=image`, {
    method: 'POST',
    body: form,
  });
  const data = await resp.json();
  if (data.errcode) throw parseWechatError(data);
  if (!data.media_id) throw new Error(`上传封面素材未返回 media_id: ${JSON.stringify(data)}`);
  return data.media_id;
}

async function handlePushDraft(body) {
  const cfg = await readConfig();
  const accessToken = await getWechatAccessToken(cfg.appId, cfg.appSecret);

  const title = (body.title || '未命名文章').trim().slice(0, 64);
  const author = (body.author || cfg.defaultAuthor || '').trim().slice(0, 16);
  const digest = (body.digest || '').trim().slice(0, 120);
  const sourceUrl = (body.contentSourceUrl || '').trim();
  let html = String(body.contentHtml || '');

  // Collect all unique <img src="..."> in contentHtml
  const imgRegex = /<img\b[^>]*\bsrc="([^"]+)"[^>]*>/gi;
  const uniqueSrcs = new Set();
  let match;
  while ((match = imgRegex.exec(html)) !== null) {
    uniqueSrcs.add(match[1]);
  }

  const uploadedMap = new Map();
  const warnings = [];
  for (const src of uniqueSrcs) {
    if (src.includes('mmbiz.qpic.cn')) {
      uploadedMap.set(src, src);
      continue;
    }
    try {
      const wxUrl = await uploadWechatArticleImage(accessToken, src);
      uploadedMap.set(src, wxUrl);
    } catch (err) {
      warnings.push(`图片上传失败 (${src}): ${err.message || err}`);
    }
  }

  for (const [orig, wxUrl] of uploadedMap.entries()) {
    html = html.split(`src="${orig}"`).join(`src="${wxUrl}"`);
  }

  // Cover image: explicit coverUrl -> fallback to first article image
  const coverCandidate = (body.coverUrl || '').trim() || Array.from(uniqueSrcs)[0];
  if (!coverCandidate) {
    throw { errcode: -2, message: '微信草稿箱必须有封面图。请上传封面图、使用「封面生成」生成一张苹果风封面，或在文章中插入至少一张图。' };
  }
  const thumbMediaId = await uploadWechatCoverMaterial(accessToken, coverCandidate);

  const draftPayload = {
    articles: [
      {
        title,
        author,
        digest,
        content: html,
        content_source_url: sourceUrl,
        thumb_media_id: thumbMediaId,
        need_open_comment: body.needOpenComment === false ? 0 : 1,
        only_fans_can_comment: 0,
      },
    ],
  };

  const draftResp = await fetch(`https://api.weixin.qq.com/cgi-bin/draft/add?access_token=${encodeURIComponent(accessToken)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(draftPayload),
  });
  const draftData = await draftResp.json();
  if (draftData.errcode) {
    throw parseWechatError(draftData);
  }

  return {
    ok: true,
    media_id: draftData.media_id,
    uploadedImages: uploadedMap.size,
    totalImages: uniqueSrcs.size,
    warnings,
  };
}

// ---------------- Public IP Helper ----------------

async function getPublicIp() {
  // Prefer domestic IPv4 endpoints first so the detected IP matches api.weixin.qq.com under proxy split-routing
  const endpoints = [
    async () => {
      const r = await fetch('https://4.ipw.cn');
      const txt = (await r.text()).trim();
      return /^\d+\.\d+\.\d+\.\d+$/.test(txt) ? txt : '';
    },
    async () => {
      const r = await fetch('https://api.ipify.org?format=json');
      const j = await r.json();
      return j.ip;
    },
    async () => {
      const r = await fetch('https://api-ipv4.ip.sb/ip');
      return (await r.text()).trim();
    },
  ];
  for (const fn of endpoints) {
    try {
      const ip = await fn();
      if (ip) return ip;
    } catch {
      // try next
    }
  }
  return '';
}

// ---------------- Static File Serving ----------------

async function serveFile(res, baseDir, relPath) {
  const clean = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.join(baseDir, clean);
  if (!fullPath.startsWith(baseDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  try {
    const data = await fs.readFile(fullPath);
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not Found');
  }
}

// ---------------- HTTP Server ----------------

export function startServer(options = {}) {
  const port = Number(options.port || process.env.PORT || 3456);

  const server = http.createServer(async (req, res) => {
    try {
      const urlObj = new URL(req.url || '/', `http://localhost:${port}`);
      const pathname = urlObj.pathname;

      // API Routes
      if (req.method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, { ok: true, hasFfmpeg, port, app: 'vane-wechat-studio' });
      }

      if (req.method === 'GET' && pathname === '/api/config') {
        const cfg = await readConfig();
        return sendJson(res, 200, {
          appId: cfg.appId || '',
          hasSecret: Boolean(cfg.appSecret),
          maskedSecret: cfg.appSecret ? `${cfg.appSecret.slice(0, 4)}••••••••${cfg.appSecret.slice(-4)}` : '',
          defaultAuthor: cfg.defaultAuthor || '',
          themeId: cfg.themeId || 'bento',
          accentId: cfg.accentId || 'apple-blue',
          appendFooterCredit: Boolean(cfg.appendFooterCredit),
          configPath: CONFIG_FILE,
          hasFfmpeg,
        });
      }

      if (req.method === 'POST' && pathname === '/api/config') {
        const body = await readJsonBody(req);
        const current = await readConfig();
        const next = {
          appId: body.appId !== undefined ? String(body.appId).trim() : current.appId,
          appSecret:
            body.appSecret && !String(body.appSecret).includes('••••')
              ? String(body.appSecret).trim()
              : current.appSecret,
          defaultAuthor: body.defaultAuthor !== undefined ? String(body.defaultAuthor).trim() : current.defaultAuthor,
          themeId: body.themeId || current.themeId || 'bento',
          accentId: body.accentId || current.accentId || 'apple-blue',
          appendFooterCredit:
            body.appendFooterCredit !== undefined
              ? Boolean(body.appendFooterCredit)
              : Boolean(current.appendFooterCredit),
        };
        await writeConfig(next);
        return sendJson(res, 200, { ok: true, hasSecret: Boolean(next.appSecret) });
      }

      if (req.method === 'GET' && pathname === '/api/public-ip') {
        const ip = await getPublicIp();
        return sendJson(res, 200, { ok: true, ip });
      }

      if (req.method === 'POST' && pathname === '/api/fetch-x') {
        const body = await readJsonBody(req);
        const wantsStream = String(req.headers.accept || '').includes('application/x-ndjson');
        if (wantsStream) {
          res.writeHead(200, {
            'Content-Type': 'application/x-ndjson; charset=utf-8',
            'Cache-Control': 'no-cache',
            'X-Accel-Buffering': 'no',
          });
          const emit = obj => res.write(`${JSON.stringify(obj)}\n`);
          try {
            const result = await handleFetchX(body.url, step => emit({ type: 'progress', step }));
            emit({ type: 'done', data: { ok: true, ...result } });
          } catch (err) {
            emit({ type: 'error', message: err?.message || String(err) });
          }
          res.end();
          return;
        }
        const result = await handleFetchX(body.url);
        return sendJson(res, 200, { ok: true, ...result });
      }

      if (req.method === 'POST' && pathname === '/api/upload-image') {
        const body = await readJsonBody(req);
        const { dataUrl, prefix = 'local' } = body;
        const m = String(dataUrl || '').match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
        if (!m) return sendJson(res, 400, { ok: false, message: '无效的图片格式' });
        const ext = guessExtFromContentType(m[1]);
        const filename = `${prefix}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}${ext}`;
        await fs.writeFile(path.join(CACHE_DIR, filename), Buffer.from(m[2], 'base64'));
        return sendJson(res, 200, { ok: true, url: `/cache/${filename}` });
      }

      if (req.method === 'POST' && pathname === '/api/wechat/test') {
        const body = await readJsonBody(req);
        const cfg = await readConfig();
        const appId = body.appId ? String(body.appId).trim() : cfg.appId;
        const appSecret =
          body.appSecret && !String(body.appSecret).includes('••••')
            ? String(body.appSecret).trim()
            : cfg.appSecret;
        await getWechatAccessToken(appId, appSecret);
        return sendJson(res, 200, { ok: true, message: '连接成功！AppID、AppSecret 与 IP 白名单均验证通过。' });
      }

      if (req.method === 'POST' && pathname === '/api/wechat/push-draft') {
        const body = await readJsonBody(req);
        const result = await handlePushDraft(body);
        return sendJson(res, 200, result);
      }

      // Static assets & media cache
      if (pathname.startsWith('/cache/')) {
        return serveFile(res, CACHE_DIR, pathname.slice('/cache/'.length));
      }
      if (pathname.startsWith('/assets/')) {
        return serveFile(res, ASSETS_DIR, pathname.slice('/assets/'.length));
      }
      if (pathname === '/' || pathname === '/index.html') {
        return serveFile(res, PUBLIC_DIR, 'index.html');
      }
      return serveFile(res, PUBLIC_DIR, pathname.slice(1));
    } catch (err) {
      const status = err?.errcode ? 400 : 500;
      sendJson(res, status, {
        ok: false,
        errcode: err?.errcode || undefined,
        blockedIp: err?.blockedIp || undefined,
        message: err?.message || String(err),
      });
    }
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => {
      console.log(`\n  Vane WeChat Studio 已启动`);
      console.log(`  访问地址: http://localhost:${port}`);
      console.log(`  配置目录: ${DATA_DIR}`);
      console.log(`  视频转 GIF (ffmpeg): ${hasFfmpeg ? '已就绪' : '未安装（视频暂用封面帧替代）'}`);
      console.log(`  Made by 不叫韦恩 (@VaneAILab) · https://dinggao.design/\n`);
      resolve({ server, port });
    });
  });
}

// Run directly when executed via `node server.mjs`
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  startServer().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
