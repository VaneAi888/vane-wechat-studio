// Vane WeChat Studio — Lightweight Rich-Text (Feishu / Notion / Web) to Markdown Converter

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'META', 'LINK', 'HEAD', 'TITLE', 'SVG', 'BUTTON']);

function cleanText(str = '') {
  return str
    .replace(/\u200B|\u200C|\u200D|\uFEFF/g, '') // remove zero-width chars from Feishu/Notion
    .replace(/\u00A0/g, ' ');
}

function looksLikeRichHtml(html = '', plain = '') {
  if (!html || !html.trim()) return false;
  // If plain text already looks like intentional Markdown, keep plain text untouched
  if (/^(#{1,3}\s+|:::|```)/m.test(plain)) return false;
  // Check for meaningful semantic formatting in HTML
  return /<(h[1-6]|strong|b|em|ul|ol|li|blockquote|pre|code|a\s+href|img\s+src|hr)\b|font-weight\s*:\s*(bold|[6-9]00)/i.test(html);
}

function hasBoldStyle(el) {
  const style = el.getAttribute?.('style') || '';
  return /font-weight\s*:\s*(bold|[6-9]00)/i.test(style);
}

function hasItalicStyle(el) {
  const style = el.getAttribute?.('style') || '';
  return /font-style\s*:\s*italic/i.test(style);
}

function walkInline(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    return cleanText(node.nodeValue || '');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const tag = node.tagName;
  if (SKIP_TAGS.has(tag)) return '';
  if (tag === 'BR') return '\n';

  if (tag === 'IMG') {
    const src = (node.getAttribute('src') || '').trim();
    const alt = cleanText(node.getAttribute('alt') || '').trim();
    if (/^https?:\/\//i.test(src)) {
      return `\n\n![${alt}](${src})\n\n`;
    }
    return '';
  }

  if (tag === 'CODE') {
    const code = cleanText(node.textContent || '').trim();
    return code ? `\`${code.replace(/`/g, '')}\`` : '';
  }

  const inner = Array.from(node.childNodes).map(walkInline).join('');
  const trimmed = inner.trim();
  if (!trimmed) return inner.includes('\n') ? '\n' : '';

  if (tag === 'STRONG' || tag === 'B' || (tag === 'SPAN' && hasBoldStyle(node))) {
    // Avoid wrapping already-bold text or multi-paragraph chunks
    if (trimmed.startsWith('**') && trimmed.endsWith('**')) return inner;
    return `**${trimmed}**`;
  }

  if (tag === 'EM' || tag === 'I' || (tag === 'SPAN' && hasItalicStyle(node))) {
    if (trimmed.startsWith('*') && trimmed.endsWith('*')) return inner;
    return `*${trimmed}*`;
  }

  if (tag === 'A') {
    const href = (node.getAttribute('href') || '').trim();
    if (/^https?:\/\//i.test(href) && trimmed) {
      return `[${trimmed}](${href})`;
    }
    return trimmed;
  }

  return inner;
}

function walkBlocks(node, out) {
  if (node.nodeType === Node.TEXT_NODE) {
    const t = cleanText(node.nodeValue || '').trim();
    if (t) out.push(t);
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;

  const tag = node.tagName;
  if (SKIP_TAGS.has(tag)) return;

  if (tag === 'H1' || tag === 'H2' || tag === 'H3' || tag === 'H4' || tag === 'H5' || tag === 'H6') {
    const text = cleanText(node.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    const prefix = tag === 'H1' ? '# ' : tag === 'H2' ? '## ' : '### ';
    out.push(`${prefix}${text}`);
    return;
  }

  if (tag === 'HR') {
    out.push('---');
    return;
  }

  if (tag === 'PRE') {
    const codeEl = node.querySelector('code');
    const rawCode = cleanText((codeEl || node).textContent || '').replace(/\n+$/, '');
    if (!rawCode.trim()) return;
    const cls = codeEl?.className || node.className || '';
    const langMatch = cls.match(/language-([a-zA-Z0-9_-]+)/);
    const lang = langMatch ? langMatch[1] : '';
    out.push(`\`\`\`${lang}\n${rawCode}\n\`\`\``);
    return;
  }

  if (tag === 'BLOCKQUOTE') {
    const text = Array.from(node.childNodes)
      .map(walkInline)
      .join('')
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean)
      .map(l => `> ${l}`)
      .join('\n');
    if (text) out.push(text);
    return;
  }

  if (tag === 'UL' || tag === 'OL') {
    const items = Array.from(node.children).filter(c => c.tagName === 'LI');
    const lines = items
      .map((li, idx) => {
        const txt = Array.from(li.childNodes).map(walkInline).join('').replace(/\s*\n\s*/g, ' ').trim();
        if (!txt) return '';
        return tag === 'OL' ? `${idx + 1}. ${txt}` : `- ${txt}`;
      })
      .filter(Boolean);
    if (lines.length) out.push(lines.join('\n'));
    return;
  }

  if (tag === 'IMG') {
    const src = (node.getAttribute('src') || '').trim();
    const alt = cleanText(node.getAttribute('alt') || '').trim();
    if (/^https?:\/\//i.test(src)) out.push(`![${alt}](${src})`);
    return;
  }

  if (tag === 'P') {
    const txt = Array.from(node.childNodes).map(walkInline).join('').trim();
    if (txt) out.push(txt);
    return;
  }

  // Container elements (DIV, SECTION, ARTICLE, MAIN, BODY, etc.)
  const hasBlockChild = Array.from(node.children).some(ch =>
    /^(P|DIV|SECTION|ARTICLE|H[1-6]|UL|OL|PRE|BLOCKQUOTE|HR|TABLE|FIGURE)$/.test(ch.tagName)
  );

  if (hasBlockChild) {
    for (const child of node.childNodes) {
      walkBlocks(child, out);
    }
  } else {
    const txt = Array.from(node.childNodes).map(walkInline).join('').trim();
    if (txt) out.push(txt);
  }
}

export function convertPastedHtmlToMarkdown(html, plain = '') {
  if (!looksLikeRichHtml(html, plain)) return null;
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const blocks = [];
    walkBlocks(doc.body, blocks);
    const result = blocks
      .join('\n\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/\*\*\s*\*\*/g, '')
      .trim();
    if (!result) return null;
    // Only return converted result if it genuinely preserved content
    return result;
  } catch {
    return null;
  }
}
