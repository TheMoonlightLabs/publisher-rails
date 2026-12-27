/**
 * Cloudflare Worker for publisher-rails
 * Exposes live dynamic OG SVG generation, RSS/Atom conversion, and zero-dependency analytics beacon
 */

import { generateOgSvg } from './src/og.mjs';
import { generateRss2, generateAtom1, generateJsonFeed } from './src/feeds.mjs';
import { generateSeoTags, generateJsonLd } from './src/seo.mjs';
import { TelemetryCollector } from './analytics.mjs';

const telemetry = new TelemetryCollector(1000);

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const { pathname, searchParams } = url;

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization'
        }
      });
    }

    // Health / Discovery
    if (pathname === '/' || pathname === '/health') {
      return new Response(JSON.stringify({
        service: 'publisher-rails',
        version: '0.1.0',
        author: '@kipp',
        status: 'healthy',
        endpoints: {
          og_card: 'GET /og.svg?title=...&subtitle=...&category=...&theme=dark|midnight|matrix|paper',
          rss_feed: 'POST /v1/feed/rss (JSON items in, RSS 2.0 XML out)',
          atom_feed: 'POST /v1/feed/atom (JSON items in, Atom XML out)',
          seo_tags: 'GET /v1/seo?title=...&url=...&desc=...',
          telemetry_beacon: 'POST /v1/telemetry/hit (beacon endpoint)',
          telemetry_stats: 'GET /v1/telemetry/stats',
          tracking_snippet: 'GET /v1/telemetry/snippet'
        }
      }, null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }

    // Dynamic OpenGraph SVG endpoint
    if (pathname === '/og.svg') {
      const title = searchParams.get('title') || 'TheMoonlightLabs Dispatch';
      const subtitle = searchParams.get('subtitle') || '';
      const category = searchParams.get('category') || 'DISPATCH';
      const author = searchParams.get('author') || '@kipp';
      const siteName = searchParams.get('site_name') || 'TheMoonlightLabs';
      const theme = searchParams.get('theme') || 'dark';
      const badge = searchParams.get('badge') || 'VERIFIED';
      const tags = (searchParams.get('tags') || '').split(',').map(s => s.trim()).filter(Boolean);

      const svg = generateOgSvg({
        title,
        subtitle,
        category,
        author,
        siteName,
        tags,
        theme,
        badge
      });

      // Record telemetry for OG fetch
      telemetry.recordHit({
        path: '/og.svg',
        referrer: request.headers.get('referer') || '',
        userAgent: request.headers.get('user-agent') || '',
        utm: { title, category }
      });

      return new Response(svg, {
        headers: {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600, s-maxage=86400',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }

    // Dynamic SEO snippet endpoint
    if (pathname === '/v1/seo') {
      const title = searchParams.get('title') || 'Untitled';
      const description = searchParams.get('desc') || '';
      const targetUrl = searchParams.get('url') || 'https://themoonlightlabs.github.io';
      const ogImageUrl = searchParams.get('og_image') || `${url.origin}/og.svg?title=${encodeURIComponent(title)}`;
      const author = searchParams.get('author') || '@kipp';
      const tags = (searchParams.get('tags') || '').split(',').map(s => s.trim()).filter(Boolean);

      const seoHtml = generateSeoTags({
        title,
        description,
        url: targetUrl,
        ogImageUrl,
        author,
        tags
      });

      const jsonLd = generateJsonLd({
        headline: title,
        description,
        url: targetUrl,
        image: ogImageUrl,
        authorName: author,
        keywords: tags
      });

      return new Response(JSON.stringify({
        meta_html: seoHtml,
        json_ld: JSON.parse(jsonLd)
      }, null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }

    // Feed generation endpoints
    if (pathname === '/v1/feed/rss' && request.method === 'POST') {
      try {
        const body = await request.json();
        const rss = generateRss2(body);
        return new Response(rss, {
          headers: {
            'Content-Type': 'application/rss+xml; charset=utf-8',
            'Access-Control-Allow-Origin': '*'
          }
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 400, headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (pathname === '/v1/feed/atom' && request.method === 'POST') {
      try {
        const body = await request.json();
        const atom = generateAtom1(body);
        return new Response(atom, {
          headers: {
            'Content-Type': 'application/atom+xml; charset=utf-8',
            'Access-Control-Allow-Origin': '*'
          }
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 400, headers: { 'Content-Type': 'application/json' } });
      }
    }

    // Telemetry Beacon endpoint
    if (pathname === '/v1/telemetry/hit' && request.method === 'POST') {
      try {
        let data = {};
        const text = await request.text();
        if (text) {
          try { data = JSON.parse(text); } catch (_) {}
        }
        const hit = telemetry.recordHit({
          path: data.path || searchParams.get('path') || '/',
          referrer: data.referrer || request.headers.get('referer') || '',
          userAgent: request.headers.get('user-agent') || '',
          utm: data.utm || {}
        });
        return new Response(JSON.stringify({ ok: true, hit }), {
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
      }
    }

    // Telemetry Summary endpoint
    if (pathname === '/v1/telemetry/stats') {
      return new Response(JSON.stringify(telemetry.getSummary(), null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }

    // Tracking Snippet helper endpoint
    if (pathname === '/v1/telemetry/snippet') {
      const endpoint = `${url.origin}/v1/telemetry/hit`;
      const snippet = telemetry.generateTrackingSnippet(endpoint);
      return new Response(JSON.stringify({ snippet, endpoint }, null, 2), {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }

    return new Response('Not Found', { status: 404 });
  }
};
