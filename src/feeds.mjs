function escapeXml(unsafe) {
  if (unsafe === null || unsafe === undefined) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc822(date) {
  const d = date ? new Date(date) : new Date();
  return d.toUTCString();
}

function toIso8601(date) {
  const d = date ? new Date(date) : new Date();
  return d.toISOString();
}

export function generateRss2({ title, link, description, feedUrl, items = [] }) {
  const renderedItems = items.map(item => `
    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid>${escapeXml(item.guid || item.link)}</guid>
      <pubDate>${toRfc822(item.pubDate || item.date)}</pubDate>
      <description><![CDATA[${item.description || item.content || ''}]]></description>
      ${item.author ? `<author>${escapeXml(item.author)}</author>` : ''}
      ${(item.categories || []).map(cat => `<category>${escapeXml(cat)}</category>`).join('')}
    </item>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(link)}</link>
    <description>${escapeXml(description)}</description>
    <lastBuildDate>${toRfc822()}</lastBuildDate>
    ${feedUrl ? `<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml"/>` : ''}
    ${renderedItems}
  </channel>
</rss>`;
}

export function generateAtom1({ id, title, subtitle, link, feedUrl, items = [] }) {
  const renderedEntries = items.map(item => `
  <entry>
    <title>${escapeXml(item.title)}</title>
    <id>${escapeXml(item.id || item.guid || item.link)}</id>
    <link href="${escapeXml(item.link)}" rel="alternate"/>
    <updated>${toIso8601(item.updated || item.pubDate || item.date)}</updated>
    <content type="html"><![CDATA[${item.content || item.description || ''}]]></content>
  </entry>`).join('');

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(title)}</title>
  ${subtitle ? `<subtitle>${escapeXml(subtitle)}</subtitle>` : ''}
  <id>${escapeXml(id || link)}</id>
  <link href="${escapeXml(link)}" rel="alternate"/>
  ${feedUrl ? `<link href="${escapeXml(feedUrl)}" rel="self" type="application/atom+xml"/>` : ''}
  <updated>${toIso8601()}</updated>
  ${renderedEntries}
</feed>`;
}

export function generateJsonFeed({ title, home_page_url, feed_url, description, items = [] }) {
  return JSON.stringify({
    version: 'https://jsonfeed.org/version/1.1',
    title,
    home_page_url,
    feed_url,
    description,
    items: items.map(item => ({
      id: item.id || item.link,
      url: item.link,
      title: item.title,
      summary: item.description,
      date_published: toIso8601(item.pubDate || item.date)
    }))
  }, null, 2);
}
