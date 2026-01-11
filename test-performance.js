const BASE_URL = process.env.API_URL || "http://localhost:3000";
const NUM_URLS = 100;
const REDIRECTS_PER_URL = 100;

const testUrls = [
  "https://www.google.com/search?q=url+shortener+test+1",
  "https://www.github.com/anomalyco/opencode/issues/1",
  "https://stackoverflow.com/questions/1234567/how-to-test-url-shortener",
  "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/301",
  "https://en.wikipedia.org/wiki/URL_shortening",
  "https://www.amazon.com/dp/B0000000001",
  "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "https://medium.com/@user/understanding-redis-caching-layers-abc123",
  "https://www.docker.com/blog/docker-compose-deep-dive/",
  "https://nodejs.org/docs/latest/api/process.html",
  "https://expressjs.com/en/4x/api.html#express",
  "https://www.postgresql.org/docs/15/index.html",
  "https://redis.io/docs/data-types/",
  "https://www.typescriptlang.org/docs/handbook/intro.html",
  "https://bun.sh/docs/api/http",
  "https://nanoid.deno.dev/",
  "https://www.cloudflare.com/learning/ddos/what-is-a-ddos-attack/",
  "https://www.aws.amazon.com/rds/features/",
  "https://azure.microsoft.com/en-us/services/cache/",
  "https://cloud.google.com/memorystore",
  "https://www.hetzner.com/",
  "https://www.digitalocean.com/",
  "https://www.vultr.com/",
  "https://www.linode.com/",
  "https://www.scaleway.com/",
  "https://www.ovhcloud.com/",
  "https://www.rackspace.com/",
  "https://www.ibm.com/cloud/",
  "https://www.alibabacloud.com/",
  "https://www.tencentcloud.com/",
  "https://www.google.com/cloud/",
  "https://www.microsoft.com/azure/",
  "https://www.heroku.com/",
  "https://www.vercel.com/",
  "https://www.netlify.com/",
  "https://www.cloudflare.com/",
  "https://www.fastly.com/",
  "https://www.akamai.com/",
  "https://www.cloudfront.net/",
  "https://www.stackpath.com/",
  "https://www.incapsula.com/",
  "https://www.sucuri.net/",
  "https://www.modsecurity.org/",
  "https://www.owasp.org/",
  "https://www.sans.org/",
  "https://www.cisecurity.org/",
  "https://www.nist.gov/",
  "https://www iso.org/",
  "https://www.ieee.org/",
  "https://www.acm.org/",
  "https://www.ieee-security.org/",
  "https://www.blackhat.com/",
  "https://www.defcon.org/",
  "https://www.shodan.io/",
  "https://www.censys.io/",
  "https://www.virustotal.com/",
  "https://www.graylog.org/",
  "https://www.splunk.com/",
  "https://www.elk-stack.com/",
  "https://www.grafana.com/",
  "https://www.prometheus.io/",
  "https://www.influxdata.com/",
  "https://www.timescaledb.com/",
  "https://www.cockroachlabs.com/",
  "https://www.yugabyte.com/",
  "https://www.mongodb.com/",
  "https://www.mysql.com/",
  "https://www.postgresql.org/",
  "https://www.sqlite.org/",
  "https://www.redis.io/",
  "https://www.memcached.org/",
  "https://www.nginx.com/",
  "https://www.traefik.io/",
  "https://www.envoyproxy.io/",
  "https://www.haproxy.org/",
  "https://www.caddy.io/",
  "https://www.apache.org/",
  "https://httpd.apache.org/",
  "https://www.lighttpd.net/",
  "https://www.iis.net/",
  "https://www.caddywebserver.com/",
  "https://www.openresty.org/",
  "https://www.konghq.com/",
  "https://www.apigee.com/",
  "https://www.mulesoft.com/",
  "https://www.tibco.com/",
  "https://www.wsO2.com/",
  "https://www.tyk.io/",
  "https://www.gravitee.io/",
  "https://www.solace.com/",
  "https://www.rabbitmq.com/",
  "https://www.activemq.apache.org/",
  "https://www.kafka.apache.org/",
  "https://www.pulsar.apache.org/",
  "https://www.nats.io/",
  "https://www.zeromq.org/",
  "https://www.amqp.org/",
  "https://www.mqtt.org/",
  "https://www.stomp.io/",
  "https://www.websockets.org/",
];

async function shortenUrl(url) {
  const response = await fetch(`${BASE_URL}/shorten`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    throw new Error(`Failed to shorten URL: ${response.statusText}`);
  }

  const data = await response.json();
  return data.shortUrl;
}

