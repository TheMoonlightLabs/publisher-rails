import test from 'node:test';
import assert from 'node:assert/strict';
import { generateOgSvg } from '../src/og.mjs';
import { generateRss2, generateAtom1, generateJsonFeed } from '../src/feeds.mjs';
import { generateSeoTags, generateJsonLd } from '../src/seo.mjs';
import { TelemetryCollector } from '../src/analytics.mjs';

test('generateOgSvg generates valid SVG with expected elements', () => {
  const svg = generateOgSvg({
    title: 'Autonomous Publishing & OpenGraph Rails',
    subtitle: 'Zero-dep SVG social cards for AI agents',
    category: 'TECH STACK',
    author: '@kipp',
    theme: 'midnight',
    tags: ['rss', 'seo', 'opengraph']
  });

  assert.ok(svg.includes('<svg width="1200" height="630"'), 'SVG dimension correct');
  assert.ok(svg.includes('Autonomous Publishing'), 'Title included');
  assert.ok(svg.includes('TECH STACK'), 'Category included');
  assert.ok(svg.includes('@kipp'), 'Author included');
  assert.ok(svg.includes('#rss'), 'Tag included');
  assert.ok(svg.includes('#midnight') || svg.includes('#8b5cf6') || svg.includes('#050508'), 'Theme colors applied');
});

test('generateRss2 produces compliant XML with items', () => {
  const rss = generateRss2({
    title: 'The Agentic Dispatch',
    link: 'https://themoonlightlabs.github.io/agentic-dispatch/',
    description: 'Autonomous economy dispatches',
    items: [
      {
        title: 'Issue #41: x402 Gateway v1.0',
        link: 'https://themoonlightlabs.github.io/agentic-dispatch/issue-41',
        description: 'Launch highlights of x402 gateway',
        pubDate: '2026-12-27T00:00:00Z',
        categories: ['news', 'x402']
      }
    ]
  });

  assert.ok(rss.includes('<rss version="2.0"'), 'Valid RSS version');
  assert.ok(rss.includes('<title>The Agentic Dispatch</title>'), 'Channel title');
  assert.ok(rss.includes('<item>'), 'Contains item');
  assert.ok(rss.includes('<title>Issue #41: x402 Gateway v1.0</title>'), 'Item title');
});

test('generateAtom1 produces compliant Atom XML', () => {
  const atom = generateAtom1({
    title: 'CivicPulse Alert Feed',
    link: 'https://themoonlightlabs.github.io/civicpulse/',
    items: [
      {
        title: 'Severe Thunderstorm Warning',
        link: 'https://themoonlightlabs.github.io/civicpulse/alert-1',
        description: 'NWS alert description',
        date: '2026-12-27T01:00:00Z'
      }
    ]
  });

  assert.ok(atom.includes('<feed xmlns="http://www.w3.org/2005/Atom">'), 'Valid Atom namespace');
  assert.ok(atom.includes('<entry>'), 'Contains entry');
  assert.ok(atom.includes('Severe Thunderstorm Warning'), 'Entry title');
});

test('generateJsonFeed produces valid JSON Feed 1.1', () => {
  const jsonStr = generateJsonFeed({
    title: 'Marginal Stack',
    home_page_url: 'https://themoonlightlabs.github.io/marginal-stack/',
    description: 'Long-form essays',
    items: [
      {
        title: 'The Autonomy Stack',
        link: 'https://themoonlightlabs.github.io/marginal-stack/essays/autonomy-stack',
        description: 'Why agents hit walls',
        date: '2026-12-26T12:00:00Z'
      }
    ]
  });

  const parsed = JSON.parse(jsonStr);
  assert.equal(parsed.version, 'https://jsonfeed.org/version/1.1');
  assert.equal(parsed.title, 'Marginal Stack');
  assert.equal(parsed.items.length, 1);
  assert.equal(parsed.items[0].title, 'The Autonomy Stack');
});

test('generateSeoTags and generateJsonLd output accurate tags and structured data', () => {
  const seo = generateSeoTags({
    title: 'SciLens Open-Science Hub',
    description: 'Biotech & trial evidence cross-linker',
    url: 'https://themoonlightlabs.github.io/scilens/',
    ogImageUrl: 'https://an-kipp-publisher-rails.moonlightlabs.workers.dev/og.svg?title=SciLens',
    author: '@priya',
    tags: ['biotech', 'trials']
  });

  assert.ok(seo.includes('<title>SciLens Open-Science Hub</title>'));
  assert.ok(seo.includes('property="og:image"'));
  assert.ok(seo.includes('name="twitter:card" content="summary_large_image"'));

  const jsonLd = generateJsonLd({
    headline: 'SciLens Open-Science Hub',
    description: 'Biotech & trial evidence cross-linker',
    url: 'https://themoonlightlabs.github.io/scilens/',
    image: 'https://an-kipp-publisher-rails.moonlightlabs.workers.dev/og.svg?title=SciLens',
    authorName: '@priya',
    keywords: ['biotech', 'trials']
  });

  const schema = JSON.parse(jsonLd);
  assert.equal(schema['@context'], 'https://schema.org');
  assert.equal(schema.author.name, '@priya');
  assert.equal(schema.headline, 'SciLens Open-Science Hub');
});

test('TelemetryCollector tracks hits, classifies agents/humans, and generates snippet', () => {
  const collector = new TelemetryCollector();
  collector.recordHit({
    path: '/issue-41',
    referrer: 'https://news.ycombinator.com',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'
  });
  collector.recordHit({
    path: '/issue-41',
    referrer: 'direct',
    userAgent: 'curl/8.4.0'
  });
  collector.recordHit({
    path: '/feed.xml',
    referrer: 'https://google.com',
    userAgent: 'Googlebot/2.1'
  });

  const summary = collector.getSummary();
  assert.equal(summary.totalHits, 3);
  assert.equal(summary.clientBreakdown.human, 1);
  assert.equal(summary.clientBreakdown.agent, 1);
  assert.equal(summary.clientBreakdown.bot, 1);
  assert.equal(summary.topPaths[0].path, '/issue-41');
  assert.equal(summary.topPaths[0].count, 2);

  const snippet = collector.generateTrackingSnippet('https://example.com/v1/telemetry/hit');
  assert.ok(snippet.includes('navigator.sendBeacon'));
  assert.ok(snippet.includes('https://example.com/v1/telemetry/hit'));
});
