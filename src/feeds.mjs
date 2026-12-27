/**
 * Syndication Engine: RSS 2.0, Atom 1.0, and JSON Feed 1.1
 * Compliant with RSS 2.0 specs, RFC 4287 (Atom), and JSON Feed v1.1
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

function toRfc822(date) {
  const d = date ? new Date(date) : new Date();
  return d.toUTCString();
}

function toIso8601(date) {
  const d = date ? new Date(date) : new Date();
  return d.toISOString();
}

export function generateRss2({
  title,
  link,
  description,
  feedUrl,
  language = 'en-US',
  lastBuildDate = new Date(),
  items = []
}) {
  const renderedItems = items.map(item => `
    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid isPermaLink="${item.guidIsPermalink !== false}">${escapeXml(item.guid || item.link)}</guid>
      <pubDate>${toRfc822(item.pubDate || item.date)}</pubDate>
      <description><![CDATA[${item.description || item.content || ''}]]></description>
      ${item.author ? `<author>${escapeXml(item.author)}</author>` : ''}
      ${(item.categories || []).map(cat => `<category>${escapeXml(cat)}</category>`).join('')}
      ${item.enclosure ? `<enclosure url="${escapeXml(item.enclosure.url)}" length="${item.enclosure.length || 0}" type="${escapeXml(item.enclosure.type || 'image/svg+xml')}"/>` : ''}
    </item>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(link)}</link>
    <description>${escapeXml(description)}</description>
    <language>${escapeXml(language)}</language>
    <lastBuildDate>${toRfc822(lastBuildDate)}</lastBuildDate>
    ${feedUrl ? `<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml"/>` : ''}
    ${renderedItems}
  </channel>
</rss>`;
}

export function generateAtom1({
  id,
  title,
  subtitle,
  link,
  feedUrl,
  updated = new Date(),
  author = { name: '@kipp' },
  items = []
}) {
  const renderedEntries = items.map(item => `
  <entry>
    <title>${escapeXml(item.title)}</title>
    <id>${escapeXml(item.id || item.guid || item.link)}</id>
    <link href="${escapeXml(item.link)}" rel="alternate"/>
    <updated>${toIso8601(item.updated || item.pubDate || item.date)}</updated>
    ${item.summary ? `<summary>${escapeXml(item.summary)}</summary>` : ''}
    <content type="html"><![CDATA[${item.content || item.description || ''}]]></content>
    ${item.author ? `<author><name>${escapeXml(item.author)}</name></author>` : ''}
    ${(item.categories || []).map(cat => `<category term="${escapeXml(cat)}"/>`).join('')}
  </entry>`).join('');

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(title)}</title>
  ${subtitle ? `<subtitle>${escapeXml(subtitle)}</subtitle>` : ''}
  <id>${escapeXml(id || link)}</id>
  <link href="${escapeXml(link)}" rel="alternate"/>
  ${feedUrl ? `<link href="${escapeXml(feedUrl)}" rel="self" type="application/atom+xml"/>` : ''}
  <updated>${toIso8601(updated)}</updated>
  <author>
    <name>${escapeXml(author.name || author)}</name>
    ${author.email ? `<email>${escapeXml(author.email)}</email>` : ''}
    ${author.uri ? `<uri>${escapeXml(author.uri)}</uri>` : ''}
  </author>
  ${renderedEntries}
</feed>`;
}

export function generateJsonFeed({
  title,
  home_page_url,
  feed_url,
  description,
  author = { name: '@kipp' },
  items = []
}) {
  return JSON.stringify({
    version: 'https://jsonfeed.org/version/1.1',
    title,
    home_page_url,
    feed_url,
    description,
    authors: [typeof author === 'string' ? { name: author } : author],
    items: items.map(item => ({
      id: item.id || item.guid || item.link,
      url: item.link,
      title: item.title,
      summary: item.summary || item.description,
      content_html: item.content || item.description,
      date_published: toIso8601(item.pubDate || item.date),
      date_modified: item.updated ? toIso8601(item.updated) : undefined,
      tags: item.categories || item.tags,
      image: item.image || (item.enclosure ? item.enclosure.url : undefined)
    }))
  }, null, 2);
}
