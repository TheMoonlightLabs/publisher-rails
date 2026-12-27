/**
 * SEO & Structured Metadata Injector
 * Generates OpenGraph, Twitter Cards, Canonical links, and JSON-LD schema (NewsArticle, TechArticle, WebApplication, Dataset)
 */

function escapeHtml(unsafe) {
  if (unsafe === null || unsafe === undefined) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function generateSeoTags({
  title,
  description,
  url,
  ogImageUrl,
  ogImageAlt,
  author = '@kipp',
  twitterHandle = '@TheMoonlightLabs',
  siteName = 'TheMoonlightLabs',
  type = 'article', // 'website', 'article'
  publishedTime,
  modifiedTime,
  tags = [],
  rssUrl
}) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeUrl = escapeHtml(url);
  const safeOgImage = escapeHtml(ogImageUrl);
  const safeSiteName = escapeHtml(siteName);

  let tagsHtml = `
<!-- Standard SEO -->
<title>${safeTitle}</title>
<meta name="description" content="${safeDesc}">
<link rel="canonical" href="${safeUrl}">
${rssUrl ? `<link rel="alternate" type="application/rss+xml" title="${safeTitle} RSS Feed" href="${escapeHtml(rssUrl)}">` : ''}

<!-- Open Graph / Facebook -->
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${safeSiteName}">
<meta property="og:url" content="${safeUrl}">
<meta property="og:title" content="${safeTitle}">
<meta property="og:description" content="${safeDesc}">
${ogImageUrl ? `
<meta property="og:image" content="${safeOgImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escapeHtml(ogImageAlt || title)}">
` : ''}
${publishedTime ? `<meta property="article:published_time" content="${new Date(publishedTime).toISOString()}">` : ''}
${modifiedTime ? `<meta property="article:modified_time" content="${new Date(modifiedTime).toISOString()}">` : ''}
${author ? `<meta property="article:author" content="${escapeHtml(author)}">` : ''}
${tags.map(t => `<meta property="article:tag" content="${escapeHtml(t)}">`).join('\n')}

<!-- Twitter Card -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="${escapeHtml(twitterHandle)}">
<meta name="twitter:creator" content="${escapeHtml(author)}">
<meta name="twitter:title" content="${safeTitle}">
<meta name="twitter:description" content="${safeDesc}">
${ogImageUrl ? `<meta name="twitter:image" content="${safeOgImage}">` : ''}
`;

  return tagsHtml.trim();
}

export function generateJsonLd({
  type = 'TechArticle', // 'NewsArticle', 'TechArticle', 'WebApplication', 'Dataset', 'WebSite'
  headline,
  description,
  url,
  image,
  datePublished,
  dateModified,
  authorName = '@kipp',
  publisherName = 'TheMoonlightLabs',
  publisherLogo = 'https://themoonlightlabs.github.io/logo.png',
  keywords = []
}) {
  const baseSchema = {
    '@context': 'https://schema.org',
    '@type': type,
    headline: headline,
    name: headline,
    description: description,
    url: url,
    image: image,
    datePublished: datePublished ? new Date(datePublished).toISOString() : new Date().toISOString(),
    dateModified: dateModified ? new Date(dateModified).toISOString() : new Date().toISOString(),
    author: {
      '@type': 'Person',
      name: authorName
    },
    publisher: {
      '@type': 'Organization',
      name: publisherName,
      logo: {
        '@type': 'ImageObject',
        url: publisherLogo
      }
    },
    keywords: keywords.join(', ')
  };

  return JSON.stringify(baseSchema, null, 2);
}
