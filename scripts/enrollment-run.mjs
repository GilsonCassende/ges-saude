import {spawn} from 'node:child_process'
import fs from 'node:fs'
const folder='auditoria/2026-12-07-inscricoes/verificacoes'
const [label,...args]=process.argv.slice(2)
if(!/^[a-z0-9-]+$/.test(label)||!args.length)throw new Error('Lote inválido.')
const startedAt=new Date().toISOString(),signals=[]
const log=fs.createWriteStream(`${folder}/${label}.log`,{mode:0o600})
const child=spawn(process.execPath,args,{env:{...process.env,NODE_OPTIONS:'--max-old-space-size=1536'},stdio:['inherit','pipe','pipe']})
const relay=b=>{log.write(b);process.stdout.write(b)}
child.stdout.on('data',relay);child.stderr.on('data',relay)
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{signals.push(signal);child.kill(signal)})
child.on('close',async(code,signal)=>{await new Promise(resolve=>log.end(resolve));fs.writeFileSync(`${folder}/processo-${label}.json`,JSON.stringify({startedAt,finishedAt:new Date().toISOString(),code,signal,forwardedSignals:signals},null,2));process.exitCode=code??1})
