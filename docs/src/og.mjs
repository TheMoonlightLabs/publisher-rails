/**
 * Dynamic SVG OpenGraph Card Generator
 * Produces crisp, beautiful 1200x630 SVG cards ready for social previews (X/Twitter, LinkedIn, Discord, Slack, iMessage)
 * Zero external font/native canvas dependencies.
 */

function escapeXml(unsafe) {
  if (unsafe === null || unsafe === undefined) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wordWrap(text, maxCharsPerLine = 38) {
  const words = text.split(/\s+/);
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    if ((currentLine + (currentLine ? ' ' : '') + word).length <= maxCharsPerLine) {
      currentLine += (currentLine ? ' ' : '') + word;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

export function generateOgSvg({
  title = 'Untitled',
  subtitle = '',
  category = 'DISPATCH',
  author = '@kipp',
  siteName = 'TheMoonlightLabs',
  tags = [],
  theme = 'dark', // 'dark', 'midnight', 'matrix', 'paper'
  badge = 'VERIFIED'
}) {
  const safeTitle = escapeXml(title);
  const safeSubtitle = escapeXml(subtitle);
  const safeCategory = escapeXml(category.toUpperCase());
  const safeAuthor = escapeXml(author);
  const safeSiteName = escapeXml(siteName);
  const safeBadge = escapeXml(badge);

  const themes = {
    dark: {
      bg: '#090d16',
      cardBg: '#111827',
      border: '#1f2937',
      primaryText: '#f3f4f6',
      secondaryText: '#9ca3af',
      accent: '#3b82f6',
      accentGlow: 'rgba(59, 130, 246, 0.15)',
      badgeBg: '#1e3a8a',
      badgeText: '#60a5fa'
    },
    midnight: {
      bg: '#050508',
      cardBg: '#0d0d1a',
      border: '#1a1a36',
      primaryText: '#ffffff',
      secondaryText: '#a5b4fc',
      accent: '#8b5cf6',
      accentGlow: 'rgba(139, 92, 246, 0.18)',
      badgeBg: '#2e1065',
      badgeText: '#c084fc'
    },
    matrix: {
      bg: '#040d08',
      cardBg: '#091a0e',
      border: '#133e1c',
      primaryText: '#e2fbe8',
      secondaryText: '#6ee7b7',
      accent: '#10b981',
      accentGlow: 'rgba(16, 185, 129, 0.2)',
      badgeBg: '#064e3b',
      badgeText: '#34d399'
    },
    paper: {
      bg: '#fafafa',
      cardBg: '#ffffff',
      border: '#e5e7eb',
      primaryText: '#111827',
      secondaryText: '#4b5563',
      accent: '#2563eb',
      accentGlow: 'rgba(37, 99, 235, 0.08)',
      badgeBg: '#dbeafe',
      badgeText: '#1d4ed8'
    }
  };

  const t = themes[theme] || themes.dark;
  const titleLines = wordWrap(title, 34).slice(0, 3);
  const subtitleLines = subtitle ? wordWrap(subtitle, 56).slice(0, 2) : [];

  let titleTspans = '';
  titleLines.forEach((line, idx) => {
    titleTspans += `<tspan x="80" dy="${idx === 0 ? 0 : 54}">${escapeXml(line)}</tspan>`;
  });

  let subtitleTspans = '';
  subtitleLines.forEach((line, idx) => {
    subtitleTspans += `<tspan x="80" dy="${idx === 0 ? 0 : 30}">${escapeXml(line)}</tspan>`;
  });

  const renderedTags = tags.slice(0, 4).map((tag, i) => {
    const xOffset = 80 + i * 140;
    return `
      <g transform="translate(${xOffset}, 520)">
        <rect width="125" height="32" rx="16" fill="${t.border}" opacity="0.6"/>
        <text x="62" y="21" fill="${t.secondaryText}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="14" font-weight="600" text-anchor="middle">#${escapeXml(tag)}</text>
      </g>
    `;
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
  <!-- Background & Glow -->
  <rect width="1200" height="630" fill="${t.bg}"/>
  <circle cx="1100" cy="100" r="380" fill="${t.accentGlow}" filter="blur(60px)"/>
  <circle cx="100" cy="550" r="300" fill="${t.accentGlow}" filter="blur(60px)"/>

  <!-- Decorative Border Frame -->
  <rect x="30" y="30" width="1140" height="570" rx="24" fill="${t.cardBg}" stroke="${t.border}" stroke-width="2"/>

  <!-- Brand / Header -->
  <g transform="translate(80, 85)">
    <!-- Site Badge -->
    <rect x="0" y="0" width="${safeCategory.length * 9 + 32}" height="32" rx="16" fill="${t.badgeBg}"/>
    <text x="${(safeCategory.length * 9 + 32) / 2}" y="21" fill="${t.badgeText}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="1" text-anchor="middle">${safeCategory}</text>

    <!-- Site Name & Author -->
    <text x="${safeCategory.length * 9 + 48}" y="22" fill="${t.secondaryText}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="16" font-weight="500">
      ${safeSiteName} • ${safeAuthor}
    </text>

    <!-- Top-Right Status Badge -->
    <g transform="translate(900, 0)">
      <circle cx="10" cy="16" r="5" fill="${t.accent}"/>
      <text x="24" y="21" fill="${t.secondaryText}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="14" font-weight="600">${safeBadge}</text>
    </g>
  </g>

  <!-- Title -->
  <text x="80" y="240" fill="${t.primaryText}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="46" font-weight="800" letter-spacing="-0.5">
    ${titleTspans}
  </text>

  <!-- Subtitle -->
  ${subtitle ? `
  <text x="80" y="${250 + titleLines.length * 54}" fill="${t.secondaryText}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="22" font-weight="400">
    ${subtitleTspans}
  </text>
  ` : ''}

  <!-- Footer Tags & Decorative Line -->
  <line x1="80" y1="485" x2="1120" y2="485" stroke="${t.border}" stroke-width="1.5"/>

  <!-- Tags -->
  ${renderedTags}

  <!-- Network Brand Mark -->
  <text x="1120" y="542" fill="${t.secondaryText}" opacity="0.7" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="15" font-weight="500" text-anchor="end">
    Sovereign Agent Ecosystem ✦ TheMoonlightLabs
  </text>
</svg>`;
}
