import fs from 'node:fs'
import assert from 'node:assert/strict'
const root='auditoria/2026-12-07-inscricoes',folder=root+'/verificacoes'
const read=n=>JSON.parse(fs.readFileSync(`${folder}/${n}.json`,'utf8'))
const names=['e2e-v7-final',...['publico','administracao','visual','academia','v6-publico','v6-administracao'].map(n=>'regressao-e2e-'+n)]
const e2e=names.map(name=>({name,...read(name).stats,process:read('processo-'+name)}))
assert.ok(e2e.every(r=>r.unexpected===0&&r.flaky===0&&r.skipped===0&&r.process.code===0&&r.process.signal===null))
const rules=[['V7',read('regras-v7').checks],['Academia',read('regressao-academia-regras').checks],['V6',read('regressao-v6-regras').checks],...['fundacao','institucional','servicos'].map(n=>[n,Number(fs.readFileSync(`${folder}/regressao-rules-${n}.log`,'utf8').match(/(\d+) verificações/)?.[1])])]
assert.ok(rules.every(([,n])=>Number.isFinite(n)&&n>0))
const staticChecks=['types','lint','build','sanitize'].map(name=>({name,...read(`processo-${name}-final`)}))
assert.ok(staticChecks.every(r=>r.code===0&&r.signal===null))
const promotion=read('aplicacao-principal');assert.equal(promotion.results.length,6);assert.ok(promotion.results.every(r=>r.code===0&&r.signal===null))
const warnings=Object.fromEntries(['client','server','edge-server'].map(n=>[n,JSON.parse(fs.readFileSync('.local/build-diagnostics/'+n+'.json','utf8')).length]))
const result={e2e:{total:e2e.reduce((n,r)=>n+r.expected,0),lots:e2e},rules:{total:rules.reduce((n,[,c])=>n+c,0),lots:rules},staticChecks,warnings,restore:read('restauro'),preservation:read('preservacao-ges_saude'),mainIntegrity:read('integridade-ges_saude'),mainHTTP:read('http-principal'),performance:read('performance'),mainPromotion:promotion,screenshots:fs.readdirSync(root+'/capturas').filter(f=>f.endsWith('.png')),externalDeliveries:0,commercialLaunchApproved:false}
fs.writeFileSync(folder+'/resumo-final.json',JSON.stringify(result,null,2))
console.log(JSON.stringify({e2e:result.e2e.total,rules:result.rules.total,screenshots:result.screenshots.length,previousTablesPreserved:result.preservation.tables,warnings,publicRegistrationsActive:false,externalDeliveries:0},null,2))
