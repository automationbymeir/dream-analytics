// dream-share-card.js — Privacy-First 9:16 Story & WhatsApp Dream Insight Card Generator
// Renders a 1080x1920 Lucid Dawn fine-art poster containing ONLY the dream artwork + distilled psychological
// insight / reflection question (NEVER the private dream narrative).

const SHARE_SITE_EN = 'https://www.dream-analytics.com/?utm_source=dream_card&utm_medium=share';
const SHARE_SITE_HE = 'https://www.dream-analytics.com/he/?utm_source=dream_card&utm_medium=share';

function cleanMarkdownLine(line) {
  return String(line || '')
    .replace(/^#{1,4}\s+/, '')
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
    .filter((l) => l.length >= 32);

  const insights = [];
  const questions = [];

  for (const line of lines) {
    // Skip section header lines
    if (/^(jungian|freudian|alternative|gestalt|reflection questions|ניתוח יונג|פרשנויות|שאלות למחשבה|שאלות התבוננות)/i.test(line) && line.length < 65) {
      continue;
    }
    if (line.includes('?')) {
      const qSentences = line.match(/[^.!?]*\?/g) || [line];
      for (const qs of qSentences) {
        const cleanQ = qs.trim().replace(/^[-–—:\s]+/, '');
        if (cleanQ.length >= 28 && cleanQ.length <= 210) questions.push(cleanQ);
      }
    } else {
      const sentences = line.split(/(?<=[.!])\s+/);
      for (const s of sentences) {
        const cleanS = s.trim();
        if (cleanS.length >= 45 && cleanS.length <= 220) insights.push(cleanS);
      }
    }
  }

  const fallbackInsight = isHe
    ? 'כל חלום מציב מראה שקטה מול מה שהשגרה היומיומית עוד לא הספיקה לומר בקול.'
    : 'Every dream holds up a quiet mirror to what waking routine has not yet named aloud.';
  const fallbackQuestion = isHe
    ? 'איזה מסר מתוך הלילה הזה מבקש מכם תשומת לב עדינה היום?'
    : 'Which quiet signal from last night asks for gentle room in your waking day?';

  return {
    insight: insights[0] || lines[0]?.slice(0, 200) || fallbackInsight,
    altInsight: insights[1] || insights[0] || fallbackInsight,
    question: questions[0] || fallbackQuestion
  };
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
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current) {
    if (lines.length === maxLines - 1 && words.length > 0) {
      while (ctx.measureText(current).width > maxWidth && current.length > 10) {
        current = current.slice(0, -4).trim() + '…';
      }
    }
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

export async function renderDreamShareCanvas({
  imageUrl = '',
  quoteText = '',
  reflectionQuestion = '',
  dreamDate = '',
  theme = 'dawn', // 'dawn' | 'noir'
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

  // 1. Background Surface (Lucid Dawn Alabaster or Chamber Noir)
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

  // Subtle ambient dawn aura glow
  const aura = ctx.createRadialGradient(W * 0.72, 260, 40, W * 0.65, 340, 560);
  aura.addColorStop(0, isNoir ? 'rgba(91, 134, 198, 0.22)' : 'rgba(130, 158, 224, 0.22)');
  aura.addColorStop(0.6, isNoir ? 'rgba(210, 145, 132, 0.08)' : 'rgba(235, 182, 168, 0.16)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, 980);

  // Outer fine-art card border
  ctx.strokeStyle = isNoir ? 'rgba(243, 245, 249, 0.14)' : 'rgba(17, 20, 32, 0.10)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 48);
  ctx.stroke();

  // 2. Centered Masthead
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

  // 3. Surreal Dream Plate (904 x 660)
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

  // 4. Clinical Lens Pill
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

  // 5. Primary Distilled Insight Quote
  ctx.direction = isHe ? 'rtl' : 'ltr';
  ctx.textAlign = isHe ? 'right' : 'left';
  const textX = isHe ? W - 104 : 104;
  const maxTextW = W - 208;

  ctx.font = isHe
    ? '600 42px "Montserrat", "Rubik", sans-serif'
    : '400 50px "Instrument Serif", Georgia, serif';
  ctx.fillStyle = isNoir ? '#FFFFFF' : '#111420';

  const quoteLines = wrapCanvasText(ctx, `"${quoteText}"`, maxTextW, 5);
  let cursorY = 1068;
  const quoteLineH = isHe ? 62 : 64;
  for (const line of quoteLines) {
    ctx.fillText(line, textX, cursorY);
    cursorY += quoteLineH;
  }

  // 6. Waking Reflection Question Box
  if (reflectionQuestion) {
    const boxY = Math.max(cursorY + 24, 1410);
    const boxH = 230;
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
      boxY + 52
    );

    ctx.font = isHe
      ? '500 28px "Montserrat", "Rubik", sans-serif'
      : '500 29px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillStyle = isNoir ? '#E6ECF5' : '#2B3346';
    const qLines = wrapCanvasText(ctx, reflectionQuestion, W - 252, 3);
    let qY = boxY + 102;
    for (const ql of qLines) {
      ctx.fillText(ql, innerX, qY);
      qY += 42;
    }
  }

  // 7. Bottom Colophon & Organic Discovery URL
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
    <div class="p-5 sm:p-7 space-y-5 text-start max-w-xl mx-auto">
      <div class="flex items-start justify-between gap-3 pb-3.5 border-b border-[#111420]/10">
        <div>
          <span class="text-xs font-bold text-[#2E466E] uppercase tracking-wider">
            ${isHe ? 'שיתוף אנונימי לסטורי ולוואטסאפ · 100% פרטיות' : 'ANONYMOUS STORY & WHATSAPP CARD · 100% PRIVATE'}
          </span>
          <h2 class="font-headline text-2xl sm:text-3xl text-[#111420] m-0 mt-0.5">
            ${isHe ? 'כרטיס התובנה מהחלום שלך' : 'Your Shareable Dream Insight Card'}
          </h2>
          <p class="text-xs text-[#6C768C] m-0 mt-1">
            ${isHe ? 'טקסט החלום האישי אינו מופיע בכרטיס — רק האיור ומשפט התובנה שתבחרו.' : 'Your private dream text is never shown — only your dream artwork and selected insight.'}
          </p>
        </div>
        <button type="button" id="dcShareCloseBtn" class="dc-mobile-toggle !inline-flex shrink-0" aria-label="${isHe ? 'סגירה' : 'Close'}">
          <span class="material-symbols-outlined text-xl" aria-hidden="true">close</span>
        </button>
      </div>

      <!-- Theme Switcher + Editable Quote -->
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

      <!-- Live 9:16 Poster Preview -->
      <div class="rounded-2xl bg-[#EBEEF5] p-3 border border-[#111420]/10 flex items-center justify-center">
        <img id="dcSharePreviewImg" alt="${isHe ? 'תצוגה מקדימה של כרטיס החלום' : 'Dream insight card preview'}"
          class="max-h-[420px] w-auto rounded-xl shadow-md border border-[#111420]/10 object-contain"/>
      </div>

      <!-- Action Buttons -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button type="button" id="dcNativeShareBtn" class="btn-gold !py-3 !px-5 !text-sm w-full">
          <span class="material-symbols-outlined text-base" aria-hidden="true">ios_share</span>
          <span>${isHe ? 'שיתוף לסטורי / וואטסאפ' : 'Share to Story / WhatsApp'}</span>
        </button>
        <button type="button" id="dcDownloadPngBtn" class="btn-ghost !py-3 !px-5 !text-sm w-full">
          <span class="material-symbols-outlined text-base" aria-hidden="true">download</span>
          <span>${isHe ? 'הורדת תמונת 9:16' : 'Download 9:16 PNG'}</span>
        </button>
      </div>

      <div class="flex items-center justify-between gap-2 pt-1 text-xs text-[#6C768C]">
        <a id="dcWhatsappTextLink" href="#" target="_blank" rel="noopener noreferrer" class="text-[#2E466E] font-semibold hover:underline no-underline">
          ${isHe ? 'שליחה מהירה בוואטסאפ עם קישור ←' : 'Quick send via WhatsApp Web →'}
        </a>
        <button type="button" id="dcCopyShareLinkBtn" class="text-[#465066] hover:text-[#111420] font-semibold cursor-pointer bg-transparent border-0 p-0 underline">
          ${isHe ? 'העתקת קישור להזמנת חברים' : 'Copy invite link'}
        </button>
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
  rawAnalysis = '',
  imageUrl = '',
  dreamDate = '',
  isHe = false,
  showToast = null
}) {
  const dlg = ensureShareDialog(isHe);
  const extracted = extractShareableQuotes(rawAnalysis, isHe);
  const quoteOptions = [extracted.insight, extracted.altInsight].filter(Boolean);
  let quoteIdx = 0;
  let activeTheme = 'dawn';
  let latestBlob = null;

  const previewImg = dlg.querySelector('#dcSharePreviewImg');
  const btnDawn = dlg.querySelector('#dcThemeDawnBtn');
  const btnNoir = dlg.querySelector('#dcThemeNoirBtn');
  const waLink = dlg.querySelector('#dcWhatsappTextLink');
  const shareUrl = isHe ? SHARE_SITE_HE : SHARE_SITE_EN;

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
    latestBlob = await new Promise((res) => canvas.toBlob(res, 'image/png'));

    const waText = isHe
      ? `תובנה פסיכולוגית שעלתה לי הבוקר ב-DreamCoach:\n"${quoteText}"\n\nאפשר לפרש 3 חלומות בחינם כאן: ${shareUrl}`
      : `A morning reflection from my DreamCoach journal:\n"${quoteText}"\n\nTry 3 free psychological dream readings: ${shareUrl}`;
    waLink.href = `https://wa.me/?text=${encodeURIComponent(waText)}`;
  }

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
    const file = latestBlob ? new File([latestBlob], 'dreamcoach-story.png', { type: 'image/png' }) : null;
    if (navigator.share) {
      try {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'DreamCoach',
            text: isHe ? `"${quoteText}" — DreamCoach` : `"${quoteText}" — DreamCoach`
          });
          return;
        }
        await navigator.share({
          title: 'DreamCoach',
          text: isHe ? `"${quoteText}"` : `"${quoteText}"`,
          url: shareUrl
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    // Desktop fallback: download PNG automatically + copy link
    dlg.querySelector('#dcDownloadPngBtn').click();
  };

  dlg.querySelector('#dcCopyShareLinkBtn').onclick = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      if (showToast) showToast(isHe ? 'הקישור הועתק ללוח!' : 'Invite link copied!', 'success');
    } catch (_) {}
  };

  await refreshPoster();
  if (!dlg.open) dlg.showModal();
}
