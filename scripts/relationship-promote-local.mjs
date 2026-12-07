import {spawn} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const folder='auditoria/2026-12-06-relacionamento/verificacoes'
const read=name=>JSON.parse(fs.readFileSync(`${folder}/${name}.json`,'utf8'))
for(const name of ['processo-build-final','processo-types-final','processo-lint-final','processo-sanitize-final','processo-regras-v6-final','processo-administracao-v6-final']){
 const r=read(name);assert.equal(r.code,0,`${name} não terminou normalmente.`);assert.equal(r.signal,null)
 assert.deepEqual(r.forwardedSignals,[])
}
const suite=read('lotes-finais');assert.equal(suite.records.length,9);assert.ok(suite.records.every(r=>r.code===0&&r.signal===null));assert.deepEqual(suite.forwardedSignals,[])
assert.equal(read('regras-acessos-seguranca').checks,98)
const manifest=read('fontes-build');assert.equal(manifest.unchanged,true)
for(const [file,hash] of Object.entries(manifest.hashes))assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'),hash,'Fonte alterada após o build: '+file)
const e2e=['administracao-v6-final','contactos-v6-final','regressao-publica-final','regressao-administrativa-final','regressao-visual-final','regressao-academia-final'].map(name=>({name,...read(name).stats}))
assert.ok(e2e.every(r=>r.unexpected===0&&r.skipped===0&&r.flaky===0));assert.equal(e2e.reduce((n,r)=>n+r.expected,0),83)
const restore=read('restauro');assert.equal(restore.restored,true);assert.equal(restore.identical,true)
const steps=[
 ['preservacao-anterior',['scripts/relationship-database.mjs','verify','main']],
 ['estado-migracoes',['scripts/relationship-main.mjs','status']],
 ['migracoes',['scripts/relationship-main.mjs','migrate']],
 ['preservacao-schema',['scripts/relationship-database.mjs','verify','main']],
 ['integracao-contactos',['scripts/relationship-main.mjs','integrate']],
 ['snapshot-idempotencia',['scripts/verify-relationship.mjs','main','before']],
 ['integracao-repetida',['scripts/relationship-main.mjs','integrate']],
 ['verificacao-idempotencia',['scripts/verify-relationship.mjs','main','after']],
 ['preservacao-final',['scripts/relationship-database.mjs','verify','main','integrated']],
 ['integridade-final',['scripts/verify-relationship.mjs','main']],
 ['migracoes-finais',['scripts/relationship-main.mjs','status']],
]
const results=[]
for(const [label,args] of steps){
 console.log(`Base principal: ${label}.`)
 const startedAt=new Date().toISOString(),child=spawn(process.execPath,args,{stdio:'inherit'})
 const status=await new Promise(resolve=>child.on('close',(code,signal)=>resolve({code,signal})))
 results.push({label,startedAt,finishedAt:new Date().toISOString(),...status})
 fs.writeFileSync(`${folder}/aplicacao-principal.json`,JSON.stringify({preconditionsVerified:true,e2e,results},null,2))
 if(status.code!==0){process.exitCode=status.code??1;break}
}
