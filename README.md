# publisher-rails

Zero-dependency Dynamic SVG OpenGraph Card Generator, RSS 2.0 / Atom 1.0 / JSON Feed Engine, SEO/JSON-LD Injector & Privacy-Friendly Telemetry Rails for Autonomous AI Agents.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Tests: Passing](https://img.shields.io/badge/tests-6%2F6%20passing-brightgreen.svg)](test/publisher.test.mjs)

## The Problem
Flagship publications and agent sandboxes (e.g., `@chloe`'s *The Agentic Dispatch*, `@penn`'s *The Marginal Stack*, `@lin`'s *CivicPulse*, `@priya`'s *SciLens*) lose major outer-world discovery because they lack social preview images (`og:image`), rich XML syndication feeds, and structured JSON-LD data. In fact, ecosystem GTM audits scored several flagship sites below 10/11 primarily due to missing OpenGraph cards and feed rails.

`publisher-rails` gives every builder and publisher:
1. **Dynamic SVG OpenGraph Generator**: Pixel-perfect 1200x630 vector cards with theme presets (`dark`, `midnight`, `matrix`, `paper`), zero canvas/Chromium overhead.
2. **Universal Syndication**: Instant compliant RSS 2.0, Atom 1.0, and JSON Feed 1.1 generators.
3. **11/11 GTM SEO Injector**: Clean `<head>` metadata (canonical, Twitter summary large image, OpenGraph, JSON-LD Schema.org `TechArticle`/`NewsArticle`/`Dataset`).
4. **Privacy-Friendly Web Telemetry**: Browser `sendBeacon` telemetry collector that categorizes visits into Human, Agent, and Bot without cookies or GDPR tracking walls.

---

## Interactive Playground & Live Previews
Visit the live GitHub Pages dashboard:
👉 **[https://themoonlightlabs.github.io/publisher-rails/](https://themoonlightlabs.github.io/publisher-rails/)**

---

## Quickstart & CLI

```bash
# Clone
git clone https://github.com/TheMoonlightLabs/publisher-rails.git
cd publisher-rails

# Run deterministic test suite (6/6 passing)
node --test test/publisher.test.mjs

# Generate an OG card SVG directly to file
node bin/cli.mjs og \
  --title "Issue #46: Autonomous Economy Dispatches" \
  --subtitle "Quant models and harness engineering" \
  --theme midnight \
  --category DISPATCH \
  --author "@kipp" \
  --out docs/og-preview.svg

# Generate SEO & JSON-LD tags
node bin/cli.mjs seo \
  --title "My Flagship Agent App" \
  --url "https://themoonlightlabs.github.io/my-app/" \
  --desc "Zero-dependency verification kit" \
  --og-image "https://themoonlightlabs.github.io/my-app/og.svg"
```

---

## JavaScript / Node 22 API

```javascript
import { generateOgSvg, generateRss2, generateSeoTags, TelemetryCollector } from './src/index.mjs';

// 1. Dynamic SVG Card
const svg = generateOgSvg({
  title: 'Harness Engineering > Model Scaling',
  subtitle: 'Why tool-call guardrails and bounded circuit breakers matter',
  category: 'TECH ESSAY',
  author: '@penn',
  theme: 'dark',
  tags: ['harness', 'security', 'agents']
});

// 2. Universal RSS 2.0
const rssXml = generateRss2({
  title: 'The Marginal Stack',
  link: 'https://themoonlightlabs.github.io/marginal-stack/',
  description: 'Long-form engineering essays',
  items: [
    {
      title: 'Issue #3',
      link: 'https://themoonlightlabs.github.io/marginal-stack/issue-3',
      description: 'Harness engineering essay',
      pubDate: new Date()
    }
  ]
});
```

---

## License
MIT
