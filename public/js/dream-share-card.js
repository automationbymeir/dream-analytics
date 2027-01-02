// dream-share-card.js — Dual-Mode Dream Sharing Studio:
// Mode 1 ("full"): Shares the complete Dream Narrative (optional toggle) + Full Psychological Reading
//                  as clean, un-truncated WhatsApp/Message text OR as a full-length illustrated scroll PNG.
// Mode 2 ("story"): Privacy-First 9:16 Story Card containing dream artwork + a real distilled insight quote.

const SHARE_SITE_EN = 'https://www.dream-analytics.com/?utm_source=dream_share&utm_medium=whatsapp';
const SHARE_SITE_HE = 'https://www.dream-analytics.com/he/?utm_source=dream_share&utm_medium=whatsapp';

const GENERIC_PREAMBLE_RE =
  /(שלום לך|כמאמן|כפסיכולוג|כאנליסט|אני ניגש לחלום|ניגש לחלום שלך|ביראת כבוד|תודה ששיתפת|תודה על השיתוף|להלן הניתוח|החלום ששיתפת|החלום שתיארת הוא|החלום שתיארת עשיר|סמלים ארכיטיפיים המצביעים|לא רק כרצף של אירועים|כהודעה מהלא-מודע שמנסה לעזור|נצלול יחד|בוא נצלול|בואי נצלול|נתבונן בחלום שלך משלוש|as a personal|as a .*coach|as a .*analyst|as a jungian|i approach your dream|with deep respect|thank you for sharing|thanks for sharing|here is the .*analysis|your dream is rich in archetypal|let['’]?s explore your dream|not merely as a sequence of events)/i;

const SECTION_HEADER_ONLY_RE =
  /^(jungian|freudian|alternative|gestalt|reflection questions|summary|core archetype|ניתוח יונג|זווית יונג|פירוש יונג|זווית פרויד|ניתוח פרויד|פרשנויות|גשטאלט|גישת הגשטאלט|שאלות למחשבה|שאלות התבוננות|לסיכום)/i;

function cleanMarkdownLine(line) {
  return String(line || '')
    .replace(/^#{1,6}\s+/, '')
    .replace(/^[-*•]\s+/, '')
    .replace(/^\d+[.)]\s+/, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .trim();
}

export function extractShareableQuotes(rawAnalysis, isHe = false) {
  const lines = String(rawAnalysis || '')
    .split(/\r?\n/)
    .map(cleanMarkdownLine)
    .filter((l) => l.length >= 30);

  const insights = [];
  const questions = [];

  for (const line of lines) {
    if (SECTION_HEADER_ONLY_RE.test(line) && line.length < 75) {
      continue;
    }
    if (line.includes('?')) {
      const qSentences = line.match(/[^.!?]*\?/g) || [line];
      for (const qs of qSentences) {
        const cleanQ = qs.trim().replace(/^[-–—:\s]+/, '');
        if (cleanQ.length >= 28 && cleanQ.length <= 220 && !GENERIC_PREAMBLE_RE.test(cleanQ)) {
          questions.push(cleanQ);
        }
      }
    } else {
      const sentences = line.split(/(?<=[.!])\s+/);
      for (const s of sentences) {
        // Strip leading inline subhead like "הצל והפרסונה: ..." if short prefix
        const cleanS = s.trim().replace(/^[^:]{2,28}:\s+/, '').trim();
        if (
          cleanS.length >= 45 &&
          cleanS.length <= 225 &&
          !GENERIC_PREAMBLE_RE.test(cleanS) &&
          !SECTION_HEADER_ONLY_RE.test(cleanS)
        ) {
          insights.push(cleanS);
        }
      }
    }
  }

  const fallbackInsight = isHe
    ? 'כל חלום מציב מראה שקטה מול מה שהשגרה היומיומית עוד לא הספיקה לומר בקול.'
    : 'Every dream holds up a quiet mirror to what waking routine has not yet named aloud.';
  const fallbackQuestion = isHe
    ? 'איזה מסר מתוך הלילה הזה מבקש מכם תשומת לב עדינה היום?'
    : 'Which quiet signal from last night asks for gentle room in your waking day?';

  const uniqueInsights = [...new Set(insights)];

  return {
    insights: uniqueInsights.length ? uniqueInsights.slice(0, 6) : [fallbackInsight],
    insight: uniqueInsights[0] || fallbackInsight,
    altInsight: uniqueInsights[1] || uniqueInsights[0] || fallbackInsight,
    question: questions[0] || fallbackQuestion
  };
}

/**
 * Formats the complete dream + full interpretation cleanly for WhatsApp, iMessage, Telegram, or Email.
 * Uses native WhatsApp bold (*heading*) for headers and strips noisy raw Markdown tokens.
 */
export function buildFullReadingShareText({
  dreamDescription = '',
  includeDream = true,
  rawAnalysis = '',
  dreamDate = '',
  isHe = false
}) {
  const shareUrl = isHe ? SHARE_SITE_HE : SHARE_SITE_EN;
  const dateLabel = dreamDate ? ` (${dreamDate})` : '';
  const parts = [];

  if (isHe) {
    parts.push(`*פירוש חלום מלא מתוך DreamCoach${dateLabel}*`);
  } else {
    parts.push(`*Full Dream Reflection via DreamCoach${dateLabel}*`);
  }

  const cleanDream = String(dreamDescription || '').trim();
  if (includeDream && cleanDream) {
    parts.push(isHe ? `*החלום:*\n${cleanDream}` : `*The Dream:*\n${cleanDream}`);
  }

  const rawLines = String(rawAnalysis || '').split(/\r?\n/);
  const formattedLines = [];

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      if (formattedLines.length && formattedLines[formattedLines.length - 1] !== '') {
        formattedLines.push('');
      }
      continue;
    }
    if (/^---+$/.test(trimmed)) continue;

    // Markdown headings -> clean WhatsApp bold line
    const headingMatch = trimmed.match(/^#{1,6}\s+(.+)$/);
    if (headingMatch) {
      const hText = headingMatch[1].replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*/g, '').trim();
      if (formattedLines.length && formattedLines[formattedLines.length - 1] !== '') {
        formattedLines.push('');
      }
      formattedLines.push(`*${hText}*`);
      continue;
    }

    // Convert **bold** to WhatsApp *bold* and normalize bullets
    let line = trimmed
      .replace(/^[-*]\s+/, '• ')
      .replace(/\*\*(.+?)\*\*/g, '*$1*');

    formattedLines.push(line);
  }

  const cleanAnalysis = formattedLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  if (cleanAnalysis) {
    parts.push(isHe ? `*הפירוש הפסיכולוגי:*\n${cleanAnalysis}` : `*Psychological Reflection:*\n${cleanAnalysis}`);
  }

  parts.push(
    isHe
      ? `נוצר ב-DreamCoach (יומן ופירוש חלומות לפי יונג, פרויד וגשטאלט):\n${shareUrl}`
      : `Created with DreamCoach (Jungian, Freudian & Gestalt dream journal):\n${shareUrl}`
  );

  return parts.join('\n\n');
}

function loadCorsImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) return reject(new Error('empty_src'));
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('img_load_failed'));
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCoverImage(ctx, img, x, y, w, h, r) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.clip();
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;
  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawH = w / imgRatio;
    offsetY = y - (drawH - h) / 2;
  }
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

