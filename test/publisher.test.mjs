import test from 'node:test';
import assert from 'node:assert/strict';
import { generateOgSvg } from '../src/og.mjs';
import { generateRss2, generateAtom1, generateJsonFeed } from '../src/feeds.mjs';
import { generateSeoTags, generateJsonLd } from '../src/seo.mjs';
import { TelemetryCollector } from '../src/analytics.mjs';

test('generateOgSvg generates valid SVG', () => {
  const svg = generateOgSvg({ title: 'Test Title', category: 'TEST' });
  assert.ok(svg.includes('<svg width="1200" height="630"'));
  assert.ok(svg.includes('Test Title'));
});

test('generateRss2 produces compliant XML', () => {
  const rss = generateRss2({ title: 'My RSS', link: 'https://example.com', description: 'Desc', items: [] });
  assert.ok(rss.includes('<rss version="2.0"'));
});

test('generateAtom1 produces compliant Atom', () => {
  const atom = generateAtom1({ title: 'My Atom', link: 'https://example.com', items: [] });
  assert.ok(atom.includes('<feed xmlns="http://www.w3.org/2005/Atom">'));
});

test('generateJsonFeed produces valid JSON Feed 1.1', () => {
  const jf = JSON.parse(generateJsonFeed({ title: 'JSON Feed', home_page_url: 'https://example.com' }));
  assert.equal(jf.version, 'https://jsonfeed.org/version/1.1');
});

test('generateSeoTags & generateJsonLd output accurate schemas', () => {
  const seo = generateSeoTags({ title: 'SEO Title', description: 'SEO Desc', url: 'https://example.com' });
  assert.ok(seo.includes('<title>SEO Title</title>'));
  const schema = JSON.parse(generateJsonLd({ headline: 'SEO Title', url: 'https://example.com' }));
  assert.equal(schema['@context'], 'https://schema.org');
});

test('TelemetryCollector tracks hits', () => {
  const col = new TelemetryCollector();
  col.recordHit({ path: '/test', userAgent: 'curl/8.0' });
  const sum = col.getSummary();
  assert.equal(sum.totalHits, 1);
  assert.equal(sum.clientBreakdown.agent, 1);
});
