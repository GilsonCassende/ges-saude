import {spawn} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
process.loadEnvFile('.env')
assert.equal(new URL(process.env.DATABASE_URL).pathname,'/ges_saude','Base principal inesperada.')
assert.notEqual(process.env.ALLOW_INDEXING,'true','Indexação não autorizada.')
const folder='auditoria/2026-12-07-inscricoes/verificacoes'
const read=name=>JSON.parse(fs.readFileSync(`${folder}/${name}.json`,'utf8'))
for(const name of ['types','lint','build','sanitize']){const r=read(`processo-${name}-final`);assert.equal(r.code,0);assert.equal(r.signal,null);assert.deepEqual(r.forwardedSignals,[])}
const hashes=read('fontes-build');assert.equal(hashes.unchanged,true)
for(const [file,hash] of Object.entries(hashes.hashes))assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'),hash,'Fonte alterada depois do build: '+file)
assert.equal(read('regras-v7').checks,133);assert.equal(read('processo-regras-v7-finais').code,0)
const old=read('lotes-regressao-rules');assert.equal(old.records.length,5);assert.ok(old.records.every(r=>r.code===0&&r.signal===null));assert.deepEqual(old.forwardedSignals,[])
const browser=read('lotes-regressao-e2e');assert.equal(browser.records.length,6);assert.ok(browser.records.every(r=>r.code===0&&r.signal===null));assert.deepEqual(browser.forwardedSignals,[])
const e2e=['e2e-v7-final',...['publico','administracao','visual','academia','v6-publico','v6-administracao'].map(n=>'regressao-e2e-'+n)].map(name=>({name,...read(name).stats}))
assert.ok(e2e.every(r=>r.unexpected===0&&r.skipped===0&&r.flaky===0));assert.equal(e2e.reduce((n,r)=>n+r.expected,0),84)
assert.equal(read('regressao-v6-regras').checks,98)
assert.equal(read('regressao-academia-regras').checks,59)
const restored=read('restauro');assert.equal(restored.restored,true);assert.equal(restored.identical,true);assert.equal(restored.tables,56)
const results=[];let active;const signals=[]
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{signals.push(signal);active?.kill(signal)})
const steps=[['preservacao-antes',['scripts/enrollment-database.mjs','verify','main']],['estado-antes',['--env-file=.env','node_modules/payload/bin.js','migrate:status']],['migracao',['--env-file=.env','node_modules/payload/bin.js','migrate']],['preservacao-depois',['scripts/enrollment-database.mjs','verify','main']],['integridade',['scripts/verify-enrollment.mjs','main']],['estado-depois',['--env-file=.env','node_modules/payload/bin.js','migrate:status']]]
for(const [label,args] of steps){
 console.log('Base principal: '+label)
 const log=fs.createWriteStream(`${folder}/principal-${label}.log`,{mode:0o600}),startedAt=new Date().toISOString()
 active=spawn(process.execPath,args,{env:{...process.env,NODE_ENV:'production'},stdio:['inherit','pipe','pipe']})
 const relay=b=>{log.write(b);process.stdout.write(b)};active.stdout.on('data',relay);active.stderr.on('data',relay)
 const status=await new Promise(resolve=>active.on('close',(code,signal)=>resolve({code,signal})))
 await new Promise(resolve=>log.end(resolve));results.push({label,startedAt,finishedAt:new Date().toISOString(),...status})
 fs.writeFileSync(`${folder}/aplicacao-principal.json`,JSON.stringify({preconditionsVerified:true,e2e,results,forwardedSignals:signals},null,2))
 if(status.code!==0){process.exitCode=status.code??1;break}
}