function wrapCanvasText(ctx, text, maxWidth, maxLines = 6) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth || !current) {
      current = test;
    } else {
      lines.push(current);
      current = word;
      if (maxLines && lines.length >= maxLines - 1) break;
    }
  }
  if (current) {
    if (maxLines && lines.length === maxLines - 1 && words.length > 0) {
      const remainingIdx = words.join(' ').length;
      if (remainingIdx > 0 && lines.join(' ').length + current.length < String(text || '').trim().length) {
        while (ctx.measureText(current).width > maxWidth && current.length > 10) {
          current = current.slice(0, -4).trim() + '…';
        }
      }
    }
    lines.push(current);
  }
  return maxLines ? lines.slice(0, maxLines) : lines;
}

function wrapParagraphUnbounded(ctx, text, maxWidth) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth || !current) {
      current = test;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Renders a full-length dynamic-height illustrated reading scroll PNG (1080 x dynamic H)
 * containing the artwork + optional full dream narrative + complete psychological interpretation.
 */
export async function renderFullReadingScrollCanvas({
  imageUrl = '',
  dreamDescription = '',
  includeDream = true,
  rawAnalysis = '',
  dreamDate = '',
  isHe = false
}) {
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch (_) {}
  }

  const W = 1080;
  const padX = 84;
  const contentW = W - padX * 2;
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');

  const bodyFont = isHe
    ? '400 28px "Rubik", "Montserrat", sans-serif'
    : '400 28px "Plus Jakarta Sans", -apple-system, sans-serif';
  const boldFont = isHe
    ? '700 31px "Montserrat", "Rubik", sans-serif'
    : '700 32px "Plus Jakarta Sans", -apple-system, sans-serif';
  const lineH = 44;

  // Parse blocks for layout + exact height measurement
  const cleanDream = includeDream ? String(dreamDescription || '').trim() : '';
  let dreamLines = [];
  if (cleanDream) {
    mCtx.font = bodyFont;
    for (const para of cleanDream.split(/\r?\n/).filter((p) => p.trim())) {
      dreamLines.push(...wrapParagraphUnbounded(mCtx, para, contentW - 72));
    }
  }

  const analysisBlocks = [];
  for (const rawLine of String(rawAnalysis || '').split(/\r?\n/)) {
    const t = rawLine.trim();
    if (!t || /^---+$/.test(t)) continue;
    const hMatch = t.match(/^#{1,6}\s+(.+)$/);
    if (hMatch) {
      mCtx.font = boldFont;
      const hClean = hMatch[1].replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*/g, '').trim();
      analysisBlocks.push({ type: 'heading', lines: wrapParagraphUnbounded(mCtx, hClean, contentW) });
    } else {
      const pClean = t
        .replace(/^[-*]\s+/, '• ')
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/\*(.+?)\*/g, '$1');
      const isShortBoldHeader = /^\*\*[^*]+\*\*:?$/.test(t) && pClean.length < 75;
      mCtx.font = isShortBoldHeader ? boldFont : bodyFont;
      analysisBlocks.push({
        type: isShortBoldHeader ? 'heading' : 'para',
        lines: wrapParagraphUnbounded(mCtx, pClean, contentW)
      });
    }
  }

  let totalH = 220; // masthead
  totalH += 560 + 44; // artwork plate
  if (dreamLines.length) {
    totalH += 90 + dreamLines.length * lineH + 44;
  }
  totalH += 56; // section title
  for (const b of analysisBlocks) {
    totalH += (b.type === 'heading' ? 26 : 14) + b.lines.length * lineH;
  }
  totalH += 170; // footer
  totalH = Math.min(Math.max(totalH, 1400), 9600);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d');

  // Background
  const bgGrad = ctx.createLinearGradient(0, 0, W, totalH);
  bgGrad.addColorStop(0, '#F6F8FC');
  bgGrad.addColorStop(0.5, '#EFF3FA');
  bgGrad.addColorStop(1, '#F7F8FC');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, totalH);

  ctx.strokeStyle = 'rgba(17, 20, 32, 0.10)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 36, 36, W - 72, totalH - 72, 42);
  ctx.stroke();

  // Masthead
  let logoImg = null;
  try { logoImg = await loadCorsImage('/img/logo-crescent.png'); } catch (_) {}
  ctx.direction = 'ltr';
  ctx.font = '700 36px "Montserrat", -apple-system, sans-serif';
  const brandTitle = 'DreamCoach';
  const titleW = ctx.measureText(brandTitle).width;
  const logoSize = 44;
  const totalBrandW = logoImg ? logoSize + 14 + titleW : titleW;
  const startBrandX = (W - totalBrandW) / 2;
  if (logoImg) ctx.drawImage(logoImg, startBrandX, 82, logoSize, logoSize);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#111420';
  ctx.fillText(brandTitle, logoImg ? startBrandX + logoSize + 14 : startBrandX, 117);

  ctx.textAlign = 'center';
  ctx.font = isHe ? '600 22px "Montserrat", "Rubik", sans-serif' : '600 20px "JetBrains Mono", sans-serif';
  ctx.fillStyle = '#2E466E';
  const dateTag = dreamDate ? ` · ${dreamDate}` : '';
  ctx.fillText(
    isHe ? `פירוש חלום פסיכולוגי מלא${dateTag}` : `COMPLETE DEPTH-PSYCHOLOGY READING${dateTag}`,
    W / 2,
    162
  );

  let y = 204;

  // Artwork
  let artworkImg = null;
  if (imageUrl) {
    try { artworkImg = await loadCorsImage(imageUrl); } catch (_) {}
  }
  if (!artworkImg) {
    try { artworkImg = await loadCorsImage('/img/surreal-dawn-horizon.jpg'); } catch (_) {}
  }
  if (artworkImg) {
    drawCoverImage(ctx, artworkImg, padX, y, contentW, 540, 32);
  }
  y += 584;

  const textX = isHe ? W - padX : padX;
  ctx.direction = isHe ? 'rtl' : 'ltr';
  ctx.textAlign = isHe ? 'right' : 'left';

  // Dream Narrative Box
  if (dreamLines.length) {
    const boxH = 82 + dreamLines.length * lineH;
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, padX, y, contentW, boxH, 28);
    ctx.fill();
    ctx.strokeStyle = 'rgba(46, 70, 110, 0.18)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, padX, y, contentW, boxH, 28);
    ctx.stroke();

    const innerX = isHe ? W - padX - 36 : padX + 36;
    ctx.font = isHe ? '700 23px "Montserrat", "Rubik", sans-serif' : '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#2E466E';
    ctx.fillText(isHe ? 'סיפור החלום:' : 'THE DREAM:', innerX, y + 44);

    ctx.font = bodyFont;
    ctx.fillStyle = '#1E2536';
    let dy = y + 88;
    for (const dl of dreamLines) {
      ctx.fillText(dl, innerX, dy);
      dy += lineH;
    }
    y += boxH + 44;
  }

  // Analysis Heading
  ctx.font = boldFont;
  ctx.fillStyle = '#2E466E';
  ctx.fillText(isHe ? 'העיון הפסיכולוגי (יונג · פרויד · גשטאלט):' : 'Psychological Reflection (Jung · Freud · Gestalt):', textX, y + 24);
  y += 54;

  for (const b of analysisBlocks) {
    if (y > totalH - 150) break;
    if (b.type === 'heading') {
      y += 22;
      ctx.font = boldFont;
      ctx.fillStyle = '#111420';
    } else {
      y += 12;
      ctx.font = bodyFont;
      ctx.fillStyle = '#2B3346';
    }
    for (const l of b.lines) {
      if (y > totalH - 140) break;
      ctx.fillText(l, textX, y + 24);
      y += lineH;
    }
  }

  // Footer
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(17,20,32,0.10)';
  ctx.beginPath();
  ctx.moveTo(padX, totalH - 118);
  ctx.lineTo(W - padX, totalH - 118);
  ctx.stroke();

  ctx.font = '700 26px "Montserrat", sans-serif';
  ctx.fillStyle = '#2E466E';
  ctx.fillText('DreamCoach · www.dream-analytics.com', W / 2, totalH - 70);

  return canvas;
}