async function testRedirect(shortUrl) {
  const shortCode = shortUrl.split("/").pop();
  const response = await fetch(`${BASE_URL}/${shortCode}`, {
    method: "GET",
    redirect: "manual",
  });

  return response.status;
}

async function main() {
  console.log(`Starting URL shortener test at ${new Date().toISOString()}`);
  console.log(`Configuration: ${NUM_URLS} URLs, ${REDIRECTS_PER_URL} redirects each`);
  console.log(`Total redirects: ${NUM_URLS * REDIRECTS_PER_URL}`);
  console.log("");

  const overallStart = Date.now();
  const shortenedUrls = [];
  const results = {
    shorten: { total: 0, success: 0, failed: 0 },
    redirect: { total: 0, success: 0, failed: 0, statusCodes: {} },
  };

  console.log("=== Phase 1: Shortening URLs ===");

  for (let i = 0; i < NUM_URLS; i++) {
    const url = testUrls[i];
    const startTime = Date.now();

    try {
      const shortUrl = await shortenUrl(url);
      shortenedUrls.push({
        original: url,
        shortUrl,
        shortCode: shortUrl.split("/").pop(),
      });
      results.shorten.success++;
    } catch (error) {
      console.error(`  Failed to shorten URL ${i + 1}: ${error.message}`);
      results.shorten.failed++;
    }

    results.shorten.total++;
    const elapsed = Date.now() - startTime;

    if ((i + 1) % 10 === 0 || i === 0) {
      console.log(
        `  Progress: ${i + 1}/${NUM_URLS} shortened (${results.shorten.success} success, ${results.shorten.failed} failed)`,
      );
    }
  }

  const shortenDuration = Date.now() - overallStart;
  console.log(`\nShortening complete: ${shortenDuration}ms`);
  console.log(
    `  Average per URL: ${(shortenDuration / NUM_URLS).toFixed(2)}ms\n`,
  );

  console.log("=== Phase 2: Testing Redirects ===");

  const redirectStart = Date.now();
  let lastProgressReport = 0;

  for (let i = 0; i < shortenedUrls.length; i++) {
    const { shortUrl, shortCode } = shortenedUrls[i];

    for (let j = 0; j < REDIRECTS_PER_URL; j++) {
      const startTime = Date.now();

      try {
        const status = await testRedirect(shortUrl);

        if (status >= 300 && status < 400) {
          results.redirect.success++;
        } else {
          results.redirect.failed++;
          console.log(
            `  Unexpected status for ${shortCode}: ${status}`,
          );
        }

        if (!results.redirect.statusCodes[status]) {
          results.redirect.statusCodes[status] = 0;
        }
        results.redirect.statusCodes[status]++;
      } catch (error) {
        results.redirect.failed++;
        console.error(
          `  Redirect failed for ${shortCode}: ${error.message}`,
        );
      }

      results.redirect.total++;
    }

    const totalRedirects = (i + 1) * REDIRECTS_PER_URL;
    if (
      totalRedirects - lastProgressReport >= 100 ||
      i === shortenedUrls.length - 1
    ) {
      console.log(
        `  Progress: ${totalRedirects}/${NUM_URLS * REDIRECTS_PER_URL} redirects tested`,
      );
      lastProgressReport = totalRedirects;
    }
  }

  const redirectDuration = Date.now() - redirectStart;
  const overallDuration = Date.now() - overallStart;

  console.log(`\nRedirects complete: ${redirectDuration}ms`);
  console.log(`  Average per redirect: ${(redirectDuration / (NUM_URLS * REDIRECTS_PER_URL)).toFixed(2)}ms`);

  console.log("\n=== Final Results ===");
  console.log(`Total time: ${overallDuration}ms`);
  console.log("");
  console.log("Shortening:");
  console.log(`  Total: ${results.shorten.total}`);
  console.log(`  Success: ${results.shorten.success}`);
  console.log(`  Failed: ${results.shorten.failed}`);
  console.log(
    `  Throughput: ${(results.shorten.success / (shortenDuration / 1000)).toFixed(2)} URLs/sec`,
  );
  console.log("");
  console.log("Redirects:");
  console.log(`  Total: ${results.redirect.total}`);
  console.log(`  Success: ${results.redirect.success}`);
  console.log(`  Failed: ${results.redirect.failed}`);
  console.log(`  Status codes: ${JSON.stringify(results.redirect.statusCodes)}`);
  console.log(
    `  Throughput: ${(results.redirect.success / (redirectDuration / 1000)).toFixed(2)} redirects/sec`,
  );

  console.log(`\nTest completed at ${new Date().toISOString()}`);

  process.exit(results.redirect.failed > 0 ? 1 : 0);
}

main().catch(console.error);
