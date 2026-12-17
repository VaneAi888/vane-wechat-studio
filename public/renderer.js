// Vane WeChat Studio — Modular 4-Theme Apple & Precision Design Rendering Engine

export const THEMES = {
  bento: {
    id: 'bento',
    name: '苹果 Bento',
    shortName: 'Bento',
    desc: '纯白画布 + 18px 柔和无边框灰卡 + Keynote 纯黑宣言，苹果官网发布会感',
    canvasBg: '#ffffff',
    isDark: false,
    isWarm: false,
  },
  editorial: {
    id: 'editorial',
    name: '编辑部杂志',
    shortName: '杂志',
    desc: '微暖纸白 #FCFBF9 + 宋体衬线标题 + 通栏细线 + 大引号，专栏长文感',
    canvasBg: '#fcfbf9',
    isDark: false,
    isWarm: true,
  },
  braun: {
    id: 'braun',
    name: '博朗精密',
    shortName: '博朗',
    desc: '致敬 dinggao 工业风：冷白底 + 2px 粗黑顶线 + 1px 细框网格 + 等宽刻度',
    canvasBg: '#ffffff',
    isDark: false,
    isWarm: false,
  },
  dark: {
    id: 'dark',
    name: '深空黑 Pro',
    shortName: '深空黑',
    desc: '整篇 #0A0B0E 深空黑底 + 炭灰磨砂卡片 + 银白正文 + 冰蓝焦点',
    canvasBg: '#0a0b0e',
    isDark: true,
    isWarm: false,
  },
};

export const ACCENTS = [
  { id: 'apple-blue', name: 'Apple 蓝', color: '#0066cc', darkAccent: '#2997ff', softBg: '#eef5ff' },
  { id: 'cobalt', name: '定稿钴蓝', color: '#133dcc', darkAccent: '#5b84ff', softBg: '#eef2ff' },
  { id: 'obsidian', name: '极简纯黑', color: '#1d1d1f', darkAccent: '#d1d1d6', softBg: '#f2f2f5' },
];

const FONT_SANS = "-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif";
const FONT_SERIF = "'Songti SC','STSong','Noto Serif SC',Georgia,serif";
const FONT_MONO = "ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace";

