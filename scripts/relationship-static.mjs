import {spawn} from 'node:child_process'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const sourceSnapshot=()=>{const files=[];const walk=dir=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=dir+'/'+entry.name;if(entry.isDirectory())walk(file);else files.push(file)}};walk('src');files.push('package.json','pnpm-lock.yaml','next.config.mjs');return Object.fromEntries(files.sort().map(file=>[file,createHash('sha256').update(fs.readFileSync(file)).digest('hex')]))}
const folder='auditoria/2026-12-06-relacionamento/verificacoes'
const tasks={types:['node_modules/typescript/bin/tsc','--noEmit'],lint:['node_modules/eslint/bin/eslint.js','.','--max-warnings=0'],build:['--env-file=.env','node_modules/next/dist/bin/next','build','--webpack'],sanitize:['--env-file=.env','scripts/sanitize-standalone.mjs']}
for(const name of process.argv.slice(2)){
 if(!tasks[name])throw new Error('Verificação desconhecida.')
 const stream=fs.createWriteStream(`${folder}/${name}-final.log`,{mode:0o600})
 const startedAt=new Date().toISOString();const signals=[]
 const sourcesBefore=name==='build'?sourceSnapshot():null
 const child=spawn(process.execPath,tasks[name],{env:{...process.env,NODE_ENV:'production',NODE_OPTIONS:'--max-old-space-size=1536',GES_BUILD_DIAGNOSTICS:'true'},stdio:['inherit','pipe','pipe']})
 const relay=b=>{stream.write(b);process.stdout.write(b)};child.stdout.on('data',relay);child.stderr.on('data',relay)
 const forward=signal=>{signals.push(signal);child.kill(signal)}
 const sigint=()=>forward('SIGINT'),sigterm=()=>forward('SIGTERM')
 process.on('SIGINT',sigint);process.on('SIGTERM',sigterm)
 const status=await new Promise(resolve=>child.on('close',(code,signal)=>resolve({code,signal})))
 await new Promise(resolve=>stream.end(resolve));process.off('SIGINT',sigint);process.off('SIGTERM',sigterm)
 if(sourcesBefore){const after=sourceSnapshot();const unchanged=JSON.stringify(sourcesBefore)===JSON.stringify(after);fs.writeFileSync(`${folder}/fontes-build.json`,JSON.stringify({unchanged,hashes:after},null,2));if(!unchanged){status.code=1;console.error('Fontes alteradas durante a compilação; artefacto recusado.')}}
 fs.writeFileSync(`${folder}/processo-${name}-final.json`,JSON.stringify({startedAt,finishedAt:new Date().toISOString(),...status,forwardedSignals:signals},null,2))
 if(status.code!==0){process.exitCode=status.code??1;break}
 console.log(`${name}: código 0.`)
}
