import { createRemoteJWKSet, jwtVerify } from 'jose';
import cards from './baseline.json';
import editor from './editor.html';

const headers = {'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'no-referrer'};
const json = (body, status=200, extra={}) => Response.json(body,{status, headers:{...headers,...extra}});
let keys;
async function owner(request, env) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return false;
  keys ??= createRemoteJWKSet(new URL('/cdn-cgi/access/certs', env.ISSUER));
  try {
    const {payload} = await jwtVerify(token,keys,{
      issuer:env.ISSUER, audience:env.AUD, algorithms:['RS256'], requiredClaims:['exp','sub','email']
    });
    // The Access application has a single allow rule for the owner's email.
    return Boolean(payload.email && payload.type === 'app');
  } catch { return false; }
}

export async function handle(request, env, authorized) {
  const url = new URL(request.url);
  const db = env.DB;
  if (url.pathname === '/answers' && request.method === 'GET') {
    const {results} = await db.prepare(`SELECT question,body,saved FROM revisions r
      WHERE state='published' AND version=(SELECT max(version) FROM revisions
      WHERE question=r.question AND state!='draft')`).all();
    return json(Object.fromEntries(results.map(r=>[r.question,{...JSON.parse(r.body),saved:r.saved}])),200,
      {'Access-Control-Allow-Origin':'https://wzgig.github.io'});
  }
  if (url.pathname !== '/edit') return json({},404);
  if (!authorized) return json({},403);
  const id = url.searchParams.get('id');
  if (!Object.hasOwn(cards,id)) return json({error:'题号不存在'},404);
  if (request.method === 'GET') {
    if (!url.searchParams.has('data')) {
      const nonce = crypto.randomUUID();
      return new Response(editor.replace('NONCE',nonce),{headers:{...headers,
        'Content-Type':'text/html;charset=UTF-8',
        'Content-Security-Policy':`default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`
      }});
    }
    if (url.searchParams.get('data') === 'export') {
      const {results} = await db.prepare('SELECT * FROM revisions ORDER BY question,version').all();
      return json({cards,revisions:results.map(r=>({...r,body:JSON.parse(r.body)}))});
    }
    const {results} = await db.prepare('SELECT version,state,saved,body FROM revisions WHERE question=? ORDER BY version DESC').bind(id).all();
    return json({card:cards[id],versions:results.map(r=>({...r,body:JSON.parse(r.body)}))});
  }
  if (request.method !== 'POST' || request.headers.get('Origin') !== url.origin ||
      request.headers.get('Content-Type') !== 'application/json') return json({},403);
  if (Number(request.headers.get('Content-Length')) > 100000) return json({},413);
  const data = await request.json().catch(()=>null);
  if (!data || !Number.isSafeInteger(data.version) || !['draft','published','original'].includes(data.state)) return json({},400);
  const body = {};
  if (data.state !== 'original') {
    for (const key of ['answer','translation','short','keywords']) {
      const value = data.body?.[key] ?? '';
      if (typeof value !== 'string' || value.length > 12000) return json({},400);
      body[key] = value.trim();
    }
    if (!Object.values(body).some(Boolean) || (data.state === 'published' && !body.answer)) return json({},422);
  }
  const saved = new Date().toISOString();
  const result = await db.prepare(`INSERT INTO revisions(question,version,state,body,saved)
    SELECT ?,?,?,?,? WHERE COALESCE((SELECT MAX(version) FROM revisions WHERE question=?),0)=?`)
    .bind(id,data.version+1,data.state,JSON.stringify(body),saved,id,data.version).run();
  return result.meta.changes ? json({version:data.version+1,saved,state:data.state,body}) : json({},409);
}

export default {
  async fetch(request, env) {
    return handle(request,env,new URL(request.url).pathname === '/edit' && await owner(request,env));
  }
};
