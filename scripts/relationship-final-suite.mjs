import {spawn} from 'node:child_process'
import fs from 'node:fs'
const folder='auditoria/2026-12-06-relacionamento/verificacoes'
const lots=[
 ['contactos-v6-final',['scripts/relationship-environment.mjs','e2e','tests/e2e/relationship.spec.ts']],
 ['regressao-publica-final',['scripts/relationship-environment.mjs','e2e','tests/e2e/public.spec.ts','tests/e2e/institutional.spec.ts','tests/e2e/services.spec.ts']],
 ['regressao-administrativa-final',['scripts/relationship-environment.mjs','e2e','tests/e2e/admin.spec.ts','tests/e2e/institutional-admin.spec.ts','tests/e2e/services-admin.spec.ts']],
 ['regressao-visual-final',['scripts/relationship-environment.mjs','e2e','tests/e2e/visual.spec.ts']],
 ['regressao-academia-final',['scripts/relationship-environment.mjs','e2e','tests/e2e/academy.spec.ts']],
 ['regras-anteriores-finais',['scripts/relationship-suite.mjs','regression-rules']],
 ['desempenho-final',['scripts/audit-relationship-performance.mjs']],
 ['verificacao-estatica-final',['scripts/relationship-static.mjs','types','lint']],
 ['integridade-isolada-final',['scripts/verify-relationship.mjs']],
]
const resume=process.argv.includes('--resume')
const previous=resume?JSON.parse(fs.readFileSync(`${folder}/lotes-finais.json`,'utf8')):null
const records=previous?previous.records.filter((r,index)=>r.code===0&&r.signal===null&&r.label===lots[index]?.[0]):[]
if(previous){
 const stamp=new Date().toISOString().replaceAll(':','-')
 fs.writeFileSync(`${folder}/lotes-interrompidos-${stamp}.json`,JSON.stringify(previous,null,2))
 console.log(`Retoma com ${records.length} lotes concluídos preservados.`)
}
let active
const forwardedSignals=[]
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{forwardedSignals.push(signal);active?.kill(signal)})
for(const [label,args] of lots.slice(records.length)){
 console.log(`A iniciar lote ${label}.`)
 const startedAt=new Date().toISOString()
 active=spawn(process.execPath,args,{stdio:'inherit',env:{...process.env,RELATIONSHIP_LOT:label}})
 const status=await new Promise(resolve=>active.on('close',(code,signal)=>resolve({code,signal})))
 records.push({label,startedAt,finishedAt:new Date().toISOString(),...status})
 fs.writeFileSync(`${folder}/lotes-finais.json`,JSON.stringify({records,forwardedSignals},null,2))
 if(status.code!==0){process.exitCode=status.code??1;break}
 console.log(`Lote ${label} concluído com código 0.`)
}
