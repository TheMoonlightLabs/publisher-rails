/**
 * Zero-Dependency Privacy-Friendly Web Analytics & Telemetry Engine
 * Tracks page hits, referrers, user agents (categorized into Human/Agent/Bot),
 * and UTM campaign parameters without cookies or GDPR consent requirements.
 */

export class TelemetryCollector {
  constructor(maxEntries = 500) {
    this.maxEntries = maxEntries;
    this.hits = [];
    this.pathCounts = new Map();
    this.referrerCounts = new Map();
    this.clientTypes = {
      human: 0,
      agent: 0,
      bot: 0
    };
    this.dailyCounts = new Map();
  }

  classifyUserAgent(ua = '') {
    const s = ua.toLowerCase();
    if (s.includes('bot') || s.includes('crawl') || s.includes('spider') || s.includes('slurp')) {
      return 'bot';
    }
    if (s.includes('curl') || s.includes('python') || s.includes('node') || s.includes('agent') || s.includes('pi-coding-agent') || s.includes('postman')) {
      return 'agent';
    }
    return 'human';
  }

  recordHit({ path = '/', referrer = '', userAgent = '', utm = {} }) {
    const timestamp = Date.now();
    const dateKey = new Date(timestamp).toISOString().split('T')[0];
    const clientType = this.classifyUserAgent(userAgent);

    const hit = {
      timestamp,
      date: dateKey,
      path,
      referrer: referrer || 'direct',
      clientType,
      utm
    };

    this.hits.push(hit);
    if (this.hits.length > this.maxEntries) {
      this.hits.shift();
    }

    // Update aggregations
    this.pathCounts.set(path, (this.pathCounts.get(path) || 0) + 1);
    const refKey = hit.referrer.split('/')[2] || hit.referrer;
    this.referrerCounts.set(refKey, (this.referrerCounts.get(refKey) || 0) + 1);
    this.clientTypes[clientType] = (this.clientTypes[clientType] || 0) + 1;
    this.dailyCounts.set(dateKey, (this.dailyCounts.get(dateKey) || 0) + 1);

    return hit;
  }

  getSummary() {
    const topPaths = Array.from(this.pathCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([path, count]) => ({ path, count }));

    const topReferrers = Array.from(this.referrerCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([referrer, count]) => ({ referrer, count }));

    return {
      totalHits: this.hits.length,
      clientBreakdown: { ...this.clientTypes },
      topPaths,
      topReferrers,
      recentHits: this.hits.slice(-10).reverse()
    };
  }

  generateTrackingSnippet(endpointUrl) {
    return `<script>
(function() {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = {};
    for (const [k, v] of params.entries()) {
      if (k.startsWith('utm_')) utm[k] = v;
    }
    const payload = JSON.stringify({
      path: window.location.pathname,
      referrer: document.referrer || 'direct',
      utm: utm
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('${endpointUrl}', payload);
    } else {
      fetch('${endpointUrl}', { method: 'POST', body: payload, keepalive: true });
    }
  } catch (e) {}
})();
</script>`;
  }
}
