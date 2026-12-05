(() => {
  'use strict';

  /* ======================================================================
     1. CONSTANTS, BLUEPRINTS & SAMPLE DATA
     ====================================================================== */
  const {
    STORAGE_KEY, SAMPLE_POST, BLUEPRINTS,
    CHAR_STYLE_MAP, stripUnicodeToAscii, applyUnicodeStyle, detectDominantStyle,
    analyzePost
  } = window.PostForge;

  /* ======================================================================
     3. STATE & UNDO/REDO HISTORY MANAGER
     ====================================================================== */
  const DEFAULT_STATE = {
    text: SAMPLE_POST,
    author: {
      name: 'Alex Rivera',
      headline: 'Security Engineer & Full-Stack Builder | AppSec & Open Source',
      connection: '• 1st',
      avatarDataUrl: ''
    },
    settings: {
      studioTheme: 'dark',
      liTheme: 'light',
      viewport: 'desktop',
      layout: 'split',
      splitPercent: 50,
      mediaRatio: 'landscape',
      activeBlueprint: ''
    },
    media: {
      items: [],
      carouselIndex: 0
    },
    checks: {
      facts: false,
      credit: false,
      confidential: false
    }
  };

  let state = loadState();
  let isExpandedPreview = false;
  let isLikedPreview = false;
  let baseReactionCount = 42;

  const historyStack = {
    past: [],
    future: [],
    max: 120
  };
  let typingDebounceTimer = null;
  let lastCommittedText = state.text;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        author: { ...DEFAULT_STATE.author, ...(parsed.author || {}) },
        settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
        media: { ...DEFAULT_STATE.media, ...(parsed.media || {}) },
        checks: { ...DEFAULT_STATE.checks, ...(parsed.checks || {}) }
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota or storage errors
    }
  }

  function pushUndoSnapshot(prevText, selStart, selEnd) {
    if (historyStack.past.length && historyStack.past[historyStack.past.length - 1].text === prevText) {
      return;
    }
    historyStack.past.push({ text: prevText, selStart, selEnd });
    if (historyStack.past.length > historyStack.max) historyStack.past.shift();
    historyStack.future = [];
    updateUndoRedoButtons();
  }

  function performProgrammaticTextEdit(newText, selStart, selEnd) {
    clearTimeout(typingDebounceTimer);
    pushUndoSnapshot(state.text, postEditor.selectionStart, postEditor.selectionEnd);
    state.text = newText;
    lastCommittedText = newText;
    postEditor.value = newText;
    postEditor.focus();
    postEditor.setSelectionRange(selStart, selEnd);
    onTextChanged();
  }

  function undo() {
    if (lastCommittedText !== state.text) {
      pushUndoSnapshot(lastCommittedText, postEditor.selectionStart, postEditor.selectionEnd);
    }
    if (!historyStack.past.length) return;
    const prev = historyStack.past.pop();
    historyStack.future.push({
      text: state.text,
      selStart: postEditor.selectionStart,
      selEnd: postEditor.selectionEnd
    });
    state.text = prev.text;
    lastCommittedText = prev.text;
    postEditor.value = prev.text;
    postEditor.focus();
    postEditor.setSelectionRange(prev.selStart ?? 0, prev.selEnd ?? 0);
    updateUndoRedoButtons();
    onTextChanged();
  }

  function redo() {
    if (!historyStack.future.length) return;
    const next = historyStack.future.pop();
    historyStack.past.push({
      text: state.text,
      selStart: postEditor.selectionStart,
      selEnd: postEditor.selectionEnd
    });
    state.text = next.text;
    lastCommittedText = next.text;
    postEditor.value = next.text;
    postEditor.focus();
    postEditor.setSelectionRange(next.selStart ?? 0, next.selEnd ?? 0);
    updateUndoRedoButtons();
    onTextChanged();
  }

  /* ======================================================================
     4. DOM REFERENCES
     ====================================================================== */
  const postEditor = document.getElementById('postEditor');
  const undoBtn = document.getElementById('undoBtn');
  const redoBtn = document.getElementById('redoBtn');
  const studioThemeBtn = document.getElementById('studioThemeBtn');
  const blueprintGrid = document.getElementById('blueprintGrid');
  const formatToolbar = document.getElementById('formatToolbar');
  const clearFormatBtn = document.getElementById('clearFormatBtn');
  const splitParagraphsBtn = document.getElementById('splitParagraphsBtn');
  const foldViewportLabel = document.getElementById('foldViewportLabel');
  const foldPill = document.getElementById('foldPill');
  const charCountLabel = document.getElementById('charCountLabel');
  const hookCutoffSnippet = document.getElementById('hookCutoffSnippet');
  const metricsRow = document.getElementById('metricsRow');
  const linterList = document.getElementById('linterList');
  const linterSummaryLabel = document.getElementById('linterSummaryLabel');
  const copyPublishBtn = document.getElementById('copyPublishBtn');
  const checklistRow = document.getElementById('checklistRow');

  const leftPane = document.getElementById('leftPane');
  const rightPane = document.getElementById('rightPane');
  const splitDivider = document.getElementById('splitDivider');
  const workspace = document.getElementById('workspace');
  const layoutPresets = document.getElementById('layoutPresets');
  const mobilePaneTabs = document.getElementById('mobilePaneTabs');

  const deviceFrame = document.getElementById('deviceFrame');
  const viewportSwitcher = document.getElementById('viewportSwitcher');
  const liThemeSwitcher = document.getElementById('liThemeSwitcher');
  const liAvatar = document.getElementById('liAvatar');
  const liAuthorName = document.getElementById('liAuthorName');
  const liConnBadge = document.getElementById('liConnBadge');
  const liAuthorHeadline = document.getElementById('liAuthorHeadline');
  const liBodyContent = document.getElementById('liBodyContent');

  const liMediaContainer = document.getElementById('liMediaContainer');
  const liMediaFrame = document.getElementById('liMediaFrame');
  const liMediaImg = document.getElementById('liMediaImg');
  const carouselDocTitle = document.getElementById('carouselDocTitle');
  const carouselSlideCountTop = document.getElementById('carouselSlideCountTop');
  const carouselBadge = document.getElementById('carouselBadge');
  const carouselPrevBtn = document.getElementById('carouselPrevBtn');
  const carouselNextBtn = document.getElementById('carouselNextBtn');
  const mediaRatioSwitcher = document.getElementById('mediaRatioSwitcher');
  const uploadMediaBtn = document.getElementById('uploadMediaBtn');
  const mediaFileInput = document.getElementById('mediaFileInput');
  const loadSampleMediaBtn = document.getElementById('loadSampleMediaBtn');
  const clearMediaBtn = document.getElementById('clearMediaBtn');

  const liLikeActionBtn = document.getElementById('liLikeActionBtn');
  const liReactionCount = document.getElementById('liReactionCount');

  const authorModal = document.getElementById('authorModal');
  const authorModalBtn = document.getElementById('authorModalBtn');
  const closeAuthorModalBtn = document.getElementById('closeAuthorModalBtn');
  const authorNameInput = document.getElementById('authorNameInput');
  const authorHeadlineInput = document.getElementById('authorHeadlineInput');
  const authorConnInput = document.getElementById('authorConnInput');
  const uploadAvatarBtn = document.getElementById('uploadAvatarBtn');
  const clearAvatarBtn = document.getElementById('clearAvatarBtn');
  const avatarFileInput = document.getElementById('avatarFileInput');
  const saveAuthorBtn = document.getElementById('saveAuthorBtn');

  const portabilityBtn = document.getElementById('portabilityBtn');
  const portabilityMenu = document.getElementById('portabilityMenu');
  const exportTxtBtn = document.getElementById('exportTxtBtn');
  const exportJsonBtn = document.getElementById('exportJsonBtn');
  const importFileBtn = document.getElementById('importFileBtn');
  const importFileInput = document.getElementById('importFileInput');
  const resetDraftBtn = document.getElementById('resetDraftBtn');

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  /* ======================================================================
     5. LINKEDIN PARSER, FOLD TRUNCATION & HIGHLIGHTING
     ====================================================================== */
  function normalizeLinkedInBlankLines(text) {
    return text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n');
  }

  function computeFoldCutoff(normalizedText, viewport) {
    const maxChars = viewport === 'mobile' ? 135 : 210;
    const maxLines = viewport === 'mobile' ? 3 : 4;
    const lines = normalizedText.split('\n');

    let charAcc = 0;
    let lineCutoffIdx = normalizedText.length;

    for (let i = 0; i < lines.length; i++) {
      const lineLen = lines[i].length;
      if (i >= maxLines) {
        lineCutoffIdx = Math.max(0, charAcc - 1);
        break;
      }
      charAcc += lineLen + (i < lines.length - 1 ? 1 : 0);
      if (charAcc > maxChars) {
        lineCutoffIdx = maxChars;
        break;
      }
    }

    const needsFold = normalizedText.length > lineCutoffIdx && lineCutoffIdx < normalizedText.length - 12;
    return {
      needsFold,
      cutoffIndex: needsFold ? lineCutoffIdx : normalizedText.length
    };
  }

  function renderFormattedLinkedInNodes(container, textChunk) {
    const tokenRegex = /(#[\p{L}\p{N}_]+|@[\p{L}\p{N}_.-]+)/gu;
    let lastIndex = 0;
    let match;
    while ((match = tokenRegex.exec(textChunk)) !== null) {
      if (match.index > lastIndex) {
        container.appendChild(document.createTextNode(textChunk.slice(lastIndex, match.index)));
      }
      const span = document.createElement('span');
      span.className = match[0].startsWith('#') ? 'li-hashtag' : 'li-mention';
      span.textContent = match[0];
      container.appendChild(span);
      lastIndex = tokenRegex.lastIndex;
    }
    if (lastIndex < textChunk.length) {
      container.appendChild(document.createTextNode(textChunk.slice(lastIndex)));
    }
  }

  function renderLinkedInPreview() {
    const normalized = normalizeLinkedInBlankLines(state.text);
    const { needsFold, cutoffIndex } = computeFoldCutoff(normalized, state.settings.viewport);

    liBodyContent.innerHTML = '';

    if (!normalized.trim()) {
      const placeholder = document.createElement('span');
      placeholder.style.color = 'var(--li-text-muted)';
      placeholder.textContent = 'Your LinkedIn post preview will appear here as you type...';
      liBodyContent.appendChild(placeholder);
    } else if (needsFold && !isExpandedPreview) {
      let slice = normalized.slice(0, cutoffIndex).replace(/\s+$/, '');
      renderFormattedLinkedInNodes(liBodyContent, slice);
      const seeMoreBtn = document.createElement('button');
      seeMoreBtn.type = 'button';
      seeMoreBtn.className = 'li-see-more-btn';
      seeMoreBtn.textContent = ' ...see more';
      seeMoreBtn.addEventListener('click', () => {
        isExpandedPreview = true;
        renderLinkedInPreview();
      });
      liBodyContent.appendChild(seeMoreBtn);
    } else {
      renderFormattedLinkedInNodes(liBodyContent, normalized);
      if (needsFold && isExpandedPreview) {
        const seeLessBtn = document.createElement('button');
        seeLessBtn.type = 'button';
        seeLessBtn.className = 'li-see-more-btn';
        seeLessBtn.textContent = '  see less';
        seeLessBtn.addEventListener('click', () => {
          isExpandedPreview = false;
          renderLinkedInPreview();
        });
        liBodyContent.appendChild(seeLessBtn);
      }
    }

    const vpLabel = state.settings.viewport === 'mobile' ? 'Mobile 3L / ~135c' : 'Desktop 4L / ~210c';
    foldViewportLabel.textContent = vpLabel;
    charCountLabel.textContent = `${state.text.length.toLocaleString()} / 3,000 chars`;

    if (!normalized.trim()) {
      foldPill.textContent = 'Empty draft';
      foldPill.className = 'fold-pill warn';
      hookCutoffSnippet.textContent = '—';
    } else if (needsFold) {
      foldPill.textContent = 'Fold active';
      foldPill.className = 'fold-pill ok';
      const lastVisibleLine = normalized.slice(0, cutoffIndex).trimEnd().split('\n').filter(l => l.trim()).pop() || '';
      hookCutoffSnippet.textContent = `"${lastVisibleLine.slice(-48)}"`;
    } else {
      foldPill.textContent = 'Fits above fold';
      foldPill.className = 'fold-pill ok';
      hookCutoffSnippet.textContent = 'Entire post visible without expanding';
    }
  }

  function renderLinter() {
    const analysis = analyzePost(state.text);

    metricsRow.innerHTML = '';
    const badges = [
      { label: `${analysis.totalWords} words`, cls: analysis.totalWords > 0 ? '' : 'warn' },
      { label: `Unicode: ${analysis.unicodePct}% (≤15%)`, cls: analysis.unicodePct > 15 ? 'warn' : 'ok' },
      { label: `Emojis: ${analysis.emojiCount} (≤3)`, cls: analysis.emojiCount > 3 ? 'warn' : 'ok' },
      { label: `Hashtags: ${analysis.hashtagCount} (2–5)`, cls: (analysis.hashtagCount >= 2 && analysis.hashtagCount <= 5) ? 'ok' : 'warn' }
    ];

    badges.forEach(b => {
      const el = document.createElement('span');
      el.className = `metric-badge ${b.cls}`;
      el.textContent = b.label;
      metricsRow.appendChild(el);
    });

    linterList.innerHTML = '';
    const issues = [];

    if (analysis.opsecFindings.length > 0) {
      issues.push({
        severity: 'danger',
        html: `<strong>OPSEC / Privacy Alert:</strong> ${analysis.opsecFindings.join(' • ')}`
      });
    }

    if (analysis.foundCliches.length > 0) {
      issues.push({
        severity: 'warn',
        html: `<strong>AI Cliché Detected:</strong> "${analysis.foundCliches[0]}"`,
        fixLabel: 'Remove Cliché',
        onFix: () => {
          let updated = state.text;
          analysis.foundCliches.forEach(phrase => {
            const esc = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            updated = updated.replace(new RegExp(`\\b${esc}[,!:—\\-\\s]*`, 'gi'), '');
          });
          performProgrammaticTextEdit(updated, 0, 0);
          showToast('Removed AI cliché phrase');
        }
      });
    }

    if (analysis.longParagraphs.length > 0) {
      issues.push({
        severity: 'warn',
        html: `<strong>Mobile Rhythm:</strong> ${analysis.longParagraphs.length} paragraph(s) exceed 3 sentences.`,
        fixLabel: 'Split Paragraphs',
        onFix: splitLongParagraphs
      });
    }

    if (analysis.unicodePct > 15) {
      issues.push({
        severity: 'warn',
        html: `<strong>Unicode Restraint:</strong> ${analysis.unicodePct}% styled words (>15% hurts screen readers &amp; LinkedIn search).`
      });
    }

    if (analysis.emojiCount > 3) {
      issues.push({
        severity: 'warn',
        html: `<strong>Emoji Restraint:</strong> ${analysis.emojiCount} emojis detected (recommended ≤3).`
      });
    }

    if (analysis.nonAcronymCaps.length > 0) {
      issues.push({
        severity: 'warn',
        html: `<strong>ALL CAPS Detected:</strong> ${analysis.nonAcronymCaps.slice(0, 3).join(', ')} — consider sentence case.`
      });
    }

    if (analysis.foundBait.length > 0) {
      issues.push({
        severity: 'warn',
        html: `<strong>Engagement Bait:</strong> Avoid low-value closings like "Agree?" or "Thoughts?".`
      });
    }

    if (analysis.hashtagCount < 2 || analysis.hashtagCount > 5) {
      issues.push({
        severity: 'warn',
        html: `<strong>Hashtag Target:</strong> ${analysis.hashtagCount} hashtags used (aim for 2–5 relevant tags).`
      });
    }

    if (analysis.hasExtraBlankLines) {
      issues.push({
        severity: 'warn',
        html: `<strong>Extra Blank Lines:</strong> LinkedIn collapses 3+ newlines into a single blank line.`,
        fixLabel: 'Normalize',
        onFix: () => {
          const cleaned = normalizeLinkedInBlankLines(state.text);
          performProgrammaticTextEdit(cleaned, 0, 0);
          showToast('Normalized blank lines');
        }
      });
    }

    if (issues.length === 0) {
      const okItem = document.createElement('div');
      okItem.className = 'lint-item ok';
      okItem.innerHTML = `<div class="lint-msg"><strong>All clear:</strong> Clean mobile rhythm, restrained formatting, and zero OPSEC flags.</div>`;
      linterList.appendChild(okItem);
      linterSummaryLabel.textContent = '0 warnings';
    } else {
      issues.forEach(item => {
        const row = document.createElement('div');
        row.className = `lint-item ${item.severity}`;
        const msg = document.createElement('div');
        msg.className = 'lint-msg';
        msg.innerHTML = item.html;
        row.appendChild(msg);

        if (item.fixLabel && item.onFix) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'lint-fix-btn';
          btn.textContent = item.fixLabel;
          btn.addEventListener('click', item.onFix);
          row.appendChild(btn);
        }
        linterList.appendChild(row);
      });
      linterSummaryLabel.textContent = `${issues.length} notice${issues.length > 1 ? 's' : ''}`;
    }
  }

  /* ======================================================================
     7. TOOLBAR ACTIONS & PROGRAMMATIC HELPERS
     ====================================================================== */
  function toggleStyleOnSelection(styleName) {
    const start = postEditor.selectionStart;
    const end = postEditor.selectionEnd;
    if (start === end) {
      showToast('Select text in the editor to format');
      return;
    }
    const selected = state.text.slice(start, end);
    const currentStyle = detectDominantStyle(selected);
    const replacement = (currentStyle === styleName)
      ? stripUnicodeToAscii(selected)
      : applyUnicodeStyle(selected, styleName);

    const nextText = state.text.slice(0, start) + replacement + state.text.slice(end);
    performProgrammaticTextEdit(nextText, start, start + replacement.length);
    updateToolbarActiveStates();
  }

  function clearFormattingOnSelection() {
    const start = postEditor.selectionStart;
    const end = postEditor.selectionEnd;
    if (start === end) {
      showToast('Select styled text to clear formatting');
      return;
    }
    const selected = state.text.slice(start, end);
    const replacement = stripUnicodeToAscii(selected);
    const nextText = state.text.slice(0, start) + replacement + state.text.slice(end);
    performProgrammaticTextEdit(nextText, start, start + replacement.length);
    updateToolbarActiveStates();
  }

  function insertBulletAtCursor(bulletPrefix) {
    const start = postEditor.selectionStart;
    const lineStart = state.text.lastIndexOf('\n', start - 1) + 1;
    const nextText = state.text.slice(0, lineStart) + bulletPrefix + state.text.slice(lineStart);
    const newPos = start + bulletPrefix.length;
    performProgrammaticTextEdit(nextText, newPos, newPos);
  }

  function splitLongParagraphs() {
    const paragraphs = state.text.split(/\n\s*\n/);
    let changed = false;
    const result = paragraphs.map(para => {
      const sentences = para.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g);
      if (!sentences || sentences.length <= 3) return para;
      changed = true;
      const chunks = [];
      for (let i = 0; i < sentences.length; i += 2) {
        chunks.push(sentences.slice(i, i + 2).join('').trim());
      }
      return chunks.join('\n\n');
    });
    if (!changed) {
      showToast('All paragraphs are already 3 sentences or fewer');
      return;
    }
    performProgrammaticTextEdit(result.join('\n\n'), 0, 0);
    showToast('Split long paragraphs for mobile readability');
  }

  function updateToolbarActiveStates() {
    const start = postEditor.selectionStart;
    const end = postEditor.selectionEnd;
    const selected = start !== end ? state.text.slice(start, end) : '';
    const activeStyle = selected ? detectDominantStyle(selected) : null;
    formatToolbar.querySelectorAll('[data-style]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.style === activeStyle);
    });
  }

  function updateUndoRedoButtons() {
    undoBtn.disabled = historyStack.past.length === 0 && lastCommittedText === state.text;
    redoBtn.disabled = historyStack.future.length === 0;
  }

  /* ======================================================================
     8. MEDIA, CAROUSEL & AUTHOR PROFILE RENDERING
     ====================================================================== */
  function createSampleCertificateDataUrl() {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 627;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1200, 627);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 627);

    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 1128, 555);

    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('VERIFIED TECHNICAL MILESTONE', 88, 125);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText('Application Security &', 88, 245);
    ctx.fillText('Systems Architecture', 88, 315);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '28px sans-serif';
    ctx.fillText(`Issued to ${state.author.name || 'Author'} • 1200×627 Preview Card`, 88, 420);

    ctx.fillStyle = '#0a66c2';
    ctx.fillRect(88, 485, 230, 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('VIEW CREDENTIAL', 112, 515);

    return canvas.toDataURL('image/png');
  }

  function renderMedia() {
    const items = state.media.items || [];
    if (items.length === 0) {
      liMediaContainer.classList.remove('visible', 'is-carousel');
      return;
    }

    if (state.media.carouselIndex >= items.length) {
      state.media.carouselIndex = 0;
    }

    const current = items[state.media.carouselIndex];
    liMediaContainer.classList.add('visible');
    const isCarousel = state.settings.mediaRatio === 'carousel';
    liMediaContainer.classList.toggle('is-carousel', isCarousel);

    liMediaFrame.className = 'li-media-frame';
    liMediaFrame.classList.add(`ratio-${state.settings.mediaRatio}`);
    liMediaImg.src = current.dataUrl;

    if (isCarousel) {
      carouselDocTitle.textContent = current.name || 'Presentation_Slides.pdf';
      carouselSlideCountTop.textContent = `${items.length} page${items.length > 1 ? 's' : ''}`;
      carouselBadge.textContent = `${state.media.carouselIndex + 1} / ${items.length}`;
    }

    mediaRatioSwitcher.querySelectorAll('[data-ratio]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.ratio === state.settings.mediaRatio);
    });
  }

  function renderAuthor() {
    const { name, headline, connection, avatarDataUrl } = state.author;
    liAuthorName.textContent = name || 'Your Name';
    liAuthorHeadline.textContent = headline || 'Your LinkedIn Headline';
    liConnBadge.textContent = connection || '• 1st';

    liAvatar.innerHTML = '';
    if (avatarDataUrl) {
      const img = document.createElement('img');
      img.src = avatarDataUrl;
      img.alt = name || 'Profile avatar';
      liAvatar.appendChild(img);
    } else {
      const initials = (name || 'PF')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(w => w[0]?.toUpperCase() || '')
        .join('') || 'PF';
      liAvatar.textContent = initials;
    }
  }

  /* ======================================================================
     9. THEME, LAYOUT & SPLIT DIVIDER
     ====================================================================== */
  function applyThemesAndLayout() {
    document.documentElement.setAttribute('data-studio-theme', state.settings.studioTheme);
    document.documentElement.setAttribute('data-li-theme', state.settings.liTheme);

    studioThemeBtn.textContent = state.settings.studioTheme === 'dark' ? 'Studio: Dark' : 'Studio: Light';

    liThemeSwitcher.querySelectorAll('[data-li-theme]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.liTheme === state.settings.liTheme);
    });

    viewportSwitcher.querySelectorAll('[data-viewport]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.viewport === state.settings.viewport);
    });

    deviceFrame.classList.toggle('desktop-mode', state.settings.viewport === 'desktop');
    deviceFrame.classList.toggle('mobile-mode', state.settings.viewport === 'mobile');

    const isMobileScreen = window.innerWidth < 900;
    if (!isMobileScreen) {
      layoutPresets.querySelectorAll('[data-layout]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.layout === state.settings.layout);
      });

      if (state.settings.layout === 'editor') {
        leftPane.classList.remove('hidden-pane');
        rightPane.classList.add('hidden-pane');
        splitDivider.classList.add('hidden-divider');
        leftPane.style.width = '100%';
      } else if (state.settings.layout === 'preview') {
        leftPane.classList.add('hidden-pane');
        rightPane.classList.remove('hidden-pane');
        splitDivider.classList.add('hidden-divider');
      } else {
        leftPane.classList.remove('hidden-pane');
        rightPane.classList.remove('hidden-pane');
        splitDivider.classList.remove('hidden-divider');
        leftPane.style.width = `${state.settings.splitPercent}%`;
      }
    } else {
      const activeMobileTab = mobilePaneTabs.querySelector('.seg-btn.active')?.dataset.mobilePane || 'write';
      leftPane.classList.toggle('hidden-pane', activeMobileTab !== 'write');
      rightPane.classList.toggle('hidden-pane', activeMobileTab !== 'preview');
    }
  }

  let isDraggingSplit = false;
  splitDivider.addEventListener('mousedown', (e) => {
    e.preventDefault();
    isDraggingSplit = true;
    splitDivider.classList.add('dragging');
    document.body.style.cursor = 'col-resize';
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDraggingSplit) return;
    const rect = workspace.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(25, Math.min(75, pct));
    state.settings.splitPercent = Math.round(clamped * 10) / 10;
    state.settings.layout = 'split';
    leftPane.style.width = `${state.settings.splitPercent}%`;
  });

  window.addEventListener('mouseup', () => {
    if (!isDraggingSplit) return;
    isDraggingSplit = false;
    splitDivider.classList.remove('dragging');
    document.body.style.cursor = '';
    saveState();
  });

  /* ======================================================================
     10. EVENT WIRING
     ====================================================================== */
  function onTextChanged() {
    renderLinkedInPreview();
    renderLinter();
    saveState();
  }

  postEditor.addEventListener('input', () => {
    const newText = postEditor.value;
    state.text = newText;
    clearTimeout(typingDebounceTimer);
    const snapshotPrev = lastCommittedText;
    typingDebounceTimer = setTimeout(() => {
      if (snapshotPrev !== state.text) {
        pushUndoSnapshot(snapshotPrev, postEditor.selectionStart, postEditor.selectionEnd);
        lastCommittedText = state.text;
      }
    }, 450);
    onTextChanged();
  });

  postEditor.addEventListener('keyup', updateToolbarActiveStates);
  postEditor.addEventListener('mouseup', updateToolbarActiveStates);
  postEditor.addEventListener('select', updateToolbarActiveStates);

  postEditor.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (!mod) return;
    const key = e.key.toLowerCase();

    if (key === 'z' && !e.shiftKey) {
      e.preventDefault();
      undo();
    } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
      e.preventDefault();
      redo();
    } else if (key === 'b') {
      e.preventDefault();
      toggleStyleOnSelection('bold');
    } else if (key === 'i') {
      e.preventDefault();
      toggleStyleOnSelection('italic');
    } else if (key === 'm' && e.shiftKey) {
      e.preventDefault();
      toggleStyleOnSelection('mono');
    } else if (e.key === '\\') {
      e.preventDefault();
      clearFormattingOnSelection();
    }
  });

  undoBtn.addEventListener('click', undo);
  redoBtn.addEventListener('click', redo);

  formatToolbar.querySelectorAll('[data-style]').forEach(btn => {
    btn.addEventListener('click', () => toggleStyleOnSelection(btn.dataset.style));
  });
  clearFormatBtn.addEventListener('click', clearFormattingOnSelection);

  formatToolbar.querySelectorAll('[data-bullet]').forEach(btn => {
    btn.addEventListener('click', () => insertBulletAtCursor(btn.dataset.bullet));
  });
  splitParagraphsBtn.addEventListener('click', splitLongParagraphs);

  BLUEPRINTS.forEach(bp => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'blueprint-chip';
    btn.textContent = bp.label;
    btn.dataset.bpId = bp.id;
    btn.addEventListener('click', () => {
      state.settings.activeBlueprint = bp.id;
      blueprintGrid.querySelectorAll('.blueprint-chip').forEach(c => c.classList.toggle('active', c.dataset.bpId === bp.id));
      performProgrammaticTextEdit(bp.template, 0, 0);
      showToast(`Loaded "${bp.label}" blueprint (Ctrl+Z to undo)`);
    });
    blueprintGrid.appendChild(btn);
  });

  studioThemeBtn.addEventListener('click', () => {
    state.settings.studioTheme = state.settings.studioTheme === 'dark' ? 'light' : 'dark';
    applyThemesAndLayout();
    saveState();
  });

  layoutPresets.querySelectorAll('[data-layout]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.settings.layout = btn.dataset.layout;
      if (state.settings.layout === 'split') state.settings.splitPercent = 50;
      applyThemesAndLayout();
      saveState();
    });
  });

  mobilePaneTabs.querySelectorAll('[data-mobile-pane]').forEach(btn => {
    btn.addEventListener('click', () => {
      mobilePaneTabs.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyThemesAndLayout();
    });
  });

  window.addEventListener('resize', applyThemesAndLayout);

  viewportSwitcher.querySelectorAll('[data-viewport]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.settings.viewport = btn.dataset.viewport;
      isExpandedPreview = false;
      applyThemesAndLayout();
      renderLinkedInPreview();
      saveState();
    });
  });

  liThemeSwitcher.querySelectorAll('[data-li-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.settings.liTheme = btn.dataset.liTheme;
      applyThemesAndLayout();
      saveState();
    });
  });

  uploadMediaBtn.addEventListener('click', () => mediaFileInput.click());
  mediaFileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const loaded = [];
    let remaining = files.length;
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        loaded.push({ dataUrl: reader.result, name: file.name });
        remaining--;
        if (remaining === 0) {
          state.media.items = loaded;
          state.media.carouselIndex = 0;
          if (loaded.length > 1) state.settings.mediaRatio = 'carousel';
          renderMedia();
          saveState();
          showToast(`Loaded ${loaded.length} media file${loaded.length > 1 ? 's' : ''}`);
        }
      };
      reader.readAsDataURL(file);
    });
    mediaFileInput.value = '';
  });

  mediaRatioSwitcher.querySelectorAll('[data-ratio]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.settings.mediaRatio = btn.dataset.ratio;
      renderMedia();
      saveState();
    });
  });

  loadSampleMediaBtn.addEventListener('click', () => {
    state.media.items = [
      { dataUrl: createSampleCertificateDataUrl(), name: 'AppSec_Architecture_Brief.pdf' }
    ];
    state.media.carouselIndex = 0;
    renderMedia();
    saveState();
    showToast('Loaded sample certificate preview');
  });

  clearMediaBtn.addEventListener('click', () => {
    state.media.items = [];
    state.media.carouselIndex = 0;
    renderMedia();
    saveState();
    showToast('Cleared media attachment');
  });

  carouselPrevBtn.addEventListener('click', () => {
    if (!state.media.items.length) return;
    state.media.carouselIndex = (state.media.carouselIndex - 1 + state.media.items.length) % state.media.items.length;
    renderMedia();
  });

  carouselNextBtn.addEventListener('click', () => {
    if (!state.media.items.length) return;
    state.media.carouselIndex = (state.media.carouselIndex + 1) % state.media.items.length;
    renderMedia();
  });

  liLikeActionBtn.addEventListener('click', () => {
    isLikedPreview = !isLikedPreview;
    liLikeActionBtn.classList.toggle('liked', isLikedPreview);
    liReactionCount.textContent = String(baseReactionCount + (isLikedPreview ? 1 : 0));
  });

  document.querySelectorAll('[data-li-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      showToast(`Simulated LinkedIn "${btn.dataset.liAction}" action`);
    });
  });

  document.getElementById('liMoreBtn').addEventListener('click', () => {
    showToast('LinkedIn post options menu (preview)');
  });
  document.getElementById('liHideBtn').addEventListener('click', () => {
    showToast('Hide post button (preview)');
  });

  function openAuthorModal() {
    authorNameInput.value = state.author.name;
    authorHeadlineInput.value = state.author.headline;
    authorConnInput.value = state.author.connection;
    authorModal.classList.add('open');
  }

  authorModalBtn.addEventListener('click', openAuthorModal);
  liAvatar.addEventListener('click', openAuthorModal);
  closeAuthorModalBtn.addEventListener('click', () => authorModal.classList.remove('open'));
  authorModal.addEventListener('click', (e) => {
    if (e.target === authorModal) authorModal.classList.remove('open');
  });

  uploadAvatarBtn.addEventListener('click', () => avatarFileInput.click());
  avatarFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.author.avatarDataUrl = reader.result;
      renderAuthor();
      saveState();
      showToast('Updated profile photo');
    };
    reader.readAsDataURL(file);
    avatarFileInput.value = '';
  });

  clearAvatarBtn.addEventListener('click', () => {
    state.author.avatarDataUrl = '';
    renderAuthor();
    saveState();
    showToast('Reverted to monogram avatar');
  });

  saveAuthorBtn.addEventListener('click', () => {
    state.author.name = authorNameInput.value.trim() || 'Alex Rivera';
    state.author.headline = authorHeadlineInput.value.trim() || 'Security Engineer & Builder';
    state.author.connection = authorConnInput.value;
    renderAuthor();
    saveState();
    authorModal.classList.remove('open');
    showToast('Saved author profile');
  });

  checklistRow.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    const key = cb.dataset.check;
    cb.checked = !!state.checks[key];
    cb.closest('.check-label').classList.toggle('checked', cb.checked);
    cb.addEventListener('change', () => {
      state.checks[key] = cb.checked;
      cb.closest('.check-label').classList.toggle('checked', cb.checked);
      saveState();
    });
  });

  copyPublishBtn.addEventListener('click', async () => {
    const publishText = normalizeLinkedInBlankLines(state.text).trimEnd();
    if (!publishText) {
      showToast('Draft is empty');
      return;
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(publishText);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      showToast('Copied publish-ready post to clipboard');
    } catch {
      const tmp = document.createElement('textarea');
      tmp.value = publishText;
      tmp.style.position = 'fixed';
      tmp.style.opacity = '0';
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      document.body.removeChild(tmp);
      showToast('Copied publish-ready post to clipboard');
    }
  });

  portabilityBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    portabilityMenu.classList.toggle('open');
  });
  document.addEventListener('click', () => portabilityMenu.classList.remove('open'));

  function downloadBlob(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  exportTxtBtn.addEventListener('click', () => {
    downloadBlob('postforge-draft.txt', normalizeLinkedInBlankLines(state.text), 'text/plain;charset=utf-8');
    showToast('Exported .txt draft');
  });

  exportJsonBtn.addEventListener('click', () => {
    downloadBlob('postforge-workspace.json', JSON.stringify(state, null, 2), 'application/json');
    showToast('Exported .json workspace');
  });

  importFileBtn.addEventListener('click', () => importFileInput.click());
  importFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      if (file.name.endsWith('.json')) {
        try {
          const parsed = JSON.parse(content);
          if (typeof parsed.text === 'string') {
            state = {
              ...structuredClone(DEFAULT_STATE),
              ...parsed,
              author: { ...DEFAULT_STATE.author, ...(parsed.author || {}) },
              settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
              media: { ...DEFAULT_STATE.media, ...(parsed.media || {}) },
              checks: { ...DEFAULT_STATE.checks, ...(parsed.checks || {}) }
            };
            postEditor.value = state.text;
            lastCommittedText = state.text;
            applyThemesAndLayout();
            renderAuthor();
            renderMedia();
            onTextChanged();
            showToast('Imported .json workspace');
          }
        } catch {
          showToast('Invalid JSON file');
        }
      } else {
        performProgrammaticTextEdit(content, 0, 0);
        showToast('Imported .txt draft');
      }
    };
    reader.readAsText(file);
    importFileInput.value = '';
  });

  resetDraftBtn.addEventListener('click', () => {
    performProgrammaticTextEdit(SAMPLE_POST, 0, 0);
    showToast('Reset to sample draft');
  });

  /* ======================================================================
     11. INITIALIZE
     ====================================================================== */
  postEditor.value = state.text;
  lastCommittedText = state.text;
  applyThemesAndLayout();
  renderAuthor();
  renderMedia();
  renderLinkedInPreview();
  renderLinter();
  updateUndoRedoButtons();
})();
