import { DurableObject } from "cloudflare:workers";

const SESSION_TIMEOUT = 30 * 60 * 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BOT = /bot\b|crawler|spider|slurp|headless|preview|curl\b|wget\b/i;

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === "/health" && request.method === "GET") {
      return new Response("OK", { headers: { "Cache-Control": "no-store" } });
    }

    if (pathname === "/api/stats" && request.method === "GET") {
      const token = env.STATS_TOKEN;
      const provided = request.headers.get("Authorization");
      if (!token || !provided) return new Response(null, { status: 401 });

      const encoder = new TextEncoder();
      const [expectedDigest, actualDigest] = await Promise.all([
        crypto.subtle.digest("SHA-256", encoder.encode(`Bearer ${token}`)),
        crypto.subtle.digest("SHA-256", encoder.encode(provided)),
      ]);
      if (!crypto.subtle.timingSafeEqual(expectedDigest, actualDigest)) {
        return new Response(null, { status: 401 });
      }

      return Response.json(await env.COUNTER.getByName("portal").stats(), {
        headers: { "Cache-Control": "no-store" },
      });
    }

    if (pathname !== "/api/visit" || request.method !== "POST") {
      return new Response(null, { status: 404 });
    }

    const origin = request.headers.get("Origin");
    if (origin !== env.SITE_ORIGIN) return new Response(null, { status: 403 });

    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Cache-Control": "no-store",
      Vary: "Origin",
    };
    const userAgent = request.headers.get("User-Agent");
    if (!userAgent || BOT.test(userAgent) || request.cf?.botManagement?.verifiedBot) {
      return new Response(null, { status: 403, headers });
    }

    if (!request.headers.get("Content-Type")?.startsWith("text/plain")) {
      return new Response(null, { status: 415, headers });
    }

    const ip = request.headers.get("CF-Connecting-IP");
    if (ip) {
      // Cloudflare uses this key only for short-lived rate limiting.
      const { success } = await env.VISIT_LIMIT.limit({ key: ip });
      if (!success) return new Response(null, { status: 429, headers });
    }

    const visitorId = await request.text();
    if (visitorId.length !== 36 || !UUID.test(visitorId)) {
      return new Response(null, { status: 400, headers });
    }

    const visit = await env.COUNTER.getByName("portal").recordVisit(visitorId.toLowerCase());
    return Response.json(visit, { headers });
  },
};

export class VisitorCounter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS visitors (
        visitor_number INTEGER PRIMARY KEY,
        visitor_id TEXT NOT NULL UNIQUE,
        last_seen INTEGER NOT NULL,
        visits INTEGER NOT NULL DEFAULT 1
      )
    `);
  }

  recordVisit(visitorId) {
    const now = Date.now();
    // Assignment and session counting are one atomic SQLite write.
    const visitor = this.sql.exec(`
      INSERT INTO visitors (visitor_id, last_seen)
      VALUES (?, ?)
      ON CONFLICT (visitor_id) DO UPDATE SET
        visits = visitors.visits + (excluded.last_seen - visitors.last_seen >= ?),
        last_seen = MAX(visitors.last_seen, excluded.last_seen)
      RETURNING visitor_number, visits
    `, visitorId, now, SESSION_TIMEOUT).one();

    const totals = this.sql.exec(`
      SELECT COALESCE(SUM(visits), 0) AS visits
      FROM visitors
    `).one();

    return {
      visitorNumber: visitor.visitor_number,
      visitorVisits: visitor.visits,
      visits: totals.visits,
    };
  }

  stats() {
    return this.sql.exec(`
      SELECT COUNT(*) AS uniqueVisitors,
             COALESCE(SUM(visits), 0) AS visits,
             COUNT(CASE WHEN visits > 1 THEN 1 END) AS returningVisitors
      FROM visitors
    `).one();
  }
}
