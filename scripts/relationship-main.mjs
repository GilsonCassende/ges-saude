import {spawn} from 'node:child_process'
import fs from 'node:fs'
process.loadEnvFile('.env')
if(new URL(process.env.DATABASE_URL).pathname!=='/ges_saude')throw new Error('Base principal inesperada.')
const actions={status:['node_modules/payload/bin.js','migrate:status'],migrate:['node_modules/payload/bin.js','migrate'],integrate:['--import','tsx','scripts/integrate-contacts.ts'],start:['scripts/start-production.mjs']}
const action=process.argv[2];if(!actions[action])throw new Error('Acção principal não autorizada neste executor.')
const folder='auditoria/2026-12-06-relacionamento/verificacoes'
const startedAt=new Date().toISOString(),signals=[]
const stream=fs.createWriteStream(`${folder}/principal-${action}.log`,{mode:0o600})
const child=spawn(process.execPath,actions[action],{stdio:['inherit','pipe','pipe'],env:{...process.env,NODE_ENV:'production',PORT:'3000'}})
const output=b=>{stream.write(b);process.stdout.write(b)};child.stdout.on('data',output);child.stderr.on('data',output)
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{signals.push(signal);child.kill(signal)})
child.on('close',async(code,signal)=>{await new Promise(resolve=>stream.end(resolve));fs.writeFileSync(`${folder}/processo-principal-${action}.json`,JSON.stringify({startedAt,finishedAt:new Date().toISOString(),code,signal,forwardedSignals:signals},null,2));process.exitCode=code??1})