const CN_NUM_MAP = {
  '一': '01', '二': '02', '三': '03', '四': '04', '五': '05',
  '六': '06', '七': '07', '八': '08', '九': '09', '十': '10',
};

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function panguSpace(md = '') {
  const parts = md.split(/(```[\s\S]*?```|`[^`\n]+`|!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\))/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part;
      return part
        .replace(/([\u4e00-\u9fa5])([A-Za-z0-9@])/g, '$1 $2')
        .replace(/([A-Za-z0-9%])([\u4e00-\u9fa5])/g, '$1 $2');
    })
    .join('');
}

function getTokens(themeId, accentObj) {
  const a = accentObj.color;
  const da = accentObj.darkAccent;
  const soft = accentObj.softBg;

  if (themeId === 'editorial') {
    return {
      mode: 'editorial',
      canvasBg: '#fcfbf9',
      rootPad: '22px 18px',
      rootRadius: '14px',
      ink: '#22201e',
      inkStrong: '#161412',
      inkSecondary: '#736c63',
      inkMuted: '#91887c',
      surfaceBg: '#ffffff',
      surfaceBorder: '1px solid #e6e0d6',
      divider: '#eae4da',
      softDivider: '#e2dcd2',
      accent: a === '#1d1d1f' ? '#5c5346' : a,
      accentSoft: '#f4efe6',
      codeBg: '#f4f0e8',
      codeBorder: '1px solid #e4ddd0',
      codeText: '#2c2824',
      codeLabel: '#786f64',
      inlineCodeBg: '#f2ede4',
      inlineCodeText: '#22201e',
      lineHeight: 1.95,
      letterSpacing: '0.5px',
      imgRadius: '4px',
      imgBorder: '1px solid #e6e0d6',
    };
  }

  if (themeId === 'braun') {
    return {
      mode: 'braun',
      canvasBg: '#ffffff',
      rootPad: '4px 0',
      rootRadius: '0',
      ink: '#0f1115',
      inkStrong: '#000000',
      inkSecondary: '#4b525e',
      inkMuted: '#7a8290',
      surfaceBg: '#f8f9fb',
      surfaceBorder: '1px solid #d9dde4',
      divider: '#e2e5ea',
      softDivider: '#e5e7ec',
      accent: a,
      accentSoft: soft,
      codeBg: '#0f1115',
      codeBorder: '1px solid #262a33',
      codeText: '#e6e9ef',
      codeLabel: da,
      inlineCodeBg: '#f1f3f6',
      inlineCodeText: '#0f1115',
      lineHeight: 1.8,
      letterSpacing: '0.2px',
      imgRadius: '6px',
      imgBorder: '1px solid #d9dde4',
    };
  }

  if (themeId === 'dark') {
    return {
      mode: 'dark',
      canvasBg: '#0a0b0e',
      rootPad: '24px 18px',
      rootRadius: '16px',
      ink: '#d8d8de',
      inkStrong: '#ffffff',
      inkSecondary: '#9898a0',
      inkMuted: '#6e6e77',
      surfaceBg: '#14161b',
      surfaceBorder: '1px solid #242731',
      divider: '#242731',
      softDivider: '#1e2028',
      accent: da,
      accentSoft: 'rgba(41,151,255,0.14)',
      codeBg: '#050608',
      codeBorder: '1px solid #232630',
      codeText: '#e5e5ea',
      codeLabel: da,
      inlineCodeBg: '#1c1f27',
      inlineCodeText: '#f5f5f7',
      lineHeight: 1.85,
      letterSpacing: '0.35px',
      imgRadius: '14px',
      imgBorder: '1px solid #262934',
    };
  }

  // Default: bento
  return {
    mode: 'bento',
    canvasBg: '#ffffff',
    rootPad: '4px 0',
    rootRadius: '0',
    ink: '#1d1d1f',
    inkStrong: '#1d1d1f',
    inkSecondary: '#6e6e73',
    inkMuted: '#86868b',
    surfaceBg: '#f5f5f7',
    surfaceBorder: 'none',
    divider: '#e5e5ea',
    softDivider: '#f0f0f2',
    accent: a,
    accentSoft: soft,
    darkCardBg: '#0d0e11',
    darkCardAccent: da,
    codeBg: '#141519',
    codeBorder: '1px solid #262830',
    codeText: '#e5e5ea',
    codeLabel: da,
    inlineCodeBg: '#f5f5f7',
    inlineCodeText: '#1d1d1f',
    lineHeight: 1.85,
    letterSpacing: '0.3px',
    imgRadius: '14px',
    imgBorder: '1px solid #ececef',
  };
}

function renderInline(rawText, ctx) {
  const tk = ctx.tk;
  let text = esc(rawText);

  text = text.replace(/`([^`]+)`/g, (_, code) => {
    const r = tk.mode === 'braun' ? '3px' : '5px';
    return `<code style="font-family:${FONT_MONO};font-size:0.86em;background-color:${tk.inlineCodeBg};color:${tk.inlineCodeText};padding:2px 6px;border-radius:${r};">${code}</code>`;
  });

  const boldStyle = tk.mode === 'editorial'
    ? `font-weight:600;color:${tk.inkStrong};border-bottom:1.5px solid #d5cbb9;padding-bottom:1px;`
    : `font-weight:600;color:${tk.inkStrong};`;

  text = text.replace(/==(.+?)==/g, (_, inner) => `<strong style="${boldStyle}">${inner}</strong>`);
  text = text.replace(/\*\*(.+?)\*\*/g, (_, inner) => `<strong style="${boldStyle}">${inner}</strong>`);
  text = text.replace(/\*(.+?)\*/g, (_, inner) => `<em style="font-style:italic;color:${tk.inkSecondary};">${inner}</em>`);

  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, (_, label, url) => {
    const cleanUrl = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (label.includes(cleanUrl) || label.startsWith('@')) {
      return `<strong style="font-weight:600;color:${tk.accent};">${label}</strong>`;
    }
    return `<strong style="font-weight:600;color:${tk.accent};">${label}</strong><span style="font-size:0.85em;color:${tk.inkMuted};">（${cleanUrl}）</span>`;
  });
  return text;
}

function splitEyebrow(rawTitle) {
  const title = rawTitle.trim();
  const numMatch = title.match(/^(\d{1,2})\s*[·.\-、]?\s+(.+)$/);
  const cnMatch = title.match(/^([一二三四五六七八九十])[、.．]\s*(.+)$/);
  if (numMatch) return { num: numMatch[1].padStart(2, '0'), title: numMatch[2] };
  if (cnMatch) return { num: CN_NUM_MAP[cnMatch[1]] || cnMatch[1], title: cnMatch[2] };
  return { num: '', title };
}

function renderHeading(level, rawTitle, ctx) {
  const tk = ctx.tk;
  const { num, title } = splitEyebrow(rawTitle);

  if (level === 1) {
    const ff = tk.mode === 'editorial' ? FONT_SERIF : FONT_SANS;
    return `<h1 style="margin:0 0 14px 0;font-family:${ff};font-size:22px;font-weight:600;color:${tk.inkStrong};line-height:1.34;letter-spacing:-0.3px;">${renderInline(rawTitle.trim(), ctx)}</h1>`;
  }

  if (level === 3) {
    if (tk.mode === 'editorial') {
      return `<h3 style="margin:26px 0 10px 0;font-family:${FONT_SERIF};font-size:17px;font-weight:700;color:${tk.inkStrong};line-height:1.4;">${renderInline(rawTitle.trim(), ctx)}</h3>`;
    }
    if (tk.mode === 'braun') {
      return `<h3 style="margin:26px 0 10px 0;font-size:15.5px;font-weight:700;color:${tk.inkStrong};line-height:1.4;border-left:2.5px solid ${tk.accent};padding-left:10px;">${renderInline(rawTitle.trim(), ctx)}</h3>`;
    }
    return `<h3 style="margin:26px 0 10px 0;font-size:16.5px;font-weight:600;color:${tk.inkStrong};line-height:1.4;">${renderInline(rawTitle.trim(), ctx)}</h3>`;
  }

  // H2 — radically distinct visual signature per theme!
  if (tk.mode === 'editorial') {
    return `
      <section style="margin:42px 0 20px 0;border-top:1px solid ${tk.softDivider};padding-top:14px;">
        ${num ? `<p style="margin:0 0 6px 0;font-family:${FONT_SERIF};font-size:12px;font-style:italic;color:${tk.inkMuted};letter-spacing:1.2px;">No. ${esc(num)}</p>` : ''}
        <h2 style="margin:0;font-family:${FONT_SERIF};font-size:20.5px;font-weight:700;color:${tk.inkStrong};line-height:1.38;letter-spacing:0.4px;">${renderInline(title, ctx)}</h2>
      </section>
    `;
  }

  if (tk.mode === 'braun') {
    return `
      <section style="margin:40px 0 18px 0;border-top:2px solid ${tk.inkStrong};border-bottom:1px solid ${tk.divider};padding:10px 0;">
        ${num ? `<p style="margin:0 0 6px 0;"><span style="display:inline-block;font-family:${FONT_MONO};font-size:11px;font-weight:700;color:${tk.accent};background-color:${tk.accentSoft};padding:2px 7px;border-radius:3px;letter-spacing:0.8px;">SEC.${esc(num)}</span></p>` : ''}
        <h2 style="margin:0;font-size:19px;font-weight:700;color:${tk.inkStrong};line-height:1.35;letter-spacing:-0.3px;">${renderInline(title, ctx)}</h2>
      </section>
    `;
  }

  // bento & dark
  return `
    <section style="margin:40px 0 18px 0;">
      ${num ? `<p style="margin:0 0 5px 0;font-family:${FONT_MONO};font-size:12px;font-weight:600;color:${tk.accent};letter-spacing:1.2px;">${esc(num)}</p>` : ''}
      <h2 style="margin:0;font-size:20px;font-weight:600;color:${tk.inkStrong};line-height:1.35;letter-spacing:-0.3px;">${renderInline(title, ctx)}</h2>
    </section>
  `;
}

function renderImage(alt, src, ctx) {
  const tk = ctx.tk;
  const caption = (alt || '').trim();
  const capHtml = !caption
    ? ''
    : tk.mode === 'braun'
      ? `<p style="margin:8px 0 0 0;font-family:${FONT_MONO};font-size:11.5px;color:${tk.inkMuted};line-height:1.5;text-align:left;">FIG · ${esc(caption)}</p>`
      : tk.mode === 'editorial'
        ? `<p style="margin:9px 0 0 0;font-family:${FONT_SERIF};font-style:italic;font-size:12px;color:${tk.inkMuted};line-height:1.5;text-align:center;">${esc(caption)}</p>`
        : `<p style="margin:9px 0 0 0;font-size:12px;color:${tk.inkMuted};line-height:1.5;text-align:center;">${esc(caption)}</p>`;

  return `
    <section style="margin:24px 0 26px 0;text-align:center;">
      <img src="${esc(src)}" alt="${esc(caption)}" style="display:block;width:100%;height:auto;border-radius:${tk.imgRadius};border:${tk.imgBorder};" />
      ${capHtml}
    </section>
  `;
}

function renderCodeBlock(langLine, code, ctx) {
  const tk = ctx.tk;
  const parts = (langLine || '').trim().split(/\s+/);
  const lang = (parts[0] || 'SPEC').toUpperCase();
  const title = parts.slice(1).join(' ');
  const label = title ? `${lang} · ${title}` : `${lang} · CODE / SPEC`;
  const radius = tk.mode === 'braun' ? '6px' : tk.mode === 'editorial' ? '6px' : '16px';

  return `
    <section style="background-color:${tk.codeBg};border:${tk.codeBorder};border-radius:${radius};padding:18px 18px 20px 18px;margin:20px 0 26px 0;">
      <p style="margin:0 0 12px 0;font-family:${FONT_MONO};font-size:11px;font-weight:600;color:${tk.codeLabel};letter-spacing:1px;">${esc(label)}</p>
      <section style="font-family:${FONT_MONO};font-size:12.5px;line-height:1.75;color:${tk.codeText};white-space:pre-wrap;word-break:break-word;">${esc(code.trimEnd())}</section>
    </section>
  `;
}

function renderCustomBlock(kind, headerArg, bodyLines, ctx) {
  const tk = ctx.tk;
  const content = bodyLines.join('\n').trim();

  // 1. KEYNOTE MANIFESTO / PULL QUOTE
  if (kind === 'keynote') {
    const eyebrow = (headerArg || '').trim();
    const lines = content.split('\n').map(l => l.trim()).filter(Boolean);

    if (tk.mode === 'editorial') {
      const quoteText = lines.map(l => l.replace(/^[!~]\s+/, '')).join('<br/>');
      return `
        <section style="border-top:1px solid ${tk.softDivider};border-bottom:1px solid ${tk.softDivider};padding:22px 12px;margin:28px 0 24px 0;text-align:center;">
          ${eyebrow ? `<p style="margin:0 0 8px 0;font-family:${FONT_MONO};font-size:10.5px;color:${tk.inkMuted};letter-spacing:1.8px;">${esc(eyebrow)}</p>` : ''}
          <p style="margin:0;font-family:${FONT_SERIF};font-size:18px;font-weight:700;color:${tk.inkStrong};line-height:1.65;letter-spacing:0.6px;">“ ${quoteText} ”</p>
        </section>
      `;
    }

    if (tk.mode === 'braun') {
      const main = lines.filter(l => !l.startsWith('~ ')).map(l => l.replace(/^!\s+/, '')).join('<br/>');
      const sub = lines.filter(l => l.startsWith('~ ')).map(l => l.slice(2)).join(' ');
      return `
        <section style="background-color:${tk.surfaceBg};border:1px solid #d9dde4;border-left:3.5px solid ${tk.accent};border-radius:4px;padding:18px 18px;margin:24px 0 22px 0;">
          ${eyebrow ? `<p style="margin:0 0 6px 0;font-family:${FONT_MONO};font-size:10.5px;font-weight:700;color:${tk.accent};letter-spacing:1.2px;">${esc(eyebrow)} // KEYNOTE</p>` : ''}
          <p style="margin:0;font-size:16.5px;font-weight:700;color:${tk.inkStrong};line-height:1.55;">${main}</p>
          ${sub ? `<p style="margin:6px 0 0 0;font-size:13px;color:${tk.inkSecondary};line-height:1.6;">${esc(sub)}</p>` : ''}
        </section>
      `;
    }

    // bento (obsidian card) & dark (elevated midnight-blue card)
    const bg = tk.mode === 'dark' ? '#131824' : '#0d0e11';
    const border = tk.mode === 'dark' ? 'border:1px solid rgba(41,151,255,0.34);' : '';
    const accentColor = tk.mode === 'dark' ? tk.accent : (tk.darkCardAccent || '#2997ff');
    let inner = eyebrow
      ? `<p style="margin:0 0 8px 0;font-family:${FONT_MONO};font-size:11px;font-weight:600;color:${accentColor};letter-spacing:1.6px;">${esc(eyebrow)}</p>`
      : '';
    lines.forEach((line, idx) => {
      if (line.startsWith('! ')) {
        inner += `<p style="margin:0 0 10px 0;font-size:42px;font-weight:600;color:${accentColor};line-height:1.08;letter-spacing:-1px;">${esc(line.slice(2).trim())}</p>`;
      } else if (line.startsWith('~ ')) {
        inner += `<p style="margin:8px 0 0 0;font-size:13px;color:#86868b;line-height:1.6;">${esc(line.slice(2).trim())}</p>`;
      } else {
        const mb = idx === lines.length - 1 ? '0' : '6px';
        inner += `<p style="margin:0 0 ${mb} 0;font-size:18px;font-weight:600;color:#ffffff;line-height:1.5;letter-spacing:0.2px;">${esc(line)}</p>`;
      }
    });
    return `
      <section style="background-color:${bg};${border}border-radius:18px;padding:28px 22px;margin:26px 0 22px 0;text-align:center;">
        ${inner}
      </section>
    `;
  }

  // 2. BENTO / INFO CARD
  if (kind === 'bento') {
    const title = (headerArg || '').trim();
    const sections = content.split(/\n---\n/).map(s => s.trim()).filter(Boolean);
    const radius = tk.mode === 'braun' ? '6px' : tk.mode === 'editorial' ? '4px' : '18px';
    let inner = '';
    if (title) {
      const labelFont = tk.mode === 'braun' ? `font-family:${FONT_MONO};font-size:11px;font-weight:700;color:${tk.accent};letter-spacing:0.8px;` : `font-size:12px;font-weight:600;color:${tk.inkSecondary};letter-spacing:0.8px;`;
      inner += `<p style="margin:0 0 14px 0;${labelFont}">${esc(title)}</p>`;
    }
    sections.forEach((sec, idx) => {
      const lines = sec.split('\n').map(l => l.trim()).filter(Boolean);
      inner += lines
        .map((line, lIdx) => {
          const mb = lIdx === lines.length - 1 ? '0' : '6px';
          if (line.startsWith('~ ')) {
            return `<p style="margin:0 0 ${mb} 0;font-size:13.5px;line-height:1.72;color:${tk.inkSecondary};">${renderInline(line.slice(2), ctx)}</p>`;
          }
          return `<p style="margin:0 0 ${mb} 0;font-size:14.5px;line-height:1.76;color:${tk.ink};">${renderInline(line, ctx)}</p>`;
        })
        .join('');
      if (idx < sections.length - 1) {
        inner += `<section style="height:1px;background-color:${tk.divider};margin:13px 0;"></section>`;
      }
    });
    return `
      <section style="background-color:${tk.surfaceBg};border:${tk.surfaceBorder};border-radius:${radius};padding:20px 18px;margin:22px 0 24px 0;">
        ${inner}
      </section>
    `;
  }

  // 3. COMPARE CARD
  if (kind === 'compare') {
    const title = (headerArg || '').trim();
    const groups = content.split(/\n\s*\n/).map(g => g.trim()).filter(Boolean);

    if (tk.mode === 'braun') {
      const rows = groups
        .map((grp, idx) => {
          const lines = grp.split('\n').map(l => l.trim()).filter(Boolean);
          const pairHtml = lines
            .map((line, lIdx) => {
              const isMuted = line.startsWith('- ') || line.startsWith('~ ') || line.startsWith('差的');
              const cleaned = line.replace(/^[-~+]\s+/, '');
              const rowBg = isMuted ? '#f8f9fb' : '#ffffff';
              const rowColor = isMuted ? tk.inkMuted : tk.inkStrong;
              const prefix = isMuted
                ? `<span style="font-family:${FONT_MONO};color:#9aa2ae;margin-right:7px;">[−]</span>`
                : `<span style="font-family:${FONT_MONO};color:${tk.accent};font-weight:700;margin-right:7px;">[+]</span>`;
              const borderB = lIdx === 0 || idx < groups.length - 1 ? `border-bottom:1px solid ${tk.divider};` : '';
              return `<p style="margin:0;padding:10px 14px;background-color:${rowBg};${borderB}font-size:${isMuted ? '13px' : '14px'};line-height:1.7;color:${rowColor};">${prefix}${renderInline(cleaned, ctx)}</p>`;
            })
            .join('');
          return pairHtml;
        })
        .join('');
      return `
        <section style="border:1px solid #d9dde4;border-radius:6px;overflow:hidden;margin:20px 0 24px 0;">
          ${title ? `<p style="margin:0;padding:9px 14px;background-color:#0f1115;color:#ffffff;font-family:${FONT_MONO};font-size:11px;font-weight:600;letter-spacing:0.8px;">${esc(title)}</p>` : ''}
          ${rows}
        </section>
      `;
    }

    const radius = tk.mode === 'editorial' ? '4px' : '18px';
    let inner = title ? `<p style="margin:0 0 14px 0;font-size:12px;font-weight:600;color:${tk.inkSecondary};letter-spacing:0.8px;">${esc(title)}</p>` : '';
    groups.forEach((grp, idx) => {
      const lines = grp.split('\n').map(l => l.trim()).filter(Boolean);
      lines.forEach((line, lIdx) => {
        const isMuted = line.startsWith('- ') || line.startsWith('~ ') || line.startsWith('差的');
        const cleaned = line.replace(/^[-~+]\s+/, '');
        const mb = lIdx === lines.length - 1 ? '0' : '5px';
        inner += isMuted
          ? `<p style="margin:0 0 ${mb} 0;font-size:13.5px;line-height:1.7;color:${tk.inkMuted};">${renderInline(cleaned, ctx)}</p>`
          : `<p style="margin:0 0 ${mb} 0;font-size:14.5px;line-height:1.75;color:${tk.ink};">${renderInline(cleaned, ctx)}</p>`;
      });
      if (idx < groups.length - 1) {
        inner += `<section style="height:1px;background-color:${tk.divider};margin:14px 0;"></section>`;
      }
    });
    return `
      <section style="background-color:${tk.surfaceBg};border:${tk.surfaceBorder};border-radius:${radius};padding:20px 18px;margin:20px 0 24px 0;">
        ${inner}
      </section>
    `;
  }

  // 4. STEPS CARD
  if (kind === 'steps') {
    const title = (headerArg || '').trim();
    const items = content.split(/\n\s*\n/).map(g => g.trim()).filter(Boolean);
    const radius = tk.mode === 'braun' ? '6px' : tk.mode === 'editorial' ? '4px' : '18px';
    let inner = title ? `<p style="margin:0 0 14px 0;font-size:12px;font-weight:600;color:${tk.inkSecondary};letter-spacing:0.8px;">${esc(title)}</p>` : '';
    items.forEach((item, idx) => {
      const lines = item.split('\n').map(l => l.trim()).filter(Boolean);
      const head = lines[0] || '';
      const rest = lines.slice(1).join(' ');
      const numMatch = head.match(/^(\d{1,2})[.、\s]+(.+)$/);
      const num = numMatch ? numMatch[1].padStart(2, '0') : String(idx + 1).padStart(2, '0');
      const headText = numMatch ? numMatch[2] : head;
      const borderStyle = idx < items.length - 1 ? `border-bottom:1px solid ${tk.divider};padding-bottom:16px;` : '';
      const topPad = idx > 0 ? 'padding-top:16px;' : '';
      const badge = tk.mode === 'editorial'
        ? `<span style="font-family:${FONT_SERIF};font-style:italic;color:${tk.inkMuted};margin-right:8px;">${esc(num)}.</span>`
        : `<span style="font-family:${FONT_MONO};color:${tk.accent};margin-right:8px;">${esc(num)}</span>`;
      inner += `
        <section style="${topPad}${borderStyle}">
          <p style="margin:0 0 6px 0;font-size:15px;font-weight:600;color:${tk.inkStrong};">${badge}${renderInline(headText, ctx)}</p>
          ${rest ? `<p style="margin:0;font-size:14px;line-height:1.75;color:${tk.inkSecondary};">${renderInline(rest, ctx)}</p>` : ''}
        </section>
      `;
    });
    return `
      <section style="background-color:${tk.surfaceBg};border:${tk.surfaceBorder};border-radius:${radius};padding:22px 20px;margin:18px 0 24px 0;">
        ${inner}
      </section>
    `;
  }

  // 5. QUOTE CARD
  if (kind === 'quote') {
    const source = (headerArg || '').trim();
    const radius = tk.mode === 'braun' ? '6px' : tk.mode === 'editorial' ? '4px' : '14px';
    return `
      <section style="background-color:${tk.surfaceBg};border:${tk.surfaceBorder};border-radius:${radius};padding:16px 18px;margin:18px 0 22px 0;">
        ${source ? `<p style="margin:0 0 6px 0;font-size:12px;font-weight:600;color:${tk.inkSecondary};">${esc(source)}</p>` : ''}
        <p style="margin:0;font-size:14.5px;line-height:1.75;color:${tk.ink};">${renderInline(content.replace(/\n+/g, '<br/>'), ctx)}</p>
      </section>
    `;
  }

  return '';
}

export function renderWechatHtml(markdown, options = {}) {
  const theme = THEMES[options.themeId] || THEMES.bento;
  const accentObj = ACCENTS.find(a => a.id === options.accentId) || ACCENTS[0];
  const tk = getTokens(theme.id, accentObj);
  const fontSize = options.fontSize || 15.5;
  const lineHeight = options.lineHeight || tk.lineHeight;

  const ctx = { theme, tk, fontSize, lineHeight };
  const lines = (markdown || '').replace(/\r\n/g, '\n').split('\n');
  const htmlBlocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    const blockMatch = trimmed.match(/^:::(bento|keynote|compare|steps|quote)(?:\s+(.*))?$/);
    if (blockMatch) {
      const kind = blockMatch[1];
      const arg = blockMatch[2] || '';
      const body = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== ':::') {
        body.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim() === ':::') i += 1;
      htmlBlocks.push(renderCustomBlock(kind, arg, body, ctx));
      continue;
    }

    const fenceMatch = trimmed.match(/^```(.*)$/);
    if (fenceMatch) {
      const langLine = fenceMatch[1];
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      htmlBlocks.push(renderCodeBlock(langLine, codeLines.join('\n'), ctx));
      continue;
    }

    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      htmlBlocks.push(renderImage(imgMatch[1], imgMatch[2], ctx));
      i += 1;
      continue;
    }

    if (/^[-*_]{3,}$/.test(trimmed)) {
      htmlBlocks.push(`<section style="height:1px;background-color:${tk.softDivider};margin:28px 0;"></section>`);
      i += 1;
      continue;
    }

    const hMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (hMatch) {
      htmlBlocks.push(renderHeading(hMatch[1].length, hMatch[2], ctx));
      i += 1;
      continue;
    }

    if (trimmed.startsWith('> ')) {
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      const radius = tk.mode === 'braun' ? '6px' : tk.mode === 'editorial' ? '4px' : '16px';
      htmlBlocks.push(`
        <section style="background-color:${tk.surfaceBg};border:${tk.surfaceBorder};border-radius:${radius};padding:18px 20px;margin:20px 0 22px 0;">
          <p style="margin:0;font-size:${fontSize - 0.5}px;line-height:1.78;color:${tk.ink};">${qLines.map(l => renderInline(l, ctx)).join('<br/>')}</p>
        </section>
      `);
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      const bullet = tk.mode === 'editorial' ? '—' : tk.mode === 'braun' ? '▪' : '·';
      const listHtml = items
        .map((item, idx) => {
          const mb = idx === items.length - 1 ? '0' : '10px';
          return `<p style="margin:0 0 ${mb} 0;font-size:${fontSize - 0.5}px;line-height:1.82;color:${tk.ink};"><span style="color:${tk.accent};font-weight:600;margin-right:8px;">${bullet}</span>${renderInline(item, ctx)}</p>`;
        })
        .join('');
      htmlBlocks.push(`<section style="margin:0 0 20px 0;padding-left:2px;">${listHtml}</section>`);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const m = lines[i].trim().match(/^(\d+)\.\s+(.+)$/);
        items.push({ num: m[1], text: m[2] });
        i += 1;
      }
      const listHtml = items
        .map((item, idx) => {
          const mb = idx === items.length - 1 ? '0' : '10px';
          return `<p style="margin:0 0 ${mb} 0;font-size:${fontSize - 0.5}px;line-height:1.82;color:${tk.ink};"><span style="font-family:${FONT_MONO};font-size:13px;font-weight:600;color:${tk.accent};margin-right:8px;">${item.num.padStart(2, '0')}</span>${renderInline(item.text, ctx)}</p>`;
        })
        .join('');
      htmlBlocks.push(`<section style="margin:0 0 20px 0;">${listHtml}</section>`);
      continue;
    }

    if (trimmed.startsWith('~ ')) {
      htmlBlocks.push(`<p style="margin:0 0 16px 0;font-size:${fontSize}px;line-height:${lineHeight};color:${tk.inkSecondary};letter-spacing:${tk.letterSpacing};">${renderInline(trimmed.slice(2), ctx)}</p>`);
      i += 1;
      continue;
    }

    const pLines = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,3}\s+|:::|```|!\[|> |[-*•]\s+|\d+\.\s+|~ |[-*_]{3,}$)/.test(lines[i].trim())
    ) {
      pLines.push(lines[i].trim());
      i += 1;
    }
    const pText = pLines.join('<br/>');
    htmlBlocks.push(`<p style="margin:0 0 16px 0;font-size:${fontSize}px;line-height:${lineHeight};color:${tk.ink};letter-spacing:${tk.letterSpacing};">${renderInline(pText, ctx)}</p>`);
  }

  if (options.appendFooterCredit) {
    htmlBlocks.push(`
      <section style="margin:32px 0 0 0;padding-top:14px;border-top:1px solid ${tk.softDivider};text-align:center;">
        <p style="margin:0;font-size:11.5px;color:${tk.inkMuted};letter-spacing:0.4px;">排版由 Vane WeChat Studio 生成</p>
      </section>
    `);
  }

  return `<section style="font-family:${FONT_SANS};color:${tk.ink};background-color:${tk.canvasBg};padding:${tk.rootPad};border-radius:${tk.rootRadius};letter-spacing:${tk.letterSpacing};">\n${htmlBlocks.join('\n')}\n</section>`;
}