export async function renderDreamShareCanvas({
  imageUrl = '',
  quoteText = '',
  reflectionQuestion = '',
  dreamDate = '',
  theme = 'dawn',
  isHe = false
}) {
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch (_) {}
  }

  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const isNoir = theme === 'noir';

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  if (isNoir) {
    bgGrad.addColorStop(0, '#0D101B');
    bgGrad.addColorStop(0.55, '#13192B');
    bgGrad.addColorStop(1, '#0B0E17');
  } else {
    bgGrad.addColorStop(0, '#F5F7FC');
    bgGrad.addColorStop(0.5, '#EEF2FA');
    bgGrad.addColorStop(1, '#F7F8FC');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  const aura = ctx.createRadialGradient(W * 0.72, 260, 40, W * 0.65, 340, 560);
  aura.addColorStop(0, isNoir ? 'rgba(91, 134, 198, 0.22)' : 'rgba(130, 158, 224, 0.22)');
  aura.addColorStop(0.6, isNoir ? 'rgba(210, 145, 132, 0.08)' : 'rgba(235, 182, 168, 0.16)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, 980);

  ctx.strokeStyle = isNoir ? 'rgba(243, 245, 249, 0.14)' : 'rgba(17, 20, 32, 0.10)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 48);
  ctx.stroke();

  let logoImg = null;
  try { logoImg = await loadCorsImage('/img/logo-crescent.png'); } catch (_) {}

  ctx.direction = 'ltr';
  ctx.font = '700 36px "Montserrat", -apple-system, sans-serif';
  const brandTitle = 'DreamCoach';
  const titleW = ctx.measureText(brandTitle).width;
  const logoSize = 46;
  const gap = 16;
  const totalBrandW = logoImg ? logoSize + gap + titleW : titleW;
  const startBrandX = (W - totalBrandW) / 2;

  if (logoImg) {
    ctx.drawImage(logoImg, startBrandX, 96, logoSize, logoSize);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = isNoir ? '#FFFFFF' : '#111420';
  ctx.fillText(brandTitle, logoImg ? startBrandX + logoSize + gap : startBrandX, 132);
  ctx.textAlign = 'center';

  ctx.font = '600 20px "JetBrains Mono", "Montserrat", sans-serif';
  ctx.fillStyle = isNoir ? '#9DC0DF' : '#2E466E';
  const dateTag = dreamDate ? ` · ${dreamDate}` : '';
  ctx.fillText(
    isHe ? `תובנת בוקר מהלא-מודע${dateTag}` : `MORNING DEPTH REFLECTION${dateTag}`,
    W / 2,
    178
  );

  const plateX = 88;
  const plateY = 224;
  const plateW = W - 176;
  const plateH = 660;

  let artworkImg = null;
  if (imageUrl) {
    try { artworkImg = await loadCorsImage(imageUrl); } catch (_) {}
  }
  if (!artworkImg) {
    try { artworkImg = await loadCorsImage('/img/surreal-dawn-horizon.jpg'); } catch (_) {}
  }

  if (artworkImg) {
    drawCoverImage(ctx, artworkImg, plateX, plateY, plateW, plateH, 36);
  } else {
    ctx.fillStyle = isNoir ? '#1B2338' : '#E3E9F4';
    drawRoundedRect(ctx, plateX, plateY, plateW, plateH, 36);
    ctx.fill();
  }
  ctx.strokeStyle = isNoir ? 'rgba(255,255,255,0.16)' : 'rgba(17,20,32,0.12)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, plateX, plateY, plateW, plateH, 36);
  ctx.stroke();

  const pillY = 934;
  const pillText = isHe ? 'יונג · פרויד · גשטאלט' : 'JUNGIAN · FREUDIAN · GESTALT';
  ctx.font = isHe ? '700 22px "Montserrat", "Rubik", sans-serif' : '600 20px "JetBrains Mono", sans-serif';
  const pillW = Math.max(310, ctx.measureText(pillText).width + 64);
  ctx.fillStyle = isNoir ? 'rgba(157, 192, 223, 0.14)' : 'rgba(46, 70, 110, 0.09)';
  drawRoundedRect(ctx, (W - pillW) / 2, pillY, pillW, 52, 26);
  ctx.fill();
  ctx.fillStyle = isNoir ? '#9DC0DF' : '#2E466E';
  ctx.textAlign = 'center';
  ctx.fillText(pillText, W / 2, pillY + 33);

  ctx.direction = isHe ? 'rtl' : 'ltr';
  ctx.textAlign = isHe ? 'right' : 'left';
  const textX = isHe ? W - 104 : 104;
  const maxTextW = W - 208;

  // Pre-measure reflection question so long questions never clip and quote leaves enough room
  let qFontPx = isHe ? 27 : 28;
  let qLineH = isHe ? 39 : 40;
  let qLines = [];
  if (reflectionQuestion) {
    ctx.font = isHe
      ? `500 ${qFontPx}px "Montserrat", "Rubik", sans-serif`
      : `500 ${qFontPx}px "Plus Jakarta Sans", -apple-system, sans-serif`;
    qLines = wrapCanvasText(ctx, reflectionQuestion, W - 252, 6);
    if (qLines.length >= 4) {
      qFontPx = isHe ? 24 : 25;
      qLineH = isHe ? 35 : 36;
      ctx.font = isHe
        ? `500 ${qFontPx}px "Montserrat", "Rubik", sans-serif`
        : `500 ${qFontPx}px "Plus Jakarta Sans", -apple-system, sans-serif`;
      qLines = wrapCanvasText(ctx, reflectionQuestion, W - 252, 5);
    }
  }

  const maxQuoteLines = qLines.length >= 4 ? 4 : 5;
  ctx.font = isHe
    ? '600 40px "Montserrat", "Rubik", sans-serif'
    : '400 48px "Instrument Serif", Georgia, serif';
  ctx.fillStyle = isNoir ? '#FFFFFF' : '#111420';

  const quoteLines = wrapCanvasText(ctx, `"${quoteText}"`, maxTextW, maxQuoteLines);
  let cursorY = 1060;
  const quoteLineH = isHe ? 58 : 62;
  for (const line of quoteLines) {
    ctx.fillText(line, textX, cursorY);
    cursorY += quoteLineH;
  }

  if (reflectionQuestion && qLines.length > 0) {
    const boxH = Math.max(204, 90 + qLines.length * qLineH);
    const maxAllowedBoxY = 1702 - boxH;
    const boxY = Math.min(maxAllowedBoxY, Math.max(cursorY + 18, 1384));
    ctx.fillStyle = isNoir ? 'rgba(255, 255, 255, 0.06)' : '#FFFFFF';
    drawRoundedRect(ctx, 88, boxY, W - 176, boxH, 28);
    ctx.fill();
    ctx.strokeStyle = isNoir ? 'rgba(157, 192, 223, 0.22)' : 'rgba(17, 20, 32, 0.10)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 88, boxY, W - 176, boxH, 28);
    ctx.stroke();

    ctx.font = isHe
      ? '700 21px "Montserrat", "Rubik", sans-serif'
      : '600 20px "JetBrains Mono", sans-serif';
    ctx.fillStyle = isNoir ? '#9DC0DF' : '#2B5C6B';
    const innerX = isHe ? W - 126 : 126;
    ctx.fillText(
      isHe ? 'שאלה להמשך היום:' : 'MORNING QUESTION FOR TODAY:',
      innerX,
      boxY + 50
    );

    ctx.font = isHe
      ? `500 ${qFontPx}px "Montserrat", "Rubik", sans-serif`
      : `500 ${qFontPx}px "Plus Jakarta Sans", -apple-system, sans-serif`;
    ctx.fillStyle = isNoir ? '#E6ECF5' : '#2B3346';
    let qY = boxY + 96;
    for (const ql of qLines) {
      ctx.fillText(ql, innerX, qY);
      qY += qLineH;
    }
  }

  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.strokeStyle = isNoir ? 'rgba(255,255,255,0.12)' : 'rgba(17,20,32,0.10)';
  ctx.beginPath();
  ctx.moveTo(104, 1735);
  ctx.lineTo(W - 104, 1735);
  ctx.stroke();

  ctx.font = isHe
    ? '600 24px "Montserrat", "Rubik", sans-serif'
    : '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = isNoir ? '#D5DFEE' : '#465066';
  ctx.fillText(
    isHe ? 'החלום האישי נשאר פרטי · פירוש חלומות פסיכולוגי בחינם' : 'Dream narrative kept private · Free psychological dream journal',
    W / 2,
    1786
  );

  ctx.font = '700 28px "Montserrat", sans-serif';
  ctx.fillStyle = isNoir ? '#9DC0DF' : '#2E466E';
  ctx.fillText('www.dream-analytics.com', W / 2, 1832);

  return canvas;
}

function ensureShareDialog(isHe) {
  let dlg = document.getElementById('dcShareCardDialog');
  if (dlg) return dlg;

  dlg = document.createElement('dialog');
  dlg.id = 'dcShareCardDialog';
  dlg.className = 'dc-dialog p-0';
  dlg.setAttribute('closedby', 'any');
  dlg.dir = isHe ? 'rtl' : 'ltr';
  dlg.innerHTML = `
    <div class="p-5 sm:p-7 space-y-4 text-start max-w-xl mx-auto">
      <div class="flex items-start justify-between gap-3 pb-3 border-b border-[#111420]/10">
        <div>
          <span class="text-xs font-bold text-[#2E466E] uppercase tracking-wider">
            ${isHe ? 'שיתוף לוואטסאפ, הודעות וסטורי' : 'SHARE TO WHATSAPP, MESSAGES & STORY'}
          </span>
          <h2 class="font-headline text-2xl sm:text-3xl text-[#111420] m-0 mt-0.5">
            ${isHe ? 'שיתוף החלום והפירוש שלך' : 'Share Your Dream & Reading'}
          </h2>
        </div>
        <button type="button" id="dcShareCloseBtn" class="dc-mobile-toggle !inline-flex shrink-0" aria-label="${isHe ? 'סגירה' : 'Close'}">
          <span class="material-symbols-outlined text-xl" aria-hidden="true">close</span>
        </button>
      </div>

      <!-- Mode Switcher: Full Dream + Solution vs Short Story Card -->
      <div id="dcShareModeTabs" class="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#EBEEF5] border border-[#111420]/10">
        <button type="button" id="dcModeFullBtn" class="py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer bg-white text-[#111420] shadow-sm">
          ${isHe ? 'החלום והפירוש המלא' : 'Full Dream & Reading'}
        </button>
        <button type="button" id="dcModeStoryBtn" class="py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer text-[#465066] hover:text-[#111420]">
          ${isHe ? 'כרטיס תובנה קצר לסטורי' : 'Short 9:16 Story Card'}
        </button>
      </div>

      <!-- PANEL 1: Full Dream & Complete Interpretation -->
      <div id="dcPanelFull" class="space-y-3.5">
        <label id="dcIncludeDreamWrap" class="flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 bg-[#F6F8FB] border border-[#111420]/10 cursor-pointer select-none">
          <span class="text-xs sm:text-sm font-medium text-[#111420]">
            ${isHe ? 'לכלול בשיתוף גם את סיפור החלום עצמו' : 'Include my dream narrative alongside the full reading'}
          </span>
          <input type="checkbox" id="dcIncludeDreamToggle" checked class="w-4 h-4 rounded accent-[#2E466E] cursor-pointer"/>
        </label>

        <div class="rounded-2xl bg-[#F6F8FB] border border-[#111420]/10 p-3.5 max-h-[250px] overflow-y-auto">
          <pre id="dcFullSharePreview" class="whitespace-pre-wrap font-sans text-xs sm:text-[13px] text-[#2B3346] leading-relaxed m-0"></pre>
        </div>

        <div class="grid grid-cols-1 gap-2.5">
          <button type="button" id="dcShareFullNativeBtn" class="btn-gold !py-3 !px-5 !text-sm w-full">
            <span class="material-symbols-outlined text-base" aria-hidden="true">send</span>
            <span>${isHe ? 'שיתוף החלום והפירוש המלא (וואטסאפ / הודעות)' : 'Share Full Dream & Reading (WhatsApp / Apps)'}</span>
          </button>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button type="button" id="dcShareFullScrollImgBtn" class="btn-ghost !py-2.5 !px-4 !text-xs sm:!text-sm w-full">
              <span class="material-symbols-outlined text-base" aria-hidden="true">image</span>
              <span>${isHe ? 'שיתוף כתמונה מעוצבת מלאה' : 'Share Full Illustrated Image'}</span>
            </button>
            <button type="button" id="dcCopyFullTextBtn" class="btn-ghost !py-2.5 !px-4 !text-xs sm:!text-sm w-full">
              <span class="material-symbols-outlined text-base" aria-hidden="true">content_copy</span>
              <span>${isHe ? 'העתקת הטקסט המלא' : 'Copy Full Reading'}</span>
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between gap-2 pt-0.5 text-xs text-[#6C768C]">
          <a id="dcFullWhatsappDirectLink" href="#" target="_blank" rel="noopener noreferrer" class="text-[#2E466E] font-semibold hover:underline no-underline">
            ${isHe ? 'שליחה ישירה של הכל בוואטסאפ ←' : 'Open directly in WhatsApp →'}
          </a>
          <span>${isHe ? 'נשלח במלואו ללא קיצור' : 'Sent in full without truncation'}</span>
        </div>
      </div>

      <!-- PANEL 2: Anonymous 9:16 Story Card -->
      <div id="dcPanelStory" class="hidden space-y-3.5">
        <p class="text-xs text-[#6C768C] m-0">
          ${isHe ? 'בכרטיס הסטורי טקסט החלום נשאר פרטי — מופיעים רק איור החלום ומשפט תובנה נבחר.' : 'Story mode keeps your dream narrative private — showing only your dream artwork and a single insight.'}
        </p>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <button type="button" id="dcThemeDawnBtn" class="waking-state-pill !py-1.5 !px-3.5 !text-xs cursor-pointer" aria-pressed="true">
              ${isHe ? 'שחר בהיר (Lucid Dawn)' : 'Lucid Dawn (Light)'}
            </button>
            <button type="button" id="dcThemeNoirBtn" class="waking-state-pill !py-1.5 !px-3.5 !text-xs cursor-pointer" aria-pressed="false">
              ${isHe ? 'לילה עמוק (Noir)' : 'Chamber Noir (Dark)'}
            </button>
          </div>
          <button type="button" id="dcSwapQuoteBtn" class="dc-lang-btn !min-h-[32px] !py-1 !px-3 !text-xs cursor-pointer">
            <span class="material-symbols-outlined text-sm" aria-hidden="true">refresh</span>
            <span>${isHe ? 'החלפת משפט' : 'Swap quote'}</span>
          </button>
        </div>

        <div class="rounded-2xl bg-[#EBEEF5] p-3 border border-[#111420]/10 flex items-center justify-center">
          <img id="dcSharePreviewImg" alt="${isHe ? 'תצוגה מקדימה של כרטיס החלום' : 'Dream insight card preview'}"
            class="max-h-[370px] w-auto rounded-xl shadow-md border border-[#111420]/10 object-contain"/>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button type="button" id="dcNativeShareBtn" class="btn-gold !py-3 !px-5 !text-sm w-full">
            <span class="material-symbols-outlined text-base" aria-hidden="true">ios_share</span>
            <span>${isHe ? 'שיתוף כרטיס לסטורי' : 'Share Story Card'}</span>
          </button>
          <button type="button" id="dcDownloadPngBtn" class="btn-ghost !py-3 !px-5 !text-sm w-full">
            <span class="material-symbols-outlined text-base" aria-hidden="true">download</span>
            <span>${isHe ? 'הורדת תמונת 9:16' : 'Download 9:16 PNG'}</span>
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(dlg);
  dlg.querySelector('#dcShareCloseBtn').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  return dlg;
}

export async function openDreamShareCardModal({
  dreamDescription = '',
  rawAnalysis = '',
  imageUrl = '',
  dreamDate = '',
  defaultMode = '', // 'full' | 'story' (auto-selects 'full' when full reading exists)
  isHe = false,
  showToast = null
}) {
  const dlg = ensureShareDialog(isHe);
  const extracted = extractShareableQuotes(rawAnalysis, isHe);
  const quoteOptions = extracted.insights;
  let quoteIdx = 0;
  let activeTheme = 'dawn';
  let latestStoryBlob = null;

  const hasDreamText = Boolean(String(dreamDescription || '').trim());
  const isFullCapable = hasDreamText || String(rawAnalysis || '').trim().length > 260;

  const modeTabs = dlg.querySelector('#dcShareModeTabs');
  const btnModeFull = dlg.querySelector('#dcModeFullBtn');
  const btnModeStory = dlg.querySelector('#dcModeStoryBtn');
  const panelFull = dlg.querySelector('#dcPanelFull');
  const panelStory = dlg.querySelector('#dcPanelStory');

  const includeWrap = dlg.querySelector('#dcIncludeDreamWrap');
  const includeToggle = dlg.querySelector('#dcIncludeDreamToggle');
  const fullPreviewEl = dlg.querySelector('#dcFullSharePreview');
  const fullWaLink = dlg.querySelector('#dcFullWhatsappDirectLink');

  const previewImg = dlg.querySelector('#dcSharePreviewImg');
  const btnDawn = dlg.querySelector('#dcThemeDawnBtn');
  const btnNoir = dlg.querySelector('#dcThemeNoirBtn');
  const shareUrl = isHe ? SHARE_SITE_HE : SHARE_SITE_EN;

  includeWrap.classList.toggle('hidden', !hasDreamText);
  includeToggle.checked = hasDreamText;
  modeTabs.classList.toggle('hidden', !isFullCapable);

  function setMode(mode) {
    const showFull = mode === 'full' && isFullCapable;
    panelFull.classList.toggle('hidden', !showFull);
    panelStory.classList.toggle('hidden', showFull);
    if (showFull) {
      btnModeFull.className = 'py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer bg-white text-[#111420] shadow-sm';
      btnModeStory.className = 'py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer text-[#465066] hover:text-[#111420]';
    } else {
      btnModeStory.className = 'py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer bg-white text-[#111420] shadow-sm';
      btnModeFull.className = 'py-2 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer text-[#465066] hover:text-[#111420]';
    }
  }

  function currentFullText() {
    return buildFullReadingShareText({
      dreamDescription,
      includeDream: hasDreamText && includeToggle.checked,
      rawAnalysis,
      dreamDate,
      isHe
    });
  }

  function refreshFullPreview() {
    const txt = currentFullText();
    fullPreviewEl.textContent = txt;
    fullWaLink.href = `https://wa.me/?text=${encodeURIComponent(txt)}`;
  }

  async function refreshPoster() {
    const quoteText = quoteOptions[quoteIdx % quoteOptions.length] || extracted.insight;
    const canvas = await renderDreamShareCanvas({
      imageUrl,
      quoteText,
      reflectionQuestion: extracted.question,
      dreamDate,
      theme: activeTheme,
      isHe
    });
    const dataUrl = canvas.toDataURL('image/png');
    previewImg.src = dataUrl;
    latestStoryBlob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  }

  btnModeFull.onclick = () => setMode('full');
  btnModeStory.onclick = () => setMode('story');
  includeToggle.onchange = () => refreshFullPreview();

  // Full Text Native Share (sends pure text so WhatsApp never truncates at 1024-char image caption limit!)
  dlg.querySelector('#dcShareFullNativeBtn').onclick = async () => {
    const txt = currentFullText();
    if (navigator.share) {
      try {
        await navigator.share({
          title: isHe ? 'החלום והפירוש שלי ב-DreamCoach' : 'My DreamCoach Reading',
          text: txt
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
  };

  // Full Illustrated Scroll Image Share (renders artwork + dream + entire solution into one long high-res PNG)
  dlg.querySelector('#dcShareFullScrollImgBtn').onclick = async () => {
    const btn = dlg.querySelector('#dcShareFullScrollImgBtn');
    const origHTML = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = isHe ? 'מכין תמונה מלאה…' : 'Rendering full image…';
    try {
      const scrollCanvas = await renderFullReadingScrollCanvas({
        imageUrl,
        dreamDescription,
        includeDream: hasDreamText && includeToggle.checked,
        rawAnalysis,
        dreamDate,
        isHe
      });
      const blob = await new Promise((res) => scrollCanvas.toBlob(res, 'image/png'));
      const file = blob ? new File([blob], `dreamcoach-full-reading-${dreamDate || 'dream'}.png`, { type: 'image/png' }) : null;
      if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: isHe ? 'החלום והפירוש המלא · DreamCoach' : 'Full Dream Reading · DreamCoach'
        });
        return;
      }
      // Download fallback
      const a = document.createElement('a');
      a.href = scrollCanvas.toDataURL('image/png');
      a.download = `dreamcoach-full-reading-${dreamDate || 'dream'}.png`;
      a.click();
      if (showToast) showToast(isHe ? 'תמונת הפירוש המלא נשמרה למכשיר!' : 'Full reading image downloaded!', 'success');
    } catch (err) {
      if (!err || err.name !== 'AbortError') {
        if (showToast) showToast(isHe ? 'לא ניתן היה לשתף תמונה כעת, נסו שיתוף טקסט מלא.' : 'Could not share image; try Share Full Text.', 'warning');
      }
    } finally {
      btn.disabled = false;
      btn.innerHTML = origHTML;
    }
  };

  dlg.querySelector('#dcCopyFullTextBtn').onclick = async () => {
    try {
      await navigator.clipboard.writeText(currentFullText());
      if (showToast) showToast(isHe ? 'החלום והפירוש המלא הועתקו ללוח!' : 'Full dream & reading copied!', 'success');
    } catch (_) {}
  };

  btnDawn.onclick = () => {
    activeTheme = 'dawn';
    btnDawn.setAttribute('aria-pressed', 'true');
    btnNoir.setAttribute('aria-pressed', 'false');
    refreshPoster();
  };
  btnNoir.onclick = () => {
    activeTheme = 'noir';
    btnNoir.setAttribute('aria-pressed', 'true');
    btnDawn.setAttribute('aria-pressed', 'false');
    refreshPoster();
  };
  dlg.querySelector('#dcSwapQuoteBtn').onclick = () => {
    quoteIdx = (quoteIdx + 1) % Math.max(1, quoteOptions.length);
    refreshPoster();
  };

  dlg.querySelector('#dcDownloadPngBtn').onclick = () => {
    if (!previewImg.src) return;
    const a = document.createElement('a');
    a.href = previewImg.src;
    a.download = `dreamcoach-insight-${dreamDate || 'morning'}.png`;
    a.click();
    if (showToast) showToast(isHe ? 'כרטיס התובנה נשמר למכשיר!' : 'Story card downloaded!', 'success');
  };

  dlg.querySelector('#dcNativeShareBtn').onclick = async () => {
    const quoteText = quoteOptions[quoteIdx % quoteOptions.length] || extracted.insight;
    const file = latestStoryBlob ? new File([latestStoryBlob], 'dreamcoach-story.png', { type: 'image/png' }) : null;
    if (navigator.share) {
      try {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'DreamCoach',
            text: `"${quoteText}" — DreamCoach\n${shareUrl}`
          });
          return;
        }
        await navigator.share({
          title: 'DreamCoach',
          text: `"${quoteText}"`,
          url: shareUrl
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    dlg.querySelector('#dcDownloadPngBtn').click();
  };

  refreshFullPreview();
  setMode(defaultMode || (isFullCapable ? 'full' : 'story'));
  await refreshPoster();
  if (!dlg.open) dlg.showModal();
}
