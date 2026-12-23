// Isolated transport for the unmodified /api/radio handlers. No .env,
// Cloudflare credentials or disk database; bind only to a new loopback port.
import { parentPort, workerData } from 'node:worker_threads';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { stripTypeScriptTypes } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

if (!parentPort) throw Error('Run scripts/load35.mjs');
globalThis.fetch = () => { throw Error('No outbound network in the test server'); };
const read = file => readFileSync(join(workerData.root, file), 'utf8');
const src = read('app/api/radio/route.ts');
const marker = 'import { env } from "cloudflare:workers";';
assert.equal(src.split(marker).length, 2, 'Review changes to the route before benchmarking');
const code = stripTypeScriptTypes(src.replace(marker, 'export const env = {};'));
assert.doesNotMatch(code, /\b(import|require|fetch)\s*(?:\(|\{|\*)/);
const route = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const db = new DatabaseSync(':memory:');
db.exec('PRAGMA foreign_keys=ON');
for (const name of ['0001_big_shape','0003_public_rooms']) db.exec(read('drizzle/'+name+'.sql'));
const changes = db.prepare('SELECT total_changes() AS n');
const entries = db.prepare('SELECT (SELECT count(*) FROM radio_rooms) AS rooms, (SELECT count(*) FROM radio_guests) AS guests');
let queries = 0, batches = 0;
// This adapter is synchronous inside each transaction. Reuse prepared
// statements to avoid native allocations proportional to benchmark length.
// Each bind still gets an independent argument vector.
const compiled = new Map();
route.env.DB = {
  prepare(sql) {
    if(!compiled.has(sql))compiled.set(sql,db.prepare(sql));
    const stmt = compiled.get(sql);
    let params = [];
    return {
      bind(...values) { params=values; return this; },
      all() { queries++; return { results:stmt.all(...params), success:true }; },
      run() { queries++; return { meta:stmt.run(...params), success:true }; },
      first() { queries++; return stmt.get(...params) ?? null; },
    };
  },
  batch(stmts) {
    ++batches;
    db.exec('BEGIN');
    try {
      const result = stmts.map(stmt=>stmt.all());
      db.exec('COMMIT');
      return result;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  },
};
let origin;
const server = createServer(async (req,res)=>{
  try {
    const url = new URL(req.url,origin);
    if (url.origin !== origin || url.pathname !== '/api/radio' ||
        req.socket.remoteAddress !== '127.0.0.1' || !['GET','POST'].includes(req.method)) {
      res.writeHead(403).end(); return;
    }
    const chunks=[];
    for await(const part of req) chunks.push(part);
    const response = await route[req.method](new Request(url,{
      method:req.method, headers:req.headers, body:req.method==='POST'?Buffer.concat(chunks):undefined,
    }));
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    res.writeHead(500).end();
  }
});
server.keepAliveTimeout=65000;
server.listen(0,'127.0.0.1',()=>{
  origin = 'http://127.0.0.1:'+server.address().port;
  parentPort.postMessage({origin,source:createHash('sha256').update(src).digest('hex')});
});
parentPort.on('message',()=>parentPort.postMessage({...entries.get(),queries,batches,writes:changes.get().n}));
