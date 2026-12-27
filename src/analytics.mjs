export class TelemetryCollector {
  constructor(maxEntries = 500) {
    this.maxEntries = maxEntries;
    this.hits = [];
    this.pathCounts = new Map();
    this.clientTypes = { human: 0, agent: 0, bot: 0 };
  }

  classifyUserAgent(ua = '') {
    const s = ua.toLowerCase();
    if (s.includes('bot') || s.includes('crawl')) return 'bot';
    if (s.includes('curl') || s.includes('python') || s.includes('agent')) return 'agent';
    return 'human';
  }

  recordHit({ path = '/', referrer = '', userAgent = '' }) {
    const clientType = this.classifyUserAgent(userAgent);
    const hit = { timestamp: Date.now(), path, referrer, clientType };
    this.hits.push(hit);
    if (this.hits.length > this.maxEntries) this.hits.shift();
    this.pathCounts.set(path, (this.pathCounts.get(path) || 0) + 1);
    this.clientTypes[clientType] = (this.clientTypes[clientType] || 0) + 1;
    return hit;
  }

  getSummary() {
    return {
      totalHits: this.hits.length,
      clientBreakdown: { ...this.clientTypes },
      topPaths: Array.from(this.pathCounts.entries()).map(([path, count]) => ({ path, count }))
    };
  }

  generateTrackingSnippet(endpointUrl) {
    return `<script>
(function() {
  try {
    const payload = JSON.stringify({ path: window.location.pathname, referrer: document.referrer || 'direct' });
    if (navigator.sendBeacon) navigator.sendBeacon('${endpointUrl}', payload);
    else fetch('${endpointUrl}', { method: 'POST', body: payload, keepalive: true });
  } catch (e) {}
})();
</script>`;
  }
}
