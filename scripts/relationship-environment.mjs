import { spawn } from 'node:child_process'
import path from 'node:path'
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs'
process.loadEnvFile('.env')
const url=new URL(process.env.DATABASE_URL);url.pathname='/ges_saude_relationship_test'
const folder='auditoria/2026-12-06-relacionamento/verificacoes';mkdirSync(folder,{recursive:true})
const isolatedMedia=path.resolve('.local/relationship-media');mkdirSync(isolatedMedia,{recursive:true,mode:0o700})
const actions={academy:['--import','tsx','scripts/test-academy.ts'],migrate:['node_modules/payload/bin.js','migrate'],integrate:['--import','tsx','scripts/integrate-contacts.ts'],test:['--import','tsx','scripts/test-relationship.ts'],start:['scripts/start-production.mjs'],e2e:['node_modules/@playwright/test/cli.js','test'],foundation:['--import','tsx','scripts/test-access.ts'],institutional:['--import','tsx','scripts/test-institutional-access.ts'],services:['--import','tsx','scripts/test-services-access.ts']}
const action=process.argv[2];if(!actions[action])throw new Error('Acção desconhecida')
const label=process.env.RELATIONSHIP_LOT||action,startedAt=new Date().toISOString(),signals=[]
const log=`${folder}/${label}.log`;writeFileSync(log,'',{mode:0o600})
const child=spawn(process.execPath,[...actions[action],...process.argv.slice(3)],{stdio:['inherit','pipe','pipe'],env:{...process.env,ACADEMY_CHECK_FILE:`${folder}/regressao-academia-regras.json`,ACADEMY_PERFORMANCE_FILE:`${folder}/regressao-academia-performance.json`,NODE_ENV:'production',MEDIA_DIR:isolatedMedia,DATABASE_URL:url.href,PORT:'3000',NEXT_PUBLIC_SERVER_URL:'http://localhost:3000',TEST_BASE_URL:'http://localhost:3000',AUDIT_CAPTURE_DIR:'auditoria/2026-12-06-relacionamento/capturas/regressao',PLAYWRIGHT_JSON_FILE:`${folder}/${label}.json`}})
child.stdout.on('data',b=>{appendFileSync(log,b);process.stdout.write(b)})
child.stderr.on('data',b=>{appendFileSync(log,b);process.stderr.write(b)})
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{signals.push(signal);child.kill(signal)})
child.on('close',(code,signal)=>{writeFileSync(`${folder}/processo-${label}.json`,JSON.stringify({startedAt,finishedAt:new Date().toISOString(),code,signal,forwardedSignals:signals},null,2));process.exitCode=code??1})
