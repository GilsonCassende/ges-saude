import {spawn} from 'node:child_process'
import fs from 'node:fs'
const folder='auditoria/2026-12-07-inscricoes/verificacoes'
const mode=process.argv[2]
const lots=mode==='rules'?[['fundacao',['foundation']],['institucional',['institutional']],['servicos',['services']],['academia',['academy']],['relacionamento',['relationship']]]:[
 ['publico',['e2e','tests/e2e/public.spec.ts','tests/e2e/institutional.spec.ts','tests/e2e/services.spec.ts']],
 ['administracao',['e2e','tests/e2e/admin.spec.ts','tests/e2e/institutional-admin.spec.ts','tests/e2e/services-admin.spec.ts']],
 ['visual',['e2e','tests/e2e/visual.spec.ts']],
 ['academia',['e2e','tests/e2e/academy.spec.ts']],
 ['v6-publico',['e2e','tests/e2e/relationship.spec.ts']],
 ['v6-administracao',['e2e','tests/e2e/relationship-admin.spec.ts']],
]
const records=[];let active;const signals=[]
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{signals.push(signal);active?.kill(signal)})
for(const [name,args] of lots){
 console.log('A iniciar regressão '+name)
 const startedAt=new Date().toISOString()
 active=spawn(process.execPath,['scripts/enrollment-environment.mjs',...args],{stdio:'inherit',env:{...process.env,ENROLLMENT_LOT:`regressao-${mode}-${name}`}})
 const status=await new Promise(resolve=>active.on('close',(code,signal)=>resolve({code,signal})))
 records.push({name,startedAt,finishedAt:new Date().toISOString(),...status})
 fs.writeFileSync(`${folder}/lotes-regressao-${mode}.json`,JSON.stringify({records,forwardedSignals:signals},null,2))
 if(status.code!==0){process.exitCode=status.code??1;break}
}
