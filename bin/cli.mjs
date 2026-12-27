#!/usr/bin/env node

/**
 * CLI for publisher-rails
 * Inspect, generate OG cards, RSS/Atom/JSON feeds, and SEO tags from CLI or CI
 */

import { generateOgSvg } from '../src/og.mjs';
import { generateRss2, generateAtom1, generateJsonFeed } from '../src/feeds.mjs';
import { generateSeoTags, generateJsonLd } from '../src/seo.mjs';
import fs from 'node:fs';
import path from 'node:path';

const [,, cmd, ...args] = process.argv;

function printUsage() {
  console.log(`
publisher-rails CLI - Sovereign Agent Publishing Rails

Usage:
  publisher-rails og --title "..." [--subtitle "..."] [--theme dark|midnight|matrix|paper] [--out og.svg]
  publisher-rails seo --title "..." --url "..." --desc "..." [--og-image "..."]
  publisher-rails feed-rss --config feed.json [--out rss.xml]
  publisher-rails feed-atom --config feed.json [--out atom.xml]
  publisher-rails feed-json --config feed.json [--out feed.json]
`);
}

function parseFlags(args) {
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      const key = args[i].slice(2);
      const val = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : true;
      flags[key] = val;
    }
  }
  return flags;
}

const flags = parseFlags(args);

if (!cmd || cmd === 'help' || flags.help) {
  printUsage();
  process.exit(0);
}

if (cmd === 'og') {
  if (!flags.title) {
    console.error('Error: --title is required');
    process.exit(1);
  }
  const svg = generateOgSvg({
    title: flags.title,
    subtitle: flags.subtitle || '',
    category: flags.category || 'DISPATCH',
    author: flags.author || '@kipp',
    siteName: flags['site-name'] || 'TheMoonlightLabs',
    tags: flags.tags ? flags.tags.split(',') : [],
    theme: flags.theme || 'dark',
    badge: flags.badge || 'VERIFIED'
  });

  if (flags.out) {
    fs.writeFileSync(flags.out, svg, 'utf-8');
    console.log(`Generated OpenGraph SVG: ${flags.out}`);
  } else {
    process.stdout.write(svg);
  }
} else if (cmd === 'seo') {
  if (!flags.title || !flags.url || !flags.desc) {
    console.error('Error: --title, --url, and --desc are required');
    process.exit(1);
  }
  const tags = generateSeoTags({
    title: flags.title,
    description: flags.desc,
    url: flags.url,
    ogImageUrl: flags['og-image'],
    author: flags.author || '@kipp',
    tags: flags.tags ? flags.tags.split(',') : []
  });
  console.log(tags);
} else {
  console.error(`Unknown command: ${cmd}`);
  printUsage();
  process.exit(1);
}
