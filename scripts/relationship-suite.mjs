import {spawn} from 'node:child_process'
import fs from 'node:fs'
const folder='auditoria/2026-12-06-relacionamento/verificacoes'
const actions=process.argv[2]==='rules'?['test','foundation','institutional','services','academy']:process.argv[2]==='regression-rules'?['foundation','institutional','services','academy']:[]
if(!actions.length)throw new Error('Suite desconhecida.')
const records=[]
for(const action of actions){
 const startedAt=new Date().toISOString()
 const child=spawn(process.execPath,['scripts/relationship-environment.mjs',action],{stdio:'inherit',env:{...process.env,RELATIONSHIP_LOT:`regras-${action}`}})
 const status=await new Promise(resolve=>child.on('close',(code,signal)=>resolve({code,signal})))
 records.push({action,startedAt,finishedAt:new Date().toISOString(),...status})
 fs.writeFileSync(`${folder}/${process.argv[2]==='regression-rules'?'suite-regras-regressao':'suite-regras'}.json`,JSON.stringify(records,null,2))
 if(status.code!==0){process.exitCode=status.code??1;break}
}
