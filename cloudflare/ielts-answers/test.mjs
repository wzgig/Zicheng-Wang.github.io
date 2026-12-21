import {build} from 'esbuild';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
import {test} from 'node:test';

const code=(await build({entryPoints:['index.js'],bundle:true,format:'esm',write:false,loader:{'.html':'text'}})).outputFiles[0].text;
const {default:worker,handle}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('schema.sql','utf8'));
const env={DB:{prepare(sql){
  const stmt=db.prepare(sql);
  let args=[];
  return {bind(...values){args=values;return this},all(){return {results:stmt.all(...args)}},run(){return {meta:stmt.run(...args)}}};
}}};
const origin='http://127.0.0.1:8798';
const path='/edit?id=p1-179';
const req=(state,version,answer='hello',source=origin)=>new Request(origin+path,{method:'POST',
 headers:{Origin:source,'Content-Type':'application/json'},body:JSON.stringify({state,version,body:{answer}})});
const get=async()=> (await handle(new Request(origin+'/answers'),env,false)).json();
if(process.argv.includes('--preview')){
  createServer(async (r,res)=>{
    const chunks=[];
    for await(const c of r)chunks.push(c);
    const request=new Request(origin+r.url,{method:r.method,headers:r.headers,body:chunks.length?Buffer.concat(chunks):undefined});
    const result=await handle(request,env,true);
    res.writeHead(result.status,Object.fromEntries(result.headers));res.end(await result.text());
  }).listen(8798,'127.0.0.1');
}else{
  test('owner, history, draft privacy, concurrency and restore',async()=>{
    assert.equal((await worker.fetch(req('published',0),env)).status,403);
    assert.equal((await handle(req('published',0,'text','https://example.com'),env,true)).status,403);
    assert.equal((await handle(req('published',0,''),env,true)).status,422);
    assert.equal((await handle(req('draft',0,'private'),env,true)).status,200);
    assert.deepEqual(await get(),{});
    assert.equal((await handle(req('published',0),env,true)).status,409);
    assert.equal((await handle(req('published',1),env,true)).status,200);
    await handle(req('draft',2,'private'),env,true);
    assert.equal((await get())['p1-179'].answer,'hello');
    await handle(req('original',3),env,true);
    assert.deepEqual(await get(),{});
    const history=await (await handle(new Request(origin+path+'&data=one'),env,true)).json();
    assert.equal(history.versions.length,4);
    assert.match(history.card.answer,/smartwatch/);
  });
}
