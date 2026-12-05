(() => {
  'use strict';
  window.PostForge = window.PostForge || {};
  const { stripUnicodeToAscii, CHAR_STYLE_MAP } = window.PostForge;
  /* ======================================================================
     6. REAL-TIME RULES LINTER & OPSEC SCANNER
     ====================================================================== */
  const AI_CLICHES = [
    'thrilled to announce',
    'humbled and honored',
    'honored and humbled',
    'in today\'s fast-paced world',
    'in todays fast-paced world',
    'nothing short of amazing',
    'delve into',
    'excited to share',
    'pleased to announce',
    'game-changer',
    'paradigm shift'
  ];

  const ENGAGEMENT_BAIT = [
    /\bagree\?/i,
    /\bthoughts\?/i,
    /\bcomment below\b/i,
    /\bdrop a comment\b/i,
    /\blike if you agree\b/i
  ];

  const ACRONYM_WHITELIST = new Set([
    'API', 'APIS', 'CTF', 'CTFS', 'SQL', 'XSS', 'CSRF', 'SSRF', 'RCE', 'SOC',
    'SIEM', 'AWS', 'GCP', 'HTML', 'CSS', 'JSON', 'YAML', 'TOML', 'PDF', 'HTTP',
    'HTTPS', 'DNS', 'SSH', 'URL', 'CLI', 'GUI', 'UI', 'UX', 'AI', 'ML', 'LLM',
    'CV', 'OPSEC', 'CVE', 'OWASP', 'RBAC', 'JWT', 'MFA', 'SSO', 'IAM', 'RAM',
    'CPU', 'GPU', 'UTC', 'OS', 'WSL', 'VSC', 'IDE', 'SDK', 'REST', 'GRPC',
    'TCP', 'UDP', 'IP', 'IPS', 'VPN', 'TLS', 'SSL', 'CI', 'CD', 'CICD',
    'QA', 'MVP', 'KPI', 'OKR', 'B2B', 'SAAS', 'USA', 'UK', 'EU', 'NASA', 'MIT'
  ]);

  function countEmojis(str) {
    const matches = str.match(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu);
    return matches ? matches.length : 0;
  }

  function analyzePost(rawText) {
    const asciiText = stripUnicodeToAscii(rawText);
    const words = asciiText.trim() ? asciiText.trim().split(/\s+/) : [];
    const totalWords = words.length;

    const rawTokens = rawText.trim() ? rawText.trim().split(/\s+/) : [];
    let styledWordCount = 0;
    for (const tok of rawTokens) {
      for (const ch of tok) {
        if (CHAR_STYLE_MAP.has(ch)) {
          styledWordCount++;
          break;
        }
      }
    }
    const unicodePct = totalWords > 0 ? Math.round((styledWordCount / totalWords) * 100) : 0;
    const emojiCount = countEmojis(rawText);
    const hashtags = rawText.match(/#[\p{L}\p{N}_]+/gu) || [];
    const capsTokens = asciiText.match(/\b[A-Z]{4,}\b/g) || [];
    const nonAcronymCaps = capsTokens.filter(w => !ACRONYM_WHITELIST.has(w));

    const lowerAscii = asciiText.toLowerCase();
    const foundCliches = AI_CLICHES.filter(phrase => lowerAscii.includes(phrase));

    const paragraphs = asciiText.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    const longParagraphs = paragraphs.filter(p => {
      const sentences = p.split(/[.!?]+(?:\s|$)/).filter(s => s.trim().length > 0);
      return sentences.length > 3;
    });

    const foundBait = ENGAGEMENT_BAIT.filter(rx => rx.test(asciiText));

    const opsecFindings = [];
    const privateIpMatch = asciiText.match(/\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})\b/g);
    if (privateIpMatch) {
      opsecFindings.push(`Private IP detected (${privateIpMatch[0]})`);
    }
    const emailMatch = asciiText.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g);
    if (emailMatch) {
      opsecFindings.push(`Unredacted email (${emailMatch[0]})`);
    }
    const secretMatch = asciiText.match(/\b(?:AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]+|AIza[0-9A-Za-z_-]{20,}|Bearer\s+[A-Za-z0-9._-]{16,})\b/);
    if (secretMatch) {
      opsecFindings.push('Potential API token/key detected');
    }

    const hasExtraBlankLines = /\n{3,}/.test(rawText);

    return {
      totalWords,
      unicodePct,
      emojiCount,
      hashtagCount: hashtags.length,
      nonAcronymCaps,
      foundCliches,
      longParagraphs,
      foundBait,
      opsecFindings,
      hasExtraBlankLines
    };
  }


  window.PostForge.analyzePost = analyzePost;
})();
